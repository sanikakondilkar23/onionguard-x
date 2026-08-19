"""
OnionGuard-X Database Session Management
Async SQLAlchemy engine + session factory with automatic PostgreSQL/SQLite detection.
"""
from __future__ import annotations

import socket
from collections.abc import AsyncGenerator

from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

from config import get_settings, get_logger
from database.base import Base

logger = get_logger(__name__)
settings = get_settings()

SQLITE_FALLBACK_URL = "sqlite+aiosqlite:///./onionguard.db"

def _is_postgres_reachable(host: str, port: int) -> bool:
    """Quick socket check to verify PostgreSQL accessibility."""
    try:
        with socket.create_connection((host, port), timeout=1.0):
            return True
    except Exception:
        return False

# Determine database URL: PostgreSQL if online, SQLite otherwise
if "postgresql" in settings.DATABASE_URL:
    if _is_postgres_reachable(settings.POSTGRES_HOST, settings.POSTGRES_PORT):
        db_url = settings.DATABASE_URL
        connect_args = {}
        logger.info(f"Connected to PostgreSQL at {settings.POSTGRES_HOST}:{settings.POSTGRES_PORT}")
    else:
        db_url = SQLITE_FALLBACK_URL
        connect_args = {"check_same_thread": False}
        logger.info(f"PostgreSQL unreachable at {settings.POSTGRES_HOST}:{settings.POSTGRES_PORT}. Using local SQLite database.")
else:
    db_url = settings.DATABASE_URL
    connect_args = {"check_same_thread": False} if "sqlite" in db_url else {}

if "sqlite" in db_url:
    engine = create_async_engine(
        db_url,
        echo=settings.DEBUG,
        connect_args=connect_args,
    )
else:
    engine = create_async_engine(
        db_url,
        echo=settings.DEBUG,
        pool_size=10,
        max_overflow=20,
        pool_pre_ping=True,
        pool_recycle=3600,
    )

# Session factory
AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False,
)

async def init_db():
    """Ensure all database tables exist."""
    import database  # noqa: F401
    try:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        logger.info("Database initialized successfully", url=db_url)
    except Exception as exc:
        logger.error(f"Error initializing database tables: {exc}")


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """FastAPI dependency that yields a database session."""
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()


async def check_database_connection() -> bool:
    """Verify database connectivity — used in health checks."""
    try:
        async with AsyncSessionLocal() as session:
            await session.execute(__import__("sqlalchemy").text("SELECT 1"))
        return True
    except Exception as exc:
        logger.error("Database connection failed", error=str(exc))
        return False
