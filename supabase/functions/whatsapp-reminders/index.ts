// Menol Barber Pro — Meta WhatsApp Cloud API reminder worker.
// Required Edge Function secrets: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY,
// WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_TEMPLATE_NAME,
// WHATSAPP_TEMPLATE_LANGUAGE (e.g. es).
// Invoke once per minute from Supabase Cron. Never expose these secrets in Vite.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const env = ["SUPABASE_URL","SUPABASE_SERVICE_ROLE_KEY","WHATSAPP_ACCESS_TOKEN","WHATSAPP_PHONE_NUMBER_ID","WHATSAPP_TEMPLATE_NAME"];
  const missing = env.filter((k) => !Deno.env.get(k));
  if (missing.length) return Response.json({ error: "Missing server secrets", missing }, { status: 503, headers: cors });

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const now = new Date();
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Santo_Domingo" }).format(now);
  const { data: settings, error: settingsError } = await db.from("shop_settings").select("whatsapp_enabled,reminder_minutes_before").eq("id",1).single();
  if (settingsError) return Response.json({ error: settingsError.message }, { status: 500, headers: cors });
  if (!settings?.whatsapp_enabled) return Response.json({ ok: true, sent: 0, message: "WhatsApp integration disabled" }, { headers: cors });

  const { data: appointments, error } = await db.from("appointments").select("id,date,time,client_name,client_phone,services")
    .eq("date", today).eq("status","pendiente").eq("whatsapp_opt_in",true);
  if (error) return Response.json({ error: error.message }, { status: 500, headers: cors });

  let sent = 0;
  for (const a of appointments ?? []) {
    const [hh, mm] = String(a.time).split(":").map(Number);
    const due = new Date(`${a.date}T${String(hh).padStart(2,"0")}:${String(mm).padStart(2,"0")}:00-04:00`);
    due.setMinutes(due.getMinutes() - Number(settings.reminder_minutes_before || 15));
    if (now < due || now > new Date(due.getTime() + 2 * 60_000)) continue;

    // Unique appointment_id claim prevents duplicate sends across overlapping cron runs.
    const { error: claimError } = await db.from("whatsapp_reminder_logs").insert({ appointment_id: a.id, recipient: a.client_phone, status: "queued" });
    if (claimError) continue;

    const services = Array.isArray(a.services) ? a.services.map((s:any) => s.name).join(", ") : "tu servicio";
    const phone = String(a.client_phone || "").replace(/\D/g,"");
    try {
      const response = await fetch(`https://graph.facebook.com/v21.0/${Deno.env.get("WHATSAPP_PHONE_NUMBER_ID")}/messages`, {
        method: "POST",
        headers: { Authorization: `Bearer ${Deno.env.get("WHATSAPP_ACCESS_TOKEN")}`, "Content-Type": "application/json" },
        body: JSON.stringify({ messaging_product:"whatsapp", to:phone, type:"template", template:{
          name:Deno.env.get("WHATSAPP_TEMPLATE_NAME"),
          language:{ code:Deno.env.get("WHATSAPP_TEMPLATE_LANGUAGE") || "es" },
          components:[{ type:"body", parameters:[
            {type:"text",text:String(a.client_name || "cliente")},
            {type:"text",text:String(a.time)},
            {type:"text",text:services}
          ]}]
        }})
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(JSON.stringify(payload));
      await db.from("whatsapp_reminder_logs").update({status:"sent",provider_message_id:payload.messages?.[0]?.id || null,sent_at:new Date().toISOString()}).eq("appointment_id",a.id);
      sent++;
    } catch (e) {
      await db.from("whatsapp_reminder_logs").update({status:"failed",error_message:String(e)}).eq("appointment_id",a.id);
    }
  }
  return Response.json({ ok:true, sent }, { headers:cors });
});
