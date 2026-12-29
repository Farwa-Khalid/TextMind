import httpx
import os
from dotenv import load_dotenv
load_dotenv()
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import timedelta
from typing import List
import uvicorn

from database import engine, get_db, Base
from models import User, Admin, Prediction
from schemas import (
    UserCreate, 
    UserLogin,
    UserResponse,
    Token, 
    PredictionCreate, 
    PredictionResponse,
    AdminCreate, 
    AdminLogin, 
    AdminResponse,
    UserUpdate, 
    ProfileUpdate,
    UserListResponse,
    PredictionListResponse, 
    AdminStats,
    NotificationPreferences,
    ForgotPasswordRequest,
    ResetPasswordRequest
)
from auth import (
    authenticate_user, create_access_token, get_current_user,
    get_password_hash, verify_password, ACCESS_TOKEN_EXPIRE_MINUTES,
    get_current_admin, create_first_admin
)
from google_auth import router as google_auth_router
import secrets
from datetime import datetime, timedelta
from email_utils import send_password_reset_email, send_contact_message
from pydantic import BaseModel, EmailStr

class ContactMessage(BaseModel):
    name: str
    email: EmailStr
    message: str

app = FastAPI(title="NeuroPredict API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ===== GOOGLE OAUTH =====
app.include_router(google_auth_router)

# ===== HEALTH CHECK =====
@app.get("/")
def root():
    return {"message": "NeuroPredict API is running"}

@app.get("/api/health")
def health_check():
    return {"status": "healthy", "message": "API is running"}

# ===== AUTH ROUTES =====

@app.post("/api/signup", response_model=UserResponse)
def signup(user: UserCreate, db: Session = Depends(get_db)):
    existing_user = db.query(User).filter(User.email == user.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    hashed_password = get_password_hash(user.password)
    db_user = User(
        name=user.name,
        email=user.email,
        password_hash=hashed_password
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user
        
@app.post("/api/login", response_model=Token)
def login(user: UserLogin, db: Session = Depends(get_db)):
    db_user = authenticate_user(db, user.email, user.password)
    if not db_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": str(db_user.id)}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/api/profile", response_model=UserResponse)
def get_profile(current_user: User = Depends(get_current_user)):
    return current_user

@app.put("/api/profile", response_model=UserResponse)
def update_profile(
    user_update: ProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    existing_user = db.query(User).filter(
        User.email == user_update.email,
        User.id != current_user.id
    ).first()
    if existing_user:
        print(f"❌ Email {user_update.email} already taken by user {existing_user.id}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already in use"
        )

    current_user.name = user_update.name.strip()
    current_user.email = user_update.email
    db.commit()
    db.refresh(current_user)
    print(f"✅ User {current_user.id} updated successfully")
    return current_user

@app.post("/api/change-password")
def change_password(
    password_data: dict,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    from auth import verify_password, get_password_hash
    if not verify_password(password_data.get("current_password"), current_user.password_hash):
        raise HTTPException(401, "Current password is incorrect")
    
    new_password = password_data.get("new_password")
    if not new_password or len(new_password) < 6:
        raise HTTPException(400, "Password must be at least 6 characters")
    
    current_user.password_hash = get_password_hash(new_password)
    db.commit()
    return {"message": "Password updated successfully"}

# ===== PASSWORD RESET =====

@app.post("/api/forgot-password")
def forgot_password(payload: ForgotPasswordRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()
    if not user:
        return {"message": "If an account with that email exists, a reset link has been sent."}

    token = secrets.token_urlsafe(32)
    user.reset_token = token
    user.reset_token_expires = datetime.utcnow() + timedelta(hours=1)
    db.commit()

    frontend_url = os.getenv("FRONTEND_URL", "http://localhost:3000")
    reset_link = f"{frontend_url}/reset-password/{token}"

    try:
        send_password_reset_email(user.email, reset_link)
        print(f"✅ Reset email sent to {user.email}")
    except Exception as e:
        print(f"❌ Failed to send reset email: {e}")

    return {"message": "If an account with that email exists, a reset link has been sent."}

@app.post("/api/reset-password/{token}")
def reset_password(token: str, payload: ResetPasswordRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.reset_token == token).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired reset link."
        )
    if not user.reset_token_expires or user.reset_token_expires < datetime.utcnow():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This reset link has expired. Please request a new one."
        )
    if len(payload.password) < 6:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password must be at least 6 characters."
        )

    user.password_hash = get_password_hash(payload.password)
    user.reset_token = None
    user.reset_token_expires = None
    db.commit()
    print(f"✅ Password reset for {user.email}")
    return {"message": "Password reset successfully."}

# ===== CONTACT FORM =====

@app.post("/api/contact")
def submit_contact(payload: ContactMessage):
    receiver = os.getenv("CONTACT_RECEIVER") or os.getenv("GMAIL_USER")
    if not receiver:
        raise HTTPException(status_code=500, detail="Contact email not configured on the server.")

    try:
        send_contact_message(
            to_email=receiver,
            from_name=payload.name.strip(),
            from_email=payload.email,
            message_body=payload.message.strip(),
        )
        print(f"✅ Contact message sent from {payload.email}")
    except Exception as e:
        print(f"❌ Contact email failed: {e}")
        raise HTTPException(status_code=500, detail="Failed to send message. Please try again later.")

    return {"message": "Message sent successfully"}

# ===== ML SERVICE PROXY =====
ML_SERVICE_URL = "http://127.0.0.1:5000"
ML_TIMEOUT = 120.0

@app.post("/api/ml/analyze")
async def proxy_ml_analyze(
    payload: dict,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    text = (payload.get("text") or "").strip()
    if not text:
        raise HTTPException(status_code=400, detail="Missing 'text' field")

    async with httpx.AsyncClient(timeout=ML_TIMEOUT) as client:
        try:
            r = await client.post(f"{ML_SERVICE_URL}/api/analyze", json={"text": text})
            r.raise_for_status()
            result = r.json()
        except httpx.RequestError as e:
            raise HTTPException(status_code=502, detail=f"ML service unavailable: {str(e)}")
        except httpx.HTTPStatusError as e:
            raise HTTPException(status_code=e.response.status_code, detail=e.response.text)

    neuro = result.get("neuroticism", {}) or {}
    neuro_prob = float(neuro.get("neurotic_probability", 0))
    label = neuro.get("prediction", "")
    if neuro_prob > 70:
        level = "High"
    elif neuro_prob > 40:
        level = "Moderate"
    else:
        level = "Low"

    try:
        prediction = Prediction(
            user_id=current_user.id,
            text=text,
            score=int(round(neuro_prob)),
            level=level,
            module="neuroticism",
            label=label
        )
        db.add(prediction)
        db.commit()
        print(f"✅ Saved prediction for user {current_user.id}: score={prediction.score} level={level}")
    except Exception as e:
        db.rollback()
        print(f"⚠️  Failed to save prediction: {e}")

    return result

@app.post("/api/ml/chatbot/start")
async def proxy_ml_chatbot_start():
    async with httpx.AsyncClient(timeout=ML_TIMEOUT) as client:
        try:
            r = await client.post(f"{ML_SERVICE_URL}/api/chatbot/start", json={})
            r.raise_for_status()
            return r.json()
        except httpx.RequestError as e:
            raise HTTPException(status_code=502, detail=f"ML service unavailable: {str(e)}")
        except httpx.HTTPStatusError as e:
            raise HTTPException(status_code=e.response.status_code, detail=e.response.text)

@app.post("/api/ml/chatbot/message")
async def proxy_ml_chatbot_message(payload: dict):
    async with httpx.AsyncClient(timeout=ML_TIMEOUT) as client:
        try:
            r = await client.post(f"{ML_SERVICE_URL}/api/chatbot/message", json=payload)
            r.raise_for_status()
            return r.json()
        except httpx.RequestError as e:
            raise HTTPException(status_code=502, detail=f"ML service unavailable: {str(e)}")
        except httpx.HTTPStatusError as e:
            raise HTTPException(status_code=e.response.status_code, detail=e.response.text)
        
@app.post("/api/ml/chatbot/action")
async def proxy_ml_chatbot_action(payload: dict):
    async with httpx.AsyncClient(timeout=ML_TIMEOUT) as client:
        try:
            r = await client.post(f"{ML_SERVICE_URL}/api/chatbot/action", json=payload)
            r.raise_for_status()
            return r.json()
        except httpx.RequestError as e:
            raise HTTPException(status_code=502, detail=f"ML service unavailable: {str(e)}")
        except httpx.HTTPStatusError as e:
            raise HTTPException(status_code=e.response.status_code, detail=e.response.text)

# ================= ML PROXY: EMOTION =================
@app.post("/api/ml/analyze/emotion")
async def proxy_emotion(payload: dict, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    text = (payload.get("text") or "").strip()
    if not text:
        raise HTTPException(400, detail="Missing 'text' field")

    async with httpx.AsyncClient(timeout=ML_TIMEOUT) as client:
        try:
            r = await client.post(f"{ML_SERVICE_URL}/api/analyze/emotion", json={"text": text})
            r.raise_for_status()
            result = r.json()
        except httpx.RequestError as e:
            raise HTTPException(502, detail=f"ML service unavailable: {str(e)}")

    try:
        emo_data = result.get("emotion", {})
        predictions_list = emo_data.get("predictions", []) if isinstance(emo_data, dict) else []
        
        if predictions_list:
            top = predictions_list[0]
            score = int(round(top.get("score", 0) * 100))
            label = top.get("label", "")
            level = "High" if score > 70 else "Moderate" if score > 40 else "Low"
            pred = Prediction(user_id=current_user.id, text=text, score=score, level=level, module="emotion", label=label)
            db.add(pred)
            db.commit()
    except Exception as e:
        db.rollback()
        print(f"⚠️ Failed to save emotion prediction: {e}")

    return result

# ================= ML PROXY: SENTIMENT =================
@app.post("/api/ml/analyze/sentiment")
async def proxy_sentiment(payload: dict, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    text = (payload.get("text") or "").strip()
    if not text:
        raise HTTPException(400, detail="Missing 'text' field")

    async with httpx.AsyncClient(timeout=ML_TIMEOUT) as client:
        try:
            r = await client.post(f"{ML_SERVICE_URL}/api/analyze/sentiment", json={"text": text})
            r.raise_for_status()
            result = r.json()
        except httpx.RequestError as e:
            raise HTTPException(502, detail=f"ML service unavailable: {str(e)}")

    try:
        senti_data = result.get("sentiment", {})
        predictions_list = senti_data.get("predictions", []) if isinstance(senti_data, dict) else []
        
        if predictions_list:
            top = predictions_list[0]
            score = int(round(top.get("score", 0) * 100))
            label = top.get("label", "")
            level = "High" if score > 70 else "Moderate" if score > 40 else "Low"
            pred = Prediction(user_id=current_user.id, text=text, score=score, level=level, module="sentiment", label=label)
            db.add(pred)
            db.commit()
    except Exception as e:
        db.rollback()
        print(f"⚠️ Failed to save sentiment prediction: {e}")

    return result

# ================= ML PROXY: SENTIMENT (LIVE PREVIEW) =================
@app.post("/api/ml/analyze/sentiment/live")
async def proxy_sentiment_live(payload: dict, current_user: User = Depends(get_current_user)):
    text = (payload.get("text") or "").strip()
    if not text:
        return {"label": "NEUTRAL", "score": 50}

   
    async with httpx.AsyncClient(timeout=10.0) as client:
        try:
            r = await client.post(f"{ML_SERVICE_URL}/api/analyze/sentiment", json={"text": text})
            r.raise_for_status()
            result = r.json()
            
            senti_data = result.get("sentiment", {})
            predictions_list = senti_data.get("predictions", []) if isinstance(senti_data, dict) else []
            
            if predictions_list:
                top = predictions_list[0]
                return {
                    "label": top.get("label", "NEUTRAL"),
                    "score": int(round(top.get("score", 0) * 100))
                }
            return {"label": "NEUTRAL", "score": 50}
            
        except Exception:
            
            return {"label": "NEUTRAL", "score": 50}

# ================= ML PROXY: TOXICITY =================
@app.post("/api/ml/analyze/toxicity")
async def proxy_toxicity(payload: dict, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    text = (payload.get("text") or "").strip()
    if not text:
        raise HTTPException(400, detail="Missing 'text' field")

    async with httpx.AsyncClient(timeout=ML_TIMEOUT) as client:
        try:
            r = await client.post(f"{ML_SERVICE_URL}/api/analyze/toxicity", json={"text": text})
            r.raise_for_status()
            result = r.json()
        except httpx.RequestError as e:
            raise HTTPException(502, detail=f"ML service unavailable: {str(e)}")
        except httpx.HTTPStatusError as e:
            raise HTTPException(status_code=e.response.status_code, detail=e.response.text)

    try:
        tox_data = result.get("toxicity", {})
        predictions = tox_data.get("predictions", [])
        
        score = 0
        label = "Not Toxic"
      
        if predictions:
            score = int(round(predictions[0].get("score", 0) * 100))
            label = predictions[0].get("label", "Toxic") 
        
        level = "High" if score > 70 else "Moderate" if score > 40 else "Low"
        pred = Prediction(user_id=current_user.id, text=text, score=score, level=level, module="toxicity", label=label)
        db.add(pred)
        db.commit()
    except Exception as e:
        db.rollback()
        print(f"⚠️ Failed to save toxicity prediction: {e}")

    return result

# ================= ML PROXY: EXPLAINABILITY =================
@app.post("/api/ml/explain/{module}")
async def proxy_explain(module: str, payload: dict):
    text = (payload.get("text") or "").strip()
    if not text:
        raise HTTPException(400, detail="Missing 'text' field")
    
    if module not in ("sentiment", "toxicity", "emotion"):
        raise HTTPException(400, detail=f"Explainability not supported for {module}")

    async with httpx.AsyncClient(timeout=ML_TIMEOUT) as client:
        try:
            r = await client.post(f"{ML_SERVICE_URL}/api/explain/{module}", json={"text": text})
            r.raise_for_status()
            return r.json()
        except httpx.RequestError as e:
            raise HTTPException(502, detail=f"ML service unavailable: {str(e)}")
        except httpx.HTTPStatusError as e:
            raise HTTPException(e.response.status_code, detail=e.response.text)

@app.on_event("startup")
def startup_event():
    Base.metadata.create_all(bind=engine)
    create_first_admin()

@app.post("/api/predictions", response_model=PredictionResponse)
def create_prediction(
    prediction: PredictionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    import random
    score = random.randint(20, 90)
    if score > 70:
        level = "High"
    elif score > 40:
        level = "Moderate"
    else:
        level = "Low"
    
    db_prediction = Prediction(
        user_id=current_user.id,
        text=prediction.text,
        score=score,
        level=level,
        module=prediction.module
    )
    db.add(db_prediction)
    db.commit()
    db.refresh(db_prediction)
    
    return db_prediction

@app.get("/api/predictions", response_model=List[PredictionResponse])
def get_predictions(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    predictions = db.query(Prediction).filter(
        Prediction.user_id == current_user.id
    ).order_by(Prediction.created_at.desc()).all()
    return predictions

@app.delete("/api/predictions/{prediction_id}")
def delete_user_prediction(
    prediction_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    prediction = db.query(Prediction).filter(
        Prediction.id == prediction_id,
        Prediction.user_id == current_user.id,   
    ).first()

    if not prediction:
        raise HTTPException(status_code=404, detail="Prediction not found")

    db.delete(prediction)
    db.commit()
    return {"message": "Prediction deleted successfully"}

# ===== ADMIN AUTH ROUTES =====

@app.post("/api/admin/login", response_model=Token)
def admin_login(user: AdminLogin, db: Session = Depends(get_db)):
    admin = db.query(Admin).filter(Admin.email == user.email).first()
    if not admin:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid admin credentials"
        )
    
    if not verify_password(user.password, admin.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid admin credentials"
        )
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": admin.email}, expires_delta=access_token_expires
    )
    
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/api/admin/profile", response_model=AdminResponse)
def get_admin_profile(current_admin: Admin = Depends(get_current_admin)):
    return current_admin

@app.get("/api/admin/users", response_model=List[UserListResponse])
def get_all_users(
    current_admin: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    users = db.query(User).all()
    result = []
    for user in users:
        pred_count = db.query(Prediction).filter(Prediction.user_id == user.id).count()
        result.append(UserListResponse(
            id=user.id,
            name=user.name,
            email=user.email,
            is_admin=False,
            created_at=user.created_at,
            prediction_count=pred_count
        ))
    return result

@app.put("/api/admin/users/{user_id}")
def update_user(
    user_id: int,
    user_update: UserUpdate,
    current_admin: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if user_update.name:
        user.name = user_update.name
    if user_update.email:
        user.email = user_update.email
    
    db.commit()
    db.refresh(user)
    return {"message": "User updated successfully"}

@app.delete("/api/admin/users/{user_id}")
def delete_user(
    user_id: int,
    current_admin: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    db.query(Prediction).filter(Prediction.user_id == user_id).delete()
    db.delete(user)
    db.commit()
    return {"message": "User deleted successfully"}

@app.get("/api/admin/predictions", response_model=List[PredictionListResponse])
def get_all_predictions(
    current_admin: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    predictions = db.query(Prediction).order_by(Prediction.created_at.desc()).all()
    result = []
    for pred in predictions:
        user = db.query(User).filter(User.id == pred.user_id).first()
        result.append(PredictionListResponse(
            id=pred.id,
            user_id=pred.user_id,
            user_name=user.name if user else "Unknown",
            text=pred.text[:100] + "..." if len(pred.text) > 100 else pred.text,
            score=pred.score,
            level=pred.level,
            module=pred.module,
            label=pred.label, # <--- YEH ADD KIYA
            created_at=pred.created_at
        ))
    return result

@app.delete("/api/admin/predictions/{prediction_id}")
def delete_prediction(
    prediction_id: int,
    current_admin: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    prediction = db.query(Prediction).filter(Prediction.id == prediction_id).first()
    if not prediction:
        raise HTTPException(status_code=404, detail="Prediction not found")
    
    db.delete(prediction)
    db.commit()
    return {"message": "Prediction deleted successfully"}

@app.get("/api/admin/stats", response_model=AdminStats)
def get_admin_stats(
    current_admin: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    print("Getting admin stats...")
    total_users = db.query(User).count()
    total_predictions = db.query(Prediction).count()
    total_admins = db.query(Admin).count()
    
    print(f"Total users: {total_users}")
    print(f"Total predictions: {total_predictions}")
    
    recent_users = db.query(User).order_by(User.created_at.desc()).limit(5).all()
    recent_predictions = db.query(Prediction).order_by(Prediction.created_at.desc()).limit(5).all()
    
    user_list = []
    for user in recent_users:
        pred_count = db.query(Prediction).filter(Prediction.user_id == user.id).count()
        user_list.append(UserListResponse(
            id=user.id,
            name=user.name,
            email=user.email,
            is_admin=False,
            created_at=user.created_at,
            prediction_count=pred_count
        ))
    
    pred_list = []
    for pred in recent_predictions:
        user = db.query(User).filter(User.id == pred.user_id).first()
        pred_list.append(PredictionListResponse(
            id=pred.id,
            user_id=pred.user_id,
            user_name=user.name if user else "Unknown",
            text=pred.text[:100] + "..." if len(pred.text) > 100 else pred.text,
            score=pred.score,
            level=pred.level,
            module=pred.module,
            label=pred.label, # <--- YEH ADD KIYA
            created_at=pred.created_at
        ))
    
    return AdminStats(
        total_users=total_users,
        total_predictions=total_predictions,
        total_admins=total_admins,
        recent_users=user_list,
        recent_predictions=pred_list
    )

@app.get("/api/notification-preferences", response_model=NotificationPreferences)
def get_notification_preferences(
    current_user: User = Depends(get_current_user)
):
    if current_user.notification_preferences is None:
        return {
            "email_notifications": True,
            "analysis_reminders": True,
            "weekly_reports": False
        }
    return current_user.notification_preferences

@app.put("/api/notification-preferences")
def update_notification_preferences(
    preferences: NotificationPreferences,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    current_user.notification_preferences = preferences.model_dump()
    db.commit()
    db.refresh(current_user)
    
    return {
        "message": "Notification preferences updated successfully",
        "preferences": current_user.notification_preferences
    }

@app.delete("/api/profile")
def delete_account(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    db.query(Prediction).filter(Prediction.user_id == current_user.id).delete()
    db.delete(current_user)
    db.commit()
    
    return {"message": "Account deleted successfully"}