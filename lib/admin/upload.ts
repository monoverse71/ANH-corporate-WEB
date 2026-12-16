import { browserClient } from "@/lib/supabase/browser";
import type { Drawing } from "@/lib/content/types";
import type { Folder } from "./modules";

export type Asset = { id: string; path: string; mime_type: string; size_bytes: number; alt: string; created_at: string };
const MAX_PDF = 50 * 1024 * 1024;
const MAX_VIDEO = 50 * 1024 * 1024, MAX_IMAGE = 25 * 1024 * 1024, LONGEST = 2400;

/** Reads the first bytes, because a file name or reported type can be wrong. */
async function sniff(file: File) {
  const b = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const s = String.fromCharCode(...b);
  if (b[0] === 0xff && b[1] === 0xd8) return "image/jpeg";
  if (s.startsWith("\x89PNG")) return "image/png";
  if (s.startsWith("RIFF") && s.slice(8, 12) === "WEBP") return "image/webp";
  if (s.slice(4, 8) === "ftyp" && !/hei|avif|mif1/.test(s.slice(8, 12))) return "video/mp4";
  if (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf) return "video/webm";
  return null;
}

/** Redraws the photo at a sensible size. This also removes location and camera data stored in it. */
async function prepareImage(file: File, type: string) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, LONGEST / Math.max(bmp.width, bmp.height));
  const c = Object.assign(document.createElement("canvas"), { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  const to = (t: string) => new Promise<Blob | null>((r) => c.toBlob(r, t, 0.86));
  let blob = await to("image/webp");
  if (blob?.type !== "image/webp") blob = await to(type === "image/png" ? "image/png" : "image/jpeg");
  if (!blob) throw new Error("This image could not be read.");
  return { blob, width: c.width, height: c.height };
}

/** Stores an original PDF untouched, and draws one light picture per page so visitors see it quickly. */
export async function uploadDrawing(file: File, progress: (text: string) => void): Promise<Drawing> {
  if (new TextDecoder("latin1").decode(await file.slice(0, 1024).arrayBuffer()).indexOf("%PDF-") < 0) throw new Error("Choose a PDF file.");
  if (file.size > MAX_PDF) throw new Error("The PDF is too large. The limit is 50 MB.");
  const { openPdf } = await import("@/lib/pdf");
  const db = browserClient(), id = crypto.randomUUID(), pages: Drawing["pages"] = [];
  const put = async (path: string, body: Blob, type: string) => {
    const { error } = await db.storage.from("site-media").upload(path, body, { contentType: type, cacheControl: "31536000" });
    if (error) throw new Error("The upload was refused. Check that you are a super admin and try again.");
  };
  const pdf = await openPdf(await file.arrayBuffer()).catch(() => { throw new Error("This PDF could not be opened. It may be damaged or locked with a password."); });
  if (pdf.numPages > 200) throw new Error("The PDF has too many pages. The limit is 200.");
  for (let n = 1; n <= pdf.numPages; n++) {
    progress(`Preparing page ${n} of ${pdf.numPages}…`);
    const p = await pdf.getPage(n), one = p.getViewport({ scale: 1 }), viewport = p.getViewport({ scale: 1500 / Math.max(one.width, one.height) });
    const c = Object.assign(document.createElement("canvas"), { width: Math.round(viewport.width), height: Math.round(viewport.height) });
    await p.render({ canvas: c, viewport }).promise;
    const to = (t: string) => new Promise<Blob | null>((r) => c.toBlob(r, t, 0.8));
    let blob = await to("image/webp");
    if (blob?.type !== "image/webp") blob = await to("image/jpeg");
    const src = `drawings/${id}-${String(n).padStart(2, "0")}.${blob!.type === "image/webp" ? "webp" : "jpg"}`;
    await put(src, blob!, blob!.type);
    pages.push({ src, w: c.width, h: c.height, title: "" });
    p.cleanup();
  }
  progress("Uploading the original PDF…");
  const path = `drawings/${id}.pdf`;
  await put(path, file, "application/pdf");
  await db.from("media_assets").insert({ path, mime_type: "application/pdf", size_bytes: file.size, alt: file.name.slice(0, 250) });
  void pdf.loadingTask.destroy();
  return { path, size: file.size, pages };
}

export async function upload(file: File, folder: Folder, allowVideo: boolean): Promise<Asset> {
  const type = await sniff(file);
  if (!type || (type.startsWith("video") && !allowVideo)) throw new Error(allowVideo ? "Use a JPG, PNG or WebP image, or an MP4 or WebM video." : "Use a JPG, PNG or WebP image.");
  const isVideo = type.startsWith("video");
  if (file.size > (isVideo ? MAX_VIDEO : MAX_IMAGE)) throw new Error(`The file is too large. The limit is ${isVideo ? 50 : 25} MB.`);
  const img = isVideo ? null : await prepareImage(file, type);
  const body: Blob = img?.blob ?? file, mime = img?.blob.type ?? type;
  const path = `${folder}/${crypto.randomUUID()}.${mime.split("/")[1]!.replace("jpeg", "jpg")}`;
  const db = browserClient();
  const up = await db.storage.from("site-media").upload(path, body, { contentType: mime, cacheControl: "31536000" });
  if (up.error) throw new Error("The upload was refused. Check your permission and try again.");
  const { data, error } = await db.from("media_assets")
    .insert({ path, mime_type: mime, size_bytes: body.size, width: img?.width ?? null, height: img?.height ?? null, alt: "" })
    .select("id,path,mime_type,size_bytes,alt,created_at").single();
  if (error) throw new Error("The file was uploaded but could not be added to the library.");
  return data as Asset;
}
