// Draws the cards for social posts from tools/social.html: each .sc, 1080 by 1350, into
// social/<its id>.png, in the headless shell (tools/cdp.mjs). No window is shown.
// Usage: node tools/social.mjs [FOLDER]   FOLDER is where the pictures go; social/ when left out.
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { launch, root } from "./cdp.mjs";

const out = resolve(process.argv[2] || join(root, "social"));
mkdirSync(out, { recursive: true });
const browser = await launch();
try {
  const tab = await browser.open("file://" + join(root, "tools/social.html"), { w: 1080, h: 1350, dpr: 1 });
  await tab.evaluate("Promise.all([...document.images].map((i) => i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; })))");
  const cards = await tab.evaluate(`[...document.querySelectorAll(".sc")].map((c) => {
    const r = c.getBoundingClientRect();
    const foot = c.querySelector(".sc-foot").getBoundingClientRect();
    // The words run down the card; a picture placed by hand (position: absolute) sits beside them.
    const placed = (e) => getComputedStyle(e).position === "absolute";
    const words = [...c.children].filter((e) => !placed(e) && !e.classList.contains("sc-foot"));
    const pictures = [...c.children].filter(placed).map((e) => Math.round(foot.top - e.getBoundingClientRect().bottom));
    return { id: c.id, x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height,
      room: Math.round(foot.top - words.pop().getBoundingClientRect().bottom), pictureRoom: Math.min(999, ...pictures) };
  })`);
  for (const c of cards) {
    // A card whose words or picture run into its foot is a card to fix, not one to post.
    if (c.room < 24) throw new Error(`${c.id}: its words leave ${c.room}px above the foot; shorten them or make them smaller`);
    if (c.pictureRoom < 12) throw new Error(`${c.id}: its picture leaves ${c.pictureRoom}px above the foot; move it up`);
    const { data } = await tab.send("Page.captureScreenshot", {
      format: "png", captureBeyondViewport: true, clip: { x: c.x, y: c.y, width: c.width, height: c.height, scale: 1 },
    });
    writeFileSync(join(out, c.id + ".png"), Buffer.from(data, "base64"));
    console.log(`${c.id}.png  (${c.room}px clear above the foot)`);
  }
  await tab.close();
} finally {
  await browser.close();
}
