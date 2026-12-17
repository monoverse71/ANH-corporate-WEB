"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Settings } from "@/lib/content/types";
import { telHref, waHref } from "@/lib/format";
import { Lockup } from "./brand";

export function SiteHeader({ nav, company }: { nav: Settings["navigation"]; company: Settings["company"] }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [away, setAway] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // The bar steps aside while the visitor reads on, and returns at the first scroll back up.
    let last = window.scrollY;
    const on = () => {
      const y = window.scrollY;
      // On the homepage the bar stays clear for as long as the opening picture is behind it.
      setScrolled(y > (path === "/" ? window.innerHeight - 90 : 40));
      if (Math.abs(y - last) < 6) return;
      setAway(y > last && y > 400);
      last = y;
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [path]);
  useEffect(() => { setOpen(false); setAway(false); }, [path]);
  useEffect(() => { document.documentElement.toggleAttribute("data-header-away", away && !open); }, [away, open]);
  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", open);
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); toggle.current?.focus(); } };
    window.addEventListener("keydown", key);
    return () => { window.removeEventListener("keydown", key); document.documentElement.classList.remove("menu-open"); };
  }, [open]);

  const current = (href: string) => (href === "/" ? path === "/" : path.startsWith(href)) ? ("page" as const) : undefined;
  return (
    <header className="site-header" data-over={path === "/" || undefined} data-scrolled={scrolled || undefined} data-open={open || undefined} data-away={(away && !open) || undefined}>
      <div className="bar">
        <Link href="/" className="home" aria-label={`${company.name}, home`}><Lockup name={company.name} /></Link>
        <nav className="desk" aria-label="Main">
          {nav.items.map((i) => <Link key={i.href} href={i.href} aria-current={current(i.href)}>{i.label}</Link>)}
        </nav>
        <Link href="/contact" className="btn cta">{nav.cta_label}</Link>
        <button ref={toggle} className="toggle" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)}>
          <span className="sr">{open ? "Close menu" : "Open menu"}</span><i /><i />
        </button>
      </div>
      <div id="mobile-menu" className="sheet" inert={!open}>
        <nav aria-label="Mobile">
          {nav.items.map((i) => <Link key={i.href} href={i.href} aria-current={current(i.href)} onClick={() => setOpen(false)}>{i.label}</Link>)}
        </nav>
        <div className="sheet-foot">
          <a className="btn" href={telHref(company.mobile)}>Call {company.mobile}</a>
          <a className="btn ghost" href={waHref(company.whatsapp)}>Message on WhatsApp</a>
        </div>
      </div>
    </header>
  );
}
