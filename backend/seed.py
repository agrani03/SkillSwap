"""
Seed script for SkillSwap.
Creates 15 fake users with skills, availability, requests, sessions, feedback, and notifications.
Uses realistic Indian student names.
"""

import random
import json
from datetime import datetime, timedelta

from sqlalchemy.orm import Session

from backend.models import (
    User, Skill, UserTeachSkill, UserLearnSkill, UserAvailability,
    Request, Session as SessionModel, Feedback, Notification, CoinTransaction,
)
from backend.auth import get_password_hash


FAKE_USERS = [
    {"name": "Aarav Sharma", "email": "aarav@college.edu", "college": "IIT Delhi", "branch": "Computer Science", "year": 3, "bio": "Full-stack developer who loves open source. Currently working on ML projects."},
    {"name": "Priya Patel", "email": "priya@college.edu", "college": "IIT Bombay", "branch": "Electronics", "year": 2, "bio": "UI/UX enthusiast with a passion for creating beautiful interfaces."},
    {"name": "Rahul Verma", "email": "rahul@college.edu", "college": "IIT Delhi", "branch": "Computer Science", "year": 4, "bio": "Senior year student interested in AI and competitive programming."},
    {"name": "Sneha Gupta", "email": "sneha@college.edu", "college": "NIT Trichy", "branch": "Information Technology", "year": 2, "bio": "Aspiring data scientist. Love teaching Python to beginners."},
    {"name": "Arjun Reddy", "email": "arjun@college.edu", "college": "BITS Pilani", "branch": "Computer Science", "year": 3, "bio": "Mobile dev enthusiast. Built 5 apps on Play Store."},
    {"name": "Kavya Nair", "email": "kavya@college.edu", "college": "IIT Madras", "branch": "Design", "year": 1, "bio": "Freshman with a knack for graphic design and photography."},
    {"name": "Vikram Singh", "email": "vikram@college.edu", "college": "IIT Delhi", "branch": "Mechanical", "year": 4, "bio": "Final year student. Excellent at public speaking and mentoring juniors."},
    {"name": "Ananya Krishnan", "email": "ananya@college.edu", "college": "NIT Warangal", "branch": "Computer Science", "year": 3, "bio": "Backend developer by day, musician by night. Play guitar and piano."},
    {"name": "Rohan Joshi", "email": "rohan@college.edu", "college": "IIIT Hyderabad", "branch": "Computer Science", "year": 2, "bio": "Competitive programmer with 5-star rating on Codeforces."},
    {"name": "Diya Menon", "email": "diya@college.edu", "college": "IIT Bombay", "branch": "Computer Science", "year": 1, "bio": "First year student eager to learn everything about tech and design."},
    {"name": "Karthik Iyer", "email": "karthik@college.edu", "college": "VIT Vellore", "branch": "Electronics", "year": 3, "bio": "IoT and embedded systems enthusiast. Also love playing chess."},
    {"name": "Meera Desai", "email": "meera@college.edu", "college": "IIT Kanpur", "branch": "Mathematics", "year": 2, "bio": "Math nerd who loves finance and data science. Also a yoga practitioner."},
    {"name": "Aditya Kumar", "email": "aditya@college.edu", "college": "DTU", "branch": "Information Technology", "year": 4, "bio": "Full-stack web developer. Experienced in React, Node.js, and Docker."},
    {"name": "Ishita Banerjee", "email": "ishita@college.edu", "college": "Jadavpur University", "branch": "Computer Science", "year": 2, "bio": "Content creator and blogger. Passionate about creative writing and social media."},
    {"name": "Siddharth Malhotra", "email": "siddharth@college.edu", "college": "IIT Roorkee", "branch": "Computer Science", "year": 3, "bio": "Cybersecurity researcher. Also interested in music production and DJing."},
]

DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
SLOTS = ["Morning", "Afternoon", "Evening", "Night"]

FEEDBACK_TAGS_POOL = ["Helpful", "Clear Explanation", "Friendly", "Well-Prepared", "Patient", "Knowledgeable"]

NOTIFICATION_TYPES = [
    ("request_received", "New Connection Request", "wants to connect with you to learn"),
    ("request_accepted", "Request Accepted", "accepted your connection request"),
    ("session_scheduled", "Session Scheduled", "A new learning session has been scheduled"),
    ("feedback_received", "New Feedback", "left you a review"),
    ("match_found", "New Match Found", "You have a new high-compatibility match"),
]


def run_seed(db: Session) -> dict:
    """Run the full seed process. Returns a summary dict."""
    summary = {
        "users_created": 0,
        "skills_seeded": 0,
        "teach_skills_assigned": 0,
        "learn_skills_assigned": 0,
        "availability_slots": 0,
        "requests_created": 0,
        "sessions_created": 0,
        "feedback_created": 0,
        "notifications_created": 0,
    }

    # Get all skills (already seeded on startup)
    skills = db.query(Skill).all()
    if not skills:
        return summary
    skill_ids = [s.id for s in skills]
    skills_by_cat = {}
    for s in skills:
        skills_by_cat.setdefault(s.category, []).append(s.id)

    password_hash = get_password_hash("password123")

    # ─── Create Users ────────────────────────────────────────────────────
    created_users = []
    for user_data in FAKE_USERS:
        existing = db.query(User).filter(User.email == user_data["email"]).first()
        if existing:
            created_users.append(existing)
            continue

        user = User(
            name=user_data["name"],
            email=user_data["email"],
            password_hash=password_hash,
            college=user_data["college"],
            branch=user_data["branch"],
            year=user_data["year"],
            bio=user_data["bio"],
            preferred_mode=random.choice(["online", "offline", "both"]),
            is_open=1,
            is_public=1,
            coin_balance=random.randint(10, 50),
            created_at=datetime.utcnow().isoformat(),
            updated_at=datetime.utcnow().isoformat(),
        )
        db.add(user)
        db.flush()
        created_users.append(user)
        summary["users_created"] += 1

    db.commit()

    # ─── Assign Teach Skills ─────────────────────────────────────────────
    proficiencies = ["beginner", "intermediate", "expert"]
    for user in created_users:
        existing_teach = {ts.skill_id for ts in db.query(UserTeachSkill).filter(UserTeachSkill.user_id == user.id).all()}
        num_teach = random.randint(2, 4)
        teach_pool = [sid for sid in skill_ids if sid not in existing_teach]
        chosen_teach = random.sample(teach_pool, min(num_teach, len(teach_pool)))
        for sid in chosen_teach:
            ts = UserTeachSkill(
                user_id=user.id,
                skill_id=sid,
                proficiency=random.choice(proficiencies),
            )
            db.add(ts)
            summary["teach_skills_assigned"] += 1

    db.commit()

    # ─── Assign Learn Skills ─────────────────────────────────────────────
    for user in created_users:
        existing_teach = {ts.skill_id for ts in db.query(UserTeachSkill).filter(UserTeachSkill.user_id == user.id).all()}
        existing_learn = {ls.skill_id for ls in db.query(UserLearnSkill).filter(UserLearnSkill.user_id == user.id).all()}
        num_learn = random.randint(2, 3)
        learn_pool = [sid for sid in skill_ids if sid not in existing_teach and sid not in existing_learn]
        chosen_learn = random.sample(learn_pool, min(num_learn, len(learn_pool)))
        for sid in chosen_learn:
            ls = UserLearnSkill(user_id=user.id, skill_id=sid)
            db.add(ls)
            summary["learn_skills_assigned"] += 1

    db.commit()

    # ─── Assign Availability ─────────────────────────────────────────────
    for user in created_users:
        existing_avail = db.query(UserAvailability).filter(UserAvailability.user_id == user.id).count()
        if existing_avail > 0:
            continue
        num_slots = random.randint(3, 5)
        used = set()
        for _ in range(num_slots):
            for attempt in range(20):
                day = random.choice(DAYS)
                slot = random.choice(SLOTS)
                key = (day, slot)
                if key not in used:
                    used.add(key)
                    avail = UserAvailability(user_id=user.id, day=day, slot=slot)
                    db.add(avail)
                    summary["availability_slots"] += 1
                    break

    db.commit()

    # ─── Create Requests ─────────────────────────────────────────────────
    request_statuses = ["pending"] * 10 + ["accepted"] * 6 + ["rejected"] * 4
    random.shuffle(request_statuses)
    used_pairs = set()
    # Check existing pairs
    existing_requests = db.query(Request).all()
    for r in existing_requests:
        used_pairs.add((r.sender_id, r.receiver_id))

    requests_created = 0
    messages = [
        "Hey! I'd love to learn from you. Can we connect?",
        "I noticed you teach this skill. Would you be open to a session?",
        "Hi! I think we can help each other learn. Interested?",
        "Your profile looks great! Let's exchange skills.",
        "I'm a beginner and would really appreciate your guidance.",
    ]

    for i in range(20):
        if requests_created >= 20:
            break
        sender = random.choice(created_users)
        receiver = random.choice(created_users)
        if sender.id == receiver.id:
            continue
        if (sender.id, receiver.id) in used_pairs:
            continue

        used_pairs.add((sender.id, receiver.id))
        req_status = request_statuses[requests_created % len(request_statuses)]

        # Pick a random skill the receiver teaches
        receiver_teach = db.query(UserTeachSkill).filter(UserTeachSkill.user_id == receiver.id).all()
        req_skill_id = None
        if receiver_teach:
            req_skill_id = random.choice(receiver_teach).skill_id

        req = Request(
            sender_id=sender.id,
            receiver_id=receiver.id,
            skill_id=req_skill_id,
            message=random.choice(messages),
            status=req_status,
            rejection_reason="I'm busy this semester, sorry!" if req_status == "rejected" else None,
            created_at=(datetime.utcnow() - timedelta(days=random.randint(1, 14))).isoformat(),
            expires_at=(datetime.utcnow() + timedelta(days=random.randint(1, 7))).isoformat(),
        )
        db.add(req)
        requests_created += 1
        summary["requests_created"] += 1

    db.commit()

    # ─── Create Sessions with Feedback ───────────────────────────────────
    sessions_created = 0
    for i in range(10):
        teacher = random.choice(created_users)
        learner = random.choice(created_users)
        if teacher.id == learner.id:
            continue

        teacher_teach = db.query(UserTeachSkill).filter(UserTeachSkill.user_id == teacher.id).all()
        session_skill_id = None
        if teacher_teach:
            session_skill_id = random.choice(teacher_teach).skill_id

        scheduled = datetime.utcnow() - timedelta(days=random.randint(1, 30), hours=random.randint(0, 12))

        session = SessionModel(
            teacher_id=teacher.id,
            learner_id=learner.id,
            skill_id=session_skill_id,
            scheduled_at=scheduled.isoformat(),
            duration_min=random.choice([30, 45, 60, 90]),
            mode=random.choice(["online", "offline"]),
            meeting_link="https://meet.google.com/abc-defg-hij" if random.random() > 0.3 else None,
            notes="Looking forward to this session!",
            status="completed",
            created_at=scheduled.isoformat(),
            updated_at=scheduled.isoformat(),
        )
        db.add(session)
        db.flush()
        sessions_created += 1
        summary["sessions_created"] += 1

        # Update session counts
        teacher.session_count = (teacher.session_count or 0) + 1
        learner.session_count = (learner.session_count or 0) + 1

        # Create feedback from learner → teacher
        rating = random.randint(3, 5)
        tags = random.sample(FEEDBACK_TAGS_POOL, random.randint(2, 4))
        comments = [
            "Great session! Learned a lot.",
            "Very helpful and patient. Would recommend!",
            "Clear explanations and good examples.",
            "Really enjoyed the session. Thank you!",
            "Excellent teaching style. Very knowledgeable.",
        ]
        fb = Feedback(
            session_id=session.id,
            reviewer_id=learner.id,
            reviewee_id=teacher.id,
            rating=rating,
            tags=json.dumps(tags),
            comment=random.choice(comments),
            created_at=scheduled.isoformat(),
        )
        db.add(fb)
        summary["feedback_created"] += 1

    db.commit()

    # ─── Recalculate avg_rating for all users ────────────────────────────
    for user in created_users:
        feedbacks = db.query(Feedback).filter(Feedback.reviewee_id == user.id).all()
        if feedbacks:
            user.avg_rating = round(sum(f.rating for f in feedbacks) / len(feedbacks), 2)
        else:
            user.avg_rating = 0.0

    db.commit()

    # ─── Create Notifications ────────────────────────────────────────────
    notifs_created = 0
    for i in range(30):
        user = random.choice(created_users)
        ntype, title_template, body_template = random.choice(NOTIFICATION_TYPES)
        other_user = random.choice([u for u in created_users if u.id != user.id])

        if ntype in ("request_received", "request_accepted", "feedback_received"):
            title = f"{other_user.name} {body_template}"
            body = f"{other_user.name} {body_template}"
        elif ntype == "session_scheduled":
            title = title_template
            body = body_template
        else:
            title = title_template
            body = f"{body_template}: {other_user.name} (score: {random.randint(75, 98)}%)"

        notif = Notification(
            user_id=user.id,
            type=ntype,
            title=title,
            body=body,
            is_read=random.choice([0, 0, 0, 1]),  # mostly unread
            ref_id=random.randint(1, 10),
            ref_type={"request_received": "requests", "request_accepted": "requests",
                      "session_scheduled": "sessions", "feedback_received": "feedback",
                      "match_found": "users"}.get(ntype, "requests"),
            created_at=(datetime.utcnow() - timedelta(hours=random.randint(1, 168))).isoformat(),
        )
        db.add(notif)
        notifs_created += 1
        summary["notifications_created"] += 1

    db.commit()

    return summary
