# SkillSwap — Final Design System & UI Specification

Version 1.0

---

# Product Overview

SkillSwap is a peer-to-peer skill exchange platform that enables students to:

* Teach skills they possess
* Learn skills from peers
* Find mutually beneficial matches
* Schedule learning sessions
* Build reputation through ratings and feedback

The product should feel:

* Modern
* Friendly
* Community-focused
* Trustworthy
* Motivating

The visual language should communicate growth, collaboration, and learning.

---

# Design Direction

## Theme

Growth & Learning

Inspired by:

* Duolingo
* Notion
* Linear
* Coursera
* LinkedIn Learning

---

# Color System

## Primary Colors

### Growth Green

Primary CTA Color

```css
#10B981
```

Used For:

* Buttons
* Active states
* Success actions
* Primary highlights

---

### Knowledge Blue

```css
#3B82F6
```

Used For:

* Navigation
* Links
* Session information
* Skill categories

---

### Energy Orange

```css
#F59E0B
```

Used For:

* Notifications
* Pending states
* Important alerts

---

# Neutral Palette

### Background

```css
#F9FAFB
```

### Card Background

```css
#FFFFFF
```

### Border

```css
#E5E7EB
```

### Primary Text

```css
#111827
```

### Secondary Text

```css
#6B7280
```

---

# Typography

## Font Family

Inter

Fallback:

```css
Inter, system-ui, sans-serif
```

---

## Font Scale

H1 — 48px

H2 — 36px

H3 — 28px

H4 — 22px

Body Large — 18px

Body — 16px

Small — 14px

Caption — 12px

---

# Border Radius

Cards

```css
20px
```

Buttons

```css
12px
```

Input Fields

```css
12px
```

Tags

```css
999px
```

---

# Shadows

Card Shadow

```css
0px 4px 12px rgba(0,0,0,0.05)
```

Hover Shadow

```css
0px 12px 30px rgba(0,0,0,0.10)
```

---

# Application Structure

Landing Page

Authentication

Dashboard

Browse & Discovery

AI Match Center

Profile

Requests

Sessions

Schedule Session

Feedback

Notifications

Coins & Achievements

Settings

---

# Landing Page

Purpose:

Convert visitors into registered users.

---

## Hero Section

Headline

Learn. Teach.
Grow Together.

Subheadline

Connect with students, exchange skills, and build your future together.

Primary CTA

Get Started

Secondary CTA

Browse Skills

---

## Statistics Section

Cards:

1200+

Students Connected

350+

Skills Shared

95%

Positive Ratings

24/7

Learning Anytime

---

## How It Works

Three-step section

1. Create Your Profile

2. Find Skill Matches

3. Schedule Learning Sessions

---

## Trending Skills

Interactive chips:

React

Python

UI Design

Photography

Music

Video Editing

Public Speaking

Marketing

Data Science

---

## Testimonials

Student success stories

Three card layout

---

## Final CTA

Ready to exchange skills?

Join SkillSwap Today

---

# Authentication

## Login

Email

Password

Continue with Google

Forgot Password

---

## Registration

Step 1

Basic Information

* Name
* Email
* College
* Branch
* Year

---

Step 2

Skills I Can Teach

Tag Selection

---

Step 3

Skills I Want To Learn

Tag Selection

---

Step 4

Availability

Days

Time Slots

Preferred Mode

Online

Offline

Hybrid

---

# Dashboard

Purpose:

Personal command center.

---

## Top Header

Greeting

Welcome back, [Name]

Profile Avatar

Notifications

Search Bar

---

## Statistics Cards

Skills Shared

Completed Sessions

Average Rating

Pending Requests

---

## Upcoming Session Card

Session Name

Teacher/Learner

Date

Time

Join Session Button

---

## Recommended Matches

Top 3 AI Matches

Match Score

Connect Button

---

## Recent Activity

Requests

Feedback

Completed Sessions

---

## AI Recommendation Banner

Find your perfect skill match

Explore Matches

---

# Browse & Discovery

Purpose:

Explore students by skills.

---

## Filters

Skill Category

Availability

Mode

Rating

Branch

Year

---

## User Card

Avatar

Name

Branch

Rating

Skills I Teach

Skills I Want To Learn

Match %

Connect Button

---

# AI Match Center

Purpose:

Platform differentiator.

---

## Match Card

Profile Image

Name

Branch

Match Score

---

### Match Factors

Skill Complement

Availability

Reciprocity

Experience Level

---

### Actions

Connect

View Profile

---

# Profile Page

Purpose:

Showcase expertise and learning goals.

---

## Profile Header

Avatar

Name

Branch

Year

Rating

Edit Profile

---

## About Section

Short Bio

---

## Skills I Can Teach

Tag List

---

## Skills I Want To Learn

Tag List

---

## Availability

Weekly Schedule

---

## Reviews

Review Cards

---

# Requests Page

Tabs

Incoming

Outgoing

Accepted

Rejected

---

## Request Card

Student Name

Skill Requested

Message

Accept

Decline

---

# Sessions

Tabs

Upcoming

Completed

Cancelled

---

## Session Card

Session Name

Partner

Date

Time

Meeting Link

Join Button

---

# Schedule Session

Two-column layout

---

## Left Side

Partner

Skill

Date

Time

Mode

Meeting Link

Notes

---

## Right Side

Mini Calendar

Available Slots

---

## CTA

Send Schedule Request

---

# Session Details

Participants

Skill

Date

Time

Mode

Meeting Link

Session Notes

---

## Actions

Join Session

Reschedule

Cancel Session

---

# Feedback & Rating

Purpose:

Trust-building system.

---

## Star Rating

1–5 Stars

---

## Quick Tags

Helpful

Friendly

Clear Explanation

Well Prepared

On Time

---

## Written Feedback

Optional Comment

---

## Submit Feedback

Primary Green Button

---

# Notifications

Tabs

All

Unread

Requests

Sessions

System

---

Notification Types

New Request

Accepted Request

Session Reminder

Feedback Received

Achievement Earned

---

# Coins & Achievements

Purpose:

Gamification

---

## Coin Balance

Current Coins

---

## Transaction History

Earned

Spent

Bonus Rewards

---

## Achievements

Top Contributor

Fast Learner

Helpful Mentor

Skill Explorer

Community Champion

---

# Settings

Profile Settings

Password Settings

Notification Preferences

Privacy Controls

Account Deletion

---

# Mobile Design

Navigation

Bottom Navigation Bar

Home

Browse

Matches

Sessions

Profile

---

# Motion Design

Card Hover

Scale 1.02

Duration 150ms

---

Button Hover

Brightness Increase

Duration 150ms

---

Page Transition

Fade + Slide

Duration 200ms

---

# Accessibility

Minimum Contrast Ratio

4.5:1

---

Touch Targets

Minimum 44px

---

Keyboard Navigation

Fully Supported

---

Focus States

Visible On All Inputs

---

# Success Metrics

A user should be able to:

Create Profile < 2 Minutes

Find Match < 30 Seconds

Send Request < 1 Click

Schedule Session < 1 Minute

Leave Feedback < 15 Seconds

If these metrics are achieved, the UX is successful.

---

# Frontend Stack Recommendations

React

TypeScript

Vite

TailwindCSS

shadcn/ui

React Query

React Router

Framer Motion

Lucide Icons

FullCalendar

---

# Final Design Goal

The product should feel like a real startup rather than a hackathon project.

Every screen should answer three questions immediately:

1. What can this person teach?
2. What do they want to learn?
3. How can I connect with them?

If those three answers are visible within five seconds, the design is successful.
