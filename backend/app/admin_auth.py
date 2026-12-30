
import os
from typing import Optional

from dotenv import load_dotenv
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token

load_dotenv()

bearer_scheme = HTTPBearer(auto_error=False)
_google_request = google_requests.Request()


def _read_list(name: str, lowercase: bool) -> set:
    """Read a comma-separated environment variable into a set."""
    items = {item.strip() for item in os.getenv(name, "").split(",") if item.strip()}
    return {item.lower() for item in items} if lowercase else items


def require_admin(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(bearer_scheme),
) -> dict:
    """FastAPI dependency: lets only authorized administrators through."""
    if credentials is None or not credentials.credentials:
        raise HTTPException(status_code=401, detail="Missing authentication token. Please log in.")

    project_id = os.getenv("FIREBASE_PROJECT_ID", "").strip()
    if not project_id:
        raise HTTPException(status_code=500, detail="FIREBASE_PROJECT_ID is not set in backend/.env")

    try:
        claims = id_token.verify_firebase_token(
            credentials.credentials,
            _google_request,
            audience=project_id,
            clock_skew_in_seconds=10,
        )
    except ValueError:
        raise HTTPException(status_code=401, detail="Invalid or expired token. Please log in again.")
    except Exception:
        raise HTTPException(
            status_code=503,
            detail="Could not verify the login token right now. Check the internet connection and try again.",
        )

    if not claims or claims.get("iss") != f"https://securetoken.google.com/{project_id}":
        raise HTTPException(status_code=401, detail="Invalid or expired token. Please log in again.")

    email = (claims.get("email") or "").lower()
    uid = claims.get("sub") or claims.get("user_id") or ""

    is_admin = (email and email in _read_list("ADMIN_EMAILS", lowercase=True)) or (
        uid and uid in _read_list("ADMIN_UIDS", lowercase=False)
    )
    if not is_admin:
        raise HTTPException(status_code=403, detail="You do not have permission to use admin features.")

    return {"uid": uid, "email": email}
