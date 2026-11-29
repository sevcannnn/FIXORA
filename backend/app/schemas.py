from pydantic import BaseModel, ConfigDict


class EquipmentCreate(BaseModel):
    name: str
    serial_number: str
    location: str
    status: str = "Active"


class EquipmentResponse(EquipmentCreate):
    id: int

    model_config = ConfigDict(from_attributes=True)
