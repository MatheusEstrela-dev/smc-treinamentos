# services/python-api/app/core/config.py
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # Set directly in dev (.env) or prod (docker-compose environment block)
    DATABASE_URL: str = ""

    # Individual vars — prod docker-compose injects DB_* from .env.prod
    DB_USERNAME: str = "smc_user"
    DB_PASSWORD: str = "changeme"
    DB_HOST: str = "postgres"
    DB_PORT: int = 5432
    DB_DATABASE: str = "smc"
    DB_SSLMODE: str = "prefer"

    class Config:
        env_file = ".env"


settings = Settings()
