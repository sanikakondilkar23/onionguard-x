"""
OnionGuard-X — Database Enums
All SQLAlchemy-compatible Python enums for the entire platform.
"""
from __future__ import annotations

import enum


class FacilityStatus(str, enum.Enum):
    ACTIVE = "ACTIVE"
    INACTIVE = "INACTIVE"
    MAINTENANCE = "MAINTENANCE"


class ZoneStatus(str, enum.Enum):
    ACTIVE = "ACTIVE"
    INACTIVE = "INACTIVE"
    FULL = "FULL"
    MAINTENANCE = "MAINTENANCE"


class SensorType(str, enum.Enum):
    TEMPERATURE = "TEMPERATURE"
    HUMIDITY = "HUMIDITY"
    AIRFLOW = "AIRFLOW"
    MOISTURE = "MOISTURE"
    CO2 = "CO2"
    COMPOSITE = "COMPOSITE"


class SensorStatus(str, enum.Enum):
    ACTIVE = "ACTIVE"
    INACTIVE = "INACTIVE"
    FAULTY = "FAULTY"
    CALIBRATING = "CALIBRATING"
    DRIFTING = "DRIFTING"


class ActuatorType(str, enum.Enum):
    FAN = "FAN"
    VENTILATION = "VENTILATION"
    HUMIDIFIER = "HUMIDIFIER"
    DEHUMIDIFIER = "DEHUMIDIFIER"
    COOLING = "COOLING"
    HEATING = "HEATING"


class ActuatorStatus(str, enum.Enum):
    IDLE = "IDLE"
    RUNNING = "RUNNING"
    INACTIVE = "INACTIVE"
    FAULTY = "FAULTY"
    MAINTENANCE = "MAINTENANCE"


class CommandType(str, enum.Enum):
    START = "START"
    STOP = "STOP"
    INCREASE = "INCREASE"
    DECREASE = "DECREASE"
    SET_LEVEL = "SET_LEVEL"


class BatchStatus(str, enum.Enum):
    STORED = "STORED"
    SOLD = "SOLD"
    PARTIAL_SOLD = "PARTIAL_SOLD"
    RELOCATED = "RELOCATED"
    QUARANTINED = "QUARANTINED"
    DISPOSED = "DISPOSED"


class RiskLevel(str, enum.Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"


class RecommendedAction(str, enum.Enum):
    SELL_NOW = "SELL_NOW"
    HOLD = "HOLD"
    PARTIAL_SELL = "PARTIAL_SELL"
    VENTILATE = "VENTILATE"
    INTERVENE_AND_HOLD = "INTERVENE_AND_HOLD"
    RELOCATE = "RELOCATE"
    INCREASE_MONITORING = "INCREASE_MONITORING"
    ISOLATE = "ISOLATE"
    PENDING = "PENDING"  # placeholder before Phase 9


class VisualCondition(str, enum.Enum):
    HEALTHY = "HEALTHY"
    POSSIBLE_ABNORMALITY = "POSSIBLE_ABNORMALITY"
    VISIBLE_SPOILAGE = "VISIBLE_SPOILAGE"
    UNKNOWN = "UNKNOWN"


class InterventionType(str, enum.Enum):
    VENTILATION = "VENTILATION"
    RELOCATION = "RELOCATION"
    ISOLATION = "ISOLATION"
    INCREASED_MONITORING = "INCREASED_MONITORING"
    CHEMICAL_TREATMENT = "CHEMICAL_TREATMENT"
    COOLING = "COOLING"
    PARTIAL_SALE = "PARTIAL_SALE"


class InterventionStatus(str, enum.Enum):
    PLANNED = "PLANNED"
    IN_PROGRESS = "IN_PROGRESS"
    COMPLETED = "COMPLETED"
    CANCELLED = "CANCELLED"
    FAILED = "FAILED"


class AlertSeverity(str, enum.Enum):
    INFO = "INFO"
    WARNING = "WARNING"
    CRITICAL = "CRITICAL"


class AlertStatus(str, enum.Enum):
    ACTIVE = "ACTIVE"
    ACKNOWLEDGED = "ACKNOWLEDGED"
    RESOLVED = "RESOLVED"
    SUPPRESSED = "SUPPRESSED"


class AnomalyType(str, enum.Enum):
    SENSOR_ANOMALY = "SENSOR_ANOMALY"
    ENVIRONMENT_ANOMALY = "ENVIRONMENT_ANOMALY"
    RAPID_DETERIORATION = "RAPID_DETERIORATION"
    UNEXPECTED_BEHAVIOR = "UNEXPECTED_BEHAVIOR"
    MODEL_DIVERGENCE = "MODEL_DIVERGENCE"


class SimulationStatus(str, enum.Enum):
    PENDING = "PENDING"
    RUNNING = "RUNNING"
    COMPLETED = "COMPLETED"
    FAILED = "FAILED"


class SimulationScenario(str, enum.Enum):
    NO_ACTION = "NO_ACTION"
    VENTILATION = "VENTILATION"
    DELAYED_VENTILATION = "DELAYED_VENTILATION"
    RELOCATION = "RELOCATION"
    INCREASED_MONITORING = "INCREASED_MONITORING"
    ISOLATION = "ISOLATION"
    SELL_NOW = "SELL_NOW"
    HOLD = "HOLD"
    PARTIAL_SELL = "PARTIAL_SELL"


class MarketDirection(str, enum.Enum):
    INCREASING = "INCREASING"
    DECREASING = "DECREASING"
    STABLE = "STABLE"
    VOLATILE = "VOLATILE"


class SupplyStatus(str, enum.Enum):
    SHORTAGE = "SHORTAGE"
    NORMAL = "NORMAL"
    SURPLUS = "SURPLUS"
    PRESSURE = "PRESSURE"
