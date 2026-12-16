import type { Metadata } from "next";
import Link from "next/link";
import { Mark } from "@/components/brand";
import { ContactBlock } from "@/components/contact";
import { Leadership, Lines, Picture, ProjectCard, Prose, RecognitionList, TeamGrid, Testimonials, UpdateCard } from "@/components/ui";
import { getEmployees, getProjects, getRecognition, getSettings, getTestimonials, getUpdates } from "@/lib/content";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const [s, projects, people, quotes, recognition, updates] = await Promise.all([
    getSettings(), getProjects(), getEmployees(), getTestimonials(), getRecognition(), getUpdates(),
  ]);
  const featured = projects.filter((p) => p.is_featured && p.is_active && p.has_detail_page);
  const featuredQuotes = quotes.filter((q) => q.is_featured).slice(0, 2);
  return (
    <>
      <section className="hero">
        <Picture path={s.hero.image_path} alt={s.hero.image_alt} sizes="(min-width: 900px) 90vw, 180vw" priority />
        <div className="hero-copy">
          <p className="eyebrow">{s.hero.eyebrow}</p>
          <h1><Lines text={s.hero.headline} /></h1>
          <p className="hero-text">{s.hero.text}</p>
          <p className="hero-cta"><Link className="btn gold" href="/projects">{s.hero.primary_label}</Link><Link className="btn ghost" href="/about">{s.hero.secondary_label}</Link></p>
        </div>
      </section>

      <section className="intro">
        <div className="wrap">
          <h2><Lines text={s.introduction.headline} /></h2>
          <div><p className="lead">{s.introduction.lead}</p><Prose text={s.introduction.body} /><Link className="more" href="/about">About ANH</Link></div>
        </div>
      </section>

      {featured.length > 0 && <section className="featured">
        <div className="wrap">
          <header className="head"><h2>Active projects</h2><Link className="more" href="/projects">All projects</Link></header>
          <div className="project-grid">{featured.map((p) => <ProjectCard key={p.id} project={p} />)}</div>
        </div>
      </section>}

      <section className="approach">
        <Mark className="ghost-mark" />
        <div className="wrap">
          <header><h2>{s.approach.headline}</h2><p>{s.approach.text}</p></header>
          <ul>{s.approach.items.map((i) => <li key={i.title}><h3>{i.title}</h3><p>{i.text}</p></li>)}</ul>
        </div>
      </section>

      <section className="news">
        <div className="wrap">
          <header className="head"><h2>Project updates and corporate news</h2>{updates.length > 0 && <Link className="more" href="/updates">All updates</Link>}</header>
          {updates.length
            ? <div className="update-grid">{updates.slice(0, 3).map((u, i) => <UpdateCard key={u.id} update={u} lead={i === 0} />)}</div>
            : <div className="quiet"><p>Construction progress, site visits, planning milestones and official announcements will be published here by our office.</p><a className="more" href={s.company.facebook_url} rel="noopener">Follow ANH on Facebook</a></div>}
        </div>
      </section>

      <Leadership data={s.leadership} />

      {people.length > 0 && (
        <section className="people"><div className="wrap">
          <header className="head"><h2>The people behind ANH</h2><Link className="more" href="/people">Meet the full team</Link></header>
          <TeamGrid employees={people.slice(0, 4)} />
        </div></section>
      )}

      {(featuredQuotes.length > 0 || recognition.length > 0) && (
        <section className="trust"><div className="wrap">
          <h2>{featuredQuotes.length ? "What our clients say" : "Partners and recognition"}</h2>
          <Testimonials items={featuredQuotes} />
          <RecognitionList title="Corporate partners" items={recognition.filter((r) => r.kind === "partner")} />
          <RecognitionList title="Media and recognition" items={recognition.filter((r) => r.kind === "media")} />
        </div></section>
      )}

      <ContactBlock company={s.company} subjects={featured.map((p) => p.name)}>
        <h2>Speak with our corporate office</h2>
        <p>For project information, land proposals or partnership discussions, call, message or write to us.</p>
      </ContactBlock>
    </>
  );
}
