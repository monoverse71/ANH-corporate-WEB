import type { Settings } from "@/lib/content/types";
import { telHref, waHref } from "@/lib/format";
import { InquiryForm } from "./inquiry";

export function ContactBlock({ company, subjects, selected, children }: { company: Settings["company"]; subjects: string[]; selected?: string; children?: React.ReactNode }) {
  return (
    <section className="contact" id="inquiry">
      <div className="wrap">
        <div className="contact-info">
          {children}
          <dl>
            <div><dt>Mobile</dt><dd><a href={telHref(company.mobile)}>{company.mobile}</a></dd></div>
            <div><dt>WhatsApp</dt><dd><a href={waHref(company.whatsapp)}>{company.whatsapp}</a></dd></div>
            <div><dt>Email</dt><dd><a href={`mailto:${company.email}`}>{company.email}</a></dd></div>
            <div><dt>Corporate office</dt><dd>{company.address}<br /><a className="more" href={company.map_url} rel="noopener">Open in Google Maps</a></dd></div>
          </dl>
        </div>
        <InquiryForm subjects={subjects} selected={selected} />
      </div>
    </section>
  );
}
