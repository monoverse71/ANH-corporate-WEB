// Measures the live dashboard. Sign in at /admin, open the browser's developer tools (F12), choose Console,
// paste this whole file and press Enter. It only reads pages, and changes nothing.
(async () => {
  const pages = ["account", "projects", "employees", "updates", "media", "inquiries", "settings", "users", ""];
  const rows = [];
  for (const p of pages) {
    const times = [];
    let region = "", status = 0;
    for (let i = 0; i < 4; i++) {
      const t = performance.now();
      const r = await fetch(`/admin${p && `/${p}`}`, { headers: { RSC: "1" }, cache: "no-store" });
      await r.text();
      times.push(Math.round(performance.now() - t));
      region = r.headers.get("x-vercel-id") ?? "not on Vercel";
      status = r.status;
    }
    rows.push({ page: `/admin/${p}`, "first (ms)": times[0], "typical (ms)": [...times.slice(1)].sort((a, b) => a - b)[1], status, "x-vercel-id": region });
  }
  console.table(rows);
})();
