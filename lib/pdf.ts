// Browser only. Loaded on demand, so pages without a drawing never download PDF.js.
export async function openPdf(source: string | ArrayBuffer) {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.min.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdfjs/pdf.worker.min.mjs";
  return pdfjs.getDocument({
    ...(typeof source === "string" ? { url: source } : { data: source }),
    cMapUrl: "/pdfjs/cmaps/", cMapPacked: true, standardFontDataUrl: "/pdfjs/standard_fonts/", wasmUrl: "/pdfjs/wasm/", iccUrl: "/pdfjs/iccs/",
    // Fetch only the parts of the file that the open page needs. Some originals are very large.
    disableAutoFetch: true, disableStream: true, rangeChunkSize: 262144,
  }).promise;
}
