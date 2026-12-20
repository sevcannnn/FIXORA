from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.app.database import Base, engine
from backend.app.routes import equipment, auth

app = FastAPI(
    title="Fixora",
    description="Smart Equipment Maintenance Management System",
    version="1.0.0"
)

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

Base.metadata.create_all(bind=engine)

app.include_router(equipment.router)
app.include_router(auth.router)


@app.get("/")
def home():
    return {
        "message": "Welcome to Fixora!",
        "status": "System is running"
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}
