import { chromium } from "playwright";
const [,, url, out, w, h] = process.argv;
const b = await chromium.launch({executablePath:"/opt/pw-browsers/chromium",args:["--no-sandbox"]}); const p = await b.newPage({ viewport: { width: +w, height: +h } });
const errs=[]; p.on("pageerror",e=>errs.push(String(e))); p.on("console",m=>{if(m.type()==="error")errs.push(m.text())});
const t=Date.now(); await p.goto(url,{waitUntil:"load"}); const load=Date.now()-t;
await p.screenshot({ path: out }); console.log(out, "load ms", load, "errors", JSON.stringify(errs)); await b.close();
