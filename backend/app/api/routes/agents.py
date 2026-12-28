
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.schemas.fuel import FuelEstimateRequest, OptimizeRequest
from app.agents.orchestrator import run_aerofuel_workflow


router = APIRouter(prefix="/agents", tags=["AI Agents"])


class AgentWorkflowRequest(BaseModel):
    fuel_request: FuelEstimateRequest
    optimisation_request: OptimizeRequest


@router.post("/analyze")
def analyze_with_agents(payload: AgentWorkflowRequest):
    try:
        return run_aerofuel_workflow(
            payload.fuel_request,
            payload.optimisation_request,
        )
    except (ValueError, RuntimeError, ImportError) as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
