"use client";
import { HoverLink } from "./hover-link";
import { useState, useTransition } from "react";
import { deleteInquiry, deleteMedia, deleteRecord, moveRecord, setFlag, updateInquiry, type Result } from "@/lib/admin/actions";
import { telHref } from "@/lib/format";
import { MediaButtons, Thumb } from "./media";
import { useRouter } from "next/navigation";
import type { Asset } from "@/lib/admin/upload";

export function Confirm({ label, ask, onYes }: { label: string; ask: string; onYes: () => void }) {
  const [open, setOpen] = useState(false);
  return open
    ? <span className="confirm" role="group" aria-label={ask}><span>{ask}</span><button type="button" className="b danger" autoFocus onClick={() => { setOpen(false); onYes(); }}>Delete</button><button type="button" className="b" onClick={() => setOpen(false)}>Cancel</button></span>
    : <button type="button" className="b quiet" onClick={() => setOpen(true)}>{label}</button>;
}
function useRun() {
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const run = (f: () => Promise<Result>) => start(async () => { const r = await f(); setError(r.error ?? Object.values(r.errors ?? {})[0] ?? ""); });
  return { error, pending, run };
}

export type ListRow = { id: string; title: string; subtitle: string; image: string | null; published: boolean; featured: boolean | null; active: boolean | null; scheduled: boolean };
export function RecordList({ moduleKey, rows, sortable }: { moduleKey: string; rows: ListRow[]; sortable: boolean }) {
  const [q, setQ] = useState("");
  const { error, pending, run } = useRun();
  const shown = rows.filter((r) => `${r.title} ${r.subtitle}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <>
      {rows.length > 6 && <label className="search">Search<input type="search" value={q} onChange={(e) => setQ(e.target.value)} /></label>}
      {error && <p className="err" role="alert">{error}</p>}
      <ul className="list" aria-busy={pending}>
        {shown.map((r, i) => (
          <li key={r.id}>
            <span className="list-pic">{r.image && <Thumb path={r.image} width={60} />}</span>
            <div className="list-main"><HoverLink href={`/admin/${moduleKey}/${r.id}`}>{r.title}</HoverLink><span>{r.subtitle}</span></div>
            <label className="switch"><input type="checkbox" checked={r.published} disabled={pending} onChange={(e) => run(() => setFlag(moduleKey, r.id, "is_published", e.target.checked))} /><span>{r.scheduled ? "Scheduled" : r.published ? "Published" : "Draft"}</span></label>
            {r.active !== null && <label className="switch"><input type="checkbox" checked={r.active} disabled={pending} onChange={(e) => run(() => setFlag(moduleKey, r.id, "is_active", e.target.checked))} /><span>Active</span></label>}
            {r.featured !== null && <label className="switch"><input type="checkbox" checked={r.featured} disabled={pending} onChange={(e) => run(() => setFlag(moduleKey, r.id, "is_featured", e.target.checked))} /><span>Featured</span></label>}
            {sortable && !q && <span className="row-tools">
              <button className="b" disabled={pending || i === 0} onClick={() => run(() => moveRecord(moduleKey, r.id, -1))} aria-label={`Move ${r.title} up`}>↑</button>
              <button className="b" disabled={pending || i === shown.length - 1} onClick={() => run(() => moveRecord(moduleKey, r.id, 1))} aria-label={`Move ${r.title} down`}>↓</button>
            </span>}
            <Confirm label="Delete" ask={`Delete “${r.title}” permanently?`} onYes={() => run(() => deleteRecord(moduleKey, r.id))} />
          </li>))}
      </ul>
      {q && !shown.length && <p className="empty">No match for “{q}”.</p>}
    </>
  );
}

export type Inquiry = { id: string; name: string; email: string | null; phone: string | null; subject: string; message: string; status: string; is_read: boolean; internal_note: string; when: string };
export const STATUSES = { new: "New", in_progress: "In progress", resolved: "Resolved", archived: "Archived" };
export function InquiryItem({ q, canDelete }: { q: Inquiry; canDelete: boolean }) {
  const { error, pending, run } = useRun();
  const [note, setNote] = useState(q.internal_note);
  return (
    <details className="inq" data-unread={!q.is_read || undefined} onToggle={(e) => { if (e.currentTarget.open && !q.is_read) run(() => updateInquiry(q.id, { is_read: true })); }}>
      <summary><b>{q.name}</b><span>{q.subject || "General inquiry"}</span><time>{q.when}</time><i>{STATUSES[q.status as keyof typeof STATUSES]}</i></summary>
      <div>
        <p className="msg">{q.message}</p>
        <p className="reach">{q.phone && <a href={telHref(q.phone)}>{q.phone}</a>}{q.email && <a href={`mailto:${q.email}`}>{q.email}</a>}</p>
        <div className="inq-tools">
          <label>Status<select value={q.status} disabled={pending} onChange={(e) => run(() => updateInquiry(q.id, { status: e.target.value }))}>{Object.entries(STATUSES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
          <label className="grow">Internal note<textarea rows={2} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} /></label>
          <button className="b" disabled={pending || note === q.internal_note} onClick={() => run(() => updateInquiry(q.id, { internal_note: note }))}>Save note</button>
        </div>
        <div className="inq-tools">
          {q.is_read && <button className="b quiet" disabled={pending} onClick={(e) => { e.currentTarget.closest("details")!.open = false; run(() => updateInquiry(q.id, { is_read: false })); }}>Mark as unread</button>}
          {canDelete && <Confirm label="Delete" ask="Delete this inquiry permanently?" onYes={() => run(() => deleteInquiry(q.id))} />}
          {error && <p className="err" role="alert">{error}</p>}
        </div>
      </div>
    </details>
  );
}

export function MediaGrid({ items, base, canDelete }: { items: Asset[]; base: string; canDelete: boolean }) {
  const { error, run } = useRun();
  const router = useRouter();
  const [copied, setCopied] = useState("");
  return (
    <>
      {canDelete && <MediaButtons folder="site" video multiple label="Upload to the library" onAdd={() => router.refresh()} />}
      {error && <p className="err" role="alert">{error}</p>}
      {!items.length && <p className="empty">No files yet. Images uploaded anywhere in the dashboard are collected here.</p>}
      <ul className="tiles big">{items.map((a) => (
        <li key={a.id}><Thumb path={a.path} alt={a.alt || a.path} />
          <p>{a.path.split("/")[0]}, {Math.max(1, Math.round(a.size_bytes / 1024)).toLocaleString("en")} KB</p>
          <div className="row-tools"><button className="b" onClick={async () => { await navigator.clipboard.writeText(`${base}/${a.path}`); setCopied(a.id); }}>{copied === a.id ? "Copied" : "Copy link"}</button>
            {canDelete && <Confirm label="Delete" ask="Delete this file?" onYes={() => run(() => deleteMedia(a.id))} />}</div>
        </li>))}</ul>
    </>
  );
}
