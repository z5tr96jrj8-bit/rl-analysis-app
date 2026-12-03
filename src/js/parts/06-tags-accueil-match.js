  /* ============ Tags ============ */
  function addTag(evId, lbl, btnId, col) {
    var m = cur(); if (!m) return;
    var tag, bt = btnId ? itemById(btnId) : null;
    var P0 = bt && bt.pre != null ? bt.pre : DEF_PRE, P1 = bt && bt.post != null ? bt.post : DEF_POST;
    if (isVideo(m)) {
      if (!videoReady) return;
      var v = Math.round((vid.currentTime || 0) * 10) / 10;
      var d = derive(m, v);
      tag = { id: uid("t"), p: d.p, t: d.t, v: v, team: activeTeam, ev: evId, lbl: lbl || evDef(evId).label, btn: btnId || "", col: col || "", d0: P0, d1: P1, third: "", lane: "", res: "", note: "" };
      stopPlayback();
      m.tags.push(tag); currentTagId = tag.id; savePos(true); touch(m); renderMatch();
      return tag;
    }
    if (m.phase !== "live") return;
    tag = { id: uid("t"), p: m.period, t: periodSec(m), team: activeTeam, ev: evId, lbl: lbl || evDef(evId).label, btn: btnId || "", col: col || "", d0: P0, d1: P1, third: "", lane: "", res: "", note: "" };
    m.tags.push(tag);
    currentTagId = tag.id;
    touch(m);
    renderMatch();
    return tag;
  }
  /* Bouton « Début → Fin » : le 1er toucher ouvre le clip, le 2e le ferme */
  function openTagOf(m, btnId) { for (var i = m.tags.length - 1; i >= 0; i--) if (m.tags[i].btn === btnId && m.tags[i].open) return m.tags[i]; return null; }
  function toggleTag(it) {
    var m = cur(); if (!m) return;
    var t = openTagOf(m, it.id);
    if (t) {
      var len;
      if (isVideo(m)) len = (vid.currentTime || 0) - t.v;
      else len = m.period === t.p ? periodSec(m) - t.t : DEF_POST;
      t.d1 = Math.max(1, Math.round(len * 10) / 10);
      delete t.open; currentTagId = t.id;
      touch(m); renderMatch();
      return;
    }
    t = addTag(it.key, it.label, it.id, it.color);
    if (t) { t.d0 = 0; t.d1 = 0; t.open = true; touch(m); renderMatch(); }
  }
  /* Recherche d'un tag par identifiant : index reconstruit seulement si la liste change (avant : parcours complet à chaque appel). */
  var tagIdx = { arr: null, len: -1, map: null };
  function findTag(m, id) {
    var a = m.tags;
    if (tagIdx.arr !== a || tagIdx.len !== a.length) {
      var map = Object.create(null);
      for (var i = 0; i < a.length; i++) map[a[i].id] = a[i];
      tagIdx = { arr: a, len: a.length, map: map };
    }
    return tagIdx.map[id] || null;
  }
  function currentTag() { var m = cur(); return m && currentTagId ? findTag(m, currentTagId) : null; }

  function goals(m, team) {
    var n = 0;
    m.tags.forEach(function (t) { if (t.team === team && t.res === "But") n++; });
    return n;
  }

  /* ============ Rendu : accueil ============ */
  function liveMatches() {
    return Object.keys(matches).map(function (k) { return matches[k]; })
      .filter(function (m) { return m && !m.deleted && Array.isArray(m.tags); })
      .sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function phaseLabel(m) {
    if (isVideo(m)) return "sur vidéo";
    if (m.phase === "pre") return "pas commencé";
    if (m.phase === "done") return "terminé";
    if (m.phase === "break") return "pause entre deux périodes";
    return "en cours, " + PERIODS[m.period].name;
  }
  /* Place prise par les matchs et le pupitre dans le stockage du navigateur (limite d'environ 5 Mo). */
  var STORE_LIMIT = 5 * 1024 * 1024;
  function fmtSize(n) {
    if (n >= 1024 * 1024 * 1024) return (n / 1024 / 1024 / 1024).toFixed(1).replace(".", ",") + " Go";
    if (n >= 1024 * 1024) return (n / 1024 / 1024).toFixed(1).replace(".", ",") + " Mo";
    return (n > 0 ? Math.max(1, Math.round(n / 1024)) : 0) + " Ko";
  }
  function renderStore() {
    if (sync && cloud && onlineSizes) {
      /* Connecté : on affiche la place prise par tes données dans la base en ligne (500 Mo sur la formule gratuite). */
      var tot = 0; Object.keys(onlineSizes).forEach(function (k) { tot += onlineSizes[k]; });
      var lim = 500 * 1024 * 1024, p = Math.min(100, tot / lim * 100);
      $("store-text").textContent = "Stockage en ligne : " + fmtSize(tot) + " / 500 Mo (" + (p < 1 && tot > 0 ? "moins de 1" : Math.round(p)) + " %)";
      $("store-fill").style.width = Math.max(tot > 0 ? 1 : 0, p) + "%";
      $("store-fill").classList.toggle("warn", p >= 80);
      $("store-track").setAttribute("aria-valuenow", String(Math.round(p)));
      $("store-track").setAttribute("aria-label", "Stockage utilisé en ligne");
      return;
    }
    $("store-track").setAttribute("aria-label", "Stockage utilisé sur cet appareil");
    var st = window.RLStore.stats(), used = st.data, lim = st.quota || STORE_LIMIT;
    var pct = Math.min(100, used / lim * 100);
    $("store-text").textContent = "Stockage sur cet appareil : " + fmtSize(used) + " (" + (pct < 1 && used > 0 ? "moins de 1" : Math.round(pct)) + " % de la place disponible)";
    $("store-fill").style.width = Math.max(used > 0 ? 1 : 0, pct) + "%";
    $("store-fill").classList.toggle("warn", pct >= 80);
    $("store-track").setAttribute("aria-valuenow", String(Math.round(pct)));
  }
  function renderHome() {
    renderStore();
    var vn = Object.keys(vsMeta).length;
    $("vs-text").hidden = !vn;
    if (vn) {
      $("vs-text").textContent = "Vidéos gardées sur cet appareil : " + vn + " · " + fmtSize(vsTotal());
      if (navigator.storage && navigator.storage.estimate) navigator.storage.estimate().then(function (est) { if (est && est.quota) $("vs-text").textContent = "Vidéos gardées sur cet appareil : " + vn + " · " + fmtSize(vsTotal()) + " (place disponible ≈ " + fmtSize(Math.max(0, est.quota - (est.usage || 0))) + ")"; }, function () {});
    }
    var list = $("match-list");
    list.textContent = "";
    var ms = liveMatches();
    $("match-empty").hidden = ms.length > 0;
    $("tile-projects").textContent = ms.length ? "Rouvrir un match déjà tagué, " + ms.length + (ms.length > 1 ? " projets enregistrés" : " projet enregistré") : "Rouvrir un match déjà tagué, aucun projet pour l'instant";
    ms.forEach(function (m) {
      var li = el("li", "mrow"); li.dataset.open = m.id; li.setAttribute("role", "button"); li.tabIndex = 0;
      var info = el("div", "info");
      info.appendChild(el("div", "t", m.home + " – " + m.away));
      var meta = [];
      if (m.date) meta.push(m.date.split("-").reverse().join("/"));
      if (m.comp) meta.push(m.comp);
      meta.push(m.tags.length + (m.tags.length > 1 ? " tags" : " tag"));
      info.appendChild(el("div", "d", meta.join(" · ")));
      li.appendChild(info);
      var pj = pjOf(m.id); li.appendChild(el("span", "pj", pj ? pj.name : "—"));
      var dots = el("button", "dots-btn", "⋯"); dots.type = "button"; dots.dataset.mmenu = m.id; dots.setAttribute("aria-label", "Options du match");
      li.appendChild(dots);
      list.appendChild(li);
    });
    renderPrTabs();
    renderPjHome();
    renderSync();
  }

  /* ============ Rendu : match ============ */
  function renderClock() {
    var m = cur(); if (!m) return;
    var c = $("clock");
    var txt, paused;
    var total = "", live = false;
    if (isVideo(m)) {
      var v = videoPos(m);
      var d = derive(m, v);
      txt = fmtLong(v);
      total = videoReady && isFinite(vid.duration) && vid.duration > 0 ? "/ " + fmtLong(vid.duration) : "";
      paused = !videoReady || vid.paused;
      var marks = !!(m.video && (m.video.k1 != null || m.video.k2 != null));
      $("period").hidden = videoReady;
      var pn = videoReady ? fmt(matchTime(d.p, d.t)) : "";
      if ($("period-name").textContent !== pn) $("period-name").textContent = pn;
      var st = videoReady ? PERIODS[d.p].name : (m.video && m.video.name ? "Vidéo à rouvrir : " + m.video.name : "Aucune vidéo choisie");
      if ($("period-state").textContent !== st) $("period-state").textContent = st;
      savePos(false);
    } else {
      txt = fmt(m.phase === "pre" ? 0 : matchTime(m.period, periodSec(m)));
      paused = !m.clock.running;
      live = m.phase === "live" && m.clock.running;
      $("period").hidden = false;
    }
    if ($("clock-total").textContent !== total) $("clock-total").textContent = total;
    $("period").classList.toggle("live-on", live);
    if (c.textContent !== txt) c.textContent = txt;
    c.classList.toggle("paused", paused);
    var nowT = isVideo(m) ? videoPos(m) : (m.phase === "pre" ? 0 : matchTime(m.period, periodSec(m)));
    if (!isVideo(m) && nowT + 30 > tlDur) renderTimeline(m);
    var frac = Math.max(0, Math.min(1, nowT / tlDur));
    $("tl-playhead").style.setProperty("--p", String(frac));
    if (isVideo(m) ? (videoReady && !vid.paused) : m.clock.running) tlReveal(frac, false);
  }
  var ICONS = {
    start: '<path d="M6 5v14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M19 5.5v13L9.5 12z"/>',
    rew: '<path d="M12 6v12L3.5 12z"/><path d="M21 6v12l-8.5-6z"/>',
    prev: '<path d="M14.5 5.5 8 12l6.5 6.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
    play: '<path d="M7 4.5v15l12.5-7.5z"/>',
    pause: '<rect x="6" y="4.5" width="4.2" height="15" rx="0.8"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="0.8"/>',
    next: '<path d="M9.5 5.5 16 12l-6.5 6.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
    ff: '<path d="M12 6v12l8.5-6z"/><path d="M3 6v12l8.5-6z"/>',
    end: '<path d="M18 5v14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M5 5.5v13l9.5-6.5z"/>',
    sound: '<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.6 7.6 0 0 1 0 11" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/>',
    mute: '<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/>',
    film: '<path d="M3 7a2 2 0 0 1 2-2h4.2l2 2.2H19a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" fill="none"/>'
  };
  function ictl(icon, action, label, cls) {
    var b = el("button", "tbtn " + (cls || ""));
    b.type = "button"; b.dataset.clock = action; b.setAttribute("aria-label", label); b.title = label;
    b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">' + ICONS[icon] + '</svg>';
    return b;
  }
  function ctl(label, action, cls) {
    var b = el("button", "btn " + (cls || ""), label);
    b.type = "button"; b.dataset.clock = action; return b;
  }
  function renderClockBar(m) {
    /* Pendant un changement de match, on garde la barre telle quelle jusqu'à ce que la nouvelle vidéo soit prête */
    if (isVideo(m) && !videoReady && snapActive()) return;
    var box = $("clock-controls"), extra = $("clock-extra");
    box.textContent = ""; extra.textContent = "";
    $("clockbar").classList.toggle("is-video", isVideo(m));
    var name = "", state = "";
    if (isVideo(m)) {
      if (!videoReady) {
        box.appendChild(ctl(m.video && m.video.name ? "Rouvrir la vidéo" : "Choisir la vidéo", "pick", "primary"));
      } else {
        box.appendChild(ictl("rew", "vback20", "Reculer de 20 secondes"));
        box.appendChild(ictl("prev", "vback", "Reculer de 5 secondes"));
        box.appendChild(ictl(vid.paused ? "play" : "pause", "vplay", vid.paused ? "Lecture" : "Pause", "main"));
        box.appendChild(ictl("next", "vfwd", "Avancer de 5 secondes"));
        box.appendChild(ictl("ff", "vfwd20", "Avancer de 20 secondes"));
        extra.appendChild(ictl(vid.muted ? "mute" : "sound", "vmute", vid.muted ? "Remettre le son" : "Couper le son"));
        var seg = el("span", "rate-seg"); seg.setAttribute("role", "group"); seg.setAttribute("aria-label", "Vitesse de lecture");
        [["vr1", 1, "×1"], ["vr15", 1.5, "×1,5"], ["vr2", 2, "×2"]].forEach(function (r) {
          var rb = el("button", "tbtn rate", r[2]); rb.type = "button"; rb.dataset.clock = r[0];
          rb.setAttribute("aria-pressed", String(rate === r[1])); rb.setAttribute("aria-label", "Vitesse " + r[2]);
          seg.appendChild(rb);
        });
        extra.appendChild(seg);
        extra.appendChild(ictl("film", "pick", "Changer de vidéo"));
      }
      renderClock();
      return;
    }
    if (m.phase === "pre") {
      name = "Avant-match"; state = "En direct ou sur une vidéo enregistrée";
      box.appendChild(ctl("Coup d'envoi", "kickoff", "primary"));
      if (!m.tags.length) box.appendChild(ctl("Taguer sur une vidéo", "pick"));
    } else if (m.phase === "live") {
      name = PERIODS[m.period].name;
      state = m.clock.running ? "Chrono en marche" : "Chrono en pause";
      box.appendChild(ctl("− 10 s", "minus", "small"));
      box.appendChild(ctl("+ 10 s", "plus", "small"));
      box.appendChild(m.clock.running ? ctl("Pause", "pause") : ctl("Reprendre", "resume", "primary"));
      var endLabel = m.period === 1 ? "Mi-temps" : (m.period === 3 ? "Fin de la période" : "Fin du match");
      box.appendChild(ctl(endLabel, "end"));
    } else if (m.phase === "break") {
      name = m.period === 1 ? "Mi-temps" : "Pause";
      state = PERIODS[m.period].name + " terminée";
      box.appendChild(ctl("Lancer la " + PERIODS[m.period + 1].name.toLowerCase(), "next", "primary"));
    } else {
      name = "Match terminé"; state = "Tu peux encore corriger tes tags";
      if (m.period === 2) box.appendChild(ctl("Jouer la prolongation", "next"));
    }
    $("period-name").textContent = name;
    $("period-state").textContent = state;
    renderClock();
  }
  function renderEvents(m) {
    $("events").dataset.team = activeTeam;
    var tg = $("team-toggle").children;
    for (var i = 0; i < tg.length; i++) {
      var t = tg[i].dataset.team;
      tg[i].textContent = teamName(m, t);
      tg[i].setAttribute("aria-pressed", String(t === activeTeam));
    }
    var grid = $("event-grid");
    var canTag = isVideo(m) ? (videoReady || snapActive()) : m.phase === "live";
    grid.textContent = "";
    grid.classList.toggle("editing", padEdit);
    var maxRow = 0;
    layout().forEach(function (it) {
      var node;
      if (it.type === "label") {
        node = el("div", "pad-grp" + (it.color ? " filled" : ""));
        node.appendChild(el("span", "", it.label));
        if (it.color) paint(node, it.color, it.pat, it.bd, it.bw); else node.style.border = borderCss(it.bd, it.bw);
      }
      else {
        node = el("button", "pb" + (it.flag ? " flag" : ""));
        if (it.dur === "toggle" && !panelMode && m && m.tags && openTagOf(m, it.id)) node.classList.add("rec");
        node.type = "button"; node.dataset.team = it.flag ? "" : it.team;
        paint(node, it.color, it.pat, it.bd, it.bw);
        node.setAttribute("aria-label", it.label);
        node.appendChild(el("span", "", it.label));
        if (!padEdit) node.disabled = !canTag;
      }
      node.dataset.item = it.id;
      node.style.gridColumn = (it.c + 1) + " / span " + it.w;
      node.style.gridRow = (it.r + 1) + " / span " + it.h;
      if (padEdit && it.id === padSel) { node.classList.add("sel"); node.appendChild(el("span", "rs")); }
      grid.appendChild(node);
      maxRow = Math.max(maxRow, it.r + it.h);
    });
    grid.style.gridTemplateRows = "repeat(" + (maxRow + (padEdit ? 12 : 0)) + ", " + ROW_H + "px)";
    $("pad-tools").hidden = !padEdit; $("pad-edit-hint").hidden = !padEdit;
    $("btn-panel").textContent = padEdit ? "Terminer" : "Modifier les boutons";
    $("btn-panel").classList.toggle("primary", padEdit);
    renderPadProps(m);
    var hint = "";
    if (isVideo(m)) hint = videoReady ? "" : "Choisis la vidéo du match pour taguer.";
    else if (m.phase === "pre") hint = "Lance le chrono pour commencer à taguer.";
    else if (m.phase === "break") hint = "Lance la période suivante pour taguer.";
    else if (m.phase === "done") hint = "Le match est terminé.";
    else if (!m.clock.running) hint = "Chrono en pause : les tags prennent le temps affiché.";
    $("events-hint").textContent = hint;
    $("events-hint").hidden = true;
    var cb = document.querySelector("#events .cur-box"); if (cb) cb.hidden = padEdit || !currentTag();
    $("btn-panel").hidden = !panelMode;
  }
  var padEdit = false, padSel = null;
  function renderPadProps(m) {
    var it = padEdit && padSel ? itemById(padSel) : null;
    var box = $("pad-props");
    box.hidden = !it;
    $("pad-props-empty").hidden = !!it || !padEdit;
    if (!it) return;
    var isBtn = it.type === "button";
    var lab = $("pp-label");
    if (lab.dataset.item !== it.id || document.activeElement !== lab) { lab.value = it.label; lab.dataset.item = it.id; }
    $("pp-team-row").hidden = true; $("pp-res-row").hidden = !isBtn || !!it.flag;
    $("pp-dup").hidden = !isBtn || !!it.flag;
    $("pp-pat-row").hidden = !it.color;
    var sw = $("pp-color");
    if (!sw.children.length) {
      var none = el("button", "no-fill", "Sans fond"); none.type = "button"; none.dataset.color = "none"; sw.appendChild(none);
      PRESETS.forEach(function (c) { var b = el("button"); b.type = "button"; b.dataset.color = c[0]; b.style.background = c[0]; b.setAttribute("aria-label", c[1]); sw.appendChild(b); });
      var lab2 = el("label", "custom-color");
      lab2.appendChild(el("span", "", "Autre"));
      var inp = el("input"); inp.type = "color"; inp.id = "pp-custom"; inp.setAttribute("aria-label", "Choisir une autre couleur");
      lab2.appendChild(inp); sw.appendChild(lab2);
    }
    for (var j = 0; j < sw.children.length; j++) {
      var d = sw.children[j].dataset.color; if (!d) continue;
      if (d === "none") { sw.children[j].hidden = isBtn; sw.children[j].setAttribute("aria-pressed", String(!it.color)); }
      else sw.children[j].setAttribute("aria-pressed", String(d === it.color));
    }
    var cc = $("pp-custom"); if (cc && document.activeElement !== cc && it.color) cc.value = it.color.toLowerCase();
    var pt = $("pp-pat");
    if (!pt.children.length) PATTERNS.forEach(function (p) { var b = el("button"); b.type = "button"; b.dataset.pat = p[0]; b.setAttribute("aria-label", p[1]); b.title = p[1]; pt.appendChild(b); });
    for (var k = 0; k < pt.children.length; k++) {
      if (it.color) paint(pt.children[k], it.color, pt.children[k].dataset.pat);
      pt.children[k].setAttribute("aria-pressed", String(pt.children[k].dataset.pat === (it.pat || "none")));
    }
    var bdw = $("pp-bd");
    if (!bdw.children.length) {
      var nb = el("button", "no-fill", "Par défaut"); nb.type = "button"; nb.dataset.bd = "none"; bdw.appendChild(nb);
      PRESETS.forEach(function (c) { var b = el("button"); b.type = "button"; b.dataset.bd = c[0]; b.style.background = "transparent"; b.style.border = "4px solid " + c[0]; b.setAttribute("aria-label", "Bord " + c[1]); bdw.appendChild(b); });
      var lab3 = el("label", "custom-color");
      lab3.appendChild(el("span", "", "Autre"));
      var inp3 = el("input"); inp3.type = "color"; inp3.id = "pp-bd-custom"; inp3.setAttribute("aria-label", "Choisir une autre couleur de bord");
      lab3.appendChild(inp3); bdw.appendChild(lab3);
    }
    for (var q = 0; q < bdw.children.length; q++) {
      var dv = bdw.children[q].dataset.bd; if (!dv) continue;
      bdw.children[q].setAttribute("aria-pressed", String(dv === "none" ? !it.bd : dv === it.bd));
    }
    var bc = $("pp-bd-custom"); if (bc && document.activeElement !== bc && it.bd) bc.value = it.bd.toLowerCase();
    var bwv = it.bw || (it.bd ? 2 : 1), bws = $("pp-bw").children;
    for (var z = 0; z < bws.length; z++) bws[z].setAttribute("aria-pressed", String(+bws[z].dataset.bw === bwv));
    $("pp-clip-row").hidden = !isBtn; $("pp-clip-note").hidden = !isBtn;
    if (isBtn) { $("pp-pre").textContent = (it.pre != null ? it.pre : DEF_PRE) + " s"; $("pp-post").textContent = (it.post != null ? it.post : DEF_POST) + " s"; }
    if (!isBtn) return;
    var tb = $("pp-team").children;
    for (var i = 0; i < tb.length; i++) { tb[i].textContent = teamName(m, tb[i].dataset.team); tb[i].setAttribute("aria-pressed", String(tb[i].dataset.team === it.team)); }
    var res = $("pp-res");
    if (res.dataset.item !== it.id || document.activeElement !== res) { res.value = it.res.join(", "); res.dataset.item = it.id; }
  }
  function renderCurrent(m) {
    var cbx = document.querySelector("#events .cur-box"); if (cbx) cbx.hidden = padEdit || !currentTag();
    var tag = currentTag();
    var panel = $("current");
    var line = $("cur-line");
    line.textContent = "";
    panel.dataset.team = tag ? tag.team : activeTeam;
    if (!tag) {
      line.appendChild(el("span", "cur-empty", "Touche un événement : il est enregistré tout de suite. Résultat, zone et note sont facultatifs."));
    } else {
      line.appendChild(el("span", "cur-time", fmt(matchTime(tag.p, tag.t))));
      line.appendChild(el("span", "cur-event", tagLabel(tag)));
    }
    $("attack-label").textContent = tag ? "Sens d'attaque : vers la droite" : "";

    var zones = $("zones");
    if (!zones.children.length) {
      LANES.forEach(function (lane) {
        THIRDS.forEach(function (third) {
          var b = el("button", "", lane);
          b.type = "button"; b.dataset.third = third; b.dataset.lane = lane;
          b.setAttribute("aria-label", "Tiers " + third.toLowerCase() + ", " + lane.toLowerCase());
          zones.appendChild(b);
        });
      });
    }
    for (var i = 0; i < zones.children.length; i++) {
      var z = zones.children[i];
      z.disabled = !tag;
      z.setAttribute("aria-pressed", String(!!tag && tag.third === z.dataset.third && tag.lane === z.dataset.lane));
    }

    var res = $("results");
    res.textContent = "";
    var tb0 = tag ? tagButton(tag) : null;
    var opts = tag ? (tb0 ? tb0.res : resFor(tag)) : [];
    if (!tag || !opts.length) {
      if (tag) res.appendChild(el("span", "cur-empty", "Pas de résultat pour ce type de tag."));
    } else {
      opts.forEach(function (r) {
        var b = el("button", "", r);
        b.type = "button"; b.dataset.res = r;
        b.setAttribute("aria-pressed", String(tag.res === r));
        res.appendChild(b);
      });
    }
    var clipRow = $("clip-row");
    clipRow.hidden = !tag;
    if (tag) {
      $("clip-pre").textContent = String(Math.round(pre(tag) * 10) / 10).replace(".", ",") + " s avant";
      $("clip-post").textContent = String(Math.round(post(tag) * 10) / 10).replace(".", ",") + " s après";
      var canVid = isVideo(m) && videoReady && tag.v != null;
      $("clip-endhere").hidden = !canVid; $("clip-play").hidden = !canVid; $("clip-export").hidden = !canVid;
    }
    var note = $("note");
    note.disabled = !tag;
    if (note.dataset.tag !== (tag ? tag.id : "")) {
      note.value = tag ? (tag.note || "") : "";
      note.dataset.tag = tag ? tag.id : "";
    }
    $("btn-swap").disabled = !tag;
  }
  var logLimit = 100;
  function renderLog(m) {
    var list = $("tag-list");
    list.textContent = "";
    $("tags-empty").hidden = m.tags.length > 0;
    $("log-hint").hidden = !(isVideo(m) && videoReady && m.tags.length > 0);
    renderTimeline(m);
    var tags = m.tags.slice().sort(function (a, b) { return (b.p - a.p) || (b.t - a.t); });
    var more = tags.length > logLimit;
    if (more) tags = tags.slice(0, logLimit);
    tags.forEach(function (t) {
      var li = el("li", (t.id === currentTagId ? "is-current " : "") + (isFlag(t) ? "flagged" : ""));
      if (t.v != null && videoReady) {
        var tb = el("button", "t", fmt(matchTime(t.p, t.t)));
        tb.type = "button"; tb.dataset.seek = t.id;
        tb.setAttribute("aria-label", "Revoir l'action à " + fmt(matchTime(t.p, t.t)));
        li.appendChild(tb);
      } else li.appendChild(el("span", "t", fmt(matchTime(t.p, t.t))));
      var dotc = el("span", "dot"); dotc.style.background = tagColor(t); li.appendChild(dotc);
      var what = el("button", "what"); what.type = "button"; what.dataset.select = t.id;
      what.appendChild(el("b", "", tagLabel(t)));
      var bits = [];
      if (t.third) bits.push("tiers " + t.third.toLowerCase() + ", " + t.lane.toLowerCase());
      if (t.res) bits.push(t.res);
      if (t.note) bits.push("« " + t.note + " »");
      what.appendChild(el("small", "", bits.join(" / ")));
      li.appendChild(what);
      var acts = el("span", "row-actions");
      var add = el("button", "btn small quiet", "+ Liste"); add.type = "button"; add.dataset.tolist = t.id;
      add.setAttribute("aria-label", "Ajouter ce tag à la liste de lecture");
      var del = el("button", "btn small quiet danger", "Supprimer"); del.type = "button"; del.dataset.deltag = t.id;
      acts.appendChild(add); acts.appendChild(del);
      li.appendChild(acts);
      list.appendChild(li);
    });
    if (more) {
      var mli = el("li", "log-more"), mb = el("button", "btn small quiet", "Afficher plus de tags");
      mb.type = "button"; mb.addEventListener("click", function () { logLimit += 200; renderLog(m); });
      mli.appendChild(mb); list.appendChild(mli);
    }
    renderLists(m);
    renderCats(m);
  }
