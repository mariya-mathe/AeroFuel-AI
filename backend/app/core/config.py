from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "AeroFuel AI API"
    api_v1_prefix: str = "/api/v1"
    cors_origins: list[str] = ["http://localhost:5173"]
    database_url: str = "sqlite:///./aerofuel_dev.db"
    co2_kg_per_kg_fuel: float = 3.16

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
