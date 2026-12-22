from datetime import date, datetime, timezone, timedelta
import calendar

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.app.database import get_db
from backend.app.models import Inspection, Equipment, User, Notification
from backend.app.routes.auth import get_current_user


router = APIRouter(prefix="/inspections", tags=["Planned Inspections"])

FREQUENCIES = ["Həftəlik", "Aylıq", "Rüblük", "6 aylıq", "İllik", "Birdəfəlik"]
STATUSES = ["Gözləyir", "İcradadır", "Tamamlandı", "Ləğv edildi"]


def admin_only(user: User):
    if user.role != "admin":
        raise HTTPException(status_code=403, detail="Bu əməliyyat yalnız Admin üçündür")


def serialize(item: Inspection, db: Session):
    asset = db.get(Equipment, item.asset_id)
    tech = db.get(User, item.technician_id) if item.technician_id else None
    return {
       "inspection_id": str(item.inspection_id),
        "company_id": item.company_id,
        "asset_id": item.asset_id,
        "equipment_name": asset.asset_name if asset else "Naməlum avadanlıq",
        "technician_id": item.technician_id,
        "technician_name": tech.full_name if tech else None,
        "title": item.title,
        "frequency": item.frequency,
        "inspection_date": item.inspection_date,
        "status": item.status,
        "notes": item.notes,
        "completed_at": item.completed_at,
        "created_at": item.created_at,
    }


@router.get("/")
def list_inspections(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    query = db.query(Inspection).filter(Inspection.company_id == user.company_id)
    if user.role == "technician":
        query = query.filter(Inspection.technician_id == user.user_id)
    elif user.role != "admin":
        raise HTTPException(status_code=403, detail="Giriş icazəniz yoxdur")
    assets = db.query(Equipment).filter(Equipment.company_id == user.company_id).all()
    users = db.query(User).filter(User.company_id == user.company_id).all()
    return [serialize(item, db) for item in query.order_by(Inspection.inspection_date.asc()).all()]


@router.post("/", status_code=201)
def create_inspection(payload: dict, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    admin_only(user)
    try:
        asset_id = int(payload.get("asset_id"))
        inspection_date = date.fromisoformat(str(payload.get("inspection_date", "")))
        title = str(payload.get("title", "")).strip()
        frequency = payload.get("frequency", "Aylıq")
        technician_id = payload.get("technician_id")

        if not title:
            raise HTTPException(status_code=400, detail="Baxış adı mütləqdir")
        if frequency not in FREQUENCIES:
            raise HTTPException(status_code=400, detail="Baxış dövrü düzgün deyil")

        asset = db.query(Equipment).filter(
            Equipment.asset_id == asset_id,
            Equipment.company_id == user.company_id,
        ).first()
        if not asset:
            raise HTTPException(status_code=404, detail="Avadanlıq tapılmadı")

        if technician_id not in (None, ""):
            tech = db.query(User).filter(
                User.user_id == int(technician_id),
                User.company_id == user.company_id,
                User.role == "technician",
            ).first()
            if not tech:
                raise HTTPException(status_code=400, detail="Texnik tapılmadı")
            technician_id = tech.user_id
        else:
            technician_id = None

        # Təkrarlanan baxışlar növbəti 12 ay üçün tarixlərə çevrilir.
        if frequency == "Həftəlik":
            dates = [inspection_date + timedelta(days=7 * i) for i in range(52)]
        elif frequency in ["Aylıq", "Rüblük", "6 aylıq", "İllik"]:
            month_step = {"Aylıq": 1, "Rüblük": 3, "6 aylıq": 6, "İllik": 12}[frequency]
            dates = []
            for i in range(12 // month_step):
                month_index = inspection_date.month - 1 + i * month_step
                year = inspection_date.year + month_index // 12
                month = month_index % 12 + 1
                day = min(inspection_date.day, calendar.monthrange(year, month)[1])
                dates.append(date(year, month, day))
        else:
            dates = [inspection_date]

        created = []
        for planned_date in dates:
            item = Inspection(
                company_id=user.company_id,
                asset_id=asset_id,
                technician_id=technician_id,
                created_by=user.user_id,
                title=title,
                frequency=frequency,
                inspection_date=planned_date,
                status="Gözləyir",
                notes=payload.get("notes"),
            )
            db.add(item)
            created.append(item)

        db.flush()
        if technician_id:
            db.add(Notification(
                user_id=technician_id,
                title="Yeni planlı baxış",
                message=f"{asset.asset_name} üçün yeni texniki baxış planlandı: {title}.",
            ))
        db.commit()
        return {"created_count": len(created), "message": "Təkrarlanan baxış planı yaradıldı"}

    except ValueError:
        db.rollback()
        raise HTTPException(status_code=400, detail="Avadanlıq ID-si və tarix düzgün deyil")
    except Exception:
        db.rollback()
        raise


@router.patch("/{inspection_id}")
def update_inspection(inspection_id: int, payload: dict, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    item = db.query(Inspection).filter(
        Inspection.inspection_id == inspection_id,
        Inspection.company_id == user.company_id,
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="Planlı baxış tapılmadı")

    if user.role == "technician":
        if item.technician_id != user.user_id or payload.get("status") != "Tamamlandı":
            raise HTTPException(status_code=403, detail="Texnik yalnız öz baxışını tamamlandı kimi işarələyə bilər")
        item.status = "Tamamlandı"
        item.completed_at = datetime.now(timezone.utc)

    elif user.role == "admin":
        if "status" in payload:
            if payload["status"] not in STATUSES:
                raise HTTPException(status_code=400, detail="Status düzgün deyil")
            item.status = payload["status"]
            item.completed_at = datetime.now(timezone.utc) if item.status == "Tamamlandı" else None

        if "technician_id" in payload:
            tech_id = payload["technician_id"]
            if tech_id in (None, ""):
                item.technician_id = None
            else:
                tech = db.query(User).filter(
                    User.user_id == int(tech_id),
                    User.company_id == user.company_id,
                    User.role == "technician",
                ).first()
                if not tech:
                    raise HTTPException(status_code=400, detail="Texnik tapılmadı")
                item.technician_id = tech.user_id

        if "inspection_date" in payload:
            item.inspection_date = date.fromisoformat(payload["inspection_date"])
        if "title" in payload:
            item.title = str(payload["title"]).strip()
        if "frequency" in payload:
            if payload["frequency"] not in FREQUENCIES:
                raise HTTPException(status_code=400, detail="Baxış dövrü düzgün deyil")
            item.frequency = payload["frequency"]
        if "notes" in payload:
            item.notes = payload["notes"]
    else:
        raise HTTPException(status_code=403, detail="Giriş icazəniz yoxdur")

    db.commit()
    db.refresh(item)
    return serialize(item, db)


@router.delete("/{inspection_id}", status_code=204)
def delete_inspection(inspection_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    admin_only(user)
    item = db.query(Inspection).filter(
        Inspection.inspection_id == inspection_id,
        Inspection.company_id == user.company_id,
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="Planlı baxış tapılmadı")
    db.delete(item)
    db.commit()
    return None
