from jetfuelburn import ureg
from jetfuelburn.reducedorder import yanto_etal

list_fn = getattr(yanto_etal, "list_aircraft", None) or getattr(yanto_etal, "available_aircraft", None)
calc_fn = getattr(yanto_etal, "calculate", None) or getattr(yanto_etal, "calculate_fuel_consumption", None)

aircraft = list_fn()
print("First supported Yanto aircraft:", aircraft[:15])

if "A321" not in aircraft:
    print("A321 is not supported by this installed Yanto model. No estimate attempted.")
else:
    result = calc_fn(acft="A321", R=2200 * ureg.km, PL=18 * ureg.metric_ton)
    print("JetFuelBurn Yanto estimate:", result)
    print("Fuel in kg:", result.to("kg").magnitude)
