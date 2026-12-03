import { chromium } from "playwright";
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] });
for (const [name, w, h] of [["ipad", 1180, 820], ["pc", 1600, 900]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  const errs = []; p.on("pageerror", e => errs.push(String(e)));
  await p.goto("http://localhost:4173/"); await p.waitForSelector("#view-home");
  await p.getByText("Nouveau match").first().click();
  await p.fill("#f-home", "Rennes"); await p.fill("#f-away", "Metz"); await p.click(".nm-cta");
  await p.getByText("Coup d'envoi").first().click(); await p.waitForTimeout(300);
  await p.evaluate(() => { for (let i = 0; i < 120; i++) document.querySelectorAll("#events button.pb:not(.flag)")[i % 12].click(); });
  await p.waitForTimeout(400); await p.screenshot({ path: `shots/codage-${name}.png` });
  await p.getByText("Analyse", { exact: true }).first().click(); await p.waitForTimeout(600);
  await p.screenshot({ path: `shots/analyse-${name}.png` });
  console.log(name, "erreurs:", errs.length); await p.close();
}
await b.close();
