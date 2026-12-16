// Puts PDF.js support files where the browser can load them. Part of `npm run dev` and `npm run build`.
import { cpSync, mkdirSync, rmSync } from "node:fs";
const from = new URL("../node_modules/pdfjs-dist/", import.meta.url), to = new URL("../public/pdfjs/", import.meta.url);
rmSync(to, { recursive: true, force: true });
mkdirSync(to, { recursive: true });
cpSync(new URL("legacy/build/pdf.worker.min.mjs", from), new URL("pdf.worker.min.mjs", to));
for (const d of ["cmaps", "standard_fonts", "wasm", "iccs"]) cpSync(new URL(d, from), new URL(d, to), { recursive: true });
