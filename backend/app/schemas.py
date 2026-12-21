
from datetime import date, datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict


# =====================================
# EQUIPMENT SCHEMAS
# =====================================

class EquipmentCreate(BaseModel):
    company_id: int
    asset_name: str
    model: Optional[str] = None
    serial_number: str
    location: str
    purchase_date: Optional[date] = None
    status: str = "active"
    category_id: Optional[int] = None
    image_url: Optional[str] = None


class EquipmentUpdate(BaseModel):
    company_id: Optional[int] = None
    asset_name: Optional[str] = None
    model: Optional[str] = None
    serial_number: Optional[str] = None
    location: Optional[str] = None
    purchase_date: Optional[date] = None
    status: Optional[str] = None
    category_id: Optional[int] = None
    image_url: Optional[str] = None


class EquipmentResponse(BaseModel):
    asset_id: int
    company_id: int
    asset_name: str
    model: Optional[str] = None
    serial_number: str
    location: str
    purchase_date: Optional[date] = None
    status: Optional[str] = None
    qr_code: UUID
    created_at: Optional[datetime] = None
    category_id: Optional[int] = None
    image_url: Optional[str] = None
    last_maintenance: Optional[date] = None
    next_maintenance: Optional[date] = None

    model_config = ConfigDict(from_attributes=True)


# =====================================
# AUTHENTICATION SCHEMAS
# =====================================

class LoginRequest(BaseModel):
    company_id: int
    email: str
    password: str


class UserResponse(BaseModel):
    user_id: int
    company_id: int
    full_name: str
    email: str
    role: str

    model_config = ConfigDict(from_attributes=True)


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# =====================================
# REPAIR REQUEST SCHEMAS
# =====================================

class RepairRequestCreate(BaseModel):
    asset_id: int
    description: str
    priority: str = "Orta"
    assigned_to: Optional[int] = None


class RepairRequestUpdate(BaseModel):
    status: Optional[str] = None
    assigned_to: Optional[int] = None


class RepairRequestResponse(BaseModel):
    request_id: int
    company_id: int
    asset_id: int
    equipment_name: str
    created_by: int
    created_by_name: str
    assigned_to: Optional[int] = None
    assigned_to_name: Optional[str] = None
    description: str
    priority: str
    status: str
    created_at: Optional[datetime] = None
