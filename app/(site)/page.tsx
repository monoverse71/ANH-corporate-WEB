import type { Metadata } from "next";
import Link from "next/link";
import "./home.css";
import { ContactBlock } from "@/components/contact";
import { Motion } from "@/components/experience/motion";
import { Rooms } from "@/components/experience/rooms";
import { Projects } from "@/components/experience/scenes";
import { Words } from "@/components/experience/words";
import { Leadership, Lines, Picture, Prose, RecognitionList, TeamGrid, Testimonials, UpdateCard } from "@/components/ui";
import { ROOMS } from "@/content/experience";
import { getEmployees, getProjects, getRecognition, getSettings, getTestimonials, getUpdates } from "@/lib/content";
import { telHref } from "@/lib/format";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const [s, projects, people, quotes, recognition, updates] = await Promise.all([
    getSettings(), getProjects(), getEmployees(), getTestimonials(), getRecognition(), getUpdates(),
  ]);
  const featured = projects.filter((p) => p.is_featured && p.is_active && p.has_detail_page);
  const featuredQuotes = quotes.filter((q) => q.is_featured).slice(0, 2);
  // A view appears only while the project it belongs to is on the website.
  const rooms = ROOMS.flatMap((r) => { const p = projects.find((x) => x.slug === r.project && x.has_detail_page); return p ? [{ ...r, projectName: p.name }] : []; });
  const x = s.experience;
  return (
    <>
      <section className="hero">
        <div className="hero-stage">
          <div className="hero-pic"><Picture path={s.hero.image_path} alt={s.hero.image_alt} sizes="(min-width: 761px) 100vw, 240vw" priority /></div>
          <div className="hero-copy">
            {s.hero.eyebrow && <p className="eyebrow">{s.hero.eyebrow}</p>}
            <h1><Lines text={s.hero.headline} /></h1>
            <div>
              <p className="hero-text">{s.hero.text}</p>
              <p className="hero-cta"><Link className="btn gold" href="/projects">{s.hero.primary_label}</Link><Link className="btn ghost" href="/about">{s.hero.secondary_label}</Link></p>
            </div>
          </div>
        </div>
      </section>

      <section className="philosophy cut">
        <div className="wrap">
          <h2><Words text={s.introduction.headline} /></h2>
          <div><p className="lead">{s.introduction.lead}</p><Prose text={s.introduction.body} /><Link className="more" href="/about">About ANH</Link></div>
        </div>
      </section>

      <section className="vision" style={{ "--n": s.approach.items.length } as React.CSSProperties}>
        <div className="vision-stage">
          <div className="vision-pic"><Picture path="/images/maison-one-skyline.webp" alt="The upper floors of Maison One above the city at sunset" sizes="(min-width: 761px) 100vw, 200vw" /></div>
          <div className="vision-copy">
            <header><h2>{s.approach.headline}</h2><p>{s.approach.text}</p></header>
            <ul>{s.approach.items.map((i) => <li key={i.title}><h3>{i.title}</h3><p>{i.text}</p></li>)}</ul>
          </div>
        </div>
      </section>

      <Projects projects={featured} headline={x.projects_headline} text={x.projects_text} />

      {rooms.length > 0 && <section className="rooms cut" id="architecture"><div className="wrap">
        <header><h2>{x.rooms_headline}</h2><p>{x.rooms_text}</p></header>
        <Rooms rooms={rooms} />
        <p className="small">Images are architectural visualisations.</p>
      </div></section>}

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

      <section className="news">
        <div className="wrap">
          <header className="head"><h2>Project updates and corporate news</h2>{updates.length > 0 && <Link className="more" href="/updates">All updates</Link>}</header>
          {updates.length
            ? <div className="update-grid">{updates.slice(0, 3).map((u, i) => <UpdateCard key={u.id} update={u} lead={i === 0} />)}</div>
            : <div className="quiet"><p>Construction progress, site visits, planning milestones and official announcements will be published here by our office.</p><a className="more" href={s.company.facebook_url} rel="noopener">Follow ANH on Facebook</a></div>}
        </div>
      </section>

      <div className="finale">
        <section className="finale-top">
          <div className="finale-pic"><Picture path="/images/maison-one-terrace.webp" alt="The planted rooftop terrace of Maison One at sunset, looking over the city" sizes="(min-width: 761px) 100vw, 240vw" /></div>
          <div className="wrap">
            <h2>{x.closing_headline}</h2>
            <p className="hero-cta"><a className="btn gold" href="#inquiry">{s.navigation.cta_label}</a><a className="btn ghost" href={telHref(s.company.mobile)}>Call {s.company.mobile}</a></p>
          </div>
        </section>
        <ContactBlock company={s.company} subjects={featured.map((p) => p.name)}>
          <h2>Speak with our corporate office</h2>
          <p>{x.closing_text}</p>
        </ContactBlock>
      </div>
      <Motion />
    </>
  );
}
