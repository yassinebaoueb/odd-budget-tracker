import { AIProvider } from "./types";
import { HuggingFaceProvider } from "./providers/huggingface";
import { OllamaProvider } from "./providers/ollama";

export function getAIProvider(): AIProvider {
  const provider = process.env.AI_PROVIDER || "ollama";
  
  switch (provider) {
    case "huggingface":
      return new HuggingFaceProvider();
    case "ollama":
      return new OllamaProvider();
    default:
      throw new Error(`Fournisseur IA inconnu: ${provider}`);
  }
}
