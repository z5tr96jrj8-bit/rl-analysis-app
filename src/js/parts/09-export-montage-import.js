  /* ---- Export du montage : les clips affichés, à la suite, dans un seul fichier ---- */
  var svRec = null;
  function svExport() {
    var a = pjDoc(); if (!a || !sv.cat || svRec) return;
    var clips = svVisible(a); if (!clips.length) return;
    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream || !downloads) { recUnavailable(); return; }
    var mids = []; clips.forEach(function (c) { if (mids.indexOf(c.m.id) < 0) mids.push(c.m.id); });
    Promise.all(mids.map(function (id) { return svUrl(matches[id]); })).then(function (urls) {
      var missing = mids.filter(function (id, i) { return !urls[i]; });
      if (missing.length) { showToast("Il manque la vidéo de : " + missing.map(function (id) { return matches[id].home + " – " + matches[id].away; }).join(", ") + ". Ouvre un de ses clips pour la choisir.", false); return; }
      svRecStart(a, clips);
    });
  }
  function svRecStart(a, clips) {
    var v = $("sv-video"); v.pause(); sv.end = null;
    var W = 1280, H = 720;
    var canvas = document.createElement("canvas"); canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext("2d"); ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
    var mime = pickMime(), rec;
    try { rec = new MediaRecorder(canvas.captureStream(30), mime ? { mimeType: mime, videoBitsPerSecond: 5000000 } : undefined); }
    catch (e) { recUnavailable(); return; }
    var chunks = [], name = (a.name + " - " + sv.cat).replace(/[\\/:*?"<>|]+/g, "-").slice(0, 80);
    var st = svRec = { clips: clips, i: 0, rec: rec, ctx: ctx, cancelled: false, raf: 0, lastT: -1, lastMove: Date.now(), muted: v.muted };
    rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
    rec.onstop = function () {
      v.pause(); v.muted = st.muted; svRec = null; renderSvExport(pjDoc());
      if (st.cancelled) { if (!st.msg) $("rec-overlay").hidden = true; return; }
      if (!chunks.length) { $("rec-msg").textContent = "L'enregistrement n'a rien produit. Réessaie."; $("rec-cancel").textContent = "Fermer"; return; }
      var type = rec.mimeType || mime || "video/webm", ext = /mp4/.test(type) ? "mp4" : "webm";
      var blob = new Blob(chunks, { type: type });
      $("rec-msg").textContent = "Montage prêt. Confirme l'enregistrement du fichier.";
      $("rec-cancel").textContent = "Fermer";
      downloads.save({ filename: name + "." + ext, data: blob }).then(function () {
        $("rec-overlay").hidden = true; showToast("Montage enregistré : " + name + "." + ext, false);
      }, function (err) {
        var code = err && err.code;
        $("rec-msg").textContent = code === "declined" ? "Enregistrement annulé." : (code === "too_large" ? "Le fichier est trop lourd. Exporte moins de clips à la fois." : "Le fichier n'a pas pu être enregistré ici.");
      });
    };
    v.muted = true;
    $("rec-cancel").textContent = "Annuler"; $("rec-overlay").hidden = false;
    try { rec.start(1000); rec.pause(); } catch (e) { svRec = null; $("rec-overlay").hidden = true; recUnavailable(); return; }
    renderSvExport(a);
    svRecNext(st);
  }
  function svDraw(st) {
    var v = $("sv-video"), vw = v.videoWidth || 16, vh = v.videoHeight || 9, k = Math.min(1280 / vw, 720 / vh), dw = vw * k, dh = vh * k;
    st.ctx.fillStyle = "#000"; st.ctx.fillRect(0, 0, 1280, 720);
    try { st.ctx.drawImage(v, (1280 - dw) / 2, (720 - dh) / 2, dw, dh); } catch (e) {}
  }
  function svRecNext(st) {
    if (svRec !== st || st.cancelled) return;
    if (st.i >= st.clips.length) { try { st.rec.stop(); } catch (e) {} return; }
    var c = st.clips[st.i], v = $("sv-video");
    sv.cur = c; sv.mid = c.m.id; renderSort();
    $("rec-msg").textContent = "Montage : clip " + (st.i + 1) + " sur " + st.clips.length + ", enregistré en temps réel. Garde cette page ouverte et l'écran allumé.";
    var start = Math.max(0, tlPos(c.m, c.t) - pre(c.t)), end = tlPos(c.m, c.t) + post(c.t);
    var started = false;
    var go = function () {
      if (started || svRec !== st || st.cancelled) return;
      started = true; v.removeEventListener("seeked", go);
      var stop = isFinite(v.duration) ? Math.min(end, v.duration - 0.05) : end;
      svDraw(st);
      try { st.rec.resume(); } catch (e) {}
      var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
      st.lastT = -1; st.lastMove = Date.now();
      var frame = function () {
        if (svRec !== st || st.cancelled) return;
        svDraw(st);
        var t = v.currentTime;
        if (t !== st.lastT) { st.lastT = t; st.lastMove = Date.now(); }
        if (t >= stop || v.ended) { v.pause(); try { st.rec.pause(); } catch (e) {} st.i++; svRecNext(st); return; }
        if (Date.now() - st.lastMove > 8000) { svRecCancel("La lecture s'est arrêtée pendant l'enregistrement. Réessaie en gardant la page au premier plan."); return; }
        st.raf = requestAnimationFrame(frame);
      };
      st.raf = requestAnimationFrame(frame);
    };
    var seek = function () { v.addEventListener("seeked", go); try { v.currentTime = start; } catch (e) {} setTimeout(go, 2500); };
    svUrl(c.m).then(function (url) {
      if (svRec !== st || st.cancelled) return;
      if (!url) { svRecCancel("La vidéo de " + c.m.home + " – " + c.m.away + " n'est plus disponible."); return; }
      $("sv-empty").hidden = true;
      if (v.dataset.match !== c.m.id) { v.dataset.match = c.m.id; v.src = url; v.addEventListener("loadedmetadata", seek, { once: true }); v.load(); }
      else seek();
    });
  }
  function svRecCancel(msg) {
    var st = svRec; if (!st) return;
    st.cancelled = true; st.msg = msg || ""; cancelAnimationFrame(st.raf);
    if (msg) { $("rec-msg").textContent = msg; $("rec-cancel").textContent = "Fermer"; try { st.rec.stop(); } catch (e) {} $("rec-overlay").hidden = false; return; }
    try { st.rec.stop(); } catch (e) { svRec = null; }
    $("rec-overlay").hidden = true;
  }
  $("sv-export").addEventListener("click", svExport);
  $("rec-cancel").addEventListener("click", function () { if (svRec) svRecCancel(""); });
  function svStep(d) {
    var a = pjDoc(); if (!a || !sv.cat) return;
    var clips = svVisible(a); if (!clips.length) return;
    var i = sv.cur ? clips.map(function (c) { return c.key; }).indexOf(sv.cur.key) : -1;
    svPlay(clips[i < 0 ? 0 : Math.min(clips.length - 1, Math.max(0, i + d))]);
  }
  function svFind(key) { var a = pjDoc(); if (!a) return null; var r = null; svGroups(a).forEach(function (g) { g.clips.forEach(function (c) { if (c.key === key) r = c; }); }); return r; }
  function svToggle() { var v = $("sv-video"); if (!v.getAttribute("src")) { svStep(0); return; } if (v.paused) { if (sv.cur && sv.end == null && v.currentTime >= tlPos(sv.cur.m, sv.cur.t) + post(sv.cur.t) - 0.3) { svPlay(sv.cur); return; } var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } else v.pause(); }
  $("sv-video").addEventListener("timeupdate", function () { var v = $("sv-video"); if (sv.end != null && v.currentTime >= sv.end) { v.pause(); sv.end = null; } });
  $("sv-video").addEventListener("play", renderSvBar);
  $("sv-video").addEventListener("pause", renderSvBar);
  $("sv-video").addEventListener("click", svToggle);
  $("sv-play").addEventListener("click", svToggle);
  $("sv-prev").addEventListener("click", function () { svStep(-1); });
  $("sv-next").addEventListener("click", function () { svStep(1); });
  function svStar(key) { var a = pjDoc(); if (!a) return; a.stars = a.stars || {}; if (a.stars[key]) delete a.stars[key]; else a.stars[key] = true; touch(a); renderSort(); }
  $("sv-star").addEventListener("click", function () { if (sv.cur) svStar(sv.cur.key); });
  $("sv-star-only").addEventListener("click", function () { sv.star = !sv.star; renderSort(); });
  $("sv-cat-back").addEventListener("click", function () { sv.cat = null; renderSort(); });
  $("sv-seg").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-smatch]"); if (!b) return;
    sv.match = b.dataset.smatch;
    if (sv.match !== "all" && matches[sv.match] && (!sv.cur || sv.cur.m.id !== sv.match)) svShowMatch(matches[sv.match]);
    renderSort();
  });
  $("sv-cats").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.dataset.scat) { sv.cat = b.dataset.scat; renderSort(); $("sv-cats").scrollTop = 0; }
    else if (b.dataset.sstar) svStar(b.dataset.sstar);
    else if (b.dataset.sclip) { var c = svFind(b.dataset.sclip); if (c) svPlay(c); }
  });
  $("sv-empty-btn").addEventListener("click", function () { $("sv-one").value = ""; $("sv-one").click(); });
  $("sv-one").addEventListener("change", function () {
    var f = $("sv-one").files && $("sv-one").files[0], p = sv.pending; if (!f || !p) return;
    sv.pending = null;
    if (svUrls[p.m.id]) { try { URL.revokeObjectURL(svUrls[p.m.id]); } catch (e) {} }
    svUrls[p.m.id] = URL.createObjectURL(f);
    if (p.m.video && !p.m.video.name) { p.m.video.name = f.name; touch(p.m); }
    vsSave(p.m, f);
    svOpen(p.m, p.at);
  });
  $("go-new").addEventListener("click", function () { showHome("new"); });
  $("go-projects").addEventListener("click", function () { showHome("projects"); });
  $("go-panel").addEventListener("click", openPanelEditor);
  $("panel-back").addEventListener("click", function () { showHome("menu"); });
  $("view-home").addEventListener("click", function (e) { var b = e.target.closest("[data-home]"); if (b) showHome(b.dataset.home); });
  $("btn-export").addEventListener("click", function () { if (currentMatchId) openExport(currentMatchId); });
  $("clockbar").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b || !b.dataset.clock) return;
    var a = b.dataset.clock;
    if (/^(pick|k1|k2|rate|v[a-z0-9]+)$/.test(a)) videoAction(a);
    else clockAction(a);
  });
  $("video-file").addEventListener("change", function () {
    var f = $("video-file").files && $("video-file").files[0];
    if (f) loadVideoFile(f);
  });
  vid = $("video");
  vid.addEventListener("loadedmetadata", function () {
    var m = cur(); if (!m || !isVideo(m)) return;
    videoReady = true;
    vid.playbackRate = rate;
    /* Le cadre prend exactement les proportions de la vidéo : plus de bandes noires. */
    var ratio = vid.videoWidth && vid.videoHeight ? vid.videoWidth / vid.videoHeight : 16 / 9;
    vid.style.aspectRatio = String(ratio);
    vid.style.width = "min(100%, calc(var(--vmax) * " + ratio.toFixed(4) + "))";
    vid.style.height = "auto"; vid.style.maxHeight = "none";
    $("video-msg").hidden = true;
    var pos = m.video.pos || 0;
    if (pos > 0 && isFinite(vid.duration) && pos < vid.duration - 1) { try { vid.currentTime = pos; } catch (e) {} }
    renderMatch();
  });
  vid.addEventListener("error", function () { if (vid.getAttribute("src")) videoError(); });
  vid.addEventListener("play", function () { var m = cur(); if (m) renderClockBar(m); });
  vid.addEventListener("pause", function () { var m = cur(); if (m) { savePos(true); renderClockBar(m); } });
  function hideSnapSoon() {
    if (!snapActive()) return;
    var done = function () { setTimeout(function () { if (videoReady) { hideSnap(); var m = cur(); if (m) { renderClockBar(m); renderEvents(m); } } }, 120); };
    if (vid.requestVideoFrameCallback) { var fired = false; vid.requestVideoFrameCallback(function () { if (!fired) { fired = true; done(); } }); setTimeout(function () { if (!fired) { fired = true; done(); } }, 400); }
    else setTimeout(done, 250);
  }
  vid.addEventListener("seeked", function () { if (play) play.waiting = false; renderClock(); if (videoReady && snapActive()) hideSnapSoon(); });
  vid.addEventListener("loadeddata", function () { var m = cur(); if (videoReady && snapActive() && !(m && m.video && m.video.pos > 0)) hideSnapSoon(); });
  vid.addEventListener("timeupdate", playTick);
  $("team-toggle").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    activeTeam = b.dataset.team;
    var m = cur(); if (m) { renderEvents(m); if (!currentTag()) renderCurrent(m); }
  });
  $("event-grid").addEventListener("click", function (e) {
    if (padEdit) {
      /* En édition, un toucher sélectionne ; seul le bouton sélectionné peut ensuite être déplacé. */
      var sel = e.target.closest("[data-item]"); var mm = cur(); if (!mm) return;
      var id = sel ? sel.dataset.item : null;
      if (id !== padSel) { padSel = id; renderEvents(mm); }
      return;
    }
    var b = e.target.closest("button"); if (!b || b.disabled) return;
    var it = itemById(b.dataset.item); if (!it || it.type !== "button") return;
    activeTeam = it.team;
    if (it.dur === "toggle") toggleTag(it); else addTag(it.key, it.label, it.id, it.color);
  });
  $("zones").addEventListener("click", function (e) {
    var b = e.target.closest("button"); var m = cur(); var tag = currentTag();
    if (!b || !m || !tag) return;
    if (tag.third === b.dataset.third && tag.lane === b.dataset.lane) { tag.third = ""; tag.lane = ""; }
    else { tag.third = b.dataset.third; tag.lane = b.dataset.lane; }
    touch(m); renderCurrent(m); renderLog(m);
  });
  $("results").addEventListener("click", function (e) {
    var b = e.target.closest("button"); var m = cur(); var tag = currentTag();
    if (!b || !m || !tag) return;
    tag.res = tag.res === b.dataset.res ? "" : b.dataset.res;
    touch(m); renderMatch();
  });
  var noteTimer = null;
  $("note").addEventListener("input", function () {
    var m = cur(); var tag = currentTag(); if (!m || !tag) return;
    tag.note = $("note").value.slice(0, 120);
    saveLocal();
    clearTimeout(noteTimer);
    noteTimer = setTimeout(function () { touch(m); renderLog(m); }, 600);
  });
  $("btn-swap").addEventListener("click", function () {
    var m = cur(); var tag = currentTag(); if (!m || !tag) return;
    tag.team = tag.team === "home" ? "away" : "home";
    touch(m); renderMatch();
  });
  $("tag-list").addEventListener("click", function (e) {
    var b = e.target.closest("button"); var m = cur(); if (!b || !m) return;
    if (b.dataset.seek) {
      var st = findTag(m, b.dataset.seek);
      if (st && st.v != null) {
        playClips([clipOf(m, st)]);
        $("videobox").scrollIntoView({ block: "nearest" });
      }
    } else if (b.dataset.tolist) {
      var l = curList(m) || newList(m);
      listSel = l.id;
      if (l.tags.indexOf(b.dataset.tolist) < 0) l.tags.push(b.dataset.tolist);
      touch(m); renderLists(m);
      showToast("Ajouté à « " + l.name + " ».", false);
    } else if (b.dataset.select) {
      currentTagId = b.dataset.select; renderCurrent(m); renderLog(m);
    } else if (b.dataset.deltag) {
      deleteTag(m, b.dataset.deltag);
    }
  });
  var tlEdit = null, lastTlTap = { id: null, at: 0 }, tlDrag = null;
  function r1(x) { return Math.round(x * 10) / 10; }
  function clipSpan(m, t) { var p = tlPos(m, t); return { pos: p, s: Math.max(0, p - pre(t)), e: p + post(t) }; }
  /* Place un clip entre s et e ; le moment du tag reste à l'intérieur. */
  function setClip(m, t, s, e, pos) {
    pos = Math.min(e, Math.max(s, pos));
    if (isVideo(m)) { t.v = r1(pos); var d = derive(m, t.v); t.p = d.p; t.t = d.t; pos = t.v; }
    else { var base = (PERIODS[t.p] ? PERIODS[t.p].base : 0) * 60; t.t = Math.max(0, Math.round(pos - base)); pos = base + t.t; }
    t.d0 = Math.max(0, r1(pos - s)); t.d1 = Math.max(0, r1(e - pos));
  }
  function splitTag(m, tag) {
    var c = clipSpan(m, tag); if (c.pos == null || c.e - c.s < 2) { showToast("Ce clip est trop court pour être coupé.", false); return; }
    var x = isVideo(m) && videoReady ? vid.currentTime : null;
    var atHead = x != null && x > c.s + 0.5 && x < c.e - 0.5;
    if (!atHead) x = (c.s + c.e) / 2;
    stopPlayback();
    snapshot(m);
    var copy = JSON.parse(JSON.stringify(tag)); copy.id = uid("t"); copy.note = "";
    setClip(m, tag, c.s, x, Math.min(c.pos, x));
    setClip(m, copy, x, c.e, Math.max(c.pos, x));
    m.tags.push(copy);
    touch(m); renderMatch();
    showToast(atHead ? "Clip coupé à la barre de lecture." : "Clip coupé en son milieu.", true);
  }
  $("tl-rows").addEventListener("pointerdown", function (e) {
    var m = cur(); var node = e.target.closest(".tl-block.editing"); if (!m || !node) return;
    var t = findTag(m, node.dataset.tl); var track = node.parentElement; if (!t || !track) return;
    var c = clipSpan(m, t), w = track.getBoundingClientRect().width; if (c.pos == null || w <= 0) return;
    tlDrag = { t: t, node: node, mode: e.target.dataset.h || "move", sx: e.clientX, spp: tlDur / w, os: c.s, oe: c.e, opos: c.pos, ns: c.s, ne: c.e, moved: false };
    try { node.setPointerCapture(e.pointerId); } catch (err) {}
    e.preventDefault();
  });
  $("tl-rows").addEventListener("pointermove", function (e) {
    var d = tlDrag; if (!d) return;
    if (!d.moved && Math.abs(e.clientX - d.sx) < 4) return;
    d.moved = true;
    var ds = (e.clientX - d.sx) * d.spp, len = d.oe - d.os;
    if (d.mode === "move") { d.ns = Math.min(Math.max(0, tlDur - len), Math.max(0, d.os + ds)); d.ne = d.ns + len; }
    else if (d.mode === "l") { d.ns = Math.min(d.oe - 1, Math.max(0, d.os + ds)); d.ne = d.oe; }
    else { d.ne = Math.max(d.os + 1, Math.min(tlDur, d.oe + ds)); d.ns = d.os; }
    d.node.style.left = (d.ns / tlDur * 100) + "%";
    d.node.style.width = ((d.ne - d.ns) / tlDur * 100) + "%";
  });
  function endTlDrag() {
    var d = tlDrag; if (!d) return;
    tlDrag = null;
    var m = cur(); if (!m || !d.moved) return;
    setClip(m, d.t, d.ns, d.ne, d.mode === "move" ? d.opos + (d.ns - d.os) : d.opos);
    touch(m); renderCurrent(m); renderLog(m);
  }
  $("tl-edit").addEventListener("click", function (e) {
    e.stopPropagation();
    var b = e.target.closest("button"); var m = cur(); if (!b || !m) return;
    var t = tlEdit ? findTag(m, tlEdit) : null;
    if (b.id === "tl-edit-done" || !t) { tlEdit = null; renderTimeline(m); return; }
    if (b.id === "tl-edit-del") deleteTag(m, t.id);
    else if (b.id === "tl-edit-split") splitTag(m, t);
  });
  $("tl-rows").addEventListener("pointerup", endTlDrag);
  $("tl-rows").addEventListener("pointercancel", endTlDrag);
  function deleteTag(m, id) {
    if (tlEdit === id) tlEdit = null;
    stopPlayback();
    snapshot(m);
    m.tags = m.tags.filter(function (t) { return t.id !== id; });
    lists(m).forEach(function (l) { l.tags = l.tags.filter(function (x) { return x !== id; }); });
    if (currentTagId === id) currentTagId = null;
    touch(m); renderMatch();
    showToast("Tag supprimé.", true);
  }
  $("tl-body").addEventListener("click", function (e) {
    var m = cur(); if (!m) return;
    var b = e.target.closest("button");
    if (b && b.dataset.tl) {
      var t = findTag(m, b.dataset.tl); if (!t) return;
      if (tlEdit === t.id) return;
      var nowTap = Date.now();
      if (lastTlTap.id === t.id && nowTap - lastTlTap.at < 450) {
        /* Deuxième toucher sur la même barre : elle devient déplaçable et recoupable. */
        lastTlTap = { id: null, at: 0 };
        stopPlayback(); if (isVideo(m) && videoReady) vid.pause();
        tlEdit = t.id; currentTagId = t.id; renderCurrent(m); renderLog(m);
                return;
      }
      lastTlTap = { id: t.id, at: nowTap };
      tlEdit = null;
      currentTagId = t.id; renderCurrent(m); renderLog(m);
      if (isVideo(m) && videoReady && t.v != null) playClips([clipOf(m, t)]);
      return;
    }
    if (tlEdit) { tlEdit = null; renderTimeline(m); return; }
    if (isVideo(m) && videoReady) {
      stopPlayback();
      var first = $("tl-rows").querySelector(".tl-track"); if (!first) return;
      var r = first.getBoundingClientRect();
      if (e.target.closest(".tl-label")) return;
      var lr = $("tl-scroll").getBoundingClientRect();
      if (e.clientX < lr.left + tlLabelW() || r.width <= 0) return;
      seekTo(Math.min(1, (e.clientX - r.left) / r.width) * tlDur);
    }
  });
  (function () {
    var zone = $("tl-ticks"), pts = {}, base = null, lastTap = 0;
    var ids = function () { return Object.keys(pts); };
    var rebase = function () {
      var k = ids();
      if (k.length >= 2) base = { mode: "pinch", d: Math.max(20, Math.abs(pts[k[0]].x - pts[k[1]].x)), z: prefs.tlZoom };
      else if (k.length === 1) base = { mode: "drag", x: pts[k[0]].x, z: prefs.tlZoom, moved: false };
      else base = null;
    };
    zone.addEventListener("pointerdown", function (e) {
      pts[e.pointerId] = { x: e.clientX };
      try { zone.setPointerCapture(e.pointerId); } catch (err) {}
      rebase(); e.preventDefault();
    });
    zone.addEventListener("pointermove", function (e) {
      if (!pts[e.pointerId] || !base) return;
      pts[e.pointerId].x = e.clientX;
      var k = ids();
      if (base.mode === "pinch" && k.length >= 2) {
        var d = Math.max(20, Math.abs(pts[k[0]].x - pts[k[1]].x));
        zoomAt(base.z * d / base.d, (pts[k[0]].x + pts[k[1]].x) / 2);
      } else if (base.mode === "drag") {
        var dx = e.clientX - base.x;
        if (!base.moved && Math.abs(dx) < 6) return;
        base.moved = true;
        zoomAt(base.z * Math.exp(dx / 140), base.x);
      }
    });
    var up = function (e) {
      if (!pts[e.pointerId]) return;
      var wasTap = base && base.mode === "drag" && !base.moved && ids().length === 1;
      delete pts[e.pointerId];
      rebase();
      if (wasTap && e.type === "pointerup") {
        var now = Date.now();
        if (now - lastTap < 350) { zoomAt(1, e.clientX); $("tl-scroll").scrollLeft = 0; lastTap = 0; }
        else lastTap = now;
      }
    };
    zone.addEventListener("pointerup", up);
    zone.addEventListener("pointercancel", up);
    zone.addEventListener("wheel", function (e) {
      e.preventDefault();
      var dy = e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY;
      zoomAt(prefs.tlZoom * Math.exp(-dy / 300), e.clientX);
    }, { passive: false });
  })();
  $("tl-filter").addEventListener("click", function (e) {
    e.stopPropagation();
    var menu = $("tl-filter-menu"); menu.hidden = !menu.hidden;
    $("tl-filter").setAttribute("aria-expanded", String(!menu.hidden));
  });
  $("tl-filter-menu").addEventListener("click", function (e) {
    e.stopPropagation();
    var b = e.target.closest("button"); var m = cur(); if (!b || !m) return;
    if (b.dataset.team) tlFilter.team = b.dataset.team;
    else if (b.id === "tl-f-empty") tlFilter.hideEmpty = !tlFilter.hideEmpty;
    else if (b.id === "tl-f-reset") { tlFilter = { team: "all", hideEmpty: false }; }
    renderTimeline(m);
  });
  document.addEventListener("click", function () { if (!$("tl-filter-menu").hidden) closeTlMenu(); });
  $("pane-tags").addEventListener("click", function (e) {
    var b = e.target.closest("button"); var m = cur(); if (!b || !m) return;
    if (b.id === "cat-back") { catSel = null; renderCats(m); return; }
    if (b.dataset.cat) { catSel = b.dataset.cat; renderCats(m); return; }
    if (b.dataset.catclip) {
      var t = findTag(m, b.dataset.catclip); if (!t) return;
      tlEdit = null; currentTagId = t.id; renderCurrent(m); renderLog(m);
      if (isVideo(m) && videoReady && t.v != null) { playClips([clipOf(m, t)]); $("videobox").scrollIntoView({ block: "nearest" }); }
    }
  });
  $("tab-tags").addEventListener("click", function () { setTab("tags"); });
  $("tab-lists").addEventListener("click", function () { setTab("lists"); });
  $("tab-sum").addEventListener("click", function () { setTab("sum"); });
  function setTab(which) {
    ["tags", "lists", "sum"].forEach(function (k) {
      $("tab-" + k).setAttribute("aria-selected", String(which === k));
      $("pane-" + k).hidden = which !== k;
    });
  }

  /* ---- Clip du tag en cours ---- */
  $("clip-row").addEventListener("click", function (e) {
    var b = e.target.closest("button"); var m = cur(); var tag = currentTag();
    if (!b || !m || !tag) return;
    var a = b.dataset.clip;
    if (a === "play") { playClips([clipOf(m, tag)]); return; }
    if (a === "delete") { deleteTag(m, tag.id); return; }
    if (a === "split") { splitTag(m, tag); return; }
    if (a === "export") { exportClips([clipOf(m, tag)], clipName(m, tagLabel(tag) + "-" + fmt(matchTime(tag.p, tag.t)).replace(":", "m"))); return; }
    if (a === "endhere") {
      if (!videoReady || tag.v == null) return;
      var d = Math.round(vid.currentTime - tag.v);
      if (d < 0) { showToast("La fin du clip doit être après le moment du tag.", false); return; }
      tag.d1 = Math.min(600, d);
    } else if (a === "pre-") tag.d0 = Math.max(0, pre(tag) - 1);
    else if (a === "pre+") tag.d0 = Math.min(120, pre(tag) + 1);
    else if (a === "post-") tag.d1 = Math.max(0, post(tag) - 1);
    else if (a === "post+") tag.d1 = Math.min(600, post(tag) + 1);
    else return;
    touch(m); renderCurrent(m); renderLog(m);
  });
  function clipName(m, suffix) {
    var clean = function (s) { return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); };
    return fileName(m).replace(/\.csv$/, "") + "_" + (clean(suffix) || "clip");
  }

  /* ---- Listes ---- */
  $("list-select").addEventListener("change", function () { var m = cur(); if (!m) return; listSel = $("list-select").value; renderLists(m); });
  $("list-new").addEventListener("click", function () { var m = cur(); if (!m) return; newList(m); touch(m); renderLists(m); });
  var listNameTimer = null;
  $("list-name").addEventListener("input", function () {
    var m = cur(); if (!m) return; var l = curList(m); if (!l) return;
    l.name = $("list-name").value.slice(0, 40) || "Liste";
    saveLocal(); clearTimeout(listNameTimer);
    listNameTimer = setTimeout(function () { touch(m); renderLists(m); }, 700);
  });
  $("list-del").addEventListener("click", function () {
    var m = cur(); if (!m) return; var l = curList(m); if (!l) return;
    snapshot(m);
    m.lists = lists(m).filter(function (x) { return x.id !== l.id; }); listSel = null;
    touch(m); renderLists(m);
    showToast("Liste supprimée.", true);
  });
  $("list-play").addEventListener("click", function () { var m = cur(); if (!m) return; var l = curList(m); if (l) { playClips(listClips(m, l)); $("videobox").scrollIntoView({ block: "nearest" }); } });
  $("list-export").addEventListener("click", function () { var m = cur(); if (!m) return; var l = curList(m); if (l) exportClips(listClips(m, l), clipName(m, l.name)); });
  $("list-items").addEventListener("click", function (e) {
    var b = e.target.closest("button"); var m = cur(); if (!b || !m) return;
    var l = curList(m); if (!l) return;
    if (b.dataset.seek) { var t = findTag(m, b.dataset.seek); if (t) { playClips([clipOf(m, t)]); $("videobox").scrollIntoView({ block: "nearest" }); } }
    else if (b.dataset.unlist) { l.tags = l.tags.filter(function (id) { return id !== b.dataset.unlist; }); touch(m); renderLists(m); }
  });
  $("rec-cancel").addEventListener("click", function () { cancelRec(""); });

  /* ---- Sauvegarde ---- */
  $("btn-save").addEventListener("click", function () {
    var m = cur(); if (!m) return;
    savePos(true); saveLocal();
    if (!cloud) { showToast("Sauvegardé sur cet appareil.", false); return; }
    dirty[m.id] = true; clearTimeout(flushTimer); flush();
    showToast("Sauvegarde en cours.", false);
    var tries = 0;
    var iv = setInterval(function () {
      tries++;
      if (cloudState === "synced") { clearInterval(iv); showToast("Sauvegardé sur cet appareil et en ligne.", false); }
      else if (cloudState === "error" || cloudState === "local" || tries > 30) { clearInterval(iv); showToast("Sauvegardé sur cet appareil. L'envoi en ligne reprendra au retour du réseau.", false); }
    }, 300);
  });
  $("export-project").addEventListener("click", function () {
    var m = matches[exportId]; if (!m || !downloads) return;
    var data = JSON.stringify({ app: "carnet-de-tags", v: 1, match: m, panel: matches.panel || null }, null, 1);
    downloads.save({ filename: fileName(m).replace(/\.csv$/, "") + "_projet.json", data: data }).then(function () {
      $("export-msg").textContent = "Projet enregistré. Tu peux le réimporter depuis la liste des matchs.";
    }, function (err) {
      $("export-msg").textContent = err && err.code === "declined" ? "Enregistrement annulé." : "Le projet n'a pas pu être enregistré ici.";
    });
  });
  $("btn-import").addEventListener("click", function () { $("import-file").value = ""; $("import-file").click(); });
  $("import-file").addEventListener("change", function () {
    var f = $("import-file").files && $("import-file").files[0]; if (!f) return;
    var fr = new FileReader();
    fr.onerror = function () { showToast("Ce fichier n'a pas pu être lu.", false); };
    fr.onload = function () {
      var m = null;
      var o = null;
      try { o = JSON.parse(String(fr.result)); } catch (e) { o = null; }
      if (o && o.all && typeof o.all === "object") {
        var n = 0;
        Object.keys(o.all).forEach(function (k) {
          var v = o.all[k];
          if (k === "panel") { if (v && Array.isArray(v.buttons)) { matches.panel = { id: "panel", kind: "panel", v: 2, h: v.h >= 1 ? 1 : 0, buttons: normLayout(v.buttons), updatedAt: Date.now() }; layoutCache = { stamp: null, list: null }; markDirty("panel"); } return; }
          var im = importMatch(v); if (!im) return;
          if (/^m[a-z0-9]{6,24}$/.test(k)) im.id = k;
          matches[im.id] = im; markDirty(im.id); n++;
        });
        saveLocal(); renderHome();
        showToast(n + (n > 1 ? " matchs restaurés." : " match restauré."), false);
        return;
      }
      try { m = importMatch(o && o.match ? o.match : o); } catch (e) { m = null; }
      if (!m) { showToast("Ce fichier n'est pas un projet RL Analysis.", false); return; }
      matches[m.id] = m; touch(m); renderHome();
      showToast("Projet importé : " + m.home + " – " + m.away, false);
    };
    fr.readAsText(f);
  });
  function importMatch(o) {
    if (!o || typeof o !== "object" || !Array.isArray(o.tags) || typeof o.home !== "string" || typeof o.away !== "string") return null;
    var str = function (v, n) { return typeof v === "string" ? v.slice(0, n) : ""; };
    var num = function (v, d) { v = Number(v); return isFinite(v) ? v : d; };
    var m = {
      id: uid("m"), home: str(o.home, 30) || "Domicile", away: str(o.away, 30) || "Extérieur", date: /^\d{4}-\d{2}-\d{2}$/.test(o.date || "") ? o.date : "", comp: str(o.comp, 40),
      createdAt: Date.now(), updatedAt: Date.now(),
      period: Math.min(4, Math.max(1, Math.round(num(o.period, 1)))), phase: ["pre", "live", "break", "done"].indexOf(o.phase) >= 0 ? o.phase : "done",
      clock: { running: false, startedAt: 0, acc: Math.max(0, num(o.clock && o.clock.acc, 0)) }, tags: [], lists: []
    };
    if (o.clock && o.clock.running) m.clock.acc = 0;
    if (o.mode === "video") {
      m.mode = "video";
      var v = o.video || {};
      m.video = { name: str(v.name, 200), pos: Math.max(0, num(v.pos, 0)), k1: v.k1 == null ? null : Math.max(0, num(v.k1, 0)), k2: v.k2 == null ? null : Math.max(0, num(v.k2, 0)) };
    }
    var ids = {};
    o.tags.slice(0, 5000).forEach(function (t) {
      if (!t || typeof t !== "object" || typeof t.ev !== "string") return;
      var id = str(t.id, 40) || uid("t"); if (ids[id]) return; ids[id] = true;
      var tag = { id: id, p: Math.min(4, Math.max(1, Math.round(num(t.p, 1)))), t: Math.max(0, Math.round(num(t.t, 0))), team: t.team === "away" ? "away" : "home",
        ev: str(t.ev, 40), lbl: str(t.lbl, 30), d0: Math.min(120, Math.max(0, num(t.d0, DEF_PRE))), d1: Math.min(600, Math.max(0, num(t.d1, DEF_POST))),
        third: str(t.third, 20), lane: str(t.lane, 30), res: str(t.res, 20), note: str(t.note, 120) };
      if (t.v != null && isFinite(Number(t.v))) tag.v = Math.max(0, Number(t.v));
      tag.btn = str(t.btn, 48); tag.col = isHex(t.col) ? t.col : "";
      if (!tag.lbl) { var e = evFind(tag.ev); tag.lbl = e ? e.label : tag.ev; }
      m.tags.push(tag);
    });
    (Array.isArray(o.lists) ? o.lists : []).slice(0, 50).forEach(function (l) {
      if (!l || typeof l !== "object" || !Array.isArray(l.tags)) return;
      m.lists.push({ id: uid("l"), name: str(l.name, 40) || "Liste", tags: l.tags.filter(function (id) { return typeof id === "string" && ids[id]; }) });
    });
    return m;
  }
