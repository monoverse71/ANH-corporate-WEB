"use server";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { CONTENT_TAG } from "@/lib/content";
import { isSupabaseConfigured, siteUrl } from "@/lib/env";
import { inviteClient, serverClient } from "@/lib/supabase/server";
import { getAdmin } from "./auth";
import { CONTENT_GROUPS, MODULES, SETTINGS_GROUPS, type Values } from "./modules";
import { can, PERMISSIONS, type Permission } from "./permissions";
import { validate } from "./validate";

export type Result = { ok?: boolean; id?: string; error?: string; errors?: Record<string, string> };
const DENIED: Result = { error: "You do not have permission to do this." };
const uuid = (v: unknown) => z.uuid().safeParse(v).success;

async function allowed(need: Permission | "super") {
  const a = await getAdmin();
  return a && (need === "super" ? a.isSuper : can(a, need)) ? a : null;
}
/** Drops every cached public page, so a save is visible on the website at once. */
function refreshSite() { updateTag(CONTENT_TAG); revalidatePath("/", "layout"); }

function explain(e: { code?: string; message: string }): Result {
  if (e.code === "23505") return { errors: { slug: "Another entry already uses this web address." } };
  if (e.message.includes("needs_permission")) return { errors: { permission_confirmed: "Record the permission before publishing." } };
  if (e.code === "42501") return DENIED;
  if (e.message.includes("At least one super admin")) return { error: "At least one super admin is required." };
  console.error("dashboard save failed", e.code, e.message);
  return { error: "This could not be saved. Please try again." };
}

// ---------- content ----------
export async function saveRecord(key: string, id: string | null, input: Values): Promise<Result> {
  const m = Object.hasOwn(MODULES, key) ? MODULES[key] : null;
  const admin = m && (await allowed(m.permission));
  if (!m || !admin || (id && !uuid(id))) return DENIED;
  const { data, errors } = validate(m.fields, input);
  if (!data) return { errors, error: "Please check the highlighted fields." };

  if (id && !admin.isSuper) for (const f of m.fields) if (f.type === "drawing") delete data[f.name]; // left exactly as it is
  const children = m.fields.filter((f) => f.type === "gallery");
  const row = { ...data };
  for (const c of children) delete row[c.name];
  for (const f of m.fields) if (f.type === "image") row[f.name] ||= null;

  const db = await serverClient();
  if (!id && m.orderBy === "sort_order") {
    const last = await db.from(m.table).select("sort_order").order("sort_order", { ascending: false }).limit(1).maybeSingle();
    row.sort_order = (last.data?.sort_order ?? 0) + 10;
  }
  const saved = id
    ? await db.from(m.table).update(row).eq("id", id).select("id").maybeSingle()
    : await db.from(m.table).insert(row).select("id").maybeSingle();
  if (saved.error) return explain(saved.error);
  if (!saved.data) return { error: "This entry no longer exists." };
  const rowId = saved.data.id as string;

  for (const c of children) {
    const items = data[c.name] as { path: string; alt: string }[];
    const old = await db.from(c.table).select("id").eq(c.foreignKey, rowId);
    if (old.error) return explain(old.error);
    // New rows go in before old ones come out, so a failure never empties a gallery.
    if (items.length) {
      const { error } = await db.from(c.table).insert(items.map((g, i) => ({ path: g.path, alt: g.alt, sort_order: i, [c.foreignKey]: rowId })));
      if (error) return explain(error);
    }
    if (old.data.length) {
      const { error } = await db.from(c.table).delete().in("id", old.data.map((o) => o.id));
      if (error) return explain(error);
    }
  }
  refreshSite();
  return { ok: true, id: rowId };
}

export async function setFlag(key: string, id: string, flag: "is_published" | "is_featured" | "is_active", value: boolean): Promise<Result> {
  const m = Object.hasOwn(MODULES, key) ? MODULES[key] : null;
  if (!m || !uuid(id) || !(await allowed(m.permission)) || !["is_published", "is_featured", "is_active"].includes(flag) || (flag === "is_featured" && !m.featured) || (flag === "is_active" && !m.active)) return DENIED;
  const { error } = await (await serverClient()).from(m.table).update({ [flag]: Boolean(value) }).eq("id", id);
  if (error) return error.message.includes("needs_permission") ? { error: "Open the entry and record the permission before publishing." } : explain(error);
  refreshSite();
  return { ok: true };
}

export async function moveRecord(key: string, id: string, by: -1 | 1): Promise<Result> {
  const m = Object.hasOwn(MODULES, key) ? MODULES[key] : null;
  if (!m || m.orderBy !== "sort_order" || !uuid(id) || !(await allowed(m.permission))) return DENIED;
  const db = await serverClient();
  const { data, error } = await db.from(m.table).select("id,sort_order").order("sort_order").order(m.titleField);
  if (error) return explain(error);
  const from = data.findIndex((r) => r.id === id), to = from + Math.sign(by);
  if (from < 0 || to < 0 || to >= data.length) return { ok: true };
  data.splice(to, 0, data.splice(from, 1)[0]!);
  const saved = await Promise.all(data.flatMap((r, i) => (r.sort_order === (i + 1) * 10 ? [] : [db.from(m.table).update({ sort_order: (i + 1) * 10 }).eq("id", r.id)])));
  const failed = saved.find((u) => u.error);
  if (failed?.error) return explain(failed.error);
  refreshSite();
  return { ok: true };
}

// ---------- facts to confirm (staff only, never public) ----------
export async function addNote(projectId: string, input: { topic: string; detail: string }): Promise<Result> {
  if (!uuid(projectId) || !(await allowed("projects"))) return DENIED;
  const parsed = z.object({ topic: z.string().trim().min(1, "Write what needs confirming.").max(120), detail: z.string().trim().max(1500) }).safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]!.message };
  const { error } = await (await serverClient()).from("project_notes").insert({ ...parsed.data, project_id: projectId });
  if (error) return explain(error);
  revalidatePath("/admin", "layout");
  return { ok: true };
}
export async function resolveNote(id: string, done: boolean): Promise<Result> {
  if (!uuid(id) || !(await allowed("projects"))) return DENIED;
  const { error } = await (await serverClient()).from("project_notes").update({ is_resolved: Boolean(done) }).eq("id", id);
  if (error) return explain(error);
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function deleteRecord(key: string, id: string): Promise<Result> {
  const m = Object.hasOwn(MODULES, key) ? MODULES[key] : null;
  if (!m || !uuid(id) || !(await allowed(m.permission))) return DENIED;
  const { error } = await (await serverClient()).from(m.table).delete().eq("id", id);
  if (error) return explain(error);
  refreshSite();
  return { ok: true };
}

export async function saveSetting(key: string, _id: string | null, input: Values): Promise<Result> {
  const content = CONTENT_GROUPS.find((g) => g.key === key), group = content ?? SETTINGS_GROUPS.find((g) => g.key === key);
  if (!group || !(await allowed(content ? "site_content" : "settings"))) return DENIED;
  const { data, errors } = validate(group.fields, input);
  if (!data) return { errors, error: "Please check the highlighted fields." };
  const { data: row, error } = await (await serverClient()).from("site_settings").update({ value: data }).eq("key", key).select("key").maybeSingle();
  if (error) return explain(error);
  if (!row) return { error: "This section is missing from the database. Run the missing files in supabase/migrations first." };
  refreshSite();
  return { ok: true };
}

// ---------- inquiries ----------
export async function updateInquiry(id: string, patch: { is_read?: boolean; status?: string; internal_note?: string }): Promise<Result> {
  if (!uuid(id) || !(await allowed("inquiries"))) return DENIED;
  const parsed = z.object({
    is_read: z.boolean().optional(), status: z.enum(["new", "in_progress", "resolved", "archived"]).optional(), internal_note: z.string().trim().max(2000).optional(),
  }).safeParse(patch);
  if (!parsed.success) return { error: "That value is not allowed." };
  const { error } = await (await serverClient()).from("contact_inquiries").update(parsed.data).eq("id", id);
  if (error) return explain(error);
  revalidatePath("/admin", "layout");
  return { ok: true };
}
export async function deleteInquiry(id: string): Promise<Result> {
  if (!uuid(id) || !(await allowed("super"))) return DENIED;
  const { error } = await (await serverClient()).from("contact_inquiries").delete().eq("id", id);
  if (error) return explain(error);
  revalidatePath("/admin", "layout");
  return { ok: true };
}

// ---------- media ----------
export async function deleteMedia(id: string): Promise<Result> {
  if (!uuid(id) || !(await allowed("media"))) return DENIED;
  const db = await serverClient();
  const { data: asset } = await db.from("media_assets").select("path").eq("id", id).maybeSingle();
  if (!asset) return { error: "This file no longer exists." };
  if (asset.path.startsWith("drawings/") && !(await allowed("super"))) return { error: "Only a super admin can delete drawings." };
  const uses = await Promise.all([
    ...[["projects", "cover_path"], ["project_gallery", "path"], ["employees", "photo_path"], ["testimonials", "portrait_path"], ["recognition_items", "logo_path"], ["corporate_updates", "cover_path"], ["update_media", "path"]]
      .map(([t, c]) => db.from(t!).select("id").eq(c!, asset.path).limit(1)),
  ]);
  const settings = await db.from("site_settings").select("value");
  const drawings = await db.from("projects").select("drawing");
  if (uses.some((u) => u.error) || settings.error || drawings.error) return { error: "Could not check where this file is used. Please try again." };
  if (uses.some((u) => u.data!.length) || JSON.stringify([settings.data, drawings.data]).includes(asset.path))
    return { error: "This file is in use on the website. Replace it there first." };
  const removed = await db.storage.from("site-media").remove([asset.path]);
  if (removed.error) return { error: "The file could not be deleted." };
  const { error } = await db.from("media_assets").delete().eq("id", id);
  if (error) return explain(error);
  revalidatePath("/admin/media");
  return { ok: true };
}

// ---------- people with access ----------
const access = z.object({
  role: z.enum(["super_admin", "content_editor", "none"]),
  permissions: z.array(z.enum(Object.keys(PERMISSIONS) as [Permission, ...Permission[]])),
});

export async function setAccess(userId: string, input: unknown): Promise<Result> {
  const me = await allowed("super");
  const parsed = access.safeParse(input);
  if (!me || !uuid(userId) || !parsed.success) return DENIED;
  const { role, permissions } = parsed.data;
  const db = await serverClient();
  if (role === "none") {
    const { error } = await db.from("user_roles").delete().eq("user_id", userId);
    if (error) return explain(error);
  } else {
    const a = await db.from("user_roles").upsert({ user_id: userId, role });
    if (a.error) return explain(a.error);
    // After stepping down, this person can no longer change permissions, and has none. That is the safe outcome.
    const b = await db.from("user_permissions").delete().eq("user_id", userId);
    if (b.error) return explain(b.error);
    if (role === "content_editor" && permissions.length && userId !== me.id) {
      const c = await db.from("user_permissions").insert(permissions.map((permission) => ({ user_id: userId, permission })));
      if (c.error) return explain(c.error);
    }
  }
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function inviteUser(_: Result, form: FormData): Promise<Result> {
  if (!(await allowed("super"))) return DENIED;
  const parsed = z.object({ email: z.email("Enter a valid email address."), full_name: z.string().trim().min(2, "Enter their name.").max(120) }).safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0]!.message };
  const admin = inviteClient();
  if (!admin) return { error: "Invitations need SUPABASE_SERVICE_ROLE_KEY on the server. You can also add the person in Supabase under Authentication." };
  const { error } = await admin.auth.admin.inviteUserByEmail(parsed.data.email, { data: { full_name: parsed.data.full_name }, redirectTo: `${siteUrl}/admin/account` });
  if (error) return { error: error.code === "email_exists" ? "This person already has an account. Set their access below." : "The invitation could not be sent." };
  revalidatePath("/admin/users");
  return { ok: true };
}

// ---------- session ----------
export async function signIn(_: Result, form: FormData): Promise<Result> {
  if (!isSupabaseConfigured) return { error: "The dashboard opens once Supabase is connected. See docs/SETUP.md." };
  const db = await serverClient();
  const { error } = await db.auth.signInWithPassword({ email: String(form.get("email") ?? "").trim(), password: String(form.get("password") ?? "") });
  if (error) return { error: error.status === 429 ? "Too many attempts. Please wait a few minutes." : "The email or password is not correct." };
  if (!(await getAdmin())) {
    await db.auth.signOut();
    return { error: "This account has no dashboard access. Ask a super admin." };
  }
  redirect("/admin");
}
export async function signOut() {
  await (await serverClient()).auth.signOut();
  redirect("/admin/login");
}
export async function requestReset(_: Result, form: FormData): Promise<Result> {
  if (!isSupabaseConfigured) return { error: "Supabase is not connected yet." };
  await (await serverClient()).auth.resetPasswordForEmail(String(form.get("email") ?? "").trim(), { redirectTo: `${siteUrl}/admin/account` });
  return { ok: true }; // the same answer whether or not the address exists
}
export async function changePassword(_: Result, form: FormData): Promise<Result> {
  if (!(await getAdmin())) return DENIED;
  const password = String(form.get("password") ?? "");
  if (password.length < 12) return { error: "Use at least 12 characters." };
  if (password !== form.get("confirm")) return { error: "The two passwords do not match." };
  const { error } = await (await serverClient()).auth.updateUser({ password });
  return error ? { error: error.message.slice(0, 200) } : { ok: true };
}
