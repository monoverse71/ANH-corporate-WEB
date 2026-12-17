import Image from "next/image";
import Link from "next/link";
import { Picture } from "@/components/ui";
import { FOREGROUND, SCENES } from "@/content/experience";
import type { Project } from "@/lib/content/types";

function Facts({ project: p }: { project: Project }) {
  // Blank details are dropped, so a visitor never sees an empty label.
  const rows = ([["Type", p.category], ["Status", p.status], ["Height", p.total_floors], ["Location", p.location]] as const).filter(([, v]) => v);
  return (
    <div className="scene-facts">
      <p>{p.summary}</p>
      {rows.length > 0 && <dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
      <Link className="more" href={`/projects/${p.slug}`} aria-label={`View project: ${p.name}`}>View Project</Link>
    </div>
  );
}

const Title = ({ project: p, parts }: { project: Project; parts?: string[] }) => (
  <h3 className="scene-title"><Link href={`/projects/${p.slug}`}>{(parts ?? [p.name]).map((x) => <span key={x}>{x} </span>)}</Link></h3>
);

/** Breaks a long name once, near its middle, so it can be set large. */
function halves(name: string): string[] {
  const w = name.split(" ");
  if (w.length < 3) return [name];
  const at = Math.ceil(w.length / 2);
  return [w.slice(0, at).join(" "), w.slice(at).join(" ")];
}

function Scene({ project: p }: { project: Project }) {
  const front = p.cover_path ? FOREGROUND[p.cover_path] : undefined;
  const words = p.name.split(" ");
  let kind: string = SCENES[p.slug] ?? "plain";
  // The night scene needs its matching foreground and a two-word name. If staff change either, it becomes a plain one.
  if (kind === "night" && (!front || words.length !== 2)) kind = "plain";
  const second = p.gallery.find((g) => g.path !== p.cover_path && /balcony/i.test(g.path + g.alt)) ?? p.gallery.find((g) => g.path !== p.cover_path);

  if (kind === "night")
    return (
      <article className="scene cut" data-scene="night" id={p.slug}>
        <div className="scene-stage">
          <div className="tower" data-tower>
            <Picture path={p.cover_path} alt={p.cover_alt} sizes="(min-width: 761px) 100vh, 170vw" />
            <Title project={p} parts={words} />
            <Image className="tower-front" src={front!} alt="" fill sizes="(min-width: 761px) 100vh, 170vw" />
          </div>
          <Facts project={p} />
        </div>
      </article>
    );
  return (
    <article className="scene cut" data-scene={kind} id={p.slug}>
      <div className="scene-pic" data-drift={kind === "daylight" ? "facade" : "soft"}><Picture path={p.cover_path} alt={p.cover_alt} sizes={kind === "daylight" ? "(min-width: 761px) 52vw, 130vw" : "(min-width: 761px) 66vw, 120vw"} /></div>
      <div className="scene-name"><Title project={p} parts={kind === "daylight" ? words : halves(p.name)} /></div>
      {kind === "dusk" && second && <div className="scene-second wipe" data-rise><Picture path={second.path} alt={second.alt} sizes="(min-width: 761px) 40vw, 80vw" /></div>}
      <Facts project={p} />
    </article>
  );
}

export function Projects({ projects, headline, text }: { projects: Project[]; headline: string; text: string }) {
  if (!projects.length) return null;
  return (
    <section className="addresses" id="projects">
      <header className="wrap">
        <h2>{headline}</h2>
        <p>{text} <Link className="more" href="/projects">All projects</Link></p>
      </header>
      <nav className="scene-nav" aria-label="Projects on this page">
        {projects.map((p) => <a key={p.slug} href={`#${p.slug}`}>{p.name}</a>)}
      </nav>
      {projects.map((p) => <Scene key={p.id} project={p} />)}
    </section>
  );
}
