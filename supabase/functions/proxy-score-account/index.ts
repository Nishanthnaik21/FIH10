// Supabase Edge Function: forwards authenticated scoring request to Python service.
// Secrets: PYTHON_SERVICE_URL, PYTHON_SERVICE_KEY (optional)
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

serve(async (req) => {
  const base = Deno.env.get("PYTHON_SERVICE_URL");
  if (!base) return new Response(JSON.stringify({ error: "Service not configured" }), { status: 503 });
  const body = await req.text();
  const r = await fetch(`${base.replace(/\/$/, "")}/v1/score/account`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-service-key": Deno.env.get("PYTHON_SERVICE_KEY") ?? "" },
    body,
  });
  return new Response(await r.text(), { status: r.status, headers: { "content-type": "application/json" } });
});
