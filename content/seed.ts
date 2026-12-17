// Starting content, shown until Supabase is connected. After that, the dashboard owns the copy.
// The same project details are in supabase/migrations (0004, 0006, 0008 and 0009).
import type { Project, Settings } from "../lib/content/types";
import drawings from "./drawings.json";

export const settings: Settings = {
  company: {
    name: "Apon Niketon Holdings",
    slogan: "Quality. Trust. Excellence.",
    address: "37, Station Road, Kazi Tower, Level 6D, Sadar, Mymensingh, Bangladesh, 2200",
    mobile: "+880 1331-110077",
    whatsapp: "+880 1336-005544",
    email: "aponniketonholdings@gmail.com",
    service_area: "Mymensingh, Bangladesh",
    facebook_url: "https://www.facebook.com/profile.php?id=61592000484182",
    map_url: "https://www.google.com/maps/search/?api=1&query=Kazi+Tower%2C+37+Station+Road%2C+Mymensingh+2200%2C+Bangladesh",
  },
  seo: {
    title: "Apon Niketon Holdings | Real estate development in Mymensingh",
    description: "Apon Niketon Holdings is a real estate development company in Mymensingh, Bangladesh. See our projects, our people and the latest from our sites.",
  },
  hero: {
    eyebrow: "APON NIKETON HOLDINGS",
    headline: "Building Trust.\nShaping Tomorrow.",
    text: "Creating thoughtfully designed spaces and meaningful developments through a commitment to quality, integrity, and excellence.",
    image_path: "/images/brahmaputra-arch-lake-view.webp",
    image_alt: "Aerial view of Brahmaputra Arch Lake View at dusk, its lit buildings set around planted courts",
    primary_label: "Explore Our Projects",
    secondary_label: "Discover ANH",
  },
  introduction: {
    headline: "More Than Buildings. A Commitment to Better Living.",
    lead: "Apon Niketon Holdings is a real estate development company based in Mymensingh, working across residential and commercial property.",
    body: "Our work begins long before construction, with the land, the people who own it, and the families and businesses who will one day use what we build.\n\nWe aim to plan carefully, speak plainly about what is confirmed, and stay reachable once the paperwork is signed. A building is judged over decades, and so is the company behind it.",
  },
  principles: {
    headline: "How we work, from land to handover",
    items: [
      { title: "Quality-driven development", text: "Design, materials and workmanship are reviewed as one question: will this still serve its owners well in the years after handover?" },
      { title: "Responsible planning", text: "Light, air, access and the surrounding neighbourhood are considered at the drawing stage, when they can still shape the building." },
      { title: "Long-term value", text: "We favour sound layouts and lasting finishes over features that look good only on opening day." },
      { title: "Client relationships", text: "Clients, landowners and partners deal with named people at our office, and can reach them by phone, message or in person." },
      { title: "Trust and transparency", text: "We share project information once it is confirmed, and we say so plainly when it is not." },
    ],
  },
  approach: {
    headline: "Four standards we hold every project to",
    text: "They guide what we agree to build, how we build it, and what we tell the people who rely on us.",
    items: [
      { title: "Quality in Every Detail", text: "From structure to switch plate, the parts nobody photographs receive the same attention as the ones everybody sees." },
      { title: "Trust Through Transparency", text: "Clear documents, confirmed facts and straight answers, for clients, landowners and partners alike." },
      { title: "Excellence in Execution", text: "A good drawing is only a promise. Supervision, sequence and discipline on site are how we keep it." },
      { title: "Vision for Tomorrow", text: "We build for the Mymensingh of the next generation, with room for its families and businesses to grow." },
    ],
  },
  leadership: {
    name: "Raihan Bin Sumon",
    title: "Founder & Chairman, Apon Niketon Holdings",
    intro: "Raihan Bin Sumon leads Apon Niketon Holdings and its residential and commercial real estate development in Mymensingh. His official website presents his work and the organizations he leads.",
    photo_path: "",
    profile_url: "https://www.raihanbinsumon.info/",
    cta_label: "Visit the Official Profile",
  },
  experience: {
    projects_headline: "Every address has its own light.",
    projects_text: "Dusk over the courts, a clear morning, deep night, the last violet hour. Meet our active projects, each in the light it was pictured in.",
    rooms_headline: "From the drawing board to the rooftop",
    rooms_text: "Look closer at how a building is planned, shaped and lived in. Select a point on a picture to see what it shows.",
    closing_headline: "Come and see what we are building.",
    closing_text: "For project information, land proposals or partnership discussions, call, message or write to us.",
  },
  navigation: {
    items: [
      { label: "Home", href: "/" },
      { label: "About ANH", href: "/about" },
      { label: "Projects", href: "/projects" },
      { label: "Our People", href: "/people" },
      { label: "Updates", href: "/updates" },
      { label: "Contact", href: "/contact" },
    ],
    cta_label: "Get in Touch",
  },
  footer: { intro: "A real estate development company in Mymensingh, building residential and commercial addresses with care for the people who will use them." },
};

const base = {
  has_detail_page: true, is_featured: true, is_active: true, translations: {},
  total_area: null, commercial_floors: null, residential_floors: null, units_per_floor: null, unit_size: null,
  progress_note: null, map_url: null, expected_completion: null, drawing: null,
};
const developer = { label: "Developer", value: "Apon Niketon Holdings" };

// Printed in ANH's brochure as the common facilities of its Mymensingh projects.
const brochureFacilities = [
  "Car parking", "Lifts", "24-hour generator", "Uninterrupted water supply", "Modern fire safety system", "24-hour CCTV monitoring",
  "Security staff", "Emergency stairs", "Electricity connection", "Waste management", "Round-the-clock maintenance",
];
const threeBedroom = [
  { label: "Bedrooms", value: "3, including a master bedroom" }, { label: "Bathrooms", value: "3" }, { label: "Verandas", value: "2" },
  { label: "Living space", value: "Living, dining and kitchen" },
];

// Figures approved by ANH on 16 December 2026. Details the approval left open come from ANH's brochure.
export const projects: Project[] = [
  {
    ...base, id: "a0000000-0000-4000-8000-000000000003", slug: "brahmaputra-arch-lake-view", name: "Brahmaputra Arch Lake View", sort_order: 10,
    category: "Mixed-Use Residential & Commercial", status: "Upcoming", location: "Bridge Mor, opposite Royal Media College, Mymensingh",
    summary: "A family of buildings raised above a lively street frontage, arranged around planted courts.",
    overview: "Brahmaputra Arch Lake View is planned as a place rather than a single building. Separate blocks stand around landscaped courts, raised above a continuous frontage that meets the street.\n\nAt the corner, the frontage opens into a paved forecourt with trees, giving the development a public face and a clear point of arrival.",
    cover_path: "/images/brahmaputra-arch-lake-view-detail.webp", cover_alt: "The corner of Brahmaputra Arch Lake View at dusk, with lit frontage, forecourt trees and planted courts above",
    drawing: drawings["brahmaputra-arch-lake-view"],
    land_area: "120 Decimal", total_floors: "20 Floors", commercial_floors: "Ground to 6th Floor", residential_floors: "Above the 6th Floor",
    total_units: "390 residential, 269 commercial", unit_size: "1,456 sq ft residential",
    floor_usage: [
      { floors: "Above the 6th Floor", usage: "Residential", detail: "390 apartments in total", levels: "" },
      { floors: "1st–6th Floor", usage: "Commercial", detail: "39 units on each floor", levels: "6" },
      { floors: "Ground Floor", usage: "Commercial", detail: "35 units", levels: "1" },
    ],
    specifications: [developer, { label: "Commercial unit size", value: "1,000 sq ft" }, { label: "Lifts", value: "12 residential, 6 commercial" }, ...threeBedroom],
    features: brochureFacilities,
    gallery: [{ path: "/images/brahmaputra-arch-lake-view.webp", alt: "Aerial view of the full Brahmaputra Arch Lake View development at dusk" }],
  },
  {
    ...base, id: "a0000000-0000-4000-8000-000000000002", slug: "maskanda-garden-city", name: "Maskanda Garden City", sort_order: 20,
    category: "Residential", status: "Ongoing", location: "285 Gongsar Moor, Ward No. 15, Maskanda, Mymensingh",
    summary: "White vertical piers, timber-toned screens and glass balconies give this address a calm, ordered face.",
    overview: "Maskanda Garden City is composed around strong white verticals that run the full height of the facade. Between them, timber-toned screens and glass-fronted balconies soften the light and add privacy.\n\nPlanting appears throughout: along the boundary, on the balconies, and beneath the open pergola that crowns the roofline.",
    cover_path: "/images/maskanda-garden-city.webp", cover_alt: "Maskanda Garden City by day, a white facade with glass balconies, timber screens and planting",
    land_area: "28 Decimal", total_floors: "16 Floors", units_per_floor: "8", total_units: "120 residential", unit_size: "1,524 sq ft", expected_completion: "2028",
    floor_usage: [
      { floors: "Rooftop", usage: "Special rooftop planned", detail: "", levels: "1" },
      { floors: "Upper floors", usage: "Residential", detail: "8 apartments on each floor", levels: "" },
      { floors: "Ground Floor", usage: "Parking", detail: "", levels: "1" },
    ],
    specifications: [developer, { label: "Parking", value: "Ground Floor" }, { label: "Lifts", value: "4" }, { label: "Rooftop", value: "Special Rooftop Planned" }, ...threeBedroom],
    features: ["CCTV Surveillance", "Security", "Fire Protection", "Generator", "Parking", "Rooftop", "Garden", "Prayer Space", "Children's Playground", "Swimming Pool", "Walking Area"],
    gallery: [
      { path: "/images/maskanda-garden-city.webp", alt: "The full street facade of Maskanda Garden City" },
      { path: "/images/maskanda-garden-city-roofline.webp", alt: "Upper balconies and planted roofline of Maskanda Garden City" },
      { path: "/images/maskanda-garden-city-entrance.webp", alt: "The gated entrance and lower floors of Maskanda Garden City" },
    ],
  },
  {
    ...base, id: "a0000000-0000-4000-8000-000000000001", slug: "bonoful-tower", name: "Bonoful Tower", sort_order: 30,
    category: "Residential", status: "Ongoing", location: "Baghmara, in front of the Jame Masjid, Mymensingh",
    summary: "A slender tower in red brick and pale concrete, with planted balconies and a garden-lined entrance.",
    overview: "Bonoful Tower pairs two slim volumes, one in warm red brick and one in pale concrete, joined by a recessed centre line that gives the building its height and lightness.\n\nBalconies carry planting up the facade, and the entrance is set back behind a landscaped edge, so arriving home begins before the front door.",
    cover_path: "/images/bonoful-tower.webp", cover_alt: "Bonoful Tower at night, a slim brick and concrete tower with lit, planted balconies",
    drawing: drawings["bonoful-tower"],
    land_area: "12.49 Decimal", total_floors: "16 Floors", units_per_floor: "4", total_units: "60 residential", unit_size: "1,360 sq ft",
    floor_usage: [
      { floors: "Upper floors", usage: "Residential", detail: "4 apartments on each floor", levels: "" },
      { floors: "Ground Floor", usage: "Parking", detail: "Car parking and building services", levels: "1" },
    ],
    specifications: [developer, { label: "Lifts", value: "2" }, ...threeBedroom], features: brochureFacilities,
    gallery: [
      { path: "/images/bonoful-tower.webp", alt: "Bonoful Tower at night, seen from the street" },
      { path: "/images/bonoful-tower-facade.webp", alt: "Planted balconies and brickwork on the upper floors of Bonoful Tower" },
      { path: "/images/bonoful-tower-entrance.webp", alt: "The lit, landscaped entrance of Bonoful Tower" },
    ],
  },
  {
    ...base, id: "a0000000-0000-4000-8000-000000000004", slug: "maison-one", name: "Maison One", sort_order: 40,
    category: "Residential Project", status: null,
    location: "Block-A, Plots 19 & 21, Asian City, Adjacent to Dhaka 100-Feet Road, near Northern University and Hazrat Shahjalal International Airport",
    summary: "Layered balconies and warm timber tones rise above a stone-framed base that opens to the street.",
    overview: "Maison One is designed in two parts. A broad, stone-framed base with tall glazing addresses the street, and above it the building steps back into layered balconies, dark piers and timber-toned screens.\n\nAt dusk the facade is drawn in light, with the frame, the screens and the planted terraces each reading clearly.",
    cover_path: "/images/maison-one.webp", cover_alt: "Maison One at dusk, layered lit balconies above a stone-framed, glazed base",
    drawing: drawings["maison-one"],
    land_area: "12 Katha", total_area: "8,640 sq ft", total_floors: "Ground + 12 Floors + Rooftop",
    commercial_floors: "Ground Floor to 3rd Floor", residential_floors: "4th Floor to 12th Floor (9 floors)",
    units_per_floor: "4 residential", total_units: "36 residential", unit_size: "1,456 sq ft each",
    floor_usage: [
      { floors: "Rooftop", usage: "Shared rooftop", detail: "Sky garden, community space, prayer room and sitting area", levels: "1" },
      { floors: "4th–12th Floor", usage: "Residential", detail: "4 apartments on each floor", levels: "9" },
      { floors: "Ground–3rd Floor", usage: "Commercial", detail: "No residential units", levels: "4" },
    ],
    specifications: [developer],
    features: ["Rooftop sky garden", "Community space", "Prayer room", "Sitting area"],
    gallery: [
      { path: "/images/maison-one-dusk.webp", alt: "Maison One seen from the corner at dusk, with lit balconies above a glazed base" },
      { path: "/images/maison-one-rooftop.webp", alt: "The planted rooftop of Maison One at sunset, with seating under a pergola" },
      { path: "/images/maison-one-balcony.webp", alt: "Close view of a glass-fronted balcony and tall windows at Maison One" },
    ],
  },
];
