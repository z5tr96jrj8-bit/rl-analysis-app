  /* ---- Éditeur de boutons ---- */
  var panelDraft = [];
  function renderPanelRows() {
    var box = $("panel-rows"); box.textContent = "";
    panelDraft.forEach(function (e, i) {
      var row = el("div", "panel-row");
      var sw = el("button", "swatch"); sw.type = "button"; sw.dataset.pcolor = String(i); sw.setAttribute("aria-label", "Changer la couleur de " + (e.label || "la catégorie"));
      var dot = el("span"); dot.style.background = e.fam; sw.appendChild(dot);
      var lab = el("input"); lab.value = e.label; lab.maxLength = 30; lab.placeholder = "Nom de la catégorie"; lab.dataset.plabel = String(i); lab.setAttribute("aria-label", "Nom de la catégorie " + (i + 1));
      var grp = el("input", "grp-in"); grp.value = e.grp || ""; grp.maxLength = 24; grp.placeholder = "Groupe"; grp.dataset.pgrp = String(i); grp.setAttribute("aria-label", "Groupe de la catégorie " + (i + 1));
      var res = el("input", "res-in"); res.value = e.res.join(", "); res.maxLength = 90; res.placeholder = "ex. Réussie, Perdue"; res.dataset.pres = String(i); res.setAttribute("aria-label", "Résultats de la catégorie " + (i + 1));
      var rm = el("button", "btn small quiet danger", "Retirer"); rm.type = "button"; rm.dataset.prm = String(i);
      row.appendChild(sw); row.appendChild(lab); row.appendChild(grp); row.appendChild(res); row.appendChild(rm);
      box.appendChild(row);
    });
    $("panel-add").disabled = panelDraft.length >= 16;
  }
  function openPanel() {
    panelDraft = panelEvents().map(function (e) { return { id: e.id, label: e.label, grp: e.grp || "", fam: e.fam, res: e.res.slice() }; });
    $("panel-msg").textContent = "";
    renderPanelRows();
    $("panel-overlay").hidden = false;
  }
  $("btn-panel").addEventListener("click", function () {
    var m = cur(); if (!m) return;
    if (panelMode) { showHome("menu"); return; }
    padEdit = !padEdit; padSel = null;
    renderEvents(m); renderLog(m); renderSummary(m);
  });
  var drag = null;
  function cellAt(e) {
    var grid = $("event-grid"), rect = grid.getBoundingClientRect();
    var cw = (rect.width - PAD_GAP * (COLS - 1)) / COLS;
    return { c: Math.floor((e.clientX - rect.left) / (cw + PAD_GAP)), r: Math.floor((e.clientY - rect.top) / (ROW_H + PAD_GAP)) };
  }
  $("event-grid").addEventListener("pointerdown", function (e) {
    if (!padEdit) return;
    var node = e.target.closest("[data-item]");
    var m = cur(); if (!m || !node) return;
    var it = itemById(node.dataset.item); if (!it) return;
    if (e.pointerType !== "mouse" && it.id !== padSel) return;
    var cell = cellAt(e);
    drag = { it: it, node: node, mode: e.target.classList.contains("rs") ? "resize" : "move", dc: cell.c - it.c, dr: cell.r - it.r, sx: e.clientX, sy: e.clientY, moved: false, origin: { r: it.r, h: it.h }, slop: e.pointerType === "mouse" ? 8 : 14 };
    try { node.setPointerCapture(e.pointerId); } catch (err) {}
    e.preventDefault();
  });
  $("event-grid").addEventListener("pointermove", function (e) {
    if (!drag) return;
    if (!drag.moved && Math.abs(e.clientX - drag.sx) + Math.abs(e.clientY - drag.sy) < drag.slop) return;
    drag.moved = true;
    var it = drag.it, cell = cellAt(e);
    drag.cell = cell;
    if (drag.mode === "move") {
      it.c = Math.min(COLS - it.w, Math.max(0, cell.c - drag.dc));
      it.r = Math.min(MAX_ROW, Math.max(0, cell.r - drag.dr));
    } else {
      it.w = Math.min(COLS - it.c, Math.max(it.type === "label" ? 8 : 4, cell.c - it.c + 1));
      it.h = Math.min(200, Math.max(3, cell.r - it.r + 1));
    }
    drag.node.style.gridColumn = (it.c + 1) + " / span " + it.w;
    drag.node.style.gridRow = (it.r + 1) + " / span " + it.h;
    var grid = $("event-grid"), need = it.r + it.h + 12, have = grid.style.gridTemplateRows.match(/repeat\((\d+)/);
    if (!have || +have[1] < need) grid.style.gridTemplateRows = "repeat(" + need + ", " + ROW_H + "px)";
  });
  /* Posé dans un vide trop étroit entre deux éléments : le bouton prend la largeur du vide au lieu de chevaucher. */
  function overlaps(a, b) { return a.c < b.c + b.w && b.c < a.c + a.w && a.r < b.r + b.h && b.r < a.r + a.h; }
  function fitToGap(it, col) {
    var others = layout().filter(function (x) { return x !== it; });
    if (!others.some(function (o) { return overlaps(it, o); })) return;
    var occ = function (c) { return others.some(function (o) { return o.c <= c && c < o.c + o.w && it.r < o.r + o.h && o.r < it.r + it.h; }); };
    col = Math.min(COLS - 1, Math.max(0, col));
    if (occ(col)) return;
    var L = col, R = col;
    while (L > 0 && !occ(L - 1)) L--;
    while (R < COLS - 1 && !occ(R + 1)) R++;
    var free = R - L + 1;
    if (free >= it.w) it.c = Math.min(R - it.w + 1, Math.max(L, it.c));
    else { it.c = L; it.w = free; }
  }
  function endDrag() {
    if (!drag) return;
    var m = cur();
    padSel = drag.it.id;
    var moved = drag.moved;
    if (moved) { if (drag.mode === "move" && drag.cell) fitToGap(drag.it, drag.cell.c); commitLayout(); }
    drag = null;
    if (m) { renderEvents(m); if (moved) renderLog(m); }
  }
  $("event-grid").addEventListener("pointerup", endDrag);
  $("event-grid").addEventListener("pointercancel", endDrag);
  /* Double tap : renommer un bouton du pupitre (en mode modification) ou une ligne de la timeline */
  function onDoubleTap(box, sel, ok, cb) {
    var start = null, last = null;
    box.addEventListener("pointerdown", function (e) { var n = e.target.closest(sel); start = n && ok() ? { x: e.clientX, y: e.clientY, n: n } : null; });
    box.addEventListener("pointerup", function (e) {
      if (!start) return;
      var n = e.target.closest(sel) || start.n, key = n.dataset.item || n.dataset.row, moved = Math.abs(e.clientX - start.x) + Math.abs(e.clientY - start.y) > 12;
      start = null;
      if (moved || !key) { last = null; return; }
      var now = Date.now();
      if (last && last.key === key && now - last.t < 450) { last = null; e.preventDefault(); cb(key); }
      else last = { key: key, t: now };
    });
  }
  function inlineRename(anchor, value, done) {
    if (!anchor) return;
    var old = document.querySelector(".inline-rename"); if (old) old.remove();
    var r = anchor.getBoundingClientRect();
    var inp = el("input", "inline-rename"); inp.maxLength = 30; inp.value = value; inp.setAttribute("aria-label", "Nouveau nom");
    inp.style.left = r.left + "px"; inp.style.top = r.top + "px"; inp.style.width = Math.max(160, r.width) + "px"; inp.style.height = Math.max(36, r.height) + "px";
    document.body.appendChild(inp);
    var closed = false;
    function close(save) {
      if (closed) return; closed = true;
      var v = inp.value.trim(); inp.remove();
      if (save && v && v !== value) done(v);
    }
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); close(true); } else if (e.key === "Escape") close(false); });
    inp.addEventListener("blur", function () { close(true); });
    setTimeout(function () { inp.focus(); inp.select(); }, 0);
  }
  onDoubleTap($("event-grid"), "[data-item]", function () { return padEdit; }, function (id) {
    var it = itemById(id); if (!it) return;
    inlineRename($("event-grid").querySelector('[data-item="' + id + '"]'), it.label, function (v) { it.label = v; padSel = it.id; padChanged(true); });
  });
  onDoubleTap($("tl-labels"), ".tl-label", function () { return true; }, function (key) {
    var m = cur(); if (!m) return;
    var anchor = $("tl-labels").querySelector('[data-row="' + key.replace(/"/g, '\\"') + '"]');
    if (key.indexOf("b:") === 0) {
      var it = itemById(key.slice(2)); if (!it) return;
      inlineRename(anchor, it.label, function (v) { it.label = v; padChanged(true); renderTimeline(m); });
    } else {
      var row = tlRows(m).filter(function (r) { return r.key === key; })[0]; if (!row) return;
      inlineRename(anchor, row.label, function (v) {
        row.tags.forEach(function (t) { t.lbl = v; });
        touch(m); renderAll(m);
      });
    }
  });

  var padTimer = null;
  function padChanged(now) {
    var m = cur();
    clearTimeout(padTimer);
    var go = function () { commitLayout(); if (m) { renderEvents(m); renderLog(m); renderSummary(m); renderCurrent(m); } };
    var live = itemById(padSel), ln = live ? $("event-grid").querySelector('[data-item="' + live.id + '"]') : null;
    if (live && ln && live.color) paint(ln, live.color, live.pat, live.bd, live.bw);
    if (now) go(); else padTimer = setTimeout(go, 500);
  }
  function nextFreeRow() { var r = 0; layout().forEach(function (it) { r = Math.max(r, it.r + it.h); }); return Math.min(MAX_ROW, r); }
  $("pp-label").addEventListener("input", function () {
    var it = itemById(padSel); if (!it) return;
    it.label = $("pp-label").value.slice(0, 30) || (it.type === "label" ? "Titre" : "Bouton");
    var node = $("event-grid").querySelector('[data-item="' + it.id + '"] span'); if (node) node.textContent = it.label;
    padChanged(false);
  });
  $("pp-res").addEventListener("input", function () {
    var it = itemById(padSel); if (!it || it.type !== "button") return;
    it.res = $("pp-res").value.split(",").map(function (x) { return x.trim().slice(0, 20); }).filter(function (x) { return !!x; }).slice(0, 4);
    padChanged(false);
  });
  $("pp-team").addEventListener("click", function (e) {
    var b = e.target.closest("button"); var it = itemById(padSel); if (!b || !it || it.type !== "button") return;
    var wasDefault = it.color === teamColor(it.team);
    it.team = b.dataset.team === "away" ? "away" : "home";
    if (wasDefault) it.color = teamColor(it.team);
    padChanged(true);
  });
  $("pp-color").addEventListener("click", function (e) {
    var b = e.target.closest("button"); var it = itemById(padSel); if (!b || !it) return;
    if (b.dataset.color === "none" && it.type === "label") { it.color = ""; padChanged(true); }
    else if (isHex(b.dataset.color)) { it.color = b.dataset.color; padChanged(true); }
  });
  $("pp-bd").addEventListener("click", function (e) {
    var b = e.target.closest("button"); var it = itemById(padSel); if (!b || !it) return;
    if (b.dataset.bd === "none") { it.bd = ""; padChanged(true); }
    else if (isHex(b.dataset.bd)) { it.bd = b.dataset.bd; padChanged(true); }
  });
  $("pp-clip").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-ps]"); var it = itemById(padSel); if (!b || !it || it.type !== "button") return;
    var k = b.dataset.ps, key = k.indexOf("pre") === 0 ? "pre" : "post", d = k.slice(-1) === "+" ? 1 : -1;
    var curv = it[key] != null ? it[key] : (key === "pre" ? DEF_PRE : DEF_POST);
    it[key] = Math.max(0, Math.min(60, curv + d)); padChanged(true);
  });
  $("pp-bw").addEventListener("click", function (e) {
    var b = e.target.closest("button"); var it = itemById(padSel); if (!b || !it) return;
    it.bw = clampInt(b.dataset.bw, 1, 8, 2); padChanged(true);
  });
  $("pp-bd").addEventListener("input", function (e) {
    var it = itemById(padSel); if (!it || e.target.id !== "pp-bd-custom" || !isHex(e.target.value)) return;
    it.bd = e.target.value.toUpperCase();
    var node = $("event-grid").querySelector('[data-item="' + it.id + '"]');
    if (node) node.style.border = borderCss(it.bd, it.bw);
    padChanged(false);
  });
  $("pp-pat").addEventListener("click", function (e) {
    var b = e.target.closest("button"); var it = itemById(padSel); if (!b || !it || !isPat(b.dataset.pat)) return;
    it.pat = b.dataset.pat; padChanged(true);
  });
  $("pp-color").addEventListener("input", function (e) {
    var it = itemById(padSel); if (!it || e.target.id !== "pp-custom" || !isHex(e.target.value)) return;
    it.color = e.target.value.toUpperCase();
    var node = $("event-grid").querySelector('[data-item="' + it.id + '"]');
    if (node) paint(node, it.color, it.pat, it.bd, it.bw);
    padChanged(false);
  });
  $("pp-dup").addEventListener("click", function () {
    var it = itemById(padSel); if (!it || it.type !== "button") return;
    var cp = { id: uid("b"), type: "button", key: uid("k"), label: it.label, team: it.team, color: it.color, pat: it.pat || "none", bd: it.bd || "", bw: it.bw || 0, pre: it.pre, post: it.post, res: it.res.slice(), c: it.c, r: nextFreeRow(), w: it.w, h: it.h };
    layout().push(cp); padSel = cp.id; padChanged(true);
    showToast("Bouton dupliqué, en bas du pupitre.", false);
  });
  $("pp-del").addEventListener("click", function () {
    var l = layout(), i = l.indexOf(itemById(padSel)); if (i < 0) return;
    l.splice(i, 1); padSel = null; padChanged(true);
  });
  $("pad-add").addEventListener("click", function () {
    var it = { id: uid("b"), type: "button", key: uid("k"), label: "Nouveau", team: "home", color: C_HOME, res: [], c: 0, r: nextFreeRow(), w: 24, h: 6 };
    layout().push(it); padSel = it.id; padChanged(true);
    $("pp-label").focus(); $("pp-label").select();
  });
  $("pad-add-label").addEventListener("click", function () {
    var it = { id: uid("b"), type: "label", label: "Titre", color: "", pat: "none", c: 0, r: nextFreeRow(), w: 48, h: 6 };
    layout().push(it); padSel = it.id; padChanged(true);
    $("pp-label").focus(); $("pp-label").select();
  });
  $("pad-reset").addEventListener("click", function () {
    var prev = { id: "panel", kind: "panel", v: 4, h: 1, buttons: JSON.parse(JSON.stringify(layout())), updatedAt: Date.now() };
    snapshot(prev);
    matches.panel = { id: "panel", kind: "panel", v: 4, h: 1, buttons: defaultLayout(DEFAULT_EVENTS), updatedAt: Date.now() + 1 };
    layoutCache = { stamp: null, list: null }; padSel = null;
    saveLocal(); markDirty("panel");
    renderAll();
    showToast("Disposition d'origine rétablie.", true);
  });
  $("panel-rows").addEventListener("input", function (e) {
    var t = e.target;
    if (t.dataset.plabel) panelDraft[+t.dataset.plabel].label = t.value;
    else if (t.dataset.pgrp) panelDraft[+t.dataset.pgrp].grp = t.value;
    else if (t.dataset.pres) panelDraft[+t.dataset.pres].res = t.value.split(",").map(function (x) { return x.trim(); }).filter(function (x) { return !!x; });
  });
  $("panel-rows").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.dataset.pcolor) { var d = panelDraft[+b.dataset.pcolor]; d.fam = FAMS[(FAMS.indexOf(d.fam) + 1) % FAMS.length]; renderPanelRows(); }
    else if (b.dataset.prm) { panelDraft.splice(+b.dataset.prm, 1); renderPanelRows(); }
  });
  $("panel-add").addEventListener("click", function () {
    if (panelDraft.length >= 16) return;
    panelDraft.push({ id: uid("c"), label: "", grp: panelDraft.length ? (panelDraft[panelDraft.length - 1].grp || "") : "", fam: FAMS[panelDraft.length % FAMS.length], res: [] });
    renderPanelRows();
    var ins = $("panel-rows").querySelectorAll("input[data-plabel]"); if (ins.length) ins[ins.length - 1].focus();
  });
  $("panel-reset").addEventListener("click", function () {
    panelDraft = DEFAULT_EVENTS.map(function (e) { return { id: e.id, label: e.label, grp: e.grp || "", fam: e.fam, res: e.res.slice() }; });
    renderPanelRows();
  });
  $("panel-cancel").addEventListener("click", function () { $("panel-overlay").hidden = true; });
  $("panel-save").addEventListener("click", function () {
    var evs = normEvents(panelDraft);
    if (!evs.length) { $("panel-msg").textContent = "Garde au moins une catégorie avec un nom."; return; }
    matches.panel = { id: "panel", kind: "panel", events: evs, updatedAt: Date.now() };
    saveLocal(); markDirty("panel");
    $("panel-overlay").hidden = true;
    renderAll();
  });
  $("toast-undo").addEventListener("click", undo);

  $("export-overlay").addEventListener("click", function (e) {
    if (e.target === $("export-overlay")) { $("export-overlay").hidden = true; return; }
    var b = e.target.closest("button"); if (!b) return;
    if (b.dataset.sep) { prefs.sep = b.dataset.sep; savePrefs(); renderSep(); }
  });
  $("export-close").addEventListener("click", function () { $("export-overlay").hidden = true; });
  $("export-save").addEventListener("click", saveCsv);
  $("export-copy").addEventListener("click", copyCsv);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { $("export-overlay").hidden = true; $("panel-overlay").hidden = true; closeTlMenu(); } });

  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") {
      if (cur()) { renderClock(); requestWake(); }
      if (cloud && !flushing && !Object.keys(dirty).length) pull();
    }
  });
