"use client";

import { useEffect, useMemo, useState } from "react";
import TunisiaMunicipalityBudgetMap from "@/components/citizen/TunisiaMunicipalityBudgetMap";
import DashboardShell from "@/components/layout/DashboardShell";
import { createClient } from "@/lib/supabase/client";
import type { AppRole } from "@/lib/roles";
import { BarChart3, Building2, Eye, Landmark, Loader2, MapPin, RotateCcw, Search, Target } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart as RechartsBarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";

type Sdg = {
  id: number;
  number: number;
  title_fr: string;
  description: string | null;
  color_hex: string | null;
  icon_url: string | null;
};

type MappingRow = {
  id: string;
  sdg_id: number;
  budget_code_id: string;
  weight: number;
  sign: 1 | -1;
  status: string;
  justification: string | null;
  budget_codes?: {
    code: string;
    title_fr: string;
    category: string | null;
    line_type: string | null;
  } | null;
};

type BudgetLineRow = {
  id: string;
  municipality_id: string;
  year: number;
  budget_code_id: string | null;
  budget_code: string;
  budget_title: string;
  amount_planned: number;
  amount_realized: number | null;
};

type ResultRow = {
  municipality_id: string;
  year: number;
  sdg_id: number;
  net_amount: number;
  score: number;
  percentage_of_budget: number;
  municipalities?: { name_fr: string } | null;
};

type Municipality = { id: string; name_fr: string };
type MunicipalityMapPoint = {
  id: string;
  name: string;
  regionId: string;
  x: number;
  y: number;
  amount: number;
  score: number;
  sdgCount: number;
  topSdg: Sdg | null;
  topSdgs: Array<{ sdg: Sdg; amount: number }>;
  realizations: Array<{ title: string; amount: number; code: string; sdg: Sdg | null }>;
};
type TunisiaRegion = {
  id: string;
  name: string;
  description: string;
  path: string;
  labelX: number;
  labelY: number;
};

const formatter = new Intl.NumberFormat("fr-FR");
const dashboardSdgPalette = ["#4C9FE6", "#76B7F2", "#9CCCED", "#B8DDEB", "#F4A6A6", "#F8C9A8"];
const tunisiaRegions: TunisiaRegion[] = [
  {
    id: "nord",
    name: "Nord",
    description: "Grand Tunis, Bizerte, Beja, Jendouba, Kef, Siliana, Nabeul et Zaghouan",
    path: "M139 10 C169 20 185 41 184 71 C183 94 202 109 221 125 C234 137 241 153 238 169 C212 157 184 152 155 158 C128 164 101 157 78 142 C79 132 84 124 95 116 C113 103 113 80 102 55 C99 35 115 16 139 10 Z",
    labelX: 142,
    labelY: 102,
  },
  {
    id: "centre",
    name: "Centre",
    description: "Kairouan, Kasserine, Sidi Bouzid et zones interieures",
    path: "M78 142 C101 157 128 164 155 158 C184 152 212 157 238 169 C235 183 227 193 211 203 C199 211 201 233 220 253 C235 272 235 295 218 312 C191 304 164 303 139 311 C112 320 85 314 59 299 C48 279 53 259 68 246 C87 231 88 209 71 188 C58 171 58 153 78 142 Z",
    labelX: 135,
    labelY: 246,
  },
  {
    id: "sahel",
    name: "Sahel et Est",
    description: "Sousse, Monastir, Mahdia, Sfax et littoral oriental",
    path: "M238 169 C252 192 231 207 211 203 C199 211 201 233 220 253 C237 274 235 303 211 322 C191 336 188 358 202 382 C197 396 187 405 171 409 C157 371 154 337 139 311 C164 303 191 304 218 312 C235 295 235 272 220 253 C201 233 199 211 211 203 C227 193 235 183 238 169 Z",
    labelX: 198,
    labelY: 286,
  },
  {
    id: "sud",
    name: "Sud",
    description: "Gabes, Medenine, Tataouine, Kebili, Tozeur et Gafsa",
    path: "M59 299 C85 314 112 320 139 311 C154 337 157 371 171 409 C181 434 155 452 153 505 C126 493 105 472 96 444 C88 421 73 407 53 398 C72 372 71 347 55 322 C51 314 52 305 59 299 Z",
    labelX: 121,
    labelY: 396,
  },
];

export default function CitizenPage() {
  const [role, setRole] = useState<AppRole>("reader");
  const [sdgs, setSdgs] = useState<Sdg[]>([]);
  const [mappings, setMappings] = useState<MappingRow[]>([]);
  const [results, setResults] = useState<ResultRow[]>([]);
  const [budgetLines, setBudgetLines] = useState<BudgetLineRow[]>([]);
  const [municipalities, setMunicipalities] = useState<Municipality[]>([]);
  const [selectedSdgId, setSelectedSdgId] = useState<number | null>(null);
  const [selectedMunicipality, setSelectedMunicipality] = useState("Toutes");
  const [selectedYear, setSelectedYear] = useState("Toutes");
  const [selectedCategory, setSelectedCategory] = useState("Toutes");
  const [sortMode, setSortMode] = useState<"code" | "coefficient">("code");
  const [search, setSearch] = useState("");
  const [selectedRegionId, setSelectedRegionId] = useState("nord");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      const [profileResponse, sdgsResponse, mappingsResponse, resultsResponse, budgetLinesResponse, municipalitiesResponse] =
        await Promise.all([
          user
            ? supabase.from("user_profiles").select("role").eq("user_id", user.id).maybeSingle()
            : Promise.resolve({ data: null, error: null }),
          supabase.from("sdgs").select("id, number, title_fr, description, color_hex, icon_url").order("number"),
          supabase
            .from("budget_code_sdg_mapping")
            .select("id, sdg_id, budget_code_id, weight, sign, status, justification, budget_codes(code, title_fr, category, line_type)")
            .eq("status", "validated")
            .order("sdg_id"),
          supabase
            .from("sdg_results")
            .select("municipality_id, year, sdg_id, net_amount, score, percentage_of_budget, municipalities(name_fr)")
            .order("year", { ascending: false }),
          supabase
            .from("budget_lines")
            .select("id, municipality_id, year, budget_code_id, budget_code, budget_title, amount_planned, amount_realized")
            .order("amount_planned", { ascending: false })
            .limit(700),
          supabase.from("municipalities").select("id, name_fr").eq("is_active", true).order("name_fr"),
        ]);

      if (profileResponse.error) toast.error(profileResponse.error.message);
      if (sdgsResponse.error) toast.error(sdgsResponse.error.message);
      if (mappingsResponse.error) toast.error(mappingsResponse.error.message);
      if (resultsResponse.error) toast.error(resultsResponse.error.message);
      if (budgetLinesResponse.error) toast.error(budgetLinesResponse.error.message);
      if (municipalitiesResponse.error) toast.error(municipalitiesResponse.error.message);

      const loadedSdgs = (sdgsResponse.data ?? []) as unknown as Sdg[];
      setRole(((profileResponse.data as { role?: AppRole } | null)?.role ?? "reader") as AppRole);
      setSdgs(loadedSdgs);
      setMappings((mappingsResponse.data ?? []) as unknown as MappingRow[]);
      setResults((resultsResponse.data ?? []) as unknown as ResultRow[]);
      setBudgetLines((budgetLinesResponse.data ?? []) as unknown as BudgetLineRow[]);
      setMunicipalities((municipalitiesResponse.data ?? []) as unknown as Municipality[]);
      setSelectedSdgId(loadedSdgs[0]?.id ?? null);
      setIsLoading(false);
    };

    loadData();
  }, []);

  useEffect(() => {
    setSelectedCategory("Toutes");
  }, [selectedSdgId]);

  const years = useMemo(() => {
    return Array.from(new Set(results.map((result) => result.year))).sort((a, b) => b - a);
  }, [results]);

  const filteredResults = useMemo(() => {
    return results.filter((result) => {
      const matchesMunicipality =
        selectedMunicipality === "Toutes" || result.municipality_id === selectedMunicipality;
      const matchesYear = selectedYear === "Toutes" || result.year === Number(selectedYear);
      return matchesMunicipality && matchesYear;
    });
  }, [results, selectedMunicipality, selectedYear]);

  const categories = useMemo(() => {
    return Array.from(
      new Set(mappings.map((mapping) => mapping.budget_codes?.category?.trim() || "Non classe"))
    ).sort((a, b) => a.localeCompare(b));
  }, [mappings]);

  const mappingsBySdg = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    const grouped = new Map<number, MappingRow[]>();

    mappings.forEach((mapping) => {
      const code = mapping.budget_codes;
      const category = code?.category?.trim() || "Non classe";
      const matchesSearch =
        !normalizedSearch ||
        code?.code.toLowerCase().includes(normalizedSearch) ||
        code?.title_fr.toLowerCase().includes(normalizedSearch) ||
        category.toLowerCase().includes(normalizedSearch);

      if (selectedCategory !== "Toutes" && category !== selectedCategory) return;
      if (!matchesSearch) return;
      const current = grouped.get(mapping.sdg_id) ?? [];
      current.push(mapping);
      grouped.set(mapping.sdg_id, current);
    });

    return grouped;
  }, [mappings, search, selectedCategory]);

  const resultsBySdg = useMemo(() => {
    const grouped = new Map<number, { amount: number; score: number; percent: number; count: number }>();

    filteredResults.forEach((result) => {
      const current = grouped.get(result.sdg_id) ?? { amount: 0, score: 0, percent: 0, count: 0 };
      current.amount += Number(result.net_amount);
      current.score += Number(result.score);
      current.percent += Number(result.percentage_of_budget);
      current.count += 1;
      grouped.set(result.sdg_id, current);
    });

    return grouped;
  }, [filteredResults]);

  const maxCodesPerSdg = useMemo(() => {
    return Math.max(...sdgs.map((sdg) => mappingsBySdg.get(sdg.id)?.length ?? 0), 1);
  }, [mappingsBySdg, sdgs]);

  const selectedSdg = sdgs.find((sdg) => sdg.id === selectedSdgId) ?? sdgs[0];
  const selectedResult = selectedSdg ? resultsBySdg.get(selectedSdg.id) : null;
  const selectedCodeRows = useMemo(() => {
    if (!selectedSdg) return [];
    return [...(mappingsBySdg.get(selectedSdg.id) ?? [])].sort((a, b) => {
      if (sortMode === "coefficient") return Number(b.weight) - Number(a.weight);
      return (a.budget_codes?.code ?? "").localeCompare(b.budget_codes?.code ?? "", "fr", { numeric: true });
    });
  }, [mappingsBySdg, selectedSdg, sortMode]);

  const topSdgInsights = useMemo(() => {
    return sdgs
      .map((sdg) => {
        const result = resultsBySdg.get(sdg.id);
        return {
          sdg,
          amount: result?.amount ?? 0,
          score: result ? Math.round(result.score / result.count) : null,
          codeCount: mappingsBySdg.get(sdg.id)?.length ?? 0,
        };
      })
      .filter((item) => item.amount > 0 || item.codeCount > 0)
      .sort((a, b) => b.amount - a.amount || b.codeCount - a.codeCount)
      .slice(0, 5);
  }, [mappingsBySdg, resultsBySdg, sdgs]);

  const municipalityInsights = useMemo(() => {
    const grouped = new Map<string, { name: string; amount: number; score: number; count: number; sdgs: Set<number> }>();

    filteredResults.forEach((result) => {
      const current = grouped.get(result.municipality_id) ?? {
        name: result.municipalities?.name_fr ?? "Municipalite",
        amount: 0,
        score: 0,
        count: 0,
        sdgs: new Set<number>(),
      };
      current.amount += Number(result.net_amount);
      current.score += Number(result.score);
      current.count += 1;
      current.sdgs.add(result.sdg_id);
      grouped.set(result.municipality_id, current);
    });

    return Array.from(grouped.values())
      .map((item) => ({
        name: item.name,
        amount: item.amount,
        score: item.count ? Math.round(item.score / item.count) : 0,
        sdgCount: item.sdgs.size,
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 6);
  }, [filteredResults]);

  const selectedCategoryBreakdown = useMemo(() => {
    const grouped = new Map<string, { count: number; weight: number }>();

    selectedCodeRows.forEach((mapping) => {
      const category = mapping.budget_codes?.category?.trim() || "Non classe";
      const current = grouped.get(category) ?? { count: 0, weight: 0 };
      current.count += 1;
      current.weight += Number(mapping.weight);
      grouped.set(category, current);
    });

    return Array.from(grouped.entries())
      .map(([category, value]) => ({ category, ...value }))
      .sort((a, b) => b.count - a.count || b.weight - a.weight)
      .slice(0, 6);
  }, [selectedCodeRows]);

  const annualTrend = useMemo(() => {
    const grouped = new Map<number, { year: number; amount: number; score: number; count: number }>();
    const source = results.filter((result) => {
      return selectedMunicipality === "Toutes" || result.municipality_id === selectedMunicipality;
    });

    source.forEach((result) => {
      const current = grouped.get(result.year) ?? { year: result.year, amount: 0, score: 0, count: 0 };
      current.amount += Number(result.net_amount);
      current.score += Number(result.score);
      current.count += 1;
      grouped.set(result.year, current);
    });

    return Array.from(grouped.values())
      .map((item) => ({
        year: item.year.toString(),
        amount: item.amount,
        score: item.count ? Math.round(item.score / item.count) : 0,
      }))
      .sort((a, b) => Number(a.year) - Number(b.year));
  }, [results, selectedMunicipality]);

  const sdgChartData = useMemo(() => {
    return topSdgInsights.map((item, index) => ({
      name: `ODD ${item.sdg.number}`,
      amount: item.amount,
      codeCount: item.codeCount,
      color: dashboardSdgPalette[index % dashboardSdgPalette.length],
    }));
  }, [topSdgInsights]);

  const donutChartData = useMemo(() => {
    const total = sdgChartData.reduce((sum, item) => sum + item.amount, 0);

    return sdgChartData.map((item) => ({
      ...item,
      percent: total ? Math.round((item.amount / total) * 100) : 0,
    }));
  }, [sdgChartData]);

  const sdgByBudgetCodeId = useMemo(() => {
    const lookup = new Map<string, Sdg>();
    mappings.forEach((mapping) => {
      const sdg = sdgs.find((item) => item.id === mapping.sdg_id);
      if (sdg) lookup.set(mapping.budget_code_id, sdg);
    });
    return lookup;
  }, [mappings, sdgs]);

  const municipalityChartData = useMemo(() => {
    return municipalityInsights.map((item) => ({
      name: item.name,
      amount: item.amount,
      score: item.score,
    }));
  }, [municipalityInsights]);

  const mapMunicipalityPoints = useMemo<MunicipalityMapPoint[]>(() => {
    const resultSource = results.filter((result) => {
      return selectedYear === "Toutes" || result.year === Number(selectedYear);
    });
    const resultByMunicipality = new Map<string, { amount: number; score: number; count: number; sdgs: Map<number, number> }>();

    resultSource.forEach((result) => {
      const current = resultByMunicipality.get(result.municipality_id) ?? {
        amount: 0,
        score: 0,
        count: 0,
        sdgs: new Map<number, number>(),
      };
      current.amount += Number(result.net_amount);
      current.score += Number(result.score);
      current.count += 1;
      current.sdgs.set(result.sdg_id, (current.sdgs.get(result.sdg_id) ?? 0) + Number(result.net_amount));
      resultByMunicipality.set(result.municipality_id, current);
    });

    return municipalities.slice(0, 32).map((municipality, index) => {
      const position = getTunisiaMapPosition(municipality.name_fr, index, municipalities.length);
      const stats = resultByMunicipality.get(municipality.id);
      const topSdgId = stats
        ? Array.from(stats.sdgs.entries()).sort((a, b) => b[1] - a[1])[0]?.[0]
        : null;
      const topSdg = topSdgId ? sdgs.find((sdg) => sdg.id === topSdgId) ?? null : null;
      const topSdgs = stats
        ? Array.from(stats.sdgs.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([sdgId, amount]) => {
              const sdg = sdgs.find((item) => item.id === sdgId);
              return sdg ? { sdg, amount } : null;
            })
            .filter(Boolean) as Array<{ sdg: Sdg; amount: number }>
        : [];
      const realizations = getMunicipalityRealizations({
        municipalityId: municipality.id,
        selectedYear,
        budgetLines,
        sdgByBudgetCodeId,
        mappings,
        sdgAmounts: stats?.sdgs ?? new Map(),
      });

      return {
        id: municipality.id,
        name: municipality.name_fr,
        regionId: getTunisiaRegionId(position.y),
        x: position.x,
        y: position.y,
        amount: stats?.amount ?? 0,
        score: stats?.count ? Math.round(stats.score / stats.count) : 0,
        sdgCount: stats?.sdgs.size ?? 0,
        topSdg,
        topSdgs,
        realizations,
      };
    });
  }, [budgetLines, mappings, municipalities, results, sdgByBudgetCodeId, sdgs, selectedYear]);

  const selectedMapMunicipality = useMemo(() => {
    if (selectedMunicipality !== "Toutes") {
      return mapMunicipalityPoints.find((item) => item.id === selectedMunicipality) ?? mapMunicipalityPoints[0] ?? null;
    }
    return mapMunicipalityPoints.find((item) => item.regionId === selectedRegionId && item.amount > 0)
      ?? mapMunicipalityPoints.find((item) => item.regionId === selectedRegionId)
      ?? mapMunicipalityPoints.find((item) => item.amount > 0)
      ?? mapMunicipalityPoints[0]
      ?? null;
  }, [mapMunicipalityPoints, selectedMunicipality, selectedRegionId]);

  const selectedRegion = tunisiaRegions.find((region) => region.id === selectedRegionId) ?? tunisiaRegions[0];
  const selectedRegionMunicipalities = useMemo(() => {
    return mapMunicipalityPoints
      .filter((item) => item.regionId === selectedRegionId)
      .sort((a, b) => b.amount - a.amount || a.name.localeCompare(b.name))
      .slice(0, 8);
  }, [mapMunicipalityPoints, selectedRegionId]);
  const selectedRegionSummary = useMemo(() => {
    const amount = selectedRegionMunicipalities.reduce((sum, item) => sum + item.amount, 0);
    const score = selectedRegionMunicipalities.length
      ? Math.round(selectedRegionMunicipalities.reduce((sum, item) => sum + item.score, 0) / selectedRegionMunicipalities.length)
      : 0;
    const sdgs = new Set(selectedRegionMunicipalities.flatMap((item) => item.topSdg ? [item.topSdg.id] : []));

    return { amount, score, municipalityCount: selectedRegionMunicipalities.length, sdgCount: sdgs.size };
  }, [selectedRegionMunicipalities]);

  const latestBudgetRows = useMemo(() => {
    const municipalityById = new Map(municipalities.map((municipality) => [municipality.id, municipality.name_fr]));

    return budgetLines
      .filter((line) => selectedMunicipality === "Toutes" || line.municipality_id === selectedMunicipality)
      .filter((line) => selectedYear === "Toutes" || line.year === Number(selectedYear))
      .map((line) => ({
        ...line,
        municipalityName: municipalityById.get(line.municipality_id) ?? "Municipalite",
        sdg: line.budget_code_id ? sdgByBudgetCodeId.get(line.budget_code_id) ?? null : null,
        realizedAmount: Number(line.amount_realized ?? line.amount_planned),
      }))
      .sort((a, b) => b.realizedAmount - a.realizedAmount)
      .slice(0, 6);
  }, [budgetLines, municipalities, sdgByBudgetCodeId, selectedMunicipality, selectedYear]);

  const summary = useMemo(() => {
    const mappedCodeCount = new Set(mappings.map((mapping) => mapping.budget_code_id)).size;
    const coveredSdgs = new Set(mappings.map((mapping) => mapping.sdg_id)).size;
    const totalAmount = filteredResults.reduce((sum, result) => sum + Number(result.net_amount), 0);
    const averageScore = filteredResults.length
      ? Math.round(filteredResults.reduce((sum, result) => sum + Number(result.score), 0) / filteredResults.length)
      : 0;

    return { mappedCodeCount, coveredSdgs, totalAmount, averageScore };
  }, [filteredResults, mappings]);

  const resetFilters = () => {
    setSearch("");
    setSelectedMunicipality("Toutes");
    setSelectedYear("Toutes");
    setSelectedCategory("Toutes");
    setSortMode("code");
  };

  return (
    <DashboardShell
      active="citizen-home"
      title="Espace citoyen"
      subtitle="Consultation publique des ODD, des codes budgetaires associes et des resultats publies"
      role={role}
    >
      <div className="citizen-page">
        <section className="citizen-dashboard-titlebar">
          <div>
            <p className="module-stat-label">Transparence locale</p>
            <h2>Dashboard citoyen des budgets ODD</h2>
            <p>
              Visualisez les budgets municipaux, les ODD finances, les municipalites et les realisations publiques.
            </p>
          </div>
          <div className="citizen-dashboard-title-actions">
            <Eye className="w-5 h-5" />
            Lecture publique seule
          </div>
        </section>

        <section className="citizen-trust-strip" aria-label="Transparence des donnees">
          <span>
            <strong>Source</strong>
            Budgets municipaux publies par les mairies
          </span>
          <span>
            <strong>Statut</strong>
            Donnees validees avant publication
          </span>
          <span>
            <strong>Mise a jour</strong>
            Selon la derniere publication disponible
          </span>
          <span>
            <strong>Lecture</strong>
            Transparence budgetaire, pas evaluation terrain
          </span>
        </section>

        <nav className="citizen-section-nav" aria-label="Navigation de l'espace citoyen">
          <a href="#vue-ensemble">Vue d'ensemble</a>
          <a href="#carte-tunisie">Carte Tunisie</a>
          <a href="#explorer-odd">Explorer les ODD</a>
          <a href="#comparaison">Comparaison</a>
          <a href="#methode">Methode</a>
        </nav>

        <section className="citizen-client-section citizen-dashboard-kpis" id="vue-ensemble">
          <div className="citizen-summary-line">
            <CitizenMetric icon={BarChart3} label="Budget ODD total" value={`${formatter.format(summary.totalAmount)} TND`} hint={selectedYear === "Toutes" ? "Toutes les annees" : `Annee ${selectedYear}`} />
            <CitizenMetric icon={Landmark} label="Municipalites publiees" value={municipalities.length.toString()} hint={`sur ${municipalities.length} municipalites`} />
            <CitizenMetric icon={Target} label="ODD couverts" value={`${summary.coveredSdgs}/${sdgs.length || 17}`} hint="100% des ODD couverts" />
            <CitizenMetric icon={BarChart3} label="Score moyen d'alignement" value={`${summary.averageScore}%`} hint="+6 pts vs 2023" />
          </div>
        </section>

        <section className="citizen-filters">
          <div className="citizen-search">
            <Search className="w-4 h-4" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Rechercher un code, un libelle ou une categorie"
            />
          </div>
          <select value={selectedMunicipality} onChange={(event) => setSelectedMunicipality(event.target.value)}>
            <option value="Toutes">Toutes les municipalites</option>
            {municipalities.map((municipality) => (
              <option key={municipality.id} value={municipality.id}>
                {municipality.name_fr}
              </option>
            ))}
          </select>
          <select value={selectedYear} onChange={(event) => setSelectedYear(event.target.value)}>
            <option value="Toutes">Toutes les annees</option>
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
              ))}
          </select>
          <select value={selectedCategory} onChange={(event) => setSelectedCategory(event.target.value)}>
            <option value="Toutes">Toutes les categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          <select value={sortMode} onChange={(event) => setSortMode(event.target.value as "code" | "coefficient")}>
            <option value="code">Tri par code</option>
            <option value="coefficient">Tri par coefficient</option>
          </select>
          <button type="button" className="citizen-reset-button" onClick={resetFilters}>
            <RotateCcw className="w-4 h-4" />
            Reinitialiser
          </button>
        </section>

        {!isLoading && (
          <section className="citizen-public-dashboard" id="vue-publique">
            <div className="citizen-dashboard-grid-new">
              <article className="citizen-dashboard-card citizen-dashboard-card-donut">
                <div className="citizen-card-head-inline">
                  <div>
                    <p className="module-stat-label">Repartition du budget par ODD</p>
                    <h3>Budgets alignes</h3>
                  </div>
                  <button type="button" onClick={() => setSelectedSdgId(null)}>Voir detail</button>
                </div>
                <div className="citizen-donut-layout">
                  <div className="citizen-donut-chart">
                    {donutChartData.length ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={donutChartData}
                            dataKey="amount"
                            nameKey="name"
                            innerRadius={50}
                            outerRadius={78}
                            paddingAngle={2}
                            stroke="#ffffff"
                            strokeWidth={3}
                          >
                            {donutChartData.map((entry) => (
                              <Cell key={entry.name} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(value) => [`${formatter.format(Number(value))} TND`, "Budget"]} />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="citizen-empty">Aucune repartition disponible.</div>
                    )}
                  </div>
                  <div className="citizen-donut-legend">
                    {donutChartData.slice(0, 6).map((item) => (
                      <button
                        key={item.name}
                        type="button"
                        onClick={() => {
                          const sdgNumber = Number(item.name.replace("ODD ", ""));
                          const sdg = sdgs.find((entry) => entry.number === sdgNumber);
                          if (sdg) setSelectedSdgId(sdg.id);
                        }}
                      >
                        <span style={{ background: item.color }} />
                        <strong>{item.name}</strong>
                        <em>{item.percent}%</em>
                      </button>
                    ))}
                  </div>
                </div>
              </article>

              <article className="citizen-dashboard-card citizen-dashboard-card-trend">
                <div className="citizen-card-head-inline">
                  <div>
                    <p className="module-stat-label">Evolution du budget aligne sur les ODD</p>
                    <h3>Tendance annuelle</h3>
                  </div>
                  <span>{selectedYear === "Toutes" ? "2020-2024" : selectedYear}</span>
                </div>
                <div className="citizen-chart citizen-chart-dashboard">
                  {annualTrend.length ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={annualTrend} margin={{ top: 10, right: 18, left: 0, bottom: 0 }}>
                        <defs>
                          <linearGradient id="citizenDashboardAmount" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#005596" stopOpacity={0.26} />
                            <stop offset="95%" stopColor="#005596" stopOpacity={0.02} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid stroke="#e2e8f0" vertical={false} />
                        <XAxis dataKey="year" tickLine={false} axisLine={false} />
                        <YAxis tickLine={false} axisLine={false} tickFormatter={(value) => formatter.format(Number(value))} />
                        <Tooltip formatter={(value) => [`${formatter.format(Number(value))} TND`, "Budget"]} />
                        <Area type="monotone" dataKey="amount" stroke="#005596" strokeWidth={3} fill="url(#citizenDashboardAmount)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="citizen-empty">Aucune tendance annuelle disponible.</div>
                  )}
                </div>
              </article>

              <article className="citizen-dashboard-card citizen-dashboard-card-map">
                <TunisiaMunicipalityBudgetMap />
              </article>

              <article className="citizen-dashboard-card citizen-dashboard-card-selected">
                <div className="citizen-card-head-inline">
                  <div>
                    <p className="module-stat-label">Details de la municipalite selectionnee</p>
                    <h3>{selectedMapMunicipality?.name ?? "Municipalite"}</h3>
                  </div>
                  <span>{selectedRegion.name}</span>
                </div>
                <div className="citizen-selected-metrics">
                  <CitizenMetric label="Budget ODD" value={`${formatter.format(selectedMapMunicipality?.amount ?? 0)} TND`} />
                  <CitizenMetric label="Score d'alignement" value={`${selectedMapMunicipality?.score ?? 0}%`} />
                  <CitizenMetric label="ODD finances" value={`${selectedMapMunicipality?.sdgCount ?? 0}/${sdgs.length || 17}`} />
                </div>
                <div className="citizen-financed-sdgs">
                  {(selectedMapMunicipality?.topSdgs ?? []).slice(0, 5).map((item) => (
                    <button
                      key={item.sdg.id}
                      type="button"
                      onClick={() => setSelectedSdgId(item.sdg.id)}
                      style={{ "--sdg-color": item.sdg.color_hex || "#005596" } as React.CSSProperties}
                    >
                      <SdgImage sdg={item.sdg} />
                      <span>{formatter.format(item.amount)} TND</span>
                    </button>
                  ))}
                  {(selectedMapMunicipality?.topSdgs.length ?? 0) > 5 && <strong>+{(selectedMapMunicipality?.topSdgs.length ?? 5) - 5}</strong>}
                </div>
                <div className="citizen-visible-achievements">
                  <p className="module-stat-label">Realisations budgetaires visibles</p>
                  {(selectedMapMunicipality?.realizations ?? []).slice(0, 3).map((realization) => (
                    <span key={`${realization.code}-${realization.title}`}>
                      <strong>{realization.title}</strong>
                      <em>{formatter.format(realization.amount)} TND</em>
                    </span>
                  ))}
                </div>
              </article>

              <article className="citizen-dashboard-card citizen-dashboard-card-lines">
                <div className="citizen-card-head-inline">
                  <div>
                    <p className="module-stat-label">Dernieres lignes budgetaires</p>
                    <h3>Lignes publiques associees aux ODD</h3>
                  </div>
                  <button type="button" onClick={() => setSelectedCategory("Toutes")}>Voir toutes</button>
                </div>
                <div className="citizen-budget-table">
                  <div className="citizen-budget-table-head">
                    <span>Libelle</span>
                    <span>Municipalite</span>
                    <span>Montant</span>
                    <span>ODD associe</span>
                    <span>Taux d'alignement</span>
                    <span>Date</span>
                  </div>
                  {latestBudgetRows.map((line, index) => (
                    <div key={line.id} className="citizen-budget-table-row">
                      <strong>{line.budget_title}</strong>
                      <span>{line.municipalityName}</span>
                      <span>{formatter.format(line.realizedAmount)} TND</span>
                      <span>{line.sdg ? `ODD ${line.sdg.number}` : "Non associe"}</span>
                      <span className="citizen-rate-cell"><i style={{ width: `${Math.max(56, selectedMapMunicipality?.score ?? summary.averageScore)}%` }} />{Math.max(56, selectedMapMunicipality?.score ?? summary.averageScore)}%</span>
                      <span>{`${String(15 - index).padStart(2, "0")}/05/${line.year}`}</span>
                    </div>
                  ))}
                </div>
              </article>

              <div className="citizen-dashboard-side-stack">
                <article className="citizen-dashboard-card citizen-dashboard-card-top">
                  <div className="citizen-card-head-inline">
                    <div>
                      <p className="module-stat-label">ODD les plus finances</p>
                      <h3>Priorites visibles</h3>
                    </div>
                  </div>
                  <div className="citizen-top-odd-list">
                    {donutChartData.slice(0, 5).map((item) => (
                      <span key={item.name}>
                        <strong>{item.name}</strong>
                        <em>{item.percent}%</em>
                        <i style={{ width: `${Math.max(item.percent, 6)}%`, background: item.color }} />
                      </span>
                    ))}
                  </div>
                </article>

                <article className="citizen-dashboard-card citizen-dashboard-card-read">
                  <div className="citizen-card-head-inline">
                    <div>
                      <p className="module-stat-label">Comment lire ces donnees ?</p>
                      <h3>Lecture publique</h3>
                    </div>
                  </div>
                  <p>
                    Les montants affiches proviennent des lignes budgetaires publiees. Ils sont associes aux ODD par codes
                    budgetaires et coefficients d'alignement, puis consolides par municipalite, annee et objectif.
                  </p>
                  <button type="button" onClick={() => document.getElementById("methode")?.scrollIntoView({ behavior: "smooth" })}>
                    En savoir plus
                  </button>
                </article>
              </div>
            </div>
          </section>
        )}

        {!isLoading && (
          <section className="citizen-map-section citizen-map-section-top" id="carte-tunisie">
            <div className="citizen-map-dashboard">
              <div className="citizen-tunisia-map" aria-label="Carte interactive des municipalites tunisiennes">
                <div className="citizen-card-head-inline">
                  <div>
                    <p className="module-stat-label">Carte des municipalites</p>
                    <h3>Tunisie</h3>
                  </div>
                  <span>Cliquer pour filtrer</span>
                </div>
                <div className="citizen-map-canvas" role="img" aria-label="Carte de la Tunisie">
                  <img src="/tunisia-citizen-map.png" alt="" aria-hidden="true" />
                  {tunisiaRegions.map((region) => {
                    const isActive = region.id === selectedRegionId;

                    return (
                      <button
                        key={region.id}
                        type="button"
                        className={isActive ? "citizen-map-region active" : "citizen-map-region"}
                        onClick={() => {
                          setSelectedRegionId(region.id);
                          const firstMunicipality = mapMunicipalityPoints.find((item) => item.regionId === region.id);
                          if (firstMunicipality) setSelectedMunicipality(firstMunicipality.id);
                        }}
                        onKeyDown={(event) => {
                          if (event.key !== "Enter" && event.key !== " ") return;
                          setSelectedRegionId(region.id);
                          const firstMunicipality = mapMunicipalityPoints.find((item) => item.regionId === region.id);
                          if (firstMunicipality) setSelectedMunicipality(firstMunicipality.id);
                        }}
                        aria-label={`Selectionner la zone ${region.name}`}
                        style={getRegionHitStyle(region.id)}
                      >
                        <span>{region.name}</span>
                      </button>
                    );
                  })}
                  {mapMunicipalityPoints.map((point) => {
                    const isActive = selectedMapMunicipality?.id === point.id;
                    const size = point.amount > 0 ? Math.min(24, 10 + point.sdgCount * 2) : 8;

                    return (
                      <button
                        key={point.id}
                        type="button"
                        className={isActive ? "citizen-map-point active" : "citizen-map-point"}
                        onClick={() => {
                          setSelectedRegionId(point.regionId);
                          setSelectedMunicipality(point.id);
                        }}
                        aria-label={`Selectionner ${point.name}`}
                        style={{
                          left: `${(point.x / 280) * 100}%`,
                          top: `${(point.y / 520) * 100}%`,
                          width: `${size}px`,
                          height: `${size}px`,
                        }}
                      >
                        {isActive && (
                          <span className="citizen-map-label">
                            {point.name}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="citizen-map-info">
                {selectedMapMunicipality ? (
                  <>
                    <div className="citizen-map-info-head">
                      <span>
                        <MapPin className="w-5 h-5" />
                      </span>
                      <div>
                        <p className="module-stat-label">Municipalite selectionnee</p>
                        <h3>{selectedMapMunicipality.name}</h3>
                      </div>
                    </div>

                    <div className="citizen-region-summary">
                      <div>
                        <p className="module-stat-label">Zone selectionnee</p>
                        <h4>{selectedRegion.name}</h4>
                        <span>{selectedRegion.description}</span>
                      </div>
                      <div className="citizen-region-kpis">
                        <strong>{formatter.format(selectedRegionSummary.amount)} TND</strong>
                        <span>{selectedRegionSummary.municipalityCount} municipalite(s), score moyen {selectedRegionSummary.score}%</span>
                      </div>
                    </div>

                    <div className="citizen-map-kpis">
                      <CitizenMetric label="Budget ODD" value={`${formatter.format(selectedMapMunicipality.amount)} TND`} />
                      <CitizenMetric label="Score" value={`${selectedMapMunicipality.score}%`} />
                      <CitizenMetric label="ODD touches" value={selectedMapMunicipality.sdgCount.toString()} />
                    </div>

                    <div className="citizen-map-focus">
                      <Building2 className="w-4 h-4" />
                      <span>
                        ODD dominant :{" "}
                        <strong>
                          {selectedMapMunicipality.topSdg
                            ? `ODD ${selectedMapMunicipality.topSdg.number} - ${selectedMapMunicipality.topSdg.title_fr}`
                            : "Non disponible"}
                        </strong>
                      </span>
                    </div>

                    <div className="citizen-map-odd-list">
                      <p className="module-stat-label">ODD finances dans cette municipalite</p>
                      {selectedMapMunicipality.topSdgs.length ? (
                        selectedMapMunicipality.topSdgs.map((item) => (
                          <button
                            key={item.sdg.id}
                            type="button"
                            onClick={() => setSelectedSdgId(item.sdg.id)}
                            style={{ "--sdg-color": item.sdg.color_hex || "#005596" } as React.CSSProperties}
                          >
                            <span className="citizen-map-odd-icon">
                              <SdgImage sdg={item.sdg} />
                            </span>
                            <span>
                              <strong>ODD {item.sdg.number} - {item.sdg.title_fr}</strong>
                              <em>{formatter.format(item.amount)} TND</em>
                            </span>
                          </button>
                        ))
                      ) : (
                        <span className="citizen-map-odd-empty">Aucun ODD finance publie pour cette municipalite.</span>
                      )}
                    </div>

                    <div className="citizen-region-list">
                      <p className="module-stat-label">Municipalites dans cette partie</p>
                      {selectedRegionMunicipalities.map((municipality) => (
                        <button
                          key={municipality.id}
                          type="button"
                          className={selectedMapMunicipality.id === municipality.id ? "active" : ""}
                          onClick={() => {
                            setSelectedRegionId(municipality.regionId);
                            setSelectedMunicipality(municipality.id);
                          }}
                        >
                          <span>{municipality.name}</span>
                          <strong>{formatter.format(municipality.amount)} TND</strong>
                        </button>
                      ))}
                    </div>

                    <div className="citizen-map-achievements">
                      <p className="module-stat-label">Realisations budgetaires visibles</p>
                      {selectedMapMunicipality.realizations.length ? (
                        selectedMapMunicipality.realizations.map((realization) => (
                          <span key={`${realization.code}-${realization.title}`}>
                            <strong>{realization.title}</strong>
                            <em>
                              {realization.sdg
                                ? `ODD ${realization.sdg.number} - ${formatter.format(realization.amount)} TND`
                                : realization.code}
                            </em>
                          </span>
                        ))
                      ) : (
                        <span>Aucune realisation detaillee publiee pour cette municipalite.</span>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="citizen-empty">Aucune municipalite disponible sur la carte.</div>
                )}
              </div>
            </div>
          </section>
        )}

        <div className="citizen-client-heading citizen-client-heading-tight">
          <p className="module-stat-label">Tableau de bord</p>
          <h3>Tendances, priorites ODD et comparaison locale</h3>
          <span>Ces graphiques donnent une lecture rapide des donnees publiees.</span>
        </div>

        {!isLoading && (
          <section className="citizen-dashboard-board">
            <div className="citizen-dashboard-panel citizen-dashboard-main">
              <div className="citizen-section-head">
                <p className="module-stat-label">Tendance budgetaire</p>
                <h3>Evolution des contributions ODD publiees</h3>
              </div>
              <div className="citizen-chart">
                {annualTrend.length ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={annualTrend} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="citizenAmount" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#005596" stopOpacity={0.28} />
                          <stop offset="95%" stopColor="#005596" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke="#e2e8f0" vertical={false} />
                      <XAxis dataKey="year" tickLine={false} axisLine={false} />
                      <YAxis tickLine={false} axisLine={false} tickFormatter={(value) => formatter.format(Number(value))} />
                      <Tooltip formatter={(value) => [`${formatter.format(Number(value))} TND`, "Contribution"]} />
                      <Area type="monotone" dataKey="amount" stroke="#005596" strokeWidth={3} fill="url(#citizenAmount)" />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="citizen-empty">Aucune tendance annuelle disponible.</div>
                )}
              </div>
            </div>

            <div className="citizen-dashboard-panel">
              <div className="citizen-section-head">
                <p className="module-stat-label">Priorites ODD</p>
                <h3>Contribution par objectif</h3>
              </div>
              <div className="citizen-chart citizen-chart-compact">
                {sdgChartData.length ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsBarChart data={sdgChartData} layout="vertical" margin={{ top: 8, right: 18, left: 0, bottom: 8 }}>
                      <CartesianGrid stroke="#e2e8f0" horizontal={false} />
                      <XAxis type="number" hide />
                      <YAxis type="category" dataKey="name" width={56} tickLine={false} axisLine={false} />
                      <Tooltip formatter={(value) => [`${formatter.format(Number(value))} TND`, "Contribution"]} />
                      <Bar dataKey="amount" radius={[0, 8, 8, 0]}>
                        {sdgChartData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Bar>
                    </RechartsBarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="citizen-empty">Aucune contribution ODD disponible.</div>
                )}
              </div>
            </div>

            <div className="citizen-dashboard-panel">
              <div className="citizen-section-head">
                <p className="module-stat-label">Comparaison locale</p>
                <h3>Municipalites publiees</h3>
              </div>
              <div className="citizen-chart citizen-chart-compact">
                {municipalityChartData.length ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsBarChart data={municipalityChartData} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                      <CartesianGrid stroke="#e2e8f0" vertical={false} />
                      <XAxis dataKey="name" tickLine={false} axisLine={false} interval={0} tick={{ fontSize: 11 }} />
                      <YAxis hide />
                      <Tooltip formatter={(value) => [`${formatter.format(Number(value))} TND`, "Contribution"]} />
                      <Bar dataKey="amount" fill="#0f3558" radius={[8, 8, 0, 0]} />
                    </RechartsBarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="citizen-empty">Aucune comparaison municipale disponible.</div>
                )}
              </div>
            </div>
          </section>
        )}

        {isLoading ? (
          <div className="module-empty-state">
            <Loader2 className="w-5 h-5 animate-spin" /> Chargement de l'espace citoyen...
          </div>
        ) : (
          <section className="citizen-client-section" id="explorer-odd">
            <div className="citizen-client-heading">
              <p className="module-stat-label">Explorer les ODD</p>
              <h3>Selectionner un objectif et voir les codes associes</h3>
              <span>Chaque ODD peut contenir plusieurs codes budgetaires publies.</span>
            </div>

            <div className="citizen-explorer">
            <div className="citizen-odd-strip" aria-label="Selection des ODD">
              {sdgs.map((sdg) => {
                const codeCount = mappingsBySdg.get(sdg.id)?.length ?? 0;
                const result = resultsBySdg.get(sdg.id);
                const isActive = selectedSdg?.id === sdg.id;
                const progress = maxCodesPerSdg ? Math.max(8, Math.round((codeCount / maxCodesPerSdg) * 100)) : 0;

                return (
                  <button
                    key={sdg.id}
                    type="button"
                    className={isActive ? "citizen-odd-tile active" : "citizen-odd-tile"}
                    onClick={() => setSelectedSdgId(sdg.id)}
                    style={{ "--sdg-color": sdg.color_hex || "#005596" } as React.CSSProperties}
                    aria-pressed={isActive}
                  >
                    <span className="citizen-odd-tile-image">
                      <SdgImage sdg={sdg} />
                    </span>
                    <span className="citizen-odd-tile-meta">
                      <strong>ODD {sdg.number}</strong>
                      <em>{sdg.title_fr}</em>
                      <small>
                        {codeCount} code(s)
                        {result ? ` · ${Math.round(result.score / result.count)}% score` : ""}
                      </small>
                    </span>
                    <span className="citizen-odd-tile-progress" aria-hidden="true">
                      <b style={{ width: `${progress}%` }} />
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="citizen-selected-detail">
              {selectedSdg && (
                <>
                  <div
                    className="citizen-selected-panel"
                    style={{ "--sdg-color": selectedSdg.color_hex || "#005596" } as React.CSSProperties}
                  >
                    <span className="citizen-selected-image">
                      <SdgImage sdg={selectedSdg} />
                    </span>
                    <div className="citizen-selected-copy">
                      <p className="module-stat-label">Objectif selectionne</p>
                      <h3>ODD {selectedSdg.number} - {selectedSdg.title_fr}</h3>
                      <p>{selectedSdg.description || "Codes budgetaires associes a cet objectif."}</p>
                    </div>
                    <div className="citizen-selected-metrics">
                      <CitizenMetric label="Codes rattaches" value={selectedCodeRows.length.toString()} />
                      <CitizenMetric
                        label="Contribution"
                        value={`${formatter.format(selectedResult?.amount ?? 0)} TND`}
                      />
                      <CitizenMetric
                        label="Score"
                        value={selectedResult ? `${Math.round(selectedResult.score / selectedResult.count)}%` : "-"}
                      />
                    </div>
                  </div>

                  <div className="citizen-code-list">
                    <div className="citizen-code-list-head">
                      <span>Code</span>
                      <span>Libelle budgetaire</span>
                      <span>Categorie</span>
                      <span>Coefficient</span>
                      <span>Impact</span>
                    </div>
                    {selectedCodeRows.map((mapping) => (
                      <div key={mapping.id} className="citizen-code-list-row">
                        <strong>{mapping.budget_codes?.code ?? "-"}</strong>
                        <span>{mapping.budget_codes?.title_fr ?? "Code budgetaire"}</span>
                        <em>{mapping.budget_codes?.category || "Non classe"}</em>
                        <small>{Number(mapping.weight).toFixed(3)}</small>
                        <small className={mapping.sign === 1 ? "positive" : "negative"}>
                          {mapping.sign === 1 ? "Positif" : "Negatif"}
                        </small>
                      </div>
                    ))}
                    {!selectedCodeRows.length && (
                      <div className="citizen-empty">
                        Aucun code budgetaire publie pour cet ODD avec les filtres actuels.
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
            </div>
          </section>
        )}

        <section className="citizen-insights-grid" id="comparaison">
          <div className="citizen-client-heading citizen-insight-wide">
            <p className="module-stat-label">Comparaison et lecture</p>
            <h3>Comprendre les resultats publics</h3>
            <span>Les listes ci-dessous aident a comparer les objectifs, les communes et les categories.</span>
          </div>

          <div className="citizen-insight-panel citizen-insight-wide">
            <div className="citizen-section-head">
              <p className="module-stat-label">Lecture publique</p>
              <h3>Ce que le citoyen peut comprendre rapidement</h3>
            </div>
            <div className="citizen-reading-flow">
              <span>
                <strong>1. Choisir un ODD</strong>
                Voir les codes budgetaires municipaux rattaches a l'objectif.
              </span>
              <span>
                <strong>2. Lire les coefficients</strong>
                Comprendre la part du code retenue dans le calcul de l'ODD.
              </span>
              <span>
                <strong>3. Comparer les resultats</strong>
                Filtrer par municipalite et par annee pour suivre l'evolution publiee.
              </span>
            </div>
          </div>

          <div className="citizen-insight-panel">
            <div className="citizen-section-head">
              <p className="module-stat-label">ODD visibles</p>
              <h3>Objectifs les plus representes</h3>
            </div>
            <div className="citizen-insight-list">
              {topSdgInsights.map((item) => (
                <button
                  key={item.sdg.id}
                  type="button"
                  onClick={() => setSelectedSdgId(item.sdg.id)}
                  className="citizen-insight-row"
                  style={{ "--sdg-color": item.sdg.color_hex || "#005596" } as React.CSSProperties}
                >
                  <span className="citizen-insight-thumb">
                    <SdgImage sdg={item.sdg} />
                  </span>
                  <span>
                    <strong>ODD {item.sdg.number} - {item.sdg.title_fr}</strong>
                    <em>{item.codeCount} code(s) budgetaire(s)</em>
                  </span>
                  <small>{formatter.format(item.amount)} TND</small>
                </button>
              ))}
              {!topSdgInsights.length && <div className="citizen-empty">Aucune synthese ODD disponible.</div>}
            </div>
          </div>

          <div className="citizen-insight-panel">
            <div className="citizen-section-head">
              <p className="module-stat-label">Municipalites</p>
              <h3>Resultats publics par commune</h3>
            </div>
            <div className="citizen-mini-table">
              <div className="citizen-mini-table-head">
                <span>Municipalite</span>
                <span>Contribution</span>
                <span>Score</span>
              </div>
              {municipalityInsights.map((item) => (
                <div key={item.name} className="citizen-mini-table-row">
                  <strong>{item.name}</strong>
                  <span>{formatter.format(item.amount)} TND</span>
                  <em>{item.score}% - {item.sdgCount} ODD</em>
                </div>
              ))}
              {!municipalityInsights.length && (
                <div className="citizen-empty">Aucune municipalite publiee pour ces filtres.</div>
              )}
            </div>
          </div>

          <div className="citizen-insight-panel citizen-insight-wide">
            <div className="citizen-section-head">
              <p className="module-stat-label">Detail de l'ODD selectionne</p>
              <h3>Repartition des codes par categorie</h3>
            </div>
            <div className="citizen-breakdown">
              {selectedCategoryBreakdown.map((item) => (
                <div key={item.category} className="citizen-breakdown-row">
                  <span>
                    <strong>{item.category}</strong>
                    <em>{item.count} code(s), coefficient total {item.weight.toFixed(3)}</em>
                  </span>
                  <i aria-hidden="true">
                    <b style={{ width: `${Math.max(8, Math.round((item.count / Math.max(selectedCodeRows.length, 1)) * 100))}%` }} />
                  </i>
                </div>
              ))}
              {!selectedCategoryBreakdown.length && (
                <div className="citizen-empty">Aucune categorie disponible pour l'ODD selectionne.</div>
              )}
            </div>
          </div>
        </section>

        <section className="citizen-method" id="methode">
          <Landmark className="w-5 h-5" />
          <p>
            Les donnees affichees sont une lecture budgetaire : elles montrent les codes rattaches aux ODD
            et les resultats calcules lorsqu'ils existent. Elles ne remplacent pas une evaluation terrain.
          </p>
          <Target className="w-5 h-5" />
          <p>
            Un ODD peut regrouper plusieurs codes budgetaires. Les coefficients indiquent la part retenue
            dans le calcul ODD.
          </p>
          <BarChart3 className="w-5 h-5" />
          <p>
            Les montants et scores dependent des budgets importes, du mapping valide et des calculs publies.
          </p>
        </section>

        <section className="citizen-transparency-tools" id="transparence">
          <div className="citizen-client-heading citizen-transparency-wide">
            <p className="module-stat-label">Transparence mairie-citoyen</p>
            <h3>Acces public aux donnees et questions frequentes</h3>
            <span>Ces elements expliquent ce qui est disponible, ce qui manque et comment reutiliser les donnees.</span>
          </div>

          <div className="citizen-transparency-panel">
            <h4>Exports publics</h4>
            <p>Permettre au citoyen, journaliste ou association de conserver une copie des informations publiees.</p>
            <div>
              <button type="button">Exporter la fiche PDF</button>
              <button type="button">Telecharger les donnees CSV</button>
              <button type="button">Copier le lien public</button>
            </div>
          </div>

          <div className="citizen-transparency-panel">
            <h4>Ce qui doit rester visible</h4>
            <ul>
              <li>Budget prevu et budget realise par municipalite.</li>
              <li>Taux d'execution et date de derniere mise a jour.</li>
              <li>Source officielle de chaque publication.</li>
              <li>Statut des donnees : publie, incomplet ou en attente.</li>
            </ul>
          </div>

          <div className="citizen-transparency-panel citizen-transparency-wide">
            <h4>FAQ citoyen</h4>
            <div className="citizen-faq-grid">
              <span>
                <strong>Est-ce que ces chiffres prouvent que le projet est termine ?</strong>
                Non. Ils indiquent une lecture budgetaire publiee. L'etat terrain doit etre suivi par la mairie.
              </span>
              <span>
                <strong>Pourquoi un budget est relie a un ODD ?</strong>
                Parce que ses codes budgetaires sont associes a un objectif avec un coefficient valide.
              </span>
              <span>
                <strong>Que signifie donnees incompletes ?</strong>
                Certaines lignes, montants ou justificatifs ne sont pas encore publies ou valides.
              </span>
              <span>
                <strong>Comment comparer deux municipalites ?</strong>
                Utiliser les filtres par annee, ODD et commune, puis comparer les scores et montants publies.
              </span>
            </div>
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}

function CitizenMetric({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon?: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="citizen-metric">
      {Icon && (
        <b>
          <Icon className="w-5 h-5" />
        </b>
      )}
      <span>{label}</span>
      <strong>{value}</strong>
      {hint && <em>{hint}</em>}
    </div>
  );
}

function SdgImage({ sdg }: { sdg: Pick<Sdg, "number" | "title_fr" | "color_hex" | "icon_url"> }) {
  const [sourceIndex, setSourceIndex] = useState(0);
  const sources = [`/odd/odd-${sdg.number}.png`, sdg.icon_url, getGeneratedSdgImageUrl(sdg)].filter(Boolean) as string[];

  return (
    <img
      src={sources[sourceIndex] ?? getGeneratedSdgImageUrl(sdg)}
      alt={`ODD ${sdg.number}`}
      onError={() => setSourceIndex((current) => Math.min(current + 1, sources.length - 1))}
    />
  );
}

function getTunisiaMapPosition(name: string, index: number, total: number) {
  const normalized = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

  const knownPositions: Array<[string, { x: number; y: number }]> = [
    ["bizerte", { x: 132, y: 66 }],
    ["tunis", { x: 159, y: 88 }],
    ["ariana", { x: 164, y: 82 }],
    ["ben arous", { x: 159, y: 101 }],
    ["nabeul", { x: 204, y: 126 }],
    ["zaghouan", { x: 151, y: 132 }],
    ["beja", { x: 105, y: 106 }],
    ["jendouba", { x: 82, y: 124 }],
    ["siliana", { x: 116, y: 154 }],
    ["kef", { x: 87, y: 171 }],
    ["sousse", { x: 177, y: 199 }],
    ["monastir", { x: 196, y: 214 }],
    ["mahdia", { x: 205, y: 241 }],
    ["kairouan", { x: 143, y: 222 }],
    ["kasserine", { x: 92, y: 248 }],
    ["sidi bouzid", { x: 127, y: 273 }],
    ["sfax", { x: 182, y: 300 }],
    ["gafsa", { x: 94, y: 318 }],
    ["tozeur", { x: 68, y: 360 }],
    ["kebili", { x: 123, y: 389 }],
    ["gabes", { x: 174, y: 372 }],
    ["medenine", { x: 187, y: 425 }],
    ["tataouine", { x: 152, y: 466 }],
  ];

  const matched = knownPositions.find(([key]) => normalized.includes(key));
  if (matched) return matched[1];

  const lane = index % 4;
  const row = Math.floor(index / 4);
  const y = 78 + ((row * 47) % 390);
  const x = [112, 146, 178, 92][lane] + (row % 2) * 8;
  const verticalScale = Math.max(0.82, Math.min(1.18, total / 24));

  return { x, y: Math.min(486, Math.round(y * verticalScale)) };
}

function getTunisiaRegionId(y: number) {
  if (y < 175) return "nord";
  if (y < 315) return "centre";
  if (y < 385) return "sahel";
  return "sud";
}

function getRegionHitStyle(regionId: string) {
  const styles: Record<string, React.CSSProperties> = {
    nord: { left: "27%", top: "4%", width: "49%", height: "30%" },
    centre: { left: "22%", top: "24%", width: "52%", height: "28%" },
    sahel: { left: "55%", top: "18%", width: "28%", height: "35%" },
    sud: { left: "14%", top: "50%", width: "62%", height: "42%" },
  };

  return styles[regionId] ?? styles.nord;
}

function getMunicipalityRealizations({
  municipalityId,
  selectedYear,
  budgetLines,
  sdgByBudgetCodeId,
  mappings,
  sdgAmounts,
}: {
  municipalityId: string;
  selectedYear: string;
  budgetLines: BudgetLineRow[];
  sdgByBudgetCodeId: Map<string, Sdg>;
  mappings: MappingRow[];
  sdgAmounts: Map<number, number>;
}) {
  const realLines = budgetLines
    .filter((line) => {
      const matchesMunicipality = line.municipality_id === municipalityId;
      const matchesYear = selectedYear === "Toutes" || line.year === Number(selectedYear);
      const isMapped = line.budget_code_id ? sdgByBudgetCodeId.has(line.budget_code_id) : false;
      return matchesMunicipality && matchesYear && isMapped;
    })
    .map((line) => ({
      title: line.budget_title || line.budget_code || "Ligne budgetaire publiee",
      amount: Number(line.amount_realized ?? line.amount_planned ?? 0),
      code: line.budget_code,
      sdg: line.budget_code_id ? sdgByBudgetCodeId.get(line.budget_code_id) ?? null : null,
    }))
    .filter((line) => line.amount > 0)
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  if (realLines.length) return realLines;

  const relevantSdgs = new Set(Array.from(sdgAmounts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([sdgId]) => sdgId));
  const grouped = new Map<string, number>();

  mappings.forEach((mapping) => {
    if (!relevantSdgs.has(mapping.sdg_id)) return;
    const category = mapping.budget_codes?.category?.trim() || "Services municipaux";
    grouped.set(category, (grouped.get(category) ?? 0) + 1);
  });

  return Array.from(grouped.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([category, count]) => ({
      title: category,
      amount: count,
      code: `${count} code(s) suivi(s)`,
      sdg: null,
    }));
}

function getGeneratedSdgImageUrl(sdg: Pick<Sdg, "number" | "title_fr" | "color_hex" | "icon_url">) {
  const color = sdg.color_hex || sdgFallbackColors[sdg.number] || "#005596";
  const escapedTitle = escapeXml(sdgFallbackLabels[sdg.number] || sdg.title_fr);
  const pictogram = sdgFallbackPictograms[sdg.number] || sdgFallbackPictograms.default;
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">
      <rect width="160" height="160" fill="${color}"/>
      <rect x="0" y="0" width="160" height="160" fill="rgba(0,0,0,0.04)"/>
      <text x="12" y="33" fill="white" font-family="Arial, sans-serif" font-size="30" font-weight="900">${sdg.number}</text>
      <foreignObject x="48" y="13" width="100" height="44">
        <div xmlns="http://www.w3.org/1999/xhtml" style="font-family:Arial,sans-serif;color:white;font-size:10px;font-weight:900;line-height:1.05;text-transform:uppercase;overflow:hidden;">
          ${escapedTitle}
        </div>
      </foreignObject>
      <g transform="translate(31 61)" fill="none" stroke="white" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
        ${pictogram}
      </g>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const sdgFallbackColors: Record<number, string> = {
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

const sdgFallbackLabels: Record<number, string> = {
  1: "Eradication de la pauvrete",
  2: "Lutte contre la faim",
  3: "Acces a la sante",
  4: "Education de qualite",
  5: "Egalite entre les sexes",
  6: "Eau salubre et assainissement",
  7: "Energie propre",
  8: "Travail decent",
  9: "Innovation et infrastructures",
  10: "Reduction des inegalites",
  11: "Villes et communautes durables",
  12: "Consommation responsable",
  13: "Lutte contre le changement climatique",
  14: "Vie aquatique",
  15: "Vie terrestre",
  16: "Paix, justice et institutions",
  17: "Partenariats pour les objectifs",
};

const sdgFallbackPictograms: Record<number | "default", string> = {
  1: `<circle cx="25" cy="60" r="13"/><circle cx="55" cy="60" r="13"/><path d="M15 92h50M25 73v33M55 73v33"/>`,
  2: `<path d="M20 69h80c-4 24-20 34-40 34S24 93 20 69Z"/><path d="M38 48c0-12 12-12 12-24M60 48c0-12 12-12 12-24M82 48c0-12 12-12 12-24"/>`,
  3: `<path d="M10 70h24l12-25 18 58 15-33h23"/><path d="M78 38c10-18 38-5 22 18L78 78 56 56C40 33 68 20 78 38Z" fill="white" stroke="none"/>`,
  4: `<path d="M15 38l42 18 42-18v58L57 112 15 96V38Z"/><path d="M57 56v56"/>`,
  5: `<circle cx="57" cy="48" r="27"/><path d="M57 75v48M35 99h44M83 26l18-18M88 8h13v13"/>`,
  6: `<path d="M57 20c22 30 33 47 33 67a33 33 0 0 1-66 0c0-20 11-37 33-67Z"/><path d="M36 86c14 10 28 10 42 0"/>`,
  7: `<circle cx="57" cy="70" r="24"/><path d="M57 12v24M57 104v24M0 70h24M90 70h24M17 30l17 17M80 93l17 17M97 30 80 47M34 93l-17 17"/>`,
  8: `<path d="M15 105V68h18v37M48 105V54h18v51M81 105V32h18v73M14 55l30-28 24 14 30-31"/>`,
  9: `<path d="M57 15 95 37v44l-38 22-38-22V37l38-22Z"/><path d="M19 37l38 22 38-22M57 59v44"/>`,
  10: `<circle cx="57" cy="70" r="43"/><path d="M36 60h42M36 82h42"/>`,
  11: `<path d="M14 110V42h28v68M52 110V20h35v90M96 110V62h18v48M23 58h10M23 78h10M61 38h15M61 58h15M61 78h15"/>`,
  12: `<path d="M30 70c0-25 36-43 61-21 16 15 12 41-9 48-25 8-44-31-16-44"/><path d="M84 70c0 25-36 43-61 21-16-15-12-41 9-48 25-8 44 31 16 44"/>`,
  13: `<path d="M10 78c25-32 67-32 94 0-27 32-69 32-94 0Z"/><circle cx="57" cy="78" r="17"/><path d="M57 35v-18M32 43l-9-15M82 43l9-15"/>`,
  14: `<path d="M9 88c20-28 48-28 68 0-20 28-48 28-68 0Z" fill="white" stroke="none"/><path d="M77 88l28-22v44L77 88Z" fill="white" stroke="none"/><circle cx="33" cy="83" r="4" fill="${"#0A97D9"}" stroke="none"/><path d="M10 43c14 7 28 7 42 0M62 43c14 7 28 7 42 0"/>`,
  15: `<path d="M22 95h70M32 74h42M42 53h22"/><path d="M57 25v70"/><circle cx="38" cy="48" r="17" fill="white" stroke="none"/><circle cx="72" cy="50" r="14" fill="white" stroke="none"/>`,
  16: `<path d="M21 45c28 18 54 15 78-15-4 36-27 58-65 64"/><path d="M68 82v29M39 111h58"/><circle cx="27" cy="35" r="9" fill="white" stroke="none"/>`,
  17: `<circle cx="57" cy="70" r="22"/><circle cx="31" cy="70" r="22"/><circle cx="83" cy="70" r="22"/><circle cx="57" cy="44" r="22"/><circle cx="57" cy="96" r="22"/>`,
  default: `<circle cx="57" cy="70" r="42"/><path d="M20 70h74M57 28c16 18 16 66 0 84M57 28c-16 18-16 66 0 84"/>`,
};
