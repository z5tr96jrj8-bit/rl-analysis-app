import { chromium } from "playwright";
const url = process.argv[2] || "http://localhost:4173/";
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] });
const p = await b.newPage({ viewport: { width: 1180, height: 820 } });
await p.goto(url); await p.waitForSelector("#view-home");
await p.getByText("Nouveau match").first().click();
await p.fill("#f-home", "A"); await p.fill("#f-away", "B"); await p.click(".nm-cta");
await p.getByText("Coup d'envoi").first().click(); await p.waitForTimeout(300);
for (const n of [100, 300, 600, 1000]) {
  const ms = await p.evaluate((n) => { const bs = [...document.querySelectorAll("#events button.pb[data-team=home]:not(.flag)")]; const t = performance.now(); for (let i = 0; i < n; i++) { const el = [...document.querySelectorAll("#events button.pb[data-team=home]:not(.flag)")][i % 6]; el.click(); } return performance.now() - t; }, n === 100 ? 100 : n - [100,300,600,1000][[100,300,600,1000].indexOf(n)-1]);
  console.log("ajout de", n === 100 ? 100 : n - [100,300,600,1000][[100,300,600,1000].indexOf(n)-1], "tags (total", n + ") :", ms.toFixed(0), "ms ->", (ms / (n === 100 ? 100 : n - [100,300,600,1000][[100,300,600,1000].indexOf(n)-1])).toFixed(1), "ms/tag");
}
await b.close();
