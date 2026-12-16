import { Shell, type NavItem } from "@/components/admin/shell";
import { requireAdmin } from "@/lib/admin/auth";
import { MODULES } from "@/lib/admin/modules";
import { can } from "@/lib/admin/permissions";
import { serverClient } from "@/lib/supabase/server";

export default async function DashLayout({ children }: { children: React.ReactNode }) {
  const a = await requireAdmin();
  const unread = can(a, "inquiries") ? (await (await serverClient()).from("contact_inquiries").select("id", { count: "exact", head: true }).eq("is_read", false)).count ?? 0 : 0;
  const items: NavItem[][] = [
    [{ href: "/admin", label: "Overview" }, ...(can(a, "inquiries") ? [{ href: "/admin/inquiries", label: "Contact inquiries", badge: unread }] : [])],
    [...Object.values(MODULES).filter((m) => can(a, m.permission)).map((m) => ({ href: `/admin/${m.key}`, label: m.title })), { href: "/admin/media", label: "Media library" }],
    [...(can(a, "site_content") ? [{ href: "/admin/content", label: "Page copy, navigation, footer" }] : []),
     ...(can(a, "settings") ? [{ href: "/admin/settings", label: "Website settings" }] : []),
     ...(a.isSuper ? [{ href: "/admin/users", label: "Users and roles" }] : [])],
  ];
  return <Shell items={items} name={a.name} role={a.isSuper ? "Super admin" : "Content editor"}>{children}</Shell>;
}
