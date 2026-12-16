"use client";
export default function DashError({ reset }: { reset: () => void }) { return <><header className="top"><h1>This page could not be loaded</h1></header><button className="b primary" onClick={reset}>Try again</button></>; }
