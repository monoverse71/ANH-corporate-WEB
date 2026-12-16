import type { Metadata } from "next";
import { SettingsForms } from "@/components/admin/settings-forms";
import { requireAdmin } from "@/lib/admin/auth";
import { SETTINGS_GROUPS } from "@/lib/admin/modules";
export const metadata: Metadata = { title: "Website settings" };
export default async function Page() {
  await requireAdmin("settings");
  return <><header className="top"><div><h1>Website settings</h1><p>Company details and search engine text.</p></div></header><SettingsForms groups={SETTINGS_GROUPS} /></>;
}
