import Link from "next/link";
export default function Missing() { return <><header className="top"><h1>Not found</h1></header><p>This entry may have been deleted. <Link href="/admin">Go to the overview</Link></p></>; }
