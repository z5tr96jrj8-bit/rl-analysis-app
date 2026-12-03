/* Stockage local : IndexedDB (un enregistrement par match, écriture groupée).
   Remplace le gros JSON unique du localStorage : ajouter un tag n'écrit plus que le match modifié. */
const DB = "rl-analysis", STORE = "kv";
let db = null;
const cache = new Map();     // clé -> chaîne JSON déjà écrite
const pending = new Map();   // clé -> valeur à écrire (null = supprimer)
let timer = 0, quota = 0, usage = 0;

const open = () => new Promise((res, rej) => {
  const r = indexedDB.open(DB, 1);
  r.onupgradeneeded = () => r.result.createObjectStore(STORE);
  r.onsuccess = () => res(r.result);
  r.onerror = () => rej(r.error);
});
const tx = (mode) => db.transaction(STORE, mode).objectStore(STORE);

export async function init() {
  const out = { matches: {}, prefs: null };
  try {
    db = await open();
    await new Promise((res) => {
      const rq = tx("readonly").openCursor();
      rq.onsuccess = () => {
        const c = rq.result;
        if (!c) return res();
        const k = String(c.key), v = c.value;
        if (k === "prefs") out.prefs = v; else if (k.startsWith("m:")) out.matches[k.slice(2)] = v;
        cache.set(k, JSON.stringify(v));
        c.continue();
      };
      rq.onerror = () => res();
    });
  } catch (e) { db = null; }
  try { const e = await navigator.storage.estimate(); quota = e.quota || 0; usage = e.usage || 0; } catch (e) {}
  window.addEventListener("pagehide", flush);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flush(); });
  return out;
}

/* Écrit seulement ce qui a changé (comparaison du JSON), 300 ms après la dernière modification. */
export function saveMatches(all) {
  const seen = new Set();
  for (const id of Object.keys(all)) {
    const k = "m:" + id; seen.add(k);
    const s = JSON.stringify(all[id]);
    if (cache.get(k) !== s) { cache.set(k, s); pending.set(k, all[id]); }
  }
  for (const k of [...cache.keys()]) if (k.startsWith("m:") && !seen.has(k)) { cache.delete(k); pending.set(k, null); }
  schedule();
}
export function savePrefs(p) { const s = JSON.stringify(p); if (cache.get("prefs") !== s) { cache.set("prefs", s); pending.set("prefs", p); schedule(); } }
function schedule() { clearTimeout(timer); timer = setTimeout(flush, 300); }
export function flush() {
  clearTimeout(timer);
  if (!db || !pending.size) return Promise.resolve();
  const batch = [...pending]; pending.clear();
  return new Promise((res) => {
    const t = db.transaction(STORE, "readwrite"), s = t.objectStore(STORE);
    for (const [k, v] of batch) v === null ? s.delete(k) : s.put(v, k);
    t.oncomplete = t.onerror = t.onabort = () => res();
  });
}
export function stats() {
  let data = 0; for (const [k, v] of cache) if (k !== "prefs") data += v.length * 2;
  return { data, quota };
}
