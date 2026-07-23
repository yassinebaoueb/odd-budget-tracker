import { HfInference } from "@huggingface/inference";
import { AIProvider, SDGSuggestion } from "../types";

export class HuggingFaceProvider implements AIProvider {
  name = "huggingface";
  private hf: HfInference;

  constructor() {
    const token = process.env.HF_TOKEN;
    if (!token) {
      throw new Error("La variable d'environnement HF_TOKEN est manquante.");
    }
    this.hf = new HfInference(token);
  }

  async suggestSDGs(title: string, description?: string): Promise<SDGSuggestion[]> {
    const response = await this.hf.chatCompletion({
      model: "mistralai/Mistral-7B-Instruct-v0.3",
      messages: [
        {
          role: "system",
          content: "You are an expert in Tunisian municipal budget analysis and the UN Sustainable Development Goals (SDGs). You must respond ONLY with a valid JSON array of objects. Do not wrap it in markdown block quotes like ```json. Do not include any introductory or concluding text."
        },
        {
          role: "user",
          content: `Given the following Tunisian municipal budget line, identify ALL SDGs (1-17) that this budget line could potentially impact.

CRITICAL RULES:
1. Return ALL relevant SDGs, not just the top 3. A budget line can touch 2 to 8 SDGs.
2. The sum of all "suggestedWeight" values MUST equal exactly 1.0 (100%). Distribute proportionally based on relevance.
3. Sort by confidence (highest first).

Return a JSON array of objects with the exact keys:
- "sdgNumber" (integer 1-17)
- "confidence" (number 0.0-1.0, how certain you are this SDG is relevant)
- "sign" (1 for positive impact, -1 for negative impact)
- "suggestedWeight" (number 0.01-1.0, the proportion of budget allocated to this SDG. ALL weights MUST sum to 1.0)
- "reasoning" (string in French explaining the link between this budget line and this SDG)

Budget line title: "${title}"
${description ? `Category: "${description}"` : ""}

Example for "Construction d'école primaire":
[
  { "sdgNumber": 4, "confidence": 0.95, "sign": 1, "suggestedWeight": 0.45, "reasoning": "Construction directe d'infrastructure éducative" },
  { "sdgNumber": 11, "confidence": 0.8, "sign": 1, "suggestedWeight": 0.25, "reasoning": "Amélioration des infrastructures urbaines" },
  { "sdgNumber": 9, "confidence": 0.6, "sign": 1, "suggestedWeight": 0.20, "reasoning": "Investissement dans l'infrastructure publique" },
  { "sdgNumber": 10, "confidence": 0.5, "sign": 1, "suggestedWeight": 0.10, "reasoning": "Réduction des inégalités d'accès à l'éducation" }
]

Now analyze this budget line and return the JSON array:`
        }
      ],
      max_tokens: 1500,
      temperature: 0.1,
    });

    try {
      const text = response.choices[0].message.content?.trim() || "[]";
      // Clean potential markdown blocks just in case
      let cleanText = text;
      if (cleanText.startsWith("```")) {
        cleanText = cleanText.replace(/^```(json)?/, "").replace(/```$/, "").trim();
      }
      
      // Find the array part if the AI talked before/after
      const startIndex = cleanText.indexOf("[");
      const endIndex = cleanText.lastIndexOf("]");
      
      if (startIndex !== -1 && endIndex !== -1) {
        cleanText = cleanText.slice(startIndex, endIndex + 1);
      }

      const parsed = JSON.parse(cleanText) as SDGSuggestion[];

      // Normalize weights to sum to 1.0
      const totalWeight = parsed.reduce((sum, s) => sum + (s.suggestedWeight || 0), 0);
      if (totalWeight > 0 && Math.abs(totalWeight - 1.0) > 0.01) {
        for (const s of parsed) {
          s.suggestedWeight = Math.round((s.suggestedWeight / totalWeight) * 1000) / 1000;
        }
      }

      return parsed;
    } catch (error) {
      console.error("Failed to parse AI response:", response.choices[0].message.content);
      throw new Error("L'IA n'a pas renvoyé un format de données valide.");
    }
  }
}
