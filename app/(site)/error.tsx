"use client";
export default function SiteError({ reset }: { reset: () => void }) {
  return <section className="message"><div className="wrap"><h1>This page could not be loaded</h1><p>Please try again in a moment. If it continues, call us on +880 1331-110077.</p><button className="btn" onClick={reset}>Try again</button></div></section>;
}
