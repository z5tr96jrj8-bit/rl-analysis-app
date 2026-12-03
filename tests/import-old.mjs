import { chromium } from "playwright";
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] });
let ok = true; const check = (n, c, x = "") => { console.log(c ? "OK  " : "FAIL", n, x); if (!c) ok = false; };
// 1) Ancien logiciel (copie servie localement, aucun fichier modifié) : on crée un match puis « Tout sauvegarder »
const old = await (await b.newContext({ acceptDownloads: true })).newPage();
const tags = Array.from({ length: 40 }, (_, i) => ({ id: "t" + i, p: 1, t: i * 30, team: i % 2 ? "away" : "home", ev: "tir", lbl: "Tir", d0: 5, d1: 5, third: "", lane: "", res: "" }));
await old.addInitScript((tags) => { if (!localStorage.getItem("carnet-de-tags.v1")) localStorage.setItem("carnet-de-tags.v1", JSON.stringify({ m1: { id: "m1", home: "Rennes", away: "Metz", date: "2026-01-01", comp: "", createdAt: 1, updatedAt: 1, period: 1, phase: "done", clock: { running: false, startedAt: 0, acc: 0 }, tags, lists: [] } })); }, tags);
await old.goto("http://localhost:4180/index.html"); await old.waitForSelector("#view-home");
await old.getByText("Mes projets").first().click().catch(() => {});
const [dl] = await Promise.all([old.waitForEvent("download"), old.evaluate(() => document.getElementById("btn-backup").click())]);
await dl.saveAs("shots/sauvegarde-ancien.json");
// 2) Nouveau logiciel : importer ce fichier
const nw = await (await b.newContext()).newPage();
await nw.goto("http://localhost:4173/"); await nw.waitForSelector("#view-home");
await nw.setInputFiles("#import-file", "shots/sauvegarde-ancien.json"); await nw.waitForTimeout(800);
await nw.reload(); await nw.waitForSelector("#view-home");
const n = await nw.evaluate(() => Object.values(window.RLStore.loaded.matches).map(m => (m.tags || []).length));
check("match de l'ancien logiciel récupéré avec ses 40 tags", n.includes(40), JSON.stringify(n));
await b.close(); process.exit(ok ? 0 : 1);
