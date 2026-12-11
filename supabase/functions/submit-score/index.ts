// POST { nickname, score, wave, durationSec }  header x-api-key
// Secrets: GAME_API_KEY (SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY sono automatici)
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, x-api-key",
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...cors, "content-type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  if (req.headers.get("x-api-key") !== Deno.env.get("GAME_API_KEY")) return json({ error: "unauthorized" }, 401);

  let b: any;
  try { b = await req.json(); } catch { return json({ error: "json" }, 400); }
  const name = String(b.nickname ?? "").trim().slice(0, 16);
  const score = Number(b.score), wave = Number(b.wave), dur = Number(b.durationSec);
  if (name.length < 2 || ![score, wave, dur].every(Number.isInteger) || score < 0 || wave < 0 || dur < 0)
    return json({ error: "invalid" }, 422);
  // plausibilità: max 100 punti a nemico, ~3+2(w-1) nemici per ondata
  const maxEnemies = wave * 3 + wave * (wave - 1);
  if (score > maxEnemies * 100 || (wave > 0 && dur < wave * 3)) return json({ error: "implausible" }, 422);

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { error } = await db.from("breccia_scores").insert({ name, score, wave, duration_sec: dur });
  if (error) return json({ error: "db" }, 500);
  return json({ ok: true }, 201);
});
