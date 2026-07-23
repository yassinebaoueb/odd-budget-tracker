export interface SDGSuggestion {
  sdgNumber: number;
  confidence: number;      // 0.0 to 1.0
  sign: 1 | -1;
  suggestedWeight: number; // 0.001 to 1.0
  reasoning: string;
}

export interface AIProvider {
  name: string;
  suggestSDGs(title: string, description?: string): Promise<SDGSuggestion[]>;
}
