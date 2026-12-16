export const PERMISSIONS = {
  projects: "Projects", employees: "Employees", testimonials: "Testimonials, partners and media coverage",
  updates: "Corporate updates", media: "Media library (edit and delete)", inquiries: "Contact inquiries",
  site_content: "Page copy, navigation and footer", settings: "Website settings",
} as const;
export type Permission = keyof typeof PERMISSIONS;
export type Admin = { id: string; email: string; name: string; isSuper: boolean; permissions: Permission[] };
export const can = (a: Admin, p: Permission) => a.isSuper || a.permissions.includes(p);
