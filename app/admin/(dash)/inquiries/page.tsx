import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { InquiryItem, type Inquiry } from "@/components/admin/lists";
import { SkeletonRows } from "@/components/admin/skeleton";
import { loadWithAdmin } from "@/lib/admin/auth";
export const metadata: Metadata = { title: "Contact inquiries" };

const FILTERS = { open: "Open", unread: "Unread", resolved: "Resolved", archived: "Archived", all: "All" };
const PAGE = 30;
export default async function Inquiries({ searchParams }: { searchParams: Promise<{ show?: string; page?: string }> }) {
  const sp = await searchParams;
  const show = sp.show && Object.hasOwn(FILTERS, sp.show) ? sp.show : "open";
  const page = Math.max(1, Math.trunc(Number(sp.page)) || 1);
  return (
    <>
      <header className="top"><div><h1>Contact inquiries</h1><p>Private. Only people with this permission can read them.</p></div></header>
      <nav className="tabs" aria-label="Filter">{Object.entries(FILTERS).map(([k, l]) => <Link prefetch={false} key={k} href={`?show=${k}`} aria-current={k === show ? "page" : undefined}>{l}</Link>)}</nav>
      <Suspense key={`${show}/${page}`} fallback={<SkeletonRows />}><List show={show} page={page} /></Suspense>
    </>
  );
}

async function List({ show, page }: { show: string; page: number }) {
  const [a, { data, count, error }] = await loadWithAdmin("inquiries", (db) => {
    const q = db.from("contact_inquiries").select("id,name,email,phone,subject,message,status,is_read,internal_note,created_at", { count: "exact" }).order("created_at", { ascending: false }).range((page - 1) * PAGE, page * PAGE - 1);
    return show === "open" ? q.in("status", ["new", "in_progress"]) : show === "unread" ? q.eq("is_read", false) : show === "all" ? q : q.eq("status", show);
  });
  if (error) throw new Error(error.message);
  const fmt = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka" });
  return (
    <>
      {data.length ? data.map(({ created_at, ...r }) => <InquiryItem key={r.id} canDelete={a.isSuper} q={{ ...r, when: fmt.format(new Date(created_at)) } as Inquiry} />) : <p className="empty">No inquiries here.</p>}
      {(count ?? 0) > PAGE && <nav className="tabs" aria-label="Pages">{page > 1 && <Link prefetch={false} href={`?show=${show}&page=${page - 1}`}>Newer</Link>}{page * PAGE < (count ?? 0) && <Link prefetch={false} href={`?show=${show}&page=${page + 1}`}>Older</Link>}</nav>}
    </>
  );
}
