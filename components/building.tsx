import type { FloorBand } from "@/lib/content/types";

/** Picks how a part of the building is drawn from the words ANH used for it. */
const kind = (usage: string) =>
  /roof/i.test(usage) ? "roof" : /park|service|basement/i.test(usage) ? "parking" : /commerc|shop|office|retail/i.test(usage) ? "commercial" : "residential";

/**
 * The floor breakdown, drawn as a building from the rooftop down, each part beside its description.
 * It shows how floors are used. It is not a technical drawing, and a part without a floor count fades instead of ending.
 */
export function BuildingSection({ bands }: { bands: FloorBand[] }) {
  if (!bands.length) return null;
  return (
    <section className="building">
      <div className="wrap">
        <h2>How the building is used</h2>
        <ol>
          {bands.map((b, i) => {
            const levels = Number(b.levels) || 0;
            return (
              <li key={i} style={{ "--n": levels || 1, "--h": `${Math.max(96, levels * 28, levels ? 0 : 190)}px` } as React.CSSProperties}>
                <span className="band" data-kind={kind(b.usage)} data-open={levels ? undefined : i ? "middle" : "top"} aria-hidden="true" />
                <div><h3>{b.floors}</h3><p><b>{b.usage}</b>{b.detail && <span>{b.detail}</span>}</p></div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
