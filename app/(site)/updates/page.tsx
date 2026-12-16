import type { Metadata } from "next";
import { PageHead, UpdateCard } from "@/components/ui";
import { getSettings, getUpdates } from "@/lib/content";

export const metadata: Metadata = {
  title: "Updates",
  description: "Construction progress, site visits and official announcements from Apon Niketon Holdings.",
  alternates: { canonical: "/updates" },
};

export default async function Updates() {
  const [s, updates] = await Promise.all([getSettings(), getUpdates()]);
  return (
    <>
      <PageHead title="Project updates and corporate news" text="Progress from our sites, and announcements from our office." />
      <section className="news"><div className="wrap">
        <h2 className="sr">Latest updates</h2>
        {updates.length
          ? <div className="update-grid">{updates.map((u, i) => <UpdateCard key={u.id} update={u} lead={i === 0} />)}</div>
          : <div className="quiet"><p>The first update has not been published yet. Until then, our Facebook page carries day-to-day news.</p><a className="more" href={s.company.facebook_url} rel="noopener">Follow ANH on Facebook</a></div>}
      </div></section>
    </>
  );
}
