import type { Metadata } from "next";
import Link from "next/link";
import { MediaGrid } from "@/components/admin/lists";
import { loadWithAdmin } from "@/lib/admin/auth";
import { can } from "@/lib/admin/permissions";
import { supabaseUrl } from "@/lib/env";
export const metadata: Metadata = { title: "Media library" };
const PAGE = 48;
export default async function Media({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const page = Math.max(1, Math.trunc(Number((await searchParams).page)) || 1);
  // One more than a page holds, to know whether there are older files.
  const [a, { data }] = await loadWithAdmin(undefined, (db) => db.from("media_assets").select("id,path,mime_type,size_bytes,alt,created_at")
    .order("created_at", { ascending: false }).order("id").range((page - 1) * PAGE, page * PAGE));
  const items = data ?? [], older = items.length > PAGE;
  return (
    <>
      <header className="top"><div><h1>Media library</h1><p>Images up to 25 MB are resized automatically. Videos can be up to 50 MB. Longer videos are better on YouTube.</p></div></header>
      <MediaGrid items={items.slice(0, PAGE)} canDelete={can(a, "media")} base={`${supabaseUrl}/storage/v1/object/public/site-media`} />
      {(page > 1 || older) && <nav className="tabs pages" aria-label="Pages">{page > 1 && <Link prefetch={false} href={`?page=${page - 1}`}>Newer</Link>}{older && <Link prefetch={false} href={`?page=${page + 1}`}>Older</Link>}</nav>}
    </>
  );
}
