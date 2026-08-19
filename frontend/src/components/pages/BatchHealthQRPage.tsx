import { useMemo, useState } from "react";
import { StockItem } from "../../api/client";
import { ZoneData } from "../../data/simulation";
import { buildDerivedAlertForZone, computeEstimatedShelfLifeDays } from "../../data/alerting";
import * as QRCode from "qrcode";

interface BatchHealthQRPageProps {
  stocks: StockItem[];
  zones: ZoneData[];
}

function batchId(stock: StockItem) {
  return `BATCH-${stock.id}`;
}

export default function BatchHealthQRPage({ stocks, zones }: BatchHealthQRPageProps) {
  const sorted = useMemo(() => {
    return [...stocks].sort((a, b) => {
      const ta = a.created_at ? new Date(a.created_at).getTime() : 0;
      const tb = b.created_at ? new Date(b.created_at).getTime() : 0;
      return tb - ta;
    });
  }, [stocks]);

  const batches = useMemo(() => {
    return sorted.map((s, i) => {
      const z = zones[i % zones.length] || zones[0];
      return {
        stock: s,
        zone: z,
        alert: buildDerivedAlertForZone(z),
        shelf: computeEstimatedShelfLifeDays(s.created_at, z.shelf_life_days),
      };
    });
  }, [sorted, zones]);

  const [picked, setPicked] = useState<string | null>(null);
  const [generating, setGenerating] = useState<string | null>(null);
  const [qrImg, setQrImg] = useState<string | null>(null);
  const [qrJson, setQrJson] = useState<string | null>(null);

  const active = useMemo(() => {
    if (!picked) return null;
    return batches.find((b) => b.stock.lot_id === picked) || null;
  }, [batches, picked]);

  async function genQr(lotId: string) {
    const b = batches.find((x) => x.stock.lot_id === lotId);
    if (!b) return;
    setGenerating(lotId);
    try {
      const payload = {
        batch_id: batchId(b.stock),
        lot_id: b.stock.lot_id,
        source: b.stock.source,
        quantity_kg: b.stock.total_kg,
        quantity_tons: b.stock.total_tons,
        storage_date: b.stock.created_at,
        zone_id: b.zone.id,
        health_status: b.zone.status,
        risk_pct: b.zone.risk_pct,
        temperature_c: b.zone.temperature_c,
        humidity_pct: b.zone.humidity_pct,
        shelf_life_days: b.zone.shelf_life_days,
        estimated_shelf_life_days: b.shelf,
        current_alerts: [{ level: b.alert.level, problem: b.alert.problem }],
      };
      const json = JSON.stringify(payload);
      const url = await QRCode.toDataURL(json, { errorCorrectionLevel: "M", margin: 1, scale: 4, width: 280 });
      setPicked(lotId);
      setQrImg(url);
      setQrJson(JSON.stringify(payload, null, 2));
    } finally {
      setGenerating(null);
    }
  }

  if (batches.length === 0) {
    return (
      <div className="pb-10 font-sans text-gray-600">
        <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight mb-1">Batch Health Report</h1>
        <p className="text-sm text-gray-400">No stock entries found. Add stock from Inventory first.</p>
      </div>
    );
  }

  return (
    <div className="pb-10 font-sans text-gray-600">
      <div className="mb-4 sm:mb-6">
        <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">Batch Health Report</h1>
        <p className="text-xs text-gray-400 mt-1">
          Pick a batch, generate a QR code. The QR encodes current zone health + batch metadata as JSON.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 sm:gap-6">
        {/* Batch list */}
        <div className="lg:col-span-2 space-y-2 order-2 lg:order-1">
          {batches.map((b) => {
            const isActive = picked === b.stock.lot_id;
            const isLoading = generating === b.stock.lot_id;
            return (
              <div
                key={b.stock.id}
                className={`p-3 sm:p-3.5 rounded-lg border transition-colors ${
                  isActive
                    ? "border-orange-500/40 bg-orange-50/30"
                    : "border-gray-200 bg-white hover:border-gray-300"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-mono font-bold text-sm text-gray-900 truncate">{b.stock.lot_id}</div>
                    <div className="text-[10px] font-mono text-gray-400 mt-0.5 truncate">
                      {b.stock.source} · {b.stock.total_tons.toFixed(1)}t
                    </div>
                  </div>
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-gray-100 text-gray-500 shrink-0">
                    {b.zone.id}
                  </span>
                </div>

                <div className="mt-2 flex items-center justify-between text-[11px] font-mono">
                  <span className="text-gray-400">
                    risk <span className="text-gray-600 font-medium">{b.zone.risk_pct}%</span>
                  </span>
                  <span className="text-gray-400">
                    {b.alert.level === "AT_RISK" ? "AT RISK" : b.alert.level}
                  </span>
                </div>

                <button
                  onClick={() => genQr(b.stock.lot_id)}
                  disabled={isLoading}
                  className="mt-2.5 w-full py-2 bg-orange-500 hover:bg-orange-600 disabled:opacity-40 text-white text-[11px] font-mono font-bold rounded transition-colors"
                >
                  {isLoading ? "generating..." : "generate QR"}
                </button>
              </div>
            );
          })}
        </div>

        {/* Report panel */}
        <div className="lg:col-span-3 order-1 lg:order-2">
          {!active ? (
            <div className="h-48 lg:h-full flex items-center justify-center text-sm text-gray-400 font-mono border border-dashed border-gray-200 rounded-lg min-h-[200px]">
              Pick a batch and generate a QR to see the report
            </div>
          ) : (
            <div className="space-y-4 sm:space-y-5">
              {/* Health report */}
              <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-5">
                <div className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest mb-3 sm:mb-4">
                  Batch health report
                </div>

                <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:gap-x-6 sm:gap-y-4 text-xs font-mono">
                  <div>
                    <div className="text-[10px] text-gray-400 mb-0.5">Batch ID</div>
                    <div className="text-gray-900 font-bold truncate">{batchId(active.stock)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-gray-400 mb-0.5">Lot ID</div>
                    <div className="text-gray-900 font-bold truncate">{active.stock.lot_id}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-gray-400 mb-0.5">Quantity</div>
                    <div className="text-gray-900 font-bold">{active.stock.total_kg.toLocaleString()} kg</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-gray-400 mb-0.5">Zone</div>
                    <div className="text-gray-900 font-bold">{active.zone.id}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-gray-400 mb-0.5">Health</div>
                    <div className="text-gray-900 font-bold">{active.zone.status}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-gray-400 mb-0.5">Risk</div>
                    <div className="text-gray-900 font-bold">{active.zone.risk_pct}%</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-gray-400 mb-0.5">Temp</div>
                    <div className="text-gray-900 font-bold">{active.zone.temperature_c}°C</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-gray-400 mb-0.5">Humidity</div>
                    <div className="text-gray-900 font-bold">{active.zone.humidity_pct}%</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-gray-400 mb-0.5">Shelf life</div>
                    <div className="text-gray-900 font-bold">{active.shelf} days</div>
                  </div>
                </div>

                <div className="mt-3 sm:mt-4 pt-3 border-t border-gray-200">
                  <div className="text-[10px] text-gray-400 mb-1">Current alert</div>
                  <div className="text-xs font-mono text-gray-600">
                    {active.alert.level === "AT_RISK" ? "AT RISK" : active.alert.level} — {active.alert.problem}
                  </div>
                </div>
              </div>

              {/* QR + Payload */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white rounded-lg border border-gray-200 p-4 flex flex-col items-center">
                  <div className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest mb-3">
                    QR Code
                  </div>
                  {qrImg ? (
                    <img src={qrImg} alt="QR" className="w-48 h-48 sm:w-56 sm:h-56 bg-white p-2 rounded border border-gray-200" />
                  ) : (
                    <div className="w-48 h-48 sm:w-56 sm:h-56 border border-dashed border-gray-200 rounded flex items-center justify-center text-xs text-gray-400">
                      No QR yet
                    </div>
                  )}
                  {qrImg && (
                    <a
                      href={qrImg}
                      download={`ogx-${active.stock.lot_id}-qr.png`}
                      className="mt-3 text-[11px] font-mono text-orange-500 hover:text-orange-600 underline underline-offset-2"
                    >
                      download QR
                    </a>
                  )}
                </div>

                <div className="bg-white rounded-lg border border-gray-200 p-4">
                  <div className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest mb-3">
                    Payload
                  </div>
                  <pre className="text-[10px] font-mono text-gray-400 whitespace-pre-wrap break-words max-h-60 sm:max-h-72 overflow-auto leading-relaxed">
                    {qrJson || "—"}
                  </pre>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
