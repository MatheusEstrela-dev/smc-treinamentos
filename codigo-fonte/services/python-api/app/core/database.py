# services/python-api/app/core/database.py
from sqlalchemy import URL, create_engine
from sqlalchemy.orm import sessionmaker
from app.core.config import settings


def _build_url() -> URL | str:
    if settings.DATABASE_URL:
        # Raw URL already provided (dev) — use as-is
        return settings.DATABASE_URL

    # Construct via URL.create so special chars in password are escaped safely
    return URL.create(
        drivername="postgresql+psycopg2",
        username=settings.DB_USERNAME,
        password=settings.DB_PASSWORD,
        host=settings.DB_HOST,
        port=settings.DB_PORT,
        database=settings.DB_DATABASE,
        query={"sslmode": settings.DB_SSLMODE},
    )


engine = create_engine(
    _build_url(),
    pool_size=5,
    max_overflow=10,
    pool_pre_ping=True,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
