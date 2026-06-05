"""
Coins router: balance and transaction history.
"""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.models import User, CoinTransaction
from backend.schemas import CoinBalance, CoinTransactionResponse
from backend.auth import get_current_user

router = APIRouter(prefix="/coins", tags=["Coins"])


@router.get("/balance", response_model=CoinBalance)
def get_balance(
    current_user: User = Depends(get_current_user),
):
    """Get current coin balance."""
    return CoinBalance(balance=current_user.coin_balance or 0)


@router.get("/history", response_model=list[CoinTransactionResponse])
def get_history(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get all coin transactions for the current user."""
    transactions = (
        db.query(CoinTransaction)
        .filter(CoinTransaction.user_id == current_user.id)
        .order_by(CoinTransaction.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    return [CoinTransactionResponse.model_validate(t) for t in transactions]
