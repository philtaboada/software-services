"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

gsap.registerPlugin(useGSAP);

const scenarios = [
  {
    id: "ventas", label: "Ventas", source: "WhatsApp", sourceCaption: "Nueva consulta", destination: "Tu CRM", destinationCaption: "Oportunidad registrada",
    steps: [
      { title: "Llega una consulta", body: "Un cliente escribe por WhatsApp para pedir una cotización." },
      { title: "La IA reúne los datos", body: "El agente identifica el producto y pregunta qué cantidad necesita el cliente." },
      { title: "El CRM se actualiza", body: "El agente registra el contacto, el pedido y el historial de la conversación." },
      { title: "Un asesor toma la posta", body: "El asesor revisa el pedido y confirma el precio antes de enviar la cotización." },
    ],
  },
  {
    id: "operaciones", label: "Operaciones", source: "Correo", sourceCaption: "Factura en PDF", destination: "Finanzas", destinationCaption: "Revisión de pago",
    steps: [
      { title: "Entra una factura", body: "Un proveedor envía una factura por correo con la orden de compra adjunta." },
      { title: "La IA lee el documento", body: "El agente extrae el proveedor, el importe y la fecha de vencimiento." },
      { title: "Se comparan los montos", body: "El sistema contrasta el importe con la orden de compra y señala diferencias." },
      { title: "Finanzas decide", body: "La persona responsable recibe ambos documentos y decide si aprueba el pago." },
    ],
  },
  {
    id: "atencion", label: "Atención", source: "Cliente", sourceCaption: "Consulta de pedido", destination: "Soporte", destinationCaption: "Caso con historial",
    steps: [
      { title: "Un cliente pide ayuda", body: "Quiere saber por qué su pedido todavía no llegó." },
      { title: "El agente consulta el pedido", body: "Tras verificar la identidad del cliente, busca el último registro del despacho." },
      { title: "La IA informa el estado", body: "Comparte la fecha prevista si está disponible o pide ayuda al equipo de soporte." },
      { title: "Soporte recibe el historial", body: "Un especialista retoma la conversación sin pedirle al cliente que repita los datos." },
    ],
  },
] as const;

function FlowIcon({ kind }: { kind: "source" | "system" | "destination" }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
      {kind === "source" ? <><path d="M7 7h18v13H15l-7 5v-5H7z" /><path d="M11 12h10m-10 4h7" /></> : kind === "destination" ? <><rect x="6" y="6" width="20" height="20" rx="4" /><path d="M6 13h20M13 13v13m4-8h5m-5 4h3" /></> : <><rect x="9" y="9" width="14" height="14" rx="3" /><path d="M13 4v5m6-5v5M13 23v5m6-5v5M4 13h5m-5 6h5m14-6h5m-5 6h5" /></>}
    </svg>
  );
}

export function ConnectedSolution() {
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const root = useRef<HTMLElement>(null);
  const cycle = useRef<gsap.core.Timeline | null>(null);
  const signals = useRef<gsap.core.Timeline | null>(null);
  const playbackAllowed = useRef(true);
  const inView = useRef(true);
  const scenario = scenarios[scenarioIndex];

  useEffect(() => {
    playbackAllowed.current = playing;
    const pause = !playing || !inView.current || document.hidden;
    cycle.current?.paused(pause);
    signals.current?.paused(pause);
  }, [playing]);

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      let lastStep = -1;
      const sequence = gsap.timeline({
        repeat: -1,
        onUpdate() {
          const next = Math.min(3, Math.floor(this.progress() * 4));
          if (next !== lastStep) { lastStep = next; setActiveStep(next); }
        },
      });
      sequence.fromTo(".solution-progress-fill", { scaleX: 0 }, { scaleX: 1, duration: 16, ease: "none" });
      const packets = gsap.timeline({ repeat: -1, repeatDelay: 0.3 });
      packets
        .fromTo(".solution-packet--in", { x: 0, opacity: 0 }, { x: 120, opacity: 1, duration: 1.5, ease: "power1.inOut" })
        .to(".solution-packet--in", { opacity: 0, duration: 0.2 })
        .fromTo(".solution-core-pulse", { scale: 1, opacity: 0.65 }, { scale: 1.35, opacity: 0, duration: 0.9, transformOrigin: "50% 50%", ease: "power2.out" }, 1)
        .fromTo(".solution-packet--out", { x: 0, opacity: 0 }, { x: 120, opacity: 1, duration: 1.5, ease: "power1.inOut" }, 1.5)
        .to(".solution-packet--out", { opacity: 0, duration: 0.2 });
      cycle.current = sequence;
      signals.current = packets;

      const syncPlayback = () => {
        const pause = !playbackAllowed.current || !inView.current || document.hidden;
        sequence.paused(pause);
        packets.paused(pause);
      };
      const observer = new IntersectionObserver(([entry]) => { inView.current = entry.isIntersecting; syncPlayback(); }, { threshold: 0.15 });
      if (root.current) observer.observe(root.current);
      document.addEventListener("visibilitychange", syncPlayback);
      syncPlayback();
      return () => {
        observer.disconnect();
        document.removeEventListener("visibilitychange", syncPlayback);
        cycle.current = null;
        signals.current = null;
      };
    });
    return () => media.revert();
  }, { scope: root, dependencies: [scenarioIndex], revertOnUpdate: true });

  const selectScenario = (index: number) => {
    if (index === scenarioIndex) return;
    setScenarioIndex(index);
    setActiveStep(0);
  };
  const handleTabKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % scenarios.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + scenarios.length) % scenarios.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = scenarios.length - 1;
    else return;
    event.preventDefault();
    selectScenario(next);
    root.current?.querySelector<HTMLButtonElement>(`#solution-tab-${scenarios[next].id}`)?.focus();
  };

  return (
    <figure ref={root} className="connected-solution" data-step={activeStep} data-playing={playing}>
      <div className="solution-toolbar"><span><span className="solution-toolbar-mark" />WAVYS / IA APLICADA</span><button type="button" className="solution-playback" onClick={() => setPlaying((value) => !value)} aria-label={playing ? "Pausar animación del ejemplo" : "Reproducir animación del ejemplo"} aria-pressed={!playing}>{playing ? <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 4v8m6-8v8" /></svg> : <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m5 3 7 5-7 5z" /></svg>}</button></div>
      <div className="solution-tabs" role="tablist" aria-label="Explorar una solución por área">
        {scenarios.map((item, index) => <button key={item.id} id={`solution-tab-${item.id}`} role="tab" type="button" tabIndex={index === scenarioIndex ? 0 : -1} aria-selected={index === scenarioIndex} aria-controls="solution-panel" onClick={() => selectScenario(index)} onKeyDown={(event) => handleTabKey(event, index)}>{item.label}</button>)}
      </div>
      <div id="solution-panel" role="tabpanel" tabIndex={0} aria-labelledby={`solution-tab-${scenario.id}`}>
        <div className="solution-diagram" aria-label={`${scenario.source}, software Wavys, ${scenario.destination}`}>
          <div className="solution-grid" aria-hidden="true" />
          <svg className="solution-connections" viewBox="0 0 560 240" preserveAspectRatio="none" fill="none" aria-hidden="true">
            <path d="M112 105H228M332 105H448" className="solution-connection-base" />
            <path d="M112 105H228M332 105H448" className="solution-connection-accent" />
            <path d="M280 155v35H112m168 0h168" className="solution-connection-branch" />
            <circle cx="108" cy="105" r="3" className="solution-packet solution-packet--in" />
            <circle cx="328" cy="105" r="3" className="solution-packet solution-packet--out" />
            <circle cx="280" cy="105" r="45" className="solution-core-pulse" />
            <circle cx="112" cy="190" r="3" className="solution-branch-dot" /><circle cx="448" cy="190" r="3" className="solution-branch-dot" />
          </svg>
          <div className="solution-node solution-node--source"><div className="solution-node-icon"><FlowIcon kind="source" /></div><strong>{scenario.source}</strong><span>{scenario.sourceCaption}</span></div>
          <div className="solution-node solution-node--core"><div className="solution-core-ring"><Image src="/logo.png" alt="" width={38} height={38} /></div><strong>Agente de IA</strong><span>Wavys</span></div>
          <div className="solution-node solution-node--destination"><div className="solution-node-icon"><FlowIcon kind="destination" /></div><strong>{scenario.destination}</strong><span>{scenario.destinationCaption}</span></div>
          <span className="solution-branch-label solution-branch-label--left">Reglas de negocio</span><span className="solution-branch-label solution-branch-label--right">Trazabilidad</span>
        </div>
        <div className="solution-story">
          <div className="solution-story-meta"><span>EL FLUJO, PASO A PASO</span><span>0{activeStep + 1}<span className="solution-story-total"> / 04</span></span></div>
          <div className="solution-story-content" key={`${scenario.id}-${activeStep}`}><p className="solution-step-title">{scenario.steps[activeStep].title}</p><p>{scenario.steps[activeStep].body}</p></div>
          <div className="solution-step-controls" aria-label="Seleccionar un paso del ejemplo">{scenario.steps.map((step, index) => <button key={step.title} type="button" aria-label={`Paso ${index + 1}: ${step.title}`} aria-pressed={index === activeStep} onClick={() => { setActiveStep(index); cycle.current?.time(index * 4 + 0.01); }}><span /></button>)}</div>
          <div className="solution-progress" aria-hidden="true"><span className="solution-progress-fill" /></div>
        </div>
      </div>
      <figcaption><span className="solution-caption-dot" />Cómo conectamos tu operación<span>Ejemplo interactivo</span></figcaption>
    </figure>
  );
}
