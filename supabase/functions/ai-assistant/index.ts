// AI assistant (GPT-4o) - text only. Enforces PII minimization and no-score-mutation guardrails.
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

function maskPII(text: string): string {
  return text
    .replace(/[A-Z]{2,}[0-9]{6,}/g, (m) => m.slice(0, 3) + "••••" + m.slice(-2))
    .replace(/\b\d{10}\b/g, (m) => m.slice(0, 2) + "••••••" + m.slice(-2))
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[masked-email]");
}

serve(async (req) => {
  const apiKey = Deno.env.get("OPENAI_API_KEY");
  if (!apiKey) return new Response(JSON.stringify({ error: "AI not configured" }), { status: 503 });
  const { prompt, context } = await req.json();
  const safeContext = maskPII(JSON.stringify(context ?? {})).slice(0, 12000);
  const system = "You are MuleGuard AI assistant. Explain fraud signals in plain language. Never generate or alter mule scores. Use only provided context. Label uncertainty. Keep output concise and factual.";
  const r = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: "gpt-4o",
      temperature: 0.2,
      messages: [
        { role: "system", content: system },
        { role: "user", content: `Context (masked): ${safeContext}\n\nRequest: ${prompt}` },
      ],
    }),
  });
  const data = await r.json();
  const text = data?.choices?.[0]?.message?.content ?? "";
  return new Response(JSON.stringify({ text, model: "gpt-4o", ai_generated: true, ts: new Date().toISOString() }), { headers: { "content-type": "application/json" } });
});
