from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, field_validator
from typing import Literal
import psycopg
from psycopg.rows import dict_row

# ---------- Data validation models ----------
Priority = Literal["Low", "Medium", "High"]
Status = Literal["Open", "In Progress", "Closed"]

class IssueCreate(BaseModel):
    title: str
    description: str | None = None
    priority: Priority
    status: Status

    @field_validator("title", mode="before")
    @classmethod
    def strip_title(cls, v):
        if isinstance(v, str):
            v = v.strip()
        if not v:
            raise ValueError("title cannot be blank")
        return v

# ---------- Database connection ----------
# CHANGE the password below to the one you set for the postgres user
DATABASE_URL = "dbname=issues_db user=postgres password=sasimega@16 host=localhost"

def get_db():
    with psycopg.connect(DATABASE_URL, row_factory=dict_row) as conn:
        yield conn

# ---------- FastAPI app ----------
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {"message": "Issues API is running"}

@app.post("/issues", status_code=201)
def create_issue(issue: IssueCreate, conn=Depends(get_db)):
    cur = conn.execute(
        "INSERT INTO issues (title, description, priority, status) VALUES (%s,%s,%s,%s) RETURNING *",
        (issue.title, issue.description, issue.priority, issue.status)
    )
    conn.commit()
    return cur.fetchone()

@app.get("/issues")
def list_issues(status: str | None = None, priority: str | None = None, conn=Depends(get_db)):
    query = "SELECT * FROM issues WHERE 1=1"
    params = []
    if status:
        query += " AND status = %s"
        params.append(status)
    if priority:
        query += " AND priority = %s"
        params.append(priority)
    query += " ORDER BY id DESC"
    cur = conn.execute(query, params)
    return cur.fetchall()

@app.get("/issues/{issue_id}")
def get_issue(issue_id: int, conn=Depends(get_db)):
    cur = conn.execute("SELECT * FROM issues WHERE id = %s", (issue_id,))
    row = cur.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Issue not found")
    return row

@app.put("/issues/{issue_id}")
def update_issue(issue_id: int, issue: IssueCreate, conn=Depends(get_db)):
    cur = conn.execute(
        "UPDATE issues SET title=%s, description=%s, priority=%s, status=%s WHERE id=%s RETURNING *",
        (issue.title, issue.description, issue.priority, issue.status, issue_id)
    )
    conn.commit()
    row = cur.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Issue not found")
    return row

@app.delete("/issues/{issue_id}", status_code=204)
def delete_issue(issue_id: int, conn=Depends(get_db)):
    cur = conn.execute("DELETE FROM issues WHERE id = %s RETURNING id", (issue_id,))
    conn.commit()
    if not cur.fetchone():
        raise HTTPException(status_code=404, detail="Issue not found")
    return None