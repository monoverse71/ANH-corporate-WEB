import type { Metadata } from "next";
import { SettingsForms } from "@/components/admin/settings-forms";
import { requireAdmin } from "@/lib/admin/auth";
import { CONTENT_GROUPS } from "@/lib/admin/modules";
export const metadata: Metadata = { title: "Page copy, navigation and footer" };
export default async function Page() {
  await requireAdmin("site_content");
  return <><header className="top"><div><h1>Page copy, navigation and footer</h1><p>Each section saves separately.</p></div></header><SettingsForms groups={CONTENT_GROUPS} /></>;
}
