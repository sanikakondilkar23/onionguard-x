import { useState } from "react";
import { HardwareStatus, ZoneData } from "../../data/simulation";
import { statusTone } from "../../data/risk";
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  CardSubtitle,
  PageIntro,
  Progress,
  StatusDot,
} from "../watermelon";
import { IconFan, IconWind } from "../icons";

interface ControlCenterPageProps {
  hardware: HardwareStatus;
  zone: ZoneData;
  zones: ZoneData[];
  selectedZoneId: string;
  onSelectZone: (zoneId: string) => void;
  onControlFan: (state: "ON" | "OFF") => void;
  onControlVent: (state: "OPEN" | "CLOSED") => void;
  onApplyIntervention: () => void;
  loading: boolean;
}

function chamberStatusLine(z: ZoneData): { text: string; cls: string } {
  if (z.risk_pct >= 70) return { text: "Critical conditions — immediate intervention required", cls: "text-critical-600" };
  if (z.humidity_pct >= 75 || z.airflow === "LOW")
    return { text: "High humidity — ventilation recommended", cls: "text-warning-600" };
  if (z.fan_state === "ON") return { text: "Fan active — drying cycle running", cls: "text-success-600" };
  return { text: "Conditions stable — automatic response standing by", cls: "text-charcoal-500" };
}

export default function ControlCenterPage({
  hardware,
  zone,
  zones,
  selectedZoneId,
  onSelectZone,
  onControlFan,
  onControlVent,
  onApplyIntervention,
  loading,
}: ControlCenterPageProps) {
  const [manualMode, setManualMode] = useState(false);
  const isFanOn = zone.fan_state === "ON";
  const isVentOpen = zone.vent_state === "OPEN";
  const ventPosition = hardware.actuators.vent_position_pct;

  return (
    <div className="space-y-9 pb-10 animate-fade-in">
      <PageIntro
        eyebrow="Ventilation"
        meta={
          <Button
            variant={manualMode ? "accent" : "surface"}
            size="sm"
            onClick={() => setManualMode((m) => !m)}
            disabled={!manualMode && loading}
          >
            {manualMode ? "Manual override" : "Automatic mode"}
          </Button>
        }
        title="Direct the physical system"
        lede="Chamber-by-chamber climate state with fan and ventilation flap commands over the facility actuator bridge. In automatic mode the system responds to live thresholds; switch to manual to override for demonstration."
      />

      <div
        className={`rounded-2xl border p-5 flex items-start gap-3.5 transition-colors duration-200 ${
          manualMode ? "bg-warning-50 border-warning-100" : "bg-forest-50 border-forest-100"
        }`}
        role="status"
      >
        <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${manualMode ? "bg-warning-100 text-warning-700" : "bg-forest-100 text-forest-700"}`}>
          {manualMode ? <IconFan width={20} height={20} /> : <IconWind width={20} height={20} />}
        </span>
        <div>
          <div className={`font-display font-semibold text-lg ${manualMode ? "text-warning-800" : "text-forest-800"}`}>
            {manualMode ? "Manual override engaged" : "Automatic mode active"}
          </div>
          <p className={`text-[14px] mt-0.5 ${manualMode ? "text-warning-700" : "text-forest-700"}`}>
            {manualMode
              ? "Commands act immediately and are confirmed by telemetry. Switch back to automatic to restore threshold-driven control."
              : "The system adjusts the fan and ventilation flap from live humidity and temperature thresholds. Manual commands are locked while automatic control is engaged."}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <Card className="lg:col-span-2 self-start">
          <CardHeader>
            <div>
              <CardTitle>Chambers</CardTitle>
              <CardSubtitle>Select a chamber to command it.</CardSubtitle>
            </div>
            <Badge tone="info">{zones.length}</Badge>
          </CardHeader>
          <CardBody className="px-3 pb-3 space-y-1.5">
            {zones.map((z) => {
              const selected = z.id === selectedZoneId;
              const line = chamberStatusLine(z);
              return (
                <button
                  key={z.id}
                  onClick={() => onSelectZone(z.id)}
                  aria-pressed={selected}
                  className={`w-full text-left p-4 rounded-2xl border transition-all duration-150 ${
                    selected
                      ? "border-forest-600 ring-4 ring-forest-600/10 bg-white shadow-card"
                      : "border-transparent bg-cream-50 hover:bg-white hover:border-cream-300"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="flex items-center gap-2">
                      <StatusDot tone={statusTone(z.status)} pulse={z.risk_pct >= 70} />
                      <span className="font-display font-semibold text-[16px] text-charcoal-900">
                        Chamber {z.id.replace("ZONE-", "")}
                      </span>
                      {z.id === "ZONE-D" && <Badge tone="gold">Node</Badge>}
                    </span>
                    <Badge tone={z.fan_state === "ON" ? "success" : "neutral"}>{z.fan_state}</Badge>
                  </div>
                  <div className="flex items-center gap-3 text-[13px] text-charcoal-500 tabular-nums pl-[18px]">
                    <span className="font-semibold text-charcoal-700">{z.temperature_c}°C</span>
                    <span>{z.humidity_pct}% RH</span>
                    <span className="ml-auto">Vent {z.vent_state.toLowerCase()}</span>
                  </div>
                  <p className={`text-[12px] font-semibold mt-1.5 pl-[18px] ${line.cls}`}>{line.text}</p>
                </button>
              );
            })}
          </CardBody>
        </Card>

        <div className="lg:col-span-3 space-y-6">
          <Card>
            <div key={zone.id} className="animate-scale-in">
              <CardHeader>
                <div>
                  <CardTitle>Chamber {zone.id.replace("ZONE-", "")} controls</CardTitle>
                  <CardSubtitle>{chamberStatusLine(zone).text}</CardSubtitle>
                </div>
                <Badge tone={statusTone(zone.status)} dot pulse={zone.risk_pct >= 70}>
                  {zone.status}
                </Badge>
              </CardHeader>

              <CardBody className="space-y-6">
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-cream-100 rounded-xl p-4 border border-cream-200">
                    <span className="text-[12px] font-bold uppercase tracking-wider text-charcoal-500 block">Temperature</span>
                    <span className="font-display font-semibold text-metric text-charcoal-900 tabular-nums block mt-1">
                      {zone.temperature_c}°C
                    </span>
                  </div>
                  <div className="bg-cream-100 rounded-xl p-4 border border-cream-200">
                    <span className="text-[12px] font-bold uppercase tracking-wider text-charcoal-500 block">Humidity</span>
                    <span className={`font-display font-semibold text-metric tabular-nums block mt-1 ${zone.humidity_pct >= 75 ? "text-warning-600" : "text-charcoal-900"}`}>
                      {zone.humidity_pct}%
                    </span>
                  </div>
                  <div className="bg-cream-100 rounded-xl p-4 border border-cream-200">
                    <span className="text-[12px] font-bold uppercase tracking-wider text-charcoal-500 block">Spoilage risk</span>
                    <span className={`font-display font-semibold text-metric tabular-nums block mt-1 ${zone.risk_pct >= 70 ? "text-critical-600" : zone.risk_pct >= 40 ? "text-warning-600" : "text-success-600"}`}>
                      {zone.risk_pct}%
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-2xl border border-cream-300 bg-white p-5">
                    <div className="flex items-center justify-between mb-4">
                      <span className="flex items-center gap-2 text-[14px] font-bold text-charcoal-800">
                        <IconFan width={17} height={17} className="text-forest-700" />
                        Exhaust fan
                      </span>
                      <Badge tone={isFanOn ? "success" : "neutral"} dot pulse={isFanOn}>
                        {zone.fan_state}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        variant={isFanOn ? "primary" : "secondary"}
                        onClick={() => onControlFan("ON")}
                        disabled={!manualMode || loading || isFanOn}
                      >
                        ON
                      </Button>
                      <Button
                        variant={!isFanOn ? "primary" : "secondary"}
                        onClick={() => onControlFan("OFF")}
                        disabled={!manualMode || loading || !isFanOn}
                      >
                        OFF
                      </Button>
                    </div>
                    <p className="text-[12px] text-charcoal-400 mt-3">Single-speed relay · no speed telemetry</p>
                  </div>

                  <div className="rounded-2xl border border-cream-300 bg-white p-5">
                    <div className="flex items-center justify-between mb-4">
                      <span className="flex items-center gap-2 text-[14px] font-bold text-charcoal-800">
                        <IconWind width={17} height={17} className="text-leaf-700" />
                        Ventilation flap
                      </span>
                      <Badge tone={isVentOpen ? "success" : "neutral"}>{zone.vent_state}</Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        variant={isVentOpen ? "primary" : "secondary"}
                        onClick={() => onControlVent("OPEN")}
                        disabled={!manualMode || loading || isVentOpen}
                      >
                        Open
                      </Button>
                      <Button
                        variant={!isVentOpen ? "primary" : "secondary"}
                        onClick={() => onControlVent("CLOSED")}
                        disabled={!manualMode || loading || !isVentOpen}
                      >
                        Close
                      </Button>
                    </div>
                    <div className="mt-3">
                      <div className="flex justify-between text-[12px] font-semibold text-charcoal-500 mb-1">
                        <span>Flap position</span>
                        <span className="tabular-nums">{ventPosition}%</span>
                      </div>
                      <Progress value={ventPosition} tone={isVentOpen ? "success" : "info"} size="sm" />
                    </div>
                  </div>
                </div>

                {!manualMode && (
                  <p className="text-[13px] text-charcoal-500 bg-cream-100 border border-cream-200 rounded-xl px-4 py-3">
                    Automatic control is managing this chamber. Switch to{" "}
                    <button
                      onClick={() => setManualMode(true)}
                      className="font-bold text-forest-700 underline underline-offset-2 decoration-gold-400 hover:text-forest-800"
                    >
                      manual override
                    </button>{" "}
                    to send direct commands.
                  </p>
                )}

                <Button variant="accent" fullWidth size="lg" onClick={onApplyIntervention} disabled={loading}>
                  Run full intervention (fan + ventilation)
                </Button>
              </CardBody>
            </div>
          </Card>

          <Card className="bg-forest-950 bg-grain border-forest-900">
            <CardHeader>
              <div>
                <CardTitle className="!text-cream-50">Hardware bridge</CardTitle>
                <CardSubtitle className="!text-cream-100/50">Sensor node &amp; actuator health</CardSubtitle>
              </div>
              <Badge tone="gold">{hardware.mode}</Badge>
            </CardHeader>
            <CardBody>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[14px]">
                <div className="p-4 rounded-xl bg-forest-900/70 border border-forest-800">
                  <span className="text-[12px] font-bold uppercase tracking-wider text-cream-100/40 block">Microcontroller</span>
                  <div className="flex items-center justify-between mt-1.5 gap-2">
                    <span className="font-semibold text-cream-50 text-[13px] truncate">{hardware.esp32.chip}</span>
                    <Badge tone={hardware.esp32.connected ? "success" : "warning"}>{hardware.esp32.status}</Badge>
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-forest-900/70 border border-forest-800">
                  <span className="text-[12px] font-bold uppercase tracking-wider text-cream-100/40 block">Link</span>
                  <div className="flex items-center justify-between gap-3 mt-1.5">
                    <span className="font-medium text-cream-100/80 text-[13px] truncate">Wi-Fi · HTTP REST</span>
                    <span className="text-[12px] font-semibold text-cream-100/50 whitespace-nowrap">
                      {hardware.esp32.ip_address}
                    </span>
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-forest-900/70 border border-forest-800 sm:col-span-2">
                  <span className="text-[12px] font-bold uppercase tracking-wider text-cream-100/40 block mb-2.5">
                    Actuator state
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[13px]">
                    {[
                      { k: "Fan 01", v: hardware.actuators.fan_01 },
                      { k: "Fan 02", v: hardware.actuators.fan_02 },
                      { k: "Vent", v: hardware.actuators.ventilation },
                      { k: "Mode", v: manualMode ? "MANUAL" : hardware.actuators.control_mode },
                    ].map((s) => (
                      <div key={s.k} className="flex justify-between bg-forest-950/60 rounded-lg px-2.5 py-2">
                        <span className="text-cream-100/45">{s.k}</span>
                        <span className={`font-semibold ${(s.v === "ON" || s.v === "OPEN") ? "text-success-500" : "text-cream-100/80"}`}>
                          {s.v}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <p className="text-[13px] leading-relaxed text-cream-100/40 px-1 pt-3">
                One physical node instruments Chamber D while the environmental model covers all six chambers. Commands
                are logged against the selected chamber through the same bridge.
              </p>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
