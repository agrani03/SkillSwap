"""
Admin router: seed data, list users, delete users.
All endpoints require X-Admin-Token header.
"""

from fastapi import APIRouter, Depends, HTTPException, Header, Query, status
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.models import User
from backend.schemas import SeedSummary, UserResponse
from backend.seed import run_seed

ADMIN_TOKEN = "skillswap_admin_2025"

router = APIRouter(prefix="/admin", tags=["Admin"])


def verify_admin_token(x_admin_token: str = Header(...)):
    """Dependency: verify the admin token from request header."""
    if x_admin_token != ADMIN_TOKEN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Invalid admin token",
        )
    return True


@router.post("/seed", response_model=SeedSummary)
def seed_database(
    db: Session = Depends(get_db),
    _: bool = Depends(verify_admin_token),
):
    """Run the seed script to populate the database with fake data."""
    summary = run_seed(db)
    return SeedSummary(**summary)


@router.get("/users", response_model=list[UserResponse])
def list_all_users(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
    _: bool = Depends(verify_admin_token),
):
    """List all users with their complete profiles (admin only)."""
    users = db.query(User).offset(skip).limit(limit).all()
    return [UserResponse.model_validate(u) for u in users]


@router.delete("/users/{user_id}", status_code=status.HTTP_200_OK)
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    _: bool = Depends(verify_admin_token),
):
    """Hard delete a user and all associated data (admin only)."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )
    db.delete(user)
    db.commit()
    return {"detail": f"User {user.name} (id={user_id}) deleted successfully"}
