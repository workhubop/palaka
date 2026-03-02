from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr
from typing import Optional
from models.database import get_db, Feedback, User
from routers.auth import get_current_user, oauth2_scheme
from jose import JWTError, jwt
import os

router = APIRouter()
SECRET_KEY = os.getenv("SECRET_KEY", "palaka-secret-key-change-in-production")
ALGORITHM = "HS256"

class FeedbackCreate(BaseModel):
    message: str
    rating: Optional[int] = None  # 1–5
    email: Optional[EmailStr] = None  # for anonymous users

@router.post("/")
def submit_feedback(data: FeedbackCreate, db: Session = Depends(get_db)):
    if data.rating and (data.rating < 1 or data.rating > 5):
        raise HTTPException(status_code=400, detail="Rating must be between 1 and 5")
    if not data.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty")

    feedback = Feedback(message=data.message, rating=data.rating)
    db.add(feedback)
    db.commit()
    db.refresh(feedback)
    return {"id": feedback.id, "submitted_at": feedback.submitted_at, "message": "Thank you for your feedback!"}
