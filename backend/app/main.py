
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.app.database import Base, engine
from backend.app.routes import equipment, auth, requests, inspections, staff, notifications
from backend.app import models
from backend.app.logging_config import logger


app = FastAPI(
    title="Fixora",
    description="Smart Equipment Maintenance Management System",
    version="1.0.0"
)

logger.info("Fixora backend started successfully")


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://100.106.202.118:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Verilənlər bazasında mövcud olmayan cədvəlləri yaradır.
Base.metadata.create_all(bind=engine)


# API bölmələri
app.include_router(equipment.router)
app.include_router(auth.router)
app.include_router(requests.router)
app.include_router(inspections.router)
app.include_router(staff.router)
app.include_router(notifications.router)


@app.get("/")
def home():
    logger.info("Home endpoint accessed")
    return {
        "message": "Welcome to Fixora!",
        "status": "System is running"
    }


@app.get("/health")
def health_check():
    logger.info("Health check endpoint accessed")
    return {"status": "healthy"}
