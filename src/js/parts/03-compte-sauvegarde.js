  /* ============ Sauvegarde sur le compte (facultative) ============ */
  var cloud = null;           // référence de collection privée, ou null
  var cloudState = "local";   // local | syncing | synced | error
  var dirty = {};
  var flushTimer = null;
  var flushing = false;

  function setCloudState(s) { cloudState = s; renderSync(); }
  function renderSync() {
    var txt = {
      local: "Enregistré sur cet appareil",
      syncing: "Sauvegarde en cours",
      synced: "Synchronisé en ligne",
      error: "Enregistré sur cet appareil, sauvegarde en attente"
    }[cloudState];
    $("sync-home").textContent = txt;
    var sl = $("sync-line"); if (sl) sl.textContent = sync && cloud ? txt : "Enregistré sur cet appareil uniquement. Touche l’icône de connexion sur l’accueil pour relier tes appareils.";
    var sb = $("btn-sync"); if (sb) { var son = !!(sync && cloud); sb.classList.toggle("on", son); sb.setAttribute("aria-label", son ? "Connexion et synchronisation (connecté)" : "Connexion et synchronisation (non connecté)"); }
    var prs = $("pr-sync"); if (prs) prs.textContent = txt;
  }
  function markDirty(id) {
    if (!cloud) return;
    dirty[id] = true;
    setCloudState("syncing");
    clearTimeout(flushTimer);
    flushTimer = setTimeout(flush, 1500);
  }
  function flush() {
    if (!cloud || flushing) return;
    var ids = Object.keys(dirty);
    if (!ids.length) { setCloudState("synced"); return; }
    flushing = true;
    var failed = false;
    var i = 0;
    function next() {
      if (i >= ids.length) {
        flushing = false;
        if (failed) { setCloudState("error"); clearTimeout(flushTimer); flushTimer = setTimeout(flush, 20000); }
        else if (Object.keys(dirty).length) { flush(); }
        else setCloudState("synced");
        return;
      }
      var id = ids[i++];
      var m = matches[id];
      if (!m) { delete dirty[id]; next(); return; }
      var stamp = m.updatedAt;
      var body;
      try { body = JSON.parse(JSON.stringify(m)); } catch (e) { delete dirty[id]; next(); return; }
      var p;
      try { p = cloud.doc(id).set(body); } catch (e) { delete dirty[id]; next(); return; }
      p.then(function () {
        if (matches[id] && matches[id].updatedAt === stamp) delete dirty[id];
        next();
      }, function (err) {
        var code = err && err.code;
        if (code === "unavailable" || code === "resource_exhausted") { failed = true; next(); }
        else { cloud = null; dirty = {}; flushing = false; setCloudState("local"); }
      });
    }
    next();
  }
  function pull() {
    if (!cloud) return Promise.resolve();
    return cloud.limit(500).get().then(function (snap) {
      var changed = false;
      var seen = {};
      snap.docs.forEach(function (d) {
        var r = d.data();
        if (!r || typeof r !== "object") return;
        seen[d.id] = true;
        var l = matches[d.id];
        var ru = Number(r.updatedAt) || 0;
        if (!l || ru > (Number(l.updatedAt) || 0)) {
          matches[d.id] = JSON.parse(JSON.stringify(r));
          matches[d.id].id = d.id;
          changed = true;
        } else if ((Number(l.updatedAt) || 0) > ru) {
          dirty[d.id] = true;
        }
      });
      Object.keys(matches).forEach(function (id) { if (!seen[id]) dirty[id] = true; });
      if (changed) { saveLocal(); if (currentMatchId && !cur()) { currentMatchId = null; } renderAll(); }
      if (Object.keys(dirty).length) { setCloudState("syncing"); flush(); } else setCloudState("synced");
    }, function () { setCloudState("error"); });
  }
  function initCloud() {
    if (!window.claude || typeof window.claude.use !== "function") return;
    Promise.all([window.claude.use("db"), window.claude.use("user")]).then(function (r) {
      var db = r[0], user = r[1];
      if (!db || !user) return null;
      return user.id().then(function (id) {
        if (!id) return;
        cloud = db.collection("data/users/" + id);
        return pull();
      });
    }).catch(function () { cloud = null; setCloudState("local"); });
  }
