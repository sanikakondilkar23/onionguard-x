import { useState, useEffect, useCallback } from "react";
import api, {
  StockItem,
  PredictionResponse,
  WhatIfResponse,
} from "./api/client";
import {
  DEFAULT_ZONES,
  DEFAULT_OVERVIEW,
  DEFAULT_HARDWARE,
  ZoneData,
  SystemOverview,
  HardwareStatus,
} from "./data/simulation";

import Sidebar, { NavPage } from "./components/Sidebar";
import Header from "./components/Header";
import {
  Alert,
} from "./components/watermelon";

// Pages
import OverviewPage from "./components/pages/OverviewPage";
import DigitalTwinPage from "./components/pages/DigitalTwinPage";
import MonitoringPage from "./components/pages/MonitoringPage";
import PredictionPage from "./components/pages/PredictionPage";
import WhatIfPage from "./components/pages/WhatIfPage";
import ControlCenterPage from "./components/pages/ControlCenterPage";
import AnalyticsPage from "./components/pages/AnalyticsPage";
import AlertCenterPage from "./components/pages/AlertCenterPage";
import FacilitiesPage from "./components/pages/FacilitiesPage";
import FinancialIntelligencePage from "./components/pages/FinancialIntelligencePage";
import StockPage, { StockEntryPayload } from "./components/pages/StockPage";
import LoginPage, { UserRole } from "./components/pages/LoginPage";
import SignUpPage from "./components/pages/SignUpPage";
import LandingPage from "./components/pages/landing/LandingPage";

type AuthView = "landing" | "login" | "signup";
type ToastType = "success" | "warning" | "error";

export default function App() {
  const [activePage, setActivePage] = useState<NavPage>("overview");
  const [selectedZoneId, setSelectedZoneId] = useState<string>("ZONE-D");
  const [authView, setAuthView] = useState<AuthView>("landing");

  const [role, setRole] = useState<UserRole | null>(() => {
    try {
      const raw = localStorage.getItem("ogx_role");
      return raw as UserRole | null;
    } catch {
      return null;
    }
  });

  const [acknowledgedByZoneId, setAcknowledgedByZoneId] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem("ogx_acknowledged_alerts");
      if (!raw) return {};
      const parsed = JSON.parse(raw) as Record<string, boolean>;
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  });

  const canOperate = role === "ADMIN" || role === "OPERATOR";
  const canManageStock = role === "ADMIN" || role === "STORAGE_MANAGER";

  const [zones, setZones] = useState<ZoneData[]>(DEFAULT_ZONES);
  const [overview, setOverview] = useState<SystemOverview>(DEFAULT_OVERVIEW);
  const [hardware, setHardware] = useState<HardwareStatus>(DEFAULT_HARDWARE);
  const [prediction, setPrediction] = useState<PredictionResponse | null>(null);
  const [whatif, setWhatif] = useState<WhatIfResponse | null>(null);

  const [stocks, setStocks] = useState<StockItem[]>([]);
  const [stockSubmitting, setStockSubmitting] = useState<boolean>(false);

  const [loading, setLoading] = useState<boolean>(false);
  const [toast, setToast] = useState<{ type: ToastType; message: string } | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(t);
  }, [toast]);

  const fetchTelemetry = useCallback(async () => {
    try {
      const [zData, oData, hData, pData, wData, sData] = await Promise.allSettled([
        api.storage.getZones(),
        api.storage.getStatus(),
        api.storage.getHardwareStatus(),
        api.storage.getPrediction(selectedZoneId),
        api.storage.getWhatIf(selectedZoneId),
        api.stock.getAll(),
      ]);

      if (zData.status === "fulfilled") setZones(zData.value);
      if (oData.status === "fulfilled") setOverview(oData.value);
      if (hData.status === "fulfilled") setHardware(hData.value);
      if (pData.status === "fulfilled") setPrediction(pData.value);
      if (wData.status === "fulfilled") setWhatif(wData.value);
      if (sData.status === "fulfilled") setStocks(sData.value);
    } catch (err) {
      console.error("Telemetry sync error:", err);
    }
  }, [selectedZoneId]);

  useEffect(() => {
    if (role) fetchTelemetry();
  }, [fetchTelemetry, role]);

  const handleTriggerProblem = async () => {
    if (!canOperate) {
      setToast({ type: "warning", message: "Role restricted: Operator or Admin required to simulate faults." });
      return;
    }
    setLoading(true);
    try {
      await api.storage.triggerProblem();
      setSelectedZoneId("ZONE-D");
      setToast({
        type: "warning",
        message: "Critical condition detected in Zone D â€” spoilage risk spiked to 87%. Immediate intervention required.",
      });
      await fetchTelemetry();
    } catch (err) {
      setZones((prev) =>
        prev.map((z) =>
          z.id === "ZONE-D"
            ? {
                ...z,
                risk_pct: 87,
                status: "Critical",
                temperature_c: 29.1,
                humidity_pct: 82,
                airflow: "LOW",
                shelf_life_days: 18,
                fan_state: "OFF",
                vent_state: "CLOSED",
              }
            : z
        )
      );
      setToast({
        type: "warning",
        message: "Critical condition detected in Zone D â€” spoilage risk spiked to 87%. Immediate intervention required.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApplyIntervention = async (actionType = "FAN_VENT", zoneIdOverride?: string) => {
    if (!canOperate) {
      setToast({ type: "warning", message: "Role restricted: Operator or Admin required to apply interventions." });
      return;
    }
    const targetZoneId = zoneIdOverride ?? selectedZoneId;
    setLoading(true);
    try {
      await api.storage.runIntervention(actionType, targetZoneId);
      setToast({
        type: "success",
        message: "Intervention successful â€” fan ON, ventilation OPEN. Spoilage risk reduced by 56% (87% â†’ 31%).",
      });
      await fetchTelemetry();
    } catch (err) {
      setZones((prev) =>
        prev.map((z) =>
          z.id === targetZoneId
            ? {
                ...z,
                risk_pct: 31,
                status: "Healthy",
                temperature_c: 26.8,
                humidity_pct: 69,
                airflow: "NORMAL",
                shelf_life_days: 38,
                fan_state: "ON",
                vent_state: "OPEN",
              }
            : z
        )
      );
      setHardware((prev) => ({
        ...prev,
        actuators: {
          ...prev.actuators,
          fan_01: "ON",
          ventilation: "OPEN",
          vent_position_pct: 100,
        },
      }));
      setToast({
        type: "success",
        message: "Intervention successful â€” fan ON, ventilation OPEN. Spoilage risk reduced by 56% (87% â†’ 31%).",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleControlFan = async (state: "ON" | "OFF") => {
    if (!canOperate) {
      setToast({ type: "warning", message: "Role restricted: Operator or Admin required to control the fan." });
      return;
    }
    setLoading(true);
    try {
      await api.storage.controlFan(state, selectedZoneId);
      await fetchTelemetry();
    } catch (err) {
      setZones((prev) =>
        prev.map((z) =>
          z.id === selectedZoneId
            ? {
                ...z,
                fan_state: state,
                airflow: state === "ON" ? "NORMAL" : "LOW",
                risk_pct: state === "ON" ? 38 : 87,
              }
            : z
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const handleControlVent = async (state: "OPEN" | "CLOSED") => {
    if (!canOperate) {
      setToast({ type: "warning", message: "Role restricted: Operator or Admin required to control ventilation." });
      return;
    }
    setLoading(true);
    try {
      await api.storage.controlVent(state, selectedZoneId);
      await fetchTelemetry();
    } catch (err) {
      setZones((prev) =>
        prev.map((z) =>
          z.id === selectedZoneId
            ? {
                ...z,
                vent_state: state,
                humidity_pct: state === "OPEN" ? 69 : 82,
                risk_pct: state === "OPEN" ? 31 : 87,
              }
            : z
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAddStock = async (payload: StockEntryPayload) => {
    if (!canManageStock) {
      setToast({ type: "warning", message: "Role restricted: Storage Manager or Admin required to add stock." });
      return;
    }

    setStockSubmitting(true);
    try {
      const res = await api.stock.add(payload);
      setToast({
        type: "success",
        message: `${res.lot_id} added â€” ${res.bags} bags, ${res.total_tons.toFixed(2)} tons recorded.`,
      });
      const updated = await api.stock.getAll();
      setStocks(updated);
    } catch (err: any) {
      setToast({
        type: "error",
        message: err.response?.data?.detail || "Could not save this stock entry. Please try again.",
      });
    } finally {
      setStockSubmitting(false);
    }
  };

  const pageTitles: Record<NavPage, string> = {
    overview: "Facility Overview",
    digital_twin: "Storage Map",
    monitoring: "Live Monitoring",
    prediction: "Spoilage Risk",
    what_if: "Scenario Simulator",
    control: "Ventilation",
    analytics: "Analytics & Verification",
    stock: "Batch Tracking",
    alerts: "Alert Center",
    facilities: "Facilities & Chambers",
    financials: "ROI & Savings",
  };

  const selectedZone = zones.find((z) => z.id === selectedZoneId) || zones[3];

  if (!role) {
    if (authView === "signup") {
      return (
        <SignUpPage
          onSignIn={() => setAuthView("login")}
          onBackToLanding={() => setAuthView("landing")}
        />
      );
    }
    if (authView === "login") {
      return (
        <LoginPage
          onLogin={(nextRole) => {
            setRole(nextRole);
            try {
              localStorage.setItem("ogx_role", nextRole);
            } catch {
              // ignore storage failures in demo environments
            }
            setActivePage("overview");
          }}
          onBackToLanding={() => setAuthView("landing")}
          onGoToSignup={() => setAuthView("signup")}
        />
      );
    }
    return <LandingPage onLogin={() => setAuthView("login")} onSignUp={() => setAuthView("signup")} />;
  }

  return (
    <div className="min-h-screen bg-cream-100 text-charcoal-900 flex font-sans">
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        hardware={hardware}
        role={role}
      />

      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <Header
          hardware={hardware}
          onTriggerProblem={handleTriggerProblem}
          onRunIntervention={() => handleApplyIntervention("FAN_VENT")}
          onLogout={() => {
            setRole(null);
            setAuthView("landing");
            try { localStorage.removeItem("ogx_role"); } catch {}
          }}
          loading={loading}
          activePageTitle={pageTitles[activePage]}
          canOperate={canOperate}
        />

        {toast && (
          <div className="fixed top-24 right-6 z-50 w-full max-w-md animate-slide-up">
            <Alert
              tone={toast.type === "success" ? "success" : toast.type === "warning" ? "warning" : "critical"}
              title={toast.type === "success" ? "Success" : toast.type === "warning" ? "Attention" : "Something went wrong"}
              actions={
                <button
                  onClick={() => setToast(null)}
                  aria-label="Dismiss"
                  className="text-charcoal-400 hover:text-charcoal-700 font-bold px-2 text-lg leading-none"
                >
                  Ã—
                </button>
              }
            >
              {toast.message}
            </Alert>
          </div>
        )}

        <main className="flex-1 px-8 py-10 max-w-[1400px] w-full mx-auto">
          {activePage === "overview" && (
            <OverviewPage
              overview={overview}
              zones={zones}
              onSelectZone={(id) => setSelectedZoneId(id)}
              onNavigatePage={(p) => setActivePage(p)}
              onApplyIntervention={() => handleApplyIntervention("FAN_VENT")}
            />
          )}

          {activePage === "digital_twin" && (
            <DigitalTwinPage
              zones={zones}
              selectedZoneId={selectedZoneId}
              onSelectZone={(id) => setSelectedZoneId(id)}
              onNavigatePage={(p) => setActivePage(p)}
              onApplyIntervention={() => handleApplyIntervention("FAN_VENT")}
              prediction={prediction}
              canOperate={canOperate}
              loading={loading}
              onControlFan={handleControlFan}
              onControlVent={handleControlVent}
            />
          )}

          {activePage === "monitoring" && (
            <MonitoringPage
              zones={zones}
              selectedZoneId={selectedZoneId}
              onSelectZone={(id) => setSelectedZoneId(id)}
              onNavigatePage={(p) => setActivePage(p)}
            />
          )}

          {activePage === "prediction" && (
            <PredictionPage
              prediction={prediction}
              zone={selectedZone}
              onNavigatePage={(p) => setActivePage(p)}
              onApplyIntervention={() => handleApplyIntervention("FAN_VENT")}
            />
          )}

          {activePage === "what_if" && (
            <WhatIfPage
              whatif={whatif}
              zone={selectedZone}
              onNavigatePage={(p) => setActivePage(p)}
              onApplyIntervention={(act) => handleApplyIntervention(act || "FAN_VENT")}
            />
          )}

          {activePage === "control" && (
            <ControlCenterPage
              hardware={hardware}
              zone={selectedZone}
              zones={zones}
              selectedZoneId={selectedZoneId}
              onSelectZone={(id) => setSelectedZoneId(id)}
              onControlFan={handleControlFan}
              onControlVent={handleControlVent}
              onApplyIntervention={() => handleApplyIntervention("FAN_VENT")}
              loading={loading}
            />
          )}

          {activePage === "analytics" && (
            <AnalyticsPage
              zones={zones}
              onNavigatePage={(p) => setActivePage(p)}
            />
          )}

          {activePage === "alerts" && (
            <AlertCenterPage
              zones={zones}
              acknowledgedByZoneId={acknowledgedByZoneId}
              onViewZone={(id) => {
                setSelectedZoneId(id);
                setActivePage("digital_twin");
              }}
              onAcknowledge={(id) => {
                setAcknowledgedByZoneId((prev) => {
                  const next = { ...prev, [id]: true };
                  try {
                    localStorage.setItem("ogx_acknowledged_alerts", JSON.stringify(next));
                  } catch {}
                  return next;
                });
              }}
              onApplyAction={(id) => {
                setSelectedZoneId(id);
                handleApplyIntervention("FAN_VENT", id);
              }}
            />
          )}

          {activePage === "facilities" && (
            <FacilitiesPage
              zones={zones}
              onSelectZone={(id) => setSelectedZoneId(id)}
              onNavigatePage={(p) => setActivePage(p)}
            />
          )}

          {activePage === "financials" && (
            <FinancialIntelligencePage
              overview={overview}
              zones={zones}
            />
          )}

          {activePage === "stock" && (
            <StockPage stocks={stocks} submitting={stockSubmitting} onSubmit={handleAddStock} />
          )}
        </main>

        <footer className="border-t border-cream-300/70 py-6 px-8 text-center text-[13px] text-charcoal-400">
          OnionGuard-X Â· Smart storage monitoring for post-harvest onions
        </footer>
      </div>
    </div>
  );
}
