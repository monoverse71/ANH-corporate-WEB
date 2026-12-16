import type { MetadataRoute } from "next";
import { getProjects, getUpdates } from "@/lib/content";
import { siteUrl } from "@/lib/env";

export const revalidate = 300;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, updates] = await Promise.all([getProjects(), getUpdates()]);
  return [
    ...["", "/about", "/projects", "/people", "/updates", "/contact"].map((p) => ({ url: `${siteUrl}${p}` })),
    ...projects.filter((p) => p.has_detail_page).map((p) => ({ url: `${siteUrl}/projects/${p.slug}` })),
    ...updates.map((u) => ({ url: `${siteUrl}/updates/${u.slug}`, lastModified: u.published_on })),
  ];
}
