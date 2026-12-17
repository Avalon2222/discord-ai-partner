import { createGroqProvider } from "./groq.js";
import { createAnthropicProvider } from "./anthropic.js";

/** Pilih provider dari environment. Tambah provider baru cukup di sini. */
export function createProvider(env = process.env) {
  const kind = (env.LLM_PROVIDER || "groq").toLowerCase();

  switch (kind) {
    case "groq":
      return createGroqProvider({
        apiKey: env.GROQ_API_KEY,
        model: env.GROQ_MODEL || "llama-3.3-70b-versatile",
      });
    case "anthropic":
    case "claude":
      return createAnthropicProvider({
        apiKey: env.ANTHROPIC_API_KEY,
        model: env.ANTHROPIC_MODEL || "claude-haiku-5-5",
      });
    default:
      throw new Error(`LLM_PROVIDER tidak dikenal: ${kind}`);
  }
}
