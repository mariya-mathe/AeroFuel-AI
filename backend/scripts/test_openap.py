import openap

aircraft = openap.prop.aircraft("A320")
print("A320 MTOW (kg):", aircraft["mtow"])

fuel = openap.FuelFlow("A320")
flow = fuel.enroute(mass=60000, tas=250, alt=30000)
print(f"OpenAP enroute fuel flow: {float(flow):.6f} kg/s")
