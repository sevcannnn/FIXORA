from fastapi import APIRouter, Depends, HTTPException
from passlib.context import CryptContext
from sqlalchemy.orm import Session
from backend.app.database import get_db
from backend.app.models import User, Team, TeamMember
from backend.app.routes.auth import get_current_user

router = APIRouter(prefix="/staff", tags=["Staff and Teams"])
pwd = CryptContext(schemes=["bcrypt"], deprecated="auto")


def admin_only(user):
    if user.role != "admin":
        raise HTTPException(status_code=403, detail="Bu əməliyyat yalnız Admin üçündür")


@router.get("/")
def list_staff(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    q = db.query(User).filter(User.company_id == user.company_id, User.role == "technician")
    if user.role == "technician":
        q = q.filter(User.user_id == user.user_id)
    elif user.role != "admin":
        raise HTTPException(status_code=403, detail="Giriş icazəniz yoxdur")
    people = q.order_by(User.full_name.asc()).all()
    return [{"user_id": p.user_id, "full_name": p.full_name, "email": p.email, "role": p.role, "created_at": p.created_at} for p in people]


@router.post("/", status_code=201)
def create_technician(payload: dict, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    admin_only(user)
    full_name = str(payload.get("full_name", "")).strip()
    email = str(payload.get("email", "")).strip().lower()
    password = str(payload.get("password", ""))
    if not full_name or not email or len(password) < 8:
        raise HTTPException(status_code=400, detail="Ad, email və ən azı 8 simvolluq şifrə tələb olunur")
    if db.query(User).filter(User.company_id == user.company_id, User.email == email).first():
        raise HTTPException(status_code=409, detail="Bu email artıq istifadə olunur")
    person = User(company_id=user.company_id, full_name=full_name, email=email, password_hash=pwd.hash(password), role="technician")
    db.add(person); db.commit(); db.refresh(person)
    return {"user_id": person.user_id, "full_name": person.full_name, "email": person.email, "role": person.role, "created_at": person.created_at}


@router.get("/teams")
def list_teams(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    if user.role != "admin":
        raise HTTPException(status_code=403, detail="Komandaları yalnız Admin görə bilər")
    teams = db.query(Team).filter(Team.company_id == user.company_id).order_by(Team.team_name.asc()).all()
    result = []
    for team in teams:
        members = db.query(TeamMember).filter(TeamMember.team_id == team.team_id).all()
        people = []
        for member in members:
            person = db.query(User).filter(User.user_id == member.user_id, User.company_id == user.company_id).first()
            if person:
                people.append({"user_id": person.user_id, "full_name": person.full_name, "email": person.email})
        result.append({"team_id": team.team_id, "team_name": team.team_name, "description": team.description, "members": people})
    return result


@router.post("/teams", status_code=201)
def create_team(payload: dict, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    admin_only(user)
    name = str(payload.get("team_name", "")).strip()
    if not name:
        raise HTTPException(status_code=400, detail="Komanda adı mütləqdir")
    team = Team(company_id=user.company_id, team_name=name, description=payload.get("description"))
    db.add(team); db.commit(); db.refresh(team)
    return {"team_id": team.team_id, "team_name": team.team_name, "description": team.description, "members": []}


@router.post("/teams/{team_id}/members", status_code=201)
def add_team_member(team_id: int, payload: dict, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    admin_only(user)
    team = db.query(Team).filter(Team.team_id == team_id, Team.company_id == user.company_id).first()
    person = db.query(User).filter(User.user_id == payload.get("user_id"), User.company_id == user.company_id, User.role == "technician").first()
    if not team or not person:
        raise HTTPException(status_code=404, detail="Komanda və ya texnik tapılmadı")
    existing = db.query(TeamMember).filter(TeamMember.team_id == team_id, TeamMember.user_id == person.user_id).first()
    if existing:
        raise HTTPException(status_code=409, detail="Texnik artıq bu komandadadır")
    db.add(TeamMember(team_id=team_id, user_id=person.user_id)); db.commit()
    return {"message": "Texnik komandaya əlavə edildi"}
