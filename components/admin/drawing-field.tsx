"use client";
import { useRef, useState } from "react";
import { uploadDrawing } from "@/lib/admin/upload";
import type { Drawing } from "@/lib/content/types";
import { mediaUrl } from "@/lib/format";

/** Add, replace or remove a project's original PDF, and name its pages. */
export function DrawingField({ value, editable, onChange }: { value: Drawing | null; editable: boolean; onChange: (d: Drawing | null) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  async function send(file?: File) {
    if (!file) return;
    setError("");
    try { onChange(await uploadDrawing(file, setBusy)); }
    catch (e) { setError(e instanceof Error ? e.message : "The PDF could not be uploaded."); }
    setBusy("");
    if (input.current) input.current.value = "";
  }
  return (
    <div className="drawing-field">
      <div className="drawing-now">
        {value ? <p><b>{value.pages.length} {value.pages.length === 1 ? "page" : "pages"}, {(value.size / 1_000_000).toFixed(1)} MB</b><a href={mediaUrl(value.path)!} target="_blank" rel="noopener">Open the original PDF</a></p> : <p><b>No drawing yet</b><span>The section is hidden on the website.</span></p>}
        {editable && <div className="media-buttons">
          <input ref={input} type="file" hidden accept="application/pdf" aria-label="Architectural PDF" onChange={(e) => send(e.target.files?.[0])} />
          <button type="button" className="b" disabled={!!busy} onClick={() => input.current?.click()}>{busy || (value ? "Replace PDF" : "Upload PDF")}</button>
          {value && <button type="button" className="b quiet" disabled={!!busy} onClick={() => onChange(null)}>Remove</button>}
        </div>}
      </div>
      {!editable && <p className="help">Only a super admin can change architectural drawings.</p>}
      {editable && <p className="help">PDF up to 50 MB. The file is stored unchanged. Press Save afterwards to show it on the website.</p>}
      {error && <p className="err" role="alert">{error}</p>}
      {value && <details><summary>Page names</summary>
        <ul className="drawing-pages">{value.pages.map((p, i) => (
          <li key={p.src}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={mediaUrl(p.src)!} alt="" loading="lazy" />
            <input aria-label={`Name of page ${i + 1}`} placeholder={`Page ${i + 1}`} value={p.title} maxLength={120} disabled={!editable}
              onChange={(e) => onChange({ ...value, pages: value.pages.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)) })} />
          </li>))}</ul></details>}
    </div>
  );
}
