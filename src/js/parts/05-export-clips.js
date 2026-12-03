  /* ---- Export de clips en vidéo (enregistrement en temps réel) ---- */
  var recState = null;
  function pickMime() {
    var c = ["video/mp4;codecs=avc1.42E01E", "video/mp4", "video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];
    for (var i = 0; i < c.length; i++) { try { if (MediaRecorder.isTypeSupported(c[i])) return c[i]; } catch (e) {} }
    return "";
  }
  function recUnavailable() {
    showToast("L'export vidéo n'est pas disponible sur cet appareil. Utilise l'export CSV pour découper les clips dans Metrica.", false);
  }
  function exportClips(clips, baseName) {
    var m = cur(); if (!m || !videoReady || recState) return;
    clips = clips.filter(function (c) { return !!c; });
    if (!clips.length) return;
    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream || !downloads) { recUnavailable(); return; }
    stopPlayback(); vid.pause();
    var w = vid.videoWidth || 1280, h = vid.videoHeight || 720;
    var sc = Math.min(1, 1280 / w);
    w = Math.max(2, Math.round(w * sc / 2) * 2); h = Math.max(2, Math.round(h * sc / 2) * 2);
    var canvas = document.createElement("canvas"); canvas.width = w; canvas.height = h;
    var ctx = canvas.getContext("2d");
    var mime = pickMime(), rec;
    try {
      var stream = canvas.captureStream(30);
      rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 5000000 } : undefined);
    } catch (e) { recUnavailable(); return; }
    var chunks = [];
    var st = recState = { clips: clips, i: 0, rec: rec, ctx: ctx, w: w, h: h, cancelled: false, raf: 0, lastT: -1, lastMove: Date.now(),
      prevRate: vid.playbackRate, prevMuted: vid.muted, prevTime: vid.currentTime };
    rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
    rec.onstop = function () {
      vid.pause();
      vid.playbackRate = st.prevRate; vid.muted = st.prevMuted;
      try { vid.currentTime = st.prevTime; } catch (e) {}
      recState = null;
      if (st.cancelled) { $("rec-overlay").hidden = true; return; }
      if (!chunks.length) { $("rec-msg").textContent = "L'enregistrement n'a rien produit. Réessaie avec un clip plus long."; $("rec-cancel").textContent = "Fermer"; return; }
      var type = rec.mimeType || mime || "video/webm";
      var ext = /mp4/.test(type) ? "mp4" : "webm";
      var blob = new Blob(chunks, { type: type });
      $("rec-msg").textContent = "Vidéo prête. Confirme l'enregistrement du fichier.";
      $("rec-cancel").textContent = "Fermer";
      downloads.save({ filename: baseName + "." + ext, data: blob }).then(function () {
        $("rec-overlay").hidden = true;
        showToast("Vidéo enregistrée : " + baseName + "." + ext, false);
      }, function (err) {
        var code = err && err.code;
        $("rec-msg").textContent = code === "declined" ? "Enregistrement annulé." : (code === "too_large" ? "Le fichier est trop lourd. Exporte moins de clips à la fois." : "Le fichier n'a pas pu être enregistré ici.");
      });
    };
    vid.playbackRate = 1; vid.muted = true;
    $("rec-cancel").textContent = "Annuler";
    $("rec-overlay").hidden = false;
    try { rec.start(1000); rec.pause(); } catch (e) { recState = null; $("rec-overlay").hidden = true; recUnavailable(); return; }
    recNext(st);
  }
  function recNext(st) {
    if (recState !== st || st.cancelled) return;
    if (st.i >= st.clips.length) { try { st.rec.stop(); } catch (e) {} return; }
    var c = st.clips[st.i];
    $("rec-msg").textContent = "Enregistrement du clip " + (st.i + 1) + " sur " + st.clips.length + ", en temps réel. Garde cette page ouverte et l'écran allumé.";
    var end = isFinite(vid.duration) ? Math.min(c.end, vid.duration - 0.05) : c.end;
    var started = false;
    var go = function () {
      if (started || recState !== st || st.cancelled) return;
      started = true;
      vid.removeEventListener("seeked", go);
      try { st.ctx.drawImage(vid, 0, 0, st.w, st.h); } catch (e) {}
      try { st.rec.resume(); } catch (e) {}
      var pr = vid.play(); if (pr && pr.catch) pr.catch(function () {});
      st.lastT = -1; st.lastMove = Date.now();
      var frame = function () {
        if (recState !== st || st.cancelled) return;
        try { st.ctx.drawImage(vid, 0, 0, st.w, st.h); } catch (e) {}
        var t = vid.currentTime;
        if (t !== st.lastT) { st.lastT = t; st.lastMove = Date.now(); }
        if (t >= end || vid.ended) {
          vid.pause(); try { st.rec.pause(); } catch (e) {}
          st.i++; recNext(st); return;
        }
        if (Date.now() - st.lastMove > 8000) { cancelRec("La lecture s'est arrêtée pendant l'enregistrement. Réessaie en gardant la page au premier plan."); return; }
        st.raf = requestAnimationFrame(frame);
      };
      st.raf = requestAnimationFrame(frame);
    };
    vid.addEventListener("seeked", go);
    try { vid.currentTime = c.start; } catch (e) {}
    setTimeout(go, 2500);
  }
  function cancelRec(msg) {
    var st = recState;
    if (!st) { $("rec-overlay").hidden = true; return; }
    st.cancelled = true;
    cancelAnimationFrame(st.raf);
    try { st.rec.stop(); } catch (e) { recState = null; }
    $("rec-overlay").hidden = true;
    if (msg) showToast(msg, false);
  }

  function videoAction(action) {
    var m = cur(); if (!m) return;
    stopPlayback();
    if (action === "pick") { $("video-file").value = ""; $("video-file").click(); return; }
    if (!videoReady) return;
    if (action === "vplay") {
      if (vid.paused) { var pr = vid.play(); if (pr && pr.catch) pr.catch(function () {}); } else vid.pause();
    } else if (action === "vback") { seekTo(vid.currentTime - 5);
    } else if (action === "vfwd") { seekTo(vid.currentTime + 5);
    } else if (action === "vback20") { seekTo(vid.currentTime - 20);
    } else if (action === "vfwd20") { seekTo(vid.currentTime + 20);
    } else if (action === "vfwd300") { seekTo(vid.currentTime + 300);
    } else if (action === "vr1" || action === "vr15" || action === "vr2") {
      rate = action === "vr15" ? 1.5 : (action === "vr2" ? 2 : 1);
      vid.playbackRate = rate; renderClockBar(m);
    } else if (action === "vstart") { seekTo(0);
    } else if (action === "vmute") { vid.muted = !vid.muted; renderClockBar(m);
    } else if (action === "rate") {
      rate = RATES[(RATES.indexOf(rate) + 1) % RATES.length];
      vid.playbackRate = rate; renderClockBar(m);
    } else if (action === "k1" || action === "k2") {
      var v = Math.floor(vid.currentTime || 0);
      if (action === "k2" && v <= (m.video.k1 || 0)) {
        showToast("La 2e mi-temps doit commencer après le coup d'envoi.", false);
        return;
      }
      snapshot(m);
      if (action === "k1") { m.video.k1 = v; if (m.video.k2 != null && m.video.k2 <= v) m.video.k2 = null; }
      else m.video.k2 = v;
      recomputeTags(m);
      touch(m); renderMatch();
      showToast((action === "k1" ? "Coup d'envoi" : "2e mi-temps") + " placé à " + fmtLong(v) + " de la vidéo.", true);
    }
  }
