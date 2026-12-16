import type { Metadata } from "next";
import Link from "next/link";
import { PageHead, ProjectCard } from "@/components/ui";
import { getProjects } from "@/lib/content";

export const metadata: Metadata = {
  title: "Projects",
  description: "Bonoful Tower, Maskanda Garden City, Brahmaputra Arch Lake View and Maison One: the project portfolio of Apon Niketon Holdings.",
  alternates: { canonical: "/projects" },
};

export default async function Projects() {
  const all = await getProjects();
  const active = all.filter((p) => p.is_active && p.has_detail_page);
  const listed = all.filter((p) => !active.includes(p));
  return (
    <>
      <PageHead title="Projects" text="Each address is designed for its own site and the people who will use it." />
      {active.length > 0 && <section className="featured"><div className="wrap">
        <header className="head"><h2>Active projects</h2></header>
        <div className="project-grid">{active.map((p) => <ProjectCard key={p.id} project={p} />)}</div>
        <p className="small">Images are architectural visualisations.</p>
      </div></section>}
      {listed.length > 0 && <section className="listing"><div className="wrap">
        <h2>Other projects</h2>
        <ul>{listed.map((p) => <li key={p.id}><b>{p.has_detail_page ? <Link href={`/projects/${p.slug}`}>{p.name}</Link> : p.name}</b><span>{[p.category, p.location].filter(Boolean).join(", ")}</span><span>{p.status}</span></li>)}</ul>
      </div></section>}
    </>
  );
}
