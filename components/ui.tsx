import Image from "next/image";
import Link from "next/link";
import type { Employee, Project, Recognition, Settings, Testimonial, Update } from "@/lib/content/types";
import { excerpt, formatDate, initials, isVideoPath, mediaUrl, paragraphs, youtubeId } from "@/lib/format";
import { Mark } from "./brand";

export function Picture({ path, alt, sizes, priority, className }: { path: string | null; alt: string; sizes: string; priority?: boolean; className?: string }) {
  const src = mediaUrl(path);
  return (
    <span className={`pic ${className ?? ""}`}>
      {src ? <Image src={src} alt={alt} fill sizes={sizes} quality={priority ? 85 : 75} preload={priority} /> : <Mark className="pic-mark" />}
    </span>
  );
}

/** Sets each sentence of a headline on its own line. */
export const Lines = ({ text }: { text: string }) => <span className="lines">{text.split(/\n|(?<=\.)\s+/).map((l, i) => <span key={i}>{l} </span>)}</span>;

export const Prose = ({ text }: { text: string }) => <>{paragraphs(text).map((p, i) => <p key={i}>{p}</p>)}</>;

export function ProjectCard({ project: p, sizes = "(min-width: 900px) 50vw, 100vw" }: { project: Project; sizes?: string }) {
  const facts = [p.category, p.status].filter(Boolean);
  return (
    <article className="project">
      <Link href={`/projects/${p.slug}`} tabIndex={-1} aria-hidden="true"><Picture path={p.cover_path} alt="" sizes={sizes} className="notch" /></Link>
      <h3><Link href={`/projects/${p.slug}`}>{p.name}</Link></h3>
      {facts.length > 0 && <p className="facts">{facts.map((f) => <span key={f}>{f}</span>)}</p>}
      <p>{p.summary}</p>
      <Link className="more" href={`/projects/${p.slug}`} aria-label={`View project: ${p.name}`}>View Project</Link>
    </article>
  );
}

export function UpdateCard({ update: u, lead }: { update: Update; lead?: boolean }) {
  return (
    <article className={`update ${lead ? "lead" : ""}`}>
      <Picture path={u.cover_path} alt={u.cover_alt} sizes={lead ? "(min-width: 900px) 60vw, 100vw" : "(min-width: 900px) 30vw, 100vw"} />
      <div>
        <p className="facts"><time dateTime={u.published_on}>{formatDate(u.published_on)}</time><span>{u.category}</span></p>
        <h3><Link href={`/updates/${u.slug}`}>{u.title}</Link></h3>
        <p>{excerpt(u.body, lead ? 240 : 120)}</p>
      </div>
    </article>
  );
}

export function TeamGrid({ employees }: { employees: Employee[] }) {
  return (
    <ul className="team">
      {employees.map((e) => (
        <li key={e.id}>
          {e.photo_path
            ? <Picture path={e.photo_path} alt={`Portrait of ${e.full_name}`} sizes="(min-width: 900px) 25vw, 50vw" />
            : <span className="pic initials" aria-hidden="true">{initials(e.full_name)}</span>}
          <h3>{e.full_name}</h3>
          <p>{e.designation}</p>
          {e.department && <p className="dept">{e.department}</p>}
          {e.bio && <p className="bio">{e.bio}</p>}
        </li>
      ))}
    </ul>
  );
}

export function Testimonials({ items }: { items: Testimonial[] }) {
  return (
    <div className="quotes">
      {items.map((t) => (
        <figure key={t.id}>
          {t.portrait_path
            ? <Picture path={t.portrait_path} alt={`Portrait of ${t.client_name}`} sizes="(min-width: 900px) 30vw, 60vw" className="notch" />
            : <span className="pic notch initials" aria-hidden="true">{initials(t.client_name)}</span>}
          <div>
            <blockquote><Prose text={t.quote} /></blockquote>
            <figcaption><b>{t.client_name}</b><span>{[t.designation, t.organization].filter(Boolean).join(", ")}</span><span className="dept">{t.category}</span></figcaption>
            {t.video_url && <Video url={t.video_url} title={`Video testimonial from ${t.client_name}`} />}
          </div>
        </figure>
      ))}
    </div>
  );
}

export function RecognitionList({ title, items }: { title: string; items: Recognition[] }) {
  if (!items.length) return null;
  return (
    <div className="recognition"><h3>{title}</h3><ul>
      {items.map((i) => {
        const body = i.logo_path ? <Image src={mediaUrl(i.logo_path)!} alt={i.title} width={180} height={72} /> : i.title;
        return <li key={i.id}>{i.link_url ? <a href={i.link_url} rel="noopener">{body}</a> : body}</li>;
      })}
    </ul></div>
  );
}

export function Video({ url, title }: { url: string; title: string }) {
  const id = youtubeId(url);
  if (id) return <iframe className="video" src={`https://www.youtube-nocookie.com/embed/${id}`} title={title} loading="lazy" allowFullScreen />;
  if (isVideoPath(url)) return <video className="video" src={url} controls preload="metadata" aria-label={title} />;
  return <p><a className="more" href={url} rel="noopener">Watch the video</a></p>;
}

export function Leadership({ data, level = 2 }: { data: Settings["leadership"]; level?: 1 | 2 }) {
  const H = `h${level}` as "h1" | "h2";
  return (
    <section className="leader" id="leadership" data-portrait={Boolean(data.photo_path) || undefined}>
      <div className="wrap">
        {data.photo_path && <div className="leader-pic notch wipe"><Picture path={data.photo_path} alt={`Portrait of ${data.name}`} sizes="(min-width: 900px) 40vw, 100vw" /></div>}
        <header><H>{data.name}</H><p className="role">{data.title}</p></header>
        <div className="leader-text">
          <Prose text={data.intro} />
          <a className="btn" href={data.profile_url} rel="noopener">{data.cta_label}</a>
        </div>
      </div>
    </section>
  );
}

export function PageHead({ title, text }: { title: string; text?: string }) {
  return <section className="page-head"><Mark className="ghost-mark" /><div className="wrap"><h1><Lines text={title} /></h1>{text && <p>{text}</p>}</div></section>;
}
