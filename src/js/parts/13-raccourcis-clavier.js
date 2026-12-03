
  /* ============ Raccourcis clavier (taguer au clavier sur PC / Mac) ============
     1…9, 0  : 1er … 10e bouton domicile (Maj + chiffre : extérieur)   E : changer l'équipe du dernier tag
     Espace  : lecture / pause                          ← →     : −5 s / +5 s (Maj : 20 s)
     Retour arrière ou Suppr : supprimer le dernier tag   R : réussi   X : raté */
  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target, tn = t && t.tagName;
    if (tn === "INPUT" || tn === "TEXTAREA" || tn === "SELECT" || (t && t.isContentEditable)) return;
    if (panelMode || padEdit || !$("view-match") || $("view-match").hidden) return;
    var m = cur(); if (!m) return;
    var k = e.key, done = true;
    var dg = /^(?:Digit|Numpad)([0-9])$/.exec(e.code || "");
    if (dg) {
      var team = e.shiftKey ? "away" : "home";
      var btns = document.querySelectorAll('#event-grid button.pb[data-team="' + team + '"]:not(.flag)');
      var b = btns[dg[1] === "0" ? 9 : Number(dg[1]) - 1];
      if (b) b.click();
    } else if (k === "e" || k === "E") { $("btn-swap").click();
    } else if (k === " ") { videoAction("vplay");
    } else if (k === "ArrowLeft") { videoAction(e.shiftKey ? "vback20" : "vback");
    } else if (k === "ArrowRight") { videoAction(e.shiftKey ? "vfwd20" : "vfwd");
    } else if (k === "Backspace" || k === "Delete") { var d = document.querySelector("button.at-del"); if (d && !d.disabled) d.click();
    } else if (k === "r" || k === "R") { var r = document.querySelector('#results button[data-res="Réussi"]'); if (r && !r.disabled) r.click();
    } else if (k === "x" || k === "X") { var f = document.querySelector('#results button[data-res="Raté"]'); if (f && !f.disabled) f.click();
    } else done = false;
    if (done) e.preventDefault();
  });
