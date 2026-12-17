// Checks who can open each dashboard page on a running site. It signs in, reads pages and signs out.
// It saves nothing to the database. See docs/PERFORMANCE_REPORT.md, "Run the access test yourself".
const { NEXT_PUBLIC_SUPABASE_URL: api, NEXT_PUBLIC_SUPABASE_ANON_KEY: key, TEST_SITE = "http://localhost:3000" } = process.env;
if (!api || !key) { console.error("NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are needed."); process.exit(2); }

// Page, and the permission an editor needs. null: anyone with a role. "super": Super Admin only.
const PAGES = [
  ["", null], ["/account", null], ["/media", null],
  ["/inquiries", "inquiries"], ["/inquiries?show=all", "inquiries"],
  ["/projects", "projects"], ["/projects/new", "projects"],
  ["/employees", "employees"], ["/employees/new", "employees"],
  ["/testimonials", "testimonials"], ["/testimonials/new", "testimonials"],
  ["/recognition", "testimonials"], ["/recognition/new", "testimonials"],
  ["/updates", "updates"], ["/updates/new", "updates"],
  ["/content", "site_content"], ["/settings", "settings"], ["/users", "super"],
];
const KINDS = { "full page": {}, navigation: { RSC: "1" } };
let passed = 0, failed = 0;
const check = (name, got, want) => {
  if (got === want) return passed++;
  failed++;
  console.log(`FAIL  ${name}: expected ${want}, got ${got}`);
};

async function supabase(path, token, options = {}) {
  const r = await fetch(api + path, { ...options, headers: { apikey: key, "content-type": "application/json", ...(token && { authorization: `Bearer ${token}` }) } });
  if (!r.ok) throw new Error(`Supabase answered ${r.status} for ${path.split("?")[0]}`);
  return r.status === 204 ? null : r.json();
}

/** The same cookies the site itself sets, split where they are too long for one. */
function cookies(session) {
  const name = `sb-${new URL(api).hostname.split(".")[0]}-auth-token`;
  const parts = `base64-${Buffer.from(JSON.stringify(session)).toString("base64url")}`.match(/.{1,3180}/g);
  return parts.map((p, i) => `${name}${parts.length > 1 ? `.${i}` : ""}=${p}`).join("; ");
}

/** "open", "sign-in" or "denied". A redirect can be a status code, or be inside a page that already started. */
async function result(page, cookie, extra) {
  let url = `${TEST_SITE}/admin${page}`;
  for (let hop = 0; hop < 3; hop++) {
    const r = await fetch(url, { redirect: "manual", headers: { ...extra, ...(cookie && { cookie }) } });
    const body = await r.text();
    const to = r.headers.get("location") ?? body.match(/NEXT_REDIRECT;[^;]*;([^;]+);/)?.[1] ?? "";
    if (to.includes("/admin/login")) return "sign-in";
    if (to.includes("denied=1")) return "denied";
    if (!to) return r.status === 200 ? "open" : `status ${r.status}`;
    url = new URL(to, url).href;
  }
  return "too many redirects";
}

async function all(who, cookie, want) {
  for (const [kind, extra] of Object.entries(KINDS))
    for (const [page, need] of PAGES) check(`${who}, ${kind}, /admin${page}`, await result(page, cookie, extra), want(need));
}

await all("not signed in", null, () => "sign-in");

for (const who of ["SUPER", "EDITOR"]) {
  const email = process.env[`TEST_${who}_EMAIL`], password = process.env[`TEST_${who}_PASSWORD`];
  if (!email || !password) { console.log(`SKIPPED  ${who}: set TEST_${who}_EMAIL and TEST_${who}_PASSWORD`); continue; }
  const session = await supabase("/auth/v1/token?grant_type=password", null, { method: "POST", body: JSON.stringify({ email, password }) });
  const token = session.access_token;
  try {
    const [role] = await supabase(`/rest/v1/user_roles?select=role&user_id=eq.${session.user.id}`, token);
    const granted = (await supabase(`/rest/v1/user_permissions?select=permission&user_id=eq.${session.user.id}`, token)).map((p) => p.permission);
    check(`${who} account`, role?.role, who === "SUPER" ? "super_admin" : "content_editor");
    const isSuper = role?.role === "super_admin";
    await all(`${role?.role}`, cookies(session), (need) => (isSuper || !need || granted.includes(need) ? "open" : "denied"));
    const [head, payload, signature] = token.split(".");
    const forged = `${head}.${payload}.${"A".repeat(signature.length)}`;
    await all(`${role?.role} with a forged token`, cookies({ ...session, access_token: forged }), () => "sign-in");
  } finally {
    await supabase("/auth/v1/logout?scope=local", token, { method: "POST" }).catch((e) => console.log(`Sign-out: ${e.message}`));
  }
}
console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
