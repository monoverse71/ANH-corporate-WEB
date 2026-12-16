import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BuildingSection } from "@/components/building";
import { ContactBlock } from "@/components/contact";
import { DrawingSection } from "@/components/drawings";
import { JsonLd } from "@/components/json-ld";
import { Picture, Prose, UpdateCard } from "@/components/ui";
import { getProject, getProjects, getSettings, getUpdates } from "@/lib/content";
import { siteUrl } from "@/lib/env";
import { mediaUrl } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = async () => (await getProjects()).filter((p) => p.has_detail_page).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProject((await params).slug);
  if (!p) return {};
  const image = mediaUrl(p.cover_path);
  return {
    title: p.name, description: p.summary, alternates: { canonical: `/projects/${p.slug}` },
    openGraph: { title: p.name, description: p.summary, images: image ? [{ url: image, alt: p.cover_alt }] : undefined },
  };
}

export default async function ProjectPage({ params }: Props) {
  const p = await getProject((await params).slug);
  if (!p) notFound();
  const [s, projects, updates] = await Promise.all([getSettings(), getProjects(), getUpdates()]);
  const own = updates.filter((u) => u.project_id === p.id);
  const others = projects.filter((x) => x.has_detail_page && x.is_active && x.id !== p.id);
  // Blank details are dropped here, so a visitor never sees an empty label.
  const facts = ([
    [p.total_floors?.includes("+") ? "Building structure" : "Building height", p.total_floors], ["Land area", p.land_area], ["Total area", p.total_area],
    ["Commercial floors", p.commercial_floors], ["Residential floors", p.residential_floors],
    ["Units per floor", p.units_per_floor], ["Total units", p.total_units], ["Unit size", p.unit_size],
  ] as const).filter(([, v]) => v);
  return (
    <>
      <section className="project-head">
        <Picture path={p.cover_path} alt={p.cover_alt} sizes="(min-width: 1120px) 64vw, 100vw" priority />
        <div className="head-copy">
          <p className="crumb"><Link href="/projects">Projects</Link></p>
          <h1>{p.name}</h1>
          {(p.category || p.status) && <p className="type">{p.category && <span>{p.category}</span>}{p.status && <span className="now">{p.status}</span>}</p>}
          <p className="lead">{p.summary}</p>
          <p className="hero-cta"><a className="btn gold" href="#inquiry">Ask about this project</a>{p.drawing && <a className="btn ghost" href="#drawings">View the drawings</a>}</p>
        </div>
      </section>

      {p.overview && <section className="intro"><div className="wrap">
        <h2>Overview</h2>
        <div className="large"><Prose text={p.overview} /></div>
      </div></section>}

      {facts.length > 0 && <section className="keyfacts"><div className="wrap">
        <h2>Key facts</h2>
        <dl>{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </div></section>}

      <BuildingSection bands={p.floor_usage} />

      {(p.specifications.length > 0 || p.features.length > 0) && <section className="specs"><div className="wrap">
        {p.specifications.length > 0 && <div><h2>Specifications</h2><dl>{p.specifications.map((x) => <div key={x.label}><dt>{x.label}</dt><dd>{x.value}</dd></div>)}</dl></div>}
        {p.features.length > 0 && <div><h2>Amenities</h2><ul>{p.features.map((f) => <li key={f}>{f}</li>)}</ul></div>}
      </div></section>}

      {p.drawing && <DrawingSection key={p.slug} drawing={p.drawing} name={p.name} slug={p.slug} />}

      {p.gallery.length > 0 && <section className="gallery" data-count={Math.min(p.gallery.length, 3)} aria-label={`${p.name} gallery`}>
        {p.gallery.map((g) => <Picture key={g.path} path={g.path} alt={g.alt} sizes={p.gallery.length === 1 ? "100vw" : "(min-width: 760px) 34vw, 86vw"} />)}
      </section>}

      {(p.location || p.status || p.progress_note || p.expected_completion) && <section className="place"><div className="wrap">
        {p.location && <div><h2>Location</h2><address>{p.location}</address>{p.map_url && <a className="more" href={p.map_url} rel="noopener">Open in Google Maps</a>}</div>}
        {(p.status || p.progress_note || p.expected_completion) && <div><h2>Construction status</h2>{p.status && <p className="state">{p.status}</p>}{p.expected_completion && <p>Expected completion: <b>{p.expected_completion}</b></p>}{p.progress_note && <p>{p.progress_note}</p>}</div>}
      </div></section>}

      {own.length > 0 && <section className="news"><div className="wrap">
        <header className="head"><h2>Progress at {p.name}</h2></header>
        <div className="update-grid">{own.slice(0, 3).map((u, i) => <UpdateCard key={u.id} update={u} lead={i === 0} />)}</div>
      </div></section>}

      <ContactBlock company={s.company} subjects={projects.filter((x) => x.has_detail_page).map((x) => x.name)} selected={p.name}>
        <h2>Ask about {p.name}</h2>
        <p>Our office confirms availability and current details directly, so the information you receive is up to date.</p>
        <p className="small">Images are architectural visualisations.</p>
      </ContactBlock>

      {others.length > 0 && <section className="others"><div className="wrap"><h2>Other active projects</h2>
        <ul>{others.map((o) => <li key={o.id}><Link href={`/projects/${o.slug}`}><Picture path={o.cover_path} alt="" sizes="(min-width: 900px) 30vw, 40vw" /><span>{o.name}</span></Link></li>)}</ul>
      </div></section>}

      <JsonLd data={{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Projects", item: `${siteUrl}/projects` },
        { "@type": "ListItem", position: 2, name: p.name, item: `${siteUrl}/projects/${p.slug}` },
      ] }} />
    </>
  );
}
