import { useState, useEffect, useCallback, useMemo } from "react";
import api, { StockItem } from "./api/client";
import {
  DEFAULT_ZONES,
  DEFAULT_OVERVIEW,
  DEFAULT_HARDWARE,
  ZoneData,
  SystemOverview,
  HardwareStatus,
  warehouseForZone,
  roomLabel,
} from "./data/simulation";
import { buildDerivedAlertForZone, getAlertLevel } from "./data/alerting";
import {
  BatchOverrides,
  applyBatchOverrides,
  enrichZonesWithBatches,
  loadBatchOverrides,
  saveBatchOverrides,
} from "./data/batches";
import { useAlertSession } from "./hooks/useAlertSession";
import { useHashRoute } from "./hooks/useHashRoute";
import { clearSessionScroll, useSessionScroll } from "./hooks/useSessionScroll";
import { AuthProvider, useAuth } from "./auth";
import type { UserRole } from "./auth/types";
import type { NotificationItem } from "./components/NotificationBell";

import Sidebar, { NavPage } from "./components/Sidebar";
import Header from "./components/Header";
import { Alert } from "./components/watermelon";

// Pages
import OverviewPage from "./components/pages/OverviewPage";
import DigitalTwinPage from "./components/pages/DigitalTwinPage";
import MonitoringPage from "./components/pages/MonitoringPage";
import ControlCenterPage from "./components/pages/ControlCenterPage";
import FacilitiesPage from "./components/pages/FacilitiesPage";
import StockPage, { StockEntryPayload, BatchPatch } from "./components/pages/StockPage";
import LoginPage from "./components/pages/LoginPage";
import SignUpPage from "./components/pages/SignUpPage";
import LandingPage from "./components/pages/landing/LandingPage";

type ToastType = "success" | "warning" | "error";

const pageTitles: Record<NavPage, string> = {
  overview: "Facility Overview",
  digital_twin: "Storage Map",
  monitoring: "Live Monitoring",
  control: "Ventilation",
  stock: "Batch Tracking",
  facilities: "Warehouses & Rooms",
};

// ── Auth-gated routing ────────────────────────────────────────────────────────

function AuthGate() {
  const { user, isAuthenticated, isLoading, isDemo, logout } = useAuth();
  const [publicView, setPublicView] = useState<"landing" | "login" | "signup">("landing");

  if (isLoading) {
    return (
      <div className="min-h-screen bg-cream-100 flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-forest-700 animate-pulse" />
          <p className="text-[14px] font-semibold text-charcoal-500">Loading…</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    if (publicView === "signup") {
      return <SignUpPage onSignIn={() => setPublicView("login")} onBackToLanding={() => setPublicView("landing")} />;
    }
    if (publicView === "login") {
      return (
        <LoginPage
          onGoToSignup={() => setPublicView("signup")}
          onBackToLanding={() => setPublicView("landing")}
        />
      );
    }
    return <LandingPage onLogin={() => setPublicView("login")} onSignUp={() => setPublicView("signup")} />;
  }

  return <AppShell isDemo={isDemo} onLogout={logout} role={user!.role} />;
}

// ── Main authenticated shell ──────────────────────────────────────────────────

function AppShell({ isDemo, onLogout, role }: { isDemo: boolean; onLogout: () => void; role: UserRole }) {
  const [activePage, navigate] = useHashRoute();

  // Selected room persists across navigation and reloads (Warehouse → Room context).
  const [selectedZoneId, setSelectedZoneId] = useState<string>(() => {
    try {
      return sessionStorage.getItem("ogx_selected_zone") || "ZONE-D";
    } catch {
      return "ZONE-D";
    }
  });
  const selectZone = useCallback((id: string) => {
    setSelectedZoneId(id);
    try {
      sessionStorage.setItem("ogx_selected_zone", id);
    } catch {}
  }, []);

  // Restore scroll position when switching pages (browser Back/Forward included).
  useSessionScroll(activePage);

  const handleLogout = useCallback(() => {
    clearSessionScroll();
    onLogout();
  }, [onLogout]);

  const canOperate = role === "ADMIN" || role === "OPERATOR";
  const canManageStock = role === "ADMIN" || role === "STORAGE_MANAGER";

  const [zones, setZones] = useState<ZoneData[]>(DEFAULT_ZONES);
  const [overview, setOverview] = useState<SystemOverview>(DEFAULT_OVERVIEW);
  const [hardware, setHardware] = useState<HardwareStatus>(DEFAULT_HARDWARE);

  const [stocks, setStocks] = useState<StockItem[]>([]);
  const [stockSubmitting, setStockSubmitting] = useState<boolean>(false);
  const [batchOverrides, setBatchOverrides] = useState<BatchOverrides>(() => loadBatchOverrides());

  const mutateBatchOverrides = (fn: (prev: BatchOverrides) => BatchOverrides) =>
    setBatchOverrides((prev) => {
      const next = fn(prev);
      saveBatchOverrides(next);
      return next;
    });

  const batches = useMemo(() => applyBatchOverrides(stocks, batchOverrides), [stocks, batchOverrides]);
  const displayZones = useMemo(() => enrichZonesWithBatches(zones, batches), [zones, batches]);

  const [loading, setLoading] = useState<boolean>(false);
  const [toast, setToast] = useState<{ type: ToastType; message: string } | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(t);
  }, [toast]);

  const fetchTelemetry = useCallback(async () => {
    try {
      const [zData, oData, hData, sData] = await Promise.allSettled([
        api.storage.getZones(),
        api.storage.getStatus(),
        api.storage.getHardwareStatus(),
        api.stock.getAll(),
      ]);
      if (zData.status === "fulfilled") setZones(zData.value);
      if (oData.status === "fulfilled") setOverview(oData.value);
      if (hData.status === "fulfilled") setHardware(hData.value);
      if (sData.status === "fulfilled") setStocks(sData.value);
    } catch (err) {
      console.error("Telemetry sync error:", err);
    }
  }, []);

  useEffect(() => {
    fetchTelemetry();
    const id = setInterval(fetchTelemetry, 15_000);
    return () => clearInterval(id);
  }, [fetchTelemetry]);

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
            ? { ...z, fan_state: state, airflow: state === "ON" ? "NORMAL" : "LOW", risk_pct: state === "ON" ? 38 : 87 }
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
            ? { ...z, vent_state: state, humidity_pct: state === "OPEN" ? 69 : 82, risk_pct: state === "OPEN" ? 31 : 87 }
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
    const meta = { zone_id: payload.zone_id, onion_type: payload.onion_type };
    try {
      const res = await api.stock.add(payload);
      mutateBatchOverrides((prev) => ({ ...prev, [res.id]: { ...prev[res.id], ...meta } }));
      setToast({
        type: "success",
        message: `${res.lot_id} added — ${res.bags} bags, ${res.total_tons.toFixed(2)} tons recorded.`,
      });
      const updated = await api.stock.getAll();
      setStocks(updated);
    } catch (err: any) {
      // Backend unreachable — keep a local, clearly-marked record so room
      // quantities on this device stay consistent.
      const id = `local-${Date.now()}`;
      const totalKg = Math.round(payload.bags * payload.weight_per_bag_kg * 100) / 100;
      const localRecord: StockItem = {
        id,
        lot_id:
          payload.lot_id ||
          `LOT-LOCAL-${new Date().getFullYear()}-${String(Object.keys(batchOverrides).length + 1).padStart(3, "0")}`,
        source: payload.source,
        bags: payload.bags,
        weight_per_bag_kg: payload.weight_per_bag_kg,
        total_kg: totalKg,
        total_tons: Math.round((totalKg / 1000) * 1000) / 1000,
        status: "Active",
        created_at: new Date().toISOString(),
        synced: false,
      };
      mutateBatchOverrides((prev) => ({ ...prev, [id]: { ...meta, created: localRecord } }));
      setToast({
        type: "warning",
        message: `${localRecord.lot_id} saved locally (backend unreachable). Room quantities stay in sync on this device.`,
      });
    } finally {
      setStockSubmitting(false);
    }
  };

  const handleUpdateBatch = (id: string, patch: BatchPatch) => {
    if (!canManageStock) {
      setToast({ type: "warning", message: "Role restricted: Storage Manager or Admin required to edit stock." });
      return;
    }
    mutateBatchOverrides((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        onion_type: patch.onion_type ?? prev[id]?.onion_type,
        zone_id: patch.zone_id ?? prev[id]?.zone_id,
        patch: {
          ...prev[id]?.patch,
          source: patch.source,
          bags: patch.bags,
          weight_per_bag_kg: patch.weight_per_bag_kg,
          total_kg: patch.total_kg,
          total_tons: patch.total_tons,
        },
      },
    }));
    setToast({ type: "success", message: "Batch updated — room quantities recalculated." });
  };

  const handleDeleteBatch = (id: string) => {
    if (!canManageStock) {
      setToast({ type: "warning", message: "Role restricted: Storage Manager or Admin required to remove stock." });
      return;
    }
    mutateBatchOverrides((prev) => ({
      ...prev,
      [id]: { ...prev[id], deleted: true },
    }));
    setToast({ type: "success", message: "Batch removed — room quantities recalculated." });
  };

  // ── Notifications ─────────────────────────────────────────────────────────

  const session = useAlertSession(displayZones);

  const [acknowledgedByZoneId, setAcknowledgedByZoneId] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem("ogx_acknowledged_alerts");
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  });

  const acknowledgeNotification = useCallback((zoneId: string) => {
    setAcknowledgedByZoneId((prev) => {
      const next = { ...prev, [zoneId]: true };
      try {
        localStorage.setItem("ogx_acknowledged_alerts", JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const notifications = useMemo<NotificationItem[]>(() => {
    const activeItems: NotificationItem[] = displayZones
      .map((z) => ({ z, alert: buildDerivedAlertForZone(z) }))
      .filter(({ alert }) => getAlertLevel(alert.risk_pct) !== "NORMAL")
      .map(({ z, alert }) => ({
        zoneId: z.id,
        warehouse: warehouseForZone(z.id),
        room: roomLabel(z.id),
        level: alert.level === "CRITICAL" ? ("CRITICAL" as const) : ("WARNING" as const),
        problem: alert.problem,
        recommendedAction: alert.recommended_action,
        riskPct: alert.risk_pct,
        timestamp: session[z.id]?.firstSeen ?? Date.now(),
        acknowledged: !!acknowledgedByZoneId[z.id],
      }))
      .sort((a, b) => b.riskPct - a.riskPct);

    const resolvedItems: NotificationItem[] = Object.values(session)
      .filter(
        (r) =>
          r.resolvedAt !== undefined &&
          getAlertLevel(displayZones.find((z) => z.id === r.zoneId)?.risk_pct ?? 0) === "NORMAL"
      )
      .sort((a, b) => (b.resolvedAt ?? 0) - (a.resolvedAt ?? 0))
      .slice(0, 3)
      .map((r) => ({
        zoneId: r.zoneId,
        warehouse: warehouseForZone(r.zoneId),
        room: roomLabel(r.zoneId),
        level: "RESOLVED" as const,
        problem: "Conditions returned to normal.",
        recommendedAction: "",
        riskPct: 0,
        timestamp: r.resolvedAt!,
        acknowledged: true,
      }));

    const rank = { CRITICAL: 0, WARNING: 1, RESOLVED: 2 } as const;
    return [...activeItems, ...resolvedItems].sort((a, b) => rank[a.level] - rank[b.level]);
  }, [displayZones, session, acknowledgedByZoneId]);

  const selectedZone = displayZones.find((z) => z.id === selectedZoneId) || displayZones[3];

  return (
    <div className="min-h-screen bg-cream-100 text-charcoal-900 flex font-sans">
      <Sidebar activePage={activePage} setActivePage={navigate} role={role} />

      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <Header
          activePageTitle={pageTitles[activePage]}
          notifications={notifications}
          onAcknowledgeNotification={acknowledgeNotification}
          onViewFanSettings={(id) => {
            selectZone(id);
            navigate("control");
          }}
        />

        {isDemo && (
          <div className="bg-warning-50 border-b border-warning-100 px-8 py-2 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-warning-500 animate-pulse" />
            <span className="text-[13px] font-bold text-warning-700">
              Demo mode — not real authentication. Sign in with a real account for full security.
            </span>
            <button
              onClick={handleLogout}
              className="ml-auto text-[13px] font-bold text-warning-700 underline hover:text-warning-800"
            >
              Exit demo
            </button>
          </div>
        )}

        {toast && (
          <div className="fixed top-24 right-6 z-50 w-full max-w-md animate-slide-up">
            <Alert
              tone={toast.type === "success" ? "success" : toast.type === "warning" ? "warning" : "critical"}
              title={
                toast.type === "success" ? "Success" : toast.type === "warning" ? "Attention" : "Something went wrong"
              }
              actions={
                <button
                  onClick={() => setToast(null)}
                  aria-label="Dismiss"
                  className="text-charcoal-400 hover:text-charcoal-700 font-bold px-2 text-lg leading-none"
                >
                  ×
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
              zones={displayZones}
              onSelectZone={selectZone}
              onNavigatePage={navigate}
            />
          )}

          {activePage === "digital_twin" && (
            <DigitalTwinPage
              zones={displayZones}
              selectedZoneId={selectedZoneId}
              onSelectZone={selectZone}
              canOperate={canOperate}
              loading={loading}
              onControlFan={handleControlFan}
              onControlVent={handleControlVent}
            />
          )}

          {activePage === "monitoring" && (
            <MonitoringPage
              zones={displayZones}
              selectedZoneId={selectedZoneId}
              onSelectZone={selectZone}
              onNavigatePage={navigate}
            />
          )}

          {activePage === "control" && (
            <ControlCenterPage
              hardware={hardware}
              zone={selectedZone}
              zones={displayZones}
              selectedZoneId={selectedZoneId}
              onSelectZone={selectZone}
              onControlFan={handleControlFan}
              onControlVent={handleControlVent}
              loading={loading}
            />
          )}

          {activePage === "facilities" && (
            <FacilitiesPage
              zones={displayZones}
              onSelectZone={selectZone}
              onNavigatePage={navigate}
            />
          )}

          {activePage === "stock" && (
            <StockPage
              batches={batches}
              submitting={stockSubmitting}
              canManage={canManageStock}
              onSubmit={handleAddStock}
              onUpdate={handleUpdateBatch}
              onDelete={handleDeleteBatch}
            />
          )}
        </main>

        <footer className="border-t border-cream-300/70 py-6 px-8 text-center text-[13px] text-charcoal-400">
          OnionGuard-X · Smart storage monitoring for post-harvest onions
        </footer>
      </div>
    </div>
  );
}

// ── Root ──────────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <AuthProvider>
      <AuthGate />
    </AuthProvider>
  );
}
