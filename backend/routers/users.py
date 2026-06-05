"""
Users router: browse, profile, update, stats.
"""

from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import or_

from backend.database import get_db
from backend.models import User, Skill, UserTeachSkill, UserLearnSkill, Request
from backend.schemas import UserResponse, UserPublicProfile, UserUpdate, UserStats
from backend.auth import get_current_user

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("", response_model=list[UserPublicProfile])
def list_users(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    skill_id: int | None = None,
    skill: str | None = None,
    category: str | None = None,
    rating_min: float | None = None,
    mode: str | None = None,
    year: int | None = None,
    search: str | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List users with optional filters. Supports skill_id, skill name, category, rating, mode, year, and free-text search."""
    query = db.query(User).filter(User.id != current_user.id, User.is_public == 1)
    query = query.options(
        joinedload(User.teach_skills).joinedload(UserTeachSkill.skill),
        joinedload(User.learn_skills).joinedload(UserLearnSkill.skill),
        joinedload(User.availability),
    )

    # Filter by skill_id (user teaches this skill)
    if skill_id is not None:
        user_ids_with_skill = (
            db.query(UserTeachSkill.user_id)
            .filter(UserTeachSkill.skill_id == skill_id)
            .subquery()
        )
        query = query.filter(User.id.in_(user_ids_with_skill))

    # Filter by skill name (user teaches a skill matching this name)
    if skill is not None:
        matching_skill_ids = (
            db.query(Skill.id)
            .filter(Skill.name.ilike(f"%{skill}%"))
            .subquery()
        )
        user_ids_with_skill_name = (
            db.query(UserTeachSkill.user_id)
            .filter(UserTeachSkill.skill_id.in_(matching_skill_ids))
            .subquery()
        )
        query = query.filter(User.id.in_(user_ids_with_skill_name))

    # Filter by category
    if category is not None:
        skills_in_cat = (
            db.query(Skill.id).filter(Skill.category == category).subquery()
        )
        user_ids_in_cat = (
            db.query(UserTeachSkill.user_id)
            .filter(UserTeachSkill.skill_id.in_(skills_in_cat))
            .subquery()
        )
        query = query.filter(User.id.in_(user_ids_in_cat))

    # Filter by minimum rating
    if rating_min is not None:
        query = query.filter(User.avg_rating >= rating_min)

    # Filter by preferred mode
    if mode is not None:
        query = query.filter(or_(User.preferred_mode == mode, User.preferred_mode == "both"))

    # Filter by year
    if year is not None:
        query = query.filter(User.year == year)

    # Free-text search on name or skill name
    if search is not None:
        search_term = f"%{search}%"
        # Find user IDs where a teach skill matches the search
        skill_match_ids = (
            db.query(UserTeachSkill.user_id)
            .join(Skill, UserTeachSkill.skill_id == Skill.id)
            .filter(Skill.name.ilike(search_term))
            .subquery()
        )
        query = query.filter(
            or_(
                User.name.ilike(search_term),
                User.id.in_(skill_match_ids),
            )
        )

    users = query.offset(skip).limit(limit).all()
    return [UserPublicProfile.model_validate(u) for u in users]


@router.get("/me/stats", response_model=UserStats)
def get_my_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get stats for the current user."""
    # Count completed sessions
    from backend.models import Session as SessionModel
    sessions_completed = (
        db.query(SessionModel)
        .filter(
            or_(
                SessionModel.teacher_id == current_user.id,
                SessionModel.learner_id == current_user.id,
            ),
            SessionModel.status == "completed",
        )
        .count()
    )

    # Count unique skills taught (distinct skills from completed sessions as teacher)
    skills_shared = (
        db.query(SessionModel.skill_id)
        .filter(
            SessionModel.teacher_id == current_user.id,
            SessionModel.status == "completed",
            SessionModel.skill_id.isnot(None),
        )
        .distinct()
        .count()
    )

    # Count pending incoming requests
    pending_requests = (
        db.query(Request)
        .filter(
            Request.receiver_id == current_user.id,
            Request.status == "pending",
        )
        .count()
    )

    return UserStats(
        sessions_completed=sessions_completed,
        skills_shared=skills_shared,
        avg_rating=current_user.avg_rating or 0.0,
        pending_requests=pending_requests,
        coin_balance=current_user.coin_balance or 20,
    )


@router.get("/{user_id}", response_model=UserPublicProfile)
def get_user_profile(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get a user's public profile."""
    user = (
        db.query(User)
        .options(
            joinedload(User.teach_skills).joinedload(UserTeachSkill.skill),
            joinedload(User.learn_skills).joinedload(UserLearnSkill.skill),
            joinedload(User.availability),
        )
        .filter(User.id == user_id)
        .first()
    )
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    return UserPublicProfile.model_validate(user)


@router.patch("/me", response_model=UserResponse)
def update_my_profile(
    payload: UserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update the current user's profile fields."""
    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(current_user, field, value)
    current_user.updated_at = datetime.utcnow().isoformat()
    db.commit()
    db.refresh(current_user)
    return UserResponse.model_validate(current_user)
