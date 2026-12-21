
from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from uuid import UUID

from backend.app.database import get_db
from backend.app.models import Equipment, Inspection
from backend.app.schemas import EquipmentCreate, EquipmentResponse, EquipmentUpdate
from backend.app.routes.auth import get_current_user


router = APIRouter(
    prefix="/equipment",
    tags=["Equipment"]
)


def check_admin(current_user):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Bu əməliyyat yalnız administrator üçün mümkündür."
        )


def equipment_response(item, db):
    latest = db.query(Inspection).filter(
        Inspection.asset_id == item.asset_id,
        Inspection.company_id == item.company_id,
        Inspection.status == "Tamamlandı",
    ).order_by(Inspection.completed_at.desc()).first()
    upcoming = db.query(Inspection).filter(
        Inspection.asset_id == item.asset_id,
        Inspection.company_id == item.company_id,
        Inspection.status != "Tamamlandı",
        Inspection.status != "Ləğv edildi",
    ).order_by(Inspection.inspection_date.asc()).first()
    return {
        "asset_id": item.asset_id,
        "company_id": item.company_id,
        "asset_name": item.asset_name,
        "model": item.model,
        "serial_number": item.serial_number,
        "location": item.location,
        "purchase_date": item.purchase_date,
        "status": item.status,
        "qr_code": item.qr_code,
        "created_at": item.created_at,
        "category_id": item.category_id,
        "image_url": item.image_url,
        "last_maintenance": latest.inspection_date if latest else None,
        "next_maintenance": upcoming.inspection_date if upcoming else None,
    }


# QR kodla avadanlıq məlumatlarını açmaq.
# Bu endpoint login tələb etmir.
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
                detail="Bu QR kodla avadanlıq tapılmadı."
            )

        return equipment_response(item, db)

    except SQLAlchemyError:
        raise HTTPException(
            status_code=500,
            detail="Database xətası baş verdi."
        )


# İstifadəçinin öz şirkətinə aid avadanlıqları göstərir.
@router.get("/", response_model=list[EquipmentResponse])
def get_equipment(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    try:
        items = db.query(Equipment).filter(
            Equipment.company_id == current_user.company_id
        ).order_by(Equipment.asset_id.desc()).all()
        return [equipment_response(item, db) for item in items]

    except SQLAlchemyError:
        raise HTTPException(
            status_code=500,
            detail="Avadanlıqları əldə etmək mümkün olmadı."
        )


# Yeni avadanlıq əlavə etmək yalnız admin üçün mümkündür.
@router.post("/", response_model=EquipmentResponse, status_code=201)
def add_equipment(
    equipment: EquipmentCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    check_admin(current_user)

    try:
        data = equipment.model_dump()

        # Şirkət ID-si istifadəçinin tokenindən götürülür.
        # İstifadəçi başqa şirkətə avadanlıq əlavə edə bilməz.
        data["company_id"] = current_user.company_id

        new_equipment = Equipment(**data)

        db.add(new_equipment)
        db.commit()
        db.refresh(new_equipment)

        return equipment_response(new_equipment, db)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Məlumatlar database qaydalarını pozur. Category ID-ni yoxlayın."
        )

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Avadanlıq əlavə edilərkən database xətası baş verdi."
        )


# Avadanlığı redaktə etmək yalnız admin üçün mümkündür.
@router.put("/{asset_id}", response_model=EquipmentResponse)
def update_equipment(
    asset_id: int,
    payload: EquipmentUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    check_admin(current_user)

    try:
        item = db.query(Equipment).filter(
            Equipment.asset_id == asset_id,
            Equipment.company_id == current_user.company_id
        ).first()

        if not item:
            raise HTTPException(
                status_code=404,
                detail="Avadanlıq tapılmadı."
            )

        updates = payload.model_dump(
            exclude_unset=True,
            exclude={"company_id"}
        )

        for field, value in updates.items():
            setattr(item, field, value)

        db.commit()
        db.refresh(item)

        return equipment_response(item, db)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Yenilənən məlumatlar database qaydalarını pozur."
        )

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Avadanlıq yenilənərkən database xətası baş verdi."
        )


# Avadanlığı silmək yalnız admin üçün mümkündür.
@router.delete("/{asset_id}", status_code=204)
def delete_equipment(
    asset_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    check_admin(current_user)

    try:
        item = db.query(Equipment).filter(
            Equipment.asset_id == asset_id,
            Equipment.company_id == current_user.company_id
        ).first()

        if not item:
            raise HTTPException(
                status_code=404,
                detail="Avadanlıq tapılmadı."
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
            detail="Avadanlıq silinərkən database xətası baş verdi."
        )
