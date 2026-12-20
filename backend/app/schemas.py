
from datetime import date, datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict


# AUTHENTICATION

class LoginRequest(BaseModel):
    username: str
    password: str


class UserResponse(BaseModel):
    user_id: int
    company_id: int
    full_name: str
    username: str
    email: str
    role: str

    model_config = ConfigDict(from_attributes=True)


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# EQUIPMENT

class EquipmentCreate(BaseModel):
    company_id: int
    asset_name: str
    model: str | None = None
    serial_number: str
    location: str
    purchase_date: date | None = None
    status: str = "active"
    category_id: int | None = None


class EquipmentUpdate(BaseModel):
    asset_name: str | None = None
    model: str | None = None
    serial_number: str | None = None
    location: str | None = None
    purchase_date: date | None = None
    status: str | None = None
    category_id: int | None = None


class EquipmentResponse(BaseModel):
    asset_id: int
    company_id: int
    asset_name: str
    model: str | None = None
    serial_number: str
    location: str
    purchase_date: date | None = None
    status: str | None = None
    qr_code: UUID | None = None
    created_at: datetime | None = None
    category_id: int | None = None

    model_config = ConfigDict(from_attributes=True)
