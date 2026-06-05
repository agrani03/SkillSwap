"""
SkillSwap API — Main application entry point.
FastAPI app with CORS, all routers, startup seeding, and error handlers.
"""

import os
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from backend.database import create_all_tables, SessionLocal
from backend.models import Skill
from backend.schemas import HealthCheck

from backend.routers import (
    auth as auth_router,
    users as users_router,
    skills as skills_router,
    matches as matches_router,
    requests as requests_router,
    sessions as sessions_router,
    feedback as feedback_router,
    notifications as notifications_router,
    coins as coins_router,
    admin as admin_router,
)

# ─── Skills Master Data ─────────────────────────────────────────────────────

SKILLS_MASTER = {
    "Tech": [
        "Python", "JavaScript", "React", "Node.js", "FastAPI", "Django",
        "Machine Learning", "Data Science", "DSA", "C++", "Java", "SQL",
        "MongoDB", "Docker", "Git", "TypeScript", "Flutter", "Android Dev",
        "iOS Dev", "Cybersecurity",
    ],
    "Design": [
        "Figma", "UI/UX Design", "Graphic Design", "Adobe XD", "Illustrator",
        "Photoshop", "Video Editing", "3D Modeling", "Motion Graphics", "Photography",
    ],
    "Music": [
        "Guitar", "Piano", "Vocals", "Music Production", "Drums", "Violin",
        "Music Theory", "DJing",
    ],
    "Language": [
        "English Communication", "Hindi", "Spanish", "French", "German",
        "Japanese", "Public Speaking", "Debate",
    ],
    "Creative": [
        "Creative Writing", "Blogging", "Content Creation", "Social Media",
        "Podcast", "Sketching", "Painting",
    ],
    "Other": [
        "Resume Writing", "Interview Prep", "Finance Basics", "Excel",
        "Research Methods", "Yoga", "Chess",
    ],
}


def seed_skills_master():
    """Seed the skills master list on startup if the skills table is empty."""
    db = SessionLocal()
    try:
        count = db.query(Skill).count()
        if count > 0:
            return  # Already seeded

        for category, skill_names in SKILLS_MASTER.items():
            for name in skill_names:
                skill = Skill(name=name, category=category)
                db.add(skill)
        db.commit()
    finally:
        db.close()


# ─── Lifespan ────────────────────────────────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application startup and shutdown events."""
    # Startup
    create_all_tables()
    seed_skills_master()

    # Create uploads directory if it doesn't exist
    os.makedirs("uploads", exist_ok=True)

    yield
    # Shutdown (nothing to clean up)


# ─── App ─────────────────────────────────────────────────────────────────────

app = FastAPI(
    title="SkillSwap API",
    description="Backend API for SkillSwap — a peer-to-peer student skill exchange platform.",
    version="1.0.0",
    lifespan=lifespan,
)

# ─── CORS ────────────────────────────────────────────────────────────────────

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Static Files ────────────────────────────────────────────────────────────

# Create uploads directory eagerly — StaticFiles validates at construction time
os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# ─── Routers ─────────────────────────────────────────────────────────────────

API_PREFIX = "/api/v1"

app.include_router(auth_router.router, prefix=API_PREFIX)
app.include_router(users_router.router, prefix=API_PREFIX)
app.include_router(skills_router.router, prefix=API_PREFIX)
app.include_router(matches_router.router, prefix=API_PREFIX)
app.include_router(requests_router.router, prefix=API_PREFIX)
app.include_router(sessions_router.router, prefix=API_PREFIX)
app.include_router(feedback_router.router, prefix=API_PREFIX)
app.include_router(notifications_router.router, prefix=API_PREFIX)
app.include_router(coins_router.router, prefix=API_PREFIX)
app.include_router(admin_router.router, prefix=API_PREFIX)


# ─── Health Check ────────────────────────────────────────────────────────────

@app.get("/", response_model=HealthCheck, tags=["Health"])
def health_check():
    """Health check endpoint."""
    return HealthCheck(status="ok", version="1.0")


# ─── Global Exception Handlers ──────────────────────────────────────────────

@app.exception_handler(422)
async def validation_exception_handler(request: Request, exc):
    """Handle validation errors with a clean response."""
    return JSONResponse(
        status_code=422,
        content={
            "detail": "Validation error. Please check your request data.",
            "errors": str(exc) if hasattr(exc, '__str__') else "Invalid input",
        },
    )


@app.exception_handler(500)
async def internal_error_handler(request: Request, exc):
    """Handle internal server errors."""
    return JSONResponse(
        status_code=500,
        content={
            "detail": "An unexpected error occurred. Please try again later.",
        },
    )
