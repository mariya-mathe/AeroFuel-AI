from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.api.routes.fuel import router as fuel_router
from app.api.routes.agents import router as agents_router

app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    description="Research prototype for airline fuel scenario analysis. Not for operational flight dispatch.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(fuel_router, prefix=settings.api_v1_prefix)
app.include_router(agents_router, prefix=settings.api_v1_prefix)

@app.get("/health", tags=["health"])
def health():
    return {"status": "ok", "service": "aerofuel-api"}
