// How the homepage stages the four projects and the "rooms" chapter. Names, facts and links come from the database;
// only the composition, and captions that describe these particular pictures, live here.

/** A composition made for one project's own image. Any other project gets the plain one. */
export const SCENES: Record<string, "aerial" | "daylight" | "night" | "dusk"> = {
  "brahmaputra-arch-lake-view": "aerial", "maskanda-garden-city": "daylight", "bonoful-tower": "night", "maison-one": "dusk",
};

/** The same picture without its sky, so a title can stand behind the tower. Used only while the cover is still that picture. */
export const FOREGROUND: Record<string, string> = { "/images/bonoful-tower.webp": "/images/bonoful-tower-front.webp" };

/** `x` and `y` are percentages of the whole picture. Points name only what the picture or the approved copy shows. */
export type Room = {
  name: string; project: string; text: string; link: { label: string; hash?: string };
  src: string; w: number; h: number; alt: string; whole?: boolean; focus?: [number, number];
  points: { x: number; y: number; label: string }[];
};
export const ROOMS: Room[] = [
  {
    name: "Planning", project: "bonoful-tower", text: "Four apartments share each floor, around one core of lifts and stairs.", link: { label: "Open the drawings", hash: "#drawings" },
    src: "/images/bonoful-tower-floor-plan.webp", w: 1600, h: 1001, whole: true, alt: "Typical floor furniture layout of Bonoful Tower, with four apartments around two lifts and a stair",
    points: [{ x: 53, y: 33, label: "Lifts and stairs at the centre" }, { x: 29, y: 35, label: "Living and dining side by side" }, { x: 96, y: 22, label: "Verandas on the outer walls" }],
  },
  {
    name: "Architecture", project: "maison-one", text: "A stone-framed base meets the street. Above it, the building steps back into layered balconies.", link: { label: "See Maison One" },
    src: "/images/maison-one-dusk.webp", w: 1234, h: 1656, focus: [50, 46], alt: "Maison One seen from the corner at dusk, with lit balconies above a glazed base",
    points: [{ x: 53.5, y: 35, label: "Layered balconies" }, { x: 75.5, y: 43, label: "Timber-toned screens" }, { x: 62, y: 63, label: "Stone-framed base with tall glazing" }],
  },
  {
    name: "Spaces", project: "maison-one", text: "Glass-fronted balconies and tall windows keep the rooms close to the evening outside.", link: { label: "See Maison One" },
    src: "/images/maison-one-balcony.webp", w: 1226, h: 689, focus: [52, 50], alt: "Close view of a glass-fronted balcony and tall windows at Maison One",
    points: [{ x: 33, y: 17, label: "Glass-fronted balcony" }, { x: 37, y: 60, label: "Planting at the rail" }, { x: 81, y: 46, label: "Tall windows" }],
  },
  {
    name: "Lifestyle", project: "maison-one", text: "The rooftop is planned as a shared place, with a sky garden, community space and somewhere to sit.", link: { label: "See Maison One" },
    src: "/images/maison-one-rooftop-wide.webp", w: 813, h: 674, focus: [55, 60], alt: "The planted rooftop of Maison One at sunset, with seating under a pergola",
    points: [{ x: 30, y: 80, label: "Sitting area" }, { x: 80, y: 57, label: "Sky garden planting" }, { x: 74, y: 8, label: "Open pergola" }],
  },
];
