from fastapi import APIRouter, HTTPException

from app.schemas.fuel import FuelEstimateRequest, FuelEstimateResponse, OptimizeRequest, OptimizeResponse
from app.services.fuel_service import estimate_fuel, optimize_cruise_speed

router = APIRouter(prefix="/fuel", tags=["fuel"])


@router.post("/estimate", response_model=FuelEstimateResponse)
def fuel_estimate(payload: FuelEstimateRequest):
    try:
        return estimate_fuel(payload)
    except (ValueError, RuntimeError, ImportError) as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@router.post("/optimize", response_model=OptimizeResponse)
def fuel_optimize(payload: OptimizeRequest):
    try:
        return optimize_cruise_speed(payload)
    except (ValueError, RuntimeError, ImportError) as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
