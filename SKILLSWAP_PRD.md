# SkillSwap — Product Requirements Document (PRD)
**Version:** 1.0  
**Last Updated:** June 2025  
**Type:** Hackathon MVP (24–48 hrs)  
**Stack:** React + FastAPI + SQLite  

---

## Table of Contents

1. [Product Overview](#1-product-overview)
2. [Goals & Success Metrics](#2-goals--success-metrics)
3. [User Personas](#3-user-personas)
4. [Feature Inventory (with Gap Fills)](#4-feature-inventory-with-gap-fills)
5. [Full Page & Route Map](#5-full-page--route-map)
6. [Data Models](#6-data-models)
7. [API Contract](#7-api-contract)
8. [Authentication & Security](#8-authentication--security)
9. [AI Matching Engine Spec](#9-ai-matching-engine-spec)
10. [Missing Features & Gap Analysis](#10-missing-features--gap-analysis)
11. [Project File Structure](#11-project-file-structure)
12. [Execution Strategy for AI Agents](#12-execution-strategy-for-ai-agents)

---

## 1. Product Overview

### What is SkillSwap?

SkillSwap is a peer-to-peer skill exchange platform for students. It allows students to list skills they can teach and skills they want to learn, get intelligently matched with compatible peers, schedule sessions, and build a reputation through ratings.

### Core Value Proposition

> "Stop paying for courses. Learn from your classmates. Teach what you know. Grow together."

### The Problem

Students have skills that peers need — but there is no structured platform to:
- Discover who can teach what
- Coordinate mutual learning
- Build credibility as a peer mentor
- Track skill growth over time

### The Solution

A lightweight, card-based platform with smart matching, session scheduling, and a reputation system — built to work in a college environment.

---

## 2. Goals & Success Metrics

### Hackathon Goals
- Functional end-to-end user flow in 48 hours
- Impress judges with AI match scoring and polished UX
- Demonstrate real-world utility

### Success Metrics (Demo Day)
| Metric | Target |
|--------|--------|
| Account creation to first match | < 2 minutes |
| Request send flow | < 3 clicks |
| Session scheduling | < 1 minute |
| Pages with working data | 100% |
| Mobile responsiveness | Core pages only |

---

## 3. User Personas

### Persona A — The Coder
- Can teach: Python, DSA, React
- Wants to learn: UI/UX, Video Editing
- Behavior: Visits Browse page, filters by design, connects directly

### Persona B — The Designer
- Can teach: Figma, UI/UX, Photography
- Wants to learn: Python, Machine Learning
- Behavior: Checks Match Center first, reads profile before connecting

### Persona C — The Multi-Skilled Senior
- Can teach: Public Speaking, Resume Writing, DSA
- Wants to learn: Music, Spanish
- Behavior: Checks dashboard daily, leaves detailed feedback

### Persona D — The Newcomer (First Year)
- Can teach: Nothing yet (edge case to handle gracefully)
- Wants to learn: Everything
- Behavior: Needs onboarding guidance, browsing-heavy

---

## 4. Feature Inventory (with Gap Fills)

### F1 — User Profile ✅ (ChatGPT covered, gaps filled)
- Name, avatar upload, college, branch, year, bio
- Skills I Can Teach (multi-tag)
- Skills I Want To Learn (multi-tag)
- Availability matrix (days × time slots)
- Preferred mode: Online / Offline / Both
- Overall rating (auto-calculated from feedback)
- Session count (teach + learn)
- **GAP FILL:** Skill proficiency level per teach-skill (Beginner/Intermediate/Expert) — critical for matching quality
- **GAP FILL:** Profile visibility toggle (Public / College Only / Private)
- **GAP FILL:** "Open to requests" toggle — prevents spam when user is busy
- **GAP FILL:** Social links (LinkedIn, GitHub, Portfolio) — adds credibility

### F2 — Onboarding Flow ✅ (ChatGPT mentioned briefly, gaps filled)
- Step 1: Basic info (name, college, branch, year)
- Step 2: Skills I Can Teach (tag selector with proficiency)
- Step 3: Skills I Want To Learn (tag selector)
- Step 4: Availability (day/time grid)
- Step 5: Preferred mode + profile photo
- **GAP FILL:** Progress bar on onboarding — reduces drop-off
- **GAP FILL:** "Skip for now" option on steps 2-5 — handles Persona D
- **GAP FILL:** Suggested skills based on branch selected (e.g., CSE → Python, DSA auto-suggested) — reduces blank slate problem

### F3 — Browse & Discovery ✅ (ChatGPT covered)
- Grid of user cards
- Filter by: Skill Category, Rating, Year, Mode, Availability
- Search by name or skill
- **GAP FILL:** Sort by: Best Match, Highest Rated, Most Active, Newest
- **GAP FILL:** "Already connected" badge on cards — prevents duplicate requests
- **GAP FILL:** Pagination or infinite scroll — performance
- **GAP FILL:** Empty state handling ("No users found for this filter" with CTA to clear filters)

### F4 — Smart Match Center ✅ (ChatGPT covered partially, gaps filled)
- Top N matches for current user
- Match score (0–100%)
- Match breakdown: Skill Overlap, Reciprocity, Availability, Experience Level
- **GAP FILL:** "Why this match?" expandable tooltip per match card
- **GAP FILL:** "Refresh matches" button — re-runs algorithm after profile update
- **GAP FILL:** Match score cache with TTL — prevents expensive re-computation on every load

### F5 — Connection Requests ✅ (ChatGPT covered)
- Send request with message + skill intent
- Incoming / Outgoing / Accepted / Rejected tabs
- Accept / Reject actions
- **GAP FILL:** Request expiry — auto-expire requests after 7 days with notification
- **GAP FILL:** Request limit — max 10 pending outgoing requests (prevents spam)
- **GAP FILL:** "Withdraw request" for sender before acceptance
- **GAP FILL:** Rejection reason (optional) — helps sender improve

### F6 — Session Scheduler ✅ (ChatGPT covered)
- Date, time, mode, skill focus, optional notes
- Session status: Scheduled / Completed / Cancelled / No-Show
- **GAP FILL:** Conflict detection — if a session already exists at that time, warn user
- **GAP FILL:** Meeting link field (Google Meet / Zoom / etc.) for online sessions
- **GAP FILL:** Session cancellation with reason
- **GAP FILL:** Reschedule flow — update date/time without creating a new session
- **GAP FILL:** Session reminder flag (just a "reminder set" boolean for demo — actual email is out of scope)

### F7 — Feedback & Ratings ✅ (ChatGPT covered)
- 1–5 star rating
- Tag-based feedback: Helpful, Clear Explanation, Friendly, Well-Prepared, Needs Improvement
- Optional text comment
- **GAP FILL:** Separate rating for Teacher and Learner per session — both sides rate each other
- **GAP FILL:** Feedback is locked to completed sessions only
- **GAP FILL:** Display aggregate tags on profile ("Most students say: Helpful, Clear Explanation")
- **GAP FILL:** Feedback visibility — public by default, user can hide comments (not stars)

### F8 — Dashboard ✅ (ChatGPT covered, gaps filled)
- Welcome card with user name + rating
- Quick stats: Sessions completed, Skills shared, Pending requests
- Upcoming sessions widget
- Recommended matches widget (top 3)
- Pending requests widget
- Recent feedback received
- **GAP FILL:** Activity feed — "Rahul accepted your request", "Priya left you a review" — makes dashboard feel alive
- **GAP FILL:** "Profile completeness" progress bar — nudges users to fill missing info
- **GAP FILL:** First-time user empty state with guided CTAs ("Add your first skill", "Browse users")

### F9 — Notifications (In-App) — GAP (ChatGPT missed entirely)
- Notification bell in header
- Types:
  - Request received
  - Request accepted / rejected
  - Session scheduled
  - Session reminder (T-1 hour flag)
  - Feedback received
  - Match found (when someone new matches > 85%)
- Mark as read / Mark all as read
- Notification count badge on bell icon
- Stored in DB, fetched on load

### F10 — Skill Coin Economy (Optional/Stretch) ✅ (ChatGPT mentioned)
- Earn 10 coins when you complete a session as teacher
- Spend 10 coins when you complete a session as learner
- Starting balance: 20 coins (everyone gets a head start)
- Coin balance shown on dashboard and profile
- **GAP FILL:** Coin transaction history page
- **GAP FILL:** Cannot schedule as learner if balance is 0 (enforced at API level)
- **Note:** This is a stretch feature. Build only if core MVP is done.

### F11 — Admin / Seed Panel (Internal, not user-facing) — GAP (ChatGPT missed)
- A `/admin` route protected by a hardcoded admin token
- Seed fake users for demo purposes
- View all users, sessions, requests
- This is critical for hackathon demos — you need fake data to show judges

---

## 5. Full Page & Route Map

```
/ ................................ Landing Page
/login ........................... Login Page
/signup .......................... Signup Page
/onboarding ...................... Onboarding Flow (Steps 1–5)

/dashboard ....................... Dashboard (protected)
/browse .......................... Browse Users (protected)
/matches ......................... AI Match Center (protected)

/profile/:userId ................. View any user's profile (protected)
/profile/me ...................... Own profile / edit (protected)

/requests ........................ Requests Inbox/Outbox (protected)
/sessions ........................ All Sessions (protected)
/sessions/:sessionId ............. Session Detail (protected)
/sessions/new/:userId ............ Schedule Session with User (protected)

/feedback/:sessionId ............. Leave Feedback (protected)

/notifications ................... Notifications Page (protected)
/coins ........................... Coin Ledger (stretch, protected)

/admin ........................... Admin seed panel (token-protected)

* (404) .......................... Not Found page
```

---

## 6. Data Models

### SQLite Schema

```sql
-- USERS
CREATE TABLE users (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT NOT NULL,
  email       TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  college     TEXT,
  branch      TEXT,
  year        INTEGER,              -- 1,2,3,4
  bio         TEXT,
  avatar_url  TEXT,
  linkedin    TEXT,
  github      TEXT,
  portfolio   TEXT,
  preferred_mode TEXT DEFAULT 'both', -- online/offline/both
  is_open     INTEGER DEFAULT 1,    -- open to requests toggle
  is_public   INTEGER DEFAULT 1,    -- profile visibility
  coin_balance INTEGER DEFAULT 20,
  avg_rating  REAL DEFAULT 0.0,
  session_count INTEGER DEFAULT 0,
  created_at  TEXT DEFAULT (datetime('now')),
  updated_at  TEXT DEFAULT (datetime('now'))
);

-- SKILLS MASTER LIST
CREATE TABLE skills (
  id    INTEGER PRIMARY KEY AUTOINCREMENT,
  name  TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL  -- Tech, Design, Music, Language, Communication, Other
);

-- USER TEACH SKILLS
CREATE TABLE user_teach_skills (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  skill_id    INTEGER NOT NULL REFERENCES skills(id),
  proficiency TEXT DEFAULT 'intermediate', -- beginner/intermediate/expert
  UNIQUE(user_id, skill_id)
);

-- USER LEARN SKILLS
CREATE TABLE user_learn_skills (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id  INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  skill_id INTEGER NOT NULL REFERENCES skills(id),
  UNIQUE(user_id, skill_id)
);

-- AVAILABILITY
CREATE TABLE user_availability (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id   INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day       TEXT NOT NULL,  -- Mon/Tue/Wed/Thu/Fri/Sat/Sun
  slot      TEXT NOT NULL,  -- Morning/Afternoon/Evening/Night
  UNIQUE(user_id, day, slot)
);

-- CONNECTION REQUESTS
CREATE TABLE requests (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  sender_id   INTEGER NOT NULL REFERENCES users(id),
  receiver_id INTEGER NOT NULL REFERENCES users(id),
  skill_id    INTEGER REFERENCES skills(id),  -- skill the sender wants to learn
  message     TEXT,
  status      TEXT DEFAULT 'pending',  -- pending/accepted/rejected/withdrawn/expired
  rejection_reason TEXT,
  created_at  TEXT DEFAULT (datetime('now')),
  expires_at  TEXT DEFAULT (datetime('now', '+7 days')),
  UNIQUE(sender_id, receiver_id)  -- one active request between any pair
);

-- SESSIONS
CREATE TABLE sessions (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  teacher_id   INTEGER NOT NULL REFERENCES users(id),
  learner_id   INTEGER NOT NULL REFERENCES users(id),
  skill_id     INTEGER REFERENCES skills(id),
  scheduled_at TEXT NOT NULL,          -- ISO datetime
  duration_min INTEGER DEFAULT 60,
  mode         TEXT DEFAULT 'online',  -- online/offline/hybrid
  meeting_link TEXT,
  location     TEXT,
  notes        TEXT,
  status       TEXT DEFAULT 'scheduled', -- scheduled/completed/cancelled/no_show
  cancel_reason TEXT,
  reminder_set INTEGER DEFAULT 0,
  created_at   TEXT DEFAULT (datetime('now')),
  updated_at   TEXT DEFAULT (datetime('now'))
);

-- FEEDBACK
CREATE TABLE feedback (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id  INTEGER NOT NULL REFERENCES sessions(id),
  reviewer_id INTEGER NOT NULL REFERENCES users(id),
  reviewee_id INTEGER NOT NULL REFERENCES users(id),
  rating      INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
  tags        TEXT,   -- JSON array: ["Helpful","Clear Explanation"]
  comment     TEXT,
  is_hidden   INTEGER DEFAULT 0,  -- user can hide comment
  created_at  TEXT DEFAULT (datetime('now')),
  UNIQUE(session_id, reviewer_id)  -- one review per person per session
);

-- NOTIFICATIONS
CREATE TABLE notifications (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type        TEXT NOT NULL,  -- request_received/request_accepted/session_scheduled/feedback_received/match_found
  title       TEXT NOT NULL,
  body        TEXT,
  is_read     INTEGER DEFAULT 0,
  ref_id      INTEGER,        -- id of the related object (request_id, session_id, etc.)
  ref_type    TEXT,           -- requests/sessions/feedback
  created_at  TEXT DEFAULT (datetime('now'))
);

-- COIN TRANSACTIONS
CREATE TABLE coin_transactions (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id     INTEGER NOT NULL REFERENCES users(id),
  delta       INTEGER NOT NULL,  -- +10 or -10
  reason      TEXT,              -- "Taught Python to Rahul" 
  session_id  INTEGER REFERENCES sessions(id),
  created_at  TEXT DEFAULT (datetime('now'))
);

-- MATCH SCORE CACHE
CREATE TABLE match_cache (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  user_a      INTEGER NOT NULL REFERENCES users(id),
  user_b      INTEGER NOT NULL REFERENCES users(id),
  score       REAL NOT NULL,
  breakdown   TEXT,  -- JSON: {skill_score, reciprocity, availability, experience}
  computed_at TEXT DEFAULT (datetime('now')),
  UNIQUE(user_a, user_b)
);
```

---

## 7. API Contract

### Base URL
```
http://localhost:8000/api/v1
```

### Auth Endpoints
```
POST   /auth/register          Register new user
POST   /auth/login             Login → returns JWT
POST   /auth/logout            Invalidate token (client-side for MVP)
GET    /auth/me                Get current user profile
```

### User Endpoints
```
GET    /users                  List users (browse, with filters)
GET    /users/:id              Get user profile
PATCH  /users/me               Update own profile
POST   /users/me/avatar        Upload avatar
GET    /users/me/stats         Get own stats (sessions, rating, coins)
```

### Skills Endpoints
```
GET    /skills                 List all skills (with categories)
POST   /skills                 Add a new skill (if not in list)
POST   /users/me/teach-skills  Add teach skill(s)
DELETE /users/me/teach-skills/:skillId  Remove teach skill
POST   /users/me/learn-skills  Add learn skill(s)
DELETE /users/me/learn-skills/:skillId  Remove learn skill
POST   /users/me/availability  Set availability slots
GET    /users/me/availability  Get own availability
```

### Match Endpoints
```
GET    /matches                Get top matches for current user
GET    /matches/:userId        Get match score between me and a specific user
POST   /matches/refresh        Re-compute matches for current user
```

### Request Endpoints
```
GET    /requests               Get all requests (incoming + outgoing)
GET    /requests/incoming      Incoming requests
GET    /requests/outgoing      Outgoing requests
POST   /requests               Send a request
PATCH  /requests/:id/accept    Accept a request
PATCH  /requests/:id/reject    Reject a request (with optional reason)
PATCH  /requests/:id/withdraw  Withdraw own request
```

### Session Endpoints
```
GET    /sessions               Get all sessions for current user
GET    /sessions/:id           Get session detail
POST   /sessions               Schedule a new session
PATCH  /sessions/:id           Update session (reschedule)
PATCH  /sessions/:id/complete  Mark session as completed
PATCH  /sessions/:id/cancel    Cancel session (with reason)
GET    /sessions/conflicts      Check for scheduling conflicts
```

### Feedback Endpoints
```
POST   /feedback               Submit feedback for a session
GET    /feedback/session/:id   Get feedback for a session
GET    /feedback/user/:id      Get all feedback for a user
PATCH  /feedback/:id/hide      Toggle comment visibility
```

### Notification Endpoints
```
GET    /notifications          Get all notifications for current user
PATCH  /notifications/:id/read Mark as read
PATCH  /notifications/read-all  Mark all as read
GET    /notifications/count    Get unread count (for badge)
```

### Coin Endpoints
```
GET    /coins/balance          Get current balance
GET    /coins/history          Get transaction history
```

### Admin Endpoints
```
POST   /admin/seed             Seed fake users and data
GET    /admin/users            List all users
DELETE /admin/users/:id        Delete a user
```
*Header required: `X-Admin-Token: <hardcoded_secret>`*

---

## 8. Authentication & Security

### Strategy
- JWT (JSON Web Token) with 24-hour expiry
- Token stored in `localStorage` on client
- All protected routes require `Authorization: Bearer <token>` header
- FastAPI dependency injection for `get_current_user`

### Password Security
- `bcrypt` hashing via `passlib`
- Never store plain text passwords

### Input Validation
- Pydantic models for all request bodies
- Sanitize text fields (strip HTML)
- Max lengths: bio 500 chars, message 300 chars, comment 500 chars

### CORS
- Allow `http://localhost:5173` (Vite dev server) in development
- Configurable via env var for production

### Rate Limiting (Lightweight)
- Not required for hackathon MVP
- Note for judges: production would use `slowapi`

---

## 9. AI Matching Engine Spec

### Overview
No external AI API needed. Pure algorithmic scoring in FastAPI.

### Match Score Formula

```
Total Score = (Skill Score × 0.45) + (Reciprocity Score × 0.30) + (Availability Score × 0.15) + (Experience Score × 0.10)
```

### Component Definitions

#### Skill Score (45%)
```
skill_score = (matching_teach_learn_pairs / max_possible_pairs) × 100

matching_pairs = skills in A.teach ∩ B.learn + skills in B.teach ∩ A.learn
max_possible_pairs = max(len(A.learn), len(B.learn)) + 1  # +1 avoids division by zero
```

#### Reciprocity Score (30%)
```
# Full reciprocity = both can teach what the other wants to learn
if A teaches something B wants AND B teaches something A wants:
    reciprocity_score = 100
elif only one direction:
    reciprocity_score = 50
else:
    reciprocity_score = 0
```

#### Availability Score (15%)
```
overlap_slots = len(A.availability_slots ∩ B.availability_slots)
availability_score = min((overlap_slots / 3) × 100, 100)
# 3 overlapping slots = full score
```

#### Experience Score (10%)
```
# Reward when teacher is more experienced than learner in the relevant skill
# Compare proficiency levels: beginner=1, intermediate=2, expert=3
if teacher_level > learner_level: experience_score = 100
elif teacher_level == learner_level: experience_score = 60
else: experience_score = 20
```

### Caching Strategy
- Compute on first request for a user
- Cache in `match_cache` table with `computed_at`
- Invalidate (re-compute) when user updates teach/learn skills or availability
- On `/matches/refresh` endpoint call

### API Response Shape
```json
{
  "matches": [
    {
      "user": { ...UserProfile },
      "score": 87.3,
      "breakdown": {
        "skill_score": 90,
        "reciprocity_score": 100,
        "availability_score": 75,
        "experience_score": 80
      },
      "reasons": [
        "They want to learn React, which you teach",
        "You want to learn Figma, which they teach",
        "3 overlapping availability slots"
      ]
    }
  ]
}
```

---

## 10. Missing Features & Gap Analysis

The following were **not mentioned by ChatGPT** but are important for a complete, robust hackathon project:

| # | Gap | Impact | Priority |
|---|-----|--------|----------|
| 1 | **In-app notification system** | Without this, users have no feedback loop after actions. Dashboard feels dead. | HIGH |
| 2 | **Profile completeness indicator** | New users don't know what to fill. Guided UX increases engagement in demo. | HIGH |
| 3 | **"Open to requests" toggle** | Without this, popular users get spammed. Also adds realism to the demo. | HIGH |
| 4 | **Skill proficiency levels** | Matching is shallow without this. Connects experience level to match quality. | HIGH |
| 5 | **Request expiry & withdrawal** | Without expiry, stale requests pollute the inbox. Without withdrawal, senders feel stuck. | MEDIUM |
| 6 | **Conflict detection on scheduling** | Two sessions at same time is a real UX problem. One API call to check. | MEDIUM |
| 7 | **Dual-sided feedback** | Both teacher and learner should rate each other, not just one way. Adds fairness. | MEDIUM |
| 8 | **Admin seed panel** | Critical for hackathon demos. You cannot demo on an empty database. | HIGH |
| 9 | **404 + empty state pages** | If a user browses with no matches or no sessions, blank page = bad demo. | MEDIUM |
| 10 | **Session reschedule flow** | Life happens. Without reschedule, users must cancel and re-create. | LOW |
| 11 | **Suggested skills on onboarding** | Blank-slate problem for new users. Smart defaults improve demo quality. | MEDIUM |
| 12 | **Match score cache** | Re-computing on every browse page load is expensive. Cache prevents this. | MEDIUM |
| 13 | **"Already connected" badge** | Prevents users from trying to connect with people they've already connected with. | MEDIUM |
| 14 | **Persona D (no skills yet)** | User with no teach skills should still be able to browse, not hit an error. | HIGH |
| 15 | **Social links on profile** | GitHub/LinkedIn links add credibility in a student context. Very fast to add. | LOW |

---

## 11. Project File Structure

```
skillswap/
│
├── backend/                        # FastAPI application
│   ├── main.py                     # App entry point, CORS, router includes
│   ├── database.py                 # SQLite connection, engine, session
│   ├── models.py                   # SQLAlchemy ORM models
│   ├── schemas.py                  # Pydantic request/response schemas
│   ├── auth.py                     # JWT creation, password hashing, get_current_user
│   ├── seed.py                     # Fake data seeding logic
│   ├── requirements.txt
│   │
│   └── routers/
│       ├── auth.py                 # /auth/*
│       ├── users.py                # /users/*
│       ├── skills.py               # /skills/*
│       ├── matches.py              # /matches/*
│       ├── requests.py             # /requests/*
│       ├── sessions.py             # /sessions/*
│       ├── feedback.py             # /feedback/*
│       ├── notifications.py        # /notifications/*
│       ├── coins.py                # /coins/*
│       └── admin.py                # /admin/*
│
├── frontend/                       # React + Vite application
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   ├── tailwind.config.js
│   │
│   └── src/
│       ├── main.jsx
│       ├── App.jsx                 # Router setup
│       │
│       ├── api/
│       │   ├── client.js           # Axios instance with base URL + auth header
│       │   ├── auth.js
│       │   ├── users.js
│       │   ├── skills.js
│       │   ├── matches.js
│       │   ├── requests.js
│       │   ├── sessions.js
│       │   ├── feedback.js
│       │   └── notifications.js
│       │
│       ├── context/
│       │   ├── AuthContext.jsx     # User state, login/logout, token management
│       │   └── NotificationContext.jsx
│       │
│       ├── hooks/
│       │   ├── useAuth.js
│       │   ├── useMatches.js
│       │   ├── useRequests.js
│       │   ├── useSessions.js
│       │   └── useNotifications.js
│       │
│       ├── components/
│       │   ├── layout/
│       │   │   ├── Sidebar.jsx
│       │   │   ├── Header.jsx
│       │   │   ├── AppLayout.jsx   # Sidebar + Header wrapper for auth pages
│       │   │   └── PublicLayout.jsx
│       │   │
│       │   ├── common/
│       │   │   ├── SkillTag.jsx
│       │   │   ├── Avatar.jsx
│       │   │   ├── StarRating.jsx
│       │   │   ├── MatchScoreBar.jsx
│       │   │   ├── EmptyState.jsx
│       │   │   ├── LoadingSpinner.jsx
│       │   │   ├── Badge.jsx
│       │   │   └── Modal.jsx
│       │   │
│       │   ├── cards/
│       │   │   ├── UserCard.jsx
│       │   │   ├── MatchCard.jsx
│       │   │   ├── SessionCard.jsx
│       │   │   ├── RequestCard.jsx
│       │   │   └── FeedbackCard.jsx
│       │   │
│       │   └── forms/
│       │       ├── SkillSelector.jsx
│       │       ├── AvailabilityGrid.jsx
│       │       ├── SessionForm.jsx
│       │       └── FeedbackForm.jsx
│       │
│       └── pages/
│           ├── Landing.jsx
│           ├── Login.jsx
│           ├── Signup.jsx
│           ├── Onboarding.jsx
│           ├── Dashboard.jsx
│           ├── Browse.jsx
│           ├── Matches.jsx
│           ├── Profile.jsx          # /profile/:userId and /profile/me
│           ├── Requests.jsx
│           ├── Sessions.jsx
│           ├── SessionDetail.jsx
│           ├── ScheduleSession.jsx
│           ├── Feedback.jsx
│           ├── Notifications.jsx
│           ├── Coins.jsx
│           └── NotFound.jsx
│
├── .env.example
└── README.md
```

---

## 12. Execution Strategy for AI Agents

---

### PROMPT 1 — Backend Agent (Claude Sonnet 4.6 in Antigravity)

Paste this entire section as your prompt:

---

```
You are a senior backend engineer. Build a complete, production-quality FastAPI backend for a student skill-exchange platform called SkillSwap.

## Your Task
Create ALL backend files listed below. Every file must be complete, functional, and wired together. Do not leave TODOs, stubs, or placeholder functions. Every endpoint must work.

## Tech Stack
- Python 3.11+
- FastAPI
- SQLAlchemy (ORM) with SQLite
- Pydantic v2 for schemas
- passlib[bcrypt] for password hashing
- python-jose[cryptography] for JWT
- python-multipart for file uploads
- uvicorn for server

## Requirements File
Create backend/requirements.txt:
fastapi
uvicorn[standard]
sqlalchemy
pydantic[email]
python-jose[cryptography]
passlib[bcrypt]
python-multipart
python-dotenv
aiofiles

## Database
Use SQLite with SQLAlchemy. Database file: skillswap.db
Use the exact schema from the PRD (all 10 tables: users, skills, user_teach_skills, user_learn_skills, user_availability, requests, sessions, feedback, notifications, coin_transactions, match_cache).

## Files to Create

### backend/database.py
- SQLAlchemy engine with SQLite
- SessionLocal factory
- Base declarative base
- get_db dependency
- create_all_tables() function called on startup

### backend/models.py
All 10 SQLAlchemy ORM models matching the schema exactly.

### backend/schemas.py
Pydantic v2 schemas for every request body and response. Key schemas:
- UserCreate, UserLogin, UserUpdate, UserResponse, UserPublicProfile
- SkillResponse, TeachSkillCreate, LearnSkillCreate
- AvailabilityCreate, AvailabilityResponse
- RequestCreate, RequestResponse, RequestUpdate
- SessionCreate, SessionResponse, SessionUpdate
- FeedbackCreate, FeedbackResponse
- NotificationResponse
- MatchResponse with breakdown
- TokenResponse
- CoinTransactionResponse

### backend/auth.py
- create_access_token(data, expires_delta)
- verify_token(token) → user_id
- get_password_hash(password)
- verify_password(plain, hashed)
- get_current_user(token, db) → FastAPI dependency
- JWT secret from env var JWT_SECRET (default: "skillswap_secret_key_2025")
- Token expiry: 24 hours

### backend/seed.py
- 15 fake users across different branches and years
- Each user has 2-4 teach skills and 2-3 learn skills
- Each user has 3-5 availability slots
- 20 connection requests between random pairs (mix of pending/accepted/rejected)
- 10 completed sessions with feedback
- 30 notifications
- Use realistic Indian student names
- Call this from /admin/seed endpoint

### backend/routers/auth.py
POST /auth/register — validate email unique, hash password, create user, return JWT
POST /auth/login — verify credentials, return JWT + user profile
GET  /auth/me — return current user full profile

### backend/routers/users.py
GET  /users — list users with filters: skill_id, category, rating_min, mode, year, search (name/skill)
GET  /users/{user_id} — public profile with teach skills, learn skills, availability, avg rating
PATCH /users/me — update own profile fields
GET  /users/me/stats — sessions_completed, skills_shared, avg_rating, pending_requests, coin_balance

### backend/routers/skills.py
GET  /skills — list all skills with category
POST /skills — create new skill if not exists
POST /users/me/teach-skills — add teach skill(s) with proficiency
DELETE /users/me/teach-skills/{skill_id}
POST /users/me/learn-skills — add learn skill(s)
DELETE /users/me/learn-skills/{skill_id}
POST /users/me/availability — set availability (replace existing)
GET  /users/me/availability

### backend/routers/matches.py
GET  /matches — return top 20 matches for current user, use cache if fresh (< 10 min old)
GET  /matches/{user_id} — compute/return match score between current user and given user
POST /matches/refresh — invalidate cache, recompute matches

Matching algorithm (implement exactly):
  skill_score = (teach_learn_overlap_count / max(len(my_learn), 1)) * 100
  reciprocity_score = 100 if mutual else 50 if one-way else 0
  availability_score = min((overlap_slots / 3) * 100, 100)
  experience_score = 100 if teacher_level > learner_level else 60 if equal else 20
  total = skill_score*0.45 + reciprocity*0.30 + availability*0.15 + experience*0.10
  
  Also generate human-readable "reasons" list based on what matched.

### backend/routers/requests.py
GET    /requests — all requests (incoming + outgoing) for current user
GET    /requests/incoming
GET    /requests/outgoing
POST   /requests — send request (validate: not self, not duplicate, receiver is_open=true, sender < 10 pending)
PATCH  /requests/{id}/accept — only receiver can accept; create notification for sender
PATCH  /requests/{id}/reject — only receiver can reject, optional reason body; create notification
PATCH  /requests/{id}/withdraw — only sender can withdraw if status=pending

### backend/routers/sessions.py
GET    /sessions — all sessions for current user (as teacher or learner)
GET    /sessions/{id} — session detail
POST   /sessions — schedule session (check conflicts: no sessions within 1 hour of new time for either user)
PATCH  /sessions/{id} — update session (reschedule)
PATCH  /sessions/{id}/complete — mark complete, award coins (+10 teacher, -10 learner if balance > 0), create feedback notifications
PATCH  /sessions/{id}/cancel — cancel with reason
GET    /sessions/conflicts — check if a time slot conflicts for current user

### backend/routers/feedback.py
POST   /feedback — submit feedback (only for completed sessions, only if reviewer is teacher or learner, one per person per session)
GET    /feedback/session/{session_id}
GET    /feedback/user/{user_id} — all public feedback for a user
PATCH  /feedback/{id}/hide — toggle is_hidden (only reviewee can hide their own feedback)
After POST: recalculate avg_rating for reviewee from all their feedback, update users table

### backend/routers/notifications.py
GET    /notifications — all notifications for current user, ordered by created_at desc
PATCH  /notifications/{id}/read
PATCH  /notifications/read-all
GET    /notifications/count — returns {"unread": N}

### backend/routers/coins.py
GET  /coins/balance — returns {"balance": N}
GET  /coins/history — list all coin_transactions for current user

### backend/routers/admin.py
All endpoints require header: X-Admin-Token: skillswap_admin_2025
POST /admin/seed — run seed.py logic, return summary
GET  /admin/users — list all users with stats
DELETE /admin/users/{id} — hard delete user

### backend/main.py
- Create FastAPI app with title "SkillSwap API"
- Configure CORS: allow origins ["http://localhost:5173", "http://localhost:3000"], allow all methods and headers
- Include all routers with prefix /api/v1
- On startup: create all tables, seed skills master list (50+ skills across 6 categories)
- Mount /uploads as static files directory for avatars
- Global exception handler for 422 and 500 errors
- Health check: GET / returns {"status": "ok", "version": "1.0"}

## Skills Master Data
Seed these on startup if skills table is empty:

Tech: Python, JavaScript, React, Node.js, FastAPI, Django, Machine Learning, Data Science, DSA, C++, Java, SQL, MongoDB, Docker, Git, TypeScript, Flutter, Android Dev, iOS Dev, Cybersecurity

Design: Figma, UI/UX Design, Graphic Design, Adobe XD, Illustrator, Photoshop, Video Editing, 3D Modeling, Motion Graphics, Photography

Music: Guitar, Piano, Vocals, Music Production, Drums, Violin, Music Theory, DJing

Language: English Communication, Hindi, Spanish, French, German, Japanese, Public Speaking, Debate

Creative: Creative Writing, Blogging, Content Creation, Social Media, Podcast, Sketching, Painting

Other: Resume Writing, Interview Prep, Finance Basics, Excel, Research Methods, Yoga, Chess

## Critical Rules
1. Every router must import get_current_user from auth.py
2. Every mutation endpoint must create appropriate notifications
3. avg_rating on users must be auto-recalculated after each feedback submission
4. All datetime fields should use Python datetime, stored as ISO strings in SQLite
5. Return meaningful HTTP status codes: 200, 201, 400, 401, 403, 404, 409, 422
6. Use HTTPException with detail messages that the frontend can display to users
7. All list endpoints must support pagination: skip=0, limit=20 query params
8. The /users endpoint filter by skill should work by skill name OR skill_id
9. Do not use async database operations — use synchronous SQLAlchemy sessions
10. Include __init__.py in backend/ and backend/routers/

## Output
Output every file completely. No truncation. No "rest of code here" comments. Real, working code only.
```

---

### PROMPT 2 — Frontend Agent (Gemini or Claude)

Paste this entire section as your prompt:

---

```
You are a senior frontend engineer specializing in React. Build a complete, production-quality React frontend for a student skill-exchange platform called SkillSwap.

## Your Task
Create ALL frontend files listed. Every page must be complete and fully wired to the backend API. Do not leave TODOs. Every button must do something. Every form must submit to the real API.

## Tech Stack
- React 18 + Vite
- React Router v6
- Tailwind CSS
- Axios for API calls
- lucide-react for icons
- No other UI libraries (build everything with Tailwind)

## Package.json Dependencies
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "react-router-dom": "^6.22.0",
  "axios": "^1.6.0",
  "lucide-react": "^0.383.0",
  "tailwindcss": "^3.4.0",
  "@vitejs/plugin-react": "^4.2.0",
  "vite": "^5.1.0",
  "autoprefixer": "^10.4.0",
  "postcss": "^8.4.0"
}

## Backend API
Base URL: http://localhost:8000/api/v1
Auth: Bearer token in Authorization header
Token stored in: localStorage key "skillswap_token"

## Color System (use these Tailwind classes throughout)
Primary: indigo-600 / indigo-700
Secondary: purple-600
Success: emerald-500
Warning: amber-500
Error: red-500
Background: slate-50
Card: white
Border: slate-200
Text Primary: slate-900
Text Secondary: slate-500

## Files to Create

### src/api/client.js
Axios instance with:
- baseURL: http://localhost:8000/api/v1
- interceptor: attach Authorization: Bearer <token> from localStorage on every request
- interceptor: on 401 response, clear token and redirect to /login
- Export: apiClient (default)

### src/api/*.js (one file per domain)
Each file exports async functions that call the API.
auth.js: register, login, getMe
users.js: getUsers (with filter params), getUser, updateMe, getMyStats
skills.js: getAllSkills, addTeachSkill, removeTeachSkill, addLearnSkill, removeLearnSkill, setAvailability
matches.js: getMatches, getMatchScore, refreshMatches
requests.js: getRequests, getIncoming, getOutgoing, sendRequest, acceptRequest, rejectRequest, withdrawRequest
sessions.js: getSessions, getSession, scheduleSession, updateSession, completeSession, cancelSession
feedback.js: submitFeedback, getSessionFeedback, getUserFeedback
notifications.js: getNotifications, markRead, markAllRead, getUnreadCount

### src/context/AuthContext.jsx
- State: user, token, loading
- Functions: login(email,password), register(data), logout(), updateUser(data)
- On mount: if token in localStorage, call /auth/me to populate user
- Export useAuth hook

### src/components/layout/AppLayout.jsx
Layout for authenticated pages:
- Fixed sidebar (desktop)
- Top header with notification bell + unread count + user avatar dropdown
- Main content area
- Mobile: bottom navigation bar (Home, Browse, Requests, Sessions, Profile)

### src/components/layout/Sidebar.jsx
Links: Dashboard, Browse, Matches, Requests, Sessions, Profile
Active state: indigo background
Logo at top: "SkillSwap" in indigo bold
Bottom: user mini-profile + logout button

### src/components/common/SkillTag.jsx
Props: name, variant (teach=green, learn=blue, neutral=slate), size, removable, onRemove

### src/components/common/MatchScoreBar.jsx
Animated progress bar showing match %. Color: indigo to purple gradient.

### src/components/common/StarRating.jsx
Props: value, onChange (optional, if undefined = read-only), size

### src/components/common/EmptyState.jsx
Props: icon, title, description, actionLabel, onAction
Centered layout with icon, text, optional button

### src/components/cards/UserCard.jsx
Shows: avatar, name, branch+year, rating, teach skills (max 3 tags), learn skills (max 3 tags), match score if provided, Connect button (disabled if already connected)

### src/components/cards/MatchCard.jsx
Like UserCard but prominent match score, breakdown tooltip on hover, reasons list

### src/components/cards/SessionCard.jsx
Shows: skill, other person, date/time, mode badge, status badge, action buttons

### src/components/cards/RequestCard.jsx
Incoming: avatar, name, message, skill, Accept/Reject buttons
Outgoing: avatar, name, status badge, Withdraw button

### src/components/forms/SkillSelector.jsx
Searchable multi-select skill picker. Shows categories. Selected skills shown as removable tags below.

### src/components/forms/AvailabilityGrid.jsx
7 days × 4 time slots (Morning/Afternoon/Evening/Night) grid. Click to toggle. Selected = indigo bg.

### src/pages/Landing.jsx
Sections:
1. Hero: headline, subheadline, two CTAs (Get Started → /signup, Browse Skills → /browse-public or /login)
2. How It Works: 3 cards
3. Popular Skills: horizontal chip scroll
4. Stats: 3 animated counters (Students, Sessions, Skills)
5. CTA banner: Join SkillSwap

### src/pages/Login.jsx
Email + password form. Link to signup. On success: store token, redirect to /dashboard or /onboarding if profile incomplete.

### src/pages/Signup.jsx
Name, email, password, confirm password. On success: store token, redirect to /onboarding.

### src/pages/Onboarding.jsx
5-step wizard with progress bar:
Step 1: College, Branch, Year (select dropdowns)
Step 2: Skills I Can Teach (SkillSelector + proficiency per skill)
Step 3: Skills I Want To Learn (SkillSelector)
Step 4: Availability (AvailabilityGrid)
Step 5: Bio, preferred mode, optional social links
Each step calls API on Next. Final step redirects to /dashboard.
"Skip" button on steps 2-5.

### src/pages/Dashboard.jsx
Sections:
- Welcome card (name, rating, open-to-requests toggle)
- Profile completeness bar
- Quick stats row (4 cards)
- Upcoming sessions (next 3)
- Top 3 matches
- Pending requests (incoming)
- Recent notifications (5)
- Activity feed

### src/pages/Browse.jsx
- Sidebar filters: Category, Rating, Year, Mode, Availability
- Search bar
- Sort: Best Match, Highest Rated, Newest
- Grid of UserCards
- Pagination

### src/pages/Matches.jsx
- Header: "Your Best Matches"
- Refresh button
- Grid of MatchCards with breakdown
- Empty state if no matches (prompt to add more skills)

### src/pages/Profile.jsx
Route handles both /profile/me and /profile/:userId
Own profile: editable (inline edit or modal)
Others' profile: read-only with Connect button or status badge
Sections: header, teach skills, learn skills, availability, reviews

### src/pages/Requests.jsx
Tabs: Incoming, Outgoing, Accepted, Rejected
Each tab shows list of RequestCards
Empty states per tab

### src/pages/Sessions.jsx
Tabs: Upcoming, Completed, Cancelled
Each tab shows SessionCards
Filter by role: As Teacher / As Learner

### src/pages/SessionDetail.jsx
Full session info. Status-aware action buttons:
- Scheduled: Cancel, Reschedule (if own session), Mark Complete
- Completed: Leave Feedback (if not yet given)
- Cancelled: Reschedule

### src/pages/ScheduleSession.jsx
Loaded with userId from URL params.
Form: skill (shows mutual skills), date picker, time, mode, meeting link/location, notes.
Submit → POST /sessions

### src/pages/Feedback.jsx
Loaded with sessionId.
StarRating, tag buttons (multi-select), comment textarea.
Submit → redirect to /sessions

### src/pages/Notifications.jsx
List of all notifications, grouped by date.
Mark all read button.
Click navigates to relevant page.

### src/App.jsx
React Router v6 setup. Route structure:
- Public: /, /login, /signup
- Onboarding: /onboarding (requires auth, redirect to /dashboard if already onboarded)
- Protected (AppLayout wrapper): all other routes
- ProtectedRoute component that checks auth and redirects to /login
- 404 route

## Design Rules
1. Every page needs a loading skeleton (not spinner) while data loads
2. Every form needs error messages below inputs (from API response)
3. Every destructive action (cancel session, reject request) needs a confirmation modal
4. Skill tags: green for teach, blue for learn, always visible on cards
5. Empty states must have an icon, a title, a description, and a CTA button
6. Mobile: all pages must be usable on 375px width minimum
7. Use Tailwind only — no inline styles, no CSS files except index.css for Tailwind directives
8. Toast notifications for success/error actions (build a simple useToast hook + Toast component)

## Wiring Rules
1. After login/register, always fetch /auth/me and store full user object in AuthContext
2. The notification bell must poll /notifications/count every 30 seconds
3. On the Browse page, skill filter chips must fetch from /skills
4. SkillSelector must fetch /skills on mount and display in category groups
5. After any mutation (send request, accept, schedule, etc.), refetch the relevant list
6. Profile completeness % = (fields filled / total fields) × 100; fields: avatar, bio, college, branch, year, teach_skills (≥1), learn_skills (≥1), availability (≥1)

## Output
Output every file completely. No truncation. No placeholder comments. Real, working React code only.
Start with: vite.config.js, tailwind.config.js, index.html, src/main.jsx, src/App.jsx — then proceed in the order listed above.
```

---

### What to Do After Running Both Agents

1. **Start backend:**
   ```bash
   cd backend
   pip install -r requirements.txt
   uvicorn main:app --reload --port 8000
   ```

2. **Seed the database:**
   ```bash
   curl -X POST http://localhost:8000/api/v1/admin/seed \
     -H "X-Admin-Token: skillswap_admin_2025"
   ```

3. **Start frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. **Verify these flows work end-to-end:**
   - [ ] Register → Onboarding → Dashboard loads with data
   - [ ] Browse page shows seeded users with filters
   - [ ] Match Center shows scores with breakdown
   - [ ] Send request → other user accepts → schedule session
   - [ ] Mark session complete → both users can leave feedback
   - [ ] Notifications appear after each action

5. **Bug-fix pass:** Note any API/UI mismatches, fix schemas or API calls first, then UI bindings.

---

### Things to Build If Time Allows (Post-MVP Stretch)

| Feature | Effort | Wow Factor |
|---------|--------|------------|
| Coin economy full flow | 2 hrs | Medium |
| Animated match score reveal | 1 hr | High |
| Profile completeness confetti on 100% | 30 min | High |
| Admin dashboard UI at /admin | 1.5 hrs | Medium |
| CSV export of sessions | 30 min | Low |
| Dark mode toggle | 1 hr | Medium |

---

*End of PRD. Version 1.0 — SkillSwap Hackathon Build.*
