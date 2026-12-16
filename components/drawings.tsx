import type { Drawing } from "@/lib/content/types";
import { mediaUrl } from "@/lib/format";
import { DrawingMount } from "./drawing-mount";

const megabytes = (n: number) => `${(n / 1_000_000).toFixed(n < 10_000_000 ? 1 : 0)} MB`;
const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" aria-hidden="true"><path d={d} /></svg>;

export function DrawingSection({ drawing, name, slug }: { drawing: Drawing; name: string; slug: string }) {
  const file = mediaUrl(drawing.path)!, saveAs = `${slug}-architectural-drawings.pdf`;
  // Files in storage are on another address, where the browser ignores the download attribute.
  const download = file.startsWith("/") ? file : `${file}?download=${encodeURIComponent(saveAs)}`;
  const pages = drawing.pages.map((p, i) => ({ ...p, src: mediaUrl(p.src)!, title: p.title || `Page ${i + 1}` }));
  const size = `PDF, ${pages.length} ${pages.length === 1 ? "page" : "pages"}, ${megabytes(drawing.size)}`;
  return (
    <section className="drawings" id="drawings">
      <div className="wrap">
        <header>
          <h2>Architectural Plans &amp; Building Drawings</h2>
          <div>
            <p>Explore {name} as its architects drew it. Turn the pages, enlarge any part of a plan to read its rooms and dimensions, or download the original document.</p>
            <p className="get"><a className="btn" href={download} download={saveAs}>Download Original Drawing</a><span>{size}</span></p>
          </div>
        </header>
        <div className="viewer" data-viewer data-src={file} data-pages={JSON.stringify(pages)} role="group" aria-label={`${name} architectural drawings`}>
          <div className="v-bar">
            <div>
              <button type="button" data-act="prev" aria-label="Previous page"><Icon d="m14 5-7 7 7 7" /></button>
              <label><span className="sr">Page</span><select data-select defaultValue="0">{pages.map((p, i) => <option key={p.src} value={i}>{`${i + 1} of ${pages.length}: ${p.title}`}</option>)}</select></label>
              <button type="button" data-act="next" aria-label="Next page"><Icon d="m10 5 7 7-7 7" /></button>
            </div>
            <div>
              <button type="button" data-act="out" aria-label="Zoom out"><Icon d="M5 12h14" /></button>
              <output data-level aria-label="Zoom level">100%</output>
              <button type="button" data-act="in" aria-label="Zoom in"><Icon d="M5 12h14M12 5v14" /></button>
              <button type="button" data-act="fit" aria-label="Fit to view"><Icon d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5M9 9h6v6H9z" /></button>
              <button type="button" data-act="turn" aria-label="Rotate page"><Icon d="M19 12a7 7 0 1 1-2.2-5.1L19 9M19 4v5h-5" /></button>
              <button type="button" data-act="full" aria-pressed="false" className="wide"><Icon d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /><span>Full screen</span></button>
            </div>
          </div>
          <div className="v-body">
            <ol className="v-pages" aria-label="Pages">{pages.map((p, i) => (
              <li key={p.src}><button type="button" data-thumb aria-current={i === 0 || undefined}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.src} alt="" width={p.w} height={p.h} loading="lazy" decoding="async" /><span>{p.title}</span>
              </button></li>))}</ol>
            <div className="v-stage" data-stage tabIndex={0} role="region" aria-label="Drawing">
              <div className="v-sheet" data-sheet suppressHydrationWarning />
            </div>
            <p className="v-status" data-status role="status" hidden suppressHydrationWarning />
          </div>
        </div>
        <noscript><p>The viewer needs JavaScript. <a href={file}>Open the original PDF</a></p></noscript>
        <DrawingMount />
      </div>
    </section>
  );
}
