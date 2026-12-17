import Link from "next/link";
import { loadWithAdmin } from "@/lib/admin/auth";
import { MODULES } from "@/lib/admin/modules";
import { can } from "@/lib/admin/permissions";

export default async function Overview({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const [a, [everyCount, projects, leadership, inquiries]] = await loadWithAdmin(undefined, (db) => Promise.all([
    Promise.all(Object.values(MODULES).map(async (m) => {
      const [all, live] = await Promise.all([
        db.from(m.table).select("id", { count: "exact", head: true }),
        db.from(m.table).select("id", { count: "exact", head: true }).eq("is_published", true),
      ]);
      return { m, all: all.count ?? 0, live: live.count ?? 0 };
    })),
    db.from("projects").select("id,name,category,status,location,project_notes(is_resolved)").eq("has_detail_page", true).order("sort_order"),
    db.from("site_settings").select("value").eq("key", "leadership").maybeSingle(),
    db.from("contact_inquiries").select("id,name,subject,is_read").order("created_at", { ascending: false }).limit(5),
  ]));
  const counts = everyCount.filter(({ m }) => can(a, m.permission));
  const todo: { text: string; href: string }[] = [];
  if (can(a, "projects")) {
    for (const p of projects.data ?? []) {
      const gaps = [!p.category && "project type", !p.status && "construction status", !p.location && "location"].filter(Boolean);
      const open = p.project_notes.filter((n) => !n.is_resolved).length;
      if (open) todo.push({ text: `${p.name}: ${open} ${open === 1 ? "fact" : "facts"} to confirm`, href: `/admin/projects/${p.id}` });
      else if (gaps.length) todo.push({ text: `${p.name}: add ${gaps.join(", ")}`, href: `/admin/projects/${p.id}` });
    }
  }
  if (can(a, "site_content")) {
    const { data } = leadership;
    if (data && !data.value.photo_path) todo.push({ text: "Add the Founder & Chairman's official photograph", href: "/admin/content" });
  }
  for (const c of counts) if (!c.live && ["employees", "updates"].includes(c.m.key)) todo.push({ text: `Publish the first ${c.m.singular}`, href: `/admin/${c.m.key}` });
  const recent = can(a, "inquiries") ? inquiries.data ?? [] : null;
  return (
    <>
      <header className="top"><h1>Overview</h1></header>
      {(await searchParams).denied && <p className="err" role="alert">Your account does not have access to that page.</p>}
      <table className="counts"><thead><tr><th>Content</th><th>Published</th><th>Drafts</th><th><span className="sr">Add</span></th></tr></thead><tbody>
        {counts.map(({ m, all, live }) => <tr key={m.key}><th scope="row"><Link href={`/admin/${m.key}`}>{m.title}</Link></th><td>{live}</td><td>{all - live}</td><td><Link prefetch={false} href={`/admin/${m.key}/new`}>Add {m.singular}</Link></td></tr>)}
      </tbody></table>
      <div className="two">
        {recent && <section><h2>Latest inquiries</h2>{recent.length ? <ul className="plain">{recent.map((q) => <li key={q.id}><Link href="/admin/inquiries">{q.is_read ? q.name : <b>{q.name}</b>}</Link><span>{q.subject || "General inquiry"}</span></li>)}</ul> : <p className="empty">No inquiries yet.</p>}</section>}
        <section><h2>Still to complete</h2>{todo.length ? <ul className="plain">{todo.map((t) => <li key={t.text}><Link href={t.href}>{t.text}</Link></li>)}</ul> : <p className="empty">Nothing outstanding.</p>}</section>
      </div>
    </>
  );
}
