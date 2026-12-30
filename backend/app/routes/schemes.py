from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import or_
from sqlalchemy.orm import Session

from ..dependencies import get_db
from ..models import Scheme
from ..schemas import SchemeOut

router = APIRouter(prefix="/api/schemes", tags=["Schemes"])


# NOTE: "/categories" must be written BEFORE "/{scheme_id}", otherwise FastAPI
# would try to read the word "categories" as a scheme id.
@router.get("/categories", response_model=List[str])
def list_categories(db: Session = Depends(get_db)):
    rows = db.query(Scheme.category).distinct().order_by(Scheme.category).all()
    return [row[0] for row in rows]


@router.get("", response_model=List[SchemeOut])
def list_schemes(
    search: Optional[str] = None,
    category: Optional[str] = None,
    db: Session = Depends(get_db),
):
    query = db.query(Scheme)
    if category:
        query = query.filter(Scheme.category == category)
    if search and search.strip():
        pattern = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Scheme.name.ilike(pattern),
                Scheme.description.ilike(pattern),
                Scheme.eligibility.ilike(pattern),
            )
        )
    return query.order_by(Scheme.id).all()


@router.get("/{scheme_id}", response_model=SchemeOut)
def get_scheme(scheme_id: int, db: Session = Depends(get_db)):
    scheme = db.query(Scheme).filter(Scheme.id == scheme_id).first()
    if scheme is None:
        raise HTTPException(status_code=404, detail="Scheme not found.")
    return scheme