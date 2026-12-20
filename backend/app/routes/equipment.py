
from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Equipment
from app.schemas import EquipmentCreate, EquipmentResponse, EquipmentUpdate

router = APIRouter(
    prefix="/equipment",
    tags=["Equipment"]
)


@router.get("/", response_model=list[EquipmentResponse])
def get_equipment(db: Session = Depends(get_db)):
    return db.query(Equipment).all()


@router.post("/", response_model=EquipmentResponse, status_code=201)
def add_equipment(
    equipment: EquipmentCreate,
    db: Session = Depends(get_db)
):
    new_equipment = Equipment(**equipment.model_dump())

    db.add(new_equipment)
    db.commit()
    db.refresh(new_equipment)

    return new_equipment


@router.put("/{asset_id}", response_model=EquipmentResponse)
def update_equipment(
    asset_id: int,
    payload: EquipmentUpdate,
    db: Session = Depends(get_db)
):
    item = db.query(Equipment).filter(
        Equipment.asset_id == asset_id
    ).first()

    if not item:
        raise HTTPException(
            status_code=404,
            detail="Avadanlıq tapılmadı"
        )

    updates = payload.model_dump(exclude_unset=True)

    for field, value in updates.items():
        setattr(item, field, value)

    db.commit()
    db.refresh(item)

    return item


@router.delete("/{asset_id}", status_code=204)
def delete_equipment(
    asset_id: int,
    db: Session = Depends(get_db)
):
    item = db.query(Equipment).filter(
        Equipment.asset_id == asset_id
    ).first()

    if not item:
        raise HTTPException(
            status_code=404,
            detail="Avadanlıq tapılmadı"
        )

    db.delete(item)
    db.commit()

    return Response(status_code=204)
