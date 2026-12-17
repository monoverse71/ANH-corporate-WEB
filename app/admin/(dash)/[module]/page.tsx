import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RecordList, type ListRow } from "@/components/admin/lists";
import { loadWithAdmin } from "@/lib/admin/auth";
import { MODULES, type Values } from "@/lib/admin/modules";

type Props = { params: Promise<{ module: string }> };
const find = async (p: Props["params"]) => { const k = (await p).module; return Object.hasOwn(MODULES, k) ? MODULES[k]! : notFound(); };
export async function generateMetadata({ params }: Props): Promise<Metadata> { return { title: (await find(params)).title }; }

export default async function ModuleList({ params }: Props) {
  const m = await find(params);
  // Only what the list shows. Long texts, specifications and drawings load when an entry is opened.
  const columns = [...new Set(["id", "is_published", m.orderBy, m.titleField, ...m.subtitle, ...(m.imageField ? [m.imageField] : []), ...(m.featured ? ["is_featured"] : []), ...(m.active ? ["is_active"] : [])])].join(",");
  const [, { data, error }] = await loadWithAdmin(m.permission, (db) => db.from(m.table).select(columns).returns<Values[]>().order(m.orderBy, { ascending: m.orderBy === "sort_order" }).order(m.titleField));
  if (error) throw new Error(error.message);
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
  const rows: ListRow[] = data.map((r) => ({
    id: String(r.id), title: String(r[m.titleField]), subtitle: m.subtitle.map((s) => r[s]).filter(Boolean).join(", "),
    image: m.imageField ? (r[m.imageField] as string | null) : null, published: Boolean(r.is_published), featured: m.featured ? Boolean(r.is_featured) : null, active: m.active ? Boolean(r.is_active) : null,
    scheduled: Boolean(r.is_published && String(r.published_on ?? "") > today),
  }));
  return (
    <>
      <header className="top"><div><h1>{m.title}</h1><p>{m.intro}</p></div><Link className="b primary" href={`/admin/${m.key}/new`}>Add {m.singular}</Link></header>
      {rows.length ? <RecordList moduleKey={m.key} rows={rows} sortable={m.orderBy === "sort_order"} /> : <p className="empty">Nothing here yet. Add the first {m.singular} to begin.</p>}
    </>
  );
}
