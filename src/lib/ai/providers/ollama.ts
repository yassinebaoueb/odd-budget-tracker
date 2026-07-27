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
    const response = await fetch(`${this.baseUrl}/api/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: this.model,
        messages: [
          {
            role: "system",
            content:
              "Tu es un expert financier tunisien et spécialiste des Objectifs de Développement Durable (ODD). Tu dois répondre UNIQUEMENT avec un objet JSON valide.",
          },
          {
            role: "user",
            content: `Analyse cette ligne budgétaire d'une municipalité tunisienne et trouve les ODD (1 à 17) impactés.

Ligne budgétaire : "${title}"
${description ? `Catégorie : "${description}"` : ""}

Tu dois renvoyer un objet JSON strictement avec cette structure :
{
  "sdgs": [
    { 
      "sdgNumber": <ENTIER_DE_1_A_17>, 
      "confidence": <DECIMAL_0_A_1>, 
      "sign": <1_OU_-1>, 
      "suggestedWeight": <DECIMAL_0_A_1>, 
      "reasoning": "explique pourquoi ce code budgétaire est lié à cet ODD précis en français" 
    }
  ]
}

Règles impératives :
1. 'sdgNumber' est un entier entre 1 et 17.
2. 'confidence' entre 0.0 et 1.0.
3. RÈGLE DU SIGNE 'sign' :
   - Mets 1 (POSITIF) par défaut pour presque toutes les dépenses municipales (espaces verts, propreté, éducation, infrastructures, équipements publics, services sociaux, éclairage).
   - Mets -1 (NÉGATIF) SEULEMENT si la dépense a un impact directement néfaste sur l'environnement ou les cibles sociales (ex: pollution directe, pesticides dangereux, combustibles fossiles lourds). En cas de doute, mets 1 (Positif).
4. La somme de tous les 'suggestedWeight' DOIT être égale à 1.0.
5. Génère au maximum 2 ODD pertinents. S'il n'y en a qu'un, mets-en un seul.

Génère UNIQUEMENT l'objet JSON :`,
          },
        ],
        format: "json",
        stream: false,
        options: {
          temperature: 0.1,
          num_predict: 4096,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Erreur Ollama: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();

    try {
      const text = data.message.content;
      console.log("Raw AI Output:", text);

      const parsedObj = parseAndRepairJSON(text);

      let parsed: SDGSuggestion[] = [];
      if (parsedObj && Array.isArray(parsedObj.sdgs)) {
        parsed = parsedObj.sdgs;
      } else if (Array.isArray(parsedObj)) {
        parsed = parsedObj;
      }

      if (parsed.length === 0) {
        throw new Error("Aucun objet ODD trouvé dans la réponse JSON.");
      }

      // Normalize weights and default sign to 1 if unspecified or ambiguous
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
      console.error("Failed to parse AI response. Error:", error);
      if (data && data.message && data.message.content) {
        console.error("Raw output:", data.message.content);
        throw new Error(
          `Ollama JSON parse error: ${error.message} - Raw: ${data.message.content.substring(0, 100)}...`
        );
      }
      throw new Error(`Ollama Error: ${error.message || "Unknown"}`);
    }
  }

  async suggestBatchSDGs(codes: BatchCodeInput[]): Promise<BatchCodeSDGSuggestion[]> {
    const results: BatchCodeSDGSuggestion[] = [];
    const concurrencyLimit = 3;

    for (let i = 0; i < codes.length; i += concurrencyLimit) {
      const chunk = codes.slice(i, i + concurrencyLimit);
      const chunkPromises = chunk.map(async (item) => {
        try {
          const suggestions = await this.suggestSDGs(item.title, item.category || item.code);
          return {
            codeId: item.codeId,
            code: item.code,
            title: item.title,
            suggestions,
          };
        } catch (err: any) {
          console.warn(`Failed batch suggestion for code ${item.code}:`, err.message);
          return {
            codeId: item.codeId,
            code: item.code,
            title: item.title,
            suggestions: [],
          };
        }
      });

      const chunkResults = await Promise.all(chunkPromises);
      results.push(...chunkResults);
    }

    return results;
  }
}
