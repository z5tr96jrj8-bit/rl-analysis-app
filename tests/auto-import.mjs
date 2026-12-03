import { chromium } from "playwright";
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] });
const p = await (await b.newContext()).newPage();
await p.addInitScript(() => { if (!localStorage.getItem("carnet-de-tags.v1")) localStorage.setItem("carnet-de-tags.v1", JSON.stringify({ m1: { id: "m1", home: "Ancien", away: "Match", tags: [{ id: "t1", p: 1, t: 5, team: "home", ev: "tir", lbl: "Tir", d0: 5, d1: 5 }], lists: [] } })); });
await p.goto("http://localhost:4173/"); await p.waitForSelector("#view-home");
const r = await p.evaluate(() => ({ n: Object.keys(window.RLStore.loaded.matches), old: localStorage.getItem("carnet-de-tags.v1") !== null }));
console.log(r.n.includes("m1") && r.old ? "OK   import automatique, ancien stockage intact" : "FAIL", JSON.stringify(r));
await b.close(); process.exit(r.n.includes("m1") && r.old ? 0 : 1);
