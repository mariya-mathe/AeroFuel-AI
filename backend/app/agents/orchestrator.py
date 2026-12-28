
from app.agents.fuel_agent import run_fuel_analysis
from app.agents.optimisation_agent import run_optimisation_analysis
from app.agents.emissions_agent import run_emissions_analysis
from app.agents.validation_agent import run_validation

from app.schemas.fuel import FuelEstimateRequest, OptimizeRequest


def run_aerofuel_workflow(
    fuel_request: FuelEstimateRequest,
    optimisation_request: OptimizeRequest,
) -> dict:
    """
    AeroFuel AI Operations Manager.

    Coordinates the specialist agents and consolidates
    their outputs into one analysis report.
    """

    # Step 1: Fuel Analysis Agent
    fuel_result = run_fuel_analysis(fuel_request)

    # Step 2: Optimisation Agent
    optimisation_result = run_optimisation_analysis(
        optimisation_request
    )

    # Step 3: Emissions Agent
    emissions_result = run_emissions_analysis(fuel_result)

    # Step 4: Validation Agent
    validation_result = run_validation(
        fuel_result,
        optimisation_result,
        emissions_result,
        optimisation_request.model_dump(),
    )

    # Step 5: Consolidate results
    return {
        "platform": "AeroFuel AI",
        "orchestrator": "AI Operations Manager",
        "workflow_status": "completed",
        "agents_executed": [
            fuel_result["agent"],
            optimisation_result["agent"],
            emissions_result["agent"],
            validation_result["agent"],
        ],
        "fuel_analysis": fuel_result,
        "optimisation_analysis": optimisation_result,
        "emissions_analysis": emissions_result,
        "validation_report": validation_result,
        "final_status": validation_result["overall_status"],
        "disclaimer": (
            "Research and decision-support prototype only. "
            "Not approved for operational flight dispatch."
        ),
    }
