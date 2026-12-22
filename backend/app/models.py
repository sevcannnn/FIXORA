
from sqlalchemy import (
    BigInteger,
    Column,
    Date,
    DateTime,
    ForeignKey,
    String,
    Text,
    Integer,
    Boolean,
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
        ForeignKey("companies.company_id"),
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
        ForeignKey("categories.category_id"),
    )
    image_url = Column(Text)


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


class RepairRequest(Base):
    __tablename__ = "repair_requests"

    request_id = Column(BigInteger, primary_key=True, index=True)

    company_id = Column(
        BigInteger,
        ForeignKey("companies.company_id"),
        nullable=False,
    )

    asset_id = Column(
        BigInteger,
        ForeignKey("assets.asset_id"),
        nullable=False,
    )

    created_by = Column(
        BigInteger,
        ForeignKey("users.user_id"),
        nullable=False,
    )

    assigned_to = Column(
        BigInteger,
        ForeignKey("users.user_id"),
        nullable=True,
    )

    description = Column(Text, nullable=False)

    priority = Column(
        String(20),
        nullable=False,
        default="Orta",
        server_default=text("'Orta'"),
    )

    status = Column(
        String(30),
        nullable=False,
        default="Gözləyir",
        server_default=text("'Gözləyir'"),
    )

    created_at = Column(DateTime, server_default=func.now())

    updated_at = Column(
        DateTime,
        server_default=func.now(),
        onupdate=func.now(),
    )


class Inspection(Base):
    __tablename__ = "inspections"

    inspection_id = Column(BigInteger, primary_key=True, index=True)
    company_id = Column(BigInteger, ForeignKey("companies.company_id"), nullable=False, index=True)
    asset_id = Column(BigInteger, ForeignKey("assets.asset_id"), nullable=False, index=True)
    technician_id = Column(BigInteger, ForeignKey("users.user_id"), nullable=True, index=True)
    created_by = Column(BigInteger, ForeignKey("users.user_id"), nullable=False)
    title = Column(String(180), nullable=False)
    frequency = Column(String(30), nullable=False, default="Aylıq")
    inspection_date = Column(Date, nullable=False)
    status = Column(String(30), nullable=False, default="Gözləyir", server_default=text("'Gözləyir'"))
    notes = Column(Text)
    completed_at = Column(DateTime)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())


class Team(Base):
    __tablename__ = "teams"

    team_id = Column(BigInteger, primary_key=True, index=True)
    company_id = Column(BigInteger, ForeignKey("companies.company_id"), nullable=False, index=True)
    team_name = Column(String(120), nullable=False)
    description = Column(Text)
    created_at = Column(DateTime, server_default=func.now())


class TeamMember(Base):
    __tablename__ = "team_members"
    __table_args__ = (UniqueConstraint("team_id", "user_id"),)

    team_member_id = Column(BigInteger, primary_key=True, index=True)
    team_id = Column(BigInteger, ForeignKey("teams.team_id", ondelete="CASCADE"), nullable=False)
    user_id = Column(BigInteger, ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False)
    created_at = Column(DateTime, server_default=func.now())

class Notification(Base):
    __tablename__ = "notifications"

    notification_id = Column(BigInteger, primary_key=True, index=True)
    user_id = Column(BigInteger, ForeignKey("users.user_id"), nullable=False, index=True)
    title = Column(String(180), nullable=False)
    message = Column(Text, nullable=False)
    is_read = Column(Boolean, nullable=False, default=False, server_default=text("false"))
    created_at = Column(DateTime, server_default=func.now())