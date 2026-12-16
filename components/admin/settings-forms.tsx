import { settings as defaults } from "@/content/seed";
import { saveSetting } from "@/lib/admin/actions";
import type { SettingGroup, Values } from "@/lib/admin/modules";
import { serverClient } from "@/lib/supabase/server";
import { RecordForm } from "./record-form";

export async function SettingsForms({ groups }: { groups: SettingGroup[] }) {
  const { data } = await (await serverClient()).from("site_settings").select("key,value").in("key", groups.map((g) => g.key));
  return groups.map((g) => (
    <details className="group" key={g.key} open={groups.length < 3 || undefined}>
      <summary>{g.title}</summary>
      {g.help && <p className="help">{g.help}</p>}
      <RecordForm moduleKey={g.key} id={g.key} fields={g.fields} save={saveSetting}
        initial={{ ...(defaults as unknown as Record<string, Values>)[g.key], ...(data?.find((r) => r.key === g.key)?.value as Values) }} />
    </details>
  ));
}
