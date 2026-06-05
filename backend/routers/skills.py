"""
Skills router: skill CRUD, user teach/learn skills, availability.
"""

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.models import Skill, User, UserTeachSkill, UserLearnSkill, UserAvailability
from backend.schemas import (
    SkillResponse, SkillCreate,
    TeachSkillCreate, TeachSkillBulkCreate, TeachSkillInfo,
    LearnSkillCreate, LearnSkillBulkCreate, LearnSkillInfo,
    AvailabilityCreate, AvailabilityResponse,
)
from backend.auth import get_current_user

router = APIRouter(tags=["Skills"])


# ─── Skills Master List ─────────────────────────────────────────────────────

@router.get("/skills", response_model=list[SkillResponse])
def list_skills(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    category: str | None = None,
    db: Session = Depends(get_db),
):
    """List all skills, optionally filtered by category."""
    query = db.query(Skill)
    if category:
        query = query.filter(Skill.category == category)
    return query.order_by(Skill.category, Skill.name).offset(skip).limit(limit).all()


@router.post("/skills", response_model=SkillResponse, status_code=status.HTTP_201_CREATED)
def create_skill(
    payload: SkillCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Create a new skill if it doesn't already exist."""
    existing = db.query(Skill).filter(Skill.name == payload.name).first()
    if existing:
        return existing  # Return existing instead of error
    skill = Skill(name=payload.name, category=payload.category)
    db.add(skill)
    db.commit()
    db.refresh(skill)
    return skill


# ─── Teach Skills ───────────────────────────────────────────────────────────

@router.post("/users/me/teach-skills", response_model=list[TeachSkillInfo], status_code=status.HTTP_201_CREATED)
def add_teach_skills(
    payload: TeachSkillBulkCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Add one or more teach skills with proficiency level."""
    added = []
    for item in payload.skills:
        # Verify skill exists
        skill = db.query(Skill).filter(Skill.id == item.skill_id).first()
        if not skill:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Skill with id {item.skill_id} not found",
            )
        # Check duplicate
        existing = (
            db.query(UserTeachSkill)
            .filter(UserTeachSkill.user_id == current_user.id, UserTeachSkill.skill_id == item.skill_id)
            .first()
        )
        if existing:
            continue  # Skip duplicates silently
        ts = UserTeachSkill(
            user_id=current_user.id,
            skill_id=item.skill_id,
            proficiency=item.proficiency,
        )
        db.add(ts)
        db.flush()
        added.append(ts)

    db.commit()
    # Refresh to load relationships
    for ts in added:
        db.refresh(ts)
    return [TeachSkillInfo.model_validate(ts) for ts in added]


@router.delete("/users/me/teach-skills/{skill_id}", status_code=status.HTTP_200_OK)
def remove_teach_skill(
    skill_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Remove a teach skill from the current user."""
    ts = (
        db.query(UserTeachSkill)
        .filter(UserTeachSkill.user_id == current_user.id, UserTeachSkill.skill_id == skill_id)
        .first()
    )
    if not ts:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Teach skill not found")
    db.delete(ts)
    db.commit()
    return {"detail": "Teach skill removed"}


# ─── Learn Skills ───────────────────────────────────────────────────────────

@router.post("/users/me/learn-skills", response_model=list[LearnSkillInfo], status_code=status.HTTP_201_CREATED)
def add_learn_skills(
    payload: LearnSkillBulkCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Add one or more learn skills."""
    added = []
    for item in payload.skills:
        skill = db.query(Skill).filter(Skill.id == item.skill_id).first()
        if not skill:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Skill with id {item.skill_id} not found",
            )
        existing = (
            db.query(UserLearnSkill)
            .filter(UserLearnSkill.user_id == current_user.id, UserLearnSkill.skill_id == item.skill_id)
            .first()
        )
        if existing:
            continue
        ls = UserLearnSkill(user_id=current_user.id, skill_id=item.skill_id)
        db.add(ls)
        db.flush()
        added.append(ls)

    db.commit()
    for ls in added:
        db.refresh(ls)
    return [LearnSkillInfo.model_validate(ls) for ls in added]


@router.delete("/users/me/learn-skills/{skill_id}", status_code=status.HTTP_200_OK)
def remove_learn_skill(
    skill_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Remove a learn skill from the current user."""
    ls = (
        db.query(UserLearnSkill)
        .filter(UserLearnSkill.user_id == current_user.id, UserLearnSkill.skill_id == skill_id)
        .first()
    )
    if not ls:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Learn skill not found")
    db.delete(ls)
    db.commit()
    return {"detail": "Learn skill removed"}


# ─── Availability ────────────────────────────────────────────────────────────

@router.post("/users/me/availability", response_model=list[AvailabilityResponse], status_code=status.HTTP_201_CREATED)
def set_availability(
    payload: AvailabilityCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Replace all availability slots for the current user."""
    # Delete existing
    db.query(UserAvailability).filter(UserAvailability.user_id == current_user.id).delete()
    db.flush()

    created = []
    for slot in payload.slots:
        avail = UserAvailability(
            user_id=current_user.id,
            day=slot.day,
            slot=slot.slot,
        )
        db.add(avail)
        db.flush()
        created.append(avail)

    db.commit()
    for a in created:
        db.refresh(a)
    return [AvailabilityResponse.model_validate(a) for a in created]


@router.get("/users/me/availability", response_model=list[AvailabilityResponse])
def get_my_availability(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get the current user's availability slots."""
    slots = db.query(UserAvailability).filter(UserAvailability.user_id == current_user.id).all()
    return [AvailabilityResponse.model_validate(s) for s in slots]
