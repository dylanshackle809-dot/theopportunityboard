/*
 * Renders the home page's hero globe and the /opportunities globe once and
 * saves them as the images shown before the live map has loaded
 * (public/globe-hero-*.webp, public/globe-dir-*.webp).
 *
 * Usage: bun run build, serve the build, then
 *   node scripts/snapshot-globe.cjs http://localhost:3000 [hero|dir]
 * Re-run it after changing the globe's colours, style or starting view.
 */
const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");

const base = process.argv[2] || "http://localhost:3000";
const only = process.argv[3]; // "hero" or "dir" to redo just one set
// One picture per label level: the map shows country labels on big globes
// (page wider than ~1105px), only continent names on mid-size ones and none
// on small phones. Each is
// drawn at its viewport's globe size, at 2x for sharp screens. The media
// queries in src/components/globe/Globe.tsx pick between them.
const SHOTS = [
  { width: 1280, file: "globe-hero-desktop.webp" },
  { width: 1024, file: "globe-hero-tablet.webp" },
  { width: 430, file: "globe-hero-phone.webp" },
];

// The /opportunities globe, at its starting view. Only the square around the
// globe is kept: on the page it is centred and sized to the panel's shorter
// side, as the live globe is. One picture per label level, measured on the
// live map: country names once the globe is ~500px wide, continent names from
// ~415px, none below. The media queries in Globe.tsx pick between them.
const DIR_SHOTS = [
  { width: 1440, height: 900, file: "globe-dir-wide.webp" }, // 698px globe
  { width: 1000, height: 900, file: "globe-dir-mid.webp" }, // 473px globe
  { width: 390, height: 844, file: "globe-dir-small.webp" }, // 342px globe
];

async function toWebp(page, png) {
  // Encode as WebP with the browser's own encoder.
  return page.evaluate(async (b64) => {
    const img = new Image();
    img.src = "data:image/png;base64," + b64;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.width;
    c.height = img.height;
    c.getContext("2d").drawImage(img, 0, 0);
    return c.toDataURL("image/webp", 0.82).split(",")[1];
  }, png.toString("base64"));
}

function save(file, webp) {
  const out = path.join(__dirname, "..", "public", file);
  fs.writeFileSync(out, Buffer.from(webp, "base64"));
  console.log(file, Math.round(fs.statSync(out).size / 1024) + " KB");
}

(async () => {
  const browser = await chromium.launch({
    args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  });
  for (const { width, file } of only === "dir" ? [] : SHOTS) {
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      deviceScaleFactor: 2,
      reducedMotion: "reduce", // keeps the hero on its starting view (no pin tour)
    });
    await page.goto(base + "/", { waitUntil: "load" });
    await page.waitForSelector(".lp-hero-globe .globe.is-ready", { timeout: 60000 });
    // Pins, popups and controls are live; the snapshot is only the globe itself.
    await page.addStyleTag({
      content:
        ".gpin,.mapboxgl-marker,.mapboxgl-popup,.mapboxgl-control-container,.globe-ctrls,.globe-placeholder,.lp-hero-pip{display:none!important}",
    });
    await page.waitForTimeout(6000); // let every tile and label finish drawing
    const png = await page.locator(".lp-hero-globe").screenshot({ omitBackground: true });
    save(file, await toWebp(page, png));
    await page.close();
  }
  for (const { width, height, file } of only === "hero" ? [] : DIR_SHOTS) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2 });
    await page.goto(base + "/opportunities", { waitUntil: "load" });
    // Under 960px the globe sits behind the page's List / Globe switch.
    const globeTab = page.getByRole("button", { name: "Globe", exact: true });
    if (await globeTab.isVisible()) await globeTab.click();
    await page.locator(".opps-globe").scrollIntoViewIfNeeded();
    await page.waitForSelector(".opps-globe .globe.is-ready", { timeout: 60000 });
    await page.addStyleTag({
      content:
        ".gpin,.mapboxgl-marker,.mapboxgl-popup,.mapboxgl-control-container,.globe-ctrls,.globe-controls,.globe-placeholder,.opps-globe-chip{display:none!important}" +
        // Keep the panel's own background, so the picture blends into it.
        ".opps-globe{border-color:transparent!important;border-radius:0!important}",
    });
    await page.waitForTimeout(6000);
    const box = await page.locator(".opps-globe .globe-slot").boundingBox();
    const side = Math.min(box.width, box.height);
    const png = await page.screenshot({
      omitBackground: true,
      clip: {
        x: box.x + (box.width - side) / 2,
        y: box.y + (box.height - side) / 2,
        width: side,
        height: side,
      },
    });
    save(file, await toWebp(page, png));
    await page.close();
  }
  await browser.close();
})();
