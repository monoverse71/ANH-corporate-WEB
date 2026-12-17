"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import type { Room } from "@/content/experience";

export type RoomView = Room & { projectName: string };

/** Four views of how ANH's buildings are planned and lived in. Points on each picture open to name what is there. */
export function Rooms({ rooms }: { rooms: RoomView[] }) {
  const [at, setAt] = useState(0);
  const [point, setPoint] = useState<number | null>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const show = (i: number) => { setAt(i); setPoint(null); };
  const keys = (e: React.KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    const to = e.key === "Home" ? 0 : e.key === "End" ? rooms.length - 1 : step ? (at + step + rooms.length) % rooms.length : null;
    if (to === null) return;
    e.preventDefault(); show(to); tabs.current[to]?.focus();
  };
  const room = rooms[at]!;
  return (
    <div className="rooms-view">
      <div className="rooms-tabs" role="tablist" aria-label="Explore" onKeyDown={keys}>
        {rooms.map((r, i) => (
          <button key={r.name} ref={(n) => { tabs.current[i] = n; }} role="tab" id={`room-${i}`} aria-controls={`room-panel-${i}`} aria-selected={i === at} tabIndex={i === at ? 0 : -1} onClick={() => show(i)}>{r.name}</button>
        ))}
      </div>
      <div className="rooms-stage">
        {rooms.map((r, i) => (
          <div key={r.name} className="room" role="tabpanel" id={`room-panel-${i}`} aria-labelledby={`room-${i}`} data-on={i === at || undefined} inert={i !== at} data-whole={r.whole || undefined}
            style={{ "--ar": r.w / r.h, "--fx": (r.focus?.[0] ?? 50) / 100, "--fy": (r.focus?.[1] ?? 50) / 100 } as React.CSSProperties}>
            <div className="room-pic">
              <Image src={r.src} alt={r.alt} fill sizes="(min-width: 1121px) 62vw, 130vw" />
              {r.points.map((p, n) => (
                <button key={p.label} className="point" style={{ left: `${p.x}%`, top: `${p.y}%` }} aria-expanded={i === at && point === n} aria-label={p.label} data-side={p.x > 50 ? "left" : undefined}
                  onClick={() => setPoint(point === n ? null : n)} onMouseEnter={() => setPoint(n)} onMouseLeave={() => setPoint(null)}><i aria-hidden="true" /><span aria-hidden="true">{p.label}</span></button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="rooms-text" aria-live="polite">
        <p>{room.text}</p>
        <p className="small">{room.projectName}</p>
        <Link className="more" href={`/projects/${room.project}${room.link.hash ?? ""}`}>{room.link.label}</Link>
      </div>
    </div>
  );
}
