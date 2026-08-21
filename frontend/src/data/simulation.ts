/**
 * Centralized Simulation & Telemetry Data
 * Defines 6 logical storage zones (Zone A..F) where Zone D represents the physical ESP32 proof-of-concept node.
 */

export interface ZoneData {
  id: string;
  name: string;
  risk_pct: number;
  status: "Healthy" | "Warning" | "Critical" | "Monitoring" | string;
  temperature_c: number;
  humidity_pct: number;
  airflow: "LOW" | "NORMAL" | "HIGH" | string;
  airflow_source?: "DERIVED" | "SIMULATED" | "LIVE" | string;
  moisture: "Normal" | "Elevated" | "High" | string;
  stock_kg: number;
  shelf_life_days: number;
  fan_state: "ON" | "OFF" | string;
  vent_state: "OPEN" | "CLOSED" | string;
  data_source?: "LIVE ESP32 / DEMONSTRATION NODE" | "LIVE ESP32 NODE" | "SIMULATED" | string;
  camera_status: {
    normal_pct: number;
    abnormal_pct: number;
    risk_level: "LOW" | "MEDIUM" | "HIGH" | string;
    indicators: string[];
  };
}

export interface SystemOverview {
  total_stock_kg: number;
  healthy_kg: number;
  at_risk_kg: number;
  critical_kg: number;
  facility_health_pct: number;
  overall_spoilage_risk_pct: number;
  risk_trajectory: "INCREASING" | "STABLE" | "DECREASING";
  estimated_shelf_life_days: number;
  priority_alert: string;
  ai_recommendation: {
    action: string;
    expected_risk_reduction: string;
    target_zone: string;
  };
  intervention_applied: boolean;
  physical_prototype_node?: {
    zone_id: string;
    hardware: string;
    sensors: string[];
    actuators: string[];
    cost_est_inr: number;
  };
}

export interface HardwareStatus {
  mode: "SIMULATION" | "HYBRID" | "LIVE";
  esp32: {
    status: "CONNECTED" | "SIMULATED" | "OFFLINE";
    connected: boolean;
    chip: string;
    firmware: string;
    protocol: string;
    ip_address: string;
    last_seen_seconds_ago: number;
    target_physical_zone: string;
  };
  sensors: {
    temperature: string;
    humidity: string;
    moisture: string;
    airflow: string;
  };
  actuators: {
    fan_01: "ON" | "OFF";
    fan_02: "ON" | "OFF";
    ventilation: "OPEN" | "CLOSED";
    vent_position_pct: number;
    control_mode: "AUTO" | "MANUAL";
  };
}

export function warehouseForZone(zoneId: string): string {
  return ["ZONE-A", "ZONE-B", "ZONE-C"].includes(zoneId) ? "Warehouse 1" : "Warehouse 2";
}

export function roomLabel(zoneId: string): string {
  return `Room ${zoneId.replace("ZONE-", "")}`;
}

export const DEFAULT_ZONES: ZoneData[] = [
  {
    id: "ZONE-A",
    name: "Room A — Primary Storage",
    risk_pct: 18,
    status: "Healthy",
    temperature_c: 24.2,
    humidity_pct: 62,
    airflow: "NORMAL",
    airflow_source: "DERIVED",
    moisture: "Normal",
    stock_kg: 2100,
    shelf_life_days: 46,
    fan_state: "OFF",
    vent_state: "OPEN",
    data_source: "SIMULATED",
    camera_status: {
      normal_pct: 94,
      abnormal_pct: 6,
      risk_level: "LOW",
      indicators: ["Uniform skin color", "No sprouting detected"]
    }
  },
  {
    id: "ZONE-B",
    name: "Room B — Central Storage",
    risk_pct: 22,
    status: "Healthy",
    temperature_c: 25.1,
    humidity_pct: 65,
    airflow: "NORMAL",
    airflow_source: "DERIVED",
    moisture: "Normal",
    stock_kg: 1850,
    shelf_life_days: 43,
    fan_state: "OFF",
    vent_state: "OPEN",
    data_source: "SIMULATED",
    camera_status: {
      normal_pct: 91,
      abnormal_pct: 9,
      risk_level: "LOW",
      indicators: ["Normal dryness", "Minor skin flaking"]
    }
  },
  {
    id: "ZONE-C",
    name: "Room C — South Rack",
    risk_pct: 61,
    status: "Warning",
    temperature_c: 27.8,
    humidity_pct: 76,
    airflow: "LOW",
    airflow_source: "DERIVED",
    moisture: "Elevated",
    stock_kg: 1920,
    shelf_life_days: 29,
    fan_state: "OFF",
    vent_state: "CLOSED",
    data_source: "SIMULATED",
    camera_status: {
      normal_pct: 81,
      abnormal_pct: 19,
      risk_level: "MEDIUM",
      indicators: ["Slight neck softness", "Humidity retention"]
    }
  },
  {
    id: "ZONE-D",
    name: "Room D — East Corner",
    risk_pct: 87,
    status: "Critical",
    temperature_c: 29.1,
    humidity_pct: 82,
    airflow: "LOW",
    airflow_source: "DERIVED",
    moisture: "High",
    stock_kg: 580,
    shelf_life_days: 18,
    fan_state: "OFF",
    vent_state: "CLOSED",
    data_source: "LIVE ESP32 / DEMONSTRATION NODE",
    camera_status: {
      normal_pct: 74,
      abnormal_pct: 26,
      risk_level: "HIGH",
      indicators: ["Possible early sprouting", "Surface moisture abnormality", "Microbial dampness"]
    }
  },
  {
    id: "ZONE-E",
    name: "Room E — West Buffer",
    risk_pct: 15,
    status: "Healthy",
    temperature_c: 23.9,
    humidity_pct: 59,
    airflow: "NORMAL",
    airflow_source: "DERIVED",
    moisture: "Normal",
    stock_kg: 1600,
    shelf_life_days: 49,
    fan_state: "OFF",
    vent_state: "OPEN",
    data_source: "SIMULATED",
    camera_status: {
      normal_pct: 96,
      abnormal_pct: 4,
      risk_level: "LOW",
      indicators: ["Optimal storage condition"]
    }
  },
  {
    id: "ZONE-F",
    name: "Room F — Overflow Bay",
    risk_pct: 39,
    status: "Monitoring",
    temperature_c: 26.3,
    humidity_pct: 71,
    airflow: "NORMAL",
    airflow_source: "DERIVED",
    moisture: "Normal",
    stock_kg: 1950,
    shelf_life_days: 35,
    fan_state: "OFF",
    vent_state: "OPEN",
    data_source: "SIMULATED",
    camera_status: {
      normal_pct: 87,
      abnormal_pct: 13,
      risk_level: "LOW",
      indicators: ["Minor ambient temperature drift"]
    }
  }
];

export const DEFAULT_OVERVIEW: SystemOverview = {
  total_stock_kg: 10000,
  healthy_kg: 8420,
  at_risk_kg: 1180,
  critical_kg: 400,
  facility_health_pct: 84.2,
  overall_spoilage_risk_pct: 48,
  risk_trajectory: "INCREASING",
  estimated_shelf_life_days: 31,
  priority_alert: "ROOM D APPROACHING CRITICAL CONDITIONS",
  ai_recommendation: {
    action: "INCREASE VENTILATION IN ROOM D",
    expected_risk_reduction: "87% → 29%",
    target_zone: "ZONE-D"
  },
  intervention_applied: false,
  physical_prototype_node: {
    zone_id: "ZONE-D",
    hardware: "ESP32",
    sensors: ["DHT22 Temp/Humidity", "Soil/Onion Moisture Probe"],
    actuators: ["5V Relay (Exhaust Fan)", "Servo Flap (Ventilation)"],
    cost_est_inr: 1500
  }
};

export const DEFAULT_HARDWARE: HardwareStatus = {
  mode: "HYBRID",
  esp32: {
    status: "OFFLINE",
    connected: false,
    chip: "ESP32-WROOM-32 (32-bit Dual Core, Wi-Fi/BT)",
    firmware: "v2.1.0-esp32-ogx",
    protocol: "Wi-Fi 802.11 b/g/n / HTTP REST API",
    ip_address: "192.168.1.105",
    last_seen_seconds_ago: 0.8,
    target_physical_zone: "ZONE-D"
  },
  sensors: {
    temperature: "SIMULATED",
    humidity: "SIMULATED",
    moisture: "SIMULATED / ESTIMATED",
    airflow: "DERIVED (From Fan/Vent State)"
  },
  actuators: {
    fan_01: "OFF",
    fan_02: "OFF",
    ventilation: "CLOSED",
    vent_position_pct: 0,
    control_mode: "AUTO"
  }
};
