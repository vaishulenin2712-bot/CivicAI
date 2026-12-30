import firebase_admin
from firebase_admin import auth, credentials

from ..config import FIREBASE_CREDENTIALS_FILE


class FirebaseConfigError(Exception):
    """Firebase service account file is missing or wrong."""


class InvalidTokenError(Exception):
    """The token sent by the user is not valid."""


def _get_firebase_app():
    # Reuse the app if it was already created
    try:
        return firebase_admin.get_app()
    except ValueError:
        pass

    if not FIREBASE_CREDENTIALS_FILE.exists():
        raise FirebaseConfigError(
            f"Firebase service account file not found at {FIREBASE_CREDENTIALS_FILE}. "
            "Download it from Firebase Console and save it in the backend folder."
        )
    try:
        cred = credentials.Certificate(str(FIREBASE_CREDENTIALS_FILE))
        return firebase_admin.initialize_app(cred)
    except Exception as e:
        raise FirebaseConfigError("The Firebase service account file is invalid.") from e


def verify_token(id_token: str) -> dict:
    """Checks the Firebase ID token and returns its data (uid, email, name...)."""
    app = _get_firebase_app()
    try:
        return auth.verify_id_token(id_token, app=app, clock_skew_seconds=10)
    except Exception as e:
        print("Token verification failed:", e)
        raise InvalidTokenError("Invalid or expired token") from e