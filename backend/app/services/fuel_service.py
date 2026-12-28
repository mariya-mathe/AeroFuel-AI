from app.core.config import settings
from app.engines.openap_engine import cruise_fuel_estimate
from app.engines.jetfuel_engine import yanto_fuel_estimate
from app.engines.optimisation_engine import optimize_speed
from app.schemas.fuel import (
    EngineResult, FuelEstimateRequest, FuelEstimateResponse,
    OptimizeRequest, OptimizeResponse,
)


def estimate_fuel(payload: FuelEstimateRequest) -> FuelEstimateResponse:
    openap_result = cruise_fuel_estimate(
        payload.aircraft, payload.distance_km, payload.mass_kg,
        payload.tas_kt, payload.altitude_ft,
    )
    try:
        jet_result = yanto_fuel_estimate(
            payload.aircraft, payload.distance_km, payload.payload_tonnes
        )
        jetfuelburn = EngineResult(
            model="JetFuelBurn / Yanto et al.",
            fuel_kg=jet_result["fuel_kg"] or 0.0,
            status=jet_result["status"],
            notes=jet_result["notes"],
        )
        if jet_result["fuel_kg"] is None:
            jetfuelburn = None
    except Exception as exc:
        jetfuelburn = None
        jet_note = str(exc)
    else:
        jet_note = jet_result["notes"]

    duration_minutes = openap_result["duration_seconds"] / 60.0
    fuel_cost = openap_result["fuel_kg"] * payload.fuel_price_per_kg
    co2 = openap_result["fuel_kg"] * settings.co2_kg_per_kg_fuel

    return FuelEstimateResponse(
        aircraft=payload.aircraft,
        distance_km=payload.distance_km,
        cruise_duration_minutes=duration_minutes,
        openap_fuel_flow_kg_s=openap_result["fuel_flow_kg_s"],
        openap=EngineResult(
            model="OpenAP steady-cruise integration",
            fuel_kg=openap_result["fuel_kg"],
            status="calculated",
            notes="Constant-mass, steady-cruise integration; excludes climb, descent, reserves, taxi and weather.",
        ),
        jetfuelburn=jetfuelburn,
        fuel_price_per_kg=payload.fuel_price_per_kg,
        estimated_fuel_cost=fuel_cost,
        estimated_co2_kg=co2,
        methodology_warning=(
            "Research prototype only. OpenAP and JetFuelBurn use different methodologies; "
            "do not average their outputs. CO2 uses a configurable combustion factor, "
            "not lifecycle emissions. " + (f"JetFuelBurn note: {jet_note}" if jetfuelburn is None else "")
        ),
    )


def optimize_cruise_speed(payload: OptimizeRequest) -> OptimizeResponse:
    result = optimize_speed(
        payload.aircraft, payload.distance_km, payload.mass_kg,
        payload.altitude_ft, payload.min_tas_kt, payload.max_tas_kt,
    )
    return OptimizeResponse(
        aircraft=payload.aircraft,
        **result,
        method="SciPy bounded scalar search over cruise TAS",
        limitation=(
            "Fixed altitude and mass; steady-cruise fuel only. No aircraft operating-envelope, "
            "schedule, weather, reserve or trajectory constraints are encoded. "
            "This is a technical demonstration, not an operational recommendation."
        ),
    )
