  /* ============ Parcourir par tag : tous les boutons, puis les clips d'un bouton ============ */
  var catSel = null;
  function renderCats(m) {
    var rows = tlRows(m), list = $("cat-list"), sel = null;
    rows.forEach(function (r, i) { r.n = i + 1; if (r.key === catSel) sel = r; });
    if (catSel && !sel) catSel = null;
    list.textContent = "";
    $("cat-head").hidden = !sel;
    if (!sel) {
      rows.forEach(function (r) {
        var li = el("li"), b = el("button", r.tags.length ? "" : "zero"); b.type = "button"; b.dataset.cat = r.key;
        b.appendChild(el("span", "nn", String(r.n)));
        var sw = el("span", "sw"); sw.style.background = r.color; b.appendChild(sw);
        b.appendChild(el("span", "nm", r.label));
        b.appendChild(el("span", "ct", r.tags.length + (r.tags.length > 1 ? " clips" : " clip")));
        li.appendChild(b); list.appendChild(li);
      });
      return;
    }
    $("cat-name").textContent = sel.n + ". " + sel.label;
    var tags = sel.tags.slice().sort(function (a, b) { return (tlPos(m, a) || 0) - (tlPos(m, b) || 0); });
    if (!tags.length) { list.appendChild(el("li", "cat-none", "Aucun clip pour ce tag.")); return; }
    tags.forEach(function (t, i) {
      var li = el("li"), b = el("button", t.id === currentTagId ? "on" : ""); b.type = "button"; b.dataset.catclip = t.id;
      b.appendChild(el("span", "nn", String(i + 1)));
      var sw = el("span", "sw"); sw.style.background = sel.color; b.appendChild(sw);
      b.appendChild(el("span", "nm", fmt(matchTime(t.p, t.t)) + (t.note ? "  « " + t.note + " »" : "")));
      b.appendChild(el("span", "ct", "clip de " + String(Math.round((pre(t) + post(t)) * 10) / 10).replace(".", ",") + " s"));
      li.appendChild(b); list.appendChild(li);
    });
  }

  /* ============ Listes de lecture ============ */
  var listSel = null;
  function lists(m) { if (!Array.isArray(m.lists)) m.lists = []; return m.lists; }
  function curList(m) {
    var ls = lists(m);
    for (var i = 0; i < ls.length; i++) if (ls[i].id === listSel) return ls[i];
    return ls[0] || null;
  }
  function newList(m) {
    var ls = lists(m);
    var l = { id: uid("l"), name: "Liste " + (ls.length + 1), tags: [] };
    ls.push(l); listSel = l.id;
    return l;
  }
  function listTags(m, l) {
    return l.tags.map(function (id) { return findTag(m, id); }).filter(function (t) { return !!t; })
      .sort(function (a, b) { return (a.p - b.p) || (a.t - b.t); });
  }
  function listClips(m, l) {
    return listTags(m, l).map(function (t) { return clipOf(m, t); }).filter(function (c) { return !!c; });
  }
  function renderLists(m) {
    var ls = lists(m), l = curList(m);
    var sel = $("list-select");
    sel.textContent = "";
    ls.forEach(function (x) {
      var o = el("option", "", x.name + " (" + x.tags.length + ")"); o.value = x.id;
      if (l && x.id === l.id) o.selected = true;
      sel.appendChild(o);
    });
    sel.hidden = !ls.length;
    $("list-tools").hidden = !l;
    var items = $("list-items"); items.textContent = "";
    var empty = $("list-empty");
    if (!l) { empty.textContent = "Aucune liste. Crée-en une, ou touche « + Liste » sur un tag dans l'onglet Tags."; empty.hidden = false; return; }
    var nm = $("list-name");
    if (nm.dataset.list !== l.id || document.activeElement !== nm) { nm.value = l.name; nm.dataset.list = l.id; }
    var canVid = isVideo(m) && videoReady;
    var n = 0;
    listTags(m, l).forEach(function (t) {
      n++;
      var li = el("li", t.id === currentTagId ? "is-current" : "");
      if (t.v != null && canVid) {
        var tb = el("button", "t", fmt(matchTime(t.p, t.t))); tb.type = "button"; tb.dataset.seek = t.id;
        tb.setAttribute("aria-label", "Lire le clip de " + fmt(matchTime(t.p, t.t)));
        li.appendChild(tb);
      } else li.appendChild(el("span", "t", fmt(matchTime(t.p, t.t))));
      var dotc = el("span", "dot"); dotc.style.background = tagColor(t); li.appendChild(dotc);
      var what = el("span", "what");
      what.appendChild(el("b", "", tagLabel(t)));
      what.appendChild(el("small", "", "clip de " + Math.round((pre(t) + post(t)) * 10) / 10 + " s" + (t.res ? " / " + t.res : "")));
      li.appendChild(what);
      var acts = el("span", "row-actions");
      var rm = el("button", "btn small quiet", "Retirer"); rm.type = "button"; rm.dataset.unlist = t.id;
      acts.appendChild(rm); li.appendChild(acts);
      items.appendChild(li);
    });
    empty.textContent = "Cette liste est vide. Touche « + Liste » sur un tag dans l'onglet Tags.";
    empty.hidden = n > 0;
    $("list-play").disabled = !(canVid && n > 0);
    $("list-export").disabled = !(canVid && n > 0);
    $("list-play").hidden = !isVideo(m); $("list-export").hidden = !isVideo(m);
  }
  var tlDur = 1;
  function applyTlView() { $("tl-inner").style.setProperty("--zoom", String(prefs.tlZoom)); }
  function tlLabelW() { return 0; }
  var tlFilter = { team: "all", hideEmpty: false };
  function renderTlFilter(m) {
    var on = tlFilter.team !== "all" || tlFilter.hideEmpty;
    $("tl-filter").classList.toggle("on", on);
    $("tl-filter").setAttribute("aria-label", on ? "Filtrer la chronologie (filtre actif)" : "Filtrer la chronologie");
    var tb = $("tl-f-team").children;
    for (var i = 0; i < tb.length; i++) {
      var t = tb[i].dataset.team;
      if (t !== "all") tb[i].textContent = teamName(m, t);
      tb[i].setAttribute("aria-pressed", String(t === tlFilter.team));
    }
    $("tl-f-empty").setAttribute("aria-pressed", String(tlFilter.hideEmpty));
    $("tl-f-reset").disabled = !on;
  }
  function closeTlMenu() { $("tl-filter-menu").hidden = true; $("tl-filter").setAttribute("aria-expanded", "false"); }
  function tlReveal(frac, force) {
    var sc = $("tl-scroll"); if (prefs.tlZoom <= 1) return;
    var lw = tlLabelW(), trackW = $("tl-inner").getBoundingClientRect().width - lw, viewW = sc.clientWidth - lw;
    if (trackW <= 0 || viewW <= 0) return;
    var x = trackW * frac;
    if (force || x < sc.scrollLeft || x > sc.scrollLeft + viewW - 24) sc.scrollLeft = Math.max(0, x - viewW * (force ? 0.4 : 0.15));
  }
  /* Zoom de la chronologie : gestes sur la règle des temps (pincer, glisser, molette, double toucher). */
  var tlTimer = null;
  function zoomAt(z, clientX) {
    var m = cur(); if (!m) return;
    z = Math.max(1, Math.min(TL_MAX, z));
    var sc = $("tl-scroll"), lw = tlLabelW(), viewW = sc.clientWidth - lw;
    if (viewW <= 0) return;
    var px = Math.max(0, Math.min(viewW, clientX - sc.getBoundingClientRect().left - lw));
    var frac = (sc.scrollLeft + px) / (viewW * prefs.tlZoom);
    prefs.tlZoom = z;
    applyTlView();
    sc.scrollLeft = Math.max(0, frac * viewW * z - px);
    clearTimeout(tlTimer);
    tlTimer = setTimeout(function () { savePrefs(); var mm = cur(); if (mm) { var keep = sc.scrollLeft; renderTimeline(mm); sc.scrollLeft = keep; } }, 80);
  }
  function tlAxis(m) {
    var dur, now;
    if (isVideo(m)) {
      now = videoPos(m);
      if (videoReady && isFinite(vid.duration) && vid.duration > 0) dur = vid.duration;
      else { dur = 600; m.tags.forEach(function (t) { if (t.v != null && t.v + 60 > dur) dur = t.v + 60; }); }
    } else {
      now = m.phase === "pre" ? 0 : matchTime(m.period, periodSec(m));
      dur = Math.max(95 * 60, now + 60);
      m.tags.forEach(function (t) { var x = matchTime(t.p, t.t) + 60; if (x > dur) dur = x; });
    }
    return { dur: dur, now: now };
  }
  var tlWin = { lo: 0, hi: 1, zoom: 1 }, tlScrollRaf = 0;
  (function () {
    var sc = $("tl-scroll");
    if (!sc) return;
    sc.addEventListener("scroll", function () {
      if (tlScrollRaf) return;
      tlScrollRaf = requestAnimationFrame(function () {
        tlScrollRaf = 0;
        var m = cur(); if (!m || panelMode) return;
        var w = sc.scrollWidth || 1, lo = sc.scrollLeft / w, hi = (sc.scrollLeft + sc.clientWidth) / w;
        if (tlWin.zoom !== prefs.tlZoom || lo < tlWin.lo || hi > tlWin.hi) { var keep = sc.scrollLeft; renderTimeline(m); sc.scrollLeft = keep; }
      });
    }, { passive: true });
  })();
  function tlPos(m, t) { return isVideo(m) ? t.v : matchTime(t.p, t.t); }
  function renderTimeline(m) {
    var ax = tlAxis(m);
    tlDur = ax.dur;
    var ticks = $("tl-ticks"); ticks.textContent = "";
    applyTlView();
    var vis = ax.dur / prefs.tlZoom, STEPS = [5, 10, 30, 60, 120, 300, 600, 900, 1800], step = 3600;
    for (var si = 0; si < STEPS.length; si++) if (vis / STEPS[si] <= 9) { step = STEPS[si]; break; }
    for (var s = 0; s < ax.dur - step * 0.4; s += step) {
      var tk = el("span", "tl-tick", step % 60 === 0 ? Math.round(s / 60) + " min" : (ax.dur >= 60 ? fmt(s) : s + " s"));
      tk.style.left = (s / ax.dur * 100) + "%";
      ticks.appendChild(tk);
    }
    /* Virtualisation : seuls les clips proches de la zone visible sont dessinés (la zone se redessine au défilement). */
    var scEl = $("tl-scroll"), swid = scEl.scrollWidth || 1, vw = scEl.clientWidth / swid;
    var winLo = Math.max(0, scEl.scrollLeft / swid - vw), winHi = Math.min(1, scEl.scrollLeft / swid + 2 * vw);
    tlWin = { lo: winLo, hi: winHi, zoom: prefs.tlZoom };
    var rows = $("tl-rows"); rows.textContent = "";
    var labels = $("tl-labels"); labels.textContent = "";
    var allTl = tlRows(m);
    allTl.forEach(function (r, i) { r.n = i + 1; });
    var shown = allTl.filter(function (r) {
      if (tlFilter.team !== "all" && r.team && r.team !== tlFilter.team) return false;
      if (tlFilter.hideEmpty && !r.tags.length) return false;
      return true;
    });
    shown.forEach(function (r) {
      var lab = el("div", "tl-label");
      lab.style.background = r.color; lab.style.color = textOn(r.color);
      lab.appendChild(el("span", "n", String(r.n)));
      lab.appendChild(el("span", "nm", r.label));
      lab.appendChild(el("i", "", String(r.tags.length)));
      lab.setAttribute("title", r.label); lab.dataset.row = r.key;
      labels.appendChild(lab);
      var row = el("div", "tl-row");
      var track = el("span", "tl-track");
      track.style.background = tint(r.color, 0.16);
      r.tags.slice().sort(function (a, b) { return (tlPos(m, a) || 0) - (tlPos(m, b) || 0); }).forEach(function (t, ti) {
        var x = tlPos(m, t); if (x == null) return;
        var x0 = Math.max(0, x - pre(t));
        if (ax.dur > 0 && t.id !== currentTagId && t.id !== tlEdit && ((x + post(t)) / ax.dur < winLo || x0 / ax.dur > winHi)) return;
        var b = el("button", "tl-block" + (t.id === currentTagId ? " is-current" : "") + (t.id === tlEdit ? " editing" : ""));
        b.type = "button"; b.dataset.tl = t.id;
        b.style.background = r.color; b.style.color = textOn(r.color);
        b.textContent = String(ti + 1);
        if (t.id === tlEdit) { var hl = el("span", "tl-h l"); hl.dataset.h = "l"; var hr2 = el("span", "tl-h r"); hr2.dataset.h = "r"; b.appendChild(hl); b.appendChild(hr2); }
        b.style.left = Math.min(100, x0 / ax.dur * 100) + "%";
        b.style.width = Math.max(0, (x + post(t) - x0) / ax.dur * 100) + "%";
        b.setAttribute("aria-label", tagLabel(t) + " numéro " + (ti + 1) + ", " + fmt(matchTime(t.p, t.t)));
        track.appendChild(b);
      });
      row.appendChild(track);
      rows.appendChild(row);
    });
    if (!shown.length) rows.appendChild(el("div", "tl-none", "Aucune ligne ne correspond au filtre."));
    var et = tlEdit ? findTag(m, tlEdit) : null;
    if (tlEdit && !et) tlEdit = null;
    $("tl-edit").hidden = !et;
    if (et) $("tl-edit-name").textContent = tagLabel(et) + ", " + fmt(matchTime(et.p, et.t));
    renderTlFilter(m);
    $("tl-playhead").style.setProperty("--p", String(Math.max(0, Math.min(1, ax.now / ax.dur))));
  }
  function renderSummary(m) {
    var box = $("summary");
    box.textContent = "";
    if (!m.tags.length) { box.appendChild(el("p", "empty", "Le bilan se remplit au fil de tes tags.")); return; }
    var table = el("table", "sum");
    var thead = el("thead"), hr = el("tr");
    ["N°", "Événement", "Tags", "Résultats"].forEach(function (h) { hr.appendChild(el("th", "", h)); });
    thead.appendChild(hr); table.appendChild(thead);
    var tbody = el("tbody");
    tlRows(m).forEach(function (r, idx) {
      if (!r.tags.length) return;
      var row = el("tr");
      row.appendChild(el("td", "", String(idx + 1)));
      var name = el("td"); var sw = el("span", "sum-sw"); sw.style.background = r.color; name.appendChild(sw); name.appendChild(el("span", "", r.label));
      row.appendChild(name);
      var c = el("td"); c.appendChild(el("span", "n", String(r.tags.length))); row.appendChild(c);
      var counts = {}, order = [];
      r.tags.forEach(function (t) { if (!t.res) return; if (!counts[t.res]) { counts[t.res] = 0; order.push(t.res); } counts[t.res]++; });
      row.appendChild(el("td", "", order.map(function (k) { return k + " " + counts[k]; }).join(", ")));
      tbody.appendChild(row);
    });
    table.appendChild(tbody);
    box.appendChild(table);
  }
  function renderMatch() {
    var m = cur();
    if (!m) { showHome(); return; }
    $("sc-home").textContent = m.home;
    $("sc-away").textContent = m.away;
    $("sc-goals").textContent = "–";
    renderPTabs(m);
    $("board").dataset.mode = isVideo(m) ? "video" : "live";
    $("videobox").hidden = !isVideo(m);
    var loadingStored = vsLoading === m.id;
    $("video-ask").hidden = !isVideo(m) || videoReady || snapActive();
    $("video-ask-text").textContent = loadingStored ? "Ouverture de la vidéo enregistrée sur l'appareil…" : (m.video && m.video.name ? "Rechoisis la vidéo de ce match : " + m.video.name : "Choisis la vidéo de ce match.");
    $("video-ask-btn").hidden = loadingStored;
    $("video-ask-note").textContent = vsOk ? "Une fois choisie, la vidéo est gardée sur cet appareil : tu n'auras plus à la rechoisir. Tes tags, eux, sont toujours conservés." : "Le navigateur ne garde pas la vidéo d'une fois sur l'autre. Tes tags, eux, sont conservés.";
    renderVsBadge();
    vid.hidden = !videoReady;
    renderClockBar(m);
    renderEvents(m);
    renderCurrent(m);
    renderLog(m);
    renderSummary(m);
  }
  function renderAll() {
    if (panelMode) { renderEvents(panelDummy); return; }
    if (!$("view-sort").hidden) { renderSort(); return; }
    if (currentMatchId && cur()) { renderMatch(); } else { showHome(); }
  }
  var homeScreen = "menu";
  function leavePanel() {
    if (!panelMode) return;
    panelMode = false; padEdit = false; padSel = null;
    $("board").insertBefore($("events"), $("timeline"));
    $("view-panel").hidden = true;
  }
  function fillProjSelect() {
    var sel = $("f-proj"), keep = sel.value; sel.textContent = "";
    var o0 = el("option", "", "Aucun projet"); o0.value = ""; sel.appendChild(o0);
    projects().forEach(function (a) { var o = el("option", "", a.name); o.value = a.id; sel.appendChild(o); });
    sel.value = keep && pjDoc(keep) ? keep : (pjId && pjDoc() ? pjId : "");
    $("f-proj-row").hidden = !projects().length;
  }
  function showHome(screen) {
    if (screen) homeScreen = screen;
    if (screen === "new") fillProjSelect();
    closePop();
    leaveSort();
    leavePanel();
    savePos(true);
    unloadVideo();
    currentMatchId = null; currentTagId = null;
    $("view-match").hidden = true; $("view-home").hidden = false;
    $("home-menu").hidden = homeScreen !== "menu";
    $("home-new").hidden = homeScreen !== "new";
    $("home-projects").hidden = homeScreen !== "projects";
    renderHome();
    releaseWake();
  }
  function openPanelEditor() {
    leaveSort();
    savePos(true); unloadVideo();
    currentMatchId = null; currentTagId = null;
    panelMode = true; padEdit = true; padSel = null;
    $("view-home").hidden = true; $("view-match").hidden = true; $("view-panel").hidden = false;
    $("panel-host").appendChild($("events"));
    renderEvents(panelDummy);
    window.scrollTo(0, 0);
  }
  /* Changement de match : on fige la dernière image le temps que la nouvelle vidéo soit prête (pas de flash noir) */
  var snapTimer = 0;
  function snapFrame() {
    var box = $("videobox"), c = $("vsnap");
    if (!videoReady || !vid.videoWidth || box.hidden) return false;
    var r = vid.getBoundingClientRect(), br = box.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    c.width = Math.round(r.width); c.height = Math.round(r.height);
    try { c.getContext("2d").drawImage(vid, 0, 0, c.width, c.height); } catch (e) { return false; }
    if (c.parentNode !== document.body) document.body.appendChild(c);
    c.style.left = r.left + "px"; c.style.top = r.top + "px";
    c.style.width = r.width + "px"; c.style.height = r.height + "px";
    box.style.minHeight = br.height + "px";
    c.classList.remove("out"); c.hidden = false;
    clearTimeout(snapTimer); snapTimer = setTimeout(hideSnap, 4000);
    return true;
  }
  function hideSnap() {
    var c = $("vsnap"); if (c.hidden) return;
    clearTimeout(snapTimer);
    c.classList.add("out");
    setTimeout(function () {
      c.hidden = true; c.classList.remove("out"); $("videobox").style.minHeight = "";
      var m = cur(); if (m && !$("view-match").hidden) { if (isVideo(m) && !videoReady) $("video-ask").hidden = false; renderClockBar(m); renderEvents(m); }
    }, 180);
  }
  function snapActive() { return !$("vsnap").hidden; }
  function openMatch(id) {
    if (!matches[id] || matches[id].deleted) return;
    var sameView = !$("view-match").hidden && currentMatchId && currentMatchId !== id && isVideo(matches[id]) && vsMeta[id];
    if (!(sameView && snapFrame())) hideSnap();
    leaveSort();
    leavePanel();
    unloadVideo();
    listSel = null; stopPlayback(); padEdit = false; padSel = null; tlEdit = null; catSel = null; tlFilter = { team: "all", hideEmpty: false };
    currentMatchId = id; currentTagId = null; activeTeam = "home";
    $("view-home").hidden = true; $("view-match").hidden = false;
    renderMatch();
    vsTryLoad(matches[id]);
    window.scrollTo(0, 0);
    requestWake();
  }
