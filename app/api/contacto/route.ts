import { appendFile, mkdir } from "node:fs/promises";
import { canalDeContacto } from "@/lib/contacto";
import { CONTACT_EMAIL } from "@/lib/site";

const attempts = new Map<string, number[]>();

// Limit bursts per server instance. Keep only recent requests.
function tooFrequent(request: Request) {
  const ip = request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for")?.split(",")[0] || "local";
  const now = Date.now();
  for (const [key, times] of attempts) {
    if (times[times.length - 1] < now - 60000) attempts.delete(key);
  }
  const recent = (attempts.get(ip) || []).filter(time => time > now - 60000);
  if (recent.length >= 5) return true;
  attempts.set(ip, [...recent, now]);
  return false;
}

export async function POST(request: Request) {
  const fail = (status: number) => Response.json({ ok: false }, { status });
  if (request.headers.get("sec-fetch-site") === "cross-site") return fail(403);
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") return fail(415);
  if (Number(request.headers.get("content-length")) > 8192) return fail(413);
  const body = await request.json().catch(() => null);
  if (!body || body.website) return fail(400);
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const contact = typeof body.contact === "string" ? body.contact.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const channel = canalDeContacto(contact);
  if (!name || /[\r\n]/.test(name) || name.length > 80 || !channel || contact.length > 180 || message.length > 600) return fail(400);
  if (tooFrequent(request)) return fail(429);

  try {
    const key = process.env.RESEND_API_KEY;
    if (process.env.NODE_ENV === "development" && !key) {
      await mkdir(".contactos", { recursive: true, mode: 0o700 });
      const lead = { createdAt: new Date().toISOString(), name, channel, contact, message };
      await appendFile(".contactos/consultas.ndjson", JSON.stringify(lead) + "\n", { mode: 0o600 });
      return Response.json({ ok: true, local: true });
    }
    if (!key) return fail(503);
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: `Wavys Software <${CONTACT_EMAIL}>`,
        to: [CONTACT_EMAIL],
        ...(channel === "Correo" ? { reply_to: contact } : {}),
        subject: "Nueva consulta empresarial desde Wavys Software",
        text: [`Nombre: ${name}`, `${channel}: ${contact}`, "", message].join("\n"),
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok || !(await response.json()).id) return fail(502);
    return Response.json({ ok: true });
  } catch {
    return fail(503);
  }
}
