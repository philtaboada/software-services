"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function StudioMotion({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
      intro
        .from(".studio-hero-meta", { y: 14, opacity: 0.4, duration: 0.6 })
        .from(".studio-hero-line > span", { yPercent: 110, duration: 1, stagger: 0.11 }, 0.12)
        .from(".studio-hero-description, .studio-hero-actions, .studio-hero-principles", { y: 24, opacity: 0.4, duration: 0.8, stagger: 0.1 }, 0.45)
        .from(".studio-solution-wrap", { y: 36, opacity: 0.3, rotationX: 7, duration: 1.1, clearProps: "transform,opacity" }, 0.28);

      const headings = root.current?.querySelectorAll<HTMLElement>(".studio-section-heading, .studio-faq > div:first-child, .studio-contact-heading");
      headings?.forEach((heading) => {
        gsap.from(heading, {
          y: 38, opacity: 0.45, duration: 0.85,
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: heading, start: "top 93%", once: true },
        });
      });

      gsap.from(".studio-client-logo, .studio-client-wordmark", {
        y: 20, duration: 0.75, stagger: 0.09, ease: "power3.out",
        scrollTrigger: { trigger: ".studio-clients", start: "top 95%", once: true },
      });

      root.current?.querySelectorAll<HTMLElement>(".systems article, .studio-issue").forEach((item) => {
        gsap.from(item, {
          y: 28, duration: 0.7, clearProps: "transform",
          scrollTrigger: { trigger: item, start: "top 96%", once: true },
        });
      });

      gsap.fromTo("[data-process-progress]", { scaleX: 0 }, {
        scaleX: 1, ease: "none",
        scrollTrigger: { trigger: ".studio-process-grid", start: "top 90%", end: "bottom 35%", scrub: 0.6 },
      });

      return () => intro.kill();
    });

    return () => media.revert();
  }, { scope: root });

  return <div ref={root} className="studio-home studio-enterprise">{children}</div>;
}
