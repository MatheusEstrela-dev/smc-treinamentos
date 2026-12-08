# services/python-api/app/main.py
from fastapi import FastAPI
from app.routers.csv_router import router as csv_router

app = FastAPI(title="SMC Python Engine", version="1.0.0")

app.include_router(csv_router)


@app.get("/health")
def health():
    return {"status": "ok"}
