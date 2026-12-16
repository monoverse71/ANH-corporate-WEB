import { z } from "zod";
import type { Field } from "./modules";

const DRAWING = /^(\/drawings|drawings)\/[A-Za-z0-9._-]+(\/[A-Za-z0-9._-]+)?$/;
const PATH = /^(\/images|projects|employees|testimonials|updates|site)\/[A-Za-z0-9._-]+$/;

function rule(f: Field): z.ZodType {
  const missing = `${f.label} is required.`;
  switch (f.type) {
    case "text": case "textarea": case "suggest": {
      const s = z.string().trim().max(f.max, `${f.label} can be at most ${f.max} characters.`);
      return f.required ? s.min(1, missing) : f.nullable ? s.transform((v) => v || null) : s;
    }
    case "slug": return z.string().trim().max(f.max).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens.");
    case "url": {
      const ok = z.string().trim().max(500).refine((v) => !v || (URL.canParse(v) && v.startsWith("https://")), "Enter a full link starting with https://");
      return f.required ? ok.refine(Boolean, missing) : ok.transform((v) => v || null);
    }
    case "date": return z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date.");
    case "project": return z.union([z.uuid(), z.literal("").transform(() => null)]);
    case "select": return z.enum(f.options as [string, ...string[]], { error: missing });
    case "bool": return z.boolean();
    case "image": {
      const p = z.string().refine((v) => !v || PATH.test(v), "Choose an image from the library or upload one.");
      return f.required ? p.refine(Boolean, missing) : p;
    }
    case "gallery": return z.array(z.object({ path: z.string().regex(PATH), alt: z.string().trim().max(250) })).max(60);
    case "drawing": return z.object({
      path: z.string().regex(DRAWING).endsWith(".pdf"), size: z.number().int().positive(),
      pages: z.array(z.object({ src: z.string().regex(DRAWING), w: z.number().int().positive(), h: z.number().int().positive(), title: z.string().trim().max(120) })).min(1).max(200),
    }).nullable();
    case "lines": return z.array(z.string().trim().max(200)).max(f.max).transform((a) => a.filter(Boolean));
    case "rows": return z.array(z.object(Object.fromEntries(f.columns.map((c) => [c.name,
      z.string().trim().min(c.optional ? 0 : 1, `Fill in every ${c.label.toLowerCase()}, or remove the row.`).max(c.long ? 800 : 200)
        .refine((v) => c.name !== "levels" || /^(|[1-9]\d?)$/.test(v), "Number of floors must be a whole number from 1 to 99, or blank.")
        .refine((v) => c.name !== "href" || /^(\/(?!\/)|https:\/\/)/.test(v), "Links start with / or https://")])))).max(f.max);
  }
}

export function validate(fields: Field[], input: unknown) {
  const shape: Record<string, z.ZodType> = {};
  for (const f of fields) {
    shape[f.name] = rule(f);
    if (f.type === "image" && f.altField) shape[f.altField] = z.string().trim().max(250);
  }
  const r = z.object(shape).safeParse(input);
  if (r.success) return { data: r.data as Record<string, unknown> };
  const errors: Record<string, string> = {};
  for (const i of r.error.issues) errors[String(i.path[0])] ??= i.message;
  return { errors };
}
