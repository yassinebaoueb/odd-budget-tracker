"use client";

import { useState } from "react";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Cell,
  PieChart,
  Pie,
} from "recharts";
import { motion, AnimatePresence } from "framer-motion";
import {
  PieChart as PieIcon,
  BarChart3,
  Sparkles,
  Trophy,
  Activity,
  Layers,
} from "lucide-react";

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

type ChartDataPoint = {
  sdg: string;
  sdgNumber: number;
  label: string;
  fullName: string;
  score: number;
  percentage: number;
  netAmount: number;
  color: string;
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
  payload?: Array<{ payload: ChartDataPoint }>;
}) {
  if (!active || !payload || !payload.length) return null;

  const data = payload[0].payload;
  const color = data.color || "#3b82f6";

  return (
    <div className="bg-slate-900/95 border border-slate-700/80 backdrop-blur-xl p-3.5 rounded-xl shadow-2xl space-y-2 min-w-[220px]">
      <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
        <span
          className="w-3 h-3 rounded-full shrink-0 shadow-sm"
          style={{ backgroundColor: color }}
        />
        <span className="text-xs font-bold text-white">
          ODD {data.sdgNumber} - {data.fullName}
        </span>
      </div>
      <div className="space-y-1 text-xs">
        <div className="flex justify-between items-center text-slate-300">
          <span>Score ODD :</span>
          <strong className="text-emerald-400 font-bold">{data.score.toFixed(1)}%</strong>
        </div>
        <div className="flex justify-between items-center text-slate-300">
          <span>% du budget total :</span>
          <strong className="text-blue-400 font-bold">{data.percentage.toFixed(2)}%</strong>
        </div>
        <div className="flex justify-between items-center text-slate-300">
          <span>Montant alloué :</span>
          <strong className="text-amber-300 font-mono font-bold">
            {formatter.format(data.netAmount)} TND
          </strong>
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
  const color = SDG_COLORS[sdgNumber] || "#64748b";
  const label = payload.value;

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
        fontSize={10}
        fontWeight={700}
      >
        {label}
      </text>
    </g>
  );
}

export default function SDGRadarChart({ results }: SDGRadarChartProps) {
  const [chartMode, setChartMode] = useState<"radar" | "bars" | "donut">("radar");

  // Build complete dataset for all 17 SDGs
  const fullData: ChartDataPoint[] = Array.from({ length: 17 }, (_, i) => {
    const sdgNumber = i + 1;
    const result = results.find((r) => r.sdg_id === sdgNumber);
    const color = SDG_COLORS[sdgNumber] || result?.sdgs?.color_hex || "#3b82f6";

    return {
      sdg: `ODD ${sdgNumber}`,
      sdgNumber,
      label: SDG_SHORT_LABELS[sdgNumber] || `ODD ${sdgNumber}`,
      fullName: result?.sdgs?.title_fr || SDG_SHORT_LABELS[sdgNumber] || `ODD ${sdgNumber}`,
      score: result ? Math.max(0, Number(result.score)) : 0,
      percentage: result ? Math.max(0, Number(result.percentage_of_budget)) : 0,
      netAmount: result ? Math.max(0, Number(result.net_amount)) : 0,
      color,
    };
  });

  const activeSdgs = fullData.filter((d) => d.score > 0 || d.netAmount > 0);
  const topSdgs = [...activeSdgs].sort((a, b) => b.score - a.score).slice(0, 3);
  const maxScore = Math.max(...fullData.map((d) => d.score), 10);
  const domainMax = Math.ceil(maxScore / 5) * 5;

  if (activeSdgs.length === 0) {
    return (
      <div className="bg-white border border-slate-200 dark:bg-slate-900/60 dark:border-slate-800 rounded-2xl p-10 text-center space-y-4 shadow-xl">
        <div className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto">
          <Activity className="w-8 h-8 animate-pulse" />
        </div>
        <div className="space-y-1">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Aucun résultat de calcul à afficher
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Lancez un calcul en sélectionnant une municipalité et une année ci-dessus pour visualiser les graphiques interactifs des ODD.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 shadow-xl dark:bg-slate-900/80 dark:border-slate-800/80 backdrop-blur-xl rounded-2xl p-6 space-y-6">
      {/* Top Highlights Banner */}
      {topSdgs.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {topSdgs.map((item, idx) => (
            <motion.div
              key={item.sdgNumber}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-slate-50 border border-slate-200/80 dark:bg-slate-800/40 dark:border-slate-700/50 rounded-xl p-3.5 flex items-center justify-between shadow-sm relative overflow-hidden group hover:border-slate-400 dark:hover:border-slate-600 transition"
            >
              <div
                className="absolute top-0 left-0 bottom-0 w-1 rounded-l-xl"
                style={{ backgroundColor: item.color }}
              />
              <div className="pl-2 space-y-1">
                <div className="flex items-center gap-1.5">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    ODD {item.sdgNumber} - {item.label}
                  </span>
                </div>
                <div className="text-lg font-extrabold text-slate-900 dark:text-white font-mono">
                  {item.score.toFixed(1)}%
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {formatter.format(item.netAmount)} TND
                </div>
              </div>

              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold shadow-md shrink-0"
                style={{
                  backgroundColor: item.color + "22",
                  color: item.color,
                  borderColor: item.color + "44",
                }}
              >
                #{idx + 1}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Chart View Switcher Header */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800/80 pb-4 flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-500 dark:text-amber-400" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Visualisation des Contributions ODD
          </h3>
        </div>

        <div className="flex items-center bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200 dark:border-slate-800 gap-1 text-xs">
          <button
            onClick={() => setChartMode("radar")}
            className={`px-3 py-1.5 rounded-lg font-medium transition flex items-center gap-1.5 ${
              chartMode === "radar"
                ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Radar ODD
          </button>
          <button
            onClick={() => setChartMode("bars")}
            className={`px-3 py-1.5 rounded-lg font-medium transition flex items-center gap-1.5 ${
              chartMode === "bars"
                ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            Histogramme
          </button>
          <button
            onClick={() => setChartMode("donut")}
            className={`px-3 py-1.5 rounded-lg font-medium transition flex items-center gap-1.5 ${
              chartMode === "donut"
                ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            <PieIcon className="w-3.5 h-3.5" />
            Donut
          </button>
        </div>
      </div>

      {/* Main Chart Canvas */}
      <div className="min-h-[420px] flex items-center justify-center pt-2">
        <AnimatePresence mode="wait">
          {chartMode === "radar" && (
            <motion.div
              key="radar"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="w-full h-[420px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="75%" data={fullData}>
                  <PolarGrid stroke="#cbd5e1" strokeDasharray="3 3" opacity={0.7} />
                  <PolarAngleAxis dataKey="sdg" tick={<CustomAxisTick />} />
                  <PolarRadiusAxis
                    angle={90}
                    domain={[0, domainMax]}
                    tick={{ fontSize: 10, fill: "#64748b" }}
                    tickCount={5}
                    axisLine={false}
                  />
                  <Radar
                    name="Score ODD"
                    dataKey="score"
                    stroke="#2563eb"
                    strokeWidth={2.5}
                    fill="url(#radarGradient)"
                    fillOpacity={0.45}
                    animationDuration={1000}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <defs>
                    <radialGradient id="radarGradient" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.8} />
                      <stop offset="100%" stopColor="#1d4ed8" stopOpacity={0.25} />
                    </radialGradient>
                  </defs>
                </RadarChart>
              </ResponsiveContainer>
            </motion.div>
          )}

          {chartMode === "bars" && (
            <motion.div
              key="bars"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="w-full h-[420px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={activeSdgs}
                  layout="vertical"
                  margin={{ top: 10, right: 30, left: 20, bottom: 10 }}
                >
                  <XAxis type="number" domain={[0, "auto"]} stroke="#64748b" fontSize={11} />
                  <YAxis
                    type="category"
                    dataKey="label"
                    stroke="#64748b"
                    fontSize={11}
                    width={90}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="score" radius={[0, 8, 8, 0]} animationDuration={1000}>
                    {activeSdgs.map((entry) => (
                      <Cell key={entry.sdgNumber} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </motion.div>
          )}

          {chartMode === "donut" && (
            <motion.div
              key="donut"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="w-full h-[420px] flex items-center justify-center"
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={activeSdgs}
                    dataKey="netAmount"
                    nameKey="label"
                    cx="50%"
                    cy="50%"
                    innerRadius={80}
                    outerRadius={140}
                    paddingAngle={3}
                    animationDuration={1000}
                  >
                    {activeSdgs.map((entry) => (
                      <Cell key={entry.sdgNumber} fill={entry.color} stroke="#ffffff" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* UN SDG Official Palette Legend Bar */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800/80 flex items-center justify-between flex-wrap gap-2 text-[11px] text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-1.5 font-medium">
          <Trophy className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
          <span>Calcul conforme aux coefficients ODD (signe × poids × montant)</span>
        </div>
        <div className="flex items-center gap-1">
          {activeSdgs.map((s) => (
            <span
              key={s.sdgNumber}
              className="w-2.5 h-2.5 rounded-full inline-block shadow-sm"
              style={{ backgroundColor: s.color }}
              title={`ODD ${s.sdgNumber} - ${s.label}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
