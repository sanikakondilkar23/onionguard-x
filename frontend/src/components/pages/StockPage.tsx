import { useState } from "react";
import { StockItem } from "../../api/client";
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  CardSubtitle,
  CardTitle,
  Field,
  Input,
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
}

interface StockPageProps {
  stocks: StockItem[];
  submitting: boolean;
  onSubmit: (payload: StockEntryPayload) => void | Promise<void>;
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

export default function StockPage({ stocks, submitting, onSubmit }: StockPageProps) {
  const [source, setSource] = useState("Farmer");
  const [bags, setBags] = useState<number | "">(19);
  const [weightPerBag, setWeightPerBag] = useState<number | "">(50);
  const [customLotId, setCustomLotId] = useState("");

  const previewKg =
    (typeof bags === "number" ? bags : 0) * (typeof weightPerBag === "number" ? weightPerBag : 0);

  const totalTons = stocks.reduce((acc, s) => acc + s.total_tons, 0);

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
    });
    setBags(19);
    setWeightPerBag(50);
    setCustomLotId("");
  };

  return (
    <div className="space-y-8 pb-10 animate-fade-in">
      <PageIntro
        eyebrow="Batch tracking"
        meta={
          <>
            <Badge tone="info" uppercase={false}>{stocks.length} batches</Badge>
            <Badge tone="gold" uppercase={false}>{totalTons.toFixed(1)} t stored</Badge>
          </>
        }
        title="Every intake, from source to chamber"
        lede="Record incoming onion lots and trace what was received, when, from whom and how much."
      />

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

            <Field label="Custom batch ID" hint="Optional — leave blank to auto-generate." className="md:col-span-2">
              <Input
                type="text"
                placeholder="e.g. LOT-2026-042"
                value={customLotId}
                onChange={(e) => setCustomLotId(e.target.value)}
              />
            </Field>

            <div className="bg-cream-100 rounded-xl border border-cream-300 p-4 flex flex-col justify-center">
              <span className="text-[12px] font-bold uppercase tracking-wider text-charcoal-500">Entry total</span>
              <span className="font-display font-semibold text-metric text-forest-800 tabular-nums mt-1">
                {previewKg.toLocaleString()} kg
                <span className="text-lg font-sans font-bold text-charcoal-400 ml-1.5">
                  {(previewKg / 1000).toFixed(2)} t
                </span>
              </span>
            </div>

            <div className="md:col-span-3 flex justify-end pt-1">
              <Button type="submit" variant="primary" size="lg" loading={submitting} disabled={submitting}>
                Add to inventory
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Batch register</CardTitle>
            <CardSubtitle>All recorded intakes, newest first.</CardSubtitle>
          </div>
          <Badge tone="neutral" uppercase={false}>{stocks.length} entries</Badge>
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
                  <TH>Chamber</TH>
                  <TH className="text-center">Current status</TH>
                </TR>
              </THead>
              <TBody>
                {stocks.map((item) => (
                  <TR key={item.id}>
                    <TD className="font-bold text-[15px] text-forest-700">{item.lot_id}</TD>
                    <TD className="text-[15px] text-charcoal-400">Not tracked yet</TD>
                    <TD className="text-right text-[15px] font-semibold tabular-nums">
                      {item.bags} bags · {item.total_tons.toFixed(2)} t
                    </TD>
                    <TD className="text-[15px] tabular-nums">{fmtDate(item.created_at)}</TD>
                    <TD className="text-[15px]">{item.source}</TD>
                    <TD className="text-[15px] text-charcoal-400">Unassigned</TD>
                    <TD className="text-center">
                      <Badge tone={statusTone(item.status)} uppercase={false}>{item.status}</Badge>
                    </TD>
                  </TR>
                ))}
                {stocks.length === 0 && (
                  <TR className="hover:bg-transparent">
                    <TD colSpan={7} className="text-center text-charcoal-400 py-10">
                      No stock recorded yet — add your first intake above.
                    </TD>
                  </TR>
                )}
              </TBody>
            </Table>
          </TableShell>
          <p className="text-[13px] text-charcoal-400 px-6 py-4 border-t border-cream-200">
            Onion type and chamber assignment are not captured by the current inventory system — columns are shown so
            the register is ready for them.
          </p>
        </CardBody>
      </Card>
    </div>
  );
}
