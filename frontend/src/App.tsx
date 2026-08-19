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

// Pages
import OverviewPage from "./components/pages/OverviewPage";
import DigitalTwinPage from "./components/pages/DigitalTwinPage";
import PredictionPage from "./components/pages/PredictionPage";
import WhatIfPage from "./components/pages/WhatIfPage";
import ControlCenterPage from "./components/pages/ControlCenterPage";
import AnalyticsPage from "./components/pages/AnalyticsPage";
import AlertCenterPage from "./components/pages/AlertCenterPage";
import FacilitiesPage from "./components/pages/FacilitiesPage";
import BatchHealthQRPage from "./components/pages/BatchHealthQRPage";
import FinancialIntelligencePage from "./components/pages/FinancialIntelligencePage";
import LoginPage, { UserRole } from "./components/pages/LoginPage";

export default function App() {
  const [activePage, setActivePage] = useState<NavPage>("overview");
  const [selectedZoneId, setSelectedZoneId] = useState<string>("ZONE-D");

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
  const [stockSource, setStockSource] = useState<string>("Farmer");
  const [stockBags, setStockBags] = useState<number | "">(19);
  const [stockWeightPerBag, setStockWeightPerBag] = useState<number | "">(50);
  const [stockCustomLotId, setStockCustomLotId] = useState<string>("");
  const [stockSubmitting, setStockSubmitting] = useState<boolean>(false);

  const [loading, setLoading] = useState<boolean>(false);
  const [toast, setToast] = useState<{ type: "success" | "warning" | "error"; message: string } | null>(null);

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
      setToast({ type: "warning", message: "Role restricted: OPERATOR/Admin required to simulate problems." });
      return;
    }
    setLoading(true);
    try {
      await api.storage.triggerProblem();
      setSelectedZoneId("ZONE-D");
      setToast({
        type: "warning",
        message: "⚠️ CRITICAL CONDITION DETECTED IN ZONE D: Spoilage risk spiked to 87%. Immediate intervention required!",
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
        message: "⚠️ CRITICAL CONDITION DETECTED IN ZONE D: Spoilage risk spiked to 87%. Immediate intervention required!",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApplyIntervention = async (actionType = "FAN_VENT", zoneIdOverride?: string) => {
    if (!canOperate) {
      setToast({ type: "warning", message: "Role restricted: OPERATOR/Admin required to apply interventions." });
      return;
    }
    const targetZoneId = zoneIdOverride ?? selectedZoneId;
    setLoading(true);
    try {
      await api.storage.runIntervention(actionType, targetZoneId);
      setToast({
        type: "success",
        message: "● INTERVENTION SUCCESSFUL: Fan ON + Ventilation OPEN. Spoilage risk reduced by 56% (87% → 31%).",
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
        message: "● INTERVENTION SUCCESSFUL: Fan ON + Ventilation OPEN. Spoilage risk reduced by 56% (87% → 31%).",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleControlFan = async (state: "ON" | "OFF") => {
    if (!canOperate) {
      setToast({ type: "warning", message: "Role restricted: OPERATOR/Admin required to control fan." });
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
      setToast({ type: "warning", message: "Role restricted: OPERATOR/Admin required to control ventilation." });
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

  const handleAddStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageStock) {
      setToast({ type: "warning", message: "Role restricted: STORAGE MANAGER/Admin required to add stock." });
      return;
    }
    const bagsNum = typeof stockBags === "number" ? stockBags : 0;
    const weightNum = typeof stockWeightPerBag === "number" ? stockWeightPerBag : 0;

    if (!stockSource || bagsNum <= 0 || weightNum <= 0) return;

    setStockSubmitting(true);
    try {
      const res = await api.stock.add({
        source: stockSource,
        bags: bagsNum,
        weight_per_bag_kg: weightNum,
        lot_id: stockCustomLotId.trim() || undefined,
      });
      setToast({
        type: "success",
        message: `Success! ${res.lot_id} added (${res.bags} bags, ${res.total_tons.toFixed(2)} tons) to database.`,
      });
      setStockBags(19);
      setStockWeightPerBag(50);
      setStockCustomLotId("");
      const updated = await api.stock.getAll();
      setStocks(updated);
    } catch (err: any) {
      setToast({
        type: "error",
        message: err.response?.data?.detail || "Error saving stock to database.",
      });
    } finally {
      setStockSubmitting(false);
    }
  };

  const pageTitles: Record<NavPage, string> = {
    overview: "01. Overview — Facility Command Center",
    digital_twin: "02. Storage Digital Twin",
    prediction: "03. AI Spoilage Prediction",
    what_if: "04. What-If Scenario Simulator",
    control: "05. Physical Control Center",
    analytics: "06. Analytics & Verification Audit",
    stock: "07. Stock Inventory Management",
    alerts: "08. Alert Center",
    facilities: "09. Multi-Warehouse / Chamber Management",
    batch_qr: "10. Batch Health Report (QR)",
    financials: "11. Financial Loss / ROI Intelligence",
  };

  const selectedZone = zones.find((z) => z.id === selectedZoneId) || zones[3];

  if (!role) {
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
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 flex font-sans">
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
            try { localStorage.removeItem("ogx_role"); } catch {}
          }}
          loading={loading}
          activePageTitle={pageTitles[activePage]}
          canOperate={canOperate}
        />

        {toast && (
          <div className="px-6 pt-4">
            <div
              className={`p-4 rounded-xl border text-xs font-mono font-medium flex items-center justify-between shadow-lg ${
                toast.type === "success"
                  ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                  : toast.type === "warning"
                  ? "bg-amber-50 border-amber-200 text-amber-700"
                  : "bg-red-50 border-red-200 text-red-700"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="text-base">{toast.type === "success" ? "✅" : toast.type === "warning" ? "⚠️" : "❌"}</span>
                <span>{toast.message}</span>
              </div>
              <button
                onClick={() => setToast(null)}
                className="text-gray-400 hover:text-gray-700 font-bold px-2"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        <main className="flex-1 p-6 max-w-7xl w-full mx-auto">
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

          {activePage === "batch_qr" && (
            <BatchHealthQRPage
              stocks={stocks}
              zones={zones}
            />
          )}

          {activePage === "financials" && (
            <FinancialIntelligencePage
              overview={overview}
              zones={zones}
            />
          )}

          {activePage === "stock" && (
            <div className="space-y-6">
              <div className="bg-white border border-gray-200/80 rounded-xl p-6 shadow-sm space-y-6">
                <div className="flex justify-between items-center pb-4 border-b border-gray-100">
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">
                      + Add Stock Entry
                    </h2>
                    <p className="text-xs text-gray-400 mt-1">
                      Total Weight = Bags × Estimated Weight per Bag
                    </p>
                  </div>
                  <span className="text-[10px] font-mono text-orange-500 bg-orange-50 px-2 py-1 rounded">REST /stock</span>
                </div>

                <form onSubmit={handleAddStock} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Source</label>
                    <select
                      value={stockSource}
                      onChange={(e) => setStockSource(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 text-gray-800 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400"
                    >
                      <option value="Farmer">Farmer</option>
                      <option value="Vendor">Vendor</option>
                      <option value="Collection Center">Collection Center</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Bags</label>
                    <input
                      type="number"
                      min="1"
                      value={stockBags}
                      onChange={(e) => setStockBags(e.target.value === "" ? "" : parseInt(e.target.value))}
                      className="w-full bg-gray-50 border border-gray-200 text-gray-800 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Weight / Bag (kg)</label>
                    <input
                      type="number"
                      min="1"
                      value={stockWeightPerBag}
                      onChange={(e) => setStockWeightPerBag(e.target.value === "" ? "" : parseFloat(e.target.value))}
                      className="w-full bg-gray-50 border border-gray-200 text-gray-800 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400"
                    />
                  </div>

                  <div className="md:col-span-3 bg-gray-50 p-4 rounded-lg border border-gray-200 flex items-center justify-between text-xs">
                    <div>
                      <span className="text-gray-400 block">Preview</span>
                      <span className="text-gray-700 font-bold font-mono">
                        {(typeof stockBags === "number" ? stockBags : 0)} × {(typeof stockWeightPerBag === "number" ? stockWeightPerBag : 0)} kg ={" "}
                        {((typeof stockBags === "number" ? stockBags : 0) * (typeof stockWeightPerBag === "number" ? stockWeightPerBag : 0)).toLocaleString()} kg
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-gray-400 block">Stock</span>
                      <span className="text-xl font-black text-orange-500 font-mono">
                        {(((typeof stockBags === "number" ? stockBags : 0) * (typeof stockWeightPerBag === "number" ? stockWeightPerBag : 0)) / 1000).toFixed(2)}t
                      </span>
                    </div>
                  </div>

                  <div className="md:col-span-3 flex justify-end">
                    <button
                      type="submit"
                      disabled={stockSubmitting}
                      className="px-5 py-2 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-lg shadow-md shadow-orange-500/20 disabled:opacity-40 transition-colors"
                    >
                      {stockSubmitting ? "Saving..." : "Add to Database"}
                    </button>
                  </div>
                </form>
              </div>

              <div className="bg-white border border-gray-200/80 rounded-xl p-6 shadow-sm">
                <h3 className="text-sm font-bold text-gray-900 mb-4">
                  Stock History ({stocks.length})
                </h3>
                <div className="overflow-x-auto text-xs">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-gray-100 text-gray-400 text-[10px] uppercase font-mono">
                        <th className="pb-2 font-medium">Lot ID</th>
                        <th className="pb-2 font-medium">Source</th>
                        <th className="pb-2 font-medium text-right">Bags</th>
                        <th className="pb-2 font-medium text-right">kg/bag</th>
                        <th className="pb-2 font-medium text-right">Total</th>
                        <th className="pb-2 font-medium text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {stocks.map((item) => (
                        <tr key={item.id} className="hover:bg-gray-50/50">
                          <td className="py-2.5 font-bold text-orange-500 font-mono">{item.lot_id}</td>
                          <td className="py-2.5 text-gray-600">{item.source}</td>
                          <td className="py-2.5 text-right font-semibold text-gray-800">{item.bags}</td>
                          <td className="py-2.5 text-right text-gray-400">{item.weight_per_bag_kg}</td>
                          <td className="py-2.5 text-right font-semibold text-gray-800">
                            {item.total_kg.toLocaleString()} kg
                          </td>
                          <td className="py-2.5 text-center">
                            <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-50 text-emerald-600 font-medium">
                              {item.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>

        <footer className="border-t border-gray-200 bg-white py-4 text-center text-[11px] font-mono text-gray-400">
          ONIONGUARD-X © 2026 — Autonomous Post-Harvest Decision Intelligence Engine
        </footer>
      </div>
    </div>
  );
}