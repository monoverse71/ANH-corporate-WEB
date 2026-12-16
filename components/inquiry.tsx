"use client";
import { useActionState, useState } from "react";
import { submitInquiry, type InquiryState } from "@/lib/inquiry";

export function InquiryForm({ subjects, selected }: { subjects: string[]; selected?: string }) {
  const [state, action, pending] = useActionState<InquiryState, FormData>(submitInquiry, {});
  const [openedAt] = useState(() => Date.now());
  if (state.ok)
    return <div className="form-done" role="status"><h3>Thank you. Your inquiry has been received.</h3><p>Our office will respond using the contact details you gave.</p></div>;
  const v = state.values ?? {};
  const err = (k: string) => state.errors?.[k];
  const field = (k: string) => ({ id: `q-${k}`, name: k, defaultValue: v[k], "aria-invalid": err(k) ? true : undefined, "aria-describedby": err(k) ? `q-${k}-e` : undefined });
  const note = (k: string) => err(k) && <em id={`q-${k}-e`}>{err(k)}</em>;
  return (
    <form className="inquiry" action={action} noValidate key={JSON.stringify(state.values ?? "")}>
      <label htmlFor="q-name">Full name<input {...field("name")} autoComplete="name" required maxLength={120} />{note("name")}</label>
      <label htmlFor="q-phone">Phone<input {...field("phone")} type="tel" autoComplete="tel" maxLength={40} />{note("phone")}</label>
      <label htmlFor="q-email">Email<input {...field("email")} type="email" autoComplete="email" maxLength={200} />{note("email")}</label>
      <label htmlFor="q-subject">Regarding
        <select {...field("subject")} defaultValue={v.subject ?? selected ?? "General inquiry"}>
          {["General inquiry", ...subjects, "Land or partnership proposal"].map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
      <label htmlFor="q-message" className="full">Message<textarea {...field("message")} rows={5} required maxLength={4000} />{note("message")}</label>
      <label className="trap" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      <input type="hidden" name="opened_at" value={openedAt} suppressHydrationWarning />
      <div className="full submit">
        <button className="btn" disabled={pending}>{pending ? "Sending…" : "Send inquiry"}</button>
        <p>Your details are used only to answer your inquiry. They are never published.</p>
      </div>
      {state.message && <p className="full form-error" role="alert">{state.message}</p>}
    </form>
  );
}
