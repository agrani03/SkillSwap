"""
Matches router: AI matching engine with caching.
Implements the exact matching algorithm from the PRD.
"""

import json
from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from backend.database import get_db
from backend.models import (
    User, Skill, UserTeachSkill, UserLearnSkill, UserAvailability, MatchCache,
)
from backend.schemas import (
    MatchResponse, MatchListResponse, MatchBreakdown, UserPublicProfile,
)
from backend.auth import get_current_user

router = APIRouter(prefix="/matches", tags=["Matches"])

CACHE_TTL_MINUTES = 10
PROFICIENCY_MAP = {"beginner": 1, "intermediate": 2, "expert": 3}


def _get_user_teach_skills(db: Session, user_id: int) -> list[dict]:
    """Get user's teach skills with skill info and proficiency."""
    rows = (
        db.query(UserTeachSkill, Skill)
        .join(Skill, UserTeachSkill.skill_id == Skill.id)
        .filter(UserTeachSkill.user_id == user_id)
        .all()
    )
    return [{"skill_id": ts.skill_id, "skill_name": s.name, "proficiency": ts.proficiency} for ts, s in rows]


def _get_user_learn_skills(db: Session, user_id: int) -> list[dict]:
    """Get user's learn skill IDs."""
    rows = (
        db.query(UserLearnSkill, Skill)
        .join(Skill, UserLearnSkill.skill_id == Skill.id)
        .filter(UserLearnSkill.user_id == user_id)
        .all()
    )
    return [{"skill_id": ls.skill_id, "skill_name": s.name} for ls, s in rows]


def _get_user_availability(db: Session, user_id: int) -> set[tuple[str, str]]:
    """Get user's availability as a set of (day, slot) tuples."""
    rows = db.query(UserAvailability).filter(UserAvailability.user_id == user_id).all()
    return {(a.day, a.slot) for a in rows}


def compute_match_score(db: Session, user_a_id: int, user_b_id: int) -> dict:
    """
    Compute match score between two users using the PRD algorithm.
    Returns dict with score, breakdown, and reasons.
    """
    a_teach = _get_user_teach_skills(db, user_a_id)
    a_learn = _get_user_learn_skills(db, user_a_id)
    b_teach = _get_user_teach_skills(db, user_b_id)
    b_learn = _get_user_learn_skills(db, user_b_id)
    a_avail = _get_user_availability(db, user_a_id)
    b_avail = _get_user_availability(db, user_b_id)

    a_teach_ids = {t["skill_id"] for t in a_teach}
    a_learn_ids = {l["skill_id"] for l in a_learn}
    b_teach_ids = {t["skill_id"] for t in b_teach}
    b_learn_ids = {l["skill_id"] for l in b_learn}

    a_teach_map = {t["skill_id"]: t for t in a_teach}
    b_teach_map = {t["skill_id"]: t for t in b_teach}
    a_learn_map = {l["skill_id"]: l for l in a_learn}
    b_learn_map = {l["skill_id"]: l for l in b_learn}

    reasons = []

    # ─── Skill Score (45%) ───────────────────────────────────────────────
    # B teaches what A wants to learn
    b_teaches_a_wants = a_learn_ids & b_teach_ids
    # A teaches what B wants to learn
    a_teaches_b_wants = b_learn_ids & a_teach_ids

    overlap_count = len(b_teaches_a_wants) + len(a_teaches_b_wants)
    max_possible = max(len(a_learn_ids), 1)
    skill_score = (overlap_count / max_possible) * 100
    skill_score = min(skill_score, 100)

    for sid in b_teaches_a_wants:
        skill_name = b_teach_map[sid]["skill_name"]
        reasons.append(f"They teach {skill_name}, which you want to learn")

    for sid in a_teaches_b_wants:
        skill_name = a_teach_map[sid]["skill_name"]
        reasons.append(f"You teach {skill_name}, which they want to learn")

    # ─── Reciprocity Score (30%) ─────────────────────────────────────────
    a_can_teach_b = bool(a_teaches_b_wants)
    b_can_teach_a = bool(b_teaches_a_wants)

    if a_can_teach_b and b_can_teach_a:
        reciprocity_score = 100
        reasons.append("Mutual skill exchange possible")
    elif a_can_teach_b or b_can_teach_a:
        reciprocity_score = 50
    else:
        reciprocity_score = 0

    # ─── Availability Score (15%) ────────────────────────────────────────
    overlap_slots = a_avail & b_avail
    availability_score = min((len(overlap_slots) / 3) * 100, 100)

    if overlap_slots:
        reasons.append(f"{len(overlap_slots)} overlapping availability slot{'s' if len(overlap_slots) != 1 else ''}")

    # ─── Experience Score (10%) ──────────────────────────────────────────
    # Average proficiency of teacher vs learner for overlapping skills
    experience_scores = []

    for sid in b_teaches_a_wants:
        teacher_level = PROFICIENCY_MAP.get(b_teach_map[sid]["proficiency"], 2)
        # Learner level is beginner by default (they want to learn)
        learner_level = 1
        if teacher_level > learner_level:
            experience_scores.append(100)
        elif teacher_level == learner_level:
            experience_scores.append(60)
        else:
            experience_scores.append(20)

    for sid in a_teaches_b_wants:
        teacher_level = PROFICIENCY_MAP.get(a_teach_map[sid]["proficiency"], 2)
        learner_level = 1
        if teacher_level > learner_level:
            experience_scores.append(100)
        elif teacher_level == learner_level:
            experience_scores.append(60)
        else:
            experience_scores.append(20)

    experience_score = (sum(experience_scores) / len(experience_scores)) if experience_scores else 0

    # ─── Total Score ─────────────────────────────────────────────────────
    total = (
        skill_score * 0.45
        + reciprocity_score * 0.30
        + availability_score * 0.15
        + experience_score * 0.10
    )
    total = round(total, 1)

    breakdown = {
        "skill_score": round(skill_score, 1),
        "reciprocity_score": round(reciprocity_score, 1),
        "availability_score": round(availability_score, 1),
        "experience_score": round(experience_score, 1),
    }

    return {
        "score": total,
        "breakdown": breakdown,
        "reasons": reasons,
    }


@router.get("", response_model=MatchListResponse)
def get_matches(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Return top 20 matches for the current user. Uses cache if fresh (< 10 min)."""
    now = datetime.utcnow()
    cutoff = (now - timedelta(minutes=CACHE_TTL_MINUTES)).isoformat()

    # Check for cached matches
    cached = (
        db.query(MatchCache)
        .filter(MatchCache.user_a == current_user.id, MatchCache.computed_at > cutoff)
        .order_by(MatchCache.score.desc())
        .limit(20)
        .all()
    )

    if cached:
        matches = []
        for c in cached:
            user_b = (
                db.query(User)
                .options(
                    joinedload(User.teach_skills).joinedload(UserTeachSkill.skill),
                    joinedload(User.learn_skills).joinedload(UserLearnSkill.skill),
                    joinedload(User.availability),
                )
                .filter(User.id == c.user_b)
                .first()
            )
            if not user_b:
                continue
            breakdown_data = json.loads(c.breakdown) if c.breakdown else {}
            # Recompute reasons on the fly (they're lightweight)
            result = compute_match_score(db, current_user.id, user_b.id)
            matches.append(MatchResponse(
                user=UserPublicProfile.model_validate(user_b),
                score=c.score,
                breakdown=MatchBreakdown(**breakdown_data),
                reasons=result["reasons"],
            ))
        return MatchListResponse(matches=matches)

    # No cache — compute fresh
    return _compute_and_cache_matches(db, current_user)


@router.get("/{user_id}", response_model=MatchResponse)
def get_match_with_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Compute/return match score between current user and given user."""
    target = (
        db.query(User)
        .options(
            joinedload(User.teach_skills).joinedload(UserTeachSkill.skill),
            joinedload(User.learn_skills).joinedload(UserLearnSkill.skill),
            joinedload(User.availability),
        )
        .filter(User.id == user_id)
        .first()
    )
    if not target:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    result = compute_match_score(db, current_user.id, user_id)
    return MatchResponse(
        user=UserPublicProfile.model_validate(target),
        score=result["score"],
        breakdown=MatchBreakdown(**result["breakdown"]),
        reasons=result["reasons"],
    )


@router.post("/refresh", response_model=MatchListResponse)
def refresh_matches(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Invalidate cache and recompute matches for current user."""
    # Delete old cache
    db.query(MatchCache).filter(MatchCache.user_a == current_user.id).delete()
    db.commit()
    return _compute_and_cache_matches(db, current_user)


def _compute_and_cache_matches(db: Session, current_user: User) -> MatchListResponse:
    """Compute match scores against all other users, cache results, return top 20."""
    other_users = (
        db.query(User)
        .options(
            joinedload(User.teach_skills).joinedload(UserTeachSkill.skill),
            joinedload(User.learn_skills).joinedload(UserLearnSkill.skill),
            joinedload(User.availability),
        )
        .filter(User.id != current_user.id, User.is_public == 1)
        .all()
    )

    scored = []
    now_iso = datetime.utcnow().isoformat()

    for user in other_users:
        result = compute_match_score(db, current_user.id, user.id)
        if result["score"] <= 0:
            continue

        # Cache result
        existing_cache = (
            db.query(MatchCache)
            .filter(MatchCache.user_a == current_user.id, MatchCache.user_b == user.id)
            .first()
        )
        if existing_cache:
            existing_cache.score = result["score"]
            existing_cache.breakdown = json.dumps(result["breakdown"])
            existing_cache.computed_at = now_iso
        else:
            cache_entry = MatchCache(
                user_a=current_user.id,
                user_b=user.id,
                score=result["score"],
                breakdown=json.dumps(result["breakdown"]),
                computed_at=now_iso,
            )
            db.add(cache_entry)

        scored.append(MatchResponse(
            user=UserPublicProfile.model_validate(user),
            score=result["score"],
            breakdown=MatchBreakdown(**result["breakdown"]),
            reasons=result["reasons"],
        ))

    db.commit()

    # Sort by score descending, take top 20
    scored.sort(key=lambda m: m.score, reverse=True)
    return MatchListResponse(matches=scored[:20])
