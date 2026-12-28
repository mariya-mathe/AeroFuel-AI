
def run_validation(
    fuel_analysis: dict,
    optimisation_analysis: dict,
    emissions_analysis: dict,
    optimisation_request: dict,
) -> dict:
    """
    Validation Agent

    Checks the outputs produced by the specialist agents.
    It does not modify or invent their numerical results.
    """

    checks = []
    warnings = []

    fuel = fuel_analysis.get("analysis", {})
    optimisation = optimisation_analysis.get("analysis", {})

    # 1. Check fuel analysis
    fuel_ok = (
        fuel_analysis.get("status") == "completed"
        and fuel.get("openap", {}).get("fuel_kg", 0) > 0
    )

    checks.append({
        "check": "Fuel analysis",
        "passed": fuel_ok,
        "message": (
            "Fuel analysis completed successfully."
            if fuel_ok else "Fuel analysis is missing or invalid."
        ),
    })

    # 2. Check optimisation
    optimisation_ok = (
        optimisation_analysis.get("status") == "completed"
        and optimisation.get("estimated_cruise_fuel_kg", 0) > 0
    )

    checks.append({
        "check": "Optimisation analysis",
        "passed": optimisation_ok,
        "message": (
            "Optimisation produced a valid fuel estimate."
            if optimisation_ok else "Optimisation result is missing or invalid."
        ),
    })

    # 3. Compare the two fuel models
    openap_fuel = fuel.get("openap", {}).get("fuel_kg")
    jetfuelburn = fuel.get("jetfuelburn")
    jet_fuel = jetfuelburn.get("fuel_kg") if jetfuelburn else None

    if openap_fuel and jet_fuel is not None:
        difference_pct = (
            abs(openap_fuel - jet_fuel) / openap_fuel
        ) * 100

        checks.append({
            "check": "Fuel model comparison",
            "passed": True,
            "message": (
                f"The two models differ by {difference_pct:.2f}%. "
                "Their methodologies must be considered separately."
            ),
        })

        if difference_pct > 20:
            warnings.append(
                "Large difference between OpenAP and JetFuelBurn "
                "estimates. Review their assumptions before relying "
                "on either result."
            )

    # 4. Check whether optimisation is near a speed boundary
    selected_speed = optimisation.get("selected_tas_kt")
    min_speed = optimisation_request.get("min_tas_kt")
    max_speed = optimisation_request.get("max_tas_kt")

    if (
        selected_speed is not None
        and min_speed is not None
        and max_speed is not None
    ):
        boundary_margin = min(
            selected_speed - min_speed,
            max_speed - selected_speed,
        )

        near_boundary = boundary_margin < 1.0

        checks.append({
            "check": "Optimisation speed boundary",
            "passed": not near_boundary,
            "message": (
                "Selected speed is close to a search boundary."
                if near_boundary
                else "Selected speed is away from the search boundaries."
            ),
        })

        if near_boundary:
            warnings.append(
                "Optimisation result is close to the permitted speed "
                "boundary. It may represent a constrained minimum, "
                "not an unconstrained optimum."
            )

    # 5. Check emissions result
    emissions_ok = (
        emissions_analysis.get("status") == "completed"
        and emissions_analysis.get("openap_co2_kg") is not None
    )

    checks.append({
        "check": "Emissions analysis",
        "passed": emissions_ok,
        "message": (
            "Emissions analysis completed."
            if emissions_ok else "Emissions result is missing or invalid."
        ),
    })

    if not warnings:
        warnings.append("No additional validation warnings were detected.")

    return {
        "agent": "Validation Agent",
        "status": "completed",
        "overall_status": (
            "review_required"
            if any(not check["passed"] for check in checks) or
            any("Large difference" in warning or
                "close to the permitted speed boundary" in warning
                for warning in warnings)
            else "passed"
        ),
        "checks": checks,
        "warnings": warnings,
    }
