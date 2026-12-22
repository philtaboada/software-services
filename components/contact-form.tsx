"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { ArrowUpRight } from "@/components/icons";
import { canalDeContacto } from "@/lib/contacto";
import { CONTACT_EMAIL_HREF } from "@/lib/site";

export function ContactForm() {
  const requestId = useRef<string | null>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed" | "limited">("idle");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    if (!canalDeContacto(data.contact.trim())) {
      const field = form.elements.namedItem("contact") as HTMLInputElement;
      field.setCustomValidity("Escribe un correo válido o un WhatsApp de 8 a 15 dígitos.");
      field.reportValidity();
      return;
    }
    if ((event.nativeEvent as SubmitEvent).submitter?.getAttribute("value") === "email") {
      const body = [data.name, data.contact, data.message].join("\n");
      window.location.href = CONTACT_EMAIL_HREF + "&body=" + encodeURIComponent(body);
      return;
    }
    requestId.current ??= crypto.randomUUID();
    setStatus("sending");
    try {
      const response = await fetch("/api/contacto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, requestId: requestId.current }),
        signal: AbortSignal.timeout(15000),
      });
      if (response.status === 429) return setStatus("limited");
      const result = await response.json();
      if (!response.ok || !result.ok) return setStatus("failed");
      requestId.current = null;
      setStatus("sent");
    } catch {
      setStatus("failed");
    }
  }

  if (status === "sent") {
    return (
      <div className="lead-success" role="status">
        <h3>Gracias por escribirnos.</h3>
        <p>Registramos tu consulta. El equipo de Wavys te responderá por el medio que nos dejaste.</p>
        <button type="button" className="studio-text-link" onClick={() => setStatus("idle")}>Enviar otra consulta</button>
      </div>
    );
  }

  return (
    <form className="lead-form" method="post" onSubmit={submit}>
      <input type="text" name="website" hidden tabIndex={-1} autoComplete="off" />
      <label>Tu nombre
        <input readOnly={status === "sending"} name="name" autoComplete="name" placeholder="Nombre" pattern=".*\S.*" maxLength={80} required />
      </label>
      <label>WhatsApp o correo
        <input readOnly={status === "sending"} name="contact" placeholder="Número con país o correo" autoCapitalize="none" spellCheck={false} required maxLength={180}
          onInput={event => event.currentTarget.setCustomValidity("")} />
      </label>
      <label className="lead-context">¿Qué tarea quieres automatizar? <span>Opcional</span>
        <textarea readOnly={status === "sending"} name="message" rows={2} maxLength={600} placeholder="Por ejemplo, comparar cotizaciones que llegan en PDF." />
      </label>
      <div className="lead-submit">
        <button type="submit" className="studio-button" disabled={status === "sending"}>
          {status === "sending" ? "Enviando…" : "Quiero que me contacten"} <ArrowUpRight className="h-5 w-5" />
        </button>
        <p>Usaremos tus datos para responderte. <Link href="/privacidad" target="_blank">Privacidad</Link></p>
      </div>
      {(status === "failed" || status === "limited") && (
        <p role="alert">{status === "limited" ? "Espera un minuto para volver a intentar." : "No pudimos confirmar el registro. Vuelve a intentarlo o envíanos un correo."} <button type="submit" value="email">Abrir mi correo</button></p>
      )}
    </form>
  );
}
