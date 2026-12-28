# AeroFuel AI

A full-stack airline fuel analytics and scenario-optimisation MVP built with React + TypeScript, FastAPI, OpenAP, JetFuelBurn, SciPy and PostgreSQL.

## What is included

- React + TypeScript + Vite frontend with route/fuel scenario form and results.
- FastAPI backend with typed Pydantic request/response models.
- OpenAP cruise fuel-flow estimate integrated over a simplified cruise leg.
- JetFuelBurn Yanto et al. reduced-order estimate when the selected aircraft is supported by that model.
- SciPy bounded cruise-speed scenario search.
- Pytest tests for validation and core calculations.
- Optional PostgreSQL configuration and Docker Compose.

## Important modelling boundary

This is a research/prototyping decision-support MVP, **not** a certified flight-planning, dispatch, aircraft-performance engineering or operational fuel-loading tool.

The OpenAP estimate in this starter integrates a steady-state cruise fuel-flow value over a great-circle distance-derived cruise duration. It does not model climb, descent, reserves, taxi, weather, winds, route restrictions, step climbs, engine-out procedures or airline-specific operational rules. The aircraft mass is held constant during this simplified calculation. Treat outputs as scenario estimates only.

JetFuelBurn's Yanto model is a separate published reduced-order model. It has its own training/calibration assumptions and input requirements. The two outputs are not expected to match and must not be averaged or treated as equivalent truth.

The optimisation currently searches cruise TAS within a user-specified interval at a fixed altitude and mass. It is a bounded scenario search, not a complete trajectory optimiser.

## Requirements

- Python 3.11+
- Node.js 20+
- npm
- Git (optional)

## 1. Backend setup (Windows PowerShell)

From the project root:

```powershell
cd backend
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload
```

API docs: http://127.0.0.1:8000/docs

Run backend tests from `backend`:

```powershell
pytest -q
```

Run the standalone library checks:

```powershell
python scripts/test_openap.py
python scripts/test_jetfuelburn.py
```

## 2. Frontend setup

Open a second terminal at the project root:

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Open the Vite URL shown in the terminal (normally http://localhost:5173).

The frontend expects the API at `http://127.0.0.1:8000`. Change `VITE_API_BASE_URL` in `frontend/.env` if needed.

## 3. PostgreSQL (optional for this first MVP)

The current API runs without a database; scenario persistence is intentionally not faked. A SQLAlchemy database foundation and Docker Compose service are included for the next implementation milestone.

To start PostgreSQL:

```powershell
docker compose up -d db
```

Set `DATABASE_URL` in `backend/.env` to the PostgreSQL URL shown in `.env.example`.

## 4. Calculation API

`POST /api/v1/fuel/estimate`

Example JSON:

```json
{
  "aircraft": "A320",
  "distance_km": 1800,
  "mass_kg": 60000,
  "tas_kt": 250,
  "altitude_ft": 30000,
  "payload_tonnes": 18,
  "fuel_price_per_kg": 1.1
}
```

The endpoint returns:
- OpenAP steady-cruise fuel-flow estimate and integrated cruise fuel.
- Optional JetFuelBurn Yanto estimate if supported for the requested aircraft.
- Fuel cost estimate using the supplied price per kg.
- CO2 estimate using a configurable default combustion factor of 3.16 kg CO2/kg fuel.

The 3.16 factor is an assumed conventional jet-fuel combustion factor and is configurable; it is not a lifecycle emissions estimate.

`POST /api/v1/fuel/optimize` searches TAS within the supplied bounds for minimum OpenAP cruise fuel at fixed distance, mass and altitude.

## 5. Deployment

- Frontend: Vercel (root directory `frontend`, build `npm run build`, output `dist`).
- Backend: Render (root directory `backend`, build `pip install -r requirements.txt`, start `uvicorn app.main:app --host 0.0.0.0 --port $PORT`).
- Configure `VITE_API_BASE_URL` in Vercel to the deployed backend URL.
- Configure backend `CORS_ORIGINS` to include the deployed frontend URL.

Do not commit `.env` files or credentials.

## 6. Known next steps

1. Add airport database and great-circle distance calculation from airport codes.
2. Add climb/cruise/descent trajectory integration and variable aircraft mass.
3. Validate JetFuelBurn aircraft support before showing comparisons.
4. Add model provenance, uncertainty ranges and scenario audit records.
5. Add authentication and persistent scenario history.
6. Replace simple cruise-speed search with operationally constrained trajectory optimisation.
