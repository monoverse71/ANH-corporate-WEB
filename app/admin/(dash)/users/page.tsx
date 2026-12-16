import type { Metadata } from "next";
import { AccessForm, InviteForm } from "@/components/admin/people";
import { requireAdmin } from "@/lib/admin/auth";
import type { Permission } from "@/lib/admin/permissions";
import { serverClient } from "@/lib/supabase/server";
export const metadata: Metadata = { title: "Users and roles" };
export default async function Users() {
  const me = await requireAdmin("super");
  const db = await serverClient();
  const [people, roles, perms] = await Promise.all([
    db.from("profiles").select("id,email,full_name").order("created_at"), db.from("user_roles").select("user_id,role"), db.from("user_permissions").select("user_id,permission"),
  ]);
  return (
    <>
      <header className="top"><div><h1>Users and roles</h1><p>A super admin manages everything. A content editor manages only what you tick, and never roles.</p></div></header>
      <section className="card"><h2>Invite someone</h2><InviteForm /></section>
      <section><h2>People</h2>{(people.data ?? []).map((p) => {
        const role = roles.data?.find((r) => r.user_id === p.id)?.role ?? "none";
        const permissions = (perms.data ?? []).filter((x) => x.user_id === p.id).map((x) => x.permission as Permission);
        return <AccessForm key={p.id + role + permissions.join()} p={{ id: p.id, email: p.email, name: p.full_name, role, permissions, isMe: p.id === me.id }} />;
      })}</section>
    </>
  );
}
