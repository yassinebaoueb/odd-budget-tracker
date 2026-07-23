import { AIProvider } from "./types";
import { HuggingFaceProvider } from "./providers/huggingface";

export function getAIProvider(): AIProvider {
  const provider = process.env.AI_PROVIDER || "huggingface";
  
  switch (provider) {
    case "huggingface":
      return new HuggingFaceProvider();
    default:
      throw new Error(`Fournisseur IA inconnu: ${provider}`);
  }
}
