  /* ============ Démarrage ============ */
  loadLocal();
  /* Pas de commandes Apple sur la vidéo : un tap sur l'image met en lecture ou en pause. */
  $("video").addEventListener("click", function () { videoAction("vplay"); });
  /* iPad / iPhone : la vidéo se mélange à la musique d'une autre app au lieu de la couper (ou d'être coupée par elle). */
  try { if (navigator.audioSession) navigator.audioSession.type = "ambient"; } catch (e) {}
  try { var d = new Date(); $("f-date").value = d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); } catch (e) {}
  showHome("menu");
  setInterval(renderClock, 250);
  initCloud();
  /* Version autonome : les fichiers sont remis directement au navigateur. */
  var MIME = { rla: "application/json", csv: "text/csv;charset=utf-8", json: "application/json", mp4: "video/mp4", webm: "video/webm" };
  downloads = { save: function (r) {
    return new Promise(function (resolve, reject) {
      try {
        var ext = String(r.filename).split(".").pop().toLowerCase();
        var blob = r.data instanceof Blob ? r.data : new Blob([r.data], { type: MIME[ext] || "application/octet-stream" });
        var url = URL.createObjectURL(blob), a = document.createElement("a");
        a.href = url; a.download = r.filename; a.style.display = "none";
        document.body.appendChild(a); a.click();
        setTimeout(function () { try { document.body.removeChild(a); URL.revokeObjectURL(url); } catch (e) {} }, 60000);
        resolve({ status: "saved" });
      } catch (e) { reject({ code: "unavailable", message: String(e) }); }
    });
  } };
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {}); } catch (e) {}

  /* Sauvegarde complète : tous les matchs et le pupitre dans un seul fichier. */
  $("btn-backup").addEventListener("click", function () {
    savePos(true); saveLocal();
    var d = new Date(), stamp = d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
    downloads.save({ filename: "rl-analysis_sauvegarde_" + stamp + ".rla", data: JSON.stringify({ app: "carnet-de-tags", v: 1, all: matches }) })
      .then(function () { showToast("Sauvegarde complète enregistrée dans tes téléchargements.", false); },
            function () { showToast("La sauvegarde n'a pas pu être enregistrée.", false); });
  });

  /* ============ Synchronisation en ligne, facultative (base Supabase de l'utilisateur) ============ */
  var SYNC_KEY = "rl2.sync";
  /* Base du propriétaire de ce site. La clé « publishable » est faite pour être publique : l'accès aux données dépend du compte et des règles de la base. */
  var SYNC_DEFAULT = { url: "https://ywsxfikvjaxlwtzpogck.supabase.co", key: "sb_publishable_hgZrsWt9l1R2LaE78y_vaQ_7oykggbZ" };
  var sync = null;   // { url, key, email, refresh, access, exp }
  var onlineSizes = null;   // taille de chaque document en ligne, en octets
  function byteSize(o) { try { return new Blob([JSON.stringify(o)]).size; } catch (e) { return 0; } }
  function saveSync() {
    try {
      if (sync) localStorage.setItem(SYNC_KEY, JSON.stringify({ url: sync.url, key: sync.key, email: sync.email, refresh: sync.refresh }));
      else localStorage.removeItem(SYNC_KEY);
    } catch (e) {}
  }
  function sbAuth(grant, body, cfg) {
    return fetch(cfg.url + "/auth/v1/token?grant_type=" + grant, { method: "POST", headers: { apikey: cfg.key, "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (!r.ok || !j.access_token) throw { code: r.status >= 500 ? "unavailable" : "auth", message: j.error_description || j.msg || j.message || "Connexion refusée." };
          return j;
        });
      }, function () { throw { code: "unavailable", message: "Pas de réseau, ou adresse du projet incorrecte." }; });
  }
  function sbToken() {
    if (!sync) return Promise.reject({ code: "auth" });
    if (sync.access && Date.now() < sync.exp - 60000) return Promise.resolve(sync.access);
    if (!sync.refreshing) {
      var cfg = sync;
      cfg.refreshing = sbAuth("refresh_token", { refresh_token: cfg.refresh }, cfg).then(function (j) {
        cfg.access = j.access_token; cfg.refresh = j.refresh_token || cfg.refresh; cfg.exp = Date.now() + (j.expires_in || 3600) * 1000;
        cfg.refreshing = null; if (sync === cfg) saveSync();
        return cfg.access;
      }, function (e) { cfg.refreshing = null; throw e; });
    }
    return sync.refreshing;
  }
  function sbFetch(path, opts) {
    return sbToken().then(function (tok) {
      opts = opts || {};
      var h = { apikey: sync.key, Authorization: "Bearer " + tok, "Content-Type": "application/json" };
      Object.keys(opts.headers || {}).forEach(function (k) { h[k] = opts.headers[k]; });
      opts.headers = h;
      return fetch(sync.url + "/rest/v1/" + path, opts).then(function (r) {
        return r.text().then(function (t) {
          if (!r.ok) throw { code: (r.status >= 500 || r.status === 429) ? "unavailable" : (r.status === 401 ? "auth" : "invalid_argument"), message: t };
          return t ? JSON.parse(t) : null;
        });
      }, function () { throw { code: "unavailable" }; });
    });
  }
  function syncLost(e) {
    if (e && e.code === "auth") { cloud = null; setCloudState("local"); showToast("Synchronisation arrêtée : reconnecte-toi avec l'icône de connexion sur l'accueil.", false); }
    if (e && e.code === "invalid_argument") showToast("La base en ligne a refusé l'enregistrement. Vérifie que la table a bien été créée.", false);
    throw e;
  }
  function makeCloud() {
    return {
      doc: function (id) {
        return { set: function (body) {
          return sbFetch("carnet_docs?on_conflict=user_id,id", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
            body: JSON.stringify([{ id: id, body: body, updated_at: Number(body.updatedAt) || Date.now() }]) })
            .then(function (r) { if (!onlineSizes) onlineSizes = {}; onlineSizes[id] = byteSize(body); renderStore(); return r; }).catch(syncLost);
        } };
      },
      limit: function () { return this; },
      get: function () {
        return sbFetch("carnet_docs?select=id,body").then(function (rows) {
          onlineSizes = {}; (rows || []).forEach(function (r) { onlineSizes[r.id] = byteSize(r.body); }); renderStore();
          return { docs: (rows || []).map(function (r) { return { id: r.id, data: function () { return r.body; } }; }) };
        }).catch(syncLost);
      }
    };
  }
  function renderSyncDialog(msg) {
    var on = !!(sync && cloud);
    $("sync-form").hidden = on; $("sync-on").hidden = !on;
    if (on) $("sync-who").textContent = "Connecté en tant que " + sync.email + ".";
    $("sync-msg").textContent = msg || "";
  }
  $("btn-sync").addEventListener("click", function () {
    $("sy-url").value = sync ? sync.url : SYNC_DEFAULT.url; $("sy-key").value = sync ? sync.key : SYNC_DEFAULT.key;
    if (sync) $("sy-mail").value = sync.email || "";
    renderSyncDialog(""); $("sync-overlay").hidden = false;
  });
  $("sync-close").addEventListener("click", function () { $("sync-overlay").hidden = true; });
  $("sync-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var url = $("sy-url").value.trim() || SYNC_DEFAULT.url;
    /* On ne garde que l'adresse du projet, même si elle a été collée avec /rest/v1/ ou sans https:// */
    if (url && !/^https?:\/\//i.test(url)) url = "https://" + url;
    try { url = new URL(url).origin; } catch (err) { url = ""; }
    $("sy-url").value = url || $("sy-url").value;
    var key = $("sy-key").value.trim() || SYNC_DEFAULT.key, mail = $("sy-mail").value.trim(), pw = $("sy-pw").value;
    if (!/^https:\/\/[a-z0-9.-]+$/i.test(url)) { renderSyncDialog("L'adresse du projet, dans les réglages avancés, doit ressembler à https://xxxx.supabase.co"); $("sync-adv").open = true; return; }
    if (!mail || !pw) { renderSyncDialog("Saisis ton e-mail et ton mot de passe."); return; }
    if (!key) { renderSyncDialog("Il manque la clé publique, dans les réglages avancés."); $("sync-adv").open = true; return; }
    renderSyncDialog("Connexion en cours.");
    var cfg = { url: url, key: key, email: mail };
    sbAuth("password", { email: mail, password: pw }, cfg).then(function (j) {
      cfg.access = j.access_token; cfg.refresh = j.refresh_token; cfg.exp = Date.now() + (j.expires_in || 3600) * 1000;
      sync = cfg; saveSync(); $("sy-pw").value = "";
      cloud = makeCloud();
      return pull().then(function () {
        renderSyncDialog(cloud && cloudState !== "error" ? "Synchronisation active. Tes matchs sont envoyés en ligne." : "Connecté, mais la base a refusé l'accès. Vérifie que la table a bien été créée.");
        renderHome();
      });
    }, function (err) {
      renderSyncDialog(err.code === "unavailable" ? err.message : "Connexion refusée : vérifie ton e-mail et ton mot de passe.");
    });
  });
  $("sync-off").addEventListener("click", function () {
    sync = null; saveSync(); cloud = null; dirty = {}; onlineSizes = null; setCloudState("local");
    renderSyncDialog("Synchronisation désactivée. Tes matchs restent sur cet appareil."); renderHome();
  });
  function pullIfIdle() { if (cloud && !flushing && !Object.keys(dirty).length) pull(); }
  $("go-projects").addEventListener("click", pullIfIdle);
  $("btn-back").addEventListener("click", pullIfIdle);
  setInterval(function () { if (!currentMatchId && !panelMode && document.visibilityState === "visible") pullIfIdle(); }, 30000);
  try {
    var so = JSON.parse(localStorage.getItem(SYNC_KEY) || "null");
    if (so && so.url && so.key && so.refresh) { sync = so; cloud = makeCloud(); pull(); }
  } catch (e) {}
  renderSync();
