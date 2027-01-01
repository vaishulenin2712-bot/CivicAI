
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from .config import FRONTEND_URL
from .database import SessionLocal
from .routes import admin, ai, complaints, schemes, users

app = FastAPI(title="CivicAI API", version="1.0.0")

# Allow the React app to call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
    FRONTEND_URL,
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",
    "http://localhost:5176",
    "http://127.0.0.1:5176",
],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(SQLAlchemyError)
async def database_error_handler(request: Request, exc: SQLAlchemyError):
    print("Database error:", exc)
    return JSONResponse(
        status_code=500,
        content={
            "detail": "Database error. Check that PostgreSQL is running, the tables exist "
            "and DATABASE_URL in backend/.env is correct."
        },
    )


app.include_router(users.router)
app.include_router(ai.router)
app.include_router(schemes.router)
app.include_router(complaints.router)
app.include_router(admin.router)


@app.get("/")
def home():
    return {"message": "CivicAI API is running. Open /docs to test the API."}


@app.get("/api/health")
def health_check():
    """Checks that the API and the database are working."""
    db = SessionLocal()
    try:
        db.execute(text("SELECT 1"))
        return {"status": "ok", "database": "connected"}
    finally:
        db.close()
