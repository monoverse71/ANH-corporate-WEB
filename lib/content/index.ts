import "server-only";
import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from "@/lib/env";
import * as seed from "@/content/seed";
import type { Employee, Project, Recognition, Settings, Testimonial, Update } from "./types";

/**
 * All public reads go through here, with the anonymous key and no cookies, so a page can only
 * ever contain what Row Level Security lets any visitor see. Results are cached and dropped
 * as soon as something is saved in the dashboard (see lib/admin/actions.ts).
 */
export const CONTENT_TAG = "content";

const db = () =>
  createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => fetch(input, { ...init, next: { tags: [CONTENT_TAG], revalidate: 300 } }) },
  });

function unwrap<T>({ data, error }: { data: unknown; error: { message: string } | null }): T {
  // Throwing keeps the last good copy of a page online instead of replacing it with an empty one.
  if (error) throw new Error(`Content could not be loaded: ${error.message}`);
  return data as T;
}

const projectColumns =
  "id,slug,name,category,status,location,summary,overview,cover_path,cover_alt,specifications,features,land_area,total_area,total_floors,commercial_floors,residential_floors,units_per_floor,total_units,unit_size,floor_usage,progress_note,expected_completion,drawing,map_url,has_detail_page,is_featured,is_active,sort_order,translations,project_gallery(path,alt,sort_order)";

type Ordered = { path: string; alt: string; sort_order: number };
const inOrder = (m: Ordered[]) => [...m].sort((a, b) => a.sort_order - b.sort_order).map(({ path, alt }) => ({ path, alt }));

export const getProjects = cache(async (): Promise<Project[]> => {
  if (!isSupabaseConfigured) return seed.projects;
  const rows = unwrap<(Omit<Project, "gallery"> & { project_gallery: Ordered[] })[]>(
    await db().from("projects").select(projectColumns).eq("is_published", true).order("sort_order").order("name"));
  return rows.map(({ project_gallery, ...p }) => ({ ...p, gallery: inOrder(project_gallery) }));
});
export const getProject = async (slug: string) =>
  (await getProjects()).find((p) => p.slug === slug && p.has_detail_page) ?? null;

export const getEmployees = cache(async (): Promise<Employee[]> => {
  if (!isSupabaseConfigured) return [];
  return unwrap(await db().from("employees").select("id,full_name,designation,department,bio,photo_path,sort_order,translations")
    .eq("is_published", true).order("sort_order").order("full_name"));
});

export const getTestimonials = cache(async (): Promise<Testimonial[]> => {
  if (!isSupabaseConfigured) return [];
  return unwrap(await db().from("testimonials")
    .select("id,client_name,designation,organization,category,quote,portrait_path,video_url,is_featured,translations")
    .eq("is_published", true).order("is_featured", { ascending: false }).order("sort_order"));
});

export const getRecognition = cache(async (): Promise<Recognition[]> => {
  if (!isSupabaseConfigured) return [];
  return unwrap(await db().from("recognition_items").select("id,kind,title,logo_path,link_url").eq("is_published", true).order("sort_order"));
});

export const getUpdates = cache(async (): Promise<Update[]> => {
  if (!isSupabaseConfigured) return [];
  const rows = unwrap<(Omit<Update, "media"> & { update_media: Ordered[] })[]>(await db().from("corporate_updates")
    .select("id,slug,title,category,body,cover_path,cover_alt,video_url,project_id,published_on,translations,update_media(path,alt,sort_order)")
    .eq("is_published", true).order("published_on", { ascending: false }).order("created_at", { ascending: false }).limit(200));
  return rows.map(({ update_media, ...u }) => ({ ...u, media: inOrder(update_media) }));
});
export const getUpdate = async (slug: string) => (await getUpdates()).find((u) => u.slug === slug) ?? null;

export const getSettings = cache(async (): Promise<Settings> => {
  if (!isSupabaseConfigured) return seed.settings;
  const rows = unwrap<{ key: string; value: object }[]>(await db().from("site_settings").select("key,value").eq("is_public", true));
  const merged: Record<string, object> = { ...seed.settings };
  for (const { key, value } of rows) if (key in merged) merged[key] = { ...merged[key], ...value };
  return merged as unknown as Settings;
});
