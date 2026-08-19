"""
OnionGuard-X API Routes
Health, System, and Stock endpoints.
"""
from __future__ import annotations

import platform
import sys
from datetime import datetime, timezone
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from config import get_settings, get_logger
from database.session import check_database_connection, get_db
from database.stock import Stock

logger = get_logger(__name__)
settings = get_settings()

# ── Health ────────────────────────────────────────────────────────────────────

health_router = APIRouter(prefix="/health", tags=["Health"])
_START_TIME = datetime.now(timezone.utc)


@health_router.get("", summary="Basic health check")
async def health_check() -> dict:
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


@health_router.get("/db", summary="Database connectivity check")
async def database_health_check() -> dict:
    db_ok = await check_database_connection()
    status_str = "healthy" if db_ok else "degraded"
    return {
        "status": status_str,
        "database": {
            "connected": db_ok,
            "host": settings.POSTGRES_HOST,
            "port": settings.POSTGRES_PORT,
            "database": settings.POSTGRES_DB,
        },
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@health_router.get("/full", summary="Full system health check")
async def full_health_check() -> dict:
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
            "sensor_simulator": {"status": "not_started"},
            "digital_twin": {"status": "not_started"},
            "ai_engine": {"status": "not_started"},
            "market_engine": {"status": "not_started"},
            "decision_engine": {"status": "not_started"},
        },
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


# ── System ────────────────────────────────────────────────────────────────────

system_router = APIRouter(prefix="/system", tags=["System"])


@system_router.get("", summary="System capabilities and status")
async def system_info() -> dict:
    return {
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "tagline": "Autonomous Post-Harvest Decision Intelligence Platform",
        "phases_complete": [1],
        "phases_in_progress": [],
        "capabilities": {
            "sensor_simulation": False,
            "physical_digital_twin": False,
            "batch_digital_twin": False,
            "data_validation": False,
            "sensor_reliability": False,
            "onion_health_engine": False,
            "spoilage_risk_ml": False,
            "explainable_ai": False,
            "anomaly_detection": False,
            "future_state_forecast": False,
            "computer_vision": False,
            "market_data_engine": False,
            "market_digital_twin": False,
            "price_forecasting": False,
            "supply_weather_intelligence": False,
            "storage_market_fusion": False,
            "counterfactual_simulation": False,
            "economic_engine": False,
            "value_at_risk": False,
            "sell_hold_optimizer": False,
            "resource_optimization": False,
            "decision_engine": False,
            "explainable_decisions": False,
            "actuator_control": False,
            "closed_loop": False,
            "intervention_memory": False,
            "websockets": False,
        },
        "data_sources": {
            "sensors": "SIMULATED",
            "actuators": "SIMULATED",
            "market_data": "SIMULATED",
            "weather_data": "SIMULATED",
            "ml_models": "SYNTHETIC_PROTOTYPE",
        },
    }


# ── Stock ─────────────────────────────────────────────────────────────────────

stock_router = APIRouter(prefix="/stock", tags=["Stock"])


class StockRequest(BaseModel):
    source: str = Field(..., min_length=1, description="Source of onions (Farmer, Vendor, Collection Center)")
    bags: int = Field(..., gt=0, description="Number of bags")
    weight_per_bag_kg: float = Field(..., gt=0, description="Estimated weight per bag in kg")
    lot_id: Optional[str] = Field(None, description="Optional custom lot identifier")


class StockResponse(BaseModel):
    id: str
    lot_id: str
    source: str
    bags: int
    weight_per_bag_kg: float
    total_kg: float
    total_tons: float
    status: str
    created_at: str

    class Config:
        from_attributes = True


@stock_router.get("", response_model=List[StockResponse])
async def get_stocks(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Stock).order_by(Stock.created_at.desc()))
    stocks = result.scalars().all()

    response_list = []
    for s in stocks:
        created_str = s.created_at.isoformat() if s.created_at else datetime.now(timezone.utc).isoformat()
        lot_code = s.lot_id or f"LOT-{s.created_at.year if s.created_at else 2026}-{str(s.id)[:4].upper()}"
        response_list.append(
            StockResponse(
                id=str(s.id),
                lot_id=lot_code,
                source=s.source,
                bags=s.bags,
                weight_per_bag_kg=s.weight_per_bag_kg,
                total_kg=s.total_kg,
                total_tons=s.total_tons,
                status=s.status or "Active",
                created_at=created_str,
            )
        )
    return response_list


@stock_router.post("", response_model=StockResponse, status_code=status.HTTP_201_CREATED)
async def add_stock(data: StockRequest, db: AsyncSession = Depends(get_db)):
    if data.bags <= 0:
        raise HTTPException(status_code=400, detail="Number of bags must be greater than zero")
    if data.weight_per_bag_kg <= 0:
        raise HTTPException(status_code=400, detail="Estimated weight per bag must be greater than zero")
    if not data.source or not data.source.strip():
        raise HTTPException(status_code=400, detail="Stock source is required")

    total_kg = round(data.bags * data.weight_per_bag_kg, 2)
    total_tons = round(total_kg / 1000.0, 3)

    if not data.lot_id:
        count_result = await db.execute(select(func.count()).select_from(Stock))
        count = count_result.scalar() or 0
        current_year = datetime.now(timezone.utc).year
        lot_id = f"LOT-{current_year}-{(count + 1):03d}"
    else:
        lot_id = data.lot_id

    stock = Stock(
        lot_id=lot_id,
        source=data.source.strip(),
        bags=data.bags,
        weight_per_bag_kg=data.weight_per_bag_kg,
        total_kg=total_kg,
        total_tons=total_tons,
        status="Active",
    )

    db.add(stock)
    await db.flush()
    await db.refresh(stock)

    created_str = stock.created_at.isoformat() if stock.created_at else datetime.now(timezone.utc).isoformat()

    return StockResponse(
        id=str(stock.id),
        lot_id=stock.lot_id or lot_id,
        source=stock.source,
        bags=stock.bags,
        weight_per_bag_kg=stock.weight_per_bag_kg,
        total_kg=stock.total_kg,
        total_tons=stock.total_tons,
        status=stock.status or "Active",
        created_at=created_str,
    )
