"""
OnionGuard-X System Info Routes
Provides /api/v1/system — capabilities, roadmap, status.
"""
from __future__ import annotations

from fastapi import APIRouter

from core.config import get_settings

router = APIRouter(prefix="/system", tags=["System"])
settings = get_settings()


@router.get("", summary="System capabilities and status")
async def system_info() -> dict:
    """
    Returns the current state of all OnionGuard-X modules.
    Useful for the frontend to know which features are live.
    """
    return {
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "tagline": "Autonomous Post-Harvest Decision Intelligence Platform",
        "phases_complete": [1],
        "phases_in_progress": [],
        "capabilities": {
            "sensor_simulation": False,        # Phase 3
            "physical_digital_twin": False,    # Phase 5
            "batch_digital_twin": False,       # Phase 6
            "data_validation": False,          # Phase 7
            "sensor_reliability": False,       # Phase 8
            "onion_health_engine": False,      # Phase 9
            "spoilage_risk_ml": False,         # Phase 10
            "explainable_ai": False,           # Phase 11
            "anomaly_detection": False,        # Phase 12
            "future_state_forecast": False,    # Phase 13
            "computer_vision": False,          # Phase 14
            "market_data_engine": False,       # Phase 15
            "market_digital_twin": False,      # Phase 16
            "price_forecasting": False,        # Phase 17
            "supply_weather_intelligence": False, # Phase 18
            "storage_market_fusion": False,    # Phase 19
            "counterfactual_simulation": False,# Phase 20
            "economic_engine": False,          # Phase 21
            "value_at_risk": False,            # Phase 22
            "sell_hold_optimizer": False,      # Phase 23
            "resource_optimization": False,    # Phase 24
            "decision_engine": False,          # Phase 25
            "explainable_decisions": False,    # Phase 26
            "actuator_control": False,         # Phase 27
            "closed_loop": False,              # Phase 28
            "intervention_memory": False,      # Phase 29
            "websockets": False,               # Phase 35
        },
        "data_sources": {
            "sensors": "SIMULATED",
            "actuators": "SIMULATED",
            "market_data": "SIMULATED",
            "weather_data": "SIMULATED",
            "ml_models": "SYNTHETIC_PROTOTYPE",
        },
    }
