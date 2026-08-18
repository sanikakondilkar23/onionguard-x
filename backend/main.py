"""
OnionGuard-X — FastAPI Application Entry Point

Autonomous Post-Harvest Decision Intelligence Platform
"""
from __future__ import annotations

import time
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import JSONResponse

from api.routes import health, system
from core.config import get_settings
from core.exceptions import OnionGuardError, onionguard_exception_handler, generic_exception_handler
from core.logging import configure_logging, get_logger

# ── Bootstrap ─────────────────────────────────────────────────────────────────

configure_logging()
settings = get_settings()
logger = get_logger("onionguard.main")


# ── Lifespan ──────────────────────────────────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application startup and shutdown lifecycle."""
    logger.info(
        "OnionGuard-X starting",
        version=settings.APP_VERSION,
        environment=settings.ENVIRONMENT,
    )

    # Future phases will initialize engines here:
    # - sensor simulator
    # - digital twin engine
    # - AI pipeline
    # - market engine
    # - decision engine
    # - WebSocket manager

    logger.info("All subsystems initialised — ready to serve requests")
    yield

    logger.info("OnionGuard-X shutting down gracefully")


# ── Application ───────────────────────────────────────────────────────────────

app = FastAPI(
    title="OnionGuard-X API",
    description=(
        "Autonomous Post-Harvest Decision Intelligence Platform. "
        "Jointly reasons about storage conditions, onion health, "
        "spoilage risk, market prices, supply, weather, and costs "
        "to produce batch-level sell/hold/intervene decisions."
    ),
    version=settings.APP_VERSION,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
    lifespan=lifespan,
)

# ── Middleware ─────────────────────────────────────────────────────────────────

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_middleware(GZipMiddleware, minimum_size=1000)


@app.middleware("http")
async def request_timing_middleware(request: Request, call_next):
    """Log request duration for every API call."""
    start = time.perf_counter()
    response = await call_next(request)
    duration_ms = (time.perf_counter() - start) * 1000
    logger.debug(
        "Request handled",
        method=request.method,
        path=request.url.path,
        status=response.status_code,
        duration_ms=round(duration_ms, 2),
    )
    response.headers["X-Process-Time-Ms"] = str(round(duration_ms, 2))
    return response


# ── Exception Handlers ────────────────────────────────────────────────────────

app.add_exception_handler(OnionGuardError, onionguard_exception_handler)
app.add_exception_handler(Exception, generic_exception_handler)


# ── Routers ───────────────────────────────────────────────────────────────────

API_PREFIX = "/api/v1"

app.include_router(health.router, prefix=API_PREFIX)
app.include_router(system.router, prefix=API_PREFIX)

# Future phase routers will be added here:
# app.include_router(facilities.router, prefix=API_PREFIX)   # Phase 2
# app.include_router(batches.router,    prefix=API_PREFIX)   # Phase 2
# app.include_router(sensors.router,    prefix=API_PREFIX)   # Phase 3
# app.include_router(twin.router,       prefix=API_PREFIX)   # Phase 5
# app.include_router(predictions.router,prefix=API_PREFIX)   # Phase 9
# app.include_router(market.router,     prefix=API_PREFIX)   # Phase 15
# app.include_router(decisions.router,  prefix=API_PREFIX)   # Phase 25


# ── Root ──────────────────────────────────────────────────────────────────────

@app.get("/", tags=["Root"])
async def root() -> dict:
    return {
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "tagline": "Autonomous Post-Harvest Decision Intelligence Platform",
        "docs": "/docs",
        "health": "/api/v1/health",
        "system": "/api/v1/system",
    }


# ── Dev runner ────────────────────────────────────────────────────────────────

if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "main:app",
        host=settings.BACKEND_HOST,
        port=settings.BACKEND_PORT,
        reload=settings.is_development,
        log_level=settings.LOG_LEVEL.lower(),
    )
