import os
from pathlib import Path
from dotenv import load_dotenv

# backend/ folder (parent of app/)
BACKEND_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BACKEND_DIR / ".env")

DATABASE_URL = os.getenv("DATABASE_URL", "")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
ADMIN_KEY = os.getenv("ADMIN_KEY", "")
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")

_cred_path = os.getenv("FIREBASE_CREDENTIALS_PATH", "firebase-service-account.json")
if Path(_cred_path).is_absolute():
    FIREBASE_CREDENTIALS_FILE = Path(_cred_path)
else:
    FIREBASE_CREDENTIALS_FILE = BACKEND_DIR / _cred_path

COMPLAINT_CATEGORIES = [
    "Road", "Garbage", "Water", "Electricity", "Streetlight", "Drainage", "Other"
]
COMPLAINT_STATUSES = ["Submitted", "In Progress", "Resolved", "Rejected"]