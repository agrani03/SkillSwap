"""
Pydantic v2 schemas for SkillSwap API request/response models.
"""

from typing import Optional, List
from pydantic import BaseModel, EmailStr, Field, ConfigDict


# ─── Auth ────────────────────────────────────────────────────────────────────

class UserCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=128)

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: Optional["UserResponse"] = None


# ─── User ────────────────────────────────────────────────────────────────────

class UserUpdate(BaseModel):
    name: Optional[str] = Field(None, max_length=100)
    college: Optional[str] = Field(None, max_length=200)
    branch: Optional[str] = Field(None, max_length=100)
    year: Optional[int] = Field(None, ge=1, le=6)
    bio: Optional[str] = Field(None, max_length=500)
    avatar_url: Optional[str] = None
    linkedin: Optional[str] = None
    github: Optional[str] = None
    portfolio: Optional[str] = None
    preferred_mode: Optional[str] = None  # online/offline/both
    is_open: Optional[int] = None
    is_public: Optional[int] = None

class SkillInfo(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    category: str

class TeachSkillInfo(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    skill_id: int
    skill: SkillInfo
    proficiency: str

class LearnSkillInfo(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    skill_id: int
    skill: SkillInfo

class AvailabilityInfo(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    day: str
    slot: str

class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    email: str
    college: Optional[str] = None
    branch: Optional[str] = None
    year: Optional[int] = None
    bio: Optional[str] = None
    avatar_url: Optional[str] = None
    linkedin: Optional[str] = None
    github: Optional[str] = None
    portfolio: Optional[str] = None
    preferred_mode: str = "both"
    is_open: int = 1
    is_public: int = 1
    coin_balance: int = 20
    avg_rating: float = 0.0
    session_count: int = 0
    created_at: Optional[str] = None
    updated_at: Optional[str] = None
    teach_skills: List[TeachSkillInfo] = []
    learn_skills: List[LearnSkillInfo] = []
    availability: List[AvailabilityInfo] = []

class UserPublicProfile(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    college: Optional[str] = None
    branch: Optional[str] = None
    year: Optional[int] = None
    bio: Optional[str] = None
    avatar_url: Optional[str] = None
    linkedin: Optional[str] = None
    github: Optional[str] = None
    portfolio: Optional[str] = None
    preferred_mode: str = "both"
    is_open: int = 1
    avg_rating: float = 0.0
    session_count: int = 0
    teach_skills: List[TeachSkillInfo] = []
    learn_skills: List[LearnSkillInfo] = []
    availability: List[AvailabilityInfo] = []

class UserStats(BaseModel):
    sessions_completed: int = 0
    skills_shared: int = 0
    avg_rating: float = 0.0
    pending_requests: int = 0
    coin_balance: int = 20


# ─── Skills ──────────────────────────────────────────────────────────────────

class SkillResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    category: str

class SkillCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    category: str = Field(..., min_length=1, max_length=50)

class TeachSkillCreate(BaseModel):
    skill_id: int
    proficiency: str = "intermediate"  # beginner/intermediate/expert

class TeachSkillBulkCreate(BaseModel):
    skills: List[TeachSkillCreate]

class LearnSkillCreate(BaseModel):
    skill_id: int

class LearnSkillBulkCreate(BaseModel):
    skills: List[LearnSkillCreate]


# ─── Availability ────────────────────────────────────────────────────────────

class AvailabilitySlot(BaseModel):
    day: str  # Mon/Tue/Wed/Thu/Fri/Sat/Sun
    slot: str  # Morning/Afternoon/Evening/Night

class AvailabilityCreate(BaseModel):
    slots: List[AvailabilitySlot]

class AvailabilityResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    day: str
    slot: str


# ─── Requests ────────────────────────────────────────────────────────────────

class RequestCreate(BaseModel):
    receiver_id: int
    skill_id: Optional[int] = None
    message: Optional[str] = Field(None, max_length=300)

class RequestUpdate(BaseModel):
    rejection_reason: Optional[str] = Field(None, max_length=300)

class SenderInfo(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    avatar_url: Optional[str] = None
    branch: Optional[str] = None
    year: Optional[int] = None
    avg_rating: float = 0.0

class ReceiverInfo(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    avatar_url: Optional[str] = None
    branch: Optional[str] = None
    year: Optional[int] = None
    avg_rating: float = 0.0

class RequestResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    sender_id: int
    receiver_id: int
    skill_id: Optional[int] = None
    message: Optional[str] = None
    status: str
    rejection_reason: Optional[str] = None
    created_at: Optional[str] = None
    expires_at: Optional[str] = None
    sender: Optional[SenderInfo] = None
    receiver: Optional[ReceiverInfo] = None
    skill: Optional[SkillInfo] = None


# ─── Sessions ────────────────────────────────────────────────────────────────

class SessionCreate(BaseModel):
    teacher_id: int
    learner_id: int
    skill_id: Optional[int] = None
    scheduled_at: str  # ISO datetime
    duration_min: int = 60
    mode: str = "online"
    meeting_link: Optional[str] = None
    location: Optional[str] = None
    notes: Optional[str] = None

class SessionUpdate(BaseModel):
    scheduled_at: Optional[str] = None
    duration_min: Optional[int] = None
    mode: Optional[str] = None
    meeting_link: Optional[str] = None
    location: Optional[str] = None
    notes: Optional[str] = None

class SessionCancelBody(BaseModel):
    cancel_reason: Optional[str] = Field(None, max_length=300)

class SessionUserInfo(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    avatar_url: Optional[str] = None

class SessionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    teacher_id: int
    learner_id: int
    skill_id: Optional[int] = None
    scheduled_at: str
    duration_min: int = 60
    mode: str = "online"
    meeting_link: Optional[str] = None
    location: Optional[str] = None
    notes: Optional[str] = None
    status: str = "scheduled"
    cancel_reason: Optional[str] = None
    reminder_set: int = 0
    created_at: Optional[str] = None
    updated_at: Optional[str] = None
    teacher: Optional[SessionUserInfo] = None
    learner: Optional[SessionUserInfo] = None
    skill: Optional[SkillInfo] = None

class ConflictCheckQuery(BaseModel):
    scheduled_at: str
    duration_min: int = 60


# ─── Feedback ────────────────────────────────────────────────────────────────

class FeedbackCreate(BaseModel):
    session_id: int
    reviewee_id: int
    rating: int = Field(..., ge=1, le=5)
    tags: Optional[List[str]] = None
    comment: Optional[str] = Field(None, max_length=500)

class FeedbackResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    session_id: int
    reviewer_id: int
    reviewee_id: int
    rating: int
    tags: Optional[str] = None  # JSON string
    comment: Optional[str] = None
    is_hidden: int = 0
    created_at: Optional[str] = None
    reviewer: Optional[SessionUserInfo] = None
    reviewee: Optional[SessionUserInfo] = None


# ─── Notifications ───────────────────────────────────────────────────────────

class NotificationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    user_id: int
    type: str
    title: str
    body: Optional[str] = None
    is_read: int = 0
    ref_id: Optional[int] = None
    ref_type: Optional[str] = None
    created_at: Optional[str] = None

class UnreadCount(BaseModel):
    unread: int


# ─── Coins ───────────────────────────────────────────────────────────────────

class CoinBalance(BaseModel):
    balance: int

class CoinTransactionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    user_id: int
    delta: int
    reason: Optional[str] = None
    session_id: Optional[int] = None
    created_at: Optional[str] = None


# ─── Matches ─────────────────────────────────────────────────────────────────

class MatchBreakdown(BaseModel):
    skill_score: float = 0.0
    reciprocity_score: float = 0.0
    availability_score: float = 0.0
    experience_score: float = 0.0

class MatchResponse(BaseModel):
    user: UserPublicProfile
    score: float
    breakdown: MatchBreakdown
    reasons: List[str] = []

class MatchListResponse(BaseModel):
    matches: List[MatchResponse]


# ─── Admin ───────────────────────────────────────────────────────────────────

class SeedSummary(BaseModel):
    users_created: int = 0
    skills_seeded: int = 0
    teach_skills_assigned: int = 0
    learn_skills_assigned: int = 0
    availability_slots: int = 0
    requests_created: int = 0
    sessions_created: int = 0
    feedback_created: int = 0
    notifications_created: int = 0

class HealthCheck(BaseModel):
    status: str = "ok"
    version: str = "1.0"
