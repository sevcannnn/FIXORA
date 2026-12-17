
from pydantic import BaseModel, ConfigDict


class EquipmentCreate(BaseModel):
    name: str
    description: str | None = None


class EquipmentResponse(BaseModel):
    id: int
    name: str
    description: str | None = None

    model_config = ConfigDict(from_attributes=True)
