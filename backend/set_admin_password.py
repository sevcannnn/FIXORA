from passlib.context import CryptContext
from app.database import SessionLocal
from app.models import User

pwd = CryptContext(schemes=["bcrypt"], deprecated="auto")
db = SessionLocal()

try:
    user = db.query(User).filter(User.role == "admin").first()
    if user:
        user.password_hash = pwd.hash("Fixora2026!")
        db.commit()
        print("Admin email:", user.email)
        print("Yeni sifre: Fixora2026!")
    else:
        print("Admin hesabi tapilmadi!")
finally:
    db.close()
