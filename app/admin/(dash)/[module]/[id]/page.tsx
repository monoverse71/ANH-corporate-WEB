import { notFound } from "next/navigation";
import { ProjectNotes, type Note } from "@/components/admin/notes";
import { RecordForm } from "@/components/admin/record-form";
import { loadWithAdmin } from "@/lib/admin/auth";
import { saveRecord } from "@/lib/admin/actions";
import { MODULES, type Values } from "@/lib/admin/modules";

export default async function Edit({ params, searchParams }: { params: Promise<{ module: string; id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const { module, id } = await params;
  const m = Object.hasOwn(MODULES, module) ? MODULES[module]! : notFound();
  const isNew = id === "new";
  const galleries = m.fields.filter((f) => f.type === "gallery");
  const [admin, [found, projectList, noteList]] = await loadWithAdmin(m.permission, (db) => Promise.all([
    isNew ? null : db.from(m.table).select(["*", ...galleries.map((g) => `${g.table}(path,alt,sort_order)`)].join(",")).eq("id", id).maybeSingle(),
    m.fields.some((f) => f.type === "project") ? db.from("projects").select("id,name").order("name") : null,
    !isNew && m.key === "projects" ? db.from("project_notes").select("id,topic,detail,is_resolved").eq("project_id", id).order("is_resolved").order("created_at") : null,
  ]));
  const row = (found?.data ?? null) as Values | null;
  if (!isNew) {
    if (!row) notFound();
    for (const g of galleries) row[g.name] = (row[g.table] as { sort_order: number }[]).sort((a, b) => a.sort_order - b.sort_order);
  }
  const initial: Values = {};
  for (const f of m.fields) {
    const empty = f.type === "bool" ? false : f.type === "drawing" ? null : ["gallery", "lines", "rows"].includes(f.type) ? []
      : f.type === "date" ? new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date()) : "";
    initial[f.name] = row?.[f.name] ?? empty;
    if (f.type === "gallery") initial[f.name] = (initial[f.name] as { path: string; alt: string }[]).map(({ path, alt }) => ({ path, alt }));
    if (f.type === "image" && f.altField) initial[f.altField] = row?.[f.altField] ?? "";
  }
  const projects = projectList?.data ?? [];
  const notes = noteList ? ((noteList.data ?? []) as Note[]) : null;
  const path = row && m.publicPath?.(row);
  return (
    <>
      <header className="top"><div><h1>{row ? String(row[m.titleField]) : `New ${m.singular}`}</h1>{(await searchParams).saved && <p className="good" role="status">Created.</p>}</div>
        {path && Boolean(row?.is_published) && <a className="b" href={path} target="_blank">View on website</a>}</header>
      {notes && <ProjectNotes projectId={id} notes={notes} />}
      <RecordForm key={id} moduleKey={m.key} fields={m.fields} initial={initial} id={isNew ? null : id} save={saveRecord} projects={projects} isSuper={admin.isSuper} backTo={`/admin/${m.key}`} />
    </>
  );
}
