import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/env";
import { serverClient } from "@/lib/supabase/server";
import { can, type Admin, type Permission } from "./permissions";

/** Reads the user id out of a session token without trusting it. Used only to ask questions early; see getAdmin. */
function claimedId(token: string): string | null {
  try {
    const { sub } = JSON.parse(Buffer.from(token.split(".")[1] ?? "", "base64url").toString());
    return typeof sub === "string" ? sub : null;
  } catch { return null; }
}

/**
 * The verified person behind this request, or null when they hold no role.
 * The Auth server's check and the role lookups run at the same time. Nothing is returned unless the Auth
 * server confirms the session and names the same person the lookups were made for.
 */
export const getAdmin = cache(async (): Promise<Admin | null> => {
  if (!isSupabaseConfigured) return null;
  const db = await serverClient();
  const { data: { session } } = await db.auth.getSession();
  const id = session && claimedId(session.access_token);
  if (!id) return null;
  const [{ data: { user } }, role, perms, profile] = await Promise.all([
    db.auth.getUser(),
    db.from("user_roles").select("role").eq("user_id", id).maybeSingle(),
    db.from("user_permissions").select("permission").eq("user_id", id),
    db.from("profiles").select("full_name,email").eq("id", id).maybeSingle(),
  ]);
  if (!user || user.id !== id) return null;
  if (!role.data) return null;
  return {
    id: user.id, email: user.email ?? "", name: profile.data?.full_name || user.email || "",
    isSuper: role.data.role === "super_admin",
    permissions: (perms.data ?? []).map((p) => p.permission as Permission),
  };
});

export async function requireAdmin(need?: Permission | "super"): Promise<Admin> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  if (need && !(need === "super" ? admin.isSuper : can(admin, need))) redirect("/admin?denied=1");
  return admin;
}

/**
 * Starts a page's queries together with the permission check instead of after it.
 * The queries run as the signed-in person, so Row Level Security limits them as always, and their result
 * is handed over only once the check has passed. Without permission, requireAdmin redirects and it is dropped.
 */
export async function loadWithAdmin<T>(need: Permission | "super" | undefined, load: (db: Awaited<ReturnType<typeof serverClient>>) => PromiseLike<T>): Promise<[Admin, T]> {
  if (!isSupabaseConfigured) redirect("/admin/login");
  const data = serverClient().then(load);
  data.catch(() => {}); // reported below, after the permission check
  const admin = await requireAdmin(need);
  return [admin, await data];
}
