
from sqlalchemy import (
    BigInteger,
    Column,
    Date,
    DateTime,
    ForeignKey,
    String,
    text,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func

from app.database import Base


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

    status = Column(
        String(30),
        server_default=text("'active'")
    )

    qr_code = Column(
        UUID(as_uuid=True),
        server_default=text("gen_random_uuid()"),
    )

    created_at = Column(
        DateTime,
        server_default=func.now()
    )

    category_id = Column(
        BigInteger,
        ForeignKey("categories.category_id")
    )


class User(Base):
    __tablename__ = "users"

    user_id = Column(
        BigInteger,
        primary_key=True,
        index=True
    )

    company_id = Column(
        BigInteger,
        ForeignKey("companies.company_id"),
        nullable=False,
    )

    full_name = Column(String(150), nullable=False)

    username = Column(
        String(50),
        unique=True,
        nullable=False,
        index=True
    )

    email = Column(
        String(150),
        unique=True,
        nullable=False,
        index=True
    )

    password_hash = Column(String, nullable=False)

    role = Column(
        String(30),
        nullable=False,
        default="user"
    )

    created_at = Column(
        DateTime,
        server_default=func.now()
    )
