from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, Any

from routes import health_router, system_router, stock_router
from routes.auth import auth_router
from database.session import init_db
from hardware import hardware
from simulation import sim_engine


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan context manager for startup and shutdown tasks."""
    await init_db()
    yield


app = FastAPI(
    title="OnionGuard-X",
    version="1.0.0",
    description="Autonomous Post-Harvest Onion Storage Decision Intelligence API (ESP32 Integration)",
    lifespan=lifespan,
)


# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "*",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Existing routes (Preserved)
app.include_router(health_router)
app.include_router(system_router)
app.include_router(stock_router)
app.include_router(auth_router)

app.include_router(health_router, prefix="/api/v1")
app.include_router(system_router, prefix="/api/v1")
app.include_router(stock_router, prefix="/api/v1")
app.include_router(auth_router, prefix="/api/v1")


# ── ESP32 & STORAGE DECISION INTELLIGENCE ENDPOINTS ──────────────────────────

class ControlPayload(BaseModel):
    zone_id: Optional[str] = "ZONE-D"
    state: str  # "ON", "OFF", "OPEN", "CLOSED"

class InterventionPayload(BaseModel):
    zone_id: Optional[str] = "ZONE-D"
    action: Optional[str] = "FAN_VENT"

class ESP32TelemetryPayload(BaseModel):
    zone_id: Optional[str] = "ZONE-D"
    temperature: float
    humidity: float
    moisture: Optional[str] = "Normal"
    ip: Optional[str] = None


@app.get("/")
async def root():
    return {
        "message": "OnionGuard-X ESP32 Storage Intelligence API running",
        "version": "1.0.0",
        "hardware_mode": hardware.mode,
        "esp32_status": hardware.get_status()["esp32"]["status"],
        "status": "online",
    }

@app.get("/api/status")
async def get_overview_status():
    """Returns facility-wide overview and judgment metrics."""
    return sim_engine.get_overview_summary()

@app.get("/api/zones")
async def get_all_zones():
    """Returns telemetry for all 6 logical storage zones (Zone A..F)."""
    return sim_engine.get_all_zones()

@app.get("/api/zones/{zone_id}")
async def get_zone_detail(zone_id: str):
    """Returns detailed telemetry for a specific zone."""
    zone = sim_engine.get_zone(zone_id)
    if not zone:
        raise HTTPException(status_code=404, detail="Zone not found")
    return zone

@app.get("/api/sensors/{zone_id}")
async def get_sensor_data(zone_id: str):
    """Returns sensor readings and hardware telemetry for a zone."""
    zone = sim_engine.get_zone(zone_id)
    if not zone:
        raise HTTPException(status_code=404, detail="Zone not found")
    return {
        "zone_id": zone["id"],
        "temperature_c": zone["temperature_c"],
        "humidity_pct": zone["humidity_pct"],
        "airflow": zone["airflow"],
        "airflow_source": zone.get("airflow_source", "DERIVED"),
        "moisture": zone["moisture"],
        "data_source": zone.get("data_source", "SIMULATED"),
        "hardware_status": hardware.get_status()["sensors"]
    }

@app.get("/api/prediction/{zone_id}")
async def get_zone_prediction(zone_id: str):
    """Returns predictive trajectory and explainable AI factor contributions."""
    return sim_engine.get_prediction(zone_id)

@app.get("/api/whatif/{zone_id}")
async def get_whatif_analysis(zone_id: str):
    """Returns What-If scenario evaluations and optimal recommendation."""
    return sim_engine.get_whatif_scenarios(zone_id)

@app.post("/api/control/fan")
async def control_fan(payload: ControlPayload):
    """Controls exhaust fan relay (Fan ON / Fan OFF)."""
    hardware.update_actuator("fan_01", payload.state)
    sim_engine.apply_intervention("FAN_ONLY" if payload.state == "ON" else "RESET")
    return {
        "status": "success",
        "actuator": "fan_01",
        "state": payload.state,
        "target_hardware": "ESP32 Relay Module CH1",
        "telemetry": sim_engine.get_zone(payload.zone_id or "ZONE-D")
    }

@app.post("/api/control/vent")
async def control_vent(payload: ControlPayload):
    """Controls ventilation shutter servo (OPEN / CLOSED)."""
    hardware.update_actuator("ventilation", payload.state)
    sim_engine.apply_intervention("FAN_VENT" if payload.state == "OPEN" else "FAN_ONLY")
    return {
        "status": "success",
        "actuator": "ventilation",
        "state": payload.state,
        "target_hardware": "ESP32 Servo Motor Pin GPIO18",
        "telemetry": sim_engine.get_zone(payload.zone_id or "ZONE-D")
    }

@app.post("/api/simulation/intervention")
async def run_intervention(payload: InterventionPayload):
    """Executes closed-loop intervention simulation."""
    result = sim_engine.apply_intervention(payload.action or "FAN_VENT")
    hardware.update_actuator("fan_01", "ON")
    hardware.update_actuator("ventilation", "OPEN")
    return result

@app.post("/api/simulation/problem")
async def trigger_storage_problem():
    """Triggers simulated critical storage escalation in Zone D for demo."""
    hardware.update_actuator("fan_01", "OFF")
    hardware.update_actuator("ventilation", "CLOSED")
    return sim_engine.simulate_storage_problem()

@app.get("/api/hardware/status")
async def get_hardware_status():
    """Returns hardware integration status for ESP32 and relays/servos."""
    return hardware.get_status()

@app.post("/api/esp32/telemetry")
async def receive_esp32_data(payload: ESP32TelemetryPayload):
    """
    HTTP REST endpoint for physical ESP32 node to push sensor data via Wi-Fi.
    pushed payload: {"temperature": 29.1, "humidity": 82.0, "moisture": "High"}
    """
    hw_res = hardware.receive_esp32_telemetry({
        "temperature": payload.temperature,
        "humidity": payload.humidity,
        "moisture": payload.moisture,
        "ip": payload.ip
    })
    updated_zone = sim_engine.update_zone_from_esp32(payload.temperature, payload.humidity, payload.moisture)
    return {
        "status": "acknowledged",
        "hardware": hw_res,
        "zone_d_status": updated_zone
    }