import { useState } from "react";
import { WhatIfResponse, WhatIfScenario } from "../../api/client";
import { ZoneData } from "../../data/simulation";
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  CardSubtitle,
  MetricBar,
  PageIntro,
} from "../watermelon";

interface WhatIfPageProps {
  whatif: WhatIfResponse | null;
  zone: ZoneData;
  onNavigatePage: (page: any) => void;
  onApplyIntervention: (actionType?: string) => void;
}

export default function WhatIfPage({
  whatif,
  zone,
  onNavigatePage,
  onApplyIntervention,
}: WhatIfPageProps) {
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>("fan_vent");

  const scenarios: WhatIfScenario[] = whatif?.scenarios || [
    { id: "no_action", name: "No action", predicted_risk_pct: 94, impact: "+7% risk increase" },
    { id: "fan_only", name: "Fan only", predicted_risk_pct: 31, impact: "-56% risk reduction" },
    { id: "fan_vent", name: "Fan + ventilation", predicted_risk_pct: 18, impact: "-69% risk reduction", optimal: true },
    { id: "delayed_action", name: "Delayed action (12 h)", predicted_risk_pct: 69, impact: "-18% partial benefit" },
    { id: "monitoring_only", name: "Increased monitoring", predicted_risk_pct: 72, impact: "-15% slight benefit" },
  ];

  const currentRisk = zone.risk_pct;
  const activeScenario = scenarios.find((s) => s.id === selectedScenarioId) || scenarios[2];

  return (
    <div className="space-y-9 pb-10 animate-fade-in">
      <PageIntro
        eyebrow="Decision simulation"
        meta={
          <Badge tone="info">
            {zone.id} · current risk {currentRisk}%
          </Badge>
        }
        title="Compare actions before you commit"
        lede="Evaluate each intervention option against predicted spoilage outcomes — then apply the winner to the physical system with one click."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Intervention scenarios</CardTitle>
                <CardSubtitle>Select a scenario to evaluate its outcome.</CardSubtitle>
              </div>
              <Badge tone="success" dot>
                Recommended: fan + ventilation
              </Badge>
            </CardHeader>
            <CardBody>
              <div className="space-y-3">
                {scenarios.map((sc) => {
                  const isSelected = sc.id === selectedScenarioId;
                  const isOptimal = sc.optimal;
                  const isWorst = sc.id === "no_action";

                  return (
                    <button
                      key={sc.id}
                      onClick={() => setSelectedScenarioId(sc.id)}
                      aria-pressed={isSelected}
                      className={`w-full p-4 sm:p-5 rounded-xl border text-left transition-all duration-150 flex items-center justify-between gap-4 ${
                        isSelected
                          ? "border-forest-600 ring-4 ring-forest-600/10 bg-white shadow-card"
                          : "border-cream-300 bg-white hover:border-forest-300"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="font-bold text-[16px] text-charcoal-900">{sc.name}</span>
                          {isOptimal && <Badge tone="success">★ Best outcome</Badge>}
                          {isWorst && <Badge tone="critical">Highest loss</Badge>}
                        </div>
                        <div className="text-[14px] text-charcoal-500">{sc.impact}</div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-[12px] font-bold uppercase tracking-wider text-charcoal-500 block">
                          Predicted risk
                        </span>
                        <span
                          className={`font-display font-semibold text-metric tabular-nums ${
                            isOptimal ? "text-success-600" : isWorst ? "text-critical-600" : "text-warning-600"
                          }`}
                        >
                          {sc.predicted_risk_pct}%
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Risk impact comparison</CardTitle>
                <CardSubtitle>Predicted spoilage risk for every scenario, side by side.</CardSubtitle>
              </div>
            </CardHeader>
            <CardBody className="space-y-5">
              {scenarios.map((sc) => (
                <MetricBar
                  key={sc.id}
                  label={sc.name}
                  value={sc.predicted_risk_pct}
                  tone={sc.optimal ? "success" : sc.id === "no_action" ? "critical" : "warning"}
                  valueClassName={sc.optimal ? "text-success-600" : undefined}
                />
              ))}
            </CardBody>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Scenario evaluation</CardTitle>
                <CardSubtitle>{activeScenario.name}</CardSubtitle>
              </div>
            </CardHeader>
            <CardBody>
              <dl className="divide-y divide-cream-200 -mx-1">
                {[
                  { label: "Current risk", value: `${currentRisk}%`, cls: "text-critical-600" },
                  { label: "Simulated outcome", value: `${activeScenario.predicted_risk_pct}%`, cls: "text-success-600" },
                ].map((r) => (
                  <div key={r.label} className="flex justify-between py-3 px-1">
                    <dt className="text-[15px] text-charcoal-500 font-medium">{r.label}</dt>
                    <dd className={`font-bold text-lg tabular-nums ${r.cls}`}>{r.value}</dd>
                  </div>
                ))}
                <div className="flex justify-between py-3 px-1">
                  <dt className="text-[15px] text-charcoal-800 font-bold">Net difference</dt>
                  <dd className="font-display font-semibold text-2xl text-success-600 tabular-nums">
                    −{currentRisk - activeScenario.predicted_risk_pct} pts
                  </dd>
                </div>
              </dl>

              <div className="mt-4 rounded-xl bg-success-50 border border-success-100 p-4">
                <p className="text-[12px] font-bold uppercase tracking-wider text-success-700 mb-1">
                  Smart recommendation · fan + ventilation
                </p>
                <p className="text-[14px] leading-relaxed text-charcoal-700">
                  {whatif?.reason || "Lowest predicted spoilage risk (18%) and fastest humidity dissipation."}
                </p>
              </div>
            </CardBody>
          </Card>

          <div className="space-y-3">
            <Button variant="primary" size="lg" fullWidth onClick={() => onApplyIntervention("FAN_VENT")}>
              Apply fan + ventilation
            </Button>
            <Button variant="secondary" fullWidth onClick={() => onNavigatePage("control")}>
              Go to climate control →
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
