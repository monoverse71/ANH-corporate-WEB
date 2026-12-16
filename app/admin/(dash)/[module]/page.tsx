import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RecordList, type ListRow } from "@/components/admin/lists";
import { requireAdmin } from "@/lib/admin/auth";
import { MODULES } from "@/lib/admin/modules";
import { serverClient } from "@/lib/supabase/server";

type Props = { params: Promise<{ module: string }> };
const find = async (p: Props["params"]) => { const k = (await p).module; return Object.hasOwn(MODULES, k) ? MODULES[k]! : notFound(); };
export async function generateMetadata({ params }: Props): Promise<Metadata> { return { title: (await find(params)).title }; }

export default async function ModuleList({ params }: Props) {
  const m = await find(params);
  await requireAdmin(m.permission);
  const { data, error } = await (await serverClient()).from(m.table).select("*").order(m.orderBy, { ascending: m.orderBy === "sort_order" }).order(m.titleField);
  if (error) throw new Error(error.message);
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
  const rows: ListRow[] = data.map((r) => ({
    id: r.id, title: r[m.titleField], subtitle: m.subtitle.map((s) => r[s]).filter(Boolean).join(", "),
    image: m.imageField ? r[m.imageField] : null, published: r.is_published, featured: m.featured ? r.is_featured : null, active: m.active ? r.is_active : null,
    scheduled: Boolean(r.is_published && r.published_on > today),
  }));
  return (
    <>
      <header className="top"><div><h1>{m.title}</h1><p>{m.intro}</p></div><Link className="b primary" href={`/admin/${m.key}/new`}>Add {m.singular}</Link></header>
      {rows.length ? <RecordList moduleKey={m.key} rows={rows} sortable={m.orderBy === "sort_order"} /> : <p className="empty">Nothing here yet. Add the first {m.singular} to begin.</p>}
    </>
  );
}
