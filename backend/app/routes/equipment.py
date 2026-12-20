from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from uuid import UUID

from backend.app.database import get_db
from backend.app.models import Equipment
from backend.app.schemas import EquipmentCreate, EquipmentResponse, EquipmentUpdate


router = APIRouter(
    prefix="/equipment",
    tags=["Equipment"]
)


@router.get("/qr/{qr_code}", response_model=EquipmentResponse)
def get_equipment_by_qr(
    qr_code: UUID,
    db: Session = Depends(get_db)
):
    try:
        item = db.query(Equipment).filter(
            Equipment.qr_code == qr_code
        ).first()

        if not item:
            raise HTTPException(
                status_code=404,
                detail="Bu QR kodla avadanlıq tapılmadı"
            )

        return item

    except SQLAlchemyError:
        raise HTTPException(
            status_code=500,
            detail="Database xətası baş verdi"
        )


@router.get("/", response_model=list[EquipmentResponse])
def get_equipment(db: Session = Depends(get_db)):
    try:
        return db.query(Equipment).all()

    except SQLAlchemyError:
        raise HTTPException(
            status_code=500,
            detail="Avadanlıqları əldə etmək mümkün olmadı"
        )


@router.post("/", response_model=EquipmentResponse, status_code=201)
def add_equipment(
    equipment: EquipmentCreate,
    db: Session = Depends(get_db)
):
    try:
        new_equipment = Equipment(**equipment.model_dump())

        db.add(new_equipment)
        db.commit()
        db.refresh(new_equipment)

        return new_equipment

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Məlumatlar database qaydalarını pozur. Company və Category ID-lərini yoxlayın."
        )

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Avadanlıq əlavə edilərkən database xətası baş verdi"
        )


@router.put("/{asset_id}", response_model=EquipmentResponse)
def update_equipment(
    asset_id: int,
    payload: EquipmentUpdate,
    db: Session = Depends(get_db)
):
    try:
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

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Yenilənən məlumatlar database qaydalarını pozur"
        )

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Avadanlıq yenilənərkən database xətası baş verdi"
        )


@router.delete("/{asset_id}", status_code=204)
def delete_equipment(
    asset_id: int,
    db: Session = Depends(get_db)
):
    try:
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

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Bu avadanlıq başqa qeydlərdə istifadə olunur. Əvvəl əlaqəli qeydləri yoxlayın."
        )

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Avadanlıq silinərkən database xətası baş verdi"
        )
