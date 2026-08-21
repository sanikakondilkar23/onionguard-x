import { ZoneData } from "../../data/simulation";
import { riskValueClass, statusTone } from "../../data/risk";
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  CardSubtitle,
  PageIntro,
  Table,
  TableShell,
  TBody,
  TD,
  TH,
  THead,
  TR,
} from "../watermelon";

interface AnalyticsPageProps {
  zones: ZoneData[];
  onNavigatePage: (page: any) => void;
}

export default function AnalyticsPage({ zones, onNavigatePage }: AnalyticsPageProps) {
  const zoneD = zones.find((z) => z.id === "ZONE-D") || zones[3];
  const isIntervened = zoneD.risk_pct <= 40;

  return (
    <div className="space-y-9 pb-10 animate-fade-in">
      <PageIntro
        eyebrow="Analytics & verification"
        meta={
          isIntervened ? (
            <Badge tone="success" dot pulse>Intervention successful</Badge>
          ) : (
            <Badge tone="warning" dot>Awaiting action</Badge>
          )
        }
        title="Did the intervention work?"
        lede="Zone-by-zone comparison and a closed-loop audit of the latest intervention — predicted outcome versus measured result."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 self-start">
          <CardHeader>
            <div>
              <CardTitle>Zone comparison</CardTitle>
              <CardSubtitle>All six storage zones, ranked by current condition.</CardSubtitle>
            </div>
            <Badge tone="neutral">{zones.length} zones</Badge>
          </CardHeader>
          <CardBody className="!px-0 !pb-0">
            <TableShell className="!border-0 !shadow-none !rounded-none border-t border-cream-200">
              <Table>
                <THead>
                  <TR className="hover:bg-transparent">
                    <TH>Zone</TH>
                    <TH>Status</TH>
                    <TH className="text-right">Risk</TH>
                    <TH className="text-right">Shelf life</TH>
                    <TH className="text-right">Temp / Humidity</TH>
                    <TH className="text-right">Stock</TH>
                  </TR>
                </THead>
                <TBody>
                  {zones.map((z) => (
                    <TR key={z.id}>
                      <TD className="font-bold text-forest-700">{z.id}</TD>
                      <TD>
                        <Badge tone={statusTone(z.status)}>{z.status}</Badge>
                      </TD>
                      <TD className={`text-right font-bold tabular-nums ${riskValueClass(z.risk_pct)}`}>
                        {z.risk_pct}%
                      </TD>
                      <TD className="text-right tabular-nums">{z.shelf_life_days} days</TD>
                      <TD className="text-right text-charcoal-500 tabular-nums">
                        {z.temperature_c}°C / {z.humidity_pct}%
                      </TD>
                      <TD className="text-right font-semibold tabular-nums">{z.stock_kg.toLocaleString()} kg</TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
            </TableShell>
          </CardBody>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Verification report</CardTitle>
                <CardSubtitle>Zone D closed-loop evaluation</CardSubtitle>
              </div>
            </CardHeader>
            <CardBody>
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="rounded-xl bg-critical-50 border border-critical-100 p-4 space-y-1.5 text-[14px]">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-critical-700 block mb-1.5">
                    Before
                  </span>
                  <div className="flex justify-between"><span className="text-charcoal-600">Risk</span><span className="font-bold text-critical-600 tabular-nums">87%</span></div>
                  <div className="flex justify-between"><span className="text-charcoal-600">Humidity</span><span className="font-bold text-critical-600 tabular-nums">82%</span></div>
                  <div className="flex justify-between"><span className="text-charcoal-600">Temp</span><span className="font-semibold tabular-nums">29.1°C</span></div>
                </div>

                <div className="rounded-xl bg-success-50 border border-success-100 p-4 space-y-1.5 text-[14px]">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-success-700 block mb-1.5">
                    After
                  </span>
                  <div className="flex justify-between"><span className="text-charcoal-600">Risk</span><span className="font-bold text-success-600 tabular-nums">{zoneD.risk_pct}%</span></div>
                  <div className="flex justify-between"><span className="text-charcoal-600">Humidity</span><span className="font-bold text-success-600 tabular-nums">{zoneD.humidity_pct}%</span></div>
                  <div className="flex justify-between"><span className="text-charcoal-600">Temp</span><span className="font-semibold text-success-600 tabular-nums">{zoneD.temperature_c}°C</span></div>
                </div>
              </div>

              <div className="rounded-xl bg-success-50 border border-success-100 p-5 text-center">
                <span className="text-[12px] font-bold uppercase tracking-wider text-success-700 block">
                  Net spoilage risk reduction
                </span>
                <span className="font-display font-semibold text-mega text-success-600 tabular-nums block mt-1">
                  −{87 - zoneD.risk_pct}
                  <span className="text-xl font-sans font-bold ml-1">pts</span>
                </span>
              </div>

              <p className="text-[14px] leading-relaxed text-charcoal-600 mt-4">
                The system identified Zone D deterioration, forecast escalation to 96% risk, evaluated fan +
                ventilation scenarios, actuated the physical equipment, and verified a 56-point risk reduction.
              </p>
            </CardBody>
          </Card>

          <Button variant="secondary" fullWidth onClick={() => onNavigatePage("overview")}>
            Return to overview →
          </Button>
        </div>
      </div>
    </div>
  );
}
