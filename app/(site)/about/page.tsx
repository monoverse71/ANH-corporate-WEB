import type { Metadata } from "next";
import Link from "next/link";
import { Mark } from "@/components/brand";
import { Leadership, PageHead, Prose, RecognitionList, Testimonials } from "@/components/ui";
import { getRecognition, getSettings, getTestimonials } from "@/lib/content";

export const metadata: Metadata = {
  title: "About ANH",
  description: "How Apon Niketon Holdings approaches quality, planning, long-term value and transparency in real estate development.",
  alternates: { canonical: "/about" },
};

export default async function About() {
  const [s, quotes, recognition] = await Promise.all([getSettings(), getTestimonials(), getRecognition()]);
  return (
    <>
      <PageHead title={s.introduction.headline} text={s.introduction.lead} />
      <section className="intro"><div className="wrap">
        <h2>A company judged by what it leaves standing</h2>
        <div><Prose text={s.introduction.body} /><Link className="more" href="/projects">See our projects</Link></div>
      </div></section>
      <section className="principles"><div className="wrap">
        <h2>{s.principles.headline}</h2>
        <dl>{s.principles.items.map((i) => <div key={i.title}><dt>{i.title}</dt><dd>{i.text}</dd></div>)}</dl>
      </div></section>
      <section className="approach"><Mark className="ghost-mark" /><div className="wrap">
        <header><h2>{s.approach.headline}</h2><p>{s.approach.text}</p></header>
        <ul>{s.approach.items.map((i) => <li key={i.title}><h3>{i.title}</h3><p>{i.text}</p></li>)}</ul>
      </div></section>
      <Leadership data={s.leadership} />
      {(quotes.length > 0 || recognition.length > 0) && <section className="trust"><div className="wrap">
        <h2>{quotes.length ? "What our clients say" : "Partners and recognition"}</h2>
        <Testimonials items={quotes} />
        <RecognitionList title="Corporate partners" items={recognition.filter((r) => r.kind === "partner")} />
        <RecognitionList title="Media and recognition" items={recognition.filter((r) => r.kind === "media")} />
      </div></section>}
      <section className="closing"><div className="wrap"><h2>Have land, a project or a question?</h2><Link className="btn" href="/contact">Contact our office</Link></div></section>
    </>
  );
}
