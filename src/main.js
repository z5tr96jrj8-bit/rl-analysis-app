import * as store from "./js/store.js";

/* On charge les données locales avant de lancer l'interface. */
const loaded = await store.init();
window.RLStore = { ...store, loaded };
await import("virtual:app-parts");
