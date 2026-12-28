
from app.schemas.fuel import FuelEstimateRequest
from app.services.fuel_service import estimate_fuel


def run_fuel_analysis(payload: FuelEstimateRequest) -> dict:
    """
    Fuel Analysis Agent

    Uses the existing fuel estimation service to calculate
    fuel consumption, fuel cost and CO2 emissions.

    This agent does not independently invent or estimate
    numerical results using an LLM.
    """

    result = estimate_fuel(payload)

    return {
        "agent": "Fuel Analysis Agent",
        "status": "completed",
        "analysis": result.model_dump(),
    }
