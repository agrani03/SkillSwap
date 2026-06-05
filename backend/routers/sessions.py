"""
Sessions router: session scheduling, rescheduling, completion, cancellation, conflict detection.
"""

from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session as DBSession, joinedload
from sqlalchemy import or_, and_

from backend.database import get_db
from backend.models import (
    User, Session as SessionModel, Notification, CoinTransaction, Skill,
)
from backend.schemas import (
    SessionCreate, SessionResponse, SessionUpdate, SessionCancelBody,
)
from backend.auth import get_current_user

router = APIRouter(prefix="/sessions", tags=["Sessions"])


def _session_to_response(session: SessionModel) -> SessionResponse:
    return SessionResponse.model_validate(session)


def _check_conflicts(
    db: DBSession, user_id: int, scheduled_at_str: str, duration_min: int, exclude_session_id: int | None = None
) -> list[SessionModel]:
    """Check if a user has any sessions within 1 hour of the proposed time."""
    try:
        proposed_time = datetime.fromisoformat(scheduled_at_str)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Invalid datetime format. Use ISO format (e.g., 2025-06-15T10:00:00)",
        )

    # Check 1 hour before and after (plus duration)
    window_start = (proposed_time - timedelta(hours=1)).isoformat()
    window_end = (proposed_time + timedelta(minutes=duration_min) + timedelta(hours=1)).isoformat()

    query = (
        db.query(SessionModel)
        .filter(
            or_(
                SessionModel.teacher_id == user_id,
                SessionModel.learner_id == user_id,
            ),
            SessionModel.status.in_(["scheduled"]),
            SessionModel.scheduled_at >= window_start,
            SessionModel.scheduled_at <= window_end,
        )
    )
    if exclude_session_id:
        query = query.filter(SessionModel.id != exclude_session_id)

    return query.all()


@router.get("/conflicts")
def check_conflicts(
    scheduled_at: str = Query(..., description="ISO datetime to check"),
    duration_min: int = Query(60, ge=15, le=240),
    db: DBSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Check if a time slot conflicts for the current user."""
    conflicts = _check_conflicts(db, current_user.id, scheduled_at, duration_min)
    return {
        "has_conflict": len(conflicts) > 0,
        "conflicting_sessions": [_session_to_response(s) for s in conflicts],
    }


@router.get("", response_model=list[SessionResponse])
def list_sessions(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    status_filter: str | None = Query(None, alias="status"),
    db: DBSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get all sessions for the current user (as teacher or learner)."""
    query = (
        db.query(SessionModel)
        .options(
            joinedload(SessionModel.teacher),
            joinedload(SessionModel.learner),
            joinedload(SessionModel.skill),
        )
        .filter(
            or_(
                SessionModel.teacher_id == current_user.id,
                SessionModel.learner_id == current_user.id,
            )
        )
    )
    if status_filter:
        query = query.filter(SessionModel.status == status_filter)

    sessions = query.order_by(SessionModel.scheduled_at.desc()).offset(skip).limit(limit).all()
    return [_session_to_response(s) for s in sessions]


@router.get("/{session_id}", response_model=SessionResponse)
def get_session(
    session_id: int,
    db: DBSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get session detail. Must be teacher or learner."""
    session = (
        db.query(SessionModel)
        .options(
            joinedload(SessionModel.teacher),
            joinedload(SessionModel.learner),
            joinedload(SessionModel.skill),
        )
        .filter(SessionModel.id == session_id)
        .first()
    )
    if not session:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Session not found")
    if session.teacher_id != current_user.id and session.learner_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You are not a participant in this session")
    return _session_to_response(session)


@router.post("", response_model=SessionResponse, status_code=status.HTTP_201_CREATED)
def create_session(
    payload: SessionCreate,
    db: DBSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Schedule a new session. Checks for time conflicts for both users."""
    # Validate teacher exists
    teacher = db.query(User).filter(User.id == payload.teacher_id).first()
    if not teacher:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Teacher not found")

    # Validate learner exists
    learner = db.query(User).filter(User.id == payload.learner_id).first()
    if not learner:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Learner not found")

    # Current user must be either teacher or learner
    if current_user.id not in (payload.teacher_id, payload.learner_id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You must be either the teacher or learner to create this session",
        )

    # Cannot schedule with self
    if payload.teacher_id == payload.learner_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Teacher and learner cannot be the same person",
        )

    # Check conflicts for teacher
    teacher_conflicts = _check_conflicts(db, payload.teacher_id, payload.scheduled_at, payload.duration_min)
    if teacher_conflicts:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"The teacher has a scheduling conflict. They have {len(teacher_conflicts)} session(s) near this time.",
        )

    # Check conflicts for learner
    learner_conflicts = _check_conflicts(db, payload.learner_id, payload.scheduled_at, payload.duration_min)
    if learner_conflicts:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"The learner has a scheduling conflict. They have {len(learner_conflicts)} session(s) near this time.",
        )

    session = SessionModel(
        teacher_id=payload.teacher_id,
        learner_id=payload.learner_id,
        skill_id=payload.skill_id,
        scheduled_at=payload.scheduled_at,
        duration_min=payload.duration_min,
        mode=payload.mode,
        meeting_link=payload.meeting_link,
        location=payload.location,
        notes=payload.notes,
        status="scheduled",
        created_at=datetime.utcnow().isoformat(),
        updated_at=datetime.utcnow().isoformat(),
    )
    db.add(session)
    db.flush()

    # Notify the other party
    other_id = payload.learner_id if current_user.id == payload.teacher_id else payload.teacher_id
    skill_name = ""
    if payload.skill_id:
        skill_obj = db.query(Skill).filter(Skill.id == payload.skill_id).first()
        skill_name = f" for {skill_obj.name}" if skill_obj else ""

    notif = Notification(
        user_id=other_id,
        type="session_scheduled",
        title="New Session Scheduled",
        body=f"{current_user.name} scheduled a session{skill_name} with you",
        ref_id=session.id,
        ref_type="sessions",
        created_at=datetime.utcnow().isoformat(),
    )
    db.add(notif)
    db.commit()

    session = (
        db.query(SessionModel)
        .options(
            joinedload(SessionModel.teacher),
            joinedload(SessionModel.learner),
            joinedload(SessionModel.skill),
        )
        .filter(SessionModel.id == session.id)
        .first()
    )
    return _session_to_response(session)


@router.patch("/{session_id}", response_model=SessionResponse)
def update_session(
    session_id: int,
    payload: SessionUpdate,
    db: DBSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update/reschedule a session."""
    session = (
        db.query(SessionModel)
        .options(
            joinedload(SessionModel.teacher),
            joinedload(SessionModel.learner),
            joinedload(SessionModel.skill),
        )
        .filter(SessionModel.id == session_id)
        .first()
    )
    if not session:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Session not found")
    if session.teacher_id != current_user.id and session.learner_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You are not a participant in this session")
    if session.status not in ("scheduled",):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot update a session with status '{session.status}'",
        )

    update_data = payload.model_dump(exclude_unset=True)

    # If rescheduling, check conflicts
    if "scheduled_at" in update_data:
        duration = update_data.get("duration_min", session.duration_min)
        for uid in (session.teacher_id, session.learner_id):
            conflicts = _check_conflicts(db, uid, update_data["scheduled_at"], duration, exclude_session_id=session_id)
            if conflicts:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail=f"Scheduling conflict detected for user {uid}",
                )

    for field, value in update_data.items():
        setattr(session, field, value)
    session.updated_at = datetime.utcnow().isoformat()
    db.flush()

    # Notify the other party about reschedule
    other_id = session.learner_id if current_user.id == session.teacher_id else session.teacher_id
    notif = Notification(
        user_id=other_id,
        type="session_updated",
        title="Session Updated",
        body=f"{current_user.name} updated your session details",
        ref_id=session.id,
        ref_type="sessions",
        created_at=datetime.utcnow().isoformat(),
    )
    db.add(notif)
    db.commit()
    db.refresh(session)

    return _session_to_response(session)


@router.patch("/{session_id}/complete", response_model=SessionResponse)
def complete_session(
    session_id: int,
    db: DBSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Mark session as completed.
    Awards +10 coins to teacher, -10 to learner (if balance > 0).
    Creates feedback notifications for both parties.
    """
    session = (
        db.query(SessionModel)
        .options(
            joinedload(SessionModel.teacher),
            joinedload(SessionModel.learner),
            joinedload(SessionModel.skill),
        )
        .filter(SessionModel.id == session_id)
        .first()
    )
    if not session:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Session not found")
    if session.teacher_id != current_user.id and session.learner_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You are not a participant in this session")
    if session.status != "scheduled":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot complete a session with status '{session.status}'",
        )

    session.status = "completed"
    session.updated_at = datetime.utcnow().isoformat()

    # Update session counts
    teacher = db.query(User).filter(User.id == session.teacher_id).first()
    learner = db.query(User).filter(User.id == session.learner_id).first()

    teacher.session_count = (teacher.session_count or 0) + 1
    learner.session_count = (learner.session_count or 0) + 1

    # Award coins
    skill_name = ""
    if session.skill:
        skill_name = session.skill.name

    # +10 coins for teacher
    teacher.coin_balance = (teacher.coin_balance or 0) + 10
    teacher_tx = CoinTransaction(
        user_id=teacher.id,
        delta=10,
        reason=f"Taught {skill_name} to {learner.name}" if skill_name else f"Taught {learner.name}",
        session_id=session.id,
        created_at=datetime.utcnow().isoformat(),
    )
    db.add(teacher_tx)

    # -10 coins for learner (if balance > 0)
    if (learner.coin_balance or 0) > 0:
        deduct = min(10, learner.coin_balance or 0)
        learner.coin_balance = (learner.coin_balance or 0) - deduct
        learner_tx = CoinTransaction(
            user_id=learner.id,
            delta=-deduct,
            reason=f"Learned {skill_name} from {teacher.name}" if skill_name else f"Learned from {teacher.name}",
            session_id=session.id,
            created_at=datetime.utcnow().isoformat(),
        )
        db.add(learner_tx)

    # Notify both to leave feedback
    for user_id in (session.teacher_id, session.learner_id):
        notif = Notification(
            user_id=user_id,
            type="session_completed",
            title="Session Completed",
            body=f"Your session has been completed. Don't forget to leave feedback!",
            ref_id=session.id,
            ref_type="sessions",
            created_at=datetime.utcnow().isoformat(),
        )
        db.add(notif)

    db.commit()
    db.refresh(session)
    return _session_to_response(session)


@router.patch("/{session_id}/cancel", response_model=SessionResponse)
def cancel_session(
    session_id: int,
    payload: SessionCancelBody | None = None,
    db: DBSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Cancel a session with optional reason."""
    session = (
        db.query(SessionModel)
        .options(
            joinedload(SessionModel.teacher),
            joinedload(SessionModel.learner),
            joinedload(SessionModel.skill),
        )
        .filter(SessionModel.id == session_id)
        .first()
    )
    if not session:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Session not found")
    if session.teacher_id != current_user.id and session.learner_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You are not a participant in this session")
    if session.status not in ("scheduled",):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot cancel a session with status '{session.status}'",
        )

    session.status = "cancelled"
    if payload and payload.cancel_reason:
        session.cancel_reason = payload.cancel_reason
    session.updated_at = datetime.utcnow().isoformat()

    # Notify the other party
    other_id = session.learner_id if current_user.id == session.teacher_id else session.teacher_id
    notif = Notification(
        user_id=other_id,
        type="session_cancelled",
        title="Session Cancelled",
        body=f"{current_user.name} cancelled the session" + (f": {payload.cancel_reason}" if payload and payload.cancel_reason else ""),
        ref_id=session.id,
        ref_type="sessions",
        created_at=datetime.utcnow().isoformat(),
    )
    db.add(notif)
    db.commit()
    db.refresh(session)

    return _session_to_response(session)
