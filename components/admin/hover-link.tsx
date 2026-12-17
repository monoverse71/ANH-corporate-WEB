"use client";
import Link from "next/link";
import { useState } from "react";

/** For long lists: prepares the next page when the pointer or focus reaches a link, not for every row at once. */
export function HoverLink({ href, children }: { href: string; children: React.ReactNode }) {
  const [near, setNear] = useState(false);
  return <Link href={href} prefetch={near ? null : false} onMouseEnter={() => setNear(true)} onFocus={() => setNear(true)} onTouchStart={() => setNear(true)}>{children}</Link>;
}
