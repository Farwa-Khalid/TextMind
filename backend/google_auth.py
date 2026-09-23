"""
Google OAuth endpoint.
Verifies the ID token from the frontend and returns a JWT (same format as /api/login).
"""
import os
import secrets
from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel

from google.oauth2 import id_token
from google.auth.transport import requests as google_requests

from database import get_db
from models import User
from auth import create_access_token, get_password_hash, ACCESS_TOKEN_EXPIRE_MINUTES

# ===== CONFIG =====
GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")

if not GOOGLE_CLIENT_ID:
    raise RuntimeError(
        "GOOGLE_CLIENT_ID is not set. Add it to your .env file and restart the server."
    )

router = APIRouter(prefix="/api/auth", tags=["google-auth"])


class GoogleTokenRequest(BaseModel):
    credential: str  # the ID token from @react-oauth/google


@router.post("/google")
def google_auth(payload: GoogleTokenRequest, db: Session = Depends(get_db)):
    # 1. Verify the Google ID token
    try:
        id_info = id_token.verify_oauth2_token(
            payload.credential,
            google_requests.Request(),
            GOOGLE_CLIENT_ID,
        )
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Invalid Google token: {str(e)}",
        )

    email = id_info.get("email")
    name = id_info.get("name") or (email.split("@")[0] if email else "User")
    google_id = id_info.get("sub")

    if not email or not google_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Google account is missing required fields (email/sub)",
        )

    # 2. Try to find the user — first by google_id, then by email
    user = db.query(User).filter(User.google_id == google_id).first()

    if not user:
        # Maybe they signed up earlier with email/password using the same email.
        # If so, link the Google account to that user.
        user = db.query(User).filter(User.email == email).first()
        if user:
            user.google_id = google_id
            db.commit()
            db.refresh(user)

    # 3. Still not found → create a new user with no usable password
    if not user:
        # Random unguessable password so email/password login can't be used on this account.
        # The user can set a real password later via "change-password" if we add that flow.
        random_password = secrets.token_urlsafe(32)
        user = User(
            name=name,
            email=email,
            password_hash=get_password_hash(random_password),
            google_id=google_id,
        )
        db.add(user)
        db.commit()
        db.refresh(user)

    # 4. Issue our app's JWT — same shape as /api/login
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": str(user.id)},
        expires_delta=access_token_expires,
    )

    return {"access_token": access_token, "token_type": "bearer"}