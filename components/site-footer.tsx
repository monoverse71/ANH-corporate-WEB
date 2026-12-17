import Link from "next/link";
import type { Project, Settings } from "@/lib/content/types";
import { telHref, waHref } from "@/lib/format";
import { Lockup, Mark } from "./brand";
import { Lines } from "./ui";

export function SiteFooter({ settings, projects }: { settings: Settings; projects: Project[] }) {
  const { company, navigation, footer, leadership } = settings;
  return (
    <footer className="site-footer">
      <Mark className="ghost-mark" />
      {company.slogan && <p className="wrap foot-sign"><Lines text={company.slogan} /></p>}
      <div className="wrap foot-grid">
        <div className="foot-brand">
          <Lockup name={company.name} />
          <p>{footer.intro}</p>
        </div>
        <nav aria-label="Footer"><h2>Company</h2><ul>
          {navigation.items.map((i) => <li key={i.href}><Link href={i.href}>{i.label}</Link></li>)}
        </ul></nav>
        <nav aria-label="Projects"><h2>Projects</h2><ul>
          {projects.map((p) => <li key={p.slug}><Link href={`/projects/${p.slug}`}>{p.name}</Link></li>)}
        </ul></nav>
        <div><h2>Contact</h2><ul>
          <li><a href={telHref(company.mobile)}>{company.mobile}</a></li>
          <li><a href={waHref(company.whatsapp)}>WhatsApp {company.whatsapp}</a></li>
          <li><a href={`mailto:${company.email}`}>{company.email}</a></li>
          <li>{company.address}</li>
        </ul></div>
      </div>
      <div className="wrap foot-end">
        <p>© {new Date().getFullYear()} {company.name}. All rights reserved.</p>
        <p><a href={company.facebook_url} rel="noopener">Facebook</a><a href={leadership.profile_url} rel="noopener">Founder &amp; Chairman&apos;s website</a></p>
      </div>
    </footer>
  );
}
