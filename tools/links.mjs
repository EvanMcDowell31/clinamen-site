// The short links for posts, texts and print: clinamenco.com/in, clinamenco.com/in/math and so on.
// GitHub Pages serves files and makes no redirects, so each link is a small page under docs/ that
// sends its visitor on with utm_source, utm_medium and utm_campaign. GoatCounter lists those under
// Campaigns and Referrers, and site.js hands them to Calendly as a booking link is followed, so a
// booking says which post it came from. Each page carries a preview card (Open Graph), since
// LinkedIn, Facebook and X read the address a post gives them and follow no redirect a page makes.
//
// Usage: node tools/links.mjs          writes docs/<source>/ and docs/<source>/<part>/
//        node tools/links.mjs --check  writes nothing; exits 1 if a page is missing or differs
//        node tools/links.mjs --list   prints every link and where it lands
//
// A new platform goes in `sources`, a new landing place in `parts`. Never give a code to another
// platform: old posts keep pointing at it. A code or part taken out leaves its folder behind:
// delete it by hand once no post points there.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const site = "https://clinamenco.com";
const booking = "https://calendly.com/clinamenco";
const counter = "https://clinamenco.goatcounter.com/count";
const mark = "<!-- Written by tools/links.mjs: change the tables there, then run it. -->";

// code: the path. name: the source GoatCounter and Calendly show. medium: the kind of link.
export const sources = [
  { code: "in", name: "linkedin", medium: "social", label: "LinkedIn" },
  { code: "fb", name: "facebook", medium: "social", label: "Facebook" },
  { code: "nd", name: "nextdoor", medium: "social", label: "Nextdoor" },
  { code: "ig", name: "instagram", medium: "social", label: "Instagram" },
  { code: "th", name: "threads", medium: "social", label: "Threads" },
  { code: "x", name: "x", medium: "social", label: "X" },
  { code: "tt", name: "tiktok", medium: "social", label: "TikTok" },
  { code: "hi", name: "message", medium: "message", label: "a text or a message" },
  { code: "qr", name: "print", medium: "print", label: "the printed sheet" },
];

// part: the word after the source ("" is the bare link). to: where it lands, on this site or the
// booking page. title and text: the preview card's, in the page's own words. None names a price,
// so a change of price touches none of them.
export const parts = [
  { part: "", to: "/", title: "AI for your business, one chore at a time", text: "Automations, websites and software for owner-run small businesses. A fixed price, a written scope, money back, and the founder checking every result." },
  { part: "math", to: "/#math", title: "Three hours a week is 150 hours a year.", text: "Put in the hours a chore takes each week and what your hour is worth, and see what it costs you a year." },
  { part: "prices", to: "/#pricing", title: "Four ways to work with us", text: "Every offer has a written scope and a fixed price. No hourly billing, no surprises." },
  { part: "fixes", to: "/#automations", title: "Hand one weekly chore to AI", text: "Owner-run businesses lose hours every week to the same few chores. We hand one of them to AI, in the tools you already use." },
  { part: "sites", to: "/#sites", title: "Sites we’ve made", text: "One page, built for phones first, live on your own domain within 5 business days. No monthly fee, and you own every file." },
  { part: "how", to: "/#how", title: "Three steps, one person accountable", text: "AI agents do the first pass. The founder checks every result before you see it." },
  { part: "refer", to: "/#terms", title: "Refer a business", text: "The business you refer gets 10% off its first job. You get 10% of everything it pays us in its first year." },
  { part: "book", to: booking, title: "Book a free Quick Check", text: "Thirty minutes, no obligation, and a written answer within one business day." },
  { part: "irie", to: "/products/irie/", title: "Irie: every AI coding agent, side by side", text: "Free and open source: run coding agents from any supplier, on any model, side by side in one calm view. For Mac, Linux and Windows." },
];

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

// Where a link lands: `follow` is what the page's script goes to (a path on this site, so a copy
// served from your own computer stays there), `plain` the whole address for a browser without scripts.
export function landing(s, p) {
  const tags = `utm_source=${s.name}&utm_medium=${s.medium}&utm_campaign=${s.name}-${p.part || "home"}`;
  if (p.to.startsWith("https://")) return { away: true, follow: `${p.to}?${tags}`, plain: `${p.to}?${tags}` };
  const [path, hash] = p.to.split("#");
  const follow = `${path}?${tags}${hash ? "#" + hash : ""}`;
  return { away: false, follow, plain: site + follow };
}

function page(s, p) {
  const { away, follow, plain } = landing(s, p);
  const here = `${site}/${s.code}/${p.part ? p.part + "/" : ""}`;
  // A booking link leaves the site, so no page of ours sees the visit: count it here first. The
  // count goes by sendBeacon, which outlives the page.
  const leave = away
    ? `<script data-goatcounter="${counter}" data-goatcounter-settings='{"no_onload": true}' src="/count.js"></script>
<script>try { window.goatcounter.count({ path: "book/link", title: "Booking link", referrer: ${JSON.stringify(s.name)}, event: true }); } catch (e) {} location.replace(${JSON.stringify(follow)});</script>`
    : `<script>location.replace(${JSON.stringify(follow)});</script>`;
  return `<!doctype html>
${mark}
<html lang="en-US">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)} · CLI ’n’ Amen co.</title>
<meta name="description" content="${esc(p.text)}">
<meta name="robots" content="noindex, follow">
<link rel="canonical" href="${site}/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="CLI ’n’ Amen co.">
<meta property="og:locale" content="en_US">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.text)}">
<meta property="og:url" content="${here}">
<meta property="og:image" content="${site}/img/ai-for-your-business-one-chore-at-a-time.png">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="CLI ’n’ Amen co.: AI for your business, one chore at a time. Fixed price, written scope, money back.">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta http-equiv="refresh" content="0; url=${esc(plain)}">
${leave}
<style>
html { background: #f6f1e8; color: #1c1a17; font: 17px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
@media (prefers-color-scheme: dark) { html { background: #131211; color: #ebe5d8; } }
main { max-width: 32em; margin: 20vh auto 0; padding: 0 24px; }
a { color: inherit; }
</style>
</head>
<body>
<main>
<p>Taking you to <a href="${esc(plain)}">${away ? "the booking page" : "clinamenco.com"}</a>.</p>
</main>
</body>
</html>
`;
}

const files = sources.flatMap((s) => parts.map((p) => ({
  s, p, file: join("docs", s.code, p.part, "index.html"), html: page(s, p),
})));

if (process.argv.includes("--list")) {
  for (const { s, p } of files) console.log(`clinamenco.com/${s.code}${p.part ? "/" + p.part : ""}  ->  ${landing(s, p).plain}`);
} else if (process.argv.includes("--check")) {
  const wrong = files.filter((f) => !existsSync(join(root, f.file)) || readFileSync(join(root, f.file), "utf8") !== f.html);
  for (const f of wrong) console.error(`${f.file} is missing or differs from what tools/links.mjs writes`);
  if (wrong.length) { console.error("run: node tools/links.mjs"); process.exit(1); }
  console.log(`pass: ${files.length} short links, ${sources.length} sources by ${parts.length} parts`);
} else {
  // Never write over a page this script didn't make.
  const taken = files.filter((f) => existsSync(join(root, f.file)) && !readFileSync(join(root, f.file), "utf8").includes(mark));
  if (taken.length) {
    for (const f of taken) console.error(`${f.file} is there already and tools/links.mjs didn't write it`);
    process.exit(1);
  }
  for (const f of files) {
    mkdirSync(dirname(join(root, f.file)), { recursive: true });
    writeFileSync(join(root, f.file), f.html);
  }
  console.log(`wrote ${files.length} short links under docs/: ${sources.map((s) => "/" + s.code).join(" ")}, each with ${parts.filter((p) => p.part).map((p) => "/" + p.part).join(" ")}`);
}
