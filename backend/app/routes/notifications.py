from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.app.database import get_db
from backend.app.models import Notification, User
from backend.app.routes.auth import get_current_user

router = APIRouter(prefix="/notifications", tags=["Notifications"])


@router.get("/")
def list_notifications(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    items = (
        db.query(Notification)
        .join(User, Notification.user_id == User.user_id)
        .filter(
            User.company_id == user.company_id,
            Notification.user_id == user.user_id
        )
        .order_by(Notification.created_at.desc())
        .limit(50)
        .all()
    )

    return [
        {
            "notification_id": x.notification_id,
            "title": x.title,
            "message": x.message,
            "is_read": bool(x.is_read),
            "created_at": x.created_at
        }
        for x in items
    ]


@router.patch("/{notification_id}/read")
def mark_read(
    notification_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    item = (
        db.query(Notification)
        .join(User, Notification.user_id == User.user_id)
        .filter(
            Notification.notification_id == notification_id,
            Notification.user_id == user.user_id,
            User.company_id == user.company_id
        )
        .first()
    )

    if not item:
        raise HTTPException(
            status_code=404,
            detail="Bildiriş tapılmadı"
        )

    item.is_read = True
    db.commit()

    return {"message": "Bildiriş oxunmuş kimi işarələndi"}