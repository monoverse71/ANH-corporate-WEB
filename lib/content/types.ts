export type Translations = Partial<Record<"bn", Record<string, string>>>;
export type Spec = { label: string; value: string };
export type FloorBand = { floors: string; usage: string; detail: string; levels: string };
/** An original drawing set: the untouched PDF, plus one light picture per page for quick display. */
export type Drawing = { path: string; size: number; pages: { src: string; w: number; h: number; title: string }[] };
export type MediaItem = { path: string; alt: string };

export type Project = {
  id: string; slug: string; name: string;
  category: string | null; status: string | null; location: string | null;
  summary: string; overview: string;
  cover_path: string | null; cover_alt: string;
  specifications: Spec[]; features: string[];
  land_area: string | null; total_area: string | null; total_floors: string | null;
  commercial_floors: string | null; residential_floors: string | null;
  units_per_floor: string | null; total_units: string | null; unit_size: string | null;
  floor_usage: FloorBand[]; progress_note: string | null; expected_completion: string | null; drawing: Drawing | null; map_url: string | null;
  has_detail_page: boolean; is_featured: boolean; is_active: boolean; sort_order: number;
  translations: Translations;
  gallery: MediaItem[];
};
export type Employee = {
  id: string; full_name: string; designation: string; department: string; bio: string;
  photo_path: string | null; sort_order: number; translations: Translations;
};
export type Testimonial = {
  id: string; client_name: string; designation: string; organization: string; category: string;
  quote: string; portrait_path: string | null; video_url: string | null; is_featured: boolean;
  translations: Translations;
};
export type Recognition = { id: string; kind: "partner" | "media"; title: string; logo_path: string | null; link_url: string | null };
export type Update = {
  id: string; slug: string; title: string; category: string; body: string;
  cover_path: string | null; cover_alt: string; video_url: string | null;
  project_id: string | null; published_on: string; translations: Translations;
  media: MediaItem[];
};
export type TitledText = { title: string; text: string };

export type Settings = {
  company: {
    name: string; slogan: string; address: string; mobile: string; whatsapp: string; email: string;
    service_area: string; facebook_url: string; map_url: string;
  };
  seo: { title: string; description: string };
  hero: { eyebrow: string; headline: string; text: string; image_path: string; image_alt: string; primary_label: string; secondary_label: string };
  introduction: { headline: string; lead: string; body: string };
  principles: { headline: string; items: TitledText[] };
  approach: { headline: string; text: string; items: TitledText[] };
  leadership: { name: string; title: string; intro: string; photo_path: string; profile_url: string; cta_label: string };
  /** Headlines of the homepage chapters that have no section of their own elsewhere. */
  experience: { projects_headline: string; projects_text: string; rooms_headline: string; rooms_text: string; closing_headline: string; closing_text: string };
  navigation: { items: { label: string; href: string }[]; cta_label: string };
  footer: { intro: string };
};
