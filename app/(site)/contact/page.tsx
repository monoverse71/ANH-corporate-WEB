import type { Metadata } from "next";
import { ContactBlock } from "@/components/contact";
import { getProjects, getSettings } from "@/lib/content";

export const metadata: Metadata = {
  title: "Contact",
  description: "Call, message or visit the corporate office of Apon Niketon Holdings at Kazi Tower, Station Road, Mymensingh.",
  alternates: { canonical: "/contact" },
};

export default async function Contact() {
  const [s, projects] = await Promise.all([getSettings(), getProjects()]);
  return (
    <ContactBlock company={s.company} subjects={projects.filter((p) => p.has_detail_page).map((p) => p.name)}>
      <h1>Get in touch</h1>
      <p>Reach our corporate office directly, or send an inquiry and the right person will reply. We serve {s.company.service_area}.</p>
    </ContactBlock>
  );
}
