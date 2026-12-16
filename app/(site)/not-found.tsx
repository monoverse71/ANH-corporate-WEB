import Link from "next/link";
export default function NotFound() {
  return <section className="message"><div className="wrap"><h1>We could not find that page</h1><p>It may have moved, or may no longer be published.</p><Link className="btn" href="/projects">See our projects</Link></div></section>;
}
