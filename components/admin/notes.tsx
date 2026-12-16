"use client";
import { useState, useTransition } from "react";
import { addNote, resolveNote, type Result } from "@/lib/admin/actions";

export type Note = { id: string; topic: string; detail: string; is_resolved: boolean };
export function ProjectNotes({ projectId, notes }: { projectId: string; notes: Note[] }) {
  const [draft, setDraft] = useState({ topic: "", detail: "" });
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const run = (f: () => Promise<Result>, done?: () => void) => start(async () => { const r = await f(); setError(r.error ?? ""); if (r.ok) done?.(); });
  const open = notes.filter((n) => !n.is_resolved).length;
  return (
    <details className="notes" open={open > 0 || undefined}>
      <summary>{open ? `${open} ${open === 1 ? "fact" : "facts"} to confirm` : "Facts to confirm: none open"}</summary>
      <div>
        <p className="help">Only dashboard users can see this. Once a fact is confirmed, update the form below and tick it off here.</p>
        <ul>{notes.map((n) => (
          <li key={n.id} data-done={n.is_resolved || undefined}><label><input type="checkbox" checked={n.is_resolved} disabled={pending} onChange={(e) => run(() => resolveNote(n.id, e.target.checked))} /><span><b>{n.topic}</b>{n.detail}</span></label></li>))}</ul>
        <form onSubmit={(e) => { e.preventDefault(); run(() => addNote(projectId, draft), () => setDraft({ topic: "", detail: "" })); }}>
          <label>Add something to confirm<input value={draft.topic} maxLength={120} onChange={(e) => setDraft({ ...draft, topic: e.target.value })} /></label>
          <label>Details<textarea rows={2} value={draft.detail} maxLength={1500} onChange={(e) => setDraft({ ...draft, detail: e.target.value })} /></label>
          <button className="b" disabled={pending || !draft.topic.trim()}>Add</button>
          {error && <p className="err" role="alert">{error}</p>}
        </form>
      </div>
    </details>
  );
}
