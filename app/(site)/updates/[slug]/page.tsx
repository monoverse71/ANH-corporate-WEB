import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { Picture, Prose, Video } from "@/components/ui";
import { getProjects, getUpdate, getUpdates } from "@/lib/content";
import { siteUrl } from "@/lib/env";
import { excerpt, formatDate, isVideoPath, mediaUrl } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = async () => (await getUpdates()).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const u = await getUpdate((await params).slug);
  if (!u) return {};
  const image = mediaUrl(u.cover_path);
  const description = excerpt(u.body, 155);
  return {
    title: u.title, description, alternates: { canonical: `/updates/${u.slug}` },
    openGraph: { type: "article", title: u.title, description, publishedTime: u.published_on, images: image ? [{ url: image, alt: u.cover_alt }] : undefined },
  };
}

export default async function UpdatePage({ params }: Props) {
  const u = await getUpdate((await params).slug);
  if (!u) notFound();
  const project = (await getProjects()).find((p) => p.id === u.project_id && p.has_detail_page);
  const cover = mediaUrl(u.cover_path);
  return (
    <article className="article">
      <header className="wrap narrow">
        <p className="crumb"><Link href="/updates">Updates</Link></p>
        <h1>{u.title}</h1>
        <p className="facts"><time dateTime={u.published_on}>{formatDate(u.published_on)}</time><span>{u.category}</span>{project && <Link href={`/projects/${project.slug}`}>{project.name}</Link>}</p>
      </header>
      {cover && <div className="wrap"><Picture path={u.cover_path} alt={u.cover_alt} sizes="(min-width: 1240px) 1240px, 100vw" priority className="cover" /></div>}
      <div className="wrap narrow body"><Prose text={u.body} />{u.video_url && <Video url={u.video_url} title={u.title} />}</div>
      {u.media.length > 0 && <div className="wrap photos">{u.media.map((m) => isVideoPath(m.path)
        ? <video key={m.path} src={mediaUrl(m.path)!} controls preload="metadata" aria-label={m.alt || u.title} />
        : <Picture key={m.path} path={m.path} alt={m.alt} sizes="(min-width: 900px) 50vw, 100vw" />)}</div>}
      <JsonLd data={{ "@context": "https://schema.org", "@type": "NewsArticle", headline: u.title, datePublished: u.published_on, image: cover ? [new URL(cover, siteUrl).href] : undefined, publisher: { "@type": "Organization", name: "Apon Niketon Holdings" } }} />
    </article>
  );
}
