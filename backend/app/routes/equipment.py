
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Equipment
from app.schemas import EquipmentCreate, EquipmentResponse

router = APIRouter(
    prefix="/equipment",
    tags=["Equipment"]
)


@router.get("/", response_model=list[EquipmentResponse])
def get_equipment(db: Session = Depends(get_db)):
    return db.query(Equipment).all()


@router.post("/", response_model=EquipmentResponse)
def add_equipment(
    equipment: EquipmentCreate,
    db: Session = Depends(get_db)
):
    new_equipment = Equipment(**equipment.model_dump())

    db.add(new_equipment)
    db.commit()
    db.refresh(new_equipment)

    return new_equipment
