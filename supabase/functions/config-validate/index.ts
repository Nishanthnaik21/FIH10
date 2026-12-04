// Validates config JSON/YAML payload against minimal schema rules before activation.
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const required: Record<string, string[]> = {
  features: ["version", "windows"],
  model: ["version", "algorithms", "split"],
  linkage: ["version", "mule_score_threshold", "random_seed"],
  apk: ["version", "static_analysis", "scoring"],
  app: ["version", "risk_levels"],
};

serve(async (req) => {
  const { name, config } = await req.json();
  const keys = required[name];
  if (!keys) return new Response(JSON.stringify({ ok: false, error: "Unknown config name" }), { status: 400 });
  const missing = keys.filter((k) => !(k in (config || {})));
  if (missing.length) return new Response(JSON.stringify({ ok: false, missing }), { status: 400 });
  if (name === "app") {
    const levels = config.risk_levels || [];
    if (!Array.isArray(levels) || levels.length < 2) return new Response(JSON.stringify({ ok: false, error: "risk_levels must be an array" }), { status: 400 });
  }
  return new Response(JSON.stringify({ ok: true }), { headers: { "content-type": "application/json" } });
});
