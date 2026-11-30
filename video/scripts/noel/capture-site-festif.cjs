/**
 * Film de Noël : captures de la version festive du site (Édition Fêtes 2026).
 *
 * La version festive vit sur la branche preview/edition-fetes-2026 : on la
 * compile et on la sert en local (next build && next start -p 3210), puis :
 *
 *   node scripts/noel/capture-site-festif.cjs [http://localhost:3210]
 *
 * Lecture seule : aucune donnée n'est envoyée, rien n'est déployé.
 * Sorties : public/noel/site/*.png et src/noel/data/site.json
 */
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const BASE = process.argv[2] || "http://localhost:3210";
const OUT = path.join(__dirname, "..", "..", "public", "noel", "site");
const META = path.join(__dirname, "..", "..", "src", "noel", "data", "site.json");

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ args: ["--lang=fr-FR"] });
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    locale: "fr-FR",
    timezoneId: "Africa/Douala",
  });
  const p = await ctx.newPage();
  await p.goto(BASE + "/", { waitUntil: "networkidle" });
  await p.waitForTimeout(2500);
  const season = await p.evaluate(() => document.documentElement.getAttribute("data-season"));
  if (season !== "fetes") throw new Error("La version festive n'est pas active (data-season=" + season + ")");
  // Accueil festif : quelques images successives (neige et lumières animées)
  for (let i = 0; i < 6; i++) {
    await p.screenshot({ path: path.join(OUT, `accueil-${i}.jpg`), type: "jpeg", quality: 90 });
    await p.waitForTimeout(220);
  }
  // La section « Édition de saison » n'est pas capturée : son compte à rebours
  // (« N jours avant Noël ») serait faux dès le lendemain dans le film.
  const edition = null;
  fs.writeFileSync(META, JSON.stringify({ source: "preview/edition-fetes-2026 (local)", season, edition, capturedAt: new Date().toISOString() }, null, 2) + "\n");
  await browser.close();
  console.log("ok", season, edition);
})();
