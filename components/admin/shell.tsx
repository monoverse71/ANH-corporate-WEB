"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { signOut } from "@/lib/admin/actions";
import { Mark } from "@/components/brand";

export type NavItem = { href: string; label: string; badge?: number };
export function Shell({ items, name, role, children }: { items: NavItem[][]; name: string; role: string; children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  return (
    <div className="shell" data-open={open || undefined}>
      <aside>
        <div className="side-top">
          <Link href="/admin" className="side-brand"><Mark /><b>ANH Dashboard</b></Link>
          <button className="menu" aria-expanded={open} aria-controls="side-nav" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
        </div>
        <div id="side-nav" className="side-body">
          <nav aria-label="Dashboard">
            {items.filter((g) => g.length).map((g, i) => <ul key={i}>{g.map((n) => {
              const on = n.href === "/admin" ? path === n.href : path.startsWith(n.href);
              return <li key={n.href}><Link href={n.href} aria-current={on ? "page" : undefined}>{n.label}{n.badge ? <span className="badge" aria-label={`${n.badge} unread`}>{n.badge}</span> : null}</Link></li>;
            })}</ul>)}
          </nav>
          <div className="side-me">
            <p><b>{name}</b>{role}</p>
            <Link href="/admin/account">Password</Link>
            <a href="/">View website</a>
            <form action={signOut}><button>Sign out</button></form>
          </div>
        </div>
      </aside>
      <main>{children}</main>
    </div>
  );
}
