from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import timedelta
from typing import List
import uvicorn

from database import engine, get_db, Base
from models import User, Admin, Prediction
from schemas import (
    UserCreate, UserLogin, UserResponse, Token,
    AdminCreate, AdminLogin, AdminResponse,
    UserUpdate, UserListResponse,
    PredictionListResponse, AdminStats
)
from auth import (
    authenticate_user, create_access_token, get_current_user,
    get_password_hash, verify_password, ACCESS_TOKEN_EXPIRE_MINUTES,
    get_current_admin, create_first_admin
)



app = FastAPI(title="NeuroPredict API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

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
        data={"sub": db_user.email}, expires_delta=access_token_expires
    )
    
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/api/profile", response_model=UserResponse)
def get_profile(current_user: User = Depends(get_current_user)):
    return current_user

@app.on_event("startup")
def startup_event():
    Base.metadata.create_all(bind=engine)
    create_first_admin()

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

# ===== ADMIN USER CRUD ROUTES =====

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
    
    # Delete user's predictions first
    db.query(Prediction).filter(Prediction.user_id == user_id).delete()
    db.delete(user)
    db.commit()
    return {"message": "User deleted successfully"}

# ===== ADMIN PREDICTION CRUD ROUTES =====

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

# ===== ADMIN STATS ROUTE =====

@app.get("/api/admin/stats", response_model=AdminStats)
def get_admin_stats(
    current_admin: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    # Debug: Print to terminal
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
            created_at=pred.created_at
        ))
    
    return AdminStats(
        total_users=total_users,
        total_predictions=total_predictions,
        total_admins=total_admins,
        recent_users=user_list,
        recent_predictions=pred_list
    )