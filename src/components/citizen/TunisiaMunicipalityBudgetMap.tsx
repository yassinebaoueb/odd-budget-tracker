"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  Banknote,
  Building2,
  CalendarDays,
  Crosshair,
  Info,
  Landmark,
  MapPin,
  Minus,
  PieChart,
  Plus,
  RefreshCw,
  TrendingUp,
  UsersRound,
  WalletCards,
} from "lucide-react";

type OddFunding = {
  oddNumber: number;
  oddName: string;
  amount: number;
  percentage: number;
  color: string;
};

type FundedProject = {
  id: number;
  name: string;
  oddNumber: number;
  amount: number;
};

export type MunicipalityBudgetData = {
  id: number;
  name: string;
  governorate: string;
  population: number;
  budgetPlanned: number;
  budgetRealized: number;
  executionRate: number;
  budgetTotal: number;
  budgetOdd: number;
  score: number;
  oddDominant: string;
  oddCount: number;
  budgetAligned: number;
  nationalAverageAligned: number;
  updated: string;
  source: string;
  publicationStatus: "publie" | "incomplet" | "en_attente";
  mayorComment: string;
  odds: OddFunding[];
  projects: FundedProject[];
};

type MapShape = {
  municipalityId: number;
  labelX: number;
  labelY: number;
  path: string;
};

const formatter = new Intl.NumberFormat("fr-FR");

const municipalities: MunicipalityBudgetData[] = [
  {
    id: 1,
    name: "Sousse",
    governorate: "Sousse",
    population: 285000,
    budgetPlanned: 27400000,
    budgetRealized: 23100000,
    executionRate: 84,
    budgetTotal: 25400000,
    budgetOdd: 18600000,
    score: 78,
    oddDominant: "ODD 11",
    oddCount: 12,
    budgetAligned: 73,
    nationalAverageAligned: 61,
    updated: "15/05/2025",
    source: "Budget municipal 2025 - Commune de Sousse",
    publicationStatus: "publie",
    mayorComment: "La priorite 2025 porte sur la voirie, l'eclairage public et l'amelioration des services de proximite.",
    odds: [
      { oddNumber: 11, oddName: "Villes et communautes durables", amount: 6200000, percentage: 34, color: "#FD9D24" },
      { oddNumber: 7, oddName: "Energie propre", amount: 3100000, percentage: 17, color: "#FCC30B" },
      { oddNumber: 6, oddName: "Eau propre", amount: 2400000, percentage: 13, color: "#26BDE2" },
      { oddNumber: 4, oddName: "Education de qualite", amount: 1600000, percentage: 9, color: "#C5192D" },
    ],
    projects: [
      { id: 1, name: "Rehabilitation des routes", oddNumber: 11, amount: 1250000 },
      { id: 2, name: "Eclairage public", oddNumber: 7, amount: 980000 },
      { id: 3, name: "Gestion des dechets", oddNumber: 12, amount: 760000 },
      { id: 4, name: "Construction d'une ecole", oddNumber: 4, amount: 1500000 },
    ],
  },
  {
    id: 2,
    name: "Tunis",
    governorate: "Tunis",
    population: 638845,
    budgetPlanned: 45600000,
    budgetRealized: 38200000,
    executionRate: 84,
    budgetTotal: 41200000,
    budgetOdd: 29100000,
    score: 82,
    oddDominant: "ODD 11",
    oddCount: 14,
    budgetAligned: 71,
    nationalAverageAligned: 61,
    updated: "21/05/2025",
    source: "Budget municipal 2025 - Commune de Tunis",
    publicationStatus: "publie",
    mayorComment: "Les investissements publies visent la modernisation des services municipaux et la qualite de l'espace public.",
    odds: [
      { oddNumber: 11, oddName: "Villes et communautes durables", amount: 10400000, percentage: 36, color: "#FD9D24" },
      { oddNumber: 9, oddName: "Industrie, innovation et infrastructure", amount: 5100000, percentage: 18, color: "#FD6925" },
      { oddNumber: 16, oddName: "Paix, justice et institutions efficaces", amount: 3600000, percentage: 12, color: "#00689D" },
    ],
    projects: [
      { id: 1, name: "Modernisation des services municipaux", oddNumber: 16, amount: 2200000 },
      { id: 2, name: "Requalification des espaces publics", oddNumber: 11, amount: 3400000 },
      { id: 3, name: "Amenagement de voiries", oddNumber: 9, amount: 1900000 },
    ],
  },
  {
    id: 3,
    name: "Sfax",
    governorate: "Sfax",
    population: 330440,
    budgetPlanned: 34200000,
    budgetRealized: 27100000,
    executionRate: 79,
    budgetTotal: 31800000,
    budgetOdd: 20700000,
    score: 69,
    oddDominant: "ODD 9",
    oddCount: 10,
    budgetAligned: 65,
    nationalAverageAligned: 61,
    updated: "10/05/2025",
    source: "Budget municipal 2025 - Commune de Sfax",
    publicationStatus: "publie",
    mayorComment: "La mairie publie une forte orientation vers l'infrastructure, l'assainissement et la gestion des dechets.",
    odds: [
      { oddNumber: 9, oddName: "Industrie, innovation et infrastructure", amount: 7200000, percentage: 35, color: "#FD6925" },
      { oddNumber: 12, oddName: "Consommation et production responsables", amount: 4100000, percentage: 20, color: "#BF8B2E" },
      { oddNumber: 6, oddName: "Eau propre", amount: 2900000, percentage: 14, color: "#26BDE2" },
    ],
    projects: [
      { id: 1, name: "Reseau d'assainissement", oddNumber: 6, amount: 1300000 },
      { id: 2, name: "Gestion des dechets", oddNumber: 12, amount: 1100000 },
      { id: 3, name: "Infrastructure logistique", oddNumber: 9, amount: 2800000 },
    ],
  },
  {
    id: 4,
    name: "Bizerte",
    governorate: "Bizerte",
    population: 142966,
    budgetPlanned: 20100000,
    budgetRealized: 15100000,
    executionRate: 75,
    budgetTotal: 18900000,
    budgetOdd: 9800000,
    score: 61,
    oddDominant: "ODD 14",
    oddCount: 8,
    budgetAligned: 52,
    nationalAverageAligned: 61,
    updated: "02/05/2025",
    source: "Budget municipal 2025 - Commune de Bizerte",
    publicationStatus: "incomplet",
    mayorComment: "Certaines lignes restent en cours de consolidation ; les projets littoraux et reseaux d'eau sont prioritaires.",
    odds: [
      { oddNumber: 14, oddName: "Vie aquatique", amount: 2900000, percentage: 30, color: "#0A97D9" },
      { oddNumber: 11, oddName: "Villes et communautes durables", amount: 2400000, percentage: 24, color: "#FD9D24" },
      { oddNumber: 6, oddName: "Eau propre", amount: 1500000, percentage: 15, color: "#26BDE2" },
    ],
    projects: [
      { id: 1, name: "Protection du littoral", oddNumber: 14, amount: 820000 },
      { id: 2, name: "Renovation de l'eclairage", oddNumber: 7, amount: 420000 },
      { id: 3, name: "Maintenance des reseaux d'eau", oddNumber: 6, amount: 650000 },
    ],
  },
  {
    id: 5,
    name: "Kairouan",
    governorate: "Kairouan",
    population: 186653,
    budgetPlanned: 23600000,
    budgetRealized: 17800000,
    executionRate: 75,
    budgetTotal: 22100000,
    budgetOdd: 13200000,
    score: 66,
    oddDominant: "ODD 4",
    oddCount: 9,
    budgetAligned: 60,
    nationalAverageAligned: 61,
    updated: "18/04/2025",
    source: "Budget municipal 2025 - Commune de Kairouan",
    publicationStatus: "publie",
    mayorComment: "Les donnees publiees mettent en avant l'education, la sante locale et les infrastructures de base.",
    odds: [
      { oddNumber: 4, oddName: "Education de qualite", amount: 4600000, percentage: 35, color: "#C5192D" },
      { oddNumber: 3, oddName: "Bonne sante et bien-etre", amount: 2700000, percentage: 20, color: "#4C9F38" },
      { oddNumber: 11, oddName: "Villes et communautes durables", amount: 2200000, percentage: 17, color: "#FD9D24" },
    ],
    projects: [
      { id: 1, name: "Construction d'une ecole", oddNumber: 4, amount: 1500000 },
      { id: 2, name: "Centre de sante municipal", oddNumber: 3, amount: 900000 },
      { id: 3, name: "Rehabilitation de routes locales", oddNumber: 11, amount: 780000 },
    ],
  },
  {
    id: 6,
    name: "Gabes",
    governorate: "Gabes",
    population: 152921,
    budgetPlanned: 21900000,
    budgetRealized: 16500000,
    executionRate: 75,
    budgetTotal: 20500000,
    budgetOdd: 11900000,
    score: 64,
    oddDominant: "ODD 6",
    oddCount: 9,
    budgetAligned: 58,
    nationalAverageAligned: 61,
    updated: "28/04/2025",
    source: "Budget municipal 2025 - Commune de Gabes",
    publicationStatus: "publie",
    mayorComment: "La lecture budgetaire montre une attention particuliere a l'eau, au climat et a la gestion des dechets.",
    odds: [
      { oddNumber: 6, oddName: "Eau propre", amount: 3900000, percentage: 33, color: "#26BDE2" },
      { oddNumber: 13, oddName: "Lutte contre les changements climatiques", amount: 2600000, percentage: 22, color: "#3F7E44" },
      { oddNumber: 12, oddName: "Consommation et production responsables", amount: 1700000, percentage: 14, color: "#BF8B2E" },
    ],
    projects: [
      { id: 1, name: "Reseau d'assainissement", oddNumber: 6, amount: 1300000 },
      { id: 2, name: "Programme climat local", oddNumber: 13, amount: 860000 },
      { id: 3, name: "Tri et collecte des dechets", oddNumber: 12, amount: 520000 },
    ],
  },
];

function createMunicipality(
  id: number,
  name: string,
  governorate: string,
  budgetOdd: number,
  dominantOdd = 11,
): MunicipalityBudgetData {
  const budgetTotal = Math.round(budgetOdd / 0.62);
  const score = 52 + ((id * 7) % 34);
  const budgetAligned = Math.min(86, Math.max(42, score - 5));
  const budgetPlanned = Math.round(budgetTotal * 1.08);
  const budgetRealized = Math.round(budgetTotal * (0.68 + (id % 5) * 0.035));
  const executionRate = Math.round((budgetRealized / budgetPlanned) * 100);

  return {
    id,
    name,
    governorate,
    population: 45000 + id * 8400,
    budgetPlanned,
    budgetRealized,
    executionRate,
    budgetTotal,
    budgetOdd,
    score,
    oddDominant: `ODD ${dominantOdd}`,
    oddCount: 6 + (id % 9),
    budgetAligned,
    nationalAverageAligned: 61,
    updated: "15/05/2025",
    source: `Budget municipal 2025 - Commune de ${name}`,
    publicationStatus: id % 7 === 0 ? "incomplet" : "publie",
    mayorComment: `La commune de ${name} publie ses priorites budgetaires pour faciliter le suivi citoyen des projets lies aux ODD.`,
    odds: [
      { oddNumber: dominantOdd, oddName: getOddName(dominantOdd), amount: Math.round(budgetOdd * 0.36), percentage: 36, color: getOddColor(dominantOdd) },
      { oddNumber: 11, oddName: "Villes et communautes durables", amount: Math.round(budgetOdd * 0.24), percentage: 24, color: "#FD9D24" },
      { oddNumber: 6, oddName: "Eau propre et assainissement", amount: Math.round(budgetOdd * 0.16), percentage: 16, color: "#26BDE2" },
      { oddNumber: 4, oddName: "Education de qualite", amount: Math.round(budgetOdd * 0.1), percentage: 10, color: "#C5192D" },
    ],
    projects: [
      { id: 1, name: "Rehabilitation des routes", oddNumber: 11, amount: Math.round(budgetOdd * 0.08) },
      { id: 2, name: "Eclairage public", oddNumber: 7, amount: Math.round(budgetOdd * 0.06) },
      { id: 3, name: "Gestion des dechets", oddNumber: 12, amount: Math.round(budgetOdd * 0.05) },
      { id: 4, name: "Service municipal de proximite", oddNumber: dominantOdd, amount: Math.round(budgetOdd * 0.07) },
    ],
  };
}

function getOddName(oddNumber: number) {
  const names: Record<number, string> = {
    3: "Bonne sante et bien-etre",
    4: "Education de qualite",
    6: "Eau propre et assainissement",
    7: "Energie propre",
    9: "Industrie, innovation et infrastructure",
    11: "Villes et communautes durables",
    12: "Consommation et production responsables",
    13: "Lutte contre les changements climatiques",
    14: "Vie aquatique",
    15: "Vie terrestre",
    16: "Paix, justice et institutions efficaces",
  };
  return names[oddNumber] ?? "Objectif de Developpement Durable";
}

function getOddColor(oddNumber: number) {
  const colors: Record<number, string> = {
    3: "#4C9F38",
    4: "#C5192D",
    6: "#26BDE2",
    7: "#FCC30B",
    9: "#FD6925",
    11: "#FD9D24",
    12: "#BF8B2E",
    13: "#3F7E44",
    14: "#0A97D9",
    15: "#56C02B",
    16: "#00689D",
  };
  return colors[oddNumber] ?? "#0F4C81";
}

const additionalMunicipalities: MunicipalityBudgetData[] = [
  createMunicipality(7, "Ariana", "Ariana", 8400000, 16),
  createMunicipality(8, "Ben Arous", "Ben Arous", 7600000, 11),
  createMunicipality(9, "Nabeul", "Nabeul", 9300000, 6),
  createMunicipality(10, "Jendouba", "Jendouba", 5200000, 15),
  createMunicipality(11, "Beja", "Beja", 4800000, 3),
  createMunicipality(12, "Le Kef", "Le Kef", 4100000, 4),
  createMunicipality(13, "Siliana", "Siliana", 3900000, 11),
  createMunicipality(14, "Zaghouan", "Zaghouan", 4400000, 6),
  createMunicipality(15, "Monastir", "Monastir", 8700000, 7),
  createMunicipality(16, "Mahdia", "Mahdia", 6100000, 14),
  createMunicipality(17, "Kasserine", "Kasserine", 5600000, 3),
  createMunicipality(18, "Sidi Bouzid", "Sidi Bouzid", 5300000, 4),
  createMunicipality(19, "Gafsa", "Gafsa", 7200000, 9),
  createMunicipality(20, "Tozeur", "Tozeur", 3500000, 7),
  createMunicipality(21, "Kebili", "Kebili", 3700000, 13),
  createMunicipality(22, "Medenine", "Medenine", 6800000, 12),
  createMunicipality(23, "Tataouine", "Tataouine", 3200000, 13),
  createMunicipality(24, "Djerba Midoun", "Medenine", 5900000, 14),
  createMunicipality(25, "Menzel Bourguiba", "Bizerte", 4600000, 9),
  createMunicipality(26, "Hammamet", "Nabeul", 6500000, 11),
  createMunicipality(27, "El Jem", "Mahdia", 3000000, 4),
  createMunicipality(28, "Moknine", "Monastir", 4200000, 7),
  createMunicipality(29, "Metlaoui", "Gafsa", 3400000, 9),
  createMunicipality(30, "Douz", "Kebili", 3100000, 13),
];

const allMunicipalities = [...municipalities, ...additionalMunicipalities];

const mapShapes: MapShape[] = [
  {
    municipalityId: 2,
    labelX: 176,
    labelY: 72,
    path: "M151 31 C176 20 210 30 224 54 C237 77 228 104 204 118 C174 132 137 116 130 85 C124 61 133 40 151 31 Z",
  },
  {
    municipalityId: 4,
    labelX: 212,
    labelY: 112,
    path: "M205 94 C229 91 252 106 256 130 C260 153 243 171 220 174 C196 177 176 162 173 139 C170 116 183 99 205 94 Z",
  },
  {
    municipalityId: 1,
    labelX: 213,
    labelY: 235,
    path: "M197 196 C224 190 250 205 258 231 C266 257 250 281 222 287 C194 292 170 275 165 248 C160 223 172 202 197 196 Z",
  },
  {
    municipalityId: 5,
    labelX: 150,
    labelY: 250,
    path: "M132 209 C158 198 190 210 199 239 C208 268 189 295 158 299 C132 302 110 285 105 258 C101 235 111 218 132 209 Z",
  },
  {
    municipalityId: 3,
    labelX: 220,
    labelY: 330,
    path: "M200 292 C229 284 259 301 267 331 C274 361 254 389 222 394 C193 399 169 380 164 351 C159 324 173 300 200 292 Z",
  },
  {
    municipalityId: 6,
    labelX: 172,
    labelY: 413,
    path: "M146 370 C179 357 216 374 228 409 C241 446 217 483 177 487 C143 491 115 469 109 435 C103 405 118 381 146 370 Z",
  },
  { municipalityId: 7, labelX: 192, labelY: 118, path: "" },
  { municipalityId: 8, labelX: 195, labelY: 144, path: "" },
  { municipalityId: 9, labelX: 244, labelY: 136, path: "" },
  { municipalityId: 10, labelX: 103, labelY: 133, path: "" },
  { municipalityId: 11, labelX: 141, labelY: 160, path: "" },
  { municipalityId: 12, labelX: 101, labelY: 213, path: "" },
  { municipalityId: 13, labelX: 146, labelY: 206, path: "" },
  { municipalityId: 14, labelX: 207, labelY: 184, path: "" },
  { municipalityId: 15, labelX: 224, labelY: 258, path: "" },
  { municipalityId: 16, labelX: 240, labelY: 284, path: "" },
  { municipalityId: 17, labelX: 117, labelY: 280, path: "" },
  { municipalityId: 18, labelX: 158, labelY: 316, path: "" },
  { municipalityId: 19, labelX: 121, labelY: 392, path: "" },
  { municipalityId: 20, labelX: 74, labelY: 422, path: "" },
  { municipalityId: 21, labelX: 128, labelY: 490, path: "" },
  { municipalityId: 22, labelX: 246, labelY: 500, path: "" },
  { municipalityId: 23, labelX: 191, labelY: 570, path: "" },
  { municipalityId: 24, labelX: 272, labelY: 435, path: "" },
  { municipalityId: 25, labelX: 205, labelY: 96, path: "" },
  { municipalityId: 26, labelX: 267, labelY: 160, path: "" },
  { municipalityId: 27, labelX: 218, labelY: 308, path: "" },
  { municipalityId: 28, labelX: 232, labelY: 240, path: "" },
  { municipalityId: 29, labelX: 96, labelY: 370, path: "" },
  { municipalityId: 30, labelX: 116, labelY: 455, path: "" },
];

export function TunisiaMunicipalityBudgetMap({
  data = allMunicipalities,
}: {
  data?: MunicipalityBudgetData[];
}) {
  const [selectedMunicipalityId, setSelectedMunicipalityId] = useState<number | null>(1);
  const [hoveredMunicipalityId, setHoveredMunicipalityId] = useState<number | null>(null);
  const [mapZoom, setMapZoom] = useState(1);
  const [mapOffset, setMapOffset] = useState({ x: 0, y: 0 });

  const selectedMunicipality = useMemo(
    () => data.find((municipality) => municipality.id === selectedMunicipalityId) ?? null,
    [data, selectedMunicipalityId],
  );

  const zoomIn = () => setMapZoom((current) => Math.min(1.8, Number((current + 0.15).toFixed(2))));
  const zoomOut = () => setMapZoom((current) => Math.max(0.8, Number((current - 0.15).toFixed(2))));
  const resetMapView = () => {
    setMapZoom(1);
    setMapOffset({ x: 0, y: 0 });
  };

  const panMap = (x: number, y: number) => {
    setMapOffset((current) => ({
      x: Math.max(-80, Math.min(80, current.x + x)),
      y: Math.max(-80, Math.min(80, current.y + y)),
    }));
  };

  return (
    <section className="font-['Inter',sans-serif] rounded-[10px] border border-slate-200 bg-white shadow-sm">
      <style>{`
        @keyframes oddBudgetFade {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
      <div className="grid gap-0 xl:grid-cols-[minmax(540px,51%)_minmax(540px,49%)]">
        <div className="border-b border-slate-200 p-4 sm:p-5 xl:border-b-0 xl:border-r">
          <div className="mb-4">
            <h2 className="text-2xl font-black text-[#071C4D]">Carte des municipalites de Tunisie</h2>
            <p className="mt-1 text-sm font-medium text-slate-600">
              Cliquez sur une municipalite pour afficher ses informations budgetaires et ODD.
            </p>
          </div>

          <div className="relative rounded-[10px] border border-[#D8E4F0] bg-gradient-to-br from-[#F8FBFE] via-[#EFF7FD] to-white p-4">
            <div className="absolute left-4 top-4 z-10 rounded-[10px] border border-[#D7E5F1] bg-white/95 p-4 shadow-sm backdrop-blur">
              <h3 className="text-sm font-black text-[#071C4D]">Budget ODD (TND)</h3>
              <div className="mt-3 space-y-3 text-sm font-semibold text-slate-700">
                {[
                  ["#0F4C81", "+ de 10 M"],
                  ["#2F80C3", "5 M - 10 M"],
                  ["#76B3E8", "1 M - 5 M"],
                  ["#B8D8F2", "500 K - 1 M"],
                  ["#E1EEF8", "- de 500 K"],
                  ["#E5E7EB", "Aucune donnee"],
                ].map(([color, label]) => (
                  <span key={label} className="flex items-center gap-3">
                    <i className="h-4 w-4 rounded-full" style={{ background: color }} />
                    {label}
                  </span>
                ))}
              </div>
            </div>

            <div className="absolute left-4 top-[210px] z-10 overflow-hidden rounded-[10px] border border-[#D7E5F1] bg-white shadow-sm">
              <button
                type="button"
                onClick={zoomIn}
                className="grid h-11 w-11 place-items-center border-b border-slate-200 text-[#0F4C81] transition hover:bg-[#EAF3FB]"
                aria-label="Zoomer la carte"
              >
                <Plus className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={zoomOut}
                className="grid h-11 w-11 place-items-center border-b border-slate-200 text-[#0F4C81] transition hover:bg-[#EAF3FB]"
                aria-label="Dezoomer la carte"
              >
                <Minus className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={resetMapView}
                className="grid h-11 w-11 place-items-center text-[#0F4C81] transition hover:bg-[#EAF3FB]"
                aria-label="Recentrer la carte"
              >
                <Crosshair className="h-5 w-5" />
              </button>
            </div>

            <div className="absolute bottom-4 right-4 z-10 grid grid-cols-3 gap-1 rounded-[10px] border border-[#D7E5F1] bg-white/95 p-1 shadow-sm backdrop-blur">
              <span />
              <button type="button" onClick={() => panMap(0, -20)} className="grid h-8 w-8 place-items-center rounded-md text-[#0F4C81] hover:bg-[#EAF3FB]" aria-label="Deplacer vers le haut">↑</button>
              <span />
              <button type="button" onClick={() => panMap(-20, 0)} className="grid h-8 w-8 place-items-center rounded-md text-[#0F4C81] hover:bg-[#EAF3FB]" aria-label="Deplacer vers la gauche">←</button>
              <button type="button" onClick={resetMapView} className="grid h-8 w-8 place-items-center rounded-md text-[#0F4C81] hover:bg-[#EAF3FB]" aria-label="Recentrer">•</button>
              <button type="button" onClick={() => panMap(20, 0)} className="grid h-8 w-8 place-items-center rounded-md text-[#0F4C81] hover:bg-[#EAF3FB]" aria-label="Deplacer vers la droite">→</button>
              <span />
              <button type="button" onClick={() => panMap(0, 20)} className="grid h-8 w-8 place-items-center rounded-md text-[#0F4C81] hover:bg-[#EAF3FB]" aria-label="Deplacer vers le bas">↓</button>
              <span />
            </div>

            <div
              role="img"
              aria-label="Carte interactive des municipalites tunisiennes"
              className="relative mx-auto aspect-[2/3] w-full max-w-[520px] overflow-hidden py-4"
            >
              <div
                className="relative h-full w-full transition-transform duration-200 ease-out"
                style={{
                  transform: `translate(${mapOffset.x}px, ${mapOffset.y}px) scale(${mapZoom})`,
                  transformOrigin: "center center",
                }}
              >
                <img
                  src="/tunisia-citizen-map.png"
                  alt="Carte des municipalites tunisiennes"
                  className="h-full w-full object-contain drop-shadow-[0_18px_26px_rgba(15,76,129,0.14)]"
                />
                {mapShapes.map((shape) => {
                  const municipality = data.find((item) => item.id === shape.municipalityId);
                  const isSelected = selectedMunicipalityId === shape.municipalityId;

                  if (!municipality) return null;

                  return (
                    <button
                      key={shape.municipalityId}
                      type="button"
                      onClick={() => setSelectedMunicipalityId(municipality.id)}
                      onMouseEnter={() => setHoveredMunicipalityId(municipality.id)}
                      onMouseLeave={() => setHoveredMunicipalityId(null)}
                      onFocus={() => setHoveredMunicipalityId(municipality.id)}
                      onBlur={() => setHoveredMunicipalityId(null)}
                      aria-label={`Selectionner ${municipality.name}`}
                      className="absolute z-20 -translate-x-1/2 -translate-y-1/2 rounded-full outline-none transition duration-200 hover:scale-125 focus:scale-125"
                      style={{
                        left: `${(shape.labelX / 360) * 100}%`,
                      top: `${((shape.labelY + 22) / 640) * 100}%`,
                      width: isSelected || hoveredMunicipalityId === municipality.id ? 22 : 13,
                      height: isSelected || hoveredMunicipalityId === municipality.id ? 22 : 13,
                      background: isSelected ? "#D62828" : "#0F4C81",
                      border: "2px solid #FFFFFF",
                        boxShadow: isSelected
                          ? "0 0 0 7px rgba(214, 40, 40, 0.14), 0 10px 22px rgba(15, 76, 129, 0.22)"
                          : "0 8px 18px rgba(15, 76, 129, 0.2)",
                      }}
                    >
                      <span className="sr-only">{municipality.name}</span>
                      {(hoveredMunicipalityId === municipality.id || isSelected) && (
                        <span className="pointer-events-none absolute left-7 top-1/2 z-30 -translate-y-1/2 whitespace-nowrap rounded-[10px] border border-[#D7E5F1] bg-white px-3 py-1.5 text-sm font-black text-[#071C4D] shadow-lg">
                          {municipality.name}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="absolute bottom-4 left-4 max-w-[190px] rounded-[10px] border border-[#D7E5F1] bg-white/95 p-4 text-xs font-semibold leading-5 text-slate-600 shadow-sm backdrop-blur">
              <div className="mb-2 flex items-center gap-2 text-[#0F4C81]">
                <Info className="h-4 w-4" />
                <strong>Lecture</strong>
              </div>
              Les donnees affichees sont des lectures budgetaires basees sur les codes budgetaires et coefficients valides.
            </div>
          </div>
        </div>

        <aside className="bg-white p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="text-xl font-black text-[#071C4D]">Municipalite selectionnee</h3>
            <button
              type="button"
              onClick={() => setSelectedMunicipalityId(1)}
              className="inline-flex items-center gap-2 rounded-[10px] border border-red-200 bg-red-50 px-4 py-2 text-sm font-black text-[#D62828] transition hover:bg-red-100"
            >
              <RefreshCw className="h-4 w-4" />
              Reinitialiser
            </button>
          </div>
          {selectedMunicipality ? (
            <MunicipalityDetails municipality={selectedMunicipality} />
          ) : (
            <div className="flex min-h-[520px] flex-col items-center justify-center rounded-[10px] border border-dashed border-slate-300 bg-[#F7F9FC] p-6 text-center">
              <Building2 className="h-10 w-10 text-[#0F4C81]" />
              <p className="mt-4 max-w-xs text-sm font-semibold leading-6 text-slate-600">
                Selectionnez une municipalite sur la carte pour consulter ses donnees budgetaires.
              </p>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}

function MunicipalityDetails({ municipality }: { municipality: MunicipalityBudgetData }) {
  return (
    <div
      key={municipality.id}
      className="rounded-[10px] border border-slate-200 bg-white p-4 shadow-sm"
      style={{ animation: "oddBudgetFade 200ms ease-out" }}
    >
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-[#0B5CAD] text-white">
            <MapPin className="h-6 w-6" />
          </span>
          <div>
            <h3 className="text-2xl font-black text-[#071C4D]">{municipality.name}</h3>
            <p className="mt-1 text-sm font-semibold text-[#0F4C81]">Gouvernorat : {municipality.governorate}</p>
          </div>
        </div>
        <div className="text-left sm:text-right">
          <span className="block text-xs font-semibold text-slate-500">Derniere mise a jour</span>
          <strong className="mt-1 flex items-center gap-2 text-sm font-black text-[#071C4D] sm:justify-end">
            {municipality.updated}
            <CalendarDays className="h-4 w-4 text-[#0B5CAD]" />
          </strong>
          <span className={municipality.publicationStatus === "publie" ? "mt-2 inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-700" : "mt-2 inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-black text-amber-700"}>
            {municipality.publicationStatus === "publie" ? "Donnees publiees" : "Donnees incompletes"}
          </span>
        </div>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <InfoMetric icon={UsersRound} label="Population" value={formatter.format(municipality.population)} />
        <InfoMetric icon={Banknote} label="Budget prevu" value={`${formatter.format(municipality.budgetPlanned)} TND`} />
        <InfoMetric icon={WalletCards} label="Budget realise" value={`${formatter.format(municipality.budgetRealized)} TND`} />
        <InfoMetric icon={TrendingUp} label="Taux d'execution" value={`${municipality.executionRate} %`} />
        <InfoMetric icon={Landmark} label="Budget total" value={`${formatter.format(municipality.budgetTotal)} TND`} />
        <InfoMetric icon={WalletCards} label="Budget ODD" value={`${formatter.format(municipality.budgetOdd)} TND`} />
        <InfoMetric icon={TrendingUp} label="Score d'alignement" value={`${municipality.score} %`} />
        <InfoMetric icon={Crosshair} label="ODD finances" value={`${municipality.oddCount} / 17`} />
        <InfoMetric icon={Building2} label="ODD dominant" value={municipality.oddDominant} accent="orange" />
        <InfoMetric icon={PieChart} label="Budget aligne" value={`${municipality.budgetAligned} %`} />
        <div className="rounded-[10px] border border-slate-200 bg-white p-3 md:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-semibold text-slate-600">Pourcentage du budget aligne</span>
            <strong className="text-lg font-black text-[#071C4D]">{municipality.budgetAligned} %</strong>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-[#0B5CAD]" style={{ width: `${municipality.budgetAligned}%` }} />
          </div>
          <p className="mt-2 text-xs font-semibold text-slate-500">
            Moyenne nationale : {municipality.nationalAverageAligned} %
            <span className={municipality.budgetAligned >= municipality.nationalAverageAligned ? "ml-2 font-black text-emerald-700" : "ml-2 font-black text-amber-700"}>
              {municipality.budgetAligned >= municipality.nationalAverageAligned ? "au-dessus" : "en dessous"}
            </span>
          </p>
        </div>
      </div>

      <section className="mt-5 grid gap-3 md:grid-cols-2">
        <div className="rounded-[10px] border border-slate-200 bg-[#F7F9FC] p-4">
          <h4 className="text-sm font-black text-[#071C4D]">Source officielle</h4>
          <p className="mt-2 text-sm font-semibold leading-6 text-slate-600">{municipality.source}</p>
          <p className="mt-2 text-xs font-semibold text-slate-500">Cette source permet au citoyen de comprendre d'ou viennent les chiffres affiches.</p>
        </div>
        <div className="rounded-[10px] border border-blue-100 bg-[#EAF3FB] p-4">
          <h4 className="text-sm font-black text-[#071C4D]">Commentaire mairie</h4>
          <p className="mt-2 text-sm font-semibold leading-6 text-slate-700">{municipality.mayorComment}</p>
        </div>
      </section>

      <section className="mt-5">
        <div className="grid grid-cols-[minmax(0,1fr)_140px_130px] border-b border-slate-200 pb-3 text-sm font-black text-[#071C4D]">
          <h4>ODD finances</h4>
          <span>Montant (TND)</span>
          <span>Pourcentage</span>
        </div>
        <div className="divide-y divide-slate-100">
          {municipality.odds.map((odd) => (
            <div key={odd.oddNumber} className="grid grid-cols-[minmax(0,1fr)_140px_130px] items-center gap-3 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <img
                  src={`/odd/odd-${odd.oddNumber}.png`}
                  alt={`ODD ${odd.oddNumber}`}
                  className="h-10 w-10 rounded-md object-cover"
                  style={{ backgroundColor: odd.color }}
                />
                <div className="min-w-0">
                  <strong className="block text-sm font-black text-[#071C4D]">ODD {odd.oddNumber}</strong>
                  <span className="block truncate text-xs font-semibold text-slate-500">{odd.oddName}</span>
                </div>
              </div>
              <strong className="text-sm font-black text-[#071C4D]">{formatter.format(odd.amount)}</strong>
              <div className="grid grid-cols-[minmax(0,1fr)_40px] items-center gap-3">
                <span className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <i className="block h-full rounded-full bg-[#0B5CAD]" style={{ width: `${odd.percentage}%` }} />
                </span>
                <strong className="text-sm font-black text-[#071C4D]">{odd.percentage} %</strong>
              </div>
            </div>
          ))}
        </div>
        <button type="button" className="mt-2 inline-flex items-center gap-2 text-sm font-black text-[#0B5CAD]">
          Voir tous les ODD finances ({municipality.oddCount})
          <ArrowRight className="h-4 w-4" />
        </button>
      </section>

      <section className="mt-5 rounded-[10px] border border-slate-200 bg-white">
        <h4 className="border-b border-slate-200 p-4 text-lg font-black text-[#071C4D]">Realisations financees</h4>
        <div className="grid grid-cols-[minmax(0,1fr)_130px_140px] bg-[#F7F9FC] px-4 py-2 text-xs font-black text-slate-600">
          <span>Projet / Realisation</span>
          <span>ODD associe</span>
          <span>Montant (TND)</span>
        </div>
        <div className="divide-y divide-slate-100 px-4">
          {municipality.projects.map((project) => (
            <div key={project.id} className="grid grid-cols-[minmax(0,1fr)_130px_140px] items-center gap-3 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid h-7 w-7 place-items-center rounded-md bg-[#EAF3FB] text-[#0F4C81]">
                  <Banknote className="h-4 w-4" />
                </span>
                <strong className="block truncate text-sm font-black text-slate-950">{project.name}</strong>
              </div>
              <span className="w-max rounded-md border border-orange-200 bg-orange-50 px-2 py-1 text-xs font-black text-orange-600">
                ODD {project.oddNumber}
              </span>
              <strong className="text-sm font-black text-[#071C4D]">{formatter.format(project.amount)}</strong>
            </div>
          ))}
        </div>
        <button type="button" className="m-4 inline-flex items-center gap-2 text-sm font-black text-[#0B5CAD]">
          Voir toutes les realisations ({municipality.projects.length * 4 + 2})
          <ArrowRight className="h-4 w-4" />
        </button>
      </section>
    </div>
  );
}

function InfoMetric({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon?: typeof Building2;
  label: string;
  value: string;
  accent?: "orange";
}) {
  return (
    <div className="rounded-[10px] border border-slate-200 bg-white p-3 shadow-sm">
      <span className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.08em] text-slate-500">
        {Icon && (
          <span className={accent === "orange" ? "grid h-9 w-9 place-items-center rounded-md bg-orange-50 text-orange-500" : "grid h-9 w-9 place-items-center rounded-md bg-[#EAF3FB] text-[#0F4C81]"}>
            <Icon className="h-5 w-5" />
          </span>
        )}
        {label}
      </span>
      <strong className="mt-2 block text-xl font-black text-[#071C4D]">{value}</strong>
    </div>
  );
}

export default TunisiaMunicipalityBudgetMap;
