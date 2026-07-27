"use client";

import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

/** Official UN SDG colors */
const SDG_COLORS: Record<number, string> = {
  1: "#E5243B",
  2: "#DDA63A",
  3: "#4C9F38",
  4: "#C5192D",
  5: "#FF3A21",
  6: "#26BDE2",
  7: "#FCC30B",
  8: "#A21942",
  9: "#FD6925",
  10: "#DD1367",
  11: "#FD9D24",
  12: "#BF8B2E",
  13: "#3F7E44",
  14: "#0A97D9",
  15: "#56C02B",
  16: "#00689D",
  17: "#19486A",
};

const SDG_SHORT_LABELS: Record<number, string> = {
  1: "Pauvreté",
  2: "Faim",
  3: "Santé",
  4: "Éducation",
  5: "Égalité",
  6: "Eau",
  7: "Énergie",
  8: "Travail",
  9: "Industrie",
  10: "Inégalités",
  11: "Villes",
  12: "Conso.",
  13: "Climat",
  14: "Océans",
  15: "Biodiversité",
  16: "Paix",
  17: "Partenariats",
};

type ResultRow = {
  sdg_id: number;
  net_amount: number;
  percentage_of_budget: number;
  score: number;
  sdgs?: { number: number; title_fr: string; color_hex: string | null } | null;
};

type RadarDataPoint = {
  sdg: string;
  sdgNumber: number;
  score: number;
  percentage: number;
  netAmount: number;
  fullMark: number;
};

type SDGRadarChartProps = {
  results: ResultRow[];
};

const formatter = new Intl.NumberFormat("fr-FR");

function CustomTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: RadarDataPoint }>;
}) {
  if (!active || !payload || !payload.length) return null;

  const data = payload[0].payload;
  const color = SDG_COLORS[data.sdgNumber] || "#6366f1";

  return (
    <div className="radar-tooltip">
      <div className="radar-tooltip-header" style={{ borderColor: color }}>
        <span
          className="radar-tooltip-dot"
          style={{ backgroundColor: color }}
        />
        ODD {data.sdgNumber} — {SDG_SHORT_LABELS[data.sdgNumber]}
      </div>
      <div className="radar-tooltip-body">
        <div className="radar-tooltip-row">
          <span>Score</span>
          <strong>{data.score.toFixed(1)}%</strong>
        </div>
        <div className="radar-tooltip-row">
          <span>% du budget</span>
          <strong>{data.percentage.toFixed(2)}%</strong>
        </div>
        <div className="radar-tooltip-row">
          <span>Montant net</span>
          <strong>{formatter.format(data.netAmount)} TND</strong>
        </div>
      </div>
    </div>
  );
}

function CustomAxisTick({
  x,
  y,
  payload,
}: {
  x?: number;
  y?: number;
  payload?: { value: string; index: number };
}) {
  if (!payload || x === undefined || y === undefined) return null;

  const sdgNumber = payload.index + 1;
  const color = SDG_COLORS[sdgNumber] || "#94a3b8";
  const label = payload.value;

  // Offset labels outward from center
  const cx = 0;
  const cy = 0;
  const dx = x - cx;
  const dy = y - cy;
  const dist = Math.sqrt(dx * dx + dy * dy);
  const offsetFactor = dist > 0 ? 14 / dist : 0;
  const nx = x + dx * offsetFactor;
  const ny = y + dy * offsetFactor;

  return (
    <g>
      <text
        x={nx}
        y={ny}
        textAnchor="middle"
        dominantBaseline="central"
        fill={color}
        fontSize={11}
        fontWeight={600}
      >
        {label}
      </text>
    </g>
  );
}

export default function SDGRadarChart({ results }: SDGRadarChartProps) {
  // Build data for all 17 SDGs (even those with score 0)
  const data: RadarDataPoint[] = Array.from({ length: 17 }, (_, i) => {
    const sdgNumber = i + 1;
    const result = results.find((r) => r.sdg_id === sdgNumber);

    return {
      sdg: `ODD ${sdgNumber}`,
      sdgNumber,
      score: result ? Number(result.score) : 0,
      percentage: result ? Number(result.percentage_of_budget) : 0,
      netAmount: result ? Number(result.net_amount) : 0,
      fullMark: 100,
    };
  });

  const maxScore = Math.max(...data.map((d) => d.score), 10);
  // Round up to a nice number for the axis
  const domainMax = Math.ceil(maxScore / 5) * 5;

  const hasData = data.some((d) => d.score > 0);

  if (!hasData) {
    return (
      <div className="radar-empty">
        <p>Aucune donnée à visualiser. Lancez un calcul pour voir le graphique radar.</p>
      </div>
    );
  }

  return (
    <div className="radar-chart-container">
      <ResponsiveContainer width="100%" height={420}>
        <RadarChart cx="50%" cy="50%" outerRadius="75%" data={data}>
          <PolarGrid
            stroke="var(--color-border, #e2e8f0)"
            strokeOpacity={0.6}
          />
          <PolarAngleAxis
            dataKey="sdg"
            tick={<CustomAxisTick />}
          />
          <PolarRadiusAxis
            angle={90}
            domain={[0, domainMax]}
            tick={{ fontSize: 10, fill: "#94a3b8" }}
            tickCount={5}
            axisLine={false}
          />
          <Radar
            name="Score ODD"
            dataKey="score"
            stroke="#6366f1"
            strokeWidth={2}
            fill="url(#radarGradient)"
            fillOpacity={0.35}
            animationDuration={1200}
            animationEasing="ease-out"
          />
          <Tooltip content={<CustomTooltip />} />
          <defs>
            <radialGradient id="radarGradient" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#818cf8" stopOpacity={0.8} />
              <stop offset="100%" stopColor="#6366f1" stopOpacity={0.2} />
            </radialGradient>
          </defs>
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
