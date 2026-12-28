from __future__ import annotations


def yanto_fuel_estimate(aircraft: str, distance_km: float, payload_tonnes: float) -> dict:
    """Run JetFuelBurn's Yanto et al. reduced-order model if aircraft is supported.

    JetFuelBurn 4.x uses list_aircraft()/calculate(); compatibility fallbacks
    are retained for older package versions.
    """
    try:
        from jetfuelburn import ureg
        from jetfuelburn.reducedorder import yanto_etal
    except Exception as exc:
        raise RuntimeError(f"JetFuelBurn is not available: {exc}") from exc

    list_fn = getattr(yanto_etal, "list_aircraft", None) or getattr(yanto_etal, "available_aircraft", None)
    calc_fn = getattr(yanto_etal, "calculate", None) or getattr(yanto_etal, "calculate_fuel_consumption", None)

    if list_fn is None or calc_fn is None:
        raise RuntimeError("Installed JetFuelBurn version does not expose the expected Yanto model API.")

    supported = list_fn()
    if aircraft not in supported:
        return {
            "fuel_kg": None,
            "status": "unsupported_aircraft",
            "notes": f"Yanto model does not list {aircraft}; supported aircraft are model-specific.",
        }

    if payload_tonnes is None:
        return {
            "fuel_kg": None,
            "status": "payload_required",
            "notes": "Yanto model requires payload in metric tonnes; provide payload to enable this comparison.",
        }

    result = calc_fn(
        acft=aircraft,
        R=distance_km * ureg.km,
        PL=payload_tonnes * ureg.metric_ton,
    )
    try:
        fuel_kg = float(result.to("kg").magnitude)
    except AttributeError:
        fuel_kg = float(result)

    return {
        "fuel_kg": fuel_kg,
        "status": "calculated",
        "notes": "Yanto et al. reduced-order estimate. Method assumptions differ from OpenAP.",
    }
