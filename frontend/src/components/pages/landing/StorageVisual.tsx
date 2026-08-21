import { Badge } from "../../watermelon";

const BAYS = [
  { id: "A", x: 150, status: "#4a8552", label: "Chamber A" },
  { id: "B", x: 450, status: "#4a8552", label: "Chamber B" },
  { id: "C", x: 750, status: "#c78a24", label: "Chamber C" },
  { id: "D", x: 150, status: "#bb4a2f", label: "Chamber D" },
  { id: "E", x: 450, status: "#4a8552", label: "Chamber E" },
  { id: "F", x: 750, status: "#4a8552", label: "Chamber F" },
];

function OnionPile({ cx, cy }: { cx: number; cy: number }) {
  const onions = [
    [0, 0, 16],
    [-22, 6, 14],
    [22, 6, 14],
    [-11, -12, 13],
    [11, -12, 13],
    [0, -22, 12],
  ] as const;
  return (
    <g>
      {onions.map(([dx, dy, r], i) => (
        <circle key={i} cx={cx + dx} cy={cy + dy} r={r} fill={i % 2 ? "#eabf62" : "#dda23c"} stroke="#a15219" strokeWidth="1.4" />
      ))}
    </g>
  );
}

function FanBlades({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="26" fill="#f3f7f4" stroke="#35684b" strokeWidth="2.5" />
      <g className="fan-spin">
        {[0, 120, 240].map((rot) => (
          <path
            key={rot}
            d="M0 -3 C -9 -3, -15 -9, -15 -17 C -15 -23, -10 -27, 0 -27 C 10 -27, 15 -23, 15 -17 C 15 -9, 9 -3, 0 -3 Z"
            fill="#48835f"
            transform={`rotate(${rot})`}
          />
        ))}
      </g>
      <circle r="4.5" fill="#1a3325" />
    </g>
  );
}

export default function StorageVisual() {
  return (
    <div>
      <div className="rounded-2xl border border-cream-300/80 bg-white shadow-card p-4 sm:p-6">
        <svg
          viewBox="0 0 1200 640"
          className="w-full h-auto"
          role="img"
          aria-label="Storage facility diagram showing six chambers, sensors, intake and exhaust fans, and airflow between them"
        >
          <defs>
            <linearGradient id="roofFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e3ede6" />
              <stop offset="100%" stopColor="#ffffff" />
            </linearGradient>
          </defs>

          {/* Warehouse shell */}
          <rect x="90" y="140" width="1020" height="440" rx="10" fill="#faf5ea" stroke="#99c0a4" strokeWidth="3" />
          <path d="M70 148 L600 84 L1130 148" fill="none" stroke="#35684b" strokeWidth="5" strokeLinecap="round" />
          <rect x="90" y="560" width="1020" height="10" rx="5" fill="#c4bcab" />

          {/* Main duct */}
          <rect x="104" y="158" width="992" height="18" rx="9" fill="#d8e0bd" stroke="#82954d" strokeWidth="2" />

          {/* Airflow particles */}
          {[
            { path: "M 116 167 L 1084 167", dur: "9s", begin: "0s" },
            { path: "M 116 173 L 1084 173", dur: "9s", begin: "-3s" },
            { path: "M 116 167 L 1084 167", dur: "9s", begin: "-6s" },
            { path: "M 300 176 C 320 260, 420 300, 560 350 C 720 405, 900 430, 1050 520", dur: "7s", begin: "-1s" },
            { path: "M 250 176 C 280 300, 360 420, 520 500 C 700 545, 900 540, 1055 525", dur: "8s", begin: "-4s" },
            { path: "M 900 176 C 880 260, 800 330, 700 380 C 560 445, 380 470, 180 520", dur: "8s", begin: "-2.5s" },
          ].map((p, i) => (
            <circle key={i} r={i < 3 ? 5 : 4} fill={i < 3 ? "#82954d" : "#da8d22"} opacity="0.85">
              <animateMotion dur={p.dur} begin={p.begin} repeatCount="indefinite" path={p.path} />
            </circle>
          ))}

          {/* Bays */}
          {BAYS.map((bay, idx) => {
            const row = idx < 3 ? 0 : 1;
            const y = row === 0 ? 216 : 392;
            const w = 250;
            const h = 138;
            return (
              <g key={bay.id}>
                <rect x={bay.x} y={y} width={w} height={h} rx="12" fill="#ffffff" stroke="#c4dbc9" strokeWidth="2.5" />
                <text x={bay.x + 16} y={y + 30} fontSize="17" fontWeight="700" fill="#2c2721">
                  {bay.label}
                </text>
                <OnionPile cx={bay.x + w / 2} cy={y + h - 42} />
                <circle cx={bay.x + w - 22} cy={y + 24} r="6" fill={bay.status} />
              </g>
            );
          })}

          {/* Sensor nodes */}
          {[
            { x: 470, y: 246 },
            { x: 190, y: 422 },
            { x: 950, y: 246 },
          ].map((s, i) => (
            <g key={i}>
              <circle className="sensor-ring" cx={s.x} cy={s.y} r="7" fill="none" stroke="#da8d22" strokeWidth="2" />
              <circle cx={s.x} cy={s.y} r="5.5" fill="#da8d22" stroke="#fffaf0" strokeWidth="2" />
            </g>
          ))}

          {/* Fans */}
          <FanBlades x={90} y={300} />
          <FanBlades x={1110} y={300} />
          <text x="52" y="356" fontSize="14" fontWeight="700" fill="#35684b" textAnchor="middle">
            Intake
          </text>
          <text x="1148" y="356" fontSize="14" fontWeight="700" fill="#35684b" textAnchor="middle">
            Exhaust
          </text>

          {/* Gas / climate readouts */}
          <g fontFamily="inherit">
            <rect x="428" y="96" width="344" height="34" rx="17" fill="#ffffff" stroke="#c4dbc9" strokeWidth="2" />
            <text x="600" y="118" fontSize="15" fontWeight="600" fill="#5b5244" textAnchor="middle">
              Temperature · Humidity · Gas
            </text>
          </g>
        </svg>
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-4 px-2">
        <Badge tone="info" uppercase={false}>Intake &amp; exhaust fans</Badge>
        <Badge tone="gold" uppercase={false}>Sensor nodes</Badge>
        <Badge tone="neutral" uppercase={false}>Six chambers · continuous airflow</Badge>
      </div>
    </div>
  );
}
