"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "@/components/icons";
import { BOOKING_HREF, NAV_LINKS } from "@/lib/site";

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const home = pathname === "/";
  const navLinks = NAV_LINKS.map(item => {
    if (home && item.href === "/trabajo") return { ...item, href: "#proyectos" };
    if (home && item.href === "/servicios") return { ...item, href: "#capacidades", label: "IA aplicada" };
    return item;
  });
  const contactLink = home
    ? { href: "#contacto" }
    : { href: BOOKING_HREF, target: "_blank", rel: "noopener noreferrer", "data-cal-click": true };
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    const toggle = toggleRef.current;
    document.body.style.overflow = "hidden";
    const menu = menuRef.current;
    const focusable = menu?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
    focusable?.[0]?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
      }
      if (event.key === "Tab" && focusable?.length) {
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onDesktop = () => { if (desktop.matches) setOpen(false); };
    document.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onDesktop);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onDesktop);
      toggle?.focus({ preventScroll: true });
    };
  }, [open]);

  return (
    <header
      data-scrolled={scrolled && !open ? "true" : "false"}
      className="nav-root fixed inset-x-0 top-0 z-40"
    >
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-6 px-5 py-4 sm:px-8 lg:px-12 lg:py-5">
        <Link
          href="/"
          aria-label="Wavys Technologies, inicio"
          className="inline-flex min-h-11 shrink-0 items-center gap-2.5"
        >
              <Image
                src="/logo.png"
                alt=""
                width={34}
                height={34}
                className="h-[34px] w-auto shrink-0"
              />
          <span className="flex flex-col"><span className="text-[1.65rem] font-semibold leading-none tracking-[-0.06em]">wavys<span className="text-[var(--accent)]">.</span></span><span className="mt-1 text-[8px] tracking-[0.16em] text-[var(--cream-soft)]">TECHNOLOGIES</span></span>
        </Link>

        <nav
          aria-label="Navegación principal"
          className="hidden items-center gap-9 lg:flex"
        >
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={pathname === item.href || pathname.startsWith(`${item.href}/`) ? "page" : undefined}
              className="inline-flex min-h-11 items-center text-[0.8rem] text-[var(--cream-soft)] transition-colors hover:text-[var(--accent)] aria-[current=page]:text-[var(--accent)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-5">
          <a
            {...contactLink}
            className={`${home ? "inline-flex" : "hidden lg:inline-flex"} min-h-11 items-center gap-6 rounded-[5px] bg-[var(--accent)] px-3 py-3 text-xs font-medium text-[#080d0b] transition-colors hover:bg-[#72ffbe] sm:px-5 sm:text-[0.8rem]`}
          >
            Hablemos <ArrowUpRight className="hidden h-4 w-4 sm:block" />
          </a>
          <button
            type="button"
            ref={toggleRef}
            className="inline-flex min-h-11 items-center justify-center gap-3 rounded-[5px] border border-[var(--line-strong)] px-4 text-xs lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            onClick={() => setOpen((value) => !value)}
          >
            Menú
            <span
              aria-hidden
              className="flex h-3.5 w-4 flex-col justify-between"
            >
              <span
                className={`h-px w-full bg-[var(--foreground)] transition ${open ? "translate-y-[6px] rotate-45" : ""}`}
              />
              <span
                className={`h-px w-full bg-[var(--foreground)] transition ${open ? "opacity-0" : ""}`}
              />
              <span
                className={`h-px w-full bg-[var(--foreground)] transition ${open ? "-translate-y-[6px] -rotate-45" : ""}`}
              />
            </span>
          </button>
        </div>
      </div>

      {open ? (
        <div
          id="mobile-nav"
          ref={menuRef}
          role="dialog"
          aria-modal="true"
          aria-label="Menú de navegación"
          className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-[var(--background)] px-5 pb-10 pt-4 sm:px-8 lg:hidden"
        >
          <div className="flex min-h-11 justify-end"><button type="button" onClick={() => setOpen(false)} className="inline-flex min-h-11 items-center gap-3 px-4 text-sm" aria-label="Cerrar menú">Cerrar <span aria-hidden className="text-2xl">×</span></button></div>
          <p className="mt-12 text-[10px] uppercase tracking-[0.18em] text-[var(--muted)]">Explora Wavys</p>
          <nav aria-label="Móvil" className="mt-6 flex flex-col gap-1">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={pathname === item.href || pathname.startsWith(`${item.href}/`) ? "page" : undefined}
                className="flex min-h-11 items-center justify-between border-b border-[var(--line)] py-5 text-[2rem] font-normal tracking-[-0.04em] aria-[current=page]:text-[var(--accent)]"
                onClick={() => setOpen(false)}
              >
                {item.label}<ArrowUpRight className="h-6 w-6" />
              </Link>
            ))}
          </nav>
          <a
            {...contactLink}
            onClick={() => setOpen(false)}
            className="btn-primary mt-10 w-full"
          >
            Hablemos de tu proyecto <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      ) : null}
    </header>
  );
}
