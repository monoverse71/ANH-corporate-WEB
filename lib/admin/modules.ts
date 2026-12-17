import type { Permission } from "./permissions";

/** One description per content type. Lists, forms, validation and saving are all derived from it. */
type Base = { name: string; label: string; help?: string; required?: boolean; /** starts a new titled part of the form */ section?: string };
export type Field =
  | (Base & { type: "text" | "textarea" | "slug"; max: number; nullable?: boolean; from?: string })
  | (Base & { type: "url" | "date" | "project" })
  | (Base & { type: "select"; options: readonly string[] })
  | (Base & { type: "suggest"; options: readonly string[]; max: number; nullable?: boolean })
  | (Base & { type: "bool" })
  | (Base & { type: "image"; folder: Folder; altField?: string })
  | (Base & { type: "gallery"; folder: Folder; table: string; foreignKey: string; video?: boolean })
  /** An original PDF with its page pictures. Only super admins may change it; the database enforces this too. */
  | (Base & { type: "drawing" })
  | (Base & { type: "lines"; max: number })
  | (Base & { type: "rows"; columns: { name: string; label: string; long?: boolean; optional?: boolean }[]; max: number });
export type Folder = "drawings" | "projects" | "employees" | "testimonials" | "updates" | "site";
export type Values = Record<string, unknown>;

export type Module = {
  key: string; table: string; permission: Permission;
  title: string; singular: string; intro: string;
  titleField: string; subtitle: string[]; imageField?: string;
  featured?: boolean; active?: boolean; orderBy: "sort_order" | "published_on"; tag?: string;
  publicPath?: (row: Values) => string | null;
  fields: Field[];
};

const CLIENT_CATEGORIES = ["Corporate Client", "Business Partner", "Investor", "Landowner", "Professional Client"] as const;
const published: Field = { name: "is_published", label: "Published on the website", type: "bool" };

export const MODULES: Record<string, Module> = {
  projects: {
    key: "projects", table: "projects", permission: "projects", title: "Projects", singular: "project",
    intro: "Active projects lead the website. Every other published project stays in the general portfolio list. Blank details are never shown to visitors.",
    titleField: "name", subtitle: ["status", "location"], imageField: "cover_path", featured: true, active: true, orderBy: "sort_order",
    publicPath: (r) => (r.has_detail_page ? `/projects/${r.slug}` : "/projects"),
    fields: [
      { name: "name", label: "Project name", type: "text", max: 120, required: true },
      { name: "slug", label: "Web address", type: "slug", max: 80, required: true, from: "name", help: "Changing this later breaks existing links to the project." },
      { name: "category", label: "Project type", type: "suggest", max: 80, nullable: true, options: ["Residential", "Commercial", "Mixed use: residential and commercial"], help: "Leave any detail blank until it is confirmed. Visitors see only what is filled in." },
      { name: "summary", label: "Short description", type: "textarea", max: 400, required: true },
      { name: "overview", label: "Project description", type: "textarea", max: 8000, help: "Leave an empty line between paragraphs." },
      { name: "land_area", label: "Land area", type: "text", max: 120, nullable: true, section: "Land and building", help: "Write the unit too, for example 12 Katha." },
      { name: "total_area", label: "Total area", type: "text", max: 120, nullable: true },
      { name: "total_floors", label: "Building height", type: "text", max: 120, nullable: true, help: "For example 16 Floors, or Ground + 12 Floors + Rooftop." },
      { name: "commercial_floors", label: "Commercial floors", type: "text", max: 120, nullable: true },
      { name: "residential_floors", label: "Residential floors", type: "text", max: 120, nullable: true },
      { name: "floor_usage", label: "Floor usage, from the top down", type: "rows", max: 12, help: "This draws the building on the project page. Number of floors sets how tall each part is drawn, and can be left blank.",
        columns: [{ name: "floors", label: "Floors" }, { name: "usage", label: "Use" }, { name: "detail", label: "Detail", optional: true }, { name: "levels", label: "Number of floors", optional: true }] },
      { name: "units_per_floor", label: "Units per floor", type: "text", max: 120, nullable: true, section: "Units" },
      { name: "total_units", label: "Total units", type: "text", max: 160, nullable: true },
      { name: "unit_size", label: "Unit size", type: "text", max: 160, nullable: true, help: "Write the unit too, for example 1,456 sq ft each." },
      { name: "specifications", label: "Other specifications", type: "rows", max: 40, columns: [{ name: "label", label: "Label" }, { name: "value", label: "Value" }], help: "For example lifts, bedrooms or the developer. Confirmed details only." },
      { name: "features", label: "Amenities", type: "lines", max: 40, help: "One per line. Confirmed items only." },
      { name: "location", label: "Location", type: "textarea", max: 200, nullable: true, section: "Location and progress" },
      { name: "map_url", label: "Google Maps link (optional)", type: "url", help: "Open the exact place in Google Maps, choose Share, and paste the link." },
      { name: "status", label: "Construction status", type: "suggest", max: 80, nullable: true, options: ["Upcoming", "Ongoing", "Completed"] },
      { name: "expected_completion", label: "Expected completion (optional)", type: "text", max: 60, nullable: true, help: "For example 2028." },
      { name: "progress_note", label: "Progress note (optional)", type: "textarea", max: 600, nullable: true, help: "A sentence or two on where construction stands. Detailed news belongs in Corporate updates." },
      { name: "cover_path", label: "Cover image", type: "image", folder: "projects", altField: "cover_alt", section: "Images", help: "Use building images approved for the public." },
      { name: "gallery", label: "Gallery", type: "gallery", folder: "projects", table: "project_gallery", foreignKey: "project_id" },
      { name: "drawing", label: "Architectural PDF", type: "drawing", section: "Architectural plans and building drawings", help: "Visitors can read and download this file, including everything written on it. Without a file, the section is not shown." },
      { name: "is_active", label: "Active project", type: "bool" },
      { name: "has_detail_page", label: "Has its own detail page", type: "bool" },
      { name: "is_featured", label: "Featured on the homepage", type: "bool" },
      published,
    ],
  },
  employees: {
    key: "employees", table: "employees", permission: "employees", title: "Employees", singular: "employee",
    intro: "Published profiles are visible to everyone on Our People. Unpublished profiles stay private.",
    titleField: "full_name", subtitle: ["designation", "department"], imageField: "photo_path", orderBy: "sort_order",
    publicPath: () => "/people",
    fields: [
      { name: "full_name", label: "Full name", type: "text", max: 120, required: true },
      { name: "designation", label: "Designation", type: "text", max: 120, required: true },
      { name: "department", label: "Department", type: "text", max: 120, help: "People with the same department are shown together." },
      { name: "photo_path", label: "Professional photograph", type: "image", folder: "employees" },
      { name: "bio", label: "Short introduction (optional)", type: "textarea", max: 1200 },
      published,
    ],
  },
  testimonials: {
    key: "testimonials", table: "testimonials", permission: "testimonials", title: "Client testimonials", singular: "testimonial",
    intro: "A testimonial can be published only after the client's permission is recorded.",
    titleField: "client_name", subtitle: ["designation", "organization"], imageField: "portrait_path", featured: true, orderBy: "sort_order",
    publicPath: () => "/about",
    fields: [
      { name: "client_name", label: "Client's full name", type: "text", max: 120, required: true },
      { name: "designation", label: "Professional designation", type: "text", max: 120 },
      { name: "organization", label: "Organization", type: "text", max: 160 },
      { name: "category", label: "Client category", type: "select", options: CLIENT_CATEGORIES, required: true },
      { name: "quote", label: "Testimonial", type: "textarea", max: 1500, required: true, help: "Use the client's own words." },
      { name: "portrait_path", label: "Portrait", type: "image", folder: "testimonials" },
      { name: "video_url", label: "Video link (optional)", type: "url", help: "A YouTube link plays on the page. For an uploaded video, copy its link from the Media library." },
      { name: "permission_confirmed", label: "The client has agreed to their name, words and photograph being published", type: "bool" },
      { name: "is_featured", label: "Featured on the homepage", type: "bool" },
      published,
    ],
  },
  recognition: {
    key: "recognition", table: "recognition_items", permission: "testimonials", title: "Partners and media", singular: "entry",
    intro: "These sections stay hidden on the website until at least one entry is published.",
    titleField: "title", subtitle: ["kind"], imageField: "logo_path", orderBy: "sort_order", tag: "Partners",
    publicPath: () => "/about",
    fields: [
      { name: "kind", label: "Type", type: "select", options: ["partner", "media"], required: true },
      { name: "title", label: "Name or headline", type: "text", max: 200, required: true },
      { name: "logo_path", label: "Logo", type: "image", folder: "testimonials" },
      { name: "link_url", label: "Link (optional)", type: "url" },
      { name: "permission_confirmed", label: "We have permission to show this name and logo", type: "bool" },
      published,
    ],
  },
  updates: {
    key: "updates", table: "corporate_updates", permission: "updates", title: "Corporate updates", singular: "update",
    intro: "Save as a draft by leaving it unpublished. A published update with a future date appears on that day.",
    titleField: "title", subtitle: ["category", "published_on"], imageField: "cover_path", orderBy: "published_on",
    publicPath: (r) => `/updates/${r.slug}`,
    fields: [
      { name: "title", label: "Title", type: "text", max: 180, required: true },
      { name: "slug", label: "Web address", type: "slug", max: 100, required: true, from: "title" },
      { name: "category", label: "Category", type: "suggest", max: 60, required: true, options: ["Construction progress", "Site visit", "Corporate meeting", "Planning and development", "Official announcement", "Event or milestone"] },
      { name: "published_on", label: "Date", type: "date", required: true },
      { name: "project_id", label: "Related project (optional)", type: "project", help: "The update also appears on that project's page." },
      { name: "cover_path", label: "Cover image", type: "image", folder: "updates", altField: "cover_alt" },
      { name: "body", label: "Description", type: "textarea", max: 20000, required: true, help: "Leave an empty line between paragraphs." },
      { name: "media", label: "Photos and videos", type: "gallery", folder: "updates", table: "update_media", foreignKey: "update_id", video: true },
      { name: "video_url", label: "YouTube link (optional)", type: "url" },
      published,
    ],
  },
};

export type SettingGroup = { key: string; title: string; help?: string; fields: Field[] };
const titled = (name: string, label: string): Field => ({ name, label, type: "rows", max: 8, columns: [{ name: "title", label: "Title" }, { name: "text", label: "Text", long: true }] });

export const CONTENT_GROUPS: SettingGroup[] = [
  { key: "hero", title: "Homepage hero", fields: [
    { name: "eyebrow", label: "Small line above the headline", type: "text", max: 60 },
    { name: "headline", label: "Headline", type: "textarea", max: 120, required: true, help: "Each line break starts a new line." },
    { name: "text", label: "Supporting text", type: "textarea", max: 300 },
    { name: "image_path", label: "Background image", type: "image", folder: "site", altField: "image_alt", required: true },
    { name: "primary_label", label: "First button", type: "text", max: 40, required: true },
    { name: "secondary_label", label: "Second button", type: "text", max: 40, required: true } ] },
  { key: "introduction", title: "Company introduction", fields: [
    { name: "headline", label: "Headline", type: "text", max: 160, required: true },
    { name: "lead", label: "Opening sentence", type: "textarea", max: 400 },
    { name: "body", label: "Text", type: "textarea", max: 3000 } ] },
  { key: "principles", title: "How we work (About page)", fields: [{ name: "headline", label: "Headline", type: "text", max: 160 }, titled("items", "Principles")] },
  { key: "approach", title: "Corporate approach", fields: [
    { name: "headline", label: "Headline", type: "text", max: 160 }, { name: "text", label: "Text", type: "textarea", max: 400 }, titled("items", "Values")] },
  { key: "leadership", title: "Leadership", help: "Use only information the Founder & Chairman's office has confirmed. His official designation is: Founder & Chairman, Apon Niketon Holdings.", fields: [
    { name: "name", label: "Name", type: "text", max: 120, required: true },
    { name: "title", label: "Title", type: "text", max: 160, required: true },
    { name: "intro", label: "Introduction", type: "textarea", max: 2000 },
    { name: "photo_path", label: "Official photograph", type: "image", folder: "site" },
    { name: "profile_url", label: "Profile website", type: "url", required: true },
    { name: "cta_label", label: "Button label", type: "text", max: 60, required: true } ] },
  { key: "experience", title: "Homepage chapters", help: "Headlines between the homepage chapters. The projects themselves are edited under Projects.", fields: [
    { name: "projects_headline", label: "Projects: headline", type: "text", max: 90, required: true },
    { name: "projects_text", label: "Projects: text", type: "textarea", max: 300 },
    { name: "rooms_headline", label: "Architecture and lifestyle: headline", type: "text", max: 90, required: true },
    { name: "rooms_text", label: "Architecture and lifestyle: text", type: "textarea", max: 300 },
    { name: "closing_headline", label: "Closing: headline", type: "text", max: 90, required: true },
    { name: "closing_text", label: "Closing: text above the contact details", type: "textarea", max: 300 } ] },
  { key: "navigation", title: "Navigation", help: "Links within the site start with a slash, for example /projects.", fields: [
    { name: "items", label: "Menu items", type: "rows", max: 8, columns: [{ name: "label", label: "Label" }, { name: "href", label: "Link" }] },
    { name: "cta_label", label: "Button label", type: "text", max: 40, required: true } ] },
  { key: "footer", title: "Footer", fields: [{ name: "intro", label: "Short introduction", type: "textarea", max: 400 }] },
];
export const SETTINGS_GROUPS: SettingGroup[] = [
  { key: "company", title: "Company details", help: "Shown across the website and in search results.", fields: [
    { name: "name", label: "Company name", type: "text", max: 120, required: true },
    { name: "slogan", label: "Slogan", type: "text", max: 120 },
    { name: "address", label: "Office address", type: "textarea", max: 300, required: true },
    { name: "mobile", label: "Official mobile", type: "text", max: 40, required: true },
    { name: "whatsapp", label: "Official WhatsApp", type: "text", max: 40, required: true },
    { name: "email", label: "Official email", type: "text", max: 200, required: true },
    { name: "service_area", label: "Service area", type: "text", max: 120 },
    { name: "facebook_url", label: "Facebook page", type: "url", required: true },
    { name: "map_url", label: "Google Maps link", type: "url", required: true } ] },
  { key: "seo", title: "Search engines", fields: [
    { name: "title", label: "Homepage title", type: "text", max: 70, required: true },
    { name: "description", label: "Homepage description", type: "textarea", max: 180, required: true } ] },
];
