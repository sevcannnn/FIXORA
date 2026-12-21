
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.app.database import get_db
from backend.app.models import RepairRequest, Equipment, User, Notification
from backend.app.routes.auth import get_current_user
from backend.app.schemas import (
    RepairRequestCreate,
    RepairRequestUpdate,
)


router = APIRouter(
    prefix="/requests",
    tags=["Repair Requests"],
)


VALID_PRIORITIES = ["Aşağı", "Orta", "Yüksək", "Kritik"]

VALID_STATUSES = [
    "Gözləyir",
    "Təmirdə",
    "Yoxlama gözləyir",
    "Tamamlandı",
]


# =====================================
# MÜRACİƏTLƏRİN SİYAHISI
# =====================================

@router.get("/")
def get_requests(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(RepairRequest).filter(
        RepairRequest.company_id == current_user.company_id
    )

    # Texnik yalnız özünə təyin edilmiş işləri görür
    if current_user.role == "technician":
        query = query.filter(
            RepairRequest.assigned_to == current_user.user_id
        )

    # Admin bütün müraciətləri görür
    elif current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Bu bölməyə giriş icazəniz yoxdur",
        )

    requests = query.order_by(
        RepairRequest.created_at.desc()
    ).all()

    result = []

    for request in requests:

        equipment = db.query(Equipment).filter(
            Equipment.asset_id == request.asset_id,
            Equipment.company_id == current_user.company_id,
        ).first()

        creator = db.query(User).filter(
            User.user_id == request.created_by,
            User.company_id == current_user.company_id,
        ).first()

        technician = None

        if request.assigned_to:
            technician = db.query(User).filter(
                User.user_id == request.assigned_to,
                User.company_id == current_user.company_id,
                User.role == "technician",
            ).first()

        result.append({
            "request_id": request.request_id,
            "company_id": request.company_id,
            "asset_id": request.asset_id,
            "equipment_name": (
                equipment.asset_name if equipment else "Naməlum"
            ),
            "created_by": request.created_by,
            "created_by_name": (
                creator.full_name if creator else "Naməlum"
            ),
            "assigned_to": request.assigned_to,
            "assigned_to_name": (
                technician.full_name if technician else None
            ),
            "description": request.description,
            "priority": request.priority,
            "status": request.status,
            "created_at": request.created_at,
        })

    return result


# =====================================
# TEXNİKLƏRİN SİYAHISI
# =====================================

@router.get("/technicians")
def get_technicians(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Texnik və işçi başqa texnikləri görə bilməz
    if current_user.role != "admin":
        return []

    technicians = db.query(User).filter(
        User.company_id == current_user.company_id,
        User.role == "technician",
    ).all()

    return [
        {
            "user_id": technician.user_id,
            "full_name": technician.full_name,
            "email": technician.email,
        }
        for technician in technicians
    ]


# =====================================
# YENİ TƏMİR MÜRACİƏTİ
# =====================================

@router.post("/", status_code=201)
def create_request(
    payload: RepairRequestCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Yeni müraciəti yalnız Admin yarada bilər.
    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Yeni müraciəti yalnız Admin yarada bilər",
        )

    if payload.priority not in VALID_PRIORITIES:
        raise HTTPException(
            status_code=400,
            detail="Yanlış prioritet seçilib",
        )

    equipment = db.query(Equipment).filter(
        Equipment.asset_id == payload.asset_id,
        Equipment.company_id == current_user.company_id,
    ).first()

    if not equipment:
        raise HTTPException(
            status_code=404,
            detail="Avadanlıq tapılmadı",
        )

    assigned_to = None

    if payload.assigned_to is not None:
        technician = db.query(User).filter(
            User.user_id == payload.assigned_to,
            User.company_id == current_user.company_id,
            User.role == "technician",
        ).first()

        if not technician:
            raise HTTPException(
                status_code=400,
                detail="Texnik tapılmadı",
            )

        assigned_to = payload.assigned_to

    new_request = RepairRequest(
        company_id=current_user.company_id,
        asset_id=payload.asset_id,
        created_by=current_user.user_id,
        assigned_to=assigned_to,
        description=payload.description,
        priority=payload.priority,
        status="Gözləyir",
    )

    db.add(new_request)
    db.commit()
    db.refresh(new_request)
    if assigned_to:
        db.add(Notification(company_id=current_user.company_id, user_id=assigned_to, title="Yeni təmir tapşırığı", message=f"{equipment.asset_name} üçün sizə yeni təmir müraciəti təyin edildi (#{new_request.request_id})."))
        db.commit()

    return {
        "message": "Təmir müraciəti yaradıldı",
        "request_id": new_request.request_id,
    }


# =====================================
# MÜRACİƏTİN YENİLƏNMƏSİ
# =====================================

@router.patch("/{request_id}")
def update_request(
    request_id: int,
    payload: RepairRequestUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    request = db.query(RepairRequest).filter(
        RepairRequest.request_id == request_id,
        RepairRequest.company_id == current_user.company_id,
    ).first()

    if not request:
        raise HTTPException(
            status_code=404,
            detail="Müraciət tapılmadı",
        )

    # =================================
    # TEXNİK
    # =================================

    if current_user.role == "technician":

        # Yalnız özünə təyin edilmiş işi dəyişə bilər
        if request.assigned_to != current_user.user_id:
            raise HTTPException(
                status_code=403,
                detail="Bu müraciət sizə təyin edilməyib",
            )

        # Texnik assigned_to sahəsini ümumiyyətlə göndərə bilməz
        if "assigned_to" in payload.model_fields_set:
            raise HTTPException(
                status_code=403,
                detail="Texnik başqa texnik təyin edə bilməz",
            )

        # Texnik yalnız işin bitdiyini bildirə bilər
        if payload.status != "Yoxlama gözləyir":
            raise HTTPException(
                status_code=403,
                detail="Texnik yalnız işin bitdiyini bildirə bilər",
            )

        if request.status != "Təmirdə":
            raise HTTPException(
                status_code=400,
                detail="Bu müraciət hazırda təmirdə deyil",
            )

        request.status = "Yoxlama gözləyir"
        admins = db.query(User).filter(User.company_id == current_user.company_id, User.role == "admin").all()
        asset = db.query(Equipment).filter(Equipment.asset_id == request.asset_id).first()
        for admin in admins:
            db.add(Notification(company_id=current_user.company_id, user_id=admin.user_id, title="Təmir yoxlama gözləyir", message=f"{asset.asset_name if asset else 'Avadanlıq'} üzrə #{request.request_id} təmir işi texnik tərəfindən tamamlanıb və təsdiq gözləyir."))

    # =================================
    # ADMİN
    # =================================

    elif current_user.role == "admin":

        if payload.status is not None:

            if payload.status not in VALID_STATUSES:
                raise HTTPException(
                    status_code=400,
                    detail="Yanlış status seçilib",
                )

            previous_status = request.status
            request.status = payload.status
            if request.assigned_to and previous_status != payload.status:
                db.add(Notification(
                    company_id=current_user.company_id,
                    user_id=request.assigned_to,
                    title="Təmir statusu yeniləndi",
                    message=f"#{request.request_id} təmir müraciətinin yeni statusu: {payload.status}.",
                ))

        if "assigned_to" in payload.model_fields_set:
            previous_assignee = request.assigned_to

            if payload.assigned_to is None:
                request.assigned_to = None

            else:
                technician = db.query(User).filter(
                    User.user_id == payload.assigned_to,
                    User.company_id == current_user.company_id,
                    User.role == "technician",
                ).first()

                if not technician:
                    raise HTTPException(
                        status_code=400,
                        detail="Texnik tapılmadı",
                    )

                request.assigned_to = payload.assigned_to
                if request.assigned_to != previous_assignee:
                    asset = db.query(Equipment).filter(Equipment.asset_id == request.asset_id).first()
                    db.add(Notification(company_id=current_user.company_id, user_id=request.assigned_to, title="Yeni təmir tapşırığı", message=f"{asset.asset_name if asset else 'Avadanlıq'} üçün sizə təmir müraciəti təyin edildi (#{request.request_id})."))

    else:
        raise HTTPException(
            status_code=403,
            detail="Bu əməliyyat üçün icazəniz yoxdur",
        )

    db.commit()
    db.refresh(request)

    return {
        "message": "Müraciət yeniləndi",
        "request_id": request.request_id,
        "status": request.status,
        "assigned_to": request.assigned_to,
    }
