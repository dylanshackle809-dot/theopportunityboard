/*
 * Renders the home page's hero globe once and saves it as the image shown
 * before the live map has loaded (public/globe-hero-*.webp).
 *
 * Usage: bun run build, serve the build, then
 *   node scripts/snapshot-globe.cjs http://localhost:3000
 * Re-run it after changing the globe's colours, style or starting view.
 */
const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");

const base = process.argv[2] || "http://localhost:3000";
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

(async () => {
  const browser = await chromium.launch({
    args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  });
  for (const { width, file } of SHOTS) {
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
    // Encode as WebP with the browser's own encoder.
    const webp = await page.evaluate(async (b64) => {
      const img = new Image();
      img.src = "data:image/png;base64," + b64;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = img.width;
      c.height = img.height;
      c.getContext("2d").drawImage(img, 0, 0);
      return c.toDataURL("image/webp", 0.82).split(",")[1];
    }, png.toString("base64"));
    const out = path.join(__dirname, "..", "public", file);
    fs.writeFileSync(out, Buffer.from(webp, "base64"));
    console.log(file, Math.round(fs.statSync(out).size / 1024) + " KB");
    await page.close();
  }
  await browser.close();
})();
