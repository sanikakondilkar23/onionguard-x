import { useState } from "react";
import { Badge, Card, CardBody, CardHeader, CardTitle, CardSubtitle, Tabs } from "../watermelon";

type MonthKey = "current" | "previous";

const MONTHS: Record<
  MonthKey,
  {
    label: string;
    flush: number;
    mech: number;
    savingsPct: number;
    kwh: number;
    inr: number;
    buckets: [number, number][];
  }
> = {
  current: {
    label: "This month",
    flush: 128,
    mech: 74,
    savingsPct: 42,
    kwh: 412,
    inr: 3296,
    buckets: [
      [44, 0],
      [34, 2],
      [4, 16],
      [0, 30],
      [6, 20],
      [40, 6],
    ],
  },
  previous: {
    label: "Last month",
    flush: 112,
    mech: 91,
    savingsPct: 38,
    kwh: 361,
    inr: 2888,
    buckets: [
      [38, 0],
      [30, 3],
      [5, 18],
      [0, 34],
      [4, 24],
      [35, 12],
    ],
  },
};

const BUCKET_LABELS = ["12–4a", "4–8a", "8a–12p", "12–4p", "4–8p", "8p–12a"];
const NIGHT_BUCKETS = [true, true, false, false, false, true];

export default function NightFlushCard() {
  const [month, setMonth] = useState<MonthKey>("current");
  const d = MONTHS[month];
  const maxStack = Math.max(...d.buckets.map(([f, m]) => f + m));

  return (
    <Card className="bg-forest-950 bg-grain border-forest-900">
      <CardHeader>
        <div>
          <CardTitle className="!text-cream-50">Night Flushing Savings</CardTitle>
          <CardSubtitle className="!text-cream-100/50">
            Use cooler nighttime air to reduce the need for active mechanical cooling.
          </CardSubtitle>
        </div>
        <div className="flex items-center gap-3">
          <Tabs
            value={month}
            onChange={(m) => setMonth(m as MonthKey)}
            items={[
              { id: "current", label: "This month" },
              { id: "previous", label: "Last month" },
            ]}
          />
          <Badge tone="gold">Estimated · demo</Badge>
        </div>
      </CardHeader>

      <CardBody>
        <div className="grid grid-cols-1 xl:grid-cols-[280px_1fr] gap-8">
          <div className="space-y-6">
            <div>
              <div className="font-display font-semibold text-[4rem] leading-none text-gold-400 tabular-nums">
                {d.savingsPct}%
              </div>
              <p className="text-cream-100/70 text-[15px] mt-2 leading-snug">
                Lower ventilation electricity cost this month
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-forest-900/70 border border-forest-800 p-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-cream-100/45 block">
                  Energy saved
                </span>
                <span className="font-display font-semibold text-2xl text-cream-50 tabular-nums block mt-1">
                  {d.kwh}
                  <span className="text-sm font-sans font-bold text-cream-100/50 ml-1">kWh</span>
                </span>
              </div>
              <div className="rounded-xl bg-forest-900/70 border border-forest-800 p-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-cream-100/45 block">
                  Est. cost saved
                </span>
                <span className="font-display font-semibold text-2xl text-success-400 tabular-nums block mt-1">
                  ₹{d.inr.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            <div className="rounded-xl bg-forest-900/50 border border-forest-800 p-4 space-y-2.5">
              <div className="flex items-center justify-between text-[14px]">
                <span className="flex items-center gap-2 text-cream-100/70">
                  <span aria-hidden className="w-2.5 h-2.5 rounded-full bg-forest-400 shrink-0" />
                  Night flushing
                </span>
                <span className="font-display font-semibold text-xl text-cream-50 tabular-nums">{d.flush} h</span>
              </div>
              <div className="flex items-center justify-between text-[14px]">
                <span className="flex items-center gap-2 text-cream-100/70">
                  <span aria-hidden className="w-2.5 h-2.5 rounded-full bg-warning-500 shrink-0" />
                  Mechanical cooling
                </span>
                <span className="font-display font-semibold text-xl text-warning-400 tabular-nums">{d.mech} h</span>
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[12px] font-bold uppercase tracking-[0.14em] text-cream-100/45">
                Cooling source by time of day
              </span>
              <div className="flex items-center gap-4 text-[12px] font-semibold text-cream-100/60">
                <span className="flex items-center gap-1.5">
                  <span aria-hidden className="w-2.5 h-2.5 rounded-full bg-forest-400" /> Night flushing
                </span>
                <span className="flex items-center gap-1.5">
                  <span aria-hidden className="w-2.5 h-2.5 rounded-full bg-warning-500" /> Mechanical cooling
                </span>
              </div>
            </div>

            <div key={month} className="flex items-end gap-3 h-48">
              {d.buckets.map(([flush, mech], i) => (
                <div key={i} className="flex-1 flex flex-col justify-end gap-1 h-full group">
                  <div className="flex flex-col justify-end gap-1 h-full">
                    {mech > 0 && (
                      <div
                        className="bar-grow rounded-t-md bg-warning-500/90 hover:bg-warning-400 transition-colors"
                        style={{ height: `${(mech / maxStack) * 100}%`, animationDelay: `${i * 60 + 150}ms` }}
                        title={`Mechanical cooling · ${mech} h`}
                      />
                    )}
                    {flush > 0 && (
                      <div
                        className={`bar-grow rounded-md bg-forest-400/90 hover:bg-forest-300 transition-colors ${
                          mech === 0 ? "rounded-t-md" : ""
                        }`}
                        style={{ height: `${(flush / maxStack) * 100}%`, animationDelay: `${i * 60}ms` }}
                        title={`Night flushing · ${flush} h`}
                      />
                    )}
                  </div>
                  <div
                    className={`text-center text-[11px] font-bold pt-1.5 border-t ${
                      NIGHT_BUCKETS[i]
                        ? "text-forest-300 border-forest-700"
                        : "text-cream-100/35 border-forest-800"
                    }`}
                  >
                    {BUCKET_LABELS[i]}
                  </div>
                </div>
              ))}
            </div>

            <p className="text-[12px] leading-relaxed text-cream-100/40 mt-4">
              Sample figures from the facility planning model. Shaded-hour labels mark cooler night windows where
              outside air replaces powered cooling; afternoon heat still requires mechanical support.
            </p>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}
