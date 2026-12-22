"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { WavysSceneController } from "@/lib/three/create-wavys-scene";

export function WavysThreeMark() {
  const root = useRef<HTMLElement>(null);
  const controller = useRef<WavysSceneController | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "fallback">("loading");

  useEffect(() => {
    let cancelled = false;
    let active: WavysSceneController | null = null;
    import("@/lib/three/create-wavys-scene").then(({ createWavysScene }) => {
      if (cancelled || !root.current) return;
      active = createWavysScene(root.current, (status) => { if (!cancelled) setState(status); });
      controller.current = active;
    }).catch(() => { if (!cancelled) setState("fallback"); });
    return () => { cancelled = true; active?.dispose(); controller.current = null; };
  }, []);

  return (
    <figure ref={root} className="wavys-three" data-state={state} tabIndex={state === "ready" ? 0 : -1} role="group" aria-label="Software en tres dimensiones: interfaz, código e integraciones" aria-describedby="wavys-three-instructions">
      <div className="wavys-three-light" aria-hidden="true" />
      <div className="wavys-three-stage">
        <Image src="/brand/wavys-isotipo.png" alt="" width={512} height={512} sizes="(max-width: 767px) 200px, 340px" className="wavys-three-fallback" />
      </div>
      <figcaption className="wavys-three-caption">
        <span className="wavys-three-caption-copy"><span className="wavys-three-capabilities">Interfaz · Código · Integraciones</span><span className="wavys-three-instruction"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true"><path d="m9 5 3-3 3 3M12 2v20m-3-3 3 3 3-3M5 9l-3 3 3 3M2 12h20m-3-3 3 3-3 3" /></svg><span className="wavys-three-desktop-hint">Mueve el cursor para explorar.</span><span className="wavys-three-touch-hint">Desliza para girar.</span></span></span>
        <span className="wavys-three-loading" role="status">Preparando la pieza</span>
        <button className="wavys-three-reset" type="button" onClick={() => controller.current?.reset()} aria-label="Restablecer posición de la pieza 3D"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M4 10a8 8 0 1 1 1 7M4 4v6h6" /></svg></button>
      </figcaption>
      <span id="wavys-three-instructions" className="sr-only">Demostración conceptual de una solicitud que conecta interfaz, código e integración. El cursor separa las capas de software. Arrastra horizontalmente o usa las flechas para girar. Pulsa Inicio para restablecer la posición.</span>
    </figure>
  );
}
