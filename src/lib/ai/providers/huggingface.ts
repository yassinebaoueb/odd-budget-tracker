import { HfInference } from "@huggingface/inference";
import { AIProvider, BatchCodeInput, BatchCodeSDGSuggestion, SDGSuggestion } from "../types";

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
          content:
            "You are an expert in Tunisian municipal budget analysis and UN Sustainable Development Goals (SDGs). Respond ONLY with a valid JSON array.",
        },
        {
          role: "user",
          content: `Given the following Tunisian municipal budget line, identify ALL SDGs (1-17) that this budget line could potentially impact.

CRITICAL RULES:
1. Return 1 to 3 relevant SDGs.
2. SIGN RULE ("sign"):
   - Use 1 (POSITIVE) by default for almost all municipal development and public service spending (infrastructure, green spaces, waste management, schools, public lighting, health).
   - Use -1 (NEGATIVE) ONLY if the budget line explicitly causes environmental degradation or direct negative externalities. In case of doubt, use 1.
3. The sum of all "suggestedWeight" values MUST equal exactly 1.0 (100%). Distribute proportionally based on relevance.
4. Sort by confidence (highest first).

Return a JSON array of objects with keys: "sdgNumber", "confidence", "sign", "suggestedWeight", "reasoning" (in French).

Budget line title: "${title}"
${description ? `Category: "${description}"` : ""}

Example:
[
  { "sdgNumber": 11, "confidence": 0.95, "sign": 1, "suggestedWeight": 0.65, "reasoning": "Aménagement urbain et espaces verts" },
  { "sdgNumber": 13, "confidence": 0.8, "sign": 1, "suggestedWeight": 0.35, "reasoning": "Action contre le changement climatique" }
]

Now analyze this budget line and return the JSON array:`,
        },
      ],
      max_tokens: 4096,
      temperature: 0.1,
    });

    try {
      const text = response.choices[0].message.content?.trim() || "[]";
      let cleanText = text;
      if (cleanText.startsWith("```")) {
        cleanText = cleanText.replace(/^```(json)?/, "").replace(/```$/, "").trim();
      }

      const startIndex = cleanText.indexOf("[");
      const endIndex = cleanText.lastIndexOf("]");

      if (startIndex !== -1 && endIndex !== -1) {
        cleanText = cleanText.slice(startIndex, endIndex + 1);
      }

      const parsed = JSON.parse(cleanText) as SDGSuggestion[];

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
    } catch (error) {
      console.error("Failed to parse AI response:", response.choices[0].message.content);
      throw new Error("L'IA n'a pas renvoyé un format de données valide.");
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
