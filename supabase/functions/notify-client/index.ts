// Emails a client about their booking. Only a signed-in owner (with the phone code) can use it.
import { createClient } from "npm:@supabase/supabase-js@2";
import nodemailer from "npm:nodemailer@6";

const BUSINESS = "pixelcraftsdesignstudio@gmail.com";
const PHONE = "+91 8848913042";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
// WhatsApp only allows business-started messages that use a template Meta has approved.
async function sendWhatsApp(phone: string, params: string[]) {
  const token = Deno.env.get("WHATSAPP_TOKEN");
  const phoneId = Deno.env.get("WHATSAPP_PHONE_ID");
  if (!token || !phoneId) return "not set up";
  const digits = phone.replace(/\D/g, "");
  const version = Deno.env.get("WHATSAPP_API_VERSION") ?? "v23.0";
  const res = await fetch(`https://graph.facebook.com/${version}/${phoneId}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to: digits.length === 10 ? `91${digits}` : digits,
      type: "template",
      template: {
        name: "booking_update",
        language: { code: "en" },
        components: [{ type: "body", parameters: params.map((text) => ({ type: "text", text: text.replace(/\s+/g, " ").trim().slice(0, 500) })) }],
      },
    }),
  }).catch(() => null);
  if (res?.ok) return "sent";
  console.error("whatsapp failed", res?.status, await res?.text());
  return "failed";
}

const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: cors });

const LINES: Record<string, [string, string]> = {
  pending: ["Your booking request has been received", "We have your request and will confirm it soon."],
  approved: ["Your appointment is confirmed", "Good news: your request is approved."],
  rejected: ["About your booking request", "We are sorry, we cannot take up this request."],
  waitlisted: ["You are on our waiting list", "We have added you to our waiting list and will contact you when a slot opens."],
  completed: ["Your project is complete", "Your project is marked complete. Thank you for working with us."],
  cancelled: ["Your booking has been cancelled", "Your booking is cancelled."],
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "Method not allowed." }, 405);
  // Runs as the caller, so the database rules apply.
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
    auth: { persistSession: false },
  });
  const owner = await db.rpc("is_admin");
  if (owner.error || owner.data !== true) return reply({ error: "Not allowed." }, 403);

  const body = await req.json().catch(() => null);
  const { data: b, error } = await db.from("bookings").select("*").eq("id", String(body?.id)).single();
  if (error || !b) return reply({ error: "Booking not found." }, 404);
  const [subject, line] = LINES[b.status];
  const extra = String(body.message ?? "").trim().slice(0, 1000);
  const when = `${new Date(b.preferred_date).toLocaleDateString("en-IN", { dateStyle: "long", timeZone: "UTC" })} at ${b.preferred_time.slice(0, 5)} (India time)`;
  const showWhen = ["pending", "approved"].includes(b.status);
  const text = [
    `Hello ${b.name},`, "", line, "",
    `Booking reference: ${b.reference}`, `Service: ${b.service}`,
    ...(showWhen ? [`${b.status === "approved" ? "Appointment" : "Requested time"}: ${when}`] : []),
    `Status: ${b.status}`,
    ...(extra ? ["", extra] : []),
    "", "Questions? Reply to this email or WhatsApp " + PHONE + ".", "", "Pixel Craft",
  ].join("\n");

  let email = "not set up";
  const password = Deno.env.get("GMAIL_APP_PASSWORD");
  if (password) try {
    const mail = nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user: BUSINESS, pass: password.replace(/\s/g, "") } });
    await mail.sendMail({ from: `Pixel Craft <${BUSINESS}>`, to: b.email, subject: `${subject} – Pixel Craft (${b.reference})`, text });
    email = "sent";
  } catch (e) {
    console.error("send failed", e);
    email = "failed";
  }
  const details = [showWhen ? `${b.status === "approved" ? "Appointment" : "Requested time"}: ${when}.` : line, extra].filter(Boolean).join(" ");
  const whatsapp = await sendWhatsApp(b.phone, [b.name, b.reference, b.status, details]);
  if (email === "sent" || whatsapp === "sent") await db.from("bookings").update({ notified_at: new Date().toISOString() }).eq("id", b.id);
  return reply({ email, whatsapp });
});
