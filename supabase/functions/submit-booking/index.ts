// Checks the Cloudflare Turnstile token, then saves the booking. Fails closed.
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: cors });
const FIELDS = ["p_name", "p_email", "p_phone", "p_service", "p_description", "p_budget", "p_date", "p_time", "p_requirements"];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "Method not allowed." }, 405);
  const secret = Deno.env.get("TURNSTILE_SECRET_KEY");
  if (!secret) return reply({ error: "The bot check is not set up yet." }, 503);
  if (Number(req.headers.get("content-length") ?? 0) > 10_000) return reply({ error: "Request too large." }, 413);
  const body = await req.json().catch(() => null);
  if (typeof body?.token !== "string" || body.token.length > 2048) return reply({ error: "Please complete the bot check." }, 400);

  const check = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: new URLSearchParams({ secret, response: body.token }),
  }).then((r) => r.json()).catch(() => null);
  if (!check?.success || check.action !== "booking") return reply({ error: "The bot check failed. Please try again." }, 403);

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { data, error } = await db.rpc("submit_booking", Object.fromEntries(FIELDS.map((f) => [f, body[f] ?? ""])));
  // P0001 is our own message from the database; anything else stays private.
  if (error) return reply({ error: error.code === "P0001" ? error.message : "Please check your details and try again." }, 400);
  return reply({ reference: data });
});
