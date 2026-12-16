import { supabaseUrl } from "./env";
import type { Translations } from "./content/types";

/** Files shipped with the site start with "/". Everything else lives in the site-media bucket. */
export function mediaUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (path.startsWith("/")) return path;
  return `${supabaseUrl}/storage/v1/object/public/site-media/${path.split("/").map(encodeURIComponent).join("/")}`;
}
export const isVideoPath = (path: string) => /\.(mp4|webm)$/i.test(path);
export const telHref = (n: string) => `tel:${n.replace(/[^\d+]/g, "")}`;
export const waHref = (n: string, text?: string) =>
  `https://wa.me/${n.replace(/\D/g, "")}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
export const formatDate = (d: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${d}T00:00:00Z`));
export const paragraphs = (t: string) => t.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
export const excerpt = (t: string, n = 170) => {
  const s = t.replace(/\s+/g, " ").trim();
  return s.length <= n ? s : `${s.slice(0, s.lastIndexOf(" ", n))}…`;
};
export const initials = (name: string) => name.split(/\s+/).slice(0, 2).map((w) => w[0] ?? "").join("").toUpperCase();

export function youtubeId(url: string): string | null {
  const m = url.match(/^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  return m?.[1] ?? null;
}

export type Locale = "en" | "bn";
/** Returns the Bangla text when asked for and present, otherwise the English original. */
export function localized<T extends { translations: Translations }, K extends keyof T & string>(row: T, field: K, locale: Locale = "en"): string {
  const t = locale === "en" ? undefined : row.translations?.[locale]?.[field];
  return t || String(row[field] ?? "");
}
