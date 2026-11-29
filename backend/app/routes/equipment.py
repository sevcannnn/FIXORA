from fastapi import APIRouter

router = APIRouter(
    prefix="/equipment",
    tags=["Equipment"]
)

# Müvəqqəti yaddaş
equipment_list = []


@router.post("/")
def add_equipment(equipment: dict):
    equipment["id"] = len(equipment_list) + 1
    equipment_list.append(equipment)

    return {
        "message": "Equipment added successfully",
        "equipment": equipment
    }


@router.get("/")
def get_equipment():
    return equipment_list
