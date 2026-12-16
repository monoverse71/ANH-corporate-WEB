import type { Metadata } from "next";
import Link from "next/link";
import { InquiryItem, type Inquiry } from "@/components/admin/lists";
import { requireAdmin } from "@/lib/admin/auth";
import { serverClient } from "@/lib/supabase/server";
export const metadata: Metadata = { title: "Contact inquiries" };

const FILTERS = { open: "Open", unread: "Unread", resolved: "Resolved", archived: "Archived", all: "All" };
const PAGE = 30;
export default async function Inquiries({ searchParams }: { searchParams: Promise<{ show?: string; page?: string }> }) {
  const a = await requireAdmin("inquiries");
  const sp = await searchParams;
  const show = sp.show && Object.hasOwn(FILTERS, sp.show) ? sp.show : "open";
  const page = Math.max(1, Math.trunc(Number(sp.page)) || 1);
  let q = (await serverClient()).from("contact_inquiries").select("*", { count: "exact" }).order("created_at", { ascending: false }).range((page - 1) * PAGE, page * PAGE - 1);
  if (show === "open") q = q.in("status", ["new", "in_progress"]);
  else if (show === "unread") q = q.eq("is_read", false);
  else if (show !== "all") q = q.eq("status", show);
  const { data, count, error } = await q;
  if (error) throw new Error(error.message);
  const fmt = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka" });
  return (
    <>
      <header className="top"><div><h1>Contact inquiries</h1><p>Private. Only people with this permission can read them.</p></div></header>
      <nav className="tabs" aria-label="Filter">{Object.entries(FILTERS).map(([k, l]) => <Link key={k} href={`?show=${k}`} aria-current={k === show ? "page" : undefined}>{l}</Link>)}</nav>
      {data.length ? data.map((r) => <InquiryItem key={r.id} canDelete={a.isSuper} q={{ ...r, when: fmt.format(new Date(r.created_at)) } as Inquiry} />) : <p className="empty">No inquiries here.</p>}
      {(count ?? 0) > PAGE && <nav className="tabs" aria-label="Pages">{page > 1 && <Link href={`?show=${show}&page=${page - 1}`}>Newer</Link>}{page * PAGE < (count ?? 0) && <Link href={`?show=${show}&page=${page + 1}`}>Older</Link>}</nav>}
    </>
  );
}
