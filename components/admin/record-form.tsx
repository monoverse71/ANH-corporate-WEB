"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Fragment, useEffect, useState, useTransition } from "react";
import type { Result } from "@/lib/admin/actions";
import type { Field, Values } from "@/lib/admin/modules";
import type { Drawing } from "@/lib/content/types";
import { DrawingField } from "./drawing-field";
import { MediaButtons, Thumb } from "./media";

type Row = Record<string, string>;
const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

export function RecordForm({ fields, initial, id, save, moduleKey, projects = [], backTo, isSuper = false }: {
  fields: Field[]; initial: Values; id: string | null; moduleKey: string;
  save: (key: string, id: string | null, v: Values) => Promise<Result>;
  projects?: { id: string; name: string }[]; backTo?: string; isSuper?: boolean;
}) {
  const router = useRouter();
  const [v, setV] = useState<Values>(initial);
  const [dirty, setDirty] = useState(false);
  const [slugTouched, setSlugTouched] = useState(Boolean(id));
  const [result, setResult] = useState<Result>({});
  const [pending, start] = useTransition();

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const set = (name: string, value: unknown) => {
    setDirty(true); setResult({});
    setV((old) => {
      const next = { ...old, [name]: value };
      const slug = fields.find((f) => f.type === "slug" && f.from === name);
      if (slug && !slugTouched) next[slug.name] = slugify(String(value));
      return next;
    });
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    start(async () => {
      const r = await save(moduleKey, id, v);
      setResult(r);
      if (!r.ok) { document.querySelector(".form-foot")?.scrollIntoView({ block: "nearest" }); return; }
      setDirty(false);
      if (!id && r.id) router.replace(`${backTo}/${r.id}?saved=1`);
      else router.refresh();
    });
  };

  const control = (f: Field) => {
    const fid = `${moduleKey}-${f.name}`;
    const a11y = { id: fid, "aria-invalid": result.errors?.[f.name] ? true : undefined, "aria-describedby": f.help || result.errors?.[f.name] ? `${fid}-h` : undefined };
    const text = String(v[f.name] ?? "");
    switch (f.type) {
      case "text": return <input {...a11y} value={text} maxLength={f.max} onChange={(e) => set(f.name, e.target.value)} />;
      case "textarea": return <textarea {...a11y} value={text} maxLength={f.max} rows={f.max > 2000 ? 10 : f.max > 350 ? 4 : 2} onChange={(e) => set(f.name, e.target.value)} />;
      case "slug": return <input {...a11y} value={text} maxLength={f.max} spellCheck={false} onChange={(e) => { setSlugTouched(true); set(f.name, e.target.value); }} />;
      case "url": return <input {...a11y} type="url" value={text} placeholder="https://" onChange={(e) => set(f.name, e.target.value)} />;
      case "date": return <input {...a11y} type="date" value={text} onChange={(e) => set(f.name, e.target.value)} />;
      case "suggest": return <><input {...a11y} value={text} maxLength={f.max} list={`${fid}-l`} onChange={(e) => set(f.name, e.target.value)} /><datalist id={`${fid}-l`}>{f.options.map((o) => <option key={o} value={o} />)}</datalist></>;
      case "select": return <select {...a11y} value={text} onChange={(e) => set(f.name, e.target.value)}><option value="" disabled>Choose…</option>{f.options.map((o) => <option key={o} value={o}>{o[0]!.toUpperCase() + o.slice(1)}</option>)}</select>;
      case "project": return <select {...a11y} value={text} onChange={(e) => set(f.name, e.target.value)}><option value="">None</option>{projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>;
      case "lines": return <textarea {...a11y} rows={5} value={((v[f.name] as string[]) ?? []).join("\n")} onChange={(e) => set(f.name, e.target.value.split("\n"))} />;
      case "image": return (
        <div className="image-field">
          {text ? <Thumb path={text} /> : <span className="no-image">No image</span>}
          <div>
            <MediaButtons folder={f.folder} label={f.label} onAdd={([p]) => set(f.name, p)} />
            {text && !f.required && <button type="button" className="b quiet" onClick={() => set(f.name, "")}>Remove</button>}
            {f.altField && <label className="sub">Image description, for screen readers and search<input value={String(v[f.altField] ?? "")} maxLength={250} onChange={(e) => set(f.altField!, e.target.value)} /></label>}
          </div>
        </div>);
      case "gallery": {
        const items = (v[f.name] as Row[]) ?? [];
        const move = (i: number, d: number) => { const n = [...items]; n.splice(i + d, 0, n.splice(i, 1)[0]!); set(f.name, n); };
        return (
          <div>
            {items.length > 0 && <ul className="gallery-edit">{items.map((g, i) => (
              <li key={`${g.path}-${i}`}>
                <Thumb path={g.path!} />
                <label className="sub">Description<input value={g.alt} maxLength={250} onChange={(e) => set(f.name, items.map((x, j) => (j === i ? { ...x, alt: e.target.value } : x)))} /></label>
                <div className="row-tools">
                  <button type="button" className="b" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move item ${i + 1} earlier`}>↑</button>
                  <button type="button" className="b" disabled={i === items.length - 1} onClick={() => move(i, 1)} aria-label={`Move item ${i + 1} later`}>↓</button>
                  <button type="button" className="b quiet" onClick={() => set(f.name, items.filter((_, j) => j !== i))}>Remove</button>
                </div>
              </li>))}</ul>}
            <MediaButtons folder={f.folder} video={f.video} multiple label={f.label} onAdd={(ps) => set(f.name, [...items, ...ps.map((path) => ({ path, alt: "" }))])} />
          </div>);
      }
      case "drawing": return <DrawingField value={(v[f.name] as Drawing) || null} editable={isSuper} onChange={(d) => set(f.name, d)} />;
      case "rows": {
        const rows = (v[f.name] as Row[]) ?? [];
        return (
          <div className="rows">
            {rows.map((r, i) => (
              <div className="rows-row" key={i} data-long={f.columns.some((c) => c.long) || undefined} data-cols={f.columns.length}>
                {f.columns.map((c) => {
                  const p = { value: r[c.name] ?? "", "aria-label": `${c.label} ${i + 1}`, placeholder: c.label, onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(f.name, rows.map((x, j) => (j === i ? { ...x, [c.name]: e.target.value } : x))) };
                  return c.long ? <textarea key={c.name} rows={2} maxLength={800} {...p} /> : <input key={c.name} maxLength={200} {...p} />;
                })}
                <button type="button" className="b quiet" onClick={() => set(f.name, rows.filter((_, j) => j !== i))} aria-label={`Remove row ${i + 1}`}>Remove</button>
              </div>))}
            {rows.length < f.max && <button type="button" className="b" onClick={() => set(f.name, [...rows, Object.fromEntries(f.columns.map((c) => [c.name, ""]))])}>Add row</button>}
          </div>);
      }
      case "bool": return null;
    }
  };

  return (
    <form className="record" onSubmit={submit}>
      {fields.filter((f) => f.type !== "bool").map((f) => {
        const fid = `${moduleKey}-${f.name}`, err = result.errors?.[f.name], group = ["image", "gallery", "rows", "drawing"].includes(f.type);
        return (<Fragment key={f.name}>
          {f.section && <h2 className="form-section">{f.section}</h2>}
          <div className="field" role={group ? "group" : undefined} aria-labelledby={group ? `${fid}-t` : undefined}>
            {group ? <p className="lab" id={`${fid}-t`}>{f.label}</p> : <label className="lab" htmlFor={fid}>{f.label}</label>}
            {control(f)}
            {(f.help || err) && <p id={`${fid}-h`} className={err ? "err" : "help"}>{err ?? f.help}</p>}
          </div></Fragment>);
      })}
      {fields.some((f) => f.type === "bool") && <div className="field checks">{fields.filter((f) => f.type === "bool").map((f) => (
        <label key={f.name}><input type="checkbox" checked={Boolean(v[f.name])} onChange={(e) => set(f.name, e.target.checked)} /><span>{f.label}{result.errors?.[f.name] && <em className="err">{result.errors[f.name]}</em>}</span></label>))}</div>}
      <div className="form-foot">
        <button className="b primary" disabled={pending}>{pending ? "Saving…" : "Save"}</button>
        {backTo && <Link className="b quiet" href={backTo}>Back to list</Link>}
        <p role="status" className={result.error ? "err" : ""}>{result.error ?? (result.ok ? "Saved. The website is up to date." : dirty ? "Not saved yet" : "")}</p>
      </div>
    </form>
  );
}
