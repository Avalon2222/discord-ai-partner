import Groq from "groq-sdk";

/**
 * Provider Groq. Semua provider punya bentuk yang sama:
 * chat({ system, messages }) -> Promise<string>
 */
export function createGroqProvider({ apiKey, model }) {
  if (!apiKey) throw new Error("GROQ_API_KEY belum diisi");
  const client = new Groq({ apiKey });

  return {
    name: `groq/${model}`,
    async chat({ system, messages, maxTokens = 900 }) {
      const completion = await client.chat.completions.create({
        model,
        max_tokens: maxTokens,
        temperature: 0.7,
        messages: [{ role: "system", content: system }, ...messages],
      });
      return completion.choices?.[0]?.message?.content?.trim() ?? "";
    },
  };
}
