  /* ============ Chrono ============ */
  function elapsedMs(m) {
    var c = m.clock;
    return c.acc + (c.running ? Date.now() - c.startedAt : 0);
  }
  function periodSec(m) { return Math.max(0, Math.floor(elapsedMs(m) / 1000)); }
  function startClock(m) { if (!m.clock.running) { m.clock.running = true; m.clock.startedAt = Date.now(); } }
  function stopClock(m) { if (m.clock.running) { m.clock.acc = elapsedMs(m); m.clock.running = false; m.clock.startedAt = 0; } }

  var pendingUndo = null;
  function snapshot(m) { pendingUndo = { id: m.id, json: JSON.stringify(m) }; }
  function showToast(text, withUndo) {
    undoState = withUndo ? pendingUndo : null;
    pendingUndo = null;
    $("toast-text").textContent = text;
    $("toast-undo").hidden = !withUndo;
    $("toast").hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { $("toast").hidden = true; undoState = null; }, 7000);
  }
  function undo() {
    if (!undoState) return;
    var restored = JSON.parse(undoState.json);
    matches[restored.id] = restored;
    touch(restored);
    renderAll();
  }

  function clockAction(action) {
    var m = cur(); if (!m) return;
    if (action === "kickoff") {
      m.period = 1; m.phase = "live"; m.clock = { running: false, startedAt: 0, acc: 0 }; startClock(m);
    } else if (action === "pause") {
      stopClock(m);
    } else if (action === "resume") {
      startClock(m);
    } else if (action === "end") {
      snapshot(m);
      stopClock(m);
      m.phase = (m.period === 1 || m.period === 3) ? "break" : "done";
      touch(m); renderMatch();
      showToast(m.phase === "break" ? "Période terminée." : "Match terminé.", true);
      return;
    } else if (action === "next") {
      m.period = Math.min(4, m.period + 1); m.phase = "live";
      m.clock = { running: false, startedAt: 0, acc: 0 }; startClock(m);
    } else if (action === "minus" || action === "plus") {
      var delta = action === "plus" ? 10000 : -10000;
      var now = elapsedMs(m);
      var target = Math.max(0, now + delta);
      if (m.clock.running) { m.clock.acc = target; m.clock.startedAt = Date.now(); }
      else m.clock.acc = target;
    }
    touch(m); renderMatch();
  }

  /* ============ Vidéo du match ============ */
  var vid = null;            // élément <video>
  var videoReady = false;    // un fichier est chargé pour le match ouvert
  var videoUrl = null;
  var lastPosSave = 0;

  function isVideo(m) { return m && m.mode === "video"; }
  function derive(m, v) {
    var k1 = m.video && m.video.k1 != null ? m.video.k1 : 0;
    var k2 = m.video ? m.video.k2 : null;
    if (k2 != null && v >= k2) return { p: 2, t: Math.floor(v - k2) };
    return { p: 1, t: Math.max(0, Math.floor(v - k1)) };
  }
  function recomputeTags(m) {
    m.tags.forEach(function (t) {
      if (t.v != null) { var d = derive(m, t.v); t.p = d.p; t.t = d.t; }
    });
  }
  function videoPos(m) { return videoReady ? (vid.currentTime || 0) : ((m.video && m.video.pos) || 0); }
  function unloadVideo() {
    if (recState) cancelRec("");
    if (vid) { vid.style.aspectRatio = ""; vid.style.width = ""; vid.style.height = ""; vid.style.maxHeight = ""; }
    play = null;
    videoReady = false;
    try { vid.pause(); vid.removeAttribute("src"); vid.load(); } catch (e) {}
    if (videoUrl) { try { URL.revokeObjectURL(videoUrl); } catch (e) {} videoUrl = null; }
    $("video-msg").hidden = true;
  }
  /* ============ Vidéos gardées sur l'appareil (stockage privé du site) ============ */
  var VS_KEY = "rl2.videos";
  var vsMeta = {};   // id du match -> { name, size }
  try { vsMeta = JSON.parse(localStorage.getItem(VS_KEY) || "{}") || {}; } catch (e) { vsMeta = {}; }
  function vsSaveMeta() { try { localStorage.setItem(VS_KEY, JSON.stringify(vsMeta)); } catch (e) {} }
  var vsOk = !!(navigator.storage && navigator.storage.getDirectory && window.Worker && window.Blob);
  var vsJob = null;     // { id, p } enregistrement en cours
  var vsLoading = null; // id du match dont on relit la vidéo
  function vsDir() { return navigator.storage.getDirectory().then(function (r) { return r.getDirectoryHandle("rl2-videos", { create: true }); }); }
  function vsGet(id) {
    var meta = vsMeta[id]; if (!vsOk || !meta) return Promise.resolve(null);
    return vsDir().then(function (d) { return d.getFileHandle(id); }).then(function (h) { return h.getFile(); })
      .then(function (f) { return f && f.size === meta.size ? f : null; }, function () { return null; });
  }
  function vsRemove(id) {
    if (!vsMeta[id]) return Promise.resolve();
    delete vsMeta[id]; vsSaveMeta();
    if (!vsOk) return Promise.resolve();
    return vsDir().then(function (d) { return d.removeEntry(id); }).catch(function () {});
  }
  var VS_WORKER = "onmessage=async function(e){var id=e.data.id,file=e.data.file;try{var r=await navigator.storage.getDirectory();var d=await r.getDirectoryHandle('rl2-videos',{create:true});var fh=await d.getFileHandle(id,{create:true});var h=await fh.createSyncAccessHandle();h.truncate(0);var CH=8388608,off=0,last=0;while(off<file.size){var b=new Uint8Array(await file.slice(off,off+CH).arrayBuffer());var n=h.write(b,{at:off});if(n!==b.byteLength)throw new Error('write');off+=b.byteLength;if(off-last>=33554432||off>=file.size){last=off;postMessage({p:off/file.size});}}h.flush();h.close();postMessage({done:true});}catch(err){try{var r2=await navigator.storage.getDirectory();var d2=await r2.getDirectoryHandle('rl2-videos',{create:true});await d2.removeEntry(id);}catch(x){}postMessage({error:String(err&&err.name||err)});}};";
  function vsSave(m, file) {
    if (!vsOk || vsJob || !file) return;
    var id = m.id;
    var go = function () {
      var w;
      try { w = new Worker(URL.createObjectURL(new Blob([VS_WORKER], { type: "text/javascript" }))); } catch (e) { vsOk = false; return; }
      vsJob = { id: id, p: 0 }; renderVsBadge();
      w.onmessage = function (e) {
        var d = e.data || {};
        if (d.p != null) { vsJob.p = d.p; renderVsBadge(); return; }
        w.terminate(); vsJob = null;
        if (d.done) { vsMeta[id] = { name: file.name, size: file.size }; vsSaveMeta(); showToast("Vidéo gardée sur cet appareil : tu n'auras plus à la rechoisir.", false); }
        else if (/Security|NotAllowed|InvalidState|TypeError/i.test(d.error || "")) vsOk = false;
        else showToast(/Quota/i.test(d.error || "") ? "Plus assez de place pour garder cette vidéo sur l'appareil. Elle reste lisible pour cette séance." : "La vidéo n'a pas pu être gardée sur l'appareil. Elle reste lisible pour cette séance.", false);
        renderVsBadge(); if (!$("view-home").hidden) renderHome();
      };
      w.onerror = function () { try { w.terminate(); } catch (e) {} vsJob = null; vsOk = false; renderVsBadge(); };
      w.postMessage({ id: id, file: file });
    };
    try { if (navigator.storage.persist) navigator.storage.persist().catch(function () {}); } catch (e) {}
    if (navigator.storage.estimate) navigator.storage.estimate().then(function (est) {
      if (est && est.quota && est.quota - (est.usage || 0) < file.size + 50 * 1024 * 1024) showToast("Plus assez de place pour garder cette vidéo sur l'appareil. Libère la vidéo d'un ancien match dans Mes projets.", false);
      else go();
    }, go); else go();
  }
  function renderVsBadge() {
    var b = $("vs-badge"); if (!b) return;
    var m = cur();
    if (vsJob && m && vsJob.id === m.id) { b.hidden = false; b.textContent = "Enregistrement de la vidéo sur l'appareil… " + Math.round(vsJob.p * 100) + " %"; }
    else b.hidden = true;
  }
  function vsTryLoad(m) {
    if (!vsOk || !isVideo(m) || videoReady || !vsMeta[m.id]) return;
    vsLoading = m.id; renderMatch();
    vsGet(m.id).then(function (f) {
      var still = cur() && cur().id === m.id && !videoReady;
      vsLoading = null;
      if (!f) { if (vsMeta[m.id]) { delete vsMeta[m.id]; vsSaveMeta(); } if (still) renderMatch(); return; }
      if (still) loadVideoFile(f, true); 
    });
  }
  function vsTotal() { var n = 0; Object.keys(vsMeta).forEach(function (k) { n += vsMeta[k].size || 0; }); return n; }
  function loadVideoFile(file, fromStore) {
    var m = cur(); if (!m || !file) return;
    unloadVideo();
    if (!isVideo(m)) { m.mode = "video"; }
    if (!m.video) m.video = { name: "", pos: 0, k1: null, k2: null };
    if (m.video.name && m.video.name !== file.name) m.video.pos = 0;
    m.video.name = file.name;
    if (!fromStore) { var sm = vsMeta[m.id]; if (!sm || sm.size !== file.size || sm.name !== file.name) { if (sm) vsRemove(m.id); vsSave(m, file); } }
    try {
      videoUrl = URL.createObjectURL(file);
      vid.src = videoUrl;
      vid.load();
    } catch (e) { videoError(); }
    touch(m);
    renderMatch();
  }
  function videoError() {
    videoReady = false;
    $("video-msg").textContent = "Cette vidéo ne peut pas être lue ici. Essaie avec un fichier MP4 enregistré dans l'appli Fichiers.";
    $("video-msg").hidden = false;
    renderMatch();
  }
  function savePos(force) {
    var m = cur(); if (!m || !isVideo(m) || !videoReady) return;
    var now = Date.now();
    if (!force && now - lastPosSave < 10000) return;
    lastPosSave = now;
    m.video.pos = Math.floor(vid.currentTime || 0);
    saveLocal();
  }
  function seekTo(sec) {
    if (!videoReady) return;
    var d = vid.duration;
    if (isFinite(d)) sec = Math.min(sec, Math.max(0, d - 0.2));
    try { vid.currentTime = Math.max(0, sec); } catch (e) {}
    renderClock();
  }
  var rate = 1;
  var RATES = [1, 1.5, 2, 0.5];
  var play = null;   // lecture de clips : { clips, i, waiting }
  function clipOf(m, t) {
    var p = tlPos(m, t); if (p == null) return null;
    return { start: Math.max(0, p - pre(t)), end: p + post(t), tagId: t.id };
  }
  function stopPlayback() { play = null; }
  function playClips(clips) {
    var m = cur(); if (!m || !videoReady) return;
    clips = clips.filter(function (c) { return !!c; });
    if (!clips.length) return;
    play = { clips: clips, i: 0, waiting: false };
    startClip();
  }
  function startClip() {
    var m = cur(); if (!m || !play) return;
    var c = play.clips[play.i];
    var st = play;
    st.waiting = true;
    setTimeout(function () { if (play === st) st.waiting = false; }, 1500);
    currentTagId = c.tagId; renderCurrent(m); renderLog(m);
    seekTo(c.start);
    var pr = vid.play(); if (pr && pr.catch) pr.catch(function () {});
  }
  function playTick() {
    if (!play || play.waiting || !videoReady || recState) return;
    var c = play.clips[play.i];
    if (vid.currentTime >= c.end - 0.05 || vid.ended) {
      play.i++;
      if (play.i < play.clips.length) startClip();
      else { play = null; vid.pause(); }
    }
  }
