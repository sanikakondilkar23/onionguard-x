"""
OnionGuard-X Health API Routes
Provides /api/v1/health and /api/v1/health/db
"""
from __future__ import annotations

import platform
import sys
from datetime import datetime, timezone

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from core.config import get_settings
from core.logging import get_logger
from database.session import check_database_connection, get_db

router = APIRouter(prefix="/health", tags=["Health"])
logger = get_logger(__name__)
settings = get_settings()

# Track server start time for uptime calculation
_START_TIME = datetime.now(timezone.utc)


@router.get("", summary="Basic health check")
async def health_check() -> dict:
    """
    Returns basic server health.
    Does NOT check database — use /health/db for that.
    """
    uptime_seconds = (datetime.now(timezone.utc) - _START_TIME).total_seconds()
    return {
        "status": "healthy",
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "environment": settings.ENVIRONMENT,
        "uptime_seconds": round(uptime_seconds, 2),
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "python_version": sys.version,
        "platform": platform.system(),
    }


@router.get("/db", summary="Database connectivity check")
async def database_health_check() -> dict:
    """
    Verifies the backend can reach PostgreSQL.
    """
    db_ok = await check_database_connection()
    status = "healthy" if db_ok else "degraded"
    return {
        "status": status,
        "database": {
            "connected": db_ok,
            "host": settings.POSTGRES_HOST,
            "port": settings.POSTGRES_PORT,
            "database": settings.POSTGRES_DB,
        },
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@router.get("/full", summary="Full system health check")
async def full_health_check() -> dict:
    """
    Returns complete health status of all subsystems.
    Used by Docker health check and monitoring.
    """
    db_ok = await check_database_connection()
    uptime_seconds = (datetime.now(timezone.utc) - _START_TIME).total_seconds()

    overall = "healthy" if db_ok else "degraded"

    return {
        "status": overall,
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "environment": settings.ENVIRONMENT,
        "uptime_seconds": round(uptime_seconds, 2),
        "subsystems": {
            "api": {"status": "healthy"},
            "database": {"status": "healthy" if db_ok else "unhealthy", "connected": db_ok},
            "sensor_simulator": {"status": "not_started"},  # Phase 3
            "digital_twin": {"status": "not_started"},      # Phase 5
            "ai_engine": {"status": "not_started"},         # Phase 9
            "market_engine": {"status": "not_started"},     # Phase 15
            "decision_engine": {"status": "not_started"},   # Phase 25
        },
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
