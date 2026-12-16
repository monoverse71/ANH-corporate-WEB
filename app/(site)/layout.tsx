import type { Metadata } from "next";
import "./site.css";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { JsonLd } from "@/components/json-ld";
import { getProjects, getSettings } from "@/lib/content";
import { siteUrl } from "@/lib/env";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const { seo, company } = await getSettings();
  return {
    title: { default: seo.title, template: `%s | ${company.name}` },
    description: seo.description,
    openGraph: { type: "website", siteName: company.name, locale: "en_US", images: [{ url: "/og.jpg", width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image" },
  };
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, projects] = await Promise.all([getSettings(), getProjects()]);
  const { company } = settings;
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <SiteHeader nav={settings.navigation} company={company} />
      <main id="main">{children}</main>
      <SiteFooter settings={settings} projects={projects.filter((p) => p.is_active && p.has_detail_page)} />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "Organization", name: company.name, alternateName: "ANH",
        slogan: company.slogan, url: siteUrl, logo: `${siteUrl}/brand/anh-logo-official.jpg`,
        email: company.email, telephone: company.mobile, areaServed: company.service_area,
        address: { "@type": "PostalAddress", streetAddress: "37, Station Road, Kazi Tower, Level 6D, Sadar", addressLocality: "Mymensingh", postalCode: "2200", addressCountry: "BD" },
        sameAs: [company.facebook_url],
      }} />
    </>
  );
}
