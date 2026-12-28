
from app.schemas.fuel import OptimizeRequest
from app.services.fuel_service import optimize_cruise_speed


def run_optimisation_analysis(payload: OptimizeRequest) -> dict:
    """
    Optimisation Agent

    Uses the existing SciPy optimisation engine to find
    the cruise speed with the lowest estimated cruise fuel
    consumption within the supplied speed range.
    """

    result = optimize_cruise_speed(payload)

    return {
        "agent": "Optimisation Agent",
        "status": "completed",
        "analysis": result.model_dump(),
    }
