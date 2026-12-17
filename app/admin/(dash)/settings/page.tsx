import type { Metadata } from "next";
import { SettingsForms } from "@/components/admin/settings-forms";
import { loadWithAdmin } from "@/lib/admin/auth";
import { SETTINGS_GROUPS } from "@/lib/admin/modules";
export const metadata: Metadata = { title: "Website settings" };
export default async function Page() {
  const [, { data }] = await loadWithAdmin("settings", (db) => db.from("site_settings").select("key,value").in("key", SETTINGS_GROUPS.map((g) => g.key)));
  return <><header className="top"><div><h1>Website settings</h1><p>Company details and search engine text.</p></div></header><SettingsForms groups={SETTINGS_GROUPS} saved={data ?? []} /></>;
}
