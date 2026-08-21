import { StockItem } from "../api/client";
import { ZoneData, warehouseForZone } from "./simulation";

/**
 * Frontend batch-extension layer.
 *
 * The backend /stock API only persists lot/source/bags/weight/status. Onion type
 * and room assignment (plus edits/deletes/moves) are kept in a local override map
 * so the UI stays consistent without changing the existing API contract.
 */

export const ONION_TYPES = ["Red", "White", "Yellow", "Pink"] as const;

const STORAGE_KEY = "ogx_batch_overrides";

export interface BatchOverride {
  /** Room assignment (ZONE-A..F). */
  zone_id?: string;
  onion_type?: string;
  /** Field patch applied on top of the server record (edit / move). */
  patch?: Partial<Pick<StockItem, "source" | "bags" | "weight_per_bag_kg" | "total_kg" | "total_tons">>;
  deleted?: boolean;
  /** Full record for batches created while the backend was unreachable. */
  created?: StockItem;
}

export type BatchOverrides = Record<string, BatchOverride>;

export function loadBatchOverrides(): BatchOverrides {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as BatchOverrides) : {};
  } catch {
    return {};
  }
}

export function saveBatchOverrides(overrides: BatchOverrides) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides));
  } catch {
    // ignore storage failures
  }
}

/** Merge server records with the override map into one consistent list. */
export function applyBatchOverrides(stocks: StockItem[], overrides: BatchOverrides): StockItem[] {
  const localCreated = Object.entries(overrides)
    .filter(([, o]) => o.created && !o.deleted)
    .map(([id, o]) => ({ ...(o.created as StockItem), id }));

  const seen = new Set<string>();
  const merged: StockItem[] = [];

  for (const s of stocks) {
    if (seen.has(s.id)) continue;
    seen.add(s.id);
    const o = overrides[s.id];
    if (o?.deleted) continue;
    merged.push({ ...s, ...o?.patch, ...stripLocalMeta(o) });
  }

  for (const rec of localCreated) {
    if (!seen.has(rec.id)) {
      seen.add(rec.id);
      merged.unshift(rec);
    }
  }

  return merged.sort((a, b) => (b.created_at || "").localeCompare(a.created_at || ""));
}

function stripLocalMeta(o: BatchOverride | undefined): Partial<StockItem> {
  if (!o) return {};
  const out: Partial<StockItem> = {};
  if (o.zone_id !== undefined) out.zone_id = o.zone_id;
  if (o.onion_type !== undefined) out.onion_type = o.onion_type;
  return out;
}

export function assignedKgByZone(batches: StockItem[]): Record<string, number> {
  const totals: Record<string, number> = {};
  for (const b of batches) {
    if (!b.zone_id) continue;
    totals[b.zone_id] = (totals[b.zone_id] ?? 0) + b.total_kg;
  }
  return totals;
}

/** Derive room quantities from base telemetry + assigned batches (single source of truth). */
export function enrichZonesWithBatches(zones: ZoneData[], batches: StockItem[]): ZoneData[] {
  const totals = assignedKgByZone(batches);
  const keys = Object.keys(totals);
  if (keys.length === 0) return zones;
  return zones.map((z) =>
    totals[z.id] ? { ...z, stock_kg: z.stock_kg + totals[z.id] } : z
  );
}

export function warehouseOfBatch(batch: StockItem): string | null {
  return batch.zone_id ? warehouseForZone(batch.zone_id) : null;
}
