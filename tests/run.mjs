import { spawnSync } from "node:child_process";
let bad = 0;
for (const t of ["e2e", "import-old", "auto-import", "keys"]) { const r = spawnSync("node", [`tests/${t}.mjs`], { stdio: "inherit" }); if (r.status) bad++; }
process.exit(bad ? 1 : 0);
