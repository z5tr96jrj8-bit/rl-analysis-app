  /* ============ Stockage local ============ */
  function loadLocal() {
    var L = window.RLStore.loaded;
    if (L.matches && typeof L.matches === "object") matches = L.matches;
    var p = L.prefs;
    if (p && (p.sep === ";" || p.sep === ",")) prefs.sep = p.sep;
    if (p && typeof p.tlZoom === "number" && p.tlZoom >= 1 && p.tlZoom <= TL_MAX) prefs.tlZoom = p.tlZoom;
  }
  function saveLocal() { window.RLStore.saveMatches(matches); }
  function savePrefs() { window.RLStore.savePrefs(prefs); }

  function touch(m) {
    if (undoState) { undoState = null; clearTimeout(toastTimer); $("toast").hidden = true; }
    m.updatedAt = Date.now();
    saveLocal();
    markDirty(m.id);
  }
