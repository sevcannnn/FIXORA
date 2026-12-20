
from datetime import date, datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class EquipmentCreate(BaseModel):
    company_id: int
    asset_name: str
    model: Optional[str] = None
    serial_number: str
    location: str
    purchase_date: Optional[date] = None
    status: str = "active"
    category_id: Optional[int] = None


class EquipmentUpdate(BaseModel):
    company_id: Optional[int] = None
    asset_name: Optional[str] = None
    model: Optional[str] = None
    serial_number: Optional[str] = None
    location: Optional[str] = None
    purchase_date: Optional[date] = None
    status: Optional[str] = None
    category_id: Optional[int] = None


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

    model_config = ConfigDict(from_attributes=True)
