from auth import get_password_hash
from database import SessionLocal
from models import Admin

db = SessionLocal()

# Check if admin already exists
existing = db.query(Admin).first()
if existing:
    print(f"Admin already exists: {existing.email}")
else:
    # Create new admin
    hashed = get_password_hash("admin123")
    admin = Admin(
        name="Admin",
        email="admin@neuropredict.com",
        password_hash=hashed
    )
    db.add(admin)
    db.commit()
    print("✅ Admin created successfully!")
    print("Email: admin@neuropredict.com")
    print("Password: admin123")

db.close()