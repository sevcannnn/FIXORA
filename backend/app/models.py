from sqlalchemy import (
    BigInteger,
    Column,
    Date,
    DateTime,
    ForeignKey,
    String,
    Text,
    UniqueConstraint,
    text,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func

from backend.app.database import Base


class Company(Base):
    __tablename__ = "companies"

    company_id = Column(BigInteger, primary_key=True, index=True)
    company_name = Column(String(150))
    email = Column(String(150))
    phone = Column(String(30))
    address = Column(Text)
    created_at = Column(DateTime, server_default=func.now())


class Category(Base):
    __tablename__ = "categories"

    category_id = Column(BigInteger, primary_key=True, index=True)
    company_id = Column(
        BigInteger,
        ForeignKey("companies.company_id")
    )
    category_name = Column(String(100))
    description = Column(Text)
    created_at = Column(DateTime, server_default=func.now())


class Equipment(Base):
    __tablename__ = "assets"

    asset_id = Column(BigInteger, primary_key=True, index=True)
    company_id = Column(
        BigInteger,
        ForeignKey("companies.company_id"),
        nullable=False,
    )
    asset_name = Column(String(150), nullable=False)
    model = Column(String(100))
    serial_number = Column(String(100), nullable=False)
    location = Column(String(150), nullable=False)
    purchase_date = Column(Date)
    status = Column(String(30), server_default=text("'active'"))
    qr_code = Column(
        UUID(as_uuid=True),
        server_default=text("gen_random_uuid()"),
    )
    created_at = Column(DateTime, server_default=func.now())
    category_id = Column(
        BigInteger,
        ForeignKey("categories.category_id")
    )


class User(Base):
    __tablename__ = "users"

    __table_args__ = (
        UniqueConstraint("company_id", "email"),
    )

    user_id = Column(BigInteger, primary_key=True, index=True)
    company_id = Column(
        BigInteger,
        ForeignKey("companies.company_id"),
        nullable=False,
    )
    full_name = Column(String(150), nullable=False)
    email = Column(String(150), nullable=False, index=True)
    password_hash = Column(Text, nullable=False)
    role = Column(
        String(30),
        nullable=False,
        default="employee",
        server_default=text("'employee'"),
    )
    created_at = Column(DateTime, server_default=func.now())
