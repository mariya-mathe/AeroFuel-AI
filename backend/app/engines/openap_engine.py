from __future__ import annotations

import math
import openap


def cruise_fuel_estimate(
    aircraft: str,
    distance_km: float,
    mass_kg: float,
    tas_kt: float,
    altitude_ft: float,
) -> dict:
    """Integrate steady cruise fuel flow over a distance-derived cruise time.

    This is deliberately a simplified cruise-only scenario estimate. It is not
    a full mission fuel prediction or dispatch calculation.
    """
    if tas_kt <= 0 or distance_km <= 0 or mass_kg <= 0:
        raise ValueError("Distance, mass and true airspeed must be positive.")

    try:
        model = openap.FuelFlow(aircraft)
        flow_kg_s = float(model.enroute(mass=mass_kg, tas=tas_kt, alt=altitude_ft))
    except Exception as exc:
        raise ValueError(f"OpenAP could not calculate fuel flow for {aircraft}: {exc}") from exc

    if not math.isfinite(flow_kg_s) or flow_kg_s <= 0:
        raise ValueError("OpenAP returned a non-positive or invalid fuel-flow value.")

    speed_kmh = tas_kt * 1.852
    duration_seconds = (distance_km / speed_kmh) * 3600.0
    fuel_kg = flow_kg_s * duration_seconds

    return {
        "fuel_flow_kg_s": flow_kg_s,
        "duration_seconds": duration_seconds,
        "fuel_kg": fuel_kg,
    }


def aircraft_properties(aircraft: str) -> dict:
    try:
        return openap.prop.aircraft(aircraft)
    except Exception as exc:
        raise ValueError(f"OpenAP aircraft data unavailable for {aircraft}: {exc}") from exc
