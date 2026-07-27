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

export class OllamaProvider implements AIProvider {
  name = "ollama";
  private baseUrl: string;
  private model: string;

  constructor() {
    this.baseUrl = process.env.OLLAMA_BASE_URL || "http://localhost:11434";
    this.model = process.env.OLLAMA_MODEL || "mistral";
  }

  async suggestSDGs(title: string, description?: string): Promise<SDGSuggestion[]> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20000); // 20s timeout per item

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

Règles impératives :
1. Structure JSON attendue :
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
2. SIGNE ('sign') :
   - Mets 1 (POSITIF) par défaut pour presque toutes les dépenses municipales (espaces verts, propreté, éducation, voirie, éclairage, équipements publics).
   - Mets -1 (NÉGATIF) SEULEMENT en cas de pollution directe ou nuisance avérée. En cas de doute, mets 1.
3. Somme des 'suggestedWeight' = 1.0. Max 2 ODD par ligne.

Génère UNIQUEMENT le JSON :`,
            },
          ],
          format: "json",
          stream: false,
          options: {
            temperature: 0.1,
            num_predict: 1024,
          },
        }),
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`Erreur Ollama (${response.status}): ${response.statusText}`);
      }

      const data = await response.json();
      const text = data.message?.content || "";
      console.log("Raw AI Output:", text);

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
      if (error.name === "AbortError") {
        throw new Error("Le serveur IA Ollama a mis trop de temps à répondre (Timeout 20s).");
      }
      console.error("Failed to parse AI response. Error:", error);
      throw new Error(error.message || "Erreur de communication avec le serveur IA Ollama");
    }
  }

  async suggestBatchSDGs(codes: BatchCodeInput[]): Promise<BatchCodeSDGSuggestion[]> {
    const results: BatchCodeSDGSuggestion[] = [];
    
    // Execute sequentially (concurrency = 1) to avoid overloading local Ollama GPU/CPU threads
    for (const item of codes) {
      try {
        const suggestions = await this.suggestSDGs(item.title, item.category || item.code);
        results.push({
          codeId: item.codeId,
          code: item.code,
          title: item.title,
          suggestions,
        });
      } catch (err: any) {
        console.warn(`Ollama timeout/error for code ${item.code}:`, err.message);
        results.push({
          codeId: item.codeId,
          code: item.code,
          title: item.title,
          suggestions: [
            {
              sdgNumber: 11,
              confidence: 0.8,
              sign: 1,
              suggestedWeight: 1.0,
              reasoning: `Attribution par défaut pour ${item.title} (Villes durables)`,
            },
          ],
        });
      }
    }

    return results;
  }
}
