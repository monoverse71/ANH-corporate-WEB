"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { browserClient } from "@/lib/supabase/browser";
import { upload, type Asset } from "@/lib/admin/upload";
import type { Folder } from "@/lib/admin/modules";
import { isVideoPath, mediaUrl } from "@/lib/format";

/** A small preview. `width` is the size it is shown at, so a list never downloads full-size photographs. */
export function Thumb({ path, alt = "", width = 240 }: { path: string; alt?: string; width?: number }) {
  if (path.endsWith(".pdf")) return <a className="pdf-tile" href={mediaUrl(path)!} target="_blank" rel="noopener">PDF<span>{alt}</span></a>;
  return isVideoPath(path) ? <video src={`${mediaUrl(path)}#t=0.1`} muted preload="metadata" aria-label={alt || "Video"} /> : <Image src={mediaUrl(path)!} alt={alt} width={width} height={width} />;
}

function Library({ video, onPick, onClose }: { video: boolean; onPick: (p: string) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [items, setItems] = useState<Asset[] | null>(null);
  useEffect(() => {
    ref.current?.showModal();
    let q = browserClient().from("media_assets").select("id,path,mime_type,size_bytes,alt,created_at").order("created_at", { ascending: false }).limit(120);
    if (!video) q = q.like("mime_type", "image/%");
    q.then(({ data }) => setItems((data as Asset[]) ?? []));
  }, [video]);
  return (
    <dialog ref={ref} className="library" onClose={onClose} aria-label="Media library">
      <header><h2>Media library</h2><button type="button" className="b" onClick={() => ref.current?.close()}>Close</button></header>
      {!items ? <p>Loading…</p> : !items.length ? <p>Nothing here yet. Upload a file first.</p>
        : <ul className="tiles">{items.map((a) => <li key={a.id}><button type="button" onClick={() => { onPick(a.path); ref.current?.close(); }}><Thumb path={a.path} alt={a.alt || a.path} width={180} /></button></li>)}</ul>}
    </dialog>
  );
}

/** Upload and "choose from library" controls, shared by single images and galleries. */
export function MediaButtons({ folder, video = false, multiple = false, label, onAdd }: { folder: Folder; video?: boolean; multiple?: boolean; label: string; onAdd: (paths: string[]) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [library, setLibrary] = useState(false);
  async function send(files: File[]) {
    setError("");
    const done: string[] = [];
    for (const [i, f] of files.entries()) {
      setBusy(files.length > 1 ? `Uploading ${i + 1} of ${files.length}…` : "Uploading…");
      try { done.push((await upload(f, folder, video)).path); }
      catch (e) { setError(`${f.name}: ${e instanceof Error ? e.message : "could not be uploaded."}`); }
    }
    setBusy("");
    if (done.length) onAdd(done);
    if (input.current) input.current.value = "";
  }
  return (
    <div className="media-buttons">
      <input ref={input} type="file" hidden multiple={multiple} aria-label={label}
        accept={`image/jpeg,image/png,image/webp${video ? ",video/mp4,video/webm" : ""}`} onChange={(e) => send([...(e.target.files ?? [])])} />
      <button type="button" className="b" disabled={!!busy} onClick={() => input.current?.click()}>{busy || (multiple ? "Upload files" : "Upload")}</button>
      <button type="button" className="b" onClick={() => setLibrary(true)}>Choose from library</button>
      {error && <p className="err" role="alert">{error}</p>}
      {library && <Library video={video} onPick={(p) => onAdd([p])} onClose={() => setLibrary(false)} />}
    </div>
  );
}
