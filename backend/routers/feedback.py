"""
Feedback router: submit, retrieve, and hide feedback.
Auto-recalculates avg_rating on the reviewee after each submission.
"""

import json
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import func

from backend.database import get_db
from backend.models import (
    User, Session as SessionModel, Feedback, Notification,
)
from backend.schemas import FeedbackCreate, FeedbackResponse
from backend.auth import get_current_user

router = APIRouter(prefix="/feedback", tags=["Feedback"])


def _recalculate_avg_rating(db: Session, user_id: int):
    """Recalculate and update avg_rating for a user based on all their feedback."""
    result = db.query(func.avg(Feedback.rating)).filter(Feedback.reviewee_id == user_id).scalar()
    user = db.query(User).filter(User.id == user_id).first()
    if user:
        user.avg_rating = round(float(result), 2) if result else 0.0
        db.flush()


@router.post("", response_model=FeedbackResponse, status_code=status.HTTP_201_CREATED)
def submit_feedback(
    payload: FeedbackCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Submit feedback for a completed session.
    Only teacher or learner can submit. One review per person per session.
    After submission, recalculates avg_rating for the reviewee.
    """
    # Verify session exists
    session = db.query(SessionModel).filter(SessionModel.id == payload.session_id).first()
    if not session:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Session not found")

    # Session must be completed
    if session.status != "completed":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Feedback can only be submitted for completed sessions",
        )

    # Reviewer must be teacher or learner in the session
    if current_user.id not in (session.teacher_id, session.learner_id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not a participant in this session",
        )

    # Reviewee must be the other participant
    if payload.reviewee_id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot review yourself",
        )
    if payload.reviewee_id not in (session.teacher_id, session.learner_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Reviewee must be the other participant in this session",
        )

    # Check for duplicate review
    existing = (
        db.query(Feedback)
        .filter(
            Feedback.session_id == payload.session_id,
            Feedback.reviewer_id == current_user.id,
        )
        .first()
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="You have already submitted feedback for this session",
        )

    # Create feedback
    tags_json = json.dumps(payload.tags) if payload.tags else None
    fb = Feedback(
        session_id=payload.session_id,
        reviewer_id=current_user.id,
        reviewee_id=payload.reviewee_id,
        rating=payload.rating,
        tags=tags_json,
        comment=payload.comment,
        created_at=datetime.utcnow().isoformat(),
    )
    db.add(fb)
    db.flush()

    # Recalculate avg_rating for the reviewee
    _recalculate_avg_rating(db, payload.reviewee_id)

    # Notify the reviewee
    reviewee = db.query(User).filter(User.id == payload.reviewee_id).first()
    notif = Notification(
        user_id=payload.reviewee_id,
        type="feedback_received",
        title="New Feedback Received",
        body=f"{current_user.name} left you a {payload.rating}-star review",
        ref_id=fb.id,
        ref_type="feedback",
        created_at=datetime.utcnow().isoformat(),
    )
    db.add(notif)
    db.commit()

    # Reload with relationships
    fb = (
        db.query(Feedback)
        .options(
            joinedload(Feedback.reviewer),
            joinedload(Feedback.reviewee),
        )
        .filter(Feedback.id == fb.id)
        .first()
    )
    return FeedbackResponse.model_validate(fb)


@router.get("/session/{session_id}", response_model=list[FeedbackResponse])
def get_session_feedback(
    session_id: int,
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get all feedback for a specific session."""
    feedbacks = (
        db.query(Feedback)
        .options(
            joinedload(Feedback.reviewer),
            joinedload(Feedback.reviewee),
        )
        .filter(Feedback.session_id == session_id)
        .order_by(Feedback.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    return [FeedbackResponse.model_validate(f) for f in feedbacks]


@router.get("/user/{user_id}", response_model=list[FeedbackResponse])
def get_user_feedback(
    user_id: int,
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get all public feedback for a user (excludes hidden comments)."""
    feedbacks = (
        db.query(Feedback)
        .options(
            joinedload(Feedback.reviewer),
            joinedload(Feedback.reviewee),
        )
        .filter(
            Feedback.reviewee_id == user_id,
            Feedback.is_hidden == 0,
        )
        .order_by(Feedback.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    return [FeedbackResponse.model_validate(f) for f in feedbacks]


@router.patch("/{feedback_id}/hide", response_model=FeedbackResponse)
def toggle_hide_feedback(
    feedback_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Toggle is_hidden on feedback. Only the reviewee can hide their own feedback."""
    fb = (
        db.query(Feedback)
        .options(
            joinedload(Feedback.reviewer),
            joinedload(Feedback.reviewee),
        )
        .filter(Feedback.id == feedback_id)
        .first()
    )
    if not fb:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Feedback not found")
    if fb.reviewee_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the reviewee can hide their own feedback",
        )

    fb.is_hidden = 0 if fb.is_hidden else 1
    db.commit()
    db.refresh(fb)
    return FeedbackResponse.model_validate(fb)
