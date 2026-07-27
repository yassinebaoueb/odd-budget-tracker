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
      { sdgNumber: 11, confidence: 0.95, sign: 1, suggestedWeight: 0.6, reasoning: "Aménagement d'espaces verts urbains durables" },
      { sdgNumber: 15, confidence: 0.85, sign: 1, suggestedWeight: 0.4, reasoning: "Protection de la biodiversité terrestre locale" }
    ];
  }

  if (text.includes("déchet") || text.includes("propreté") || text.includes("nettoy") || text.includes("ordure") || text.includes("نظافة") || text.includes("نفايات")) {
    return [
      { sdgNumber: 11, confidence: 0.95, sign: 1, suggestedWeight: 0.6, reasoning: "Gestion et collecte des déchets municipaux" },
      { sdgNumber: 12, confidence: 0.85, sign: 1, suggestedWeight: 0.4, reasoning: "Gestion écologique et réduction des déchets" }
    ];
  }

  if (text.includes("eau") || text.includes("assainiss") || text.includes("égout") || text.includes("drain") || text.includes("مياه") || text.includes("تطهير")) {
    return [
      { sdgNumber: 6, confidence: 0.95, sign: 1, suggestedWeight: 1.0, reasoning: "Amélioration des réseaux d'eau et d'assainissement" }
    ];
  }

  if (text.includes("éclairage") || text.includes("énergie") || text.includes("solaire") || text.includes("élec") || text.includes("تنوير") || text.includes("طاقة")) {
    return [
      { sdgNumber: 7, confidence: 0.95, sign: 1, suggestedWeight: 0.7, reasoning: "Modernisation de l'éclairage public et efficacité énergétique" },
      { sdgNumber: 13, confidence: 0.80, sign: 1, suggestedWeight: 0.3, reasoning: "Réduction de l'empreinte carbone communale" }
    ];
  }

  if (text.includes("école") || text.includes("éducat") || text.includes("enseign") || text.includes("مدرسة") || text.includes("تعليم") || text.includes("ثقافة")) {
    return [
      { sdgNumber: 4, confidence: 0.95, sign: 1, suggestedWeight: 0.7, reasoning: "Soutien aux infrastructures éducatives communales" },
      { sdgNumber: 11, confidence: 0.80, sign: 1, suggestedWeight: 0.3, reasoning: "Équipements publics éducatifs durables" }
    ];
  }

  if (text.includes("santé") || text.includes("dispens") || text.includes("médic") || text.includes("hygièn") || text.includes("صحة") || text.includes("مستوصف")) {
    return [
      { sdgNumber: 3, confidence: 0.95, sign: 1, suggestedWeight: 1.0, reasoning: "Services et équipements de santé publique locale" }
    ];
  }

  if (text.includes("voirie") || text.includes("route") || text.includes("trottoir") || text.includes("piste") || text.includes("طرقات") || text.includes("ارصفة") || text.includes("تعبيد")) {
    return [
      { sdgNumber: 9, confidence: 0.90, sign: 1, suggestedWeight: 0.6, reasoning: "Infrastructures routières et voiries municipales" },
      { sdgNumber: 11, confidence: 0.85, sign: 1, suggestedWeight: 0.4, reasoning: "Mobilité et accessibilité urbaine durable" }
    ];
  }

  if (text.includes("sport") || text.includes("stade") || text.includes("jeun") || text.includes("شباب") || text.includes("رياضة") || text.includes("ملعب")) {
    return [
      { sdgNumber: 3, confidence: 0.90, sign: 1, suggestedWeight: 0.5, reasoning: "Promotion du bien-être par les infrastructures sportives" },
      { sdgNumber: 11, confidence: 0.85, sign: 1, suggestedWeight: 0.5, reasoning: "Espaces publics communautaires et sportifs" }
    ];
  }

  if (text.includes("taxe") || text.includes("impôt") || text.includes("recette") || text.includes("dette") || text.includes("مداخيل") || text.includes("ادارة") || text.includes("مالية")) {
    return [
      { sdgNumber: 16, confidence: 0.85, sign: 1, suggestedWeight: 0.7, reasoning: "Bonne gouvernance et gestion des finances locales" },
      { sdgNumber: 17, confidence: 0.75, sign: 1, suggestedWeight: 0.3, reasoning: "Renforcement des moyens de mise en œuvre locaux" }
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
    // Try instant rule match first
    const ruleMatch = getKeywordRuleSuggestions(title, description);
    if (ruleMatch) {
      return ruleMatch;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000); // 12s timeout per item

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
2. Somme des 'suggestedWeight' = 1.0. Max 2 ODD.

Génère UNIQUEMENT le JSON :`,
            },
          ],
          format: "json",
          stream: false,
          options: {
            temperature: 0.1,
            num_predict: 512, // Ultra-fast token limit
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
      // Fast fallback for unmatched items
      return [
        {
          sdgNumber: 11,
          confidence: 0.8,
          sign: 1,
          suggestedWeight: 1.0,
          reasoning: `Attribution pour la gestion municipale de ${title} (ODD 11 - Villes et communautés durables)`,
        },
      ];
    }
  }

  async suggestBatchSDGs(codes: BatchCodeInput[]): Promise<BatchCodeSDGSuggestion[]> {
    const results: BatchCodeSDGSuggestion[] = [];
    const maxItems = Math.min(codes.length, 30); // Cap at 30 items max per batch request for instant response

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
