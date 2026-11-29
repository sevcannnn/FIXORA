from fastapi import FastAPI
from backend.app.routes.equipment import router as equipment_router

app = FastAPI(
    title="Fixora",
    description="Smart Equipment Maintenance Management System",
    version="1.0.0"
)


@app.get("/")
def home():
    return {
        "message": "Welcome to Fixora!",
        "status": "System is running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }


app.include_router(equipment_router)