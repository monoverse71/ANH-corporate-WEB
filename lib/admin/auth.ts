import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/env";
import { serverClient } from "@/lib/supabase/server";
import { can, type Admin, type Permission } from "./permissions";

/** The verified person behind this request, or null when they hold no role. */
export const getAdmin = cache(async (): Promise<Admin | null> => {
  if (!isSupabaseConfigured) return null;
  const db = await serverClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) return null;
  const [role, perms, profile] = await Promise.all([
    db.from("user_roles").select("role").eq("user_id", user.id).maybeSingle(),
    db.from("user_permissions").select("permission").eq("user_id", user.id),
    db.from("profiles").select("full_name,email").eq("id", user.id).maybeSingle(),
  ]);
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
