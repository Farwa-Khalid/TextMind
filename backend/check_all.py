from database import SessionLocal
from models import User, Admin, Prediction

db = SessionLocal()

print("\n===== USERS =====")
for user in db.query(User).all():
    print(user.id, user.name, user.email)

print("\n===== ADMINS =====")
for admin in db.query(Admin).all():
    print(admin.id, admin.name, admin.email)

print("\n===== PREDICTIONS =====")
for p in db.query(Prediction).all():
    print(p.id, p.user_id, p.level)

db.close()