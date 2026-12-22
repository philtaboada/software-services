import "server-only";
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

export type Lead = {
  name: string;
  contact: string;
  channel: "Correo" | "WhatsApp";
  message: string;
  requestId: string;
};

// A retry must not create another opportunity or overwrite a sales team's edits.
function rowId(kind: string, ...fields: string[]) {
  const hex = createHash("sha256").update(JSON.stringify(["wavys-software", kind, ...fields])).digest("hex");
  return [hex.slice(0, 8), hex.slice(8, 12), "8" + hex.slice(13, 16), "a" + hex.slice(17, 20), hex.slice(20, 32)].join("-");
}

export async function saveLead({ name, contact, channel, message, requestId }: Lead) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("config");

  const db = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const email = channel === "Correo" ? contact.toLowerCase() : null;
  const phone = channel === "WhatsApp" ? contact : null;
  const phoneKey = phone?.replace(/\D/g, "") ?? null;
  const source = "wavys-software";
  const details = {
    contact_name: name, contact_email: email, contact_phone: phone, message,
    source, campaign: source, preferred_channel: channel,
  };
  const signal = AbortSignal.timeout(10000);
  const existing = await db.from("crm_contacts").select("id,account_id")
    .eq(email ? "email_key" : "phone_key", email ?? phoneKey)
    .order("created_at").limit(1).abortSignal(signal).maybeSingle();
  if (existing.error) throw new Error("lookup");

  const contactId = existing.data?.id ?? rowId("contact", channel, email ?? phoneKey ?? contact);
  const insertOnly = { onConflict: "id", ignoreDuplicates: true };
  if (!existing.data) {
    const result = await db.from("crm_contacts").upsert({
      id: contactId, full_name: name, email, email_key: email, phone, phone_key: phoneKey,
      metadata: { source, inbound_type: "website_contact", first_message: message },
    }, insertOnly).abortSignal(signal);
    if (result.error) throw new Error("contact");
  }

  const dealId = rowId("deal", requestId, name, contact, message);
  const now = Date.now();
  const deal = await db.from("crm_deals").upsert({
    id: dealId, title: `${name} · Wavys Software`, stage: "new",
    primary_contact_id: contactId, account_id: existing.data?.account_id ?? null,
    source_channel: "website", source_campaign: source,
    match_email_key: email, match_phone_key: phoneKey,
    next_action_title: `Responder por ${channel === "Correo" ? "correo" : "WhatsApp"}`,
    next_action_at: new Date(now + 2 * 60 * 60 * 1000).toISOString(),
    health_status: "healthy", last_activity_at: new Date(now).toISOString(),
  }, insertOnly).abortSignal(signal);
  if (deal.error) throw new Error("deal");

  const note = await db.from("crm_activities").upsert({
    id: rowId("note", dealId), deal_id: dealId, activity_type: "note",
    summary: message || `Solicitud de contacto por ${channel}`, details,
  }, insertOnly).abortSignal(signal);
  if (note.error) throw new Error("note");
  return dealId;
}
