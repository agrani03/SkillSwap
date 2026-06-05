"""
SQLAlchemy ORM models for SkillSwap.
All 11 tables matching the PRD schema exactly.
"""

from datetime import datetime, timedelta
from sqlalchemy import (
    Column, Integer, String, Text, Float, ForeignKey, UniqueConstraint, CheckConstraint
)
from sqlalchemy.orm import relationship
from backend.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False, index=True)
    password_hash = Column(String, nullable=False)
    college = Column(String, nullable=True)
    branch = Column(String, nullable=True)
    year = Column(Integer, nullable=True)
    bio = Column(Text, nullable=True)
    avatar_url = Column(String, nullable=True)
    linkedin = Column(String, nullable=True)
    github = Column(String, nullable=True)
    portfolio = Column(String, nullable=True)
    preferred_mode = Column(String, default="both")  # online/offline/both
    is_open = Column(Integer, default=1)  # open to requests toggle
    is_public = Column(Integer, default=1)  # profile visibility
    coin_balance = Column(Integer, default=20)
    avg_rating = Column(Float, default=0.0)
    session_count = Column(Integer, default=0)
    created_at = Column(String, default=lambda: datetime.utcnow().isoformat())
    updated_at = Column(String, default=lambda: datetime.utcnow().isoformat())

    # Relationships
    teach_skills = relationship("UserTeachSkill", back_populates="user", cascade="all, delete-orphan")
    learn_skills = relationship("UserLearnSkill", back_populates="user", cascade="all, delete-orphan")
    availability = relationship("UserAvailability", back_populates="user", cascade="all, delete-orphan")
    sent_requests = relationship("Request", foreign_keys="Request.sender_id", back_populates="sender")
    received_requests = relationship("Request", foreign_keys="Request.receiver_id", back_populates="receiver")
    teacher_sessions = relationship("Session", foreign_keys="Session.teacher_id", back_populates="teacher")
    learner_sessions = relationship("Session", foreign_keys="Session.learner_id", back_populates="learner")
    given_feedback = relationship("Feedback", foreign_keys="Feedback.reviewer_id", back_populates="reviewer")
    received_feedback = relationship("Feedback", foreign_keys="Feedback.reviewee_id", back_populates="reviewee")
    notifications = relationship("Notification", back_populates="user", cascade="all, delete-orphan")
    coin_transactions = relationship("CoinTransaction", back_populates="user", cascade="all, delete-orphan")


class Skill(Base):
    __tablename__ = "skills"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String, unique=True, nullable=False)
    category = Column(String, nullable=False)  # Tech, Design, Music, Language, Creative, Other


class UserTeachSkill(Base):
    __tablename__ = "user_teach_skills"

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    skill_id = Column(Integer, ForeignKey("skills.id"), nullable=False)
    proficiency = Column(String, default="intermediate")  # beginner/intermediate/expert

    __table_args__ = (UniqueConstraint("user_id", "skill_id", name="uq_user_teach_skill"),)

    user = relationship("User", back_populates="teach_skills")
    skill = relationship("Skill")


class UserLearnSkill(Base):
    __tablename__ = "user_learn_skills"

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    skill_id = Column(Integer, ForeignKey("skills.id"), nullable=False)

    __table_args__ = (UniqueConstraint("user_id", "skill_id", name="uq_user_learn_skill"),)

    user = relationship("User", back_populates="learn_skills")
    skill = relationship("Skill")


class UserAvailability(Base):
    __tablename__ = "user_availability"

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    day = Column(String, nullable=False)  # Mon/Tue/Wed/Thu/Fri/Sat/Sun
    slot = Column(String, nullable=False)  # Morning/Afternoon/Evening/Night

    __table_args__ = (UniqueConstraint("user_id", "day", "slot", name="uq_user_availability"),)

    user = relationship("User", back_populates="availability")


class Request(Base):
    __tablename__ = "requests"

    id = Column(Integer, primary_key=True, autoincrement=True)
    sender_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    receiver_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    skill_id = Column(Integer, ForeignKey("skills.id"), nullable=True)
    message = Column(Text, nullable=True)
    status = Column(String, default="pending")  # pending/accepted/rejected/withdrawn/expired
    rejection_reason = Column(Text, nullable=True)
    created_at = Column(String, default=lambda: datetime.utcnow().isoformat())
    expires_at = Column(String, default=lambda: (datetime.utcnow() + timedelta(days=7)).isoformat())

    __table_args__ = (UniqueConstraint("sender_id", "receiver_id", name="uq_request_pair"),)

    sender = relationship("User", foreign_keys=[sender_id], back_populates="sent_requests")
    receiver = relationship("User", foreign_keys=[receiver_id], back_populates="received_requests")
    skill = relationship("Skill")


class Session(Base):
    __tablename__ = "sessions"

    id = Column(Integer, primary_key=True, autoincrement=True)
    teacher_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    learner_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    skill_id = Column(Integer, ForeignKey("skills.id"), nullable=True)
    scheduled_at = Column(String, nullable=False)  # ISO datetime
    duration_min = Column(Integer, default=60)
    mode = Column(String, default="online")  # online/offline/hybrid
    meeting_link = Column(String, nullable=True)
    location = Column(String, nullable=True)
    notes = Column(Text, nullable=True)
    status = Column(String, default="scheduled")  # scheduled/completed/cancelled/no_show
    cancel_reason = Column(Text, nullable=True)
    reminder_set = Column(Integer, default=0)
    created_at = Column(String, default=lambda: datetime.utcnow().isoformat())
    updated_at = Column(String, default=lambda: datetime.utcnow().isoformat())

    teacher = relationship("User", foreign_keys=[teacher_id], back_populates="teacher_sessions")
    learner = relationship("User", foreign_keys=[learner_id], back_populates="learner_sessions")
    skill = relationship("Skill")
    feedback_list = relationship("Feedback", back_populates="session")


class Feedback(Base):
    __tablename__ = "feedback"

    id = Column(Integer, primary_key=True, autoincrement=True)
    session_id = Column(Integer, ForeignKey("sessions.id"), nullable=False)
    reviewer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    reviewee_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    rating = Column(Integer, nullable=False)
    tags = Column(Text, nullable=True)  # JSON array
    comment = Column(Text, nullable=True)
    is_hidden = Column(Integer, default=0)
    created_at = Column(String, default=lambda: datetime.utcnow().isoformat())

    __table_args__ = (
        UniqueConstraint("session_id", "reviewer_id", name="uq_feedback_session_reviewer"),
        CheckConstraint("rating BETWEEN 1 AND 5", name="ck_feedback_rating"),
    )

    session = relationship("Session", back_populates="feedback_list")
    reviewer = relationship("User", foreign_keys=[reviewer_id], back_populates="given_feedback")
    reviewee = relationship("User", foreign_keys=[reviewee_id], back_populates="received_feedback")


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    type = Column(String, nullable=False)  # request_received/request_accepted/session_scheduled/feedback_received/match_found
    title = Column(String, nullable=False)
    body = Column(Text, nullable=True)
    is_read = Column(Integer, default=0)
    ref_id = Column(Integer, nullable=True)
    ref_type = Column(String, nullable=True)  # requests/sessions/feedback
    created_at = Column(String, default=lambda: datetime.utcnow().isoformat())

    user = relationship("User", back_populates="notifications")


class CoinTransaction(Base):
    __tablename__ = "coin_transactions"

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    delta = Column(Integer, nullable=False)  # +10 or -10
    reason = Column(Text, nullable=True)
    session_id = Column(Integer, ForeignKey("sessions.id"), nullable=True)
    created_at = Column(String, default=lambda: datetime.utcnow().isoformat())

    user = relationship("User", back_populates="coin_transactions")
    session = relationship("Session")


class MatchCache(Base):
    __tablename__ = "match_cache"

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_a = Column(Integer, ForeignKey("users.id"), nullable=False)
    user_b = Column(Integer, ForeignKey("users.id"), nullable=False)
    score = Column(Float, nullable=False)
    breakdown = Column(Text, nullable=True)  # JSON
    computed_at = Column(String, default=lambda: datetime.utcnow().isoformat())

    __table_args__ = (UniqueConstraint("user_a", "user_b", name="uq_match_cache_pair"),)
