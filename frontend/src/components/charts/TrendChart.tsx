import { useId } from "react";

export function Sparkline({ data, color }: { data: number[]; color: string }) {
  const w = 110;
  const h = 30;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const pts = data
    .map((v, i) => `${(i / (data.length - 1)) * w},${h - 3 - ((v - min) / span) * (h - 6)}`)
    .join(" ");
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden className="shrink-0">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export interface TrendChartProps {
  data: number[];
  color: string;
  gradId?: string;
  suffix?: string;
  xLabels: [string, string, string];
  bandLow?: number;
  bandHigh?: number;
  yMin: number;
  yMax: number;
}

export function TrendChart({
  data,
  color,
  gradId,
  suffix = "",
  xLabels,
  bandLow,
  bandHigh,
  yMin,
  yMax,
}: TrendChartProps) {
  const autoId = useId().replace(/:/g, "");
  const gid = gradId ?? `grad-${autoId}`;

  const W = 600;
  const H = 230;
  const padL = 10;
  const padR = 10;
  const padT = 16;
  const padB = 26;

  const lo = Math.min(yMin, Math.min(...data));
  const hi = Math.max(yMax, Math.max(...data));
  const span = hi - lo || 1;

  const px = (i: number) => padL + (i / (data.length - 1)) * (W - padL - padR);
  const py = (v: number) => padT + (1 - (v - lo) / span) * (H - padT - padB);

  let line = `M ${px(0)} ${py(data[0])}`;
  for (let i = 1; i < data.length; i++) {
    const xc = (px(i - 1) + px(i)) / 2;
    const yc = (py(data[i - 1]) + py(data[i])) / 2;
    line += ` Q ${px(i - 1)} ${py(data[i - 1])} ${xc} ${yc}`;
  }
  line += ` L ${px(data.length - 1)} ${py(data[data.length - 1])}`;

  const area = `${line} L ${px(data.length - 1)} ${H - padB} L ${px(0)} ${H - padB} Z`;
  const lastX = px(data.length - 1);
  const lastY = py(data[data.length - 1]);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Trend chart">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.22" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>

      {[0.25, 0.5, 0.75].map((f) => (
        <line
          key={f}
          x1={padL}
          x2={W - padR}
          y1={padT + f * (H - padT - padB)}
          y2={padT + f * (H - padT - padB)}
          stroke="#e9dec4"
          strokeWidth="1"
          strokeDasharray="3 5"
        />
      ))}

      {bandLow !== undefined && bandHigh !== undefined && (
        <rect
          x={padL}
          y={py(bandHigh)}
          width={W - padL - padR}
          height={Math.max(0, py(bandLow) - py(bandHigh))}
          fill="#4a8552"
          opacity="0.07"
          rx="6"
        />
      )}

      <path d={area} fill={`url(#${gid})`} className="animate-fade-in" />
      <path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        pathLength={1}
        className="chart-line"
      />

      <circle className="sensor-ring" cx={lastX} cy={lastY} r="5" fill="none" stroke={color} strokeWidth="2" />
      <circle cx={lastX} cy={lastY} r="4" fill={color} stroke="#fffaf0" strokeWidth="2" />

      <text x={padL} y={H - 8} fontSize="11" fontWeight="600" fill="#a79b85">
        {xLabels[0]}
      </text>
      <text x={W / 2} y={H - 8} fontSize="11" fontWeight="600" fill="#a79b85" textAnchor="middle">
        {xLabels[1]}
      </text>
      <text x={W - padR} y={H - 8} fontSize="11" fontWeight="600" fill="#a79b85" textAnchor="end">
        {xLabels[2]}
      </text>
      <text x={padL} y={padT - 4} fontSize="11" fontWeight="700" fill="#c4bcab">
        {Math.round(hi)}
        {suffix}
      </text>
    </svg>
  );
}
