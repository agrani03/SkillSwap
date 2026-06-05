# SkillSwap 🤝

SkillSwap is a peer-to-peer skill exchange platform designed for students. It enables users to teach skills they excel at, learn new skills from their peers, schedule learning sessions, and build reputation through a rating and coin-based reward system.

---

## 🚀 Getting Started

Follow the steps below to set up and run the application locally.

### 📋 Prerequisites
- **Python** (v3.10 or higher)
- **Node.js** (v18 or higher) & **npm**

---

## 🔧 Installation & Setup

### 1. Backend Setup (FastAPI)
Navigate to the root directory and set up a Python virtual environment:

```bash
# Create a virtual environment
python -m venv .venv

# Activate the virtual environment
# On Windows (PowerShell):
.venv\Scripts\Activate.ps1
# On Windows (CMD):
.venv\Scripts\activate.bat
# On macOS/Linux:
source .venv/bin/activate

# Install required dependencies
pip install -r backend/requirements.txt
```

#### Run the Backend Server:
```bash
uvicorn backend.main:app --host 127.0.0.1 --port 8001 --reload
```
The API documentation will be available at `http://127.0.0.1:8001/docs`.

---

### 2. Frontend Setup (React + Vite + TailwindCSS)
Navigate to the `frontend` directory and install the Node modules:

```bash
# Go to frontend folder
cd frontend

# Install dependencies
npm install
```

#### Run the Frontend Dev Server:
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your web browser to view the application.

---

## 🛠️ Tech Stack
- **Frontend**: React, React Router, Vite, TailwindCSS, Lucide React, Axios
- **Backend**: FastAPI (Python), SQLAlchemy (ORM), Uvicorn
- **Database**: SQLite (local `skillswap.db`)
