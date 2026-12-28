from pydantic import BaseModel, Field, field_validator


class FuelEstimateRequest(BaseModel):
    aircraft: str = Field(default="A320", min_length=3, max_length=8, examples=["A320"])
    distance_km: float = Field(gt=1, le=15000, examples=[1800])
    mass_kg: float = Field(gt=1000, le=600000, examples=[60000])
    tas_kt: float = Field(gt=80, le=600, examples=[250])
    altitude_ft: float = Field(ge=0, le=60000, examples=[30000])
    payload_tonnes: float | None = Field(default=None, ge=0, le=200)
    fuel_price_per_kg: float = Field(default=1.1, ge=0, le=100)

    @field_validator("aircraft")
    @classmethod
    def normalize_aircraft(cls, value: str) -> str:
        return value.strip().upper()


class EngineResult(BaseModel):
    model: str
    fuel_kg: float
    status: str
    notes: str


class FuelEstimateResponse(BaseModel):
    aircraft: str
    distance_km: float
    cruise_duration_minutes: float
    openap_fuel_flow_kg_s: float
    openap: EngineResult
    jetfuelburn: EngineResult | None
    fuel_price_per_kg: float
    estimated_fuel_cost: float
    estimated_co2_kg: float
    methodology_warning: str


class OptimizeRequest(BaseModel):
    aircraft: str = "A320"
    distance_km: float = Field(gt=1, le=15000)
    mass_kg: float = Field(gt=1000, le=600000)
    altitude_ft: float = Field(ge=0, le=60000)
    min_tas_kt: float = Field(default=220, gt=80, le=550)
    max_tas_kt: float = Field(default=280, gt=80, le=600)

    @field_validator("aircraft")
    @classmethod
    def normalize_aircraft(cls, value: str) -> str:
        return value.strip().upper()


class OptimizeResponse(BaseModel):
    aircraft: str
    selected_tas_kt: float
    estimated_cruise_fuel_kg: float
    baseline_tas_kt: float
    baseline_fuel_kg: float
    estimated_saving_kg: float
    estimated_saving_percent: float
    method: str
    limitation: str
