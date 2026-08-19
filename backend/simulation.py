"""
OnionGuard-X Simulation & Intelligence Engine
Manages 6 logical storage zones in Digital Twin, predictive risk scoring, what-if evaluation,
and closed-loop intervention execution for the physical ESP32 proof-of-concept node (Zone D).
"""
from __future__ import annotations

import copy
import time
from typing import Dict, List, Any

# Initial 6 Logical Storage Zones (Zone A..F)
# Zone D is assigned to the physical ESP32 Demonstration Node
INITIAL_ZONES = [
    {
        "id": "ZONE-A",
        "name": "Zone A — Primary Storage",
        "risk_pct": 18,
        "status": "Healthy",
        "temperature_c": 24.2,
        "humidity_pct": 62,
        "airflow": "NORMAL",
        "airflow_source": "DERIVED",
        "moisture": "Normal",
        "stock_kg": 2100,
        "shelf_life_days": 46,
        "fan_state": "OFF",
        "vent_state": "OPEN",
        "data_source": "SIMULATED",
        "camera_status": {
            "normal_pct": 94,
            "abnormal_pct": 6,
            "risk_level": "LOW",
            "indicators": ["Uniform skin color", "No sprouting detected"]
        }
    },
    {
        "id": "ZONE-B",
        "name": "Zone B — Central Storage",
        "risk_pct": 22,
        "status": "Healthy",
        "temperature_c": 25.1,
        "humidity_pct": 65,
        "airflow": "NORMAL",
        "airflow_source": "DERIVED",
        "moisture": "Normal",
        "stock_kg": 1850,
        "shelf_life_days": 43,
        "fan_state": "OFF",
        "vent_state": "OPEN",
        "data_source": "SIMULATED",
        "camera_status": {
            "normal_pct": 91,
            "abnormal_pct": 9,
            "risk_level": "LOW",
            "indicators": ["Normal dryness", "Minor skin flaking"]
        }
    },
    {
        "id": "ZONE-C",
        "name": "Zone C — South Rack",
        "risk_pct": 61,
        "status": "Warning",
        "temperature_c": 27.8,
        "humidity_pct": 76,
        "airflow": "LOW",
        "airflow_source": "DERIVED",
        "moisture": "Elevated",
        "stock_kg": 1920,
        "shelf_life_days": 29,
        "fan_state": "OFF",
        "vent_state": "CLOSED",
        "data_source": "SIMULATED",
        "camera_status": {
            "normal_pct": 81,
            "abnormal_pct": 19,
            "risk_level": "MEDIUM",
            "indicators": ["Slight neck softness", "Humidity retention"]
        }
    },
    {
        "id": "ZONE-D",
        "name": "Zone D — East Corner (Physical Node)",
        "risk_pct": 87,
        "status": "Critical",
        "temperature_c": 29.1,
        "humidity_pct": 82,
        "airflow": "LOW",
        "airflow_source": "DERIVED",
        "moisture": "High",
        "stock_kg": 580,
        "shelf_life_days": 18,
        "fan_state": "OFF",
        "vent_state": "CLOSED",
        "data_source": "LIVE ESP32 / DEMONSTRATION NODE",
        "camera_status": {
            "normal_pct": 74,
            "abnormal_pct": 26,
            "risk_level": "HIGH",
            "indicators": ["Possible early sprouting", "Surface moisture abnormality", "Microbial dampness"]
        }
    },
    {
        "id": "ZONE-E",
        "name": "Zone E — West Buffer",
        "risk_pct": 15,
        "status": "Healthy",
        "temperature_c": 23.9,
        "humidity_pct": 59,
        "airflow": "NORMAL",
        "airflow_source": "DERIVED",
        "moisture": "Normal",
        "stock_kg": 1600,
        "shelf_life_days": 49,
        "fan_state": "OFF",
        "vent_state": "OPEN",
        "data_source": "SIMULATED",
        "camera_status": {
            "normal_pct": 96,
            "abnormal_pct": 4,
            "risk_level": "LOW",
            "indicators": ["Optimal storage condition"]
        }
    },
    {
        "id": "ZONE-F",
        "name": "Zone F — Overflow Bay",
        "risk_pct": 39,
        "status": "Monitoring",
        "temperature_c": 26.3,
        "humidity_pct": 71,
        "airflow": "NORMAL",
        "airflow_source": "DERIVED",
        "moisture": "Normal",
        "stock_kg": 1950,
        "shelf_life_days": 35,
        "fan_state": "OFF",
        "vent_state": "OPEN",
        "data_source": "SIMULATED",
        "camera_status": {
            "normal_pct": 87,
            "abnormal_pct": 13,
            "risk_level": "LOW",
            "indicators": ["Minor ambient temperature drift"]
        }
    }
]


class SimulationEngine:
    def __init__(self):
        self.zones = copy.deepcopy(INITIAL_ZONES)
        self.intervention_applied = False
        self.last_intervention_time = None
        self.before_after_history = []

    def get_all_zones(self) -> List[Dict[str, Any]]:
        return self.zones

    def get_zone(self, zone_id: str) -> Dict[str, Any] | None:
        for z in self.zones:
            if z["id"].upper() == zone_id.upper() or z["id"].replace("-", "").upper() == zone_id.replace("-", "").upper():
                return z
        return None

    def update_zone_from_esp32(self, temp: float, hum: float, moisture: str = None) -> Dict[str, Any]:
        """Updates physical Zone D with live sensor telemetry from ESP32."""
        zone_d = self.get_zone("ZONE-D")
        if zone_d:
            zone_d["temperature_c"] = round(temp, 1)
            zone_d["humidity_pct"] = round(hum, 1)
            if moisture:
                zone_d["moisture"] = moisture
            zone_d["data_source"] = "LIVE ESP32 NODE"
            
            # Recalculate dynamic risk based on live readings
            # Risk formula: Base + (Humidity - 60)*1.2 + (Temp - 24)*2.0
            calculated_risk = int(min(99, max(10, 15 + (hum - 60) * 1.5 + (temp - 24) * 2.5)))
            zone_d["risk_pct"] = calculated_risk
            
            if calculated_risk >= 70:
                zone_d["status"] = "Critical"
                zone_d["shelf_life_days"] = max(5, int(45 - (calculated_risk * 0.35)))
            elif calculated_risk >= 40:
                zone_d["status"] = "Warning"
                zone_d["shelf_life_days"] = max(15, int(45 - (calculated_risk * 0.35)))
            else:
                zone_d["status"] = "Healthy"
                zone_d["shelf_life_days"] = max(30, int(55 - (calculated_risk * 0.35)))

        return zone_d

    def get_overview_summary(self) -> Dict[str, Any]:
        total_stock = sum(z["stock_kg"] for z in self.zones)
        healthy = sum(z["stock_kg"] for z in self.zones if z["status"] == "Healthy")
        at_risk = sum(z["stock_kg"] for z in self.zones if z["status"] in ["Warning", "Monitoring"])
        critical = sum(z["stock_kg"] for z in self.zones if z["status"] == "Critical")
        
        facility_health_pct = round((healthy + at_risk * 0.7) / total_stock * 100, 1) if total_stock > 0 else 0

        zone_d = self.get_zone("ZONE-D")
        return {
            "total_stock_kg": total_stock,
            "healthy_kg": healthy,
            "at_risk_kg": at_risk,
            "critical_kg": critical,
            "facility_health_pct": facility_health_pct,
            "overall_spoilage_risk_pct": zone_d["risk_pct"] if zone_d else 48,
            "risk_trajectory": "INCREASING" if not self.intervention_applied else "DECREASING",
            "estimated_shelf_life_days": zone_d["shelf_life_days"] if zone_d else 31,
            "priority_alert": "ZONE D PREDICTED TO BECOME CRITICAL" if not self.intervention_applied else "ZONE D INTERVENTION ACTIVE",
            "ai_recommendation": {
                "action": "INCREASE VENTILATION IN ZONE D",
                "expected_risk_reduction": f"{zone_d['risk_pct']}% → 29%",
                "target_zone": "ZONE-D"
            },
            "intervention_applied": self.intervention_applied,
            "physical_prototype_node": {
                "zone_id": "ZONE-D",
                "hardware": "ESP32",
                "sensors": ["DHT22 Temp/Humidity", "Soil/Onion Moisture Probe"],
                "actuators": ["5V Relay (Exhaust Fan)", "Servo Flap (Ventilation)"],
                "cost_est_inr": 1500
            }
        }

    def get_prediction(self, zone_id: str) -> Dict[str, Any]:
        zone = self.get_zone(zone_id) or self.get_zone("ZONE-D")
        curr_risk = zone["risk_pct"]
        
        if not self.intervention_applied:
            p_6h = min(99, curr_risk + 4)
            p_12h = min(99, curr_risk + 7)
            p_24h = min(99, curr_risk + 9)
        else:
            p_6h = max(25, curr_risk - 4)
            p_12h = max(20, curr_risk - 8)
            p_24h = max(18, curr_risk - 12)

        return {
            "zone_id": zone["id"],
            "current_risk_pct": curr_risk,
            "data_source": zone.get("data_source", "SIMULATED"),
            "predictions": {
                "plus_6h": p_6h,
                "plus_12h": p_12h,
                "plus_24h": p_24h
            },
            "explainable_risk_factors": [
                {"factor": "Humidity", "contribution_pct": 32, "level": "HIGH CONTRIBUTION"},
                {"factor": "Airflow (Derived)", "contribution_pct": 27, "level": "HIGH CONTRIBUTION"},
                {"factor": "Temperature", "contribution_pct": 18, "level": "MEDIUM CONTRIBUTION"},
                {"factor": "Risk Trend", "contribution_pct": 13, "level": "MEDIUM CONTRIBUTION"},
                {"factor": "Visual Condition", "contribution_pct": 10, "level": "CONTRIBUTION"}
            ]
        }

    def get_whatif_scenarios(self, zone_id: str) -> Dict[str, Any]:
        zone = self.get_zone(zone_id) or self.get_zone("ZONE-D")
        curr_risk = zone["risk_pct"]

        return {
            "zone_id": zone["id"],
            "current_risk": curr_risk,
            "scenarios": [
                {"id": "no_action", "name": "No Action", "predicted_risk_pct": 94, "impact": "+7% Risk Increase"},
                {"id": "fan_only", "name": "Fan ON (Relay CH1)", "predicted_risk_pct": 31, "impact": "-56% Risk Reduction"},
                {"id": "fan_vent", "name": "Fan + Ventilation (RECOMMENDED)", "predicted_risk_pct": 18, "impact": "-69% Risk Reduction", "optimal": True},
                {"id": "delayed_action", "name": "Delayed Intervention (12h)", "predicted_risk_pct": 69, "impact": "-18% Partial Reduction"},
                {"id": "monitoring_only", "name": "Increased Monitoring", "predicted_risk_pct": 72, "impact": "-15% Slight Benefit"}
            ],
            "optimal_recommendation": "FAN + VENTILATION",
            "reason": "Lowest predicted spoilage risk (18%) and fastest humidity reduction."
        }

    def apply_intervention(self, action_type: str = "FAN_VENT") -> Dict[str, Any]:
        """Closed-loop intervention execution for Zone D."""
        zone_d = self.get_zone("ZONE-D")
        if not zone_d:
            return {"status": "error", "message": "Zone D not found"}

        before_state = {
            "temperature_c": zone_d["temperature_c"],
            "humidity_pct": zone_d["humidity_pct"],
            "airflow": zone_d["airflow"],
            "risk_pct": zone_d["risk_pct"],
            "shelf_life_days": zone_d["shelf_life_days"],
            "fan_state": zone_d["fan_state"],
            "vent_state": zone_d["vent_state"]
        }

        # Closed-loop transition
        if action_type in ["FAN_ONLY", "FAN_ON"]:
            zone_d["fan_state"] = "ON"
            zone_d["airflow"] = "NORMAL"
            zone_d["humidity_pct"] = 72
            zone_d["temperature_c"] = 27.2
            zone_d["risk_pct"] = 38
            zone_d["shelf_life_days"] = 32
            zone_d["status"] = "Monitoring"
        else:  # FAN + VENTILATION
            zone_d["fan_state"] = "ON"
            zone_d["vent_state"] = "OPEN"
            zone_d["airflow"] = "NORMAL"
            zone_d["humidity_pct"] = 69
            zone_d["temperature_c"] = 26.8
            zone_d["risk_pct"] = 31
            zone_d["shelf_life_days"] = 38
            zone_d["status"] = "Healthy"

        self.intervention_applied = True
        self.last_intervention_time = time.strftime("%H:%M:%S")

        after_state = {
            "temperature_c": zone_d["temperature_c"],
            "humidity_pct": zone_d["humidity_pct"],
            "airflow": zone_d["airflow"],
            "risk_pct": zone_d["risk_pct"],
            "shelf_life_days": zone_d["shelf_life_days"],
            "fan_state": zone_d["fan_state"],
            "vent_state": zone_d["vent_state"]
        }

        record = {
            "timestamp": self.last_intervention_time,
            "action": action_type,
            "before": before_state,
            "after": after_state,
            "risk_reduction_points": before_state["risk_pct"] - after_state["risk_pct"],
            "message": "INTERVENTION SUCCESSFUL"
        }
        self.before_after_history.append(record)

        return {
            "status": "success",
            "message": "● INTERVENTION SUCCESSFUL",
            "record": record,
            "zone": zone_d
        }

    def simulate_storage_problem(self) -> Dict[str, Any]:
        """Resets or escalates Zone D to critical state for judge demonstration."""
        zone_d = self.get_zone("ZONE-D")
        if zone_d:
            zone_d["risk_pct"] = 87
            zone_d["status"] = "Critical"
            zone_d["temperature_c"] = 29.1
            zone_d["humidity_pct"] = 82
            zone_d["airflow"] = "LOW"
            zone_d["moisture"] = "High"
            zone_d["shelf_life_days"] = 18
            zone_d["fan_state"] = "OFF"
            zone_d["vent_state"] = "CLOSED"

        self.intervention_applied = False
        return {
            "status": "escalated",
            "message": "CRITICAL CONDITION DETECTED IN ZONE D",
            "zone": zone_d
        }


# Singleton engine instance
sim_engine = SimulationEngine()
