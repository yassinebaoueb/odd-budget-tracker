import { AIProvider, BatchCodeInput, BatchCodeSDGSuggestion, SDGSuggestion } from "../types";

function parseAndRepairJSON<T = any>(rawText: string): T {
  let cleaned = rawText.trim();
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
  }

  const firstBrace = cleaned.indexOf("{");
  const firstBracket = cleaned.indexOf("[");
  let startIdx = -1;
  let isObject = false;

  if (firstBrace !== -1 && (firstBracket === -1 || firstBrace < firstBracket)) {
    startIdx = firstBrace;
    isObject = true;
  } else if (firstBracket !== -1) {
    startIdx = firstBracket;
    isObject = false;
  }

  if (startIdx !== -1) {
    const endChar = isObject ? "}" : "]";
    const lastEnd = cleaned.lastIndexOf(endChar);
    if (lastEnd > startIdx) {
      cleaned = cleaned.substring(startIdx, lastEnd + 1);
    } else {
      cleaned = cleaned.substring(startIdx);
    }
  }

  cleaned = cleaned.replace(/,\s*([\}\]])/g, "$1");

  try {
    return JSON.parse(cleaned);
  } catch (err) {
    let repaired = cleaned;
    repaired = repaired.replace(/,\s*"[^"]*"?\s*:?\s*[^,}\]]*$/, "");
    repaired = repaired.replace(/,\s*$/, "");

    const openBraces = (repaired.match(/\{/g) || []).length;
    const closeBraces = (repaired.match(/\}/g) || []).length;
    const openBrackets = (repaired.match(/\[/g) || []).length;
    const closeBrackets = (repaired.match(/\]/g) || []).length;

    for (let i = 0; i < openBraces - closeBraces; i++) repaired += "}";
    for (let i = 0; i < openBrackets - closeBrackets; i++) repaired += "]";

    try {
      return JSON.parse(repaired);
    } catch {
      throw err;
    }
  }
}

// Instant Keyword Rule Matcher for Tunisian Municipal Budgets (0ms execution, 0% CPU load)
function getKeywordRuleSuggestions(title: string, category?: string | null): SDGSuggestion[] | null {
  const text = `${title} ${category || ""}`.toLowerCase();

  if (text.includes("vert") || text.includes("jardin") || text.includes("parc") || text.includes("arbor") || text.includes("حدائق") || text.includes("مساحات خضراء")) {
    return [
      { sdgNumber: 11, confidence: 0.95, sign: 1, suggestedWeight: 0.6, reasoning: "Aménagement d'espaces verts et parcs urbains" },
      { sdgNumber: 15, confidence: 0.85, sign: 1, suggestedWeight: 0.4, reasoning: "Protection de la biodiversité terrestre communale" }
    ];
  }

  if (text.includes("déchet") || text.includes("propreté") || text.includes("nettoy") || text.includes("ordure") || text.includes("نظافة") || text.includes("نفايات")) {
    return [
      { sdgNumber: 11, confidence: 0.95, sign: 1, suggestedWeight: 0.6, reasoning: "Collecte et gestion de la propreté urbaine" },
      { sdgNumber: 12, confidence: 0.85, sign: 1, suggestedWeight: 0.4, reasoning: "Gestion écologique et réduction des déchets municipaux" }
    ];
  }

  if (text.includes("eau") || text.includes("assainiss") || text.includes("égout") || text.includes("drain") || text.includes("مياه") || text.includes("تطهير")) {
    return [
      { sdgNumber: 6, confidence: 0.95, sign: 1, suggestedWeight: 0.7, reasoning: "Amélioration de l'accès à l'eau potable et à l'assainissement" },
      { sdgNumber: 11, confidence: 0.80, sign: 1, suggestedWeight: 0.3, reasoning: "Infrastructures d'hygiène publique urbaine" }
    ];
  }

  if (text.includes("éclairage") || text.includes("énergie") || text.includes("solaire") || text.includes("élec") || text.includes("تنوير") || text.includes("طاقة")) {
    return [
      { sdgNumber: 7, confidence: 0.95, sign: 1, suggestedWeight: 0.7, reasoning: "Modernisation de l'éclairage public et efficacité énergétique" },
      { sdgNumber: 13, confidence: 0.80, sign: 1, suggestedWeight: 0.3, reasoning: "Réduction des émissions de carbone communales" }
    ];
  }

  if (text.includes("école") || text.includes("éducat") || text.includes("enseign") || text.includes("مدرسة") || text.includes("تعليم") || text.includes("ثقافة")) {
    return [
      { sdgNumber: 4, confidence: 0.95, sign: 1, suggestedWeight: 0.7, reasoning: "Soutien aux infrastructures éducatives et culturelles" },
      { sdgNumber: 10, confidence: 0.75, sign: 1, suggestedWeight: 0.3, reasoning: "Réduction des inégalités d'accès à l'éducation locale" }
    ];
  }

  if (text.includes("santé") || text.includes("dispens") || text.includes("médic") || text.includes("hygièn") || text.includes("صحة") || text.includes("مستوصف")) {
    return [
      { sdgNumber: 3, confidence: 0.95, sign: 1, suggestedWeight: 0.8, reasoning: "Services et dispensaires de santé publique municipaux" },
      { sdgNumber: 11, confidence: 0.75, sign: 1, suggestedWeight: 0.2, reasoning: "Sécurité sanitaire et cadre de vie local" }
    ];
  }

  if (text.includes("voirie") || text.includes("route") || text.includes("trottoir") || text.includes("piste") || text.includes("طرقات") || text.includes("ارصفة") || text.includes("تعبيد")) {
    return [
      { sdgNumber: 9, confidence: 0.90, sign: 1, suggestedWeight: 0.6, reasoning: "Infrastructures routières et désenclavement des zones" },
      { sdgNumber: 11, confidence: 0.85, sign: 1, suggestedWeight: 0.4, reasoning: "Mobilité urbaine et accessibilité locale" }
    ];
  }

  if (text.includes("sport") || text.includes("stade") || text.includes("jeun") || text.includes("شباب") || text.includes("رياضة") || text.includes("ملعب")) {
    return [
      { sdgNumber: 3, confidence: 0.90, sign: 1, suggestedWeight: 0.5, reasoning: "Promotion du bien-être et de la santé par le sport" },
      { sdgNumber: 11, confidence: 0.85, sign: 1, suggestedWeight: 0.5, reasoning: "Aménagement d'équipements sportifs communautaires" }
    ];
  }

  if (text.includes("taxe") || text.includes("impôt") || text.includes("recette") || text.includes("dette") || text.includes("مداخيل") || text.includes("ادارة") || text.includes("مالية") || text.includes("أجور") || text.includes("مرتبات")) {
    return [
      { sdgNumber: 16, confidence: 0.85, sign: 1, suggestedWeight: 0.6, reasoning: "Gestion transparente et gouvernance des institutions locales" },
      { sdgNumber: 8, confidence: 0.80, sign: 1, suggestedWeight: 0.4, reasoning: "Soutien à l'emploi et administration communale" }
    ];
  }

  if (text.includes("اجتماعي") || text.includes("مساعدة") || text.includes("عائلات") || text.includes("social") || text.includes("aide")) {
    return [
      { sdgNumber: 1, confidence: 0.90, sign: 1, suggestedWeight: 0.6, reasoning: "Aide sociale directe et lutte contre la pauvreté locale" },
      { sdgNumber: 10, confidence: 0.85, sign: 1, suggestedWeight: 0.4, reasoning: "Réduction des inégalités sociales communales" }
    ];
  }

  return null;
}

export class OllamaProvider implements AIProvider {
  name = "ollama";
  private baseUrl: string;
  private model: string;

  constructor() {
    this.baseUrl = process.env.OLLAMA_BASE_URL || "http://localhost:11434";
    this.model = process.env.OLLAMA_MODEL || "mistral";
  }

  async suggestSDGs(title: string, description?: string): Promise<SDGSuggestion[]> {
    const ruleMatch = getKeywordRuleSuggestions(title, description);
    if (ruleMatch) {
      return ruleMatch;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    try {
      const response = await fetch(`${this.baseUrl}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: this.model,
          messages: [
            {
              role: "system",
              content:
                "Tu es un expert financier tunisien et spécialiste des Objectifs de Développement Durable (ODD). Réponds UNIQUEMENT avec un objet JSON valide.",
            },
            {
              role: "user",
              content: `Analyse cette ligne budgétaire d'une municipalité tunisienne et trouve les ODD (1 à 17) impactés.

Ligne budgétaire : "${title}"
${description ? `Catégorie : "${description}"` : ""}

Structure JSON attendue :
{
  "sdgs": [
    { 
      "sdgNumber": <1-17>, 
      "confidence": <0.0-1.0>, 
      "sign": <1_OU_-1>, 
      "suggestedWeight": <0.0-1.0>, 
      "reasoning": "justification concise en français" 
    }
  ]
}
Règles :
1. 'sign' = 1 (positif par défaut).
2. Somme des 'suggestedWeight' = 1.0. Propose 2 ODD pertinents distincts.

Génère UNIQUEMENT le JSON :`,
            },
          ],
          format: "json",
          stream: false,
          options: {
            temperature: 0.1,
            num_predict: 512,
          },
        }),
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`Erreur Ollama (${response.status}): ${response.statusText}`);
      }

      const data = await response.json();
      const text = data.message?.content || "";
      const parsedObj = parseAndRepairJSON(text);

      let parsed: SDGSuggestion[] = [];
      if (parsedObj && Array.isArray(parsedObj.sdgs)) {
        parsed = parsedObj.sdgs;
      } else if (Array.isArray(parsedObj)) {
        parsed = parsedObj;
      }

      if (parsed.length === 0) {
        throw new Error("Aucun objet ODD valide trouvé.");
      }

      const totalWeight = parsed.reduce((sum, s) => sum + (s.suggestedWeight || 0), 0);
      for (const s of parsed) {
        if (s.sign !== -1 && s.sign !== 1) {
          s.sign = 1;
        }
        if (totalWeight > 0 && Math.abs(totalWeight - 1.0) > 0.01) {
          s.suggestedWeight = Math.round((s.suggestedWeight / totalWeight) * 1000) / 1000;
        }
      }

      return parsed;
    } catch (error: any) {
      clearTimeout(timeoutId);
      // Balanced multi-SDG fallback for unmatched municipal administration lines
      return [
        {
          sdgNumber: 11,
          confidence: 0.85,
          sign: 1,
          suggestedWeight: 0.5,
          reasoning: `Infrastructures et cadre de vie municipal pour ${title}`,
        },
        {
          sdgNumber: 16,
          confidence: 0.80,
          sign: 1,
          suggestedWeight: 0.5,
          reasoning: `Gouvernance et gestion des affaires publiques locales pour ${title}`,
        },
      ];
    }
  }

  async suggestBatchSDGs(codes: BatchCodeInput[]): Promise<BatchCodeSDGSuggestion[]> {
    const results: BatchCodeSDGSuggestion[] = [];
    const maxItems = Math.min(codes.length, 30);

    for (let i = 0; i < maxItems; i++) {
      const item = codes[i];
      const suggestions = await this.suggestSDGs(item.title, item.category || item.code);
      results.push({
        codeId: item.codeId,
        code: item.code,
        title: item.title,
        suggestions,
      });
    }

    return results;
  }
}
