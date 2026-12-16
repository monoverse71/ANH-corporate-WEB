/**
 * The drawing viewer. It shows a light picture of the page at once, then redraws the page from the original PDF.
 * If the PDF cannot be opened on a device, the pictures stay usable and the original can still be downloaded.
 * Plain DOM code on purpose: components/drawings.tsx renders the markup and calls mountViewer.
 */
export type ViewerPage = { src: string; w: number; h: number; title: string };
type PdfPage = {
  rotate: number;
  getViewport(o: { scale: number; rotation: number }): { width: number; height: number };
  render(o: { canvas: HTMLCanvasElement; viewport: unknown }): { promise: Promise<void>; cancel(): void };
};
export type PdfDocument = { getPage(n: number): Promise<unknown>; loadingTask?: { destroy(): Promise<void> } };
export type ViewerOptions = { openPdf?: () => Promise<PdfDocument> };

const MAX_ZOOM = 8, MAX_SIDE = 5000, MAX_AREA = 16_000_000;

export function mountViewer(root: HTMLElement, { openPdf }: ViewerOptions): () => void {
  const pages = JSON.parse(root.dataset.pages!) as ViewerPage[];
  const $ = <T extends HTMLElement>(s: string) => root.querySelector(s) as T;
  const stage = $("[data-stage]"), sheet = $("[data-sheet]"), status = $("[data-status]"), level = $("[data-level]"), select = $<HTMLSelectElement>("[data-select]");
  const act = (n: string) => $<HTMLButtonElement>(`[data-act="${n}"]`);
  const off = new AbortController(), on = { signal: off.signal };
  let page = 0, zoom = 1, turn = 0, job = 0, timer = 0;
  let shown = { key: "", px: 0, pdf: false };
  let pdf: PdfDocument | null = null, opening = false, failed = !openPdf;
  let running: { cancel(): void } | null = null;

  const natural = () => { const p = pages[page]!; return turn % 180 ? { w: p.h, h: p.w } : { w: p.w, h: p.h }; };
  const fitWidth = () => {
    const { w, h } = natural(), W = stage.clientWidth - 24, H = stage.clientHeight - 24;
    // A wide screen shows the whole sheet. A phone fills the width, because a whole tall sheet would be too small to read.
    return stage.clientWidth < 620 ? W : Math.min(W, (H * w) / h);
  };
  const size = () => { const { w, h } = natural(), W = Math.max(60, fitWidth() * zoom); return { W, H: (W * h) / w }; };

  function layout() {
    const { W, H } = size();
    sheet.style.width = `${W}px`; sheet.style.height = `${H}px`;
    level.textContent = `${Math.round(zoom * 100)}%`;
    act("out").disabled = zoom <= 1; act("in").disabled = zoom >= MAX_ZOOM;
    stage.toggleAttribute("data-pan", W > stage.clientWidth || H > stage.clientHeight);
  }
  function schedule(ms = 140) { clearTimeout(timer); timer = window.setTimeout(paint, ms); }
  const say = (t: string) => { status.textContent = t; status.hidden = !t; };

  async function paint() {
    const my = ++job, key = `${page}/${turn}`, { W, H } = size();
    running?.cancel(); running = null;
    const k = Math.min(window.devicePixelRatio || 1, MAX_SIDE / Math.max(W, H), Math.sqrt(MAX_AREA / (W * H)));
    const px = Math.round(W * k), label = pages[page]!.title || `Page ${page + 1}`;
    const swap = (c: HTMLCanvasElement, fromPdf: boolean) => {
      c.setAttribute("role", "img"); c.setAttribute("aria-label", label);
      sheet.replaceChildren(c); shown = { key, px: c.width, pdf: fromPdf };
    };
    if (shown.key !== key) {
      const img = new Image(); img.src = pages[page]!.src;
      try { await img.decode(); } catch { /* the PDF may still open */ }
      if (my !== job) return;
      if (img.naturalWidth) {
        const c = document.createElement("canvas"), side = turn % 180 !== 0;
        c.width = side ? img.naturalHeight : img.naturalWidth; c.height = side ? img.naturalWidth : img.naturalHeight;
        const g = c.getContext("2d")!;
        g.translate(c.width / 2, c.height / 2); g.rotate((turn * Math.PI) / 180); g.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
        swap(c, false);
      }
    }
    if (!pdf) { if (!failed) say("Opening the original drawing…"); return; }
    if (shown.pdf && shown.key === key && shown.px >= px * 0.97) return say("");
    say("Sharpening…");
    try {
      const p = (await pdf.getPage(page + 1)) as PdfPage;
      if (my !== job) return;
      const rotation = (p.rotate + turn) % 360, viewport = p.getViewport({ scale: px / p.getViewport({ scale: 1, rotation }).width, rotation });
      const c = document.createElement("canvas");
      c.width = Math.round(viewport.width); c.height = Math.round(viewport.height);
      const task = p.render({ canvas: c, viewport });
      running = task;
      await task.promise;
      if (my !== job) return;
      swap(c, true); say("");
      root.dataset.source = "pdf";
    } catch (e) {
      if (my !== job || (e as Error).name === "RenderingCancelledException") return;
      say("Showing a preview of this page. Download the original for full detail.");
    }
  }

  async function open() {
    if (!openPdf || pdf || opening) return;
    opening = true;
    try { pdf = await openPdf(); if (off.signal.aborted) void pdf.loadingTask?.destroy(); else schedule(0); }
    catch { failed = true; root.dataset.source = "preview"; say("Showing a preview. Download the original drawing for full detail."); }
  }

  function go(n: number) {
    if (n < 0 || n >= pages.length) return;
    page = n; zoom = 1; turn = 0;
    select.value = String(n); act("prev").disabled = n === 0; act("next").disabled = n === pages.length - 1;
    root.querySelectorAll<HTMLElement>("[data-thumb]").forEach((b, i) => {
      if (i !== n) return b.removeAttribute("aria-current");
      b.setAttribute("aria-current", "true");
      const list = b.parentElement!.parentElement!; // scroll the strip only, never the page
      list.scrollTo({ top: b.offsetTop - list.clientHeight / 2 + b.offsetHeight / 2, left: b.offsetLeft - list.clientWidth / 2 + b.offsetWidth / 2, behavior: "smooth" });
    });
    stage.scrollTo(0, 0); layout(); schedule(0);
  }
  /** Zooms while keeping the point under the fingers or pointer still. */
  function zoomTo(z: number, x = stage.clientWidth / 2, y = stage.clientHeight / 2) {
    const next = Math.min(MAX_ZOOM, Math.max(1, z)), s = sheet.getBoundingClientRect(), v = stage.getBoundingClientRect();
    const fx = (x - (s.left - v.left)) / s.width, fy = (y - (s.top - v.top)) / s.height;
    zoom = next; layout();
    const t = sheet.getBoundingClientRect();
    stage.scrollLeft += t.left - v.left + fx * t.width - x; stage.scrollTop += t.top - v.top + fy * t.height - y;
    schedule();
  }
  const isFull = () => document.fullscreenElement === root || root.hasAttribute("data-full");
  function syncFull() {
    const f = isFull();
    act("full").setAttribute("aria-pressed", String(f)); act("full").querySelector("span")!.textContent = f ? "Exit full screen" : "Full screen";
    document.documentElement.classList.toggle("viewer-full", root.hasAttribute("data-full"));
    requestAnimationFrame(() => { layout(); schedule(); });
  }
  async function full() {
    if (document.fullscreenElement === root) return void document.exitFullscreen();
    if (root.hasAttribute("data-full")) { root.removeAttribute("data-full"); return syncFull(); }
    try { if (!root.requestFullscreen) throw 0; await root.requestFullscreen(); }
    catch { root.setAttribute("data-full", ""); syncFull(); } // iPhones do not allow it for page elements, so fill the window instead
  }

  const local = (e: { clientX: number; clientY: number }) => { const v = stage.getBoundingClientRect(); return [e.clientX - v.left, e.clientY - v.top] as const; };
  act("prev").addEventListener("click", () => go(page - 1), on);
  act("next").addEventListener("click", () => go(page + 1), on);
  act("in").addEventListener("click", () => zoomTo(zoom * 1.5), on);
  act("out").addEventListener("click", () => zoomTo(zoom / 1.5), on);
  act("fit").addEventListener("click", () => zoomTo(1), on);
  act("turn").addEventListener("click", () => { turn = (turn + 90) % 360; zoom = 1; layout(); schedule(0); }, on);
  act("full").addEventListener("click", full, on);
  select.addEventListener("change", () => go(Number(select.value)), on);
  root.querySelectorAll("[data-thumb]").forEach((b, i) => b.addEventListener("click", () => go(i), on));
  document.addEventListener("fullscreenchange", syncFull, on);
  stage.addEventListener("dblclick", (e) => zoomTo(zoom > 1.01 ? 1 : 3, ...local(e)), on);
  stage.addEventListener("wheel", (e) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); zoomTo(zoom * Math.exp(-e.deltaY / 240), ...local(e)); }, { ...on, passive: false });
  root.addEventListener("keydown", (e) => {
    if (e.target === select || e.altKey || e.ctrlKey || e.metaKey) return;
    const k = e.key, panning = stage.hasAttribute("data-pan");
    if (k === "PageDown" || (k === "ArrowRight" && !panning)) go(page + 1);
    else if (k === "PageUp" || (k === "ArrowLeft" && !panning)) go(page - 1);
    else if (k === "+" || k === "=") zoomTo(zoom * 1.5);
    else if (k === "-") zoomTo(zoom / 1.5);
    else if (k === "0") zoomTo(1);
    else if (k === "Escape" && root.hasAttribute("data-full")) void full();
    else return;
    e.preventDefault();
  }, on);

  // Mouse: drag to move around an enlarged drawing.
  stage.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || !stage.hasAttribute("data-pan")) return;
    const x = e.clientX + stage.scrollLeft, y = e.clientY + stage.scrollTop, move = (m: PointerEvent) => stage.scrollTo(x - m.clientX, y - m.clientY);
    stage.setPointerCapture(e.pointerId); stage.setAttribute("data-drag", "");
    stage.addEventListener("pointermove", move, on);
    const end = () => { stage.removeEventListener("pointermove", move); stage.removeAttribute("data-drag"); };
    stage.addEventListener("pointerup", end, { ...on, once: true }); stage.addEventListener("pointercancel", end, { ...on, once: true });
  }, on);

  // Touch: one finger moves the drawing, two fingers zoom, and a sideways swipe turns the page when it is not enlarged.
  let pinch: { d: number; z: number } | null = null, swipe: { x: number; y: number } | null = null;
  const gap = (t: TouchList) => Math.hypot(t[0]!.clientX - t[1]!.clientX, t[0]!.clientY - t[1]!.clientY);
  const mid = (t: TouchList) => local({ clientX: (t[0]!.clientX + t[1]!.clientX) / 2, clientY: (t[0]!.clientY + t[1]!.clientY) / 2 });
  stage.addEventListener("touchstart", (e) => {
    pinch = e.touches.length === 2 ? { d: gap(e.touches), z: zoom } : null;
    swipe = e.touches.length === 1 && zoom === 1 ? { x: e.touches[0]!.clientX, y: e.touches[0]!.clientY } : null;
  }, { ...on, passive: true });
  stage.addEventListener("touchmove", (e) => { if (!pinch || e.touches.length !== 2) return; e.preventDefault(); zoomTo((pinch.z * gap(e.touches)) / pinch.d, ...mid(e.touches)); }, { ...on, passive: false });
  stage.addEventListener("touchend", (e) => {
    const t = e.changedTouches[0];
    if (swipe && t && !e.touches.length) { const dx = t.clientX - swipe.x, dy = t.clientY - swipe.y; if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) go(page + (dx < 0 ? 1 : -1)); }
    if (e.touches.length < 2) pinch = null;
    swipe = null;
  }, on);

  let width = 0;
  const resized = new ResizeObserver(() => { if (stage.clientWidth === width) return; width = stage.clientWidth; layout(); schedule(); });
  resized.observe(stage);
  const near = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { near.disconnect(); void open(); } }, { rootMargin: "300px" });
  near.observe(root);
  go(0);

  return () => {
    off.abort(); resized.disconnect(); near.disconnect(); clearTimeout(timer); job++; running?.cancel();
    void pdf?.loadingTask?.destroy(); document.documentElement.classList.remove("viewer-full");
  };
}
