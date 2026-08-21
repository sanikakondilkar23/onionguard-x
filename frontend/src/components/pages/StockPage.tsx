import { useState } from "react";
import { StockItem } from "../../api/client";
import { ONION_TYPES } from "../../data/batches";
import { warehouseForZone, roomLabel, DEFAULT_ZONES } from "../../data/simulation";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  CardSubtitle,
  CardTitle,
  Field,
  Input,
  Modal,
  PageIntro,
  Select,
  Table,
  TableShell,
  TBody,
  TD,
  TH,
  THead,
  TR,
} from "../watermelon";

export interface StockEntryPayload {
  source: string;
  bags: number;
  weight_per_bag_kg: number;
  lot_id?: string;
  onion_type?: string;
  zone_id?: string;
}

export interface BatchPatch {
  source?: string;
  bags?: number;
  weight_per_bag_kg?: number;
  total_kg?: number;
  total_tons?: number;
  onion_type?: string;
  zone_id?: string;
}

interface StockPageProps {
  batches: StockItem[];
  submitting: boolean;
  canManage: boolean;
  onSubmit: (payload: StockEntryPayload) => void | Promise<void>;
  onUpdate: (id: string, patch: BatchPatch) => void;
  onDelete: (id: string) => void;
}

function fmtDate(iso?: string) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString([], { day: "2-digit", month: "short", year: "numeric" });
}

function statusTone(status: string): "success" | "warning" | "critical" {
  const s = status.toLowerCase();
  if (s.includes("spoil") || s.includes("reject")) return "critical";
  if (s.includes("transit") || s.includes("pending") || s.includes("process")) return "warning";
  return "success";
}

function locationOf(batch: StockItem): { warehouse: string; room: string } {
  return batch.zone_id
    ? { warehouse: warehouseForZone(batch.zone_id), room: roomLabel(batch.zone_id) }
    : { warehouse: "Unassigned", room: "Unassigned" };
}

function RoomSelect({
  value,
  onChange,
  id,
}: {
  value: string;
  onChange: (zoneId: string) => void;
  id?: string;
}) {
  const warehouses = ["Warehouse 1", "Warehouse 2"];
  return (
    <Select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">Unassigned</option>
      {warehouses.map((wh) => (
        <optgroup key={wh} label={wh}>
          {DEFAULT_ZONES.filter((z) => warehouseForZone(z.id) === wh).map((z) => (
            <option key={z.id} value={z.id}>
              {roomLabel(z.id)} — {z.name.replace(/^Room [A-F] — /, "")}
            </option>
          ))}
        </optgroup>
      ))}
    </Select>
  );
}

export default function StockPage({
  batches,
  submitting,
  canManage,
  onSubmit,
  onUpdate,
  onDelete,
}: StockPageProps) {
  const [source, setSource] = useState("Farmer");
  const [onionType, setOnionType] = useState<string>(ONION_TYPES[0]);
  const [zoneId, setZoneId] = useState<string>("");
  const [bags, setBags] = useState<number | "">(19);
  const [weightPerBag, setWeightPerBag] = useState<number | "">(50);
  const [customLotId, setCustomLotId] = useState("");

  const [editing, setEditing] = useState<StockItem | null>(null);
  const [editBags, setEditBags] = useState<number | "">("");
  const [editWeight, setEditWeight] = useState<number | "">("");
  const [editSource, setEditSource] = useState("");
  const [editType, setEditType] = useState("");
  const [editZone, setEditZone] = useState("");

  const [deleting, setDeleting] = useState<StockItem | null>(null);

  const previewKg =
    (typeof bags === "number" ? bags : 0) * (typeof weightPerBag === "number" ? weightPerBag : 0);

  const totalTons = batches.reduce((acc, s) => s.synced === false ? acc : acc + s.total_tons, 0);

  const openEdit = (item: StockItem) => {
    setEditing(item);
    setEditBags(item.bags);
    setEditWeight(item.weight_per_bag_kg);
    setEditSource(item.source);
    setEditType(item.onion_type || ONION_TYPES[0]);
    setEditZone(item.zone_id || "");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const bagsNum = typeof bags === "number" ? bags : 0;
    const weightNum = typeof weightPerBag === "number" ? weightPerBag : 0;
    if (!source || bagsNum <= 0 || weightNum <= 0) return;
    void onSubmit({
      source,
      bags: bagsNum,
      weight_per_bag_kg: weightNum,
      lot_id: customLotId.trim() || undefined,
      onion_type: onionType,
      zone_id: zoneId || undefined,
    });
    setBags(19);
    setWeightPerBag(50);
    setCustomLotId("");
    setZoneId("");
  };

  const saveEdit = () => {
    if (!editing) return;
    const bagsNum = typeof editBags === "number" ? editBags : editing.bags;
    const weightNum = typeof editWeight === "number" ? editWeight : editing.weight_per_bag_kg;
    if (bagsNum <= 0 || weightNum <= 0) return;
    const totalKg = Math.round(bagsNum * weightNum * 100) / 100;
    onUpdate(editing.id, {
      source: editSource.trim() || editing.source,
      bags: bagsNum,
      weight_per_bag_kg: weightNum,
      total_kg: totalKg,
      total_tons: Math.round((totalKg / 1000) * 1000) / 1000,
      onion_type: editType,
      zone_id: editZone,
    });
    setEditing(null);
  };

  const editPreviewKg =
    (typeof editBags === "number" ? editBags : editing?.bags ?? 0) *
    (typeof editWeight === "number" ? editWeight : editing?.weight_per_bag_kg ?? 0);

  return (
    <div className="space-y-8 pb-10 animate-fade-in">
      <PageIntro
        eyebrow="Batch tracking"
        meta={
          <>
            <Badge tone="info" uppercase={false}>{batches.length} batches</Badge>
            <Badge tone="gold" uppercase={false}>{totalTons.toFixed(1)} t stored</Badge>
          </>
        }
        title="Every intake, from source to room"
        lede="Record incoming onion lots, assign them to a warehouse and room, and keep room quantities in sync automatically."
      />

      {canManage ? (
        <Card>
          <CardHeader className="pb-5 border-b border-cream-200">
            <div>
              <CardTitle>Record stock intake</CardTitle>
              <CardSubtitle>Total weight is calculated as bags × weight per bag.</CardSubtitle>
            </div>
            <Badge tone="info" uppercase={false}>Batch ID auto-generated</Badge>
          </CardHeader>
          <CardBody className="pt-6">
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <Field label="Onion type">
                <Select value={onionType} onChange={(e) => setOnionType(e.target.value)}>
                  {ONION_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </Select>
              </Field>

              <Field label="Warehouse / Room">
                <RoomSelect value={zoneId} onChange={setZoneId} />
              </Field>

              <Field label="Source">
                <Select value={source} onChange={(e) => setSource(e.target.value)}>
                  <option value="Farmer">Farmer</option>
                  <option value="Vendor">Vendor</option>
                  <option value="Collection Center">Collection Center</option>
                </Select>
              </Field>

              <Field label="Bags">
                <Input
                  type="number"
                  min={1}
                  value={bags}
                  onChange={(e) => setBags(e.target.value === "" ? "" : parseInt(e.target.value))}
                />
              </Field>

              <Field label="Weight per bag (kg)">
                <Input
                  type="number"
                  min={1}
                  value={weightPerBag}
                  onChange={(e) => setWeightPerBag(e.target.value === "" ? "" : parseFloat(e.target.value))}
                />
              </Field>

              <Field label="Custom batch ID" hint="Optional — leave blank to auto-generate.">
                <Input
                  type="text"
                  placeholder="e.g. LOT-2026-042"
                  value={customLotId}
                  onChange={(e) => setCustomLotId(e.target.value)}
                />
              </Field>

              <div className="bg-cream-100 rounded-xl border border-cream-300 p-4 flex flex-col justify-center md:col-span-2">
                <span className="text-[12px] font-bold uppercase tracking-wider text-charcoal-500">Entry total</span>
                <span className="font-display font-semibold text-metric text-forest-800 tabular-nums mt-1">
                  {previewKg.toLocaleString()} kg
                  <span className="text-lg font-sans font-bold text-charcoal-400 ml-1.5">
                    {(previewKg / 1000).toFixed(2)} t
                  </span>
                  {zoneId && (
                    <span className="block text-[13px] font-sans font-semibold text-charcoal-500 mt-1">
                      Will be added to {warehouseForZone(zoneId)} · {roomLabel(zoneId)}
                    </span>
                  )}
                </span>
              </div>

              <div className="flex items-end justify-end pt-1">
                <Button type="submit" variant="primary" size="lg" loading={submitting} disabled={submitting}>
                  Add to inventory
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>
      ) : (
        <Alert tone="info" title="Read-only access">
          Batch management is restricted to Admin and Storage Manager roles. You can review the register below, but
          creating, editing, moving or removing batches requires an elevated role.
        </Alert>
      )}

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Batch register</CardTitle>
            <CardSubtitle>All recorded intakes, newest first.</CardSubtitle>
          </div>
          <Badge tone="neutral" uppercase={false}>{batches.length} entries</Badge>
        </CardHeader>
        <CardBody className="!px-0 !pb-0">
          <TableShell className="!border-0 !shadow-none !rounded-none border-t border-cream-200">
            <Table>
              <THead>
                <TR className="hover:bg-transparent">
                  <TH>Batch ID</TH>
                  <TH>Onion type</TH>
                  <TH className="text-right">Quantity</TH>
                  <TH>Arrival date</TH>
                  <TH>Source</TH>
                  <TH>Warehouse</TH>
                  <TH>Room</TH>
                  <TH className="text-center">Current status</TH>
                  {canManage && <TH className="text-right">Actions</TH>}
                </TR>
              </THead>
              <TBody>
                {batches.map((item) => {
                  const loc = locationOf(item);
                  return (
                    <TR key={item.id}>
                      <TD className="font-bold text-[15px] text-forest-700">
                        {item.lot_id}
                        {item.synced === false && (
                          <Badge tone="warning" uppercase={false} className="ml-2">not synced</Badge>
                        )}
                      </TD>
                      <TD className="text-[15px]">{item.onion_type || <span className="text-charcoal-400">—</span>}</TD>
                      <TD className="text-right text-[15px] font-semibold tabular-nums">
                        {item.bags} bags · {item.total_tons.toFixed(2)} t
                      </TD>
                      <TD className="text-[15px] tabular-nums">{fmtDate(item.created_at)}</TD>
                      <TD className="text-[15px]">{item.source}</TD>
                      <TD className={`text-[15px] ${item.zone_id ? "" : "text-charcoal-400"}`}>{loc.warehouse}</TD>
                      <TD className={`text-[15px] ${item.zone_id ? "font-semibold text-charcoal-800" : "text-charcoal-400"}`}>
                        {loc.room}
                      </TD>
                      <TD className="text-center">
                        <Badge tone={statusTone(item.status)} uppercase={false}>{item.status}</Badge>
                      </TD>
                      {canManage && (
                        <TD className="text-right whitespace-nowrap">
                          <button
                            onClick={() => openEdit(item)}
                            className="text-[13px] font-bold text-forest-700 hover:text-forest-800 mr-3"
                          >
                            Edit / Move
                          </button>
                          <button
                            onClick={() => setDeleting(item)}
                            className="text-[13px] font-bold text-critical-600 hover:text-critical-700"
                          >
                            Remove
                          </button>
                        </TD>
                      )}
                    </TR>
                  );
                })}
                {batches.length === 0 && (
                  <TR className="hover:bg-transparent">
                    <TD colSpan={canManage ? 9 : 8} className="text-center text-charcoal-400 py-10">
                      No stock recorded yet — add your first intake above.
                    </TD>
                  </TR>
                )}
              </TBody>
            </Table>
          </TableShell>
          <p className="text-[13px] text-charcoal-400 px-6 py-4 border-t border-cream-200">
            Assigned batches are included in the room quantities shown across Storage, Overview and the facility map.
          </p>
        </CardBody>
      </Card>

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing ? `Edit ${editing.lot_id}` : ""}
        description="Change quantity, details or move this batch to another warehouse / room."
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setEditing(null)}>Cancel</Button>
            <Button variant="primary" size="sm" onClick={saveEdit}>Save changes</Button>
          </>
        }
      >
        <div className="grid grid-cols-2 gap-4">
          <Field label="Bags">
            <Input
              type="number"
              min={1}
              value={editBags}
              onChange={(e) => setEditBags(e.target.value === "" ? "" : parseInt(e.target.value))}
            />
          </Field>
          <Field label="Weight per bag (kg)">
            <Input
              type="number"
              min={1}
              value={editWeight}
              onChange={(e) => setEditWeight(e.target.value === "" ? "" : parseFloat(e.target.value))}
            />
          </Field>
          <Field label="Onion type">
            <Select value={editType} onChange={(e) => setEditType(e.target.value)}>
              {ONION_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </Select>
          </Field>
          <Field label="Source">
            <Select value={editSource} onChange={(e) => setEditSource(e.target.value)}>
              <option value="Farmer">Farmer</option>
              <option value="Vendor">Vendor</option>
              <option value="Collection Center">Collection Center</option>
            </Select>
          </Field>
          <Field label="Move to" className="col-span-2">
            <RoomSelect value={editZone} onChange={setEditZone} />
          </Field>
          <div className="col-span-2 bg-cream-100 rounded-xl border border-cream-300 p-4">
            <span className="text-[12px] font-bold uppercase tracking-wider text-charcoal-500">New total</span>
            <span className="font-display font-semibold text-xl text-forest-800 tabular-nums ml-3">
              {editPreviewKg.toLocaleString()} kg
            </span>
          </div>
        </div>
      </Modal>

      <Modal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title={deleting ? `Remove ${deleting.lot_id}?` : ""}
        description={
          deleting
            ? `${deleting.bags} bags · ${deleting.total_tons.toFixed(2)} t will be removed from inventory and no longer count toward its assigned room.`
            : ""
        }
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setDeleting(null)}>Cancel</Button>
            <Button
              variant="primary"
              size="sm"
              className="!bg-critical-600 hover:!bg-critical-700"
              onClick={() => {
                if (deleting) onDelete(deleting.id);
                setDeleting(null);
              }}
            >
              Remove batch
            </Button>
          </>
        }
      >
        <p className="text-[14px] text-charcoal-500">
          This action cannot be undone from the app.
        </p>
      </Modal>
    </div>
  );
}
