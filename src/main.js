import * as store from "./js/store.js";

/* On charge les données locales avant de lancer l'interface. */
const loaded = await store.init();

/* Première ouverture sur un domaine partagé avec l'ancien logiciel : on COPIE (lecture seule) ses matchs.
   L'ancien logiciel n'est jamais modifié. Les vidéos ne sont pas copiées : on les relie en les rechoisissant. */
if (!Object.keys(loaded.matches).length && !localStorage.getItem("rl2.imported")) {
  try {
    const old = JSON.parse(localStorage.getItem("carnet-de-tags.v1") || "null");
    if (old && typeof old === "object" && Object.keys(old).length) {
      loaded.matches = JSON.parse(JSON.stringify(old));
      store.saveMatches(loaded.matches);
      try { const p = JSON.parse(localStorage.getItem("carnet-de-tags.prefs") || "null"); if (p) { loaded.prefs = p; store.savePrefs(p); } } catch (e) {}
      await store.flush();
    }
    localStorage.setItem("rl2.imported", "1");
  } catch (e) {}
}
window.RLStore = { ...store, loaded };
await import("virtual:app-parts");
