import { useState } from "react";
import { HardwareStatus, ZoneData } from "../../data/simulation";

interface ControlCenterPageProps {
  hardware: HardwareStatus;
  zone: ZoneData;
  onControlFan: (state: "ON" | "OFF") => void;
  onControlVent: (state: "OPEN" | "CLOSED") => void;
  onApplyIntervention: () => void;
  loading: boolean;
}

export default function ControlCenterPage({
  hardware,
  zone,
  onControlFan,
  onControlVent,
  onApplyIntervention,
  loading,
}: ControlCenterPageProps) {
  const [controlMode, setControlMode] = useState<"AUTO" | "MANUAL">("AUTO");
  const isFanOn = zone.fan_state === "ON" || hardware.actuators.fan_01 === "ON";
  const isVentOpen = zone.vent_state === "OPEN" || hardware.actuators.ventilation === "OPEN";

  return (
    <div className="space-y-6 animate-fade-in font-sans text-gray-900 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-gray-200 p-5 rounded-xl">
        <div>
          <h2 className="text-xl font-black text-gray-900 flex items-center gap-2">
            <span>PHYSICAL CONTROL CENTER</span>
            <span className="text-xs font-mono text-orange-500 bg-orange-50 px-2.5 py-0.5 rounded border border-orange-200">
              ESP32 ACTUATOR BRIDGE
            </span>
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            What should the physical system do? ESP32 Wi-Fi HTTP bridge controlling 5V relays and motorized servo flaps.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="text-gray-400">CONTROL MODE:</span>
          <button
            onClick={() => setControlMode(controlMode === "AUTO" ? "MANUAL" : "AUTO")}
            className="px-2.5 py-1 rounded font-bold bg-orange-50 text-orange-500 border border-orange-200 hover:bg-orange-100 transition-all"
          >
            {controlMode} MODE
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="pb-3 border-b border-gray-200 flex justify-between items-center">
            <h3 className="text-sm font-bold text-gray-900 font-mono uppercase">
              HARDWARE INTEGRATION STATUS
            </h3>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-amber-50 text-amber-500 border border-amber-200 font-bold">
              {hardware.mode} MODE
            </span>
          </div>

          <div className="space-y-3 font-mono text-xs">
            <div className="p-3 bg-white rounded-lg border border-gray-200 space-y-1">
              <span className="text-gray-400 text-[10px]">MICROCONTROLLER CHIP</span>
              <div className="flex justify-between font-bold">
                <span className="text-gray-900">{hardware.esp32.chip}</span>
                <span className="text-emerald-500">READY</span>
              </div>
            </div>

            <div className="p-3 bg-white rounded-lg border border-gray-200 space-y-1">
              <span className="text-gray-400 text-[10px]">PROTOCOL / IP</span>
              <div className="flex justify-between font-bold">
                <span className="text-gray-500">{hardware.esp32.protocol}</span>
                <span className="text-gray-500 font-mono text-[10px]">{hardware.esp32.ip_address}</span>
              </div>
            </div>

            <div className="p-3 bg-white rounded-lg border border-gray-200 space-y-2">
              <span className="text-gray-400 text-[10px] block">SENSOR ARRAY TELEMETRY</span>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="flex justify-between bg-gray-50 p-2 rounded">
                  <span className="text-gray-400">Temp:</span>
                  <span className="text-emerald-500 font-bold">LIVE (DHT22)</span>
                </div>
                <div className="flex justify-between bg-gray-50 p-2 rounded">
                  <span className="text-gray-400">Humidity:</span>
                  <span className="text-emerald-500 font-bold">LIVE (DHT22)</span>
                </div>
                <div className="flex justify-between bg-gray-50 p-2 rounded">
                  <span className="text-gray-400">Moisture:</span>
                  <span className="text-gray-500 font-bold">ESTIMATED</span>
                </div>
                <div className="flex justify-between bg-gray-50 p-2 rounded">
                  <span className="text-gray-400">Airflow:</span>
                  <span className="text-amber-500 font-bold">DERIVED</span>
                </div>
              </div>
            </div>

            <div className="p-3 bg-gray-50 rounded-lg border border-gray-200 text-[10px] text-gray-400 space-y-1">
              <span className="text-gray-500 font-bold block">HARDWARE ARCHITECTURE NOTE:</span>
              <p>
                Connected via FastAPI REST API. 1 Physical ESP32 node (₹1,500 budget) proves Zone D while 6 software logical zones maintain the Digital Twin.
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-xl p-5 shadow-sm space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-200">
              <h3 className="text-sm font-bold text-gray-900 font-mono uppercase tracking-wider">
                ZONE D PHYSICAL NODE CONTROLS
              </h3>
              <span className="text-xs font-mono text-gray-500">
                PHYSICAL BAY: <strong className="text-orange-500">{zone.id}</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono">
              <div className="p-4 bg-white rounded-lg border border-gray-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-900">EXHAUST FAN (RELAY)</span>
                  <span
                    className={`px-2.5 py-0.5 rounded text-xs font-bold ${
                      isFanOn
                        ? "bg-emerald-50 text-emerald-500 border border-emerald-200"
                        : "bg-gray-50 text-gray-400"
                    }`}
                  >
                    ● {isFanOn ? "ON (ACTIVE)" : "OFF"}
                  </span>
                </div>
                <div className="text-[11px] text-gray-500">Relay driver on ESP32 GPIO Pin 23</div>
                <div className="flex items-center gap-2 pt-2">
                  <button
                    onClick={() => onControlFan("ON")}
                    disabled={loading || isFanOn}
                    className="flex-1 py-2 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-white text-xs font-bold rounded-lg transition-all"
                  >
                    FAN ON
                  </button>
                  <button
                    onClick={() => onControlFan("OFF")}
                    disabled={loading || !isFanOn}
                    className="flex-1 py-2 bg-gray-100 hover:bg-gray-200 disabled:opacity-40 text-gray-500 text-xs font-bold rounded-lg border border-gray-300 transition-all"
                  >
                    FAN OFF
                  </button>
                </div>
              </div>

              <div className="p-4 bg-white rounded-lg border border-gray-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-900">VENTILATION FLAP (SERVO)</span>
                  <span
                    className={`px-2.5 py-0.5 rounded text-xs font-bold ${
                      isVentOpen
                        ? "bg-emerald-50 text-emerald-500 border border-emerald-200"
                        : "bg-gray-50 text-gray-400"
                    }`}
                  >
                    ● {isVentOpen ? "OPEN (100%)" : "CLOSED (0%)"}
                  </span>
                </div>
                <div className="text-[11px] text-gray-500">Motorized Servo Flap on ESP32 PWM GPIO18</div>
                <div className="flex items-center gap-2 pt-2">
                  <button
                    onClick={() => onControlVent("OPEN")}
                    disabled={loading || isVentOpen}
                    className="flex-1 py-2 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-white text-xs font-bold rounded-lg transition-all"
                  >
                    OPEN VENT
                  </button>
                  <button
                    onClick={() => onControlVent("CLOSED")}
                    disabled={loading || !isVentOpen}
                    className="flex-1 py-2 bg-gray-100 hover:bg-gray-200 disabled:opacity-40 text-gray-500 text-xs font-bold rounded-lg border border-gray-300 transition-all"
                  >
                    CLOSE VENT
                  </button>
                </div>
              </div>
            </div>

            <div className="p-4 bg-white rounded-lg border border-gray-200 space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-gray-900">CLOSED-LOOP INTERVENTION STATE</span>
                {isFanOn || isVentOpen ? (
                  <span className="text-emerald-500 font-bold flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    ● INTERVENTION SUCCESSFUL
                  </span>
                ) : (
                  <span className="text-red-500 font-bold">● PENDING INTERVENTION</span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-gray-50 rounded border border-gray-200 space-y-1">
                  <span className="text-[10px] text-gray-400 uppercase block font-bold">BEFORE ACTION</span>
                  <div className="flex justify-between"><span>Temp:</span><span className="text-gray-500">29.1°C</span></div>
                  <div className="flex justify-between"><span>Humidity:</span><span className="text-red-500">82%</span></div>
                  <div className="flex justify-between"><span>Airflow:</span><span className="text-amber-500">LOW</span></div>
                  <div className="flex justify-between font-bold pt-1 border-t border-gray-200">
                    <span>Spoilage Risk:</span><span className="text-red-500">87%</span>
                  </div>
                </div>

                <div className="p-3 bg-emerald-50 rounded border border-emerald-200 space-y-1">
                  <span className="text-[10px] text-emerald-500 uppercase block font-bold">AFTER ACTION</span>
                  <div className="flex justify-between"><span>Temp:</span><span className="text-emerald-500 font-bold">{zone.temperature_c}°C</span></div>
                  <div className="flex justify-between"><span>Humidity:</span><span className="text-emerald-500 font-bold">{zone.humidity_pct}%</span></div>
                  <div className="flex justify-between"><span>Airflow:</span><span className="text-emerald-500 font-bold">{zone.airflow}</span></div>
                  <div className="flex justify-between font-bold pt-1 border-t border-emerald-200">
                    <span>Spoilage Risk:</span><span className="text-emerald-500 font-bold">{zone.risk_pct}%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-gray-200">
            <button
              onClick={onApplyIntervention}
              className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white font-mono text-xs font-bold rounded-xl shadow-lg active:scale-95"
            >
              EXECUTE COMBINED CLOSED-LOOP INTERVENTION (FAN + VENTILATION)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
