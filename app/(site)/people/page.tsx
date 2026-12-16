import type { Metadata } from "next";
import { Leadership, PageHead, TeamGrid } from "@/components/ui";
import { getEmployees, getSettings } from "@/lib/content";

export const metadata: Metadata = {
  title: "Our People",
  description: "The leadership and team of Apon Niketon Holdings.",
  alternates: { canonical: "/people" },
};

export default async function People() {
  const [s, people] = await Promise.all([getSettings(), getEmployees()]);
  // Departments appear in the order their first member does, so display order controls both.
  const groups = Map.groupBy(people, (e) => e.department);
  return (
    <>
      <PageHead title="Our people" text="The people responsible for our work, presented by name and role." />
      <Leadership data={s.leadership} />
      <section className="people"><div className="wrap">
        {people.length === 0
          ? <div className="quiet"><h2>Team directory</h2><p>Team profiles are being prepared and will be published here by our office.</p></div>
          : [...groups].map(([dept, list]) => <div className="group" key={dept}><h2>{dept || "Our team"}</h2><TeamGrid employees={list.map((e) => ({ ...e, department: "" }))} /></div>)}
      </div></section>
    </>
  );
}
