"""
OnionGuard-X Custom Exceptions
Centralised exception hierarchy for the entire backend.
"""
from __future__ import annotations

from fastapi import Request
from fastapi.responses import JSONResponse


class OnionGuardError(Exception):
    """Base exception for all OnionGuard-X errors."""

    status_code: int = 500
    error_code: str = "INTERNAL_ERROR"

    def __init__(self, message: str, detail: dict | None = None) -> None:
        super().__init__(message)
        self.message = message
        self.detail = detail or {}


class NotFoundError(OnionGuardError):
    status_code = 404
    error_code = "NOT_FOUND"


class ValidationError(OnionGuardError):
    status_code = 422
    error_code = "VALIDATION_ERROR"


class DatabaseError(OnionGuardError):
    status_code = 500
    error_code = "DATABASE_ERROR"


class SensorError(OnionGuardError):
    status_code = 503
    error_code = "SENSOR_ERROR"


class SimulationError(OnionGuardError):
    status_code = 500
    error_code = "SIMULATION_ERROR"


class ModelError(OnionGuardError):
    status_code = 500
    error_code = "MODEL_ERROR"


# ── FastAPI exception handlers ────────────────────────────────────────────────

async def onionguard_exception_handler(
    request: Request, exc: OnionGuardError
) -> JSONResponse:
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": exc.error_code,
            "message": exc.message,
            "detail": exc.detail,
            "path": str(request.url.path),
        },
    )


async def generic_exception_handler(
    request: Request, exc: Exception
) -> JSONResponse:
    return JSONResponse(
        status_code=500,
        content={
            "error": "INTERNAL_ERROR",
            "message": "An unexpected error occurred.",
            "path": str(request.url.path),
        },
    )
