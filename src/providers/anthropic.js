/**
 * Provider Anthropic (Claude). Dipakai kalau LLM_PROVIDER=anthropic.
 * Pakai fetch langsung supaya tidak perlu dependency tambahan.
 */
export function createAnthropicProvider({ apiKey, model }) {
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY belum diisi");

  return {
    name: `anthropic/${model}`,
    async chat({ system, messages, maxTokens = 900 }) {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({ model, max_tokens: maxTokens, system, messages }),
      });
      if (!res.ok) {
        throw new Error(`Anthropic ${res.status}: ${await res.text()}`);
      }
      const data = await res.json();
      return data.content
        ?.filter((c) => c.type === "text")
        .map((c) => c.text)
        .join("")
        .trim() ?? "";
    },
  };
}
