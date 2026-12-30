from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..dependencies import get_current_user, get_db
from ..models import Scheme, User
from ..schemas import AskRequest, AskResponse
from ..services.gemini_service import GeminiError, answer_question

router = APIRouter(prefix="/api/ai", tags=["AI"])


@router.post("/ask", response_model=AskResponse)
def ask_ai(
    data: AskRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    question = data.question.strip()
    if not question:
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    scheme = None
    if data.scheme_id is not None:
        scheme = db.query(Scheme).filter(Scheme.id == data.scheme_id).first()
        if scheme is None:
            raise HTTPException(status_code=404, detail="Scheme not found.")

    try:
        answer = answer_question(question, scheme)
    except GeminiError as e:
        raise HTTPException(status_code=503, detail=str(e))

    return AskResponse(answer=answer)