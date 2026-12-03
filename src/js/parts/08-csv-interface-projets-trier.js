  /* ============ Écran toujours allumé (si l'appareil l'autorise) ============ */
  var wake = null;
  function requestWake() {
    try {
      if (navigator.wakeLock && navigator.wakeLock.request) {
        navigator.wakeLock.request("screen").then(function (w) { wake = w; }, function () {});
      }
    } catch (e) {}
  }
  function releaseWake() { try { if (wake) { wake.release(); wake = null; } } catch (e) {} }

  /* ============ Export CSV ============ */
  var exportId = null;
  var downloads = null;
  function csvCell(v, sep) {
    v = v == null ? "" : String(v);
    if (/^[=+\-@\t\r]/.test(v)) v = "'" + v;
    if (v.indexOf('"') >= 0 || v.indexOf(sep) >= 0 || /[\n\r]/.test(v)) v = '"' + v.replace(/"/g, '""') + '"';
    return v;
  }
  function buildCsv(m, sep) {
    var head = ["match", "date", "competition", "periode", "temps_match", "secondes_match", "temps_periode", "temps_video", "secondes_video", "clip_debut", "clip_fin", "clip_duree_s", "ligne", "evenement", "tiers", "couloir", "resultat", "note"];
    var rows = [head];
    var lineOf = {};
    tlRows(m).forEach(function (r, i) { r.tags.forEach(function (t) { lineOf[t.id] = i + 1; }); });
    var tags = m.tags.slice().sort(function (a, b) { return (a.p - b.p) || (a.t - b.t); });
    tags.forEach(function (t) {
      var mt = matchTime(t.p, t.t);
      rows.push([
        m.home + " - " + m.away, m.date || "", m.comp || "",
        PERIODS[t.p] ? PERIODS[t.p].name : t.p,
        fmt(mt), mt, fmt(t.t),
        t.v != null ? fmtLong(t.v) : "", t.v != null ? Math.floor(t.v) : "",
        t.v != null ? fmtLong(Math.max(0, t.v - pre(t))) : fmt(Math.max(0, mt - pre(t))),
        t.v != null ? fmtLong(t.v + post(t)) : fmt(mt + post(t)),
        Math.round((pre(t) + post(t)) * 10) / 10,
        lineOf[t.id] || "",
        tagLabel(t), t.third || "", t.lane || "", t.res || "", t.note || ""
      ]);
    });
    return "\uFEFF" + rows.map(function (r) { return r.map(function (c) { return csvCell(c, sep); }).join(sep); }).join("\r\n") + "\r\n";
  }
  function fileName(m) {
    var clean = function (s) { return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); };
    return (m.date || "match") + "_" + (clean(m.home) || "domicile") + "_" + (clean(m.away) || "exterieur") + ".csv";
  }
  function openExport(id) {
    var m = matches[id]; if (!m || m.deleted) return;
    exportId = id;
    $("export-desc").textContent = m.home + " – " + m.away + ", " + m.tags.length + (m.tags.length > 1 ? " tags" : " tag") + ". Une ligne par tag, à ouvrir dans Excel ou Numbers.";
    $("export-msg").textContent = "";
    $("export-text").hidden = true;
    $("export-save").hidden = !downloads;
    $("export-project").hidden = !downloads;
    renderSep();
    $("export-overlay").hidden = false;
    if (!downloads) showCsvText();
  }
  function renderSep() {
    var btns = document.querySelectorAll("#export-overlay [data-sep]");
    for (var i = 0; i < btns.length; i++) btns[i].setAttribute("aria-pressed", String(btns[i].dataset.sep === prefs.sep));
    if (!$("export-text").hidden) showCsvText();
  }
  function showCsvText() {
    var m = matches[exportId]; if (!m) return;
    var ta = $("export-text");
    ta.value = buildCsv(m, prefs.sep).replace(/^\uFEFF/, "");
    ta.hidden = false;
  }
  function saveCsv() {
    var m = matches[exportId]; if (!m) return;
    if (!m.tags.length) { $("export-msg").textContent = "Ce match n'a encore aucun tag à exporter."; return; }
    if (!downloads) { showCsvText(); return; }
    $("export-msg").textContent = "";
    downloads.save({ filename: fileName(m), data: buildCsv(m, prefs.sep) }).then(function () {
      $("export-msg").textContent = "Fichier enregistré : " + fileName(m);
    }, function (err) {
      var code = err && err.code;
      if (code === "declined") $("export-msg").textContent = "Enregistrement annulé.";
      else if (code === "rate_limited") $("export-msg").textContent = "Une demande est déjà ouverte. Réessaie dans un instant.";
      else { $("export-msg").textContent = "L'enregistrement de fichier n'est pas disponible ici. Copie le CSV ci-dessous et colle-le dans un fichier."; showCsvText(); }
    });
  }
  function copyCsv() {
    showCsvText();
    var ta = $("export-text");
    var done = function () { $("export-msg").textContent = "CSV copié. Colle-le dans Notes, un mail ou un fichier .csv."; };
    var manual = function () {
      ta.focus(); ta.select();
      try { if (document.execCommand("copy")) { done(); return; } } catch (e) {}
      $("export-msg").textContent = "Le texte est sélectionné : fais Copier depuis le menu.";
    };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(done, manual);
      else manual();
    } catch (e) { manual(); }
  }

  /* ============ Événements d'interface ============ */
  var pendingVideo = null;
  function renderPendingVideo() {
    $("f-video-name").textContent = pendingVideo ? pendingVideo.name : "Aucune vidéo choisie. Sans vidéo, le match se tague en direct avec le chrono.";
    $("f-video-cta").textContent = pendingVideo ? "Changer de vidéo" : "Choisir la vidéo";
    $("f-video-clear").hidden = !pendingVideo;
  }
  $("f-video-btn").addEventListener("click", function () { $("f-video").value = ""; $("f-video").click(); });
  $("f-video").addEventListener("change", function () {
    var f = $("f-video").files && $("f-video").files[0];
    if (f) { pendingVideo = f; renderPendingVideo(); }
  });
  $("f-video-clear").addEventListener("click", function () { pendingVideo = null; renderPendingVideo(); });
  $("video-ask-btn").addEventListener("click", function () { videoAction("pick"); });
  $("new-match").addEventListener("submit", function (e) {
    e.preventDefault();
    var home = $("f-home").value.trim(), away = $("f-away").value.trim();
    if (!home || !away) { $("form-error").textContent = "Indique le nom des deux équipes."; return; }
    $("form-error").textContent = "";
    var m = {
      id: uid("m"), home: home, away: away, date: $("f-date").value || "", comp: $("f-comp").value.trim(),
      createdAt: Date.now(), updatedAt: Date.now(),
      period: 1, phase: "pre", clock: { running: false, startedAt: 0, acc: 0 }, tags: []
    };
    matches[m.id] = m;
    touch(m);
    $("f-home").value = ""; $("f-away").value = ""; $("f-comp").value = "";
    var pjSel = $("f-proj").value, pjD = pjSel && pjDoc(pjSel);
    if (pjD) { pjD.matchIds = (pjD.matchIds || []).concat([m.id]); touch(pjD); pjId = pjD.id; }
    var vf = pendingVideo; pendingVideo = null; renderPendingVideo();
    openMatch(m.id);
    if (vf) loadVideoFile(vf);
  });

  function delMatch(id) {
    var m = matches[id]; if (!m) return;
    snapshot(m);
    matches[m.id] = { id: m.id, deleted: true, updatedAt: Date.now() };
    saveLocal(); markDirty(m.id); vsRemove(m.id);
    renderHome();
    showToast("Match supprimé.", true);
  }
  $("match-list").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-mmenu]");
    if (b) {
      var id = b.dataset.mmenu, items = [["Exporter (CSV)", function () { openExport(id); }]];
      if (vsMeta[id]) items.push(["Libérer la vidéo", function () { vsRemove(id).then(function () { renderHome(); showToast("Vidéo retirée de l'appareil. Les tags sont conservés.", false); }); }]);
      items.push(["Supprimer le match", function () { delMatch(id); }, true]);
      openPop(b, items); return;
    }
    var row = e.target.closest("[data-open]"); if (row) openMatch(row.dataset.open);
  });
  $("match-list").addEventListener("keydown", function (e) { if ((e.key === "Enter" || e.key === " ") && e.target.dataset && e.target.dataset.open) { e.preventDefault(); openMatch(e.target.dataset.open); } });
  /* Petit menu « ⋯ » */
  function openPop(anchor, items) {
    var pop = $("pop"); pop.textContent = "";
    items.forEach(function (it) { var b = el("button", it[2] ? "dg" : "", it[0]); b.type = "button"; b.addEventListener("click", function () { closePop(); it[1](); }); pop.appendChild(b); });
    pop.hidden = false;
    var r = anchor.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
    pop.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, r.right - w)) + "px";
    pop.style.top = (r.bottom + 6 + h > window.innerHeight ? Math.max(8, r.top - h - 6) : r.bottom + 6) + "px";
  }
  function closePop() { $("pop").hidden = true; $("pr-menu").hidden = true; $("pr-more").setAttribute("aria-expanded", "false"); }
  document.addEventListener("click", function (e) { if (!e.target.closest("#pop, [data-mmenu], [data-pmenu], #pr-more, #pr-menu")) closePop(); });
  window.addEventListener("scroll", function () { if (!$("pop").hidden) closePop(); }, { passive: true });
  $("pr-more").addEventListener("click", function () { var m = $("pr-menu"); $("pop").hidden = true; m.hidden = !m.hidden; $("pr-more").setAttribute("aria-expanded", String(!m.hidden)); $("pr-conn").hidden = !$("btn-sync"); });
  $("pr-menu").addEventListener("click", function (e) { if (e.target.closest("button")) setTimeout(closePop, 0); });
  $("pr-conn").addEventListener("click", function () { var b = $("btn-sync"); if (b) b.click(); });
  var prTab = null;
  function renderPrTabs() {
    var np = projects().length, nm = liveMatches().length;
    if (!prTab) prTab = np ? "projects" : "matches";
    $("pr-tab-p").textContent = "Projets · " + np; $("pr-tab-m").textContent = "Matchs · " + nm;
    $("pr-tab-p").setAttribute("aria-selected", String(prTab === "projects")); $("pr-tab-m").setAttribute("aria-selected", String(prTab === "matches"));
    $("pr-projects").hidden = prTab !== "projects"; $("pr-matches").hidden = prTab !== "matches";
    $("pr-new").textContent = prTab === "projects" ? "+ Nouveau projet" : "+ Nouveau match";
  }
  document.querySelector(".pr-seg").addEventListener("click", function (e) { var b = e.target.closest("[data-prtab]"); if (!b) return; prTab = b.dataset.prtab; $("pj-form").hidden = true; renderPrTabs(); });
  $("pr-new").addEventListener("click", function () { if (prTab === "projects") openPjForm(null); else showHome("new"); });

  $("btn-back").addEventListener("click", function () { showHome("projects"); });

  /* ============ Projets : plusieurs matchs, onglets, page Trier ============ */
  var pjId = null, pjEditing = null;
  function projects() {
    return Object.keys(matches).map(function (k) { return matches[k]; })
      .filter(function (a) { return a && !a.deleted && a.kind === "project"; })
      .sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
  }
  function pjDoc(id) { var a = matches[id || pjId]; return a && !a.deleted && a.kind === "project" ? a : null; }
  function pjMatches(a) { return (a.matchIds || []).map(function (id) { return matches[id]; }).filter(function (m) { return m && !m.deleted && Array.isArray(m.tags); }); }
  function pjOf(matchId) { var l = projects(); for (var i = 0; i < l.length; i++) if ((l[i].matchIds || []).indexOf(matchId) >= 0) return l[i]; return null; }
  /* Nom court d'un match dans un projet : l'adversaire (l'équipe qui n'est pas commune à tous les matchs). */
  function pjLabel(a, m) {
    var ms = pjMatches(a), common = null;
    if (ms.length >= 2) [m.home, m.away].forEach(function (t) { if (!common && ms.every(function (x) { return x.home === t || x.away === t; })) common = t; });
    var lab = common ? (m.home === common ? m.away : m.home) : m.home + " – " + m.away;
    return lab.length > 22 ? lab.slice(0, 21) + "…" : lab;
  }
  function renderPjHome() {
    var list = $("pj-list"); list.textContent = "";
    projects().forEach(function (a) {
      var c = el("div", "pj-card");
      var head = el("div"); head.appendChild(el("div", "n", a.name));
      var ms = pjMatches(a), n = 0; ms.forEach(function (m) { n += m.tags.length; });
      head.appendChild(el("div", "m", ms.length + (ms.length > 1 ? " matchs · " : " match · ") + n + (n > 1 ? " tags" : " tag")));
      c.appendChild(head);
      var chips = el("div", "pj-chips"); ms.forEach(function (m) { chips.appendChild(el("span", "pj-chip", pjLabel(a, m))); }); c.appendChild(chips);
      var o = el("button", "btn primary open", "Ouvrir"); o.type = "button"; o.dataset.popen = a.id; c.appendChild(o);
      var d = el("button", "dots-btn", "⋯"); d.type = "button"; d.dataset.pmenu = a.id; d.setAttribute("aria-label", "Options du projet"); c.appendChild(d);
      list.appendChild(c);
    });
    var nw = el("button", "pj-new", "+ Nouveau projet"); nw.type = "button"; nw.dataset.pnew = "1"; list.appendChild(nw);
  }
  function openPjForm(a) {
    pjEditing = a ? a.id : null;
    var box = $("pj-checks"); box.textContent = "";
    var ms = liveMatches();
    ms.forEach(function (m) {
      var lab = el("label"), cb = el("input"); cb.type = "checkbox"; cb.value = m.id;
      cb.checked = !!(a && (a.matchIds || []).indexOf(m.id) >= 0);
      lab.appendChild(cb);
      var meta = [m.home + " – " + m.away]; if (m.date) meta.push(m.date.split("-").reverse().join("/")); meta.push(m.tags.length + " tags");
      if (vsMeta[m.id]) meta.push("vidéo gardée");
      lab.appendChild(el("span", "", meta.join(" · ")));
      box.appendChild(lab);
    });
    if (!ms.length) box.appendChild(el("p", "pj-none", "Aucun match pour l'instant. Tu peux créer le projet maintenant, puis lui ajouter des matchs avec « Nouveau match »."));
    $("pj-name").value = a ? a.name : "";
    $("pj-err").textContent = "";
    $("pj-submit").textContent = a ? "Enregistrer" : "Créer le projet";
    prTab = "projects"; renderPrTabs();
    $("pj-form").hidden = false;
    $("pj-form").scrollIntoView({ block: "nearest" });
    $("pj-name").focus();
  }
  $("pj-cancel").addEventListener("click", function () { $("pj-form").hidden = true; pjEditing = null; });
  $("pj-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var ids = [].slice.call($("pj-checks").querySelectorAll("input:checked")).map(function (c) { return c.value; });
    var name = $("pj-name").value.trim();
    var a = pjEditing && pjDoc(pjEditing);
    if (a) {
      var keep = (a.matchIds || []).filter(function (id) { return ids.indexOf(id) >= 0; });
      ids.forEach(function (id) { if (keep.indexOf(id) < 0) keep.push(id); });
      a.matchIds = keep; a.name = name || a.name;
    } else {
      /* Ordre : du plus ancien au plus récent */
      ids.sort(function (x, y) { var mx = matches[x], my = matches[y]; return ((mx.date || "") + (mx.createdAt || 0)).localeCompare((my.date || "") + (my.createdAt || 0)); });
      a = { id: uid("p"), kind: "project", name: name || "Projet", matchIds: ids, stars: {}, createdAt: Date.now() };
      matches[a.id] = a;
    }
    touch(a);
    $("pj-form").hidden = true; pjEditing = null;
    pjId = a.id;
    var first = pjMatches(a)[0];
    if (first) openMatch(first.id);
    else { renderHome(); showToast("Projet créé. Ajoute-lui des matchs avec « Nouveau match », en choisissant ce projet.", false); }
  });
  function delProject(id) {
    var p = matches[id]; if (!p) return;
    snapshot(p);
    matches[p.id] = { id: p.id, deleted: true, updatedAt: Date.now() };
    saveLocal(); markDirty(p.id); renderHome();
    showToast("Projet supprimé. Ses matchs, eux, sont conservés.", true);
  }
  $("pj-list").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.dataset.pnew) { openPjForm(null); return; }
    if (b.dataset.pmenu) { var id = b.dataset.pmenu; openPop(b, [["Modifier", function () { openPjForm(pjDoc(id)); }], ["Supprimer le projet", function () { delProject(id); }, true]]); return; }
    if (b.dataset.popen) { var a = pjDoc(b.dataset.popen); if (!a) return; pjId = a.id; var ms = pjMatches(a); var last = ms.filter(function (m) { return m.id === a.last; })[0] || ms[0]; if (last) openMatch(last.id); else openPjForm(a); }
    else if (b.dataset.pedit) openPjForm(pjDoc(b.dataset.pedit));
    else if (b.dataset.pdel) {
      var p = matches[b.dataset.pdel]; if (!p) return;
      snapshot(p);
      matches[p.id] = { id: p.id, deleted: true, updatedAt: Date.now() };
      saveLocal(); markDirty(p.id); renderHome();
      showToast("Projet supprimé. Ses matchs, eux, sont conservés.", true);
    }
  });
  function renderPTabs(m) {
    var box = $("ptabs");
    var a = pjId && pjDoc() && (pjDoc().matchIds || []).indexOf(m.id) >= 0 ? pjDoc() : pjOf(m.id);
    pjId = a ? a.id : null;
    box.hidden = !a; box.textContent = "";
    if (!a) return;
    if (a.last !== m.id) { a.last = m.id; saveLocal(); }
    pjMatches(a).forEach(function (x) {
      var b = el("button", "ptab" + (x.id === m.id ? " on" : "")); b.type = "button"; b.dataset.ptab = x.id;
      if (vsMeta[x.id]) { var d = el("span", "dot"); d.title = "Vidéo gardée sur l'appareil"; b.appendChild(d); }
      b.appendChild(document.createTextNode(pjLabel(a, x)));
      b.title = x.home + " – " + x.away;
      box.appendChild(b);
    });
    var add = el("button", "ptab add", "+"); add.type = "button"; add.dataset.padd = "1"; add.setAttribute("aria-label", "Ajouter un match au projet"); box.appendChild(add);
    box.appendChild(el("span", "sep"));
    var so = el("button", "ptab sort", "⇅ Trier"); so.type = "button"; so.dataset.psort = "1"; box.appendChild(so);
  }
  $("ptabs").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.dataset.ptab) { if (!cur() || cur().id !== b.dataset.ptab) openMatch(b.dataset.ptab); }
    else if (b.dataset.padd) { var a = pjDoc(); if (!a) return; showHome("projects"); openPjForm(a); }
    else if (b.dataset.psort) openSort();
  });

  /* ---- Page Trier ---- */
  var sv = { cat: null, match: "all", cur: null, end: null, star: false, mid: null, pending: null, back: null };
  var svUrls = {};   // vidéos ouvertes pendant la séance, par match
  function svGroups(a) {
    var g = {}, order = [];
    /* Tous les boutons du panel apparaissent, même sans clip, comme sur l'écran du match */
    padButtons().forEach(function (b) { if (!g[b.label]) { g[b.label] = { label: b.label, color: b.color, clips: [] }; order.push(b.label); } });
    pjMatches(a).forEach(function (m) {
      m.tags.forEach(function (t) {
        var k = tagLabel(t);
        if (!g[k]) { g[k] = { label: k, color: tagColor(t), clips: [] }; order.push(k); }
        g[k].clips.push({ m: m, t: t, key: m.id + ":" + t.id });
      });
    });
    var pos = {}; padButtons().forEach(function (b, i) { if (!(b.label in pos)) pos[b.label] = i; });
    order.sort(function (x, y) { return (x in pos ? pos[x] : 999) - (y in pos ? pos[y] : 999) || x.localeCompare(y); });
    return order.map(function (k) {
      g[k].clips.sort(function (p, q) { return (a.matchIds.indexOf(p.m.id) - a.matchIds.indexOf(q.m.id)) || ((tlPos(p.m, p.t) || 0) - (tlPos(q.m, q.t) || 0)); });
      return g[k];
    });
  }
  function svFilter(a, clips) {
    return clips.filter(function (c) { return (sv.match === "all" || c.m.id === sv.match) && (!sv.star || (a.stars && a.stars[c.key])); });
  }
  function svVisible(a) { var g = svGroups(a).filter(function (x) { return x.label === sv.cat; })[0]; return g ? svFilter(a, g.clips) : []; }
  function openSort() {
    var a = pjDoc(); if (!a) return;
    sv.back = currentMatchId;
    savePos(true); unloadVideo(); currentMatchId = null; currentTagId = null;
    sv.cur = null; sv.end = null; sv.mid = null; sv.pending = null;
    if (sv.match !== "all" && (a.matchIds || []).indexOf(sv.match) < 0) sv.match = "all";
    $("view-home").hidden = true; $("view-match").hidden = true; $("view-sort").hidden = false;
    var v = $("sv-video"); v.pause(); v.removeAttribute("src"); delete v.dataset.match; v.load();
    svEmpty("Choisis un tag à gauche, puis un clip.", false);
    renderSort(); window.scrollTo(0, 0); requestWake();
  }
  function leaveSort() {
    if ($("view-sort").hidden) return;
    if (svRec) svRecCancel("");
    var v = $("sv-video"); v.pause(); v.removeAttribute("src"); delete v.dataset.match; v.load();
    Object.keys(svUrls).forEach(function (k) { try { URL.revokeObjectURL(svUrls[k]); } catch (e) {} }); svUrls = {};
    $("view-sort").hidden = true;
  }
  $("sv-back").addEventListener("click", function () {
    var a = pjDoc(), back = sv.back && matches[sv.back] ? sv.back : (a && pjMatches(a)[0] ? pjMatches(a)[0].id : null);
    if (back) openMatch(back); else showHome("projects");
  });
  function renderSort() {
    var a = pjDoc(); if (!a) { leaveSort(); showHome("projects"); return; }
    var ms = pjMatches(a);
    $("sv-head").textContent = "Trier · " + a.name;
    var seg = $("sv-seg"); seg.textContent = "";
    var all = el("button", sv.match === "all" ? "on" : "", "Tous les matchs"); all.type = "button"; all.dataset.smatch = "all"; seg.appendChild(all);
    ms.forEach(function (m) {
      var b = el("button", sv.match === m.id ? "on" : ""); b.type = "button"; b.dataset.smatch = m.id; b.title = m.home + " – " + m.away;
      if (vsMeta[m.id]) b.appendChild(el("span", "dot"));
      b.appendChild(document.createTextNode(pjLabel(a, m)));
      seg.appendChild(b);
    });
    $("sv-star-only").setAttribute("aria-pressed", String(sv.star));
    var list = $("sv-cats"); list.textContent = "";
    var groups = svGroups(a);
    if (sv.cat && !groups.some(function (x) { return x.label === sv.cat; })) sv.cat = null;
    $("sv-cat-back").hidden = !sv.cat;
    if (!sv.cat) {
      $("sv-side-title").textContent = sv.match === "all" ? "Par tag · tous les matchs" : "Par tag · " + pjLabel(a, matches[sv.match]);
      var shown = 0;
      groups.forEach(function (g, i) {
        var n = svFilter(a, g.clips).length;
        var li = el("li"), b = el("button"); b.type = "button"; b.dataset.scat = g.label;
        if (!n) b.className = "zero";
        b.appendChild(el("span", "nn", String(i + 1)));
        var sw = el("span", "sw"); sw.style.background = g.color; b.appendChild(sw);
        b.appendChild(el("span", "nm", g.label));
        b.appendChild(el("span", "ct", n + (n > 1 ? " clips" : " clip")));
        li.appendChild(b); list.appendChild(li); shown++;
      });
      if (!shown) list.appendChild(el("li", "cat-none", "Aucun tag dans ton panel."));
      else if (sv.star && !groups.some(function (g) { return svFilter(a, g.clips).length; })) list.insertBefore(el("li", "cat-none", "Aucun clip gardé pour l'instant. Ouvre un tag et touche ☆ sur un clip pour le garder."), list.firstChild);
    } else {
      var clips = svVisible(a), total = (groups.filter(function (x) { return x.label === sv.cat; })[0] || { clips: [] }).clips.length;
      $("sv-side-title").textContent = sv.cat + " · " + clips.length + (clips.length !== total ? " / " + total : "");
      var lastM = null;
      clips.forEach(function (c) {
        if (c.m !== lastM) { lastM = c.m; list.appendChild(el("li", "sv-grp", c.m.home + " – " + c.m.away)); }
        var li = el("li", "sv-clip" + (sv.cur && sv.cur.key === c.key ? " on" : ""));
        var b = el("button"); b.type = "button"; b.dataset.sclip = c.key;
        var x = tlPos(c.m, c.t);
        b.appendChild(el("span", "tm", x != null ? fmt(x) : "--:--"));
        b.appendChild(el("span", "nm", c.t.note || c.t.res || ""));
        var on = !!(a.stars && a.stars[c.key]);
        var st = el("button", "st", on ? "★" : "☆"); st.type = "button"; st.dataset.sstar = c.key;
        st.setAttribute("aria-pressed", String(on)); st.setAttribute("aria-label", "Garder ce clip");
        li.appendChild(b); li.appendChild(st); list.appendChild(li);
      });
      if (!clips.length) list.appendChild(el("li", "cat-none", sv.star ? "Aucun clip gardé dans ce tag." : "Aucun clip de ce tag dans ce match."));
    }
    renderSvBar();
  }
  var PLAY_SVG = '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>';
  var PAUSE_SVG = '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>';
  function renderSvExport(a) {
    var b = $("sv-export"); if (!b) return;
    var clips = a && sv.cat ? svVisible(a) : [];
    var dur = 0; clips.forEach(function (c) { dur += pre(c.t) + post(c.t); });
    b.disabled = !clips.length || !!svRec;
    b.textContent = clips.length ? "Exporter le montage (" + clips.length + (clips.length > 1 ? " clips · " : " clip · ") + fmt(dur) + ")" : "Exporter le montage";
    b.title = sv.cat ? "" : "Ouvre un tag pour exporter ses clips";
  }
  function renderSvBar() {
    var a = pjDoc(), v = $("sv-video");
    renderSvExport(a);
    $("sv-play").innerHTML = v.paused ? PLAY_SVG : PAUSE_SVG;
    var now = $("sv-now"); now.textContent = "";
    if (!sv.cur || !a) {
      if (sv.mid && matches[sv.mid]) now.textContent = matches[sv.mid].home + " – " + matches[sv.mid].away;
      $("sv-star").hidden = true; return;
    }
    var x = tlPos(sv.cur.m, sv.cur.t);
    now.appendChild(document.createTextNode(tagLabel(sv.cur.t) + " · " + sv.cur.m.home + " – " + sv.cur.m.away + " · " + (x != null ? fmt(x) : "")));
    var clips = svVisible(a), i = clips.map(function (c) { return c.key; }).indexOf(sv.cur.key);
    if (i >= 0) now.appendChild(el("span", "pos", "clip " + (i + 1) + " / " + clips.length));
    var on = !!(a.stars && a.stars[sv.cur.key]);
    $("sv-star").hidden = false; $("sv-star").textContent = on ? "★ Gardé" : "☆ Garder"; $("sv-star").setAttribute("aria-pressed", String(on));
  }
  function svEmpty(text, btn) { $("sv-empty").hidden = false; $("sv-empty-text").textContent = text; $("sv-empty-btn").hidden = !btn; }
  /* Donne l'adresse de la vidéo d'un match : déjà ouverte, gardée sur l'appareil, ou rien. */
  function svUrl(m) {
    if (svUrls[m.id]) return Promise.resolve(svUrls[m.id]);
    return vsGet(m.id).then(function (f) { if (!f) return null; svUrls[m.id] = URL.createObjectURL(f); return svUrls[m.id]; });
  }
  /* Ouvre la vidéo d'un match dans le lecteur, puis lance at() une fois prête. */
  function svOpen(m, at) {
    var v = $("sv-video");
    if (!isVideo(m)) { v.pause(); svEmpty("Ce match a été tagué sans vidéo.", false); return; }
    svUrl(m).then(function (url) {
      if ($("view-sort").hidden) return;
      if (!url) {
        v.pause(); sv.pending = { m: m, at: at };
        svEmpty("La vidéo de " + m.home + " – " + m.away + " n'est pas encore sur cet appareil." + (m.video && m.video.name ? " (" + m.video.name + ")" : "") + " Choisis-la une fois, elle sera gardée.", true);
        return;
      }
      $("sv-empty").hidden = true;
      if (v.dataset.match !== m.id) { v.dataset.match = m.id; v.src = url; v.addEventListener("loadedmetadata", at, { once: true }); v.load(); }
      else at();
    });
  }
  function svPlay(c) {
    sv.cur = c; sv.end = null; sv.mid = c.m.id;
    var start = Math.max(0, tlPos(c.m, c.t) - pre(c.t)), end = tlPos(c.m, c.t) + post(c.t);
    svOpen(c.m, function () { var v = $("sv-video"); try { v.currentTime = start; } catch (err) {} sv.end = end; var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); });
    renderSort();
  }
  function svShowMatch(m) {
    sv.cur = null; sv.end = null; sv.mid = m.id;
    svOpen(m, function () { var v = $("sv-video"); v.pause(); try { v.currentTime = (m.video && m.video.pos) || 0; } catch (err) {} });
  }
