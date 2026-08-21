import { HardwareStatus } from "../data/simulation";
import { Badge, Button, StatusDot, Tooltip } from "./watermelon";
import { IconBolt, IconLogout, IconWarning } from "./icons";

interface HeaderProps {
  hardware: HardwareStatus;
  onTriggerProblem: () => void;
  onRunIntervention: () => void;
  onLogout: () => void;
  loading: boolean;
  activePageTitle: string;
  canOperate: boolean;
}

export default function Header({
  hardware,
  onTriggerProblem,
  onRunIntervention,
  onLogout,
  loading,
  activePageTitle,
  canOperate,
}: HeaderProps) {
  return (
    <header className="h-[76px] bg-cream-100/85 backdrop-blur border-b border-cream-300/70 px-8 flex items-center justify-between sticky top-0 z-20 gap-4">
      <div className="flex items-center gap-4 min-w-0">
        <h1 className="font-display font-semibold text-dashboard text-charcoal-950 tracking-tight truncate">
          {activePageTitle}
        </h1>
        <span className="hidden md:inline-flex items-center gap-2 pl-4 border-l border-cream-300">
          <StatusDot tone="success" pulse />
          <span className="text-[13px] font-bold uppercase tracking-wider text-success-600">
            Live
          </span>
        </span>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <div className="hidden xl:flex items-center gap-2 mr-1">
          <Badge tone="info" uppercase={false}>
            Mode · {hardware.mode}
          </Badge>
          <Badge tone={hardware.esp32.connected ? "success" : "warning"} dot pulse={!hardware.esp32.connected} uppercase={false}>
            Node {hardware.esp32.status}
          </Badge>
        </div>

        <Tooltip label={canOperate ? "Inject a critical condition into Zone D" : "Requires Operator or Admin role"}>
          <Button
            variant="secondary"
            size="sm"
            onClick={onTriggerProblem}
            disabled={loading || !canOperate}
            className="!text-critical-600 !border-critical-100 hover:!bg-critical-50 hover:!border-critical-500/40"
          >
            <IconWarning width={15} height={15} />
            Simulate fault
          </Button>
        </Tooltip>

        <Tooltip label={canOperate ? "Run fan + ventilation intervention" : "Requires Operator or Admin role"}>
          <Button variant="accent" size="sm" onClick={onRunIntervention} disabled={loading || !canOperate}>
            <IconBolt width={15} height={15} />
            Intervene
          </Button>
        </Tooltip>

        <Button variant="ghost" size="sm" onClick={onLogout} aria-label="Sign out">
          <IconLogout width={16} height={16} />
          <span className="hidden sm:inline">Sign out</span>
        </Button>
      </div>
    </header>
  );
}
