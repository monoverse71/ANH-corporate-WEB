import { settings as defaults } from "@/content/seed";
import { saveSetting } from "@/lib/admin/actions";
import type { SettingGroup, Values } from "@/lib/admin/modules";
import { RecordForm } from "./record-form";

export function SettingsForms({ groups, saved }: { groups: SettingGroup[]; saved: { key: string; value: unknown }[] }) {
  return groups.map((g) => (
    <details className="group" key={g.key} open={groups.length < 3 || undefined}>
      <summary>{g.title}</summary>
      {g.help && <p className="help">{g.help}</p>}
      <RecordForm moduleKey={g.key} id={g.key} fields={g.fields} save={saveSetting}
        initial={{ ...(defaults as unknown as Record<string, Values>)[g.key], ...(saved.find((r) => r.key === g.key)?.value as Values) }} />
    </details>
  ));
}
