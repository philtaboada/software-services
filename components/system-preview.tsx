"use client";

import Image from "next/image";
import { useRef, useState } from "react";

export function SystemPreview({ src, alt, name }: { src: string; alt: string; name: string }) {
  const [zoom, setZoom] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className="system-shot" aria-haspopup="dialog"
        aria-label={`Ampliar vista de ${name}`} onClick={() => dialog.current?.showModal()}>
        <Image src={src} alt={alt} fill sizes="(max-width: 767px) 95vw, (max-width: 1440px) 46vw, 650px" />
        <span aria-hidden="true">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M14 4h6v6m0-6-7 7M10 20H4v-6m0 6 7-7" />
          </svg>
        </span>
      </button>
      <dialog className="system-preview" onClose={() => setZoom(false)} ref={dialog} aria-label={name}
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <div>
          <header><strong>{name}</strong><button type="button" onClick={() => dialog.current?.close()}>Cerrar ×</button></header>
          <div className="system-scroll">
            <button type="button" aria-label={zoom ? "Reducir imagen" : "Acercar imagen"}
              aria-pressed={zoom} className="system-zoom" onClick={() => setZoom(!zoom)}>
              <Image src={src} alt={alt} width={1440} height={860} sizes="(max-width: 900px) 1050px, 95vw" />
            </button>
          </div>
          <p>Datos de ejemplo. {zoom ? "Toca para reducir." : "Toca la imagen para acercar."}</p>
        </div>
      </dialog>
    </>
  );
}
