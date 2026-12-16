import type { Metadata } from "next";
import { MediaGrid } from "@/components/admin/lists";
import { requireAdmin } from "@/lib/admin/auth";
import { can } from "@/lib/admin/permissions";
import { supabaseUrl } from "@/lib/env";
import { serverClient } from "@/lib/supabase/server";
export const metadata: Metadata = { title: "Media library" };
export default async function Media() {
  const a = await requireAdmin();
  const { data } = await (await serverClient()).from("media_assets").select("id,path,mime_type,size_bytes,alt,created_at").order("created_at", { ascending: false }).limit(300);
  return (
    <>
      <header className="top"><div><h1>Media library</h1><p>Images up to 25 MB are resized automatically. Videos can be up to 50 MB. Longer videos are better on YouTube.</p></div></header>
      <MediaGrid items={data ?? []} canDelete={can(a, "media")} base={`${supabaseUrl}/storage/v1/object/public/site-media`} />
    </>
  );
}
