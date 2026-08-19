"""
OnionGuard-X ESP32 Hardware Manager
Provides interface for ESP32 microcontrollers and hardware sensors/actuators via Wi-Fi / HTTP REST API.
Supports SIMULATION mode today, HYBRID mode, and LIVE ESP32 telemetry.
"""
from __future__ import annotations

import time
from typing import Dict, Any, Optional

class ESP32HardwareManager:
    def __init__(self):
        # Modes: "SIMULATION", "HYBRID", "LIVE"
        self.mode: str = "HYBRID"  # Hybrid: Zone D can receive ESP32 data, rest simulated
        self.esp32_connected: bool = False
        self.last_heartbeat: float = time.time()
        self.esp32_ip: Optional[str] = None
        
        # Zone D Physical Demonstration Node Actuators
        self.actuators = {
            "fan_01": "OFF",
            "fan_02": "OFF",
            "ventilation": "CLOSED",
            "vent_position_pct": 0,
            "control_mode": "AUTO"
        }

        # Last telemetry received from physical ESP32 node
        self.live_telemetry = {
            "temperature_c": 29.1,
            "humidity_pct": 82,
            "moisture": "High",
            "battery_mv": 3300,
            "wifi_rssi": -65
        }

    def get_status(self) -> Dict[str, Any]:
        """Returns hardware connectivity, data sources, and actuator states."""
        time_since_last_seen = round(time.time() - self.last_heartbeat, 1)
        esp32_status = "CONNECTED" if self.esp32_connected and time_since_last_seen < 15 else ("SIMULATED" if self.mode == "SIMULATION" else "OFFLINE")

        return {
            "mode": self.mode,
            "esp32": {
                "status": esp32_status,
                "connected": self.esp32_connected,
                "chip": "ESP32-WROOM-32 (32-bit Dual Core, Wi-Fi/BT)",
                "firmware": "v2.1.0-esp32-ogx",
                "protocol": "Wi-Fi 802.11 b/g/n / HTTP REST API",
                "ip_address": self.esp32_ip or "192.168.1.105 (Simulated Bridge)",
                "last_seen_seconds_ago": time_since_last_seen,
                "target_physical_zone": "ZONE-D"
            },
            "sensors": {
                "temperature": "LIVE (ESP32 Node 1)" if self.esp32_connected else "SIMULATED",
                "humidity": "LIVE (ESP32 Node 1)" if self.esp32_connected else "SIMULATED",
                "moisture": "SIMULATED / ESTIMATED",
                "airflow": "DERIVED (From Fan/Vent State)",
            },
            "actuators": self.actuators,
            "live_telemetry": self.live_telemetry
        }

    def receive_esp32_telemetry(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """Receives incoming sensor telemetry pushed by physical ESP32 via HTTP POST /api/esp32/telemetry."""
        self.esp32_connected = True
        self.last_heartbeat = time.time()
        
        if "temperature" in data:
            self.live_telemetry["temperature_c"] = float(data["temperature"])
        if "humidity" in data:
            self.live_telemetry["humidity_pct"] = float(data["humidity"])
        if "moisture" in data:
            self.live_telemetry["moisture"] = str(data["moisture"])
        if "ip" in data:
            self.esp32_ip = str(data["ip"])
            
        return {"status": "received", "timestamp": time.time()}

    def update_actuator(self, name: str, state: Any) -> Dict[str, Any]:
        """Controls actuator state (Relay Fan / Servo Vent)."""
        if name in self.actuators:
            self.actuators[name] = state
            if name == "ventilation":
                self.actuators["vent_position_pct"] = 100 if state == "OPEN" else 0
        return self.actuators


# Singleton instance
hardware = ESP32HardwareManager()
