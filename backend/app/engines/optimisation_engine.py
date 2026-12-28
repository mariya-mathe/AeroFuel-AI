from scipy.optimize import minimize_scalar

from app.engines.openap_engine import cruise_fuel_estimate


def optimize_speed(
    aircraft: str,
    distance_km: float,
    mass_kg: float,
    altitude_ft: float,
    min_tas_kt: float,
    max_tas_kt: float,
) -> dict:
    if min_tas_kt >= max_tas_kt:
        raise ValueError("min_tas_kt must be lower than max_tas_kt.")

    baseline_tas = (min_tas_kt + max_tas_kt) / 2
    baseline = cruise_fuel_estimate(aircraft, distance_km, mass_kg, baseline_tas, altitude_ft)

    result = minimize_scalar(
        lambda speed: cruise_fuel_estimate(
            aircraft, distance_km, mass_kg, float(speed), altitude_ft
        )["fuel_kg"],
        bounds=(min_tas_kt, max_tas_kt),
        method="bounded",
        options={"xatol": 0.1},
    )
    if not result.success:
        raise RuntimeError(f"Speed optimisation failed: {result.message}")

    selected_tas = float(result.x)
    selected = cruise_fuel_estimate(aircraft, distance_km, mass_kg, selected_tas, altitude_ft)
    saving = baseline["fuel_kg"] - selected["fuel_kg"]
    saving_pct = (saving / baseline["fuel_kg"] * 100) if baseline["fuel_kg"] else 0.0

    return {
        "selected_tas_kt": selected_tas,
        "estimated_cruise_fuel_kg": selected["fuel_kg"],
        "baseline_tas_kt": baseline_tas,
        "baseline_fuel_kg": baseline["fuel_kg"],
        "estimated_saving_kg": saving,
        "estimated_saving_percent": saving_pct,
    }
