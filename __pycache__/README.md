# Issues App

A simple full-stack issue tracker.

## Stack
- PostgreSQL (database)
- FastAPI + Python (backend)
- React + Vite (frontend)

## Setup

### Database
1. Create a PostgreSQL database `issues_db` and an `issues` table (see setup steps in project history).

### Backend
```bash
cd issues-app
python -m venv venv
source venv/bin/activate    # or .\venv\Scripts\Activate.ps1 on Windows
pip install fastapi uvicorn psycopg[binary] pydantic pytest httpx
# Edit DATABASE_URL in main.py to match your postgres password
uvicorn main:app --reload