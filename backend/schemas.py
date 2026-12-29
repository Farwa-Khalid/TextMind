from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional, List

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class NotificationPreferences(BaseModel):
    email_notifications: bool = True
    analysis_reminders: bool = True
    weekly_reports: bool = False

class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    created_at: datetime
    notification_preferences: Optional[NotificationPreferences] = None

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str


class TokenData(BaseModel):  
    email: Optional[str] = None


    # Prediction Schemas
class PredictionCreate(BaseModel):
    text: str
    module: str  # emotion, sentiment, toxicity, neuroticism

class PredictionResponse(BaseModel):
    id: int
    user_id: int
    text: str
    score: int
    level: str
    module: str
    label: str | None = None 
    created_at: datetime

    class Config:
        from_attributes = True

# Admin Schemas
class AdminCreate(BaseModel):
    name: str
    email: EmailStr
    password: str

class AdminLogin(BaseModel):
    email: EmailStr
    password: str

class AdminResponse(BaseModel):
    id: int
    name: str
    email: str
    created_at: datetime

    class Config:
        from_attributes = True

# Admin CRUD Schemas
class UserUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None

class ProfileUpdate(BaseModel):
    name: str
    email: EmailStr

class UserListResponse(BaseModel):
    id: int
    name: str
    email: str
    is_admin: bool
    created_at: datetime
    prediction_count: int

    class Config:
        from_attributes = True

class PredictionListResponse(BaseModel):
    id: int
    user_id: int
    user_name: str
    text: str
    score: int
    level: str
    module: str
    label: str | None = None 
    created_at: datetime

    class Config:
        from_attributes = True

class AdminStats(BaseModel):
    total_users: int
    total_predictions: int
    total_admins: int
    recent_users: List[UserListResponse]
    recent_predictions: List[PredictionListResponse]

class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    password: str