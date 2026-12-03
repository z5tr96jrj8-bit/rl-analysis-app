  /* =====================================================================
     Atelier (beta) : écran de tag reconstruit comme la maquette validée.
     Menus, barre d'outils, panel en grille, liste des codes, barre de
     timeline, barre d'icônes. Tout est branché sur les fonctions du logiciel.
     ===================================================================== */
  var AT_I = {"cam": "<rect x=\"3\" y=\"7\" width=\"12\" height=\"10\" rx=\"1.5\"/><path d=\"m15 10.5 6-3v9l-6-3z\"/>", "chart": "<path d=\"M4 19V5M4 19h16M7 15l4-5 3 3 5-7\"/>", "check": "<path d=\"m5 12.5 4.5 4.5L19 7.5\"/>", "chevd": "<path d=\"m6 9 6 6 6-6\"/>", "chevr": "<path d=\"m9 6 6 6-6 6\"/>", "clipboard": "<rect x=\"6\" y=\"5\" width=\"12\" height=\"15\" rx=\"1\"/><path d=\"M9 5V3.5h6V5M9 10h6M9 14h6\"/>", "clock": "<circle cx=\"12\" cy=\"12\" r=\"8\"/><path d=\"M12 7.5V12l3 2\"/>", "cloud": "<path d=\"M7 18a4 4 0 0 1-.6-7.95A5.5 5.5 0 0 1 17 9.2 4.4 4.4 0 0 1 16.8 18z\"/>", "export": "<path d=\"M12 14V4M8 8l4-4 4 4M5 17v3h14v-3\"/>", "film": "<rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"1\"/><path d=\"M7.5 5v14M16.5 5v14M3 9.5h4.5M3 14.5h4.5M16.5 9.5H21M16.5 14.5H21\"/>", "full": "<path d=\"M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5\"/>", "funnel": "<path d=\"M4 5h16l-6 7.5V19l-4-2v-4.5z\"/>", "gear": "<circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M5.5 18.5l1.8-1.8M16.7 7.3l1.8-1.8\"/>", "home": "<path d=\"M3 11.5 12 4l9 7.5M5.5 10v9.5h13V10\"/>", "import": "<path d=\"M12 4v10M8 10l4 4 4-4M5 17v3h14v-3\"/>", "layers": "<path d=\"M12 4 3 9l9 5 9-5zM3 13.5l9 5 9-5\"/>", "mnext": "<path d=\"M18 5v14\"/><path d=\"M6 5v14l10-7z\" fill=\"currentColor\" stroke=\"none\"/>", "mprev": "<path d=\"M6 5v14\"/><path d=\"M18 5v14L8 12z\" fill=\"currentColor\" stroke=\"none\"/>", "pencil": "<path d=\"m5 19 1.2-4.5L16.5 4.2l3.3 3.3L9.5 17.8zM14.5 6.2l3.3 3.3\"/>", "photo": "<rect x=\"3\" y=\"7\" width=\"18\" height=\"12\" rx=\"2\"/><circle cx=\"12\" cy=\"13\" r=\"3.4\"/><path d=\"M8.5 7 10 4.5h4L15.5 7\"/>", "play": "<path d=\"M7 4.5v15l12-7.5z\" fill=\"currentColor\" stroke=\"none\"/>", "save": "<path d=\"M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6\"/>", "selbox": "<path d=\"M4 4h4M4 4v4M20 4h-4M20 4v4M4 20h4M4 20v-4M20 20h-4M20 20v-4\"/><rect x=\"8.5\" y=\"8.5\" width=\"7\" height=\"7\"/>", "share": "<circle cx=\"6\" cy=\"12\" r=\"2.2\"/><circle cx=\"18\" cy=\"6\" r=\"2.2\"/><circle cx=\"18\" cy=\"18\" r=\"2.2\"/><path d=\"m8 11 8-4M8 13l8 4\"/>", "sliders": "<path d=\"M4 7h9M19 7h1M4 17h3M13 17h7\"/><circle cx=\"16\" cy=\"7\" r=\"2.2\"/><circle cx=\"10\" cy=\"17\" r=\"2.2\"/>", "sort": "<path d=\"M7 5v14M4 16l3 3 3-3M17 19V5M14 8l3-3 3 3\"/>", "split": "<rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"1\"/><path d=\"M12 5v14\"/>", "star": "<path d=\"M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z\" fill=\"currentColor\" stroke=\"none\"/>", "staro": "<path d=\"M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z\"/>", "tag": "<path d=\"M4 4h8l8 8-8 8-8-8z\"/><circle cx=\"8.5\" cy=\"8.5\" r=\"1.3\"/>", "trophy": "<path d=\"M8 4h8v5a4 4 0 0 1-8 0zM8 6H5v1.5A3 3 0 0 0 8 10.5M16 6h3v1.5a3 3 0 0 1-3 3M12 13v4M8.5 20h7M10 17h4\"/>", "undo": "<path d=\"M8 6 4 10l4 4M4 10h10a5 5 0 0 1 0 10h-3\"/>", "user": "<circle cx=\"12\" cy=\"8\" r=\"3.6\"/><path d=\"M5 20c0-4 3.2-6 7-6s7 2 7 6\"/>", "zin": "<circle cx=\"11\" cy=\"11\" r=\"6\"/><path d=\"m15.5 15.5 4.5 4.5M8.5 11h5M11 8.5v5\"/>", "zout": "<circle cx=\"11\" cy=\"11\" r=\"6\"/><path d=\"m15.5 15.5 4.5 4.5M8.5 11h5\"/>"};
  function atIc(n, s, col, sw) { return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (sw || 1.8) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (col ? ' style="color:' + col + '"' : '') + '>' + AT_I[n] + '</svg>'; }
  function atBtn(cls, html, title, fn) { var b = el("button", cls); b.type = "button"; b.innerHTML = html; if (title) { b.title = title; b.setAttribute("aria-label", title); } if (fn) b.addEventListener("click", fn); return b; }
  function atSpan(cls, html) { var s = el("span", cls); if (html) s.innerHTML = html; return s; }
  var AT_KEY = "rl-atelier.v1", at = { hidden: {}, tab: "codes", open: null, star: false, lay: "code", zoomSet: false };
  try { var atS = JSON.parse(localStorage.getItem(AT_KEY) || "null"); if (atS) { at.hidden = atS.hidden || {}; at.lay = atS.lay === "ana" ? "ana" : "code"; at.zoomSet = !!atS.zoomSet; } } catch (e) {}
  function atSave() { try { localStorage.setItem(AT_KEY, JSON.stringify({ hidden: at.hidden, lay: at.lay, zoomSet: at.zoomSet })); } catch (e) {} }
  var atUndo = null;
  var atVM = $("view-match"); atVM.classList.add("at");
  document.body.appendChild($("pop"));

  function atPop(anchor, items) {
    if (!items.length) return;
    openPop(anchor, items);
    var r = anchor.getBoundingClientRect(), pop = $("pop");
    pop.style.left = Math.max(4, Math.min(window.innerWidth - pop.offsetWidth - 4, r.left)) + "px";
  }
  function atProject() { var m = cur(); return m ? (pjId && pjDoc() ? pjDoc() : pjOf(m.id)) : null; }
  function atStarKey(m, t) { return m.id + ":" + t.id; }
  function atIsStar(m, t) { var a = atProject(); return !!(a && a.stars && a.stars[atStarKey(m, t)]); }
  function atSort() { if (atProject()) openSort(); else showToast("Ajoute d'abord ce match à un projet pour trier ses clips.", false); }
  function atDoUndo() {
    if (!atUndo) { showToast("Rien à annuler.", false); return; }
    var restored = JSON.parse(atUndo.json); atUndo = null;
    matches[restored.id] = restored; if (!findTag(restored, currentTagId)) currentTagId = null;
    touch(restored); renderAll(); showToast("Dernière action annulée.", false);
  }
  function atCapture() {
    if (!videoReady) { showToast("Ouvre d'abord la vidéo.", false); return; }
    var c = document.createElement("canvas"); c.width = vid.videoWidth; c.height = vid.videoHeight;
    try { c.getContext("2d").drawImage(vid, 0, 0); c.toBlob(function (b) { if (!b) return; var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = clipName(cur(), "image-" + fmt(vid.currentTime).replace(":", "m")) + ".png"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }, "image/png"); } catch (e) { showToast("Capture impossible sur cette vidéo.", false); }
  }
  function atFull() {
    var box = $("videobox");
    if (document.fullscreenElement) { document.exitFullscreen(); return; }
    if (box.requestFullscreen) box.requestFullscreen().catch(function () {}); else if (vid.webkitEnterFullscreen) vid.webkitEnterFullscreen();
  }
  function atClip(a) { var b = document.querySelector('#clip-row [data-clip="' + a + '"]'); if (!currentTag()) { showToast("Sélectionne d'abord un clip.", false); return; } if (b) b.click(); }
  function atToggleStar() {
    var m = cur(), t = currentTag(), a = atProject();
    if (!m || !t) { showToast("Sélectionne d'abord un clip.", false); return; }
    if (!a) { showToast("Ajoute ce match à un projet pour garder des clips.", false); return; }
    a.stars = a.stars || {}; var k = atStarKey(m, t);
    if (a.stars[k]) delete a.stars[k]; else a.stars[k] = true;
    touch(a); renderLog(m);
  }
  function atJump(dir) {
    var m = cur(); if (!m) return;
    var now = tlAxis(m).now, list = m.tags.filter(function (t) { return tlPos(m, t) != null; }).sort(function (a, b) { return tlPos(m, a) - tlPos(m, b); }), pick = null;
    if (dir > 0) { for (var i = 0; i < list.length; i++) if (tlPos(m, list[i]) - pre(list[i]) > now + 0.4) { pick = list[i]; break; } }
    else { for (var j = list.length - 1; j >= 0; j--) if (tlPos(m, list[j]) - pre(list[j]) < now - 1.5) { pick = list[j]; break; } }
    if (!pick) return;
    stopPlayback(); tlEdit = null; currentTagId = pick.id;
    if (isVideo(m) && videoReady) seekTo(Math.max(0, pick.v - pre(pick)));
    renderCurrent(m); renderLog(m);
  }
  function atZoom(z) { var sc = $("tl-scroll").getBoundingClientRect(); zoomAt(z, sc.left + sc.width / 2); }
  function atSetLay(n) { at.lay = n; atSave(); atApplyLay(); }
  function atFit() {
    var b = $("board"); if (!b || at.lay !== "code" || $("view-match").hidden || $("videobox").hidden) { if (b) { b.style.removeProperty("--panw"); b.style.removeProperty("--vidh"); } return; }
    var W = b.clientWidth - 8 - 4, H = b.clientHeight - 8;
    var ar = videoReady && vid.videoWidth && vid.videoHeight ? vid.videoWidth / vid.videoHeight : 16 / 9;
    var maxvh = H - $("clockbar").offsetHeight - 26 - 2;
    var pw = Math.max(300, Math.round(W * 0.325));
    var vh = (W - pw - 2) / ar;
    if (vh > maxvh) { vh = maxvh; pw = Math.round(W - (vh * ar + 2)); }
    b.style.setProperty("--panw", pw + "px");
    document.documentElement.style.setProperty("--at-panw", pw + "px");
    b.style.setProperty("--vidh", Math.floor(vh + 28) + "px");
  }
  function atApplyLay() { $("board").dataset.lay = String(at.lay); for (var i = 0; i < atLayBtns.length; i++) atLayBtns[i].classList.toggle("on", atLayBtns[i].dataset.lay === at.lay); for (var j = 0; j < atDockMode.length; j++) atDockMode[j].classList.toggle("on", atDockMode[j].dataset.lay === at.lay); if (at.lay === "ana" && currentTagId) { var rr = $("tl-rows").querySelector(".sel"); if (rr) setTimeout(function () { rr.scrollIntoView({ block: "nearest" }); }, 60); } var m = cur(); if (m) renderTimeline(m); atFit(); }
  function atSetTab(t) { at.tab = t; $("bottom").dataset.tab = t; var bs = atTabs.children; for (var i = 0; i < bs.length; i++) bs[i].classList.toggle("on", bs[i].dataset.t === t); var m = cur(); if (m && t === "sum") renderSummary(m); }

  /* ---- Bandeau des menus ---- */
  var atMenu = el("div", "at-menu");
  var AT_MENUS = [
    ["Fichier", function () { return [["Accueil", function () { showHome(); }], ["Mes projets", function () { showHome("projects"); }], ["Nouveau match", function () { showHome("new"); }], ["Sauvegarder", function () { $("btn-save").click(); }], ["Exporter…", function () { $("btn-export").click(); }]]; }],
    ["Édition", function () { return [["Annuler", atDoUndo], ["Supprimer le clip sélectionné", function () { atClip("delete"); }, true]]; }],
    ["Affichage", function () { return [["Page Codage", function () { atSetLay("code"); }], ["Page Analyse", function () { atSetLay("ana"); }], [tlFilter.hideEmpty ? "Afficher les lignes sans tag" : "Masquer les lignes sans tag", function () { tlFilter.hideEmpty = !tlFilter.hideEmpty; renderTimeline(cur()); }], ["Plein écran vidéo", atFull]]; }],
    ["Match", function () { return atMatchItems(); }],
    ["Codes", function () { return [["Modifier le panel", function () { openPanelEditor(); }], ["Afficher tous les codes", function () { at.hidden = {}; atSave(); renderLog(cur()); }]]; }],
    ["Clips", function () { return [["Lire le clip", function () { atClip("play"); }], ["Finir le clip ici", function () { atClip("endhere"); }], [currentTag() && atIsStar(cur(), currentTag()) ? "Ne plus garder le clip" : "Garder le clip", atToggleStar], ["Couper le clip", function () { atClip("split"); }], ["Exporter le clip", function () { atClip("export"); }], ["Trier les clips du projet", atSort]]; }],
    ["Outils", function () { var m = cur(), l = [["Changer la vidéo", function () { videoAction("pick"); }], ["Capture d'image", atCapture]]; if (m && isVideo(m) && videoReady) { l.push(["Coup d'envoi ici", function () { videoAction("k1"); }]); l.push(["2e mi-temps ici", function () { videoAction("k2"); }]); } return l; }],
    ["Aide", function () { return [["Toucher un clip : le lire", function () {}], ["Toucher deux fois : le déplacer", function () {}], ["Pincer la règle : zoomer", function () {}]]; }]
  ];
  function atMatchItems() {
    var m = cur(), a = atProject(), l = [];
    if (a) pjMatches(a).forEach(function (x) { l.push([(x.id === m.id ? "• " : "") + x.home + " – " + x.away, function () { if (x.id !== m.id) openMatch(x.id); }]); });
    if (a) l.push(["Ajouter un match au projet", function () { showHome("projects"); openPjForm(a); }]);
    l.push(["Mes projets", function () { showHome("projects"); }]);
    return l;
  }
  AT_MENUS.forEach(function (mn) { var b = atBtn("", mn[0], null, function () { atPop(b, mn[1]()); }); b.dataset.mmenu = "1"; atMenu.appendChild(b); });
  atMenu.appendChild(atSpan("r", "Version beta"));
  atVM.insertBefore(atMenu, atVM.firstChild);

  /* ---- Barre d'outils ---- */
  var atTop = atVM.querySelector(".topbar"), atLayBtns = [];
  var atCombo = atBtn("at-combo", "", "Changer de match", function () { atPop(atCombo, atMatchItems()); }); atCombo.dataset.mmenu = "1";
  var atImp = atBtn("at-b3", atIc("import", 15) + "Importer" + atIc("chevd", 11, "#CFCFCF", 2.2), null, function () { atPop(atImp, [["Changer la vidéo du match", function () { videoAction("pick"); }], ["Importer un match (fichier)", function () { showHome("projects"); var bi = $("btn-import"); if (bi) bi.click(); }]]); }); atImp.dataset.mmenu = "1";
  [atBtn("at-tbtn", atIc("undo", 16) + "Annuler", "Annuler la dernière action", atDoUndo), atSpan("at-sep"),
   atSpan("at-lab", "Match"), atCombo, atSpan("at-sep")].forEach(function (n) { atTop.appendChild(n); });
  var atMode = atSpan("at-mode");
  [["code", "tag", "Codage"], ["ana", "film", "Analyse"]].forEach(function (l) { var b = atBtn("", atIc(l[1], 15) + l[2], "Page " + l[2], function () { atSetLay(l[0]); }); b.dataset.lay = l[0]; atLayBtns.push(b); atMode.appendChild(b); });
  atTop.appendChild(atMode);
  [atSpan("at-sep"), atBtn("at-tbtn ic", atIc("photo", 17), "Capture d'image", atCapture), atBtn("at-tbtn", atIc("sort", 16) + "Trier", "Trier les clips du projet", atSort),
   atSpan("at-flex"), atImp, atBtn("at-b3 br", atIc("export", 15, null, 2.2) + "Exporter", null, function () { $("btn-export").click(); }),
   atBtn("at-b3", atIc("clipboard", 15) + "Rapport", "Bilan du match", function () { atSetLay("ana"); atSetTab("sum"); }),
   atBtn("at-b3", atIc("save", 15) + "Sauvegarder", null, function () { $("btn-save").click(); })].forEach(function (n) { atTop.appendChild(n); });

  /* ---- En-têtes de panneaux ---- */
  var atPH = el("div", "at-dh"); atPH.innerHTML = 'Panel<small id="at-pn"></small><span class="sp"></span>';
  var atSeg = atSpan("at-seg"); atSeg.appendChild(atBtn("on", "Coder")); atSeg.appendChild(atBtn("", "Modifier", "Modifier le panel", function () { openPanelEditor(); })); atPH.appendChild(atSeg);
  var atDelLast = atBtn("at-del", atIc("undo", 15) + "Supprimer", "Supprimer le dernier tag", function () {
    var m = cur(); if (!m || !m.tags.length) return;
    var t = m.tags[m.tags.length - 1]; stopPlayback(); deleteTag(m, t.id);
  });
  var atLast = el("div", "at-last"); atLast.innerHTML = '<span class="l">Dernier tag</span><i class="sw"></i><b id="at-last-nm">Aucun</b><span class="tm" id="at-last-tm"></span><span class="sp"></span>';
  atLast.appendChild(atDelLast); $("clockbar").appendChild(atLast);
  $("events").insertBefore(atPH, $("events").firstChild);

  /* ---- Plusieurs panels : bibliothèque enregistrée avec les matchs, le panel actif reste dans matches.panel ---- */
  function atLib() {
    var L = matches.panelLib;
    if (!L || L.deleted || !Array.isArray(L.items) || !L.items.length) {
      L = { id: "panelLib", kind: "panelLib", items: [{ id: uid("pl"), name: "Mon panel", buttons: [] }], updatedAt: 0 };
      L.active = L.items[0].id;
    }
    if (!L.items.some(function (i) { return i.id === L.active; })) L.active = L.items[0].id;
    return L;
  }
  function atActive(L) { for (var i = 0; i < L.items.length; i++) if (L.items[i].id === L.active) return L.items[i]; return L.items[0]; }
  function atSnap() { return JSON.parse(JSON.stringify(layout())); }
  function atLibSave(L) { L.updatedAt = Date.now(); matches.panelLib = L; saveLocal(); markDirty("panelLib"); }
  function atLoadPanel(buttons) {
    matches.panel = { id: "panel", kind: "panel", v: 4, h: 1, buttons: JSON.parse(JSON.stringify(buttons)), updatedAt: Date.now() };
    layoutCache = { stamp: null, list: null };
    saveLocal(); markDirty("panel");
    padSel = null; renderAll(); atPanelName();
  }
  function atAskName(q, def) {
    var n = window.prompt(q, def || ""); if (n === null) return null;
    n = n.trim().slice(0, 30); return n || null;
  }
  function atSwitchPanel(id) {
    var L = atLib(); if (id === L.active) return;
    atActive(L).buttons = atSnap();
    L.active = id; var t = atActive(L);
    atLibSave(L); atLoadPanel(t.buttons && t.buttons.length ? t.buttons : defaultLayout(DEFAULT_EVENTS));
    showToast("Panel « " + t.name + " »", false);
  }
  function atNewPanel(copy) {
    var L = atLib(), cur0 = atActive(L);
    var n = atAskName(copy ? "Nom de la copie :" : "Nom du nouveau panel :", copy ? cur0.name + " (copie)" : "Nouveau panel"); if (!n) return;
    cur0.buttons = atSnap();
    var it = { id: uid("pl"), name: n, buttons: copy ? atSnap() : defaultLayout(DEFAULT_EVENTS) };
    L.items.push(it); L.active = it.id; atLibSave(L); atLoadPanel(it.buttons);
    showToast("Panel « " + n + " » créé", false);
  }
  function atRenamePanel() {
    var L = atLib(), a = atActive(L), n = atAskName("Nouveau nom du panel :", a.name); if (!n) return;
    a.name = n; a.buttons = atSnap(); atLibSave(L); atPanelName();
  }
  function atDeletePanel() {
    var L = atLib(); if (L.items.length < 2) { showToast("Il te faut au moins un panel.", false); return; }
    var a = atActive(L); if (!window.confirm("Supprimer le panel « " + a.name + " » ? Tes tags déjà posés restent.")) return;
    L.items = L.items.filter(function (i) { return i.id !== a.id; }); L.active = L.items[0].id;
    var t = atActive(L); atLibSave(L); atLoadPanel(t.buttons && t.buttons.length ? t.buttons : defaultLayout(DEFAULT_EVENTS));
    showToast("Panel supprimé. Panel actif : « " + t.name + " »", false);
  }
  var atPick = atBtn("at-pick", "", "Changer de panel", function () {
    var L = atLib(), items = L.items.map(function (i) { return [(i.id === L.active ? "✓  " : "     ") + i.name, function () { atSwitchPanel(i.id); }]; });
    items.push(["+  Nouveau panel", function () { atNewPanel(false); }]);
    items.push(["Dupliquer ce panel", function () { atNewPanel(true); }]);
    items.push(["Renommer ce panel", atRenamePanel]);
    if (L.items.length > 1) items.push(["Supprimer ce panel", atDeletePanel, true]);
    atPop(atPick, items);
  });
  function atPanelName() { var L = atLib(); atPick.innerHTML = "<span>" + atActive(L).name.replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }) + "</span>" + atIc("chevd", 13); atPick.title = L.items.length + " panel" + (L.items.length > 1 ? "s" : "") + " · changer de panel"; }
  atPick.dataset.mmenu = "1"; atPH.insertBefore(atPick, atPH.querySelector(".sp"));
  var atREp = renderEvents; renderEvents = function (m) { atREp(m); atPanelName(); };
  atPanelName();
  var atNote = document.querySelector("#view-panel .panel-note"); if (atNote) atNote.textContent = "Choisis le panel à modifier avec le menu à côté de « Panel ». Les changements sont enregistrés au fur et à mesure, et le panel choisi est celui que tu utilises pour coder.";
  var atVH = el("div", "at-dh"); atVH.innerHTML = 'Lecteur<small id="at-vn"></small><span class="sp"></span>';
  atVH.appendChild(atBtn("ib", atIc("photo", 15), "Capture d'image", atCapture)); atVH.appendChild(atBtn("ib", atIc("film", 15), "Changer la vidéo", function () { videoAction("pick"); })); atVH.appendChild(atBtn("ib", atIc("full", 15), "Plein écran", atFull));
  $("videobox").insertBefore(atVH, $("videobox").firstChild);

  /* ---- Barre de lecture : curseur avec repères des tags ---- */
  var atSeek = el("div", "at-seek"); atSeek.innerHTML = '<span class="tr"></span><span class="pr" id="at-seek-pr"></span><span id="at-seek-mk"></span><span class="kn" id="at-seek-kn"></span>';
  $("clockbar").insertBefore(atSeek, $("clockbar").firstChild);
  function atSeekAt(e) { if (!videoReady || !isFinite(vid.duration)) return; var r = atSeek.getBoundingClientRect(); stopPlayback(); seekTo(Math.max(0, Math.min(1, (e.clientX - r.left - 8) / (r.width - 16))) * vid.duration); atSeekPos(); }
  var atSeeking = false;
  atSeek.addEventListener("pointerdown", function (e) { atSeeking = true; try { atSeek.setPointerCapture(e.pointerId); } catch (x) {} atSeekAt(e); });
  atSeek.addEventListener("pointermove", function (e) { if (atSeeking) atSeekAt(e); });
  ["pointerup", "pointercancel"].forEach(function (k) { atSeek.addEventListener(k, function () { atSeeking = false; }); });
  function atSeekPos() { var f = videoReady && isFinite(vid.duration) && vid.duration > 0 ? vid.currentTime / vid.duration : 0; $("at-seek-pr").style.width = "calc((100% - 16px) * " + f + ")"; $("at-seek-kn").style.left = "calc(8px + (100% - 16px) * " + f + " - 5px)"; }
  vid.addEventListener("timeupdate", atSeekPos); vid.addEventListener("loadedmetadata", function () { atSeekPos(); setTimeout(atFit, 30); var m = cur(); if (m) atRefresh(m); });

  /* ---- Colonne de droite ---- */
  var atSide = el("div", "at-side");
  atSide.innerHTML = '<div class="at-sh">' + atIc("funnel", 14) + 'Filtre</div>';
  var atStarBtn = atBtn("at-tg", atIc("star", 12, "#FFD23F") + "Gardés", "N'afficher que les clips gardés", function () { if (!atProject()) { showToast("Ajoute ce match à un projet pour garder des clips.", false); return; } at.star = !at.star; renderLog(cur()); });
  atSide.appendChild(atStarBtn);
  var atSh2 = el("div", "at-sh"); atSh2.innerHTML = atIc("gear", 14) + 'Paramètres<span class="sp"></span><span class="ct" id="at-count"></span>'; atSide.appendChild(atSh2);
  var atTabs = el("div", "at-tabs");
  [["cur", "selbox", "Zone et note du clip"], ["codes", "tag", "Codes"], ["last", "clock", "Derniers tags"], ["sum", "layers", "Bilan"]].forEach(function (t) { var b = atBtn("", atIc(t[1], 15), t[2], function () { atSetTab(t[0]); }); b.dataset.t = t[0]; atTabs.appendChild(b); });
  atSide.appendChild(atTabs);
  var atCodes = el("div", "at-codes"); atCodes.id = "at-codes";
  $("bottom").insertBefore(atCodes, $("bottom").firstChild); $("bottom").insertBefore(atSide, atCodes);
  atCodes.addEventListener("click", function (e) {
    var m = cur(), row = e.target.closest("[data-k]"), clip = e.target.closest("[data-c]"); if (!m) return;
    if (clip) { var t = findTag(m, clip.dataset.c); if (!t) return; tlEdit = null; currentTagId = t.id; renderCurrent(m); renderLog(m); if (isVideo(m) && videoReady && t.v != null) playClips([clipOf(m, t)]); return; }
    if (!row) return; var k = row.dataset.k;
    if (e.target.closest(".ck")) { if (at.hidden[k]) delete at.hidden[k]; else at.hidden[k] = 1; atSave(); renderLog(m); return; }
    at.open = at.open === k ? null : k; atRenderCodes(m);
  });
  function atShown(m, t) { return !at.star || atIsStar(m, t); }
  function atRenderCodes(m) {
    var rows = tlRows(m), ct = currentTag(), selKey = null, total = 0;
    atCodes.textContent = "";
    rows.forEach(function (r) {
      var tags = r.tags.filter(function (t) { return atShown(m, t); }); total += tags.length;
      if (ct && r.tags.indexOf(ct) >= 0) selKey = r.key;
      var d = el("div", "pr" + (ct && r.tags.indexOf(ct) >= 0 ? " sel" : "") + (at.open === r.key ? " open" : "")); d.dataset.k = r.key;
      d.innerHTML = atIc(at.open === r.key ? "chevd" : "chevr", 11, "#AFAFAF", 2.2) + '<span class="ck">' + (at.hidden[r.key] ? "" : atIc("check", 10, null, 3)) + '</span><span class="pill">' + tags.length + '</span>';
      var nm = el("span", "nm", r.label); d.appendChild(nm); var sw = el("i", "sw"); sw.style.background = r.color; d.appendChild(sw);
      atCodes.appendChild(d);
      if (at.open === r.key) {
        if (!tags.length) atCodes.appendChild(el("div", "pc none", "Aucun clip."));
        tags.slice().sort(function (a, b) { return (tlPos(m, a) || 0) - (tlPos(m, b) || 0); }).forEach(function (t, i) {
          var c = el("button", "pc" + (t.id === currentTagId ? " on" : "")); c.type = "button"; c.dataset.c = t.id;
          c.innerHTML = '<span class="n">' + (i + 1) + '</span><span class="tm">' + fmt(matchTime(t.p, t.t)) + '</span>' + (atIsStar(m, t) ? atIc("star", 11, "#FFD23F") : "");
          c.appendChild(el("span", "x", (t.res ? t.res : "") + (t.note ? (t.res ? " · " : "") + t.note : "")));
          atCodes.appendChild(c);
        });
      }
    });
    $("at-count").textContent = total + (total > 1 ? " tags" : " tag");
    atStarBtn.classList.toggle("on", at.star);
    return selKey;
  }

  /* ---- Barre de la timeline ---- */
  var atTlt = el("div", "at-tlt");
  var atFilterHost = atSpan("at-fh"); atTlt.appendChild(atFilterHost); atFilterHost.appendChild($("tl-filter"));
  atTlt.appendChild(atBtn("ib y", atIc("mprev", 15), "Clip précédent", function () { atJump(-1); }));
  atTlt.appendChild(atBtn("ib y", atIc("mnext", 15), "Clip suivant", function () { atJump(1); }));
  atTlt.appendChild(atSpan("at-sep"));
  var atSelBox = atSpan("at-sel"); atTlt.appendChild(atSelBox);
  var atStarOne = atBtn("ib", atIc("staro", 15), "Garder ce clip", atToggleStar); atTlt.appendChild(atStarOne);
  atTlt.appendChild($("clip-row"));
  atTlt.appendChild(atSpan("at-flex"));
  var atRange = document.createElement("input"); atRange.type = "range"; atRange.min = "1"; atRange.max = String(TL_MAX); atRange.step = "0.5"; atRange.className = "at-zs"; atRange.setAttribute("aria-label", "Zoom de la timeline");
  atRange.addEventListener("input", function () { atZoom(Number(atRange.value)); });
  atTlt.appendChild(atRange);
  var atPps = atSpan("at-pps"); atTlt.appendChild(atPps);
  atTlt.appendChild(atBtn("ib", atIc("zout", 15), "Dézoomer", function () { atZoom(prefs.tlZoom / 1.5); }));
  atTlt.appendChild(atBtn("ib", atIc("zin", 15), "Zoomer", function () { atZoom(prefs.tlZoom * 1.5); }));
  $("timeline").insertBefore(atTlt, $("timeline").firstChild);
  $("clip-split").textContent = "Couper"; $("clip-delete").textContent = "Supprimer"; $("clip-play").textContent = "Lire"; $("clip-export").textContent = "Exporter";

  /* ---- Barre d'icônes du bas ---- */
  var atDock = el("div", "at-dock"), atDockMode = [];
  atDock.innerHTML = '<span class="logo"><svg width="18" height="18" viewBox="0 0 18 18"><path d="M3 2v14l12-7z" fill="#E9E9E9"/></svg>RL ANALYSIS<i>PRO</i></span>';
  var atDk = el("div", "dk");
  [["home", "#F2F2F2", "Accueil", function () { showHome(); }], ["sliders", "#35B6FF", "Modifier le panel", function () { openPanelEditor(); }], ["sort", "#35B6FF", "Trier les clips du projet", atSort],
   ["trophy", "#FFC83D", "Mes projets", function () { showHome("projects"); }], ["clipboard", "#FFC83D", "Bilan du match", function () { atSetLay("ana"); atSetTab("sum"); }],
   ["tag", null, "Page Codage", function () { atSetLay("code"); }], ["film", null, "Page Analyse", function () { atSetLay("ana"); }], ["chart", "#7EDB5A", "Derniers tags", function () { atSetLay("ana"); atSetTab("last"); }], ["pencil", "#7EDB5A", "Zone et note du clip", function () { atSetLay("ana"); atSetTab("cur"); }],
   ["photo", "#FF7A45", "Capture d'image", atCapture], ["share", "#FF5252", "Exporter", function () { $("btn-export").click(); }], ["cam", "#FF5252", "Changer la vidéo", function () { videoAction("pick"); }],
   ["cloud", "#F26FA0", "Sauvegarder", function () { $("btn-save").click(); }]].forEach(function (d) { var b = atBtn("", atIc(d[0], 22, d[1] || "#F2F2F2", 1.9), d[2], d[3]); if (!d[1]) { b.dataset.lay = d[2] === "Page Codage" ? "code" : "ana"; b.classList.add("md"); atDockMode.push(b); } atDk.appendChild(b); });
  atDock.appendChild(atDk);
  var atWho = atBtn("who", '<span>Raphaël L.<small>Analyste vidéo</small></span>' + atIc("user", 21, "#E0E0E0"), "Compte et synchronisation", function () { var b = $("btn-sync"); if (b) b.click(); });
  atDock.appendChild(atWho);
  atVM.appendChild(atDock);

  /* ---- Rendu : on complète les fonctions du logiciel ---- */
  function atCase(s) { s = String(s); return s === s.toUpperCase() ? s.charAt(0) + s.slice(1).toLowerCase() : s; }
  function atRefresh(m) {
    if (panelMode || !m || !m.tags) return;
    var selKey = atRenderCodes(m), ct = currentTag(), rows = tlRows(m), byId = {};
    rows.forEach(function (r) { byId[r.key] = r; });
    /* panel : compteur et bouton du clip sélectionné */
    var nodes = $("event-grid").querySelectorAll("button.pb");
    for (var i = 0; i < nodes.length; i++) {
      var r = byId["b:" + nodes[i].dataset.item], n = nodes[i].querySelector(".at-n");
      if (!n) { n = el("i", "at-n"); nodes[i].appendChild(n); }
      n.textContent = r && r.tags.length ? String(r.tags.length) : "";
      nodes[i].classList.toggle("at-sel", !!(ct && r && r.tags.indexOf(ct) >= 0));
    }
    /* sélection dans la barre de la timeline */
    if (ct) {
      var p = matchTime(ct.p, ct.t), d = Math.round((pre(ct) + post(ct)) * 10) / 10;
      atSelBox.innerHTML = '<span class="l">Sélection :</span><b></b><span class="m">' + fmt(Math.max(0, p - pre(ct))) + ' – ' + fmt(p + post(ct)) + ' · ' + String(d).replace(".", ",") + ' s</span>';
      atSelBox.querySelector("b").textContent = atCase(tagLabel(ct));
    } else atSelBox.innerHTML = '<span class="l">Sélection : aucun clip</span>';
    var st = !!(ct && atIsStar(m, ct)); atStarOne.innerHTML = atIc(st ? "star" : "staro", 15, st ? "#FFD23F" : null); atStarOne.hidden = !ct;
    /* repères sur le curseur de lecture */
    var mk = $("at-seek-mk"); mk.textContent = "";
    if (isVideo(m) && videoReady && isFinite(vid.duration) && vid.duration > 0) m.tags.forEach(function (t) { if (t.v == null || !atShown(m, t)) return; var s = el("i"); s.style.left = "calc(8px + (100% - 16px) * " + Math.min(1, t.v / vid.duration) + ")"; s.style.background = tagColor(t); mk.appendChild(s); });
    atSeekPos();
    /* en-têtes */
    $("at-pn").textContent = padButtons().length + " codes";
    var lt = m.tags.length ? m.tags[m.tags.length - 1] : null; atDelLast.disabled = !lt; $("at-last-nm").textContent = lt ? atCase(tagLabel(lt)) : "Aucun"; $("at-last-tm").textContent = lt ? fmt(matchTime(lt.p, lt.t)) + (lt.res ? " · " + lt.res : "") : ""; atLast.querySelector(".sw").style.background = lt ? tagColor(lt) : "transparent"; atLast.classList.toggle("empty", !lt); atDelLast.title = lt ? "Supprimer « " + atCase(tagLabel(lt)) + " » à " + fmt(matchTime(lt.p, lt.t)) : "Aucun tag";
    $("at-vn").textContent = isVideo(m) && m.video && m.video.name ? m.video.name + (videoReady && vid.videoWidth ? " · " + vid.videoWidth + "×" + vid.videoHeight : "") : "";
    var a = atProject();
    atCombo.innerHTML = '<b></b><span class="s"></span>' + atIc("chevd", 12, "#BDBDBD", 2.2);
    atCombo.querySelector("b").textContent = m.home + " – " + m.away; atCombo.querySelector(".s").textContent = a ? a.name : "";
    return selKey;
  }
  var atRT = renderTimeline;
  renderTimeline = function (m) {
    atRT(m);
    if (panelMode) return;
    var labs = $("tl-labels").children, rows = $("tl-rows").children, trackW = $("tl-inner").getBoundingClientRect().width, ct = currentTag(), all = tlRows(m), byKey = {};
    all.forEach(function (r) { byKey[r.key] = r; });
    for (var i = 0; i < labs.length; i++) {
      var k = labs[i].dataset.row, r = byKey[k], hide = !!at.hidden[k], sel = !!(ct && r && r.tags.indexOf(ct) >= 0);
      labs[i].style.display = hide ? "none" : ""; if (rows[i]) rows[i].style.display = hide ? "none" : "";
      labs[i].classList.toggle("sel", sel); if (rows[i]) rows[i].classList.toggle("sel", sel);
      var nm = labs[i].querySelector(".nm"); if (nm) nm.textContent = atCase(nm.textContent);
      if (!rows[i]) continue;
      var bl = rows[i].querySelectorAll(".tl-block");
      for (var j = 0; j < bl.length; j++) {
        var t = findTag(m, bl[j].dataset.tl), w = parseFloat(bl[j].style.width) / 100 * trackW;
        if (t && !atShown(m, t)) { bl[j].style.display = "none"; continue; }
        if (bl[j].firstChild && bl[j].firstChild.nodeType === 3) bl[j].firstChild.nodeValue = w >= 54 && r ? atCase(r.label) : (w >= 16 ? bl[j].firstChild.nodeValue : "");
        bl[j].classList.toggle("wide", w >= 54);
      }
    }
    var sc = $("tl-scroll"), pps = tlDur > 0 ? sc.clientWidth * prefs.tlZoom / tlDur : 0;
    atPps.textContent = (pps >= 10 ? Math.round(pps) : String(Math.round(pps * 10) / 10).replace(".", ",")) + " px/s";
    if (document.activeElement !== atRange) atRange.value = String(prefs.tlZoom);
    /* premier passage : zoom de travail (environ 6 px par seconde), comme une table de montage */
    if (!at.zoomSet && isVideo(m) && videoReady && isFinite(vid.duration) && vid.duration > 60 && sc.clientWidth > 0) {
      at.zoomSet = true; atSave();
      if (prefs.tlZoom === 1) { prefs.tlZoom = Math.max(1, Math.min(TL_MAX, Math.round(6 * vid.duration / sc.clientWidth))); savePrefs(); renderTimeline(m); tlReveal(tlAxis(m).now / tlDur, true); }
    }
  };
  var atRL = renderLog; renderLog = function (m) { atRL(m); atRefresh(m); };
  var atRM = renderMatch; renderMatch = function () { atRM(); requestAnimationFrame(atFit); };
  function atResRow() {
    var res = $("results"), tag = currentTag();
    if (!res.querySelector("button")) {
      res.textContent = "";
      ["Réussi", "Raté"].forEach(function (r) { var b = el("button", "", r); b.type = "button"; b.dataset.res = r; b.disabled = !tag; b.setAttribute("aria-pressed", String(!!tag && tag.res === r)); res.appendChild(b); });
    }
    var cb = document.querySelector("#events .cur-box"); if (cb) cb.hidden = !!padEdit;
  }
  var atRC = renderCurrent; renderCurrent = function (m) { atRC(m); if (!panelMode && m && m.tags) atResRow(); };
  /* Même rendu que la première interface (lignes de 4 px + 2 px d'écart), agrandi d'un seul facteur pour remplir la hauteur */
  function atScalePad() {
    var grid = $("event-grid"); if (!grid.classList.contains("at-fill")) return;
    var max = +grid.dataset.rows || 1, cs = getComputedStyle(grid);
    var avail = grid.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    if (avail <= 0) return;
    var k = Math.max(0.6, (avail + PAD_GAP) / (max * (ROW_H + PAD_GAP)));
    grid.style.setProperty("--atg", (PAD_GAP * k).toFixed(2) + "px");
    grid.style.gridTemplateRows = "repeat(" + max + ", " + (ROW_H * k).toFixed(2) + "px)";
  }
  if (window.ResizeObserver) new ResizeObserver(function () { atScalePad(); }).observe($("event-grid"));
  var atRE = renderEvents;
  renderEvents = function (m) {
    atRE(m);
    var grid = $("event-grid"), cb = document.querySelector("#events .cur-box");
    if (panelMode || padEdit) { grid.classList.remove("at-fill"); return; }
    /* le panel occupe toute la hauteur : les lignes vides disparaissent, les autres se partagent la place */
    var used = [], max = 0;
    layout().forEach(function (it) { for (var r = it.r; r < it.r + it.h; r++) used[r] = 1; max = Math.max(max, it.r + it.h); });
    grid.classList.add("at-fill"); grid.dataset.rows = max;
    atResRow(); atScalePad(); requestAnimationFrame(atScalePad);
  };
  var atAdd = addTag; addTag = function () { var m = cur(); if (m) atUndo = { id: m.id, json: JSON.stringify(m) }; return atAdd.apply(this, arguments); };
  var atST = showToast; showToast = function (t, w) { if (w && pendingUndo) atUndo = pendingUndo; atST(t, w); };
  atApplyLay(); atSetTab("codes");
  window.addEventListener("resize", function () { atFit(); var m = cur(); if (m && !$("view-match").hidden) renderTimeline(m); });
  if (cur() && !$("view-match").hidden) renderMatch();
