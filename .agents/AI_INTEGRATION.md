# AI_INTEGRATION.md — Provider Abstraction & SDG Suggestion Flow

## Core rule

> AI is **optional** — the platform MUST work 100% without AI enabled (`AI_ENABLED=false`).
> Design for AI now; implement AI features LAST (after core modules work).

**NEVER call an AI provider directly from a component or API route.**
All AI calls MUST go through the provider abstraction in `src/lib/ai/`.

---

## Provider abstraction pattern

```typescript
// src/lib/ai/types.ts
export interface AIProvider {
  name: string;
  suggestSDGs(title: string, description: string): Promise<SDGSuggestion[]>;
  generateInsight(results: SDGResultData[]): Promise<string>;
  detectAnomalies(lines: BudgetLineData[]): Promise<Anomaly[]>;
}

export interface SDGSuggestion {
  sdgNumber: number;
  confidence: number;      // 0.0 to 1.0
  sign: 1 | -1;
  suggestedWeight: number;
  reasoning: string;
}
```

```typescript
// src/lib/ai/config.ts — switch provider with ONE line change
import { OpenAIProvider } from './providers/openai';
import { GeminiProvider } from './providers/gemini';

export function getAIProvider(): AIProvider {
  const provider = process.env.AI_PROVIDER || 'openai';
  switch (provider) {
    case 'openai':  return new OpenAIProvider();
    case 'gemini':  return new GeminiProvider();
    default:        throw new Error(`Unknown AI provider: ${provider}`);
  }
}
```

---

## AI use cases (priority order)

| # | Use Case | Module | Priority |
|---|---|---|---|
| 1 | **Auto-suggest SDG mappings** — AI reads budget code title and suggests SDGs | M5 | 🔴 High |
| 2 | **Smart Excel parsing** — AI handles messy/non-standard formats | M3 | 🔴 High |
| 3 | **Anomaly detection** — Flag unusual budget amounts | M6 | 🟡 Medium |
| 4 | **Natural language insights** — Text summaries of dashboard data | M7 | 🟡 Medium |
| 5 | **Trend prediction** — Forecast future SDG engagement | M7 | 🟢 Future |

---

## SDG suggestion flow (M5)

```
1. Admin opens a budget code
2. Clicks "✨ Suggest SDGs"
3. Frontend calls POST /api/ai/suggest-sdg
4. API route calls getAIProvider() — server-side only
5. AI returns ranked SDGSuggestion[] with confidence scores
6. Admin reviews: Accept / Reject / Modify each suggestion
7. Accepted → INSERT into budget_code_sdg_mapping
8. All suggestions + feedback → stored in ai_suggestions + ai_feedback
```

---

## AI rules

| # | Rule | Why |
|---|---|---|
| 1 | **AI suggests, human decides** | Admin ALWAYS validates before mappings are created |
| 2 | **AI is optional** | Platform works 100% with `AI_ENABLED=false` |
| 3 | **Never call AI from the client** | API keys exposed → cost explosion |
| 4 | **Rate limit AI calls** | Max 10 requests/minute — AI APIs are expensive |
| 5 | **Store all suggestions** | Even rejected ones — builds training data |
| 6 | **Provider abstraction** | Never import OpenAI/Gemini directly in business logic |
| 7 | **Structured output only** | Always request JSON responses from AI, never raw text |
| 8 | **Log AI costs** | Track token usage per request for cost monitoring |
