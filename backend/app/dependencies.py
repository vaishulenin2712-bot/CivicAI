from typing import Optional

from fastapi import Depends, Header, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from .config import ADMIN_KEY
from .database import SessionLocal
from .models import User
from .services.firebase_service import FirebaseConfigError, InvalidTokenError, verify_token

bearer_scheme = HTTPBearer(auto_error=False)


def get_db():
    """Gives each request its own database session and closes it afterwards."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    """Reads 'Authorization: Bearer <token>', verifies it with Firebase,
    and returns the matching user row (creates it on first login)."""
    if credentials is None:
        raise HTTPException(status_code=401, detail="Missing authentication token. Please log in.")

    try:
        decoded = verify_token(credentials.credentials)
    except FirebaseConfigError as e:
        raise HTTPException(status_code=500, detail=str(e))
    except InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid or expired token. Please log in again.")

    uid = decoded["uid"]
    email = decoded.get("email")
    token_name = decoded.get("name")

    user = db.query(User).filter(User.firebase_uid == uid).first()
    if user is None:
        name = token_name or (email.split("@")[0] if email else "Citizen")
        user = User(firebase_uid=uid, name=name, email=email)
        db.add(user)
        db.commit()
        db.refresh(user)
    elif token_name and user.name != token_name:
        user.name = token_name
        db.commit()
        db.refresh(user)
    return user


def verify_admin(x_admin_key: Optional[str] = Header(default=None)):
    """Very simple admin check for the status-update endpoint."""
    if not ADMIN_KEY:
        raise HTTPException(status_code=503, detail="ADMIN_KEY is not set in backend/.env")
    if x_admin_key != ADMIN_KEY:
        raise HTTPException(status_code=403, detail="Invalid or missing X-Admin-Key header.")