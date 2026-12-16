"use client";
import { useEffect, useRef } from "react";
import { mountViewer, type PdfDocument } from "@/lib/drawing-viewer";

/** Brings the server-rendered viewer beside it to life. */
export function DrawingMount() {
  const here = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const root = here.current?.parentElement?.querySelector<HTMLElement>("[data-viewer]");
    if (!root) return;
    return mountViewer(root, {
      openPdf: async () => (await import("@/lib/pdf")).openPdf(root.dataset.src!) as unknown as Promise<PdfDocument>,
    });
  }, []);
  return <span ref={here} hidden />;
}
