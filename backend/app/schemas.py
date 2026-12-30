from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, Field


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    firebase_uid: str
    name: Optional[str] = None
    email: Optional[str] = None
    created_at: datetime


class SchemeOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    description: str
    category: str
    eligibility: str
    benefits: str
    required_documents: str
    application_information: str


class AskRequest(BaseModel):
    question: str = Field(..., max_length=1000)
    scheme_id: Optional[int] = None


class AskResponse(BaseModel):
    answer: str


class ComplaintCreate(BaseModel):
    title: str = Field(..., max_length=150)
    description: str = Field(..., max_length=2000)
    category: str = Field(..., max_length=50)
    location: str = Field(..., max_length=255)
    contact: Optional[str] = Field(default=None, max_length=100)


class ComplaintOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    complaint_id: str
    title: str
    description: str
    category: str
    location: str
    contact: Optional[str] = None
    status: str
    created_at: datetime
    updated_at: datetime


class StatusUpdate(BaseModel):
    status: Literal["Submitted", "In Progress", "Resolved", "Rejected"]