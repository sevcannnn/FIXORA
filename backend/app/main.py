from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app.routes import equipment
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Fixora API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        # Başqa cihazdan / Tailscale-dən girilirsə, həmin IP-ni də bura əlavə edin
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(equipment.router)