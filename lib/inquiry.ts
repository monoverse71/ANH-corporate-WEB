"use server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from "./env";

export type InquiryState = { ok?: boolean; message?: string; errors?: Record<string, string>; values?: Record<string, string> };

const schema = z.object({
  name: z.string().trim().min(2, "Enter your full name.").max(120),
  email: z.union([z.literal(""), z.email("Enter a valid email address.").max(200)]),
  phone: z.string().trim().regex(/^$|^[0-9+() -]{6,40}$/, "Enter a valid phone number."),
  subject: z.string().trim().max(160),
  message: z.string().trim().min(10, "Write a short message, at least 10 characters.").max(4000),
}).refine((v) => v.email || v.phone, { path: ["phone"], message: "Add a phone number or an email so we can reply." });

export async function submitInquiry(_: InquiryState, form: FormData): Promise<InquiryState> {
  const values = Object.fromEntries(["name", "email", "phone", "subject", "message"].map((k) => [k, String(form.get(k) ?? "").trim()]));
  // Hidden field filled, or sent within two seconds of loading: a bot. Answer as normal, store nothing.
  if (form.get("website") || Date.now() - Number(form.get("opened_at") || 0) < 2000) return { ok: true };

  const parsed = schema.safeParse(values);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[String(i.path[0])] ??= i.message;
    return { errors, values };
  }
  if (!isSupabaseConfigured)
    return { values, message: "This form is not connected yet. Please call or message us on WhatsApp." };

  const { name, email, phone, subject, message } = parsed.data;
  const { error } = await createClient(supabaseUrl, supabaseAnonKey, { auth: { persistSession: false } })
    .rpc("submit_inquiry", { p_name: name, p_email: email, p_phone: phone, p_subject: subject, p_message: message });
  if (!error) return { ok: true };
  return {
    values,
    message: error.message.includes("rate_limited")
      ? "We already have your recent messages. Please call or message us on WhatsApp if it is urgent."
      : "Your message could not be sent. Please try again, or reach us by phone or WhatsApp.",
  };
}
