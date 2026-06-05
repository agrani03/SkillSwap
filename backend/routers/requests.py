"""
Requests router: connection request management.
"""

from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import or_

from backend.database import get_db
from backend.models import User, Request, Notification
from backend.schemas import RequestCreate, RequestResponse, RequestUpdate
from backend.auth import get_current_user

router = APIRouter(prefix="/requests", tags=["Requests"])


def _request_to_response(req: Request) -> RequestResponse:
    """Convert a Request ORM object to a RequestResponse schema."""
    return RequestResponse.model_validate(req)


@router.get("", response_model=list[RequestResponse])
def get_all_requests(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get all requests (incoming + outgoing) for current user."""
    requests = (
        db.query(Request)
        .options(
            joinedload(Request.sender),
            joinedload(Request.receiver),
            joinedload(Request.skill),
        )
        .filter(
            or_(
                Request.sender_id == current_user.id,
                Request.receiver_id == current_user.id,
            )
        )
        .order_by(Request.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    return [_request_to_response(r) for r in requests]


@router.get("/incoming", response_model=list[RequestResponse])
def get_incoming_requests(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get incoming requests for current user."""
    requests = (
        db.query(Request)
        .options(
            joinedload(Request.sender),
            joinedload(Request.receiver),
            joinedload(Request.skill),
        )
        .filter(Request.receiver_id == current_user.id)
        .order_by(Request.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    return [_request_to_response(r) for r in requests]


@router.get("/outgoing", response_model=list[RequestResponse])
def get_outgoing_requests(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get outgoing requests for current user."""
    requests = (
        db.query(Request)
        .options(
            joinedload(Request.sender),
            joinedload(Request.receiver),
            joinedload(Request.skill),
        )
        .filter(Request.sender_id == current_user.id)
        .order_by(Request.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    return [_request_to_response(r) for r in requests]


@router.post("", response_model=RequestResponse, status_code=status.HTTP_201_CREATED)
def send_request(
    payload: RequestCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Send a connection request.
    Validations: not self, not duplicate, receiver is_open, sender < 10 pending outgoing.
    """
    # Cannot send request to self
    if payload.receiver_id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot send a request to yourself",
        )

    # Check receiver exists
    receiver = db.query(User).filter(User.id == payload.receiver_id).first()
    if not receiver:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Receiver not found",
        )

    # Check receiver is open to requests
    if not receiver.is_open:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"{receiver.name} is not currently accepting connection requests",
        )

    # Check for duplicate active request
    existing = (
        db.query(Request)
        .filter(
            Request.sender_id == current_user.id,
            Request.receiver_id == payload.receiver_id,
            Request.status.in_(["pending", "accepted"]),
        )
        .first()
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="You already have an active request with this user",
        )

    # Check sender pending limit (max 10)
    pending_count = (
        db.query(Request)
        .filter(Request.sender_id == current_user.id, Request.status == "pending")
        .count()
    )
    if pending_count >= 10:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You have reached the maximum of 10 pending outgoing requests. Please wait for responses or withdraw existing requests.",
        )

    # Create request
    from datetime import timedelta
    req = Request(
        sender_id=current_user.id,
        receiver_id=payload.receiver_id,
        skill_id=payload.skill_id,
        message=payload.message,
        status="pending",
        created_at=datetime.utcnow().isoformat(),
        expires_at=(datetime.utcnow() + timedelta(days=7)).isoformat(),
    )
    db.add(req)
    db.flush()

    # Create notification for receiver
    notif = Notification(
        user_id=payload.receiver_id,
        type="request_received",
        title="New Connection Request",
        body=f"{current_user.name} wants to connect with you",
        ref_id=req.id,
        ref_type="requests",
        created_at=datetime.utcnow().isoformat(),
    )
    db.add(notif)
    db.commit()

    # Reload with relationships
    req = (
        db.query(Request)
        .options(
            joinedload(Request.sender),
            joinedload(Request.receiver),
            joinedload(Request.skill),
        )
        .filter(Request.id == req.id)
        .first()
    )
    return _request_to_response(req)


@router.patch("/{request_id}/accept", response_model=RequestResponse)
def accept_request(
    request_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Accept an incoming request. Only the receiver can accept."""
    req = (
        db.query(Request)
        .options(
            joinedload(Request.sender),
            joinedload(Request.receiver),
            joinedload(Request.skill),
        )
        .filter(Request.id == request_id)
        .first()
    )
    if not req:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Request not found")
    if req.receiver_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only the receiver can accept this request")
    if req.status != "pending":
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Cannot accept a request with status '{req.status}'")

    req.status = "accepted"
    db.flush()

    # Notify sender
    notif = Notification(
        user_id=req.sender_id,
        type="request_accepted",
        title="Request Accepted",
        body=f"{current_user.name} accepted your connection request",
        ref_id=req.id,
        ref_type="requests",
        created_at=datetime.utcnow().isoformat(),
    )
    db.add(notif)
    db.commit()
    db.refresh(req)

    return _request_to_response(req)


@router.patch("/{request_id}/reject", response_model=RequestResponse)
def reject_request(
    request_id: int,
    payload: RequestUpdate | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Reject an incoming request with optional reason. Only the receiver can reject."""
    req = (
        db.query(Request)
        .options(
            joinedload(Request.sender),
            joinedload(Request.receiver),
            joinedload(Request.skill),
        )
        .filter(Request.id == request_id)
        .first()
    )
    if not req:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Request not found")
    if req.receiver_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only the receiver can reject this request")
    if req.status != "pending":
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Cannot reject a request with status '{req.status}'")

    req.status = "rejected"
    if payload and payload.rejection_reason:
        req.rejection_reason = payload.rejection_reason
    db.flush()

    # Notify sender
    notif = Notification(
        user_id=req.sender_id,
        type="request_rejected",
        title="Request Declined",
        body=f"{current_user.name} declined your connection request",
        ref_id=req.id,
        ref_type="requests",
        created_at=datetime.utcnow().isoformat(),
    )
    db.add(notif)
    db.commit()
    db.refresh(req)

    return _request_to_response(req)


@router.patch("/{request_id}/withdraw", response_model=RequestResponse)
def withdraw_request(
    request_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Withdraw a pending request. Only the sender can withdraw."""
    req = (
        db.query(Request)
        .options(
            joinedload(Request.sender),
            joinedload(Request.receiver),
            joinedload(Request.skill),
        )
        .filter(Request.id == request_id)
        .first()
    )
    if not req:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Request not found")
    if req.sender_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only the sender can withdraw this request")
    if req.status != "pending":
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Cannot withdraw a request with status '{req.status}'")

    req.status = "withdrawn"
    db.commit()
    db.refresh(req)

    return _request_to_response(req)
