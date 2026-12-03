  "use strict";

  /* ============ Configuration : modifie ici tes événements ============ */
  var DEFAULT_EVENTS = [
    { id: "sortie_courte", grp: "Construction", fam: "#8FD3C8", label: "Sortie de balle courte", res: ["Réussie", "Perdue"] },
    { id: "sortie_longue", grp: "Construction", fam: "#8FD3C8", label: "Sortie de balle longue", res: ["Réussie", "Perdue"] },
    { id: "pressing", grp: "Pressing", fam: "#E6B8F2",      label: "Pressing",               res: ["Récupération", "Éliminé", "Faute"] },
    { id: "recuperation", grp: "Pressing", fam: "#E6B8F2",  label: "Récupération",           res: ["Tir", "Conservée", "Reperdue"] },
    { id: "perte", grp: "Transition", fam: "#F2B6A8",         label: "Perte de balle",         res: ["Regagnée", "Contre subi", "Sans danger"] },
    { id: "entree_tiers", grp: "Création", fam: "#F5D98B",  label: "Entrée dernier tiers",   res: ["Tir", "Centre", "Perdue"] },
    { id: "tir", grp: "Création", fam: "#F5D98B",           label: "Tir",                    res: ["But", "Cadré", "Non cadré"] },
    { id: "cpa", grp: "Arrêts de jeu", fam: "#B9C6F5",           label: "Coup de pied arrêté",    res: ["But", "Tir", "Dégagé"] }
  ];
  var FLAG_EVENT = { id: "a_revoir", label: "À revoir", res: [], flag: true };
  var FAMS = ["#8FD3C8", "#E6B8F2", "#F2B6A8", "#F5D98B", "#B9C6F5", "#A9D5A0"];
  var DEF_PRE = 5, DEF_POST = 5;
  var THIRDS = ["Défensif", "Médian", "Offensif"];
  var LANES = ["Aile gauche", "Demi-espace gauche", "Axe", "Demi-espace droit", "Aile droite"];
  var PERIODS = [null,
    { name: "1re mi-temps", base: 0 },
    { name: "2e mi-temps", base: 45 },
    { name: "Prolongation 1", base: 90 },
    { name: "Prolongation 2", base: 105 }
  ];
  var STORE_KEY = "carnet-de-tags.v1";
  var PREFS_KEY = "carnet-de-tags.prefs";

  /* ============ État ============ */
  var matches = {};        // id -> match (ou { id, deleted, updatedAt })
  var currentMatchId = null;
  var activeTeam = "home";
  var currentTagId = null;
  var prefs = { sep: ";", tlZoom: 1, tlFold: false };
  var TL_MAX = 40;
  var undoState = null;
  var toastTimer = null;

  function $(id) { return document.getElementById(id); }
  function uid(prefix) { return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  var panelCache = { stamp: null, list: null };
  function normEvents(arr) {
    var out = [];
    (Array.isArray(arr) ? arr : []).forEach(function (e) {
      if (!e || typeof e.id !== "string" || typeof e.label !== "string" || !e.label.trim() || e.id === FLAG_EVENT.id) return;
      out.push({
        id: e.id.slice(0, 40), label: e.label.trim().slice(0, 30),
        grp: typeof e.grp === "string" ? e.grp.trim().slice(0, 24) : "",
        fam: /^#[0-9a-fA-F]{6}$/.test(e.fam || "") ? e.fam : FAMS[out.length % FAMS.length],
        res: (Array.isArray(e.res) ? e.res : []).filter(function (r) { return typeof r === "string" && r.trim(); }).slice(0, 4).map(function (r) { return r.trim().slice(0, 20); })
      });
    });
    return out.slice(0, 16);
  }
  function panelEvents() {
    var p = matches.panel;
    if (!p || p.deleted || !Array.isArray(p.events)) return DEFAULT_EVENTS;
    if (panelCache.stamp !== p.updatedAt || !panelCache.list) { panelCache = { stamp: p.updatedAt, list: normEvents(p.events) }; }
    return panelCache.list.length ? panelCache.list : DEFAULT_EVENTS;
  }
  function events() { return panelEvents().concat([FLAG_EVENT]); }

  /* Pupitre libre : chaque bouton a une place (colonne c, ligne r) et une taille (w, h) sur une grille de 12 colonnes. */
  var COLS = 48, ROW_H = 4, PAD_GAP = 2, MAX_ROW = 600;
  var C_HOME = "#24408A", C_AWAY = "#DC3C41", C_FLAG = "#EAB308";
  var PRESETS = [["#24408A", "Bleu"], ["#DC3C41", "Rouge"], ["#1F7A4D", "Vert"], ["#EAB308", "Jaune"], ["#E8730C", "Orange"], ["#7C3AED", "Violet"], ["#334155", "Gris"], ["#F1F5F9", "Blanc"]];
  var NAMED = { blue: "#24408A", red: "#DC3C41", white: "#F1F5F9", grey: "#334155", yellow: "#EAB308", green: "#1F7A4D" };
  function isHex(c) { return typeof c === "string" && /^#[0-9a-fA-F]{6}$/.test(c); }
  function teamColor(team) { return team === "away" ? C_AWAY : C_HOME; }
  function rgb(hex) { return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)]; }
  function textOn(hex) { var c = rgb(hex); return (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255 > 0.6 ? "#0A1020" : "#FFFFFF"; }
  function tint(hex, a) { var c = rgb(hex); return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }
  var layoutCache = { stamp: null, list: null };
  var PATTERNS = [["none", "Uni"], ["vlines", "Lignes verticales"], ["hlines", "Lignes horizontales"], ["stripes", "Diagonales"], ["grid", "Quadrillage"], ["target", "Cercles"]];
  var PAT_OLD = { waves: "hlines", arcs: "stripes", dots: "grid" };
  function isPat(p) { for (var i = 0; i < PATTERNS.length; i++) if (PATTERNS[i][0] === p) return true; return false; }
  /* Motif dessiné par-dessus la couleur : clair sur fond foncé, sombre sur fond clair. */
  function patternCss(pat, base) {
    var light = textOn(base) === "#FFFFFF";
    var ink = light ? "rgba(255,255,255,.26)" : "rgba(0,0,0,.2)";
    if (pat === "vlines") return { image: "repeating-linear-gradient(90deg, " + ink + " 0, " + ink + " 1px, transparent 1px, transparent 7px)", size: "auto", repeat: "no-repeat", position: "0 0" };
    if (pat === "hlines") return { image: "repeating-linear-gradient(0deg, " + ink + " 0, " + ink + " 1px, transparent 1px, transparent 6px)", size: "auto", repeat: "no-repeat", position: "0 0" };
    if (pat === "target") {
      var ring = light ? "rgba(255,255,255,.8)" : "rgba(12,30,70,.88)";
      return { image: "repeating-radial-gradient(circle at 50% 50%, transparent 0, transparent 4px, " + ring + " 4px, " + ring + " 7px, transparent 7px, transparent 10px)", size: "auto", repeat: "no-repeat", position: "0 0" };
    }
    if (pat === "waves") {
      var svg = "<svg xmlns='http://www.w3.org/2000/svg' width='36' height='14' viewBox='0 0 36 14'><path d='M0 7 Q9 -1 18 7 T36 7' fill='none' stroke='" + (light ? "white" : "black") + "' stroke-opacity='" + (light ? ".3" : ".22") + "' stroke-width='1.6'/></svg>";
      return { image: "url(\"data:image/svg+xml," + encodeURIComponent(svg) + "\")", size: "36px 14px", repeat: "repeat", position: "0 0" };
    }
    if (pat === "arcs") return { image: "repeating-radial-gradient(circle at 0% 100%, transparent 0, transparent 11px, " + ink + " 11px, " + ink + " 13px)", size: "auto", repeat: "no-repeat", position: "0 0" };
    if (pat === "stripes") return { image: "repeating-linear-gradient(135deg, transparent 0, transparent 7px, " + ink + " 7px, " + ink + " 8px)", size: "auto", repeat: "no-repeat", position: "0 0" };
    if (pat === "dots") return { image: "radial-gradient(circle, " + ink + " 1.6px, transparent 2px)", size: "10px 10px", repeat: "repeat", position: "0 0" };
    if (pat === "grid") return { image: "linear-gradient(" + ink + " 1px, transparent 1px), linear-gradient(90deg, " + ink + " 1px, transparent 1px)", size: "12px 12px", repeat: "repeat", position: "-1px -1px" };
    return { image: "none", size: "auto", repeat: "repeat", position: "0 0" };
  }
  function borderCss(bd, bw) { var w = bw || (bd ? 2 : 0); return w ? w + "px solid " + (bd || "rgba(255,255,255,.28)") : ""; }
  function paint(node, color, pat, bd, bw) {
    var p = patternCss(pat || "none", color);
    if (bd !== undefined) { node.style.border = borderCss(bd, bw); }
    node.dataset.pat = pat || "none"; node.style.setProperty("--pb-bg", color);
    node.style.backgroundColor = color;
    node.style.backgroundImage = p.image;
    node.style.backgroundSize = p.size;
    node.style.backgroundRepeat = p.repeat;
    node.style.backgroundPosition = p.position;
    node.style.color = textOn(color);
  }
  function headItems() {
    return [
      { id: "head_off", type: "label", label: "Offensive", color: "#3B6FE0", pat: "none", c: 0, r: 0, w: 6, h: 1 },
      { id: "head_def", type: "label", label: "Défensive", color: C_AWAY, pat: "none", c: 6, r: 0, w: 6, h: 1 }
    ];
  }
  /* Grille fine : les anciens pupitres (12 colonnes, lignes de 32 px) sont convertis en 24 colonnes et demi-lignes. */
  function scaleItems(list) { list.forEach(function (it) { it.c *= 2; it.w *= 2; it.r *= 2; it.h *= 2; }); return list; }
  function toV4(list) { list.forEach(function (it) { it.c *= 2; it.w *= 2; it.r *= 3; it.h *= 3; }); return list; }
  function defaultLayout(evs) {
    var out = headItems(), r = 1, last = null;
    evs.forEach(function (e) {
      var g = e.grp || "";
      if (g !== last) { last = g; if (g) { out.push({ id: "l_" + r, type: "label", label: g, c: 0, r: r, w: 12, h: 1 }); r++; } }
      out.push({ id: e.id + "__h", type: "button", key: e.id, label: e.label, team: "home", color: C_HOME, res: e.res.slice(), c: 0, r: r, w: 6, h: 1 });
      out.push({ id: e.id + "__a", type: "button", key: e.id, label: e.label, team: "away", color: C_AWAY, res: e.res.slice(), c: 6, r: r, w: 6, h: 1 });
      r++;
    });
    out.push({ id: "a_revoir__f", type: "button", key: FLAG_EVENT.id, label: FLAG_EVENT.label, team: "home", color: C_FLAG, flag: true, res: [], c: 0, r: r, w: 12, h: 1 });
    return toV4(scaleItems(out));
  }
  function clampInt(v, lo, hi, d) { v = Math.round(Number(v)); if (!isFinite(v)) v = d; return Math.min(hi, Math.max(lo, v)); }
  function normLayout(arr) {
    var out = [], ids = {};
    (Array.isArray(arr) ? arr : []).slice(0, 80).forEach(function (b) {
      if (!b || typeof b !== "object" || typeof b.label !== "string") return;
      var id = typeof b.id === "string" && b.id && !ids[b.id] ? b.id.slice(0, 48) : uid("b");
      ids[id] = true;
      var w = clampInt(b.w, 1, COLS, 6), c = clampInt(b.c, 0, COLS - 1, 0);
      if (c + w > COLS) c = COLS - w;
      var it = { id: id, type: b.type === "label" ? "label" : "button", label: b.label.slice(0, 30), c: c, r: clampInt(b.r, 0, MAX_ROW, 0), w: w, h: clampInt(b.h, 1, 200, 1) };
      it.bw = clampInt(b.bw, 0, 8, 0);
      it.dur = "";
      it.pre = typeof b.pre === "number" ? clampInt(b.pre, 0, 60, DEF_PRE) : null;
      it.post = typeof b.post === "number" ? clampInt(b.post, 0, 60, DEF_POST) : null;
      it.pat = isPat(b.pat) ? b.pat : (PAT_OLD[b.pat] || "none");
      it.bd = isHex(b.bd) ? b.bd.toUpperCase() : "";
      if (it.type === "label") it.color = isHex(b.color) ? b.color.toUpperCase() : "";
      if (it.type === "button") {
        it.key = typeof b.key === "string" && b.key ? b.key.slice(0, 48) : id;
        it.team = b.team === "away" ? "away" : "home";
        it.flag = it.key === FLAG_EVENT.id;
        it.color = isHex(b.color) ? b.color.toUpperCase() : (NAMED[b.color] || (it.flag ? C_FLAG : teamColor(it.team)));
        it.res = (Array.isArray(b.res) ? b.res : []).filter(function (x) { return typeof x === "string" && x.trim(); }).slice(0, 4).map(function (x) { return x.trim().slice(0, 20); });
      }
      out.push(it);
    });
    return out;
  }
  function layout() {
    var p = matches.panel;
    var stamp = p && !p.deleted ? "p" + p.updatedAt : "default";
    if (layoutCache.stamp === stamp && layoutCache.list) return layoutCache.list;
    var list = p && !p.deleted && Array.isArray(p.buttons) ? normLayout(p.buttons) : [];
    if (list.length && p.v !== 4) {
      if (p.v !== 3) {
      if (!(p.h >= 1)) {
        /* Ancien pupitre enregistré : on ajoute les deux en-têtes en haut et on décale le reste d'une ligne. */
        list.forEach(function (it) { it.r = it.r + 1; });
        list = headItems().concat(list);
      }
      scaleItems(list);
      }
      toV4(list);
    }
    if (!list.length) list = defaultLayout(panelEvents());
    layoutCache = { stamp: stamp, list: list };
    return list;
  }
  function commitLayout() {
    var list = layout();
    matches.panel = { id: "panel", kind: "panel", v: 4, h: 1, buttons: JSON.parse(JSON.stringify(list)), updatedAt: Date.now() };
    layoutCache = { stamp: "p" + matches.panel.updatedAt, list: list };
    saveLocal(); markDirty("panel");
  }
  function itemById(id) { var l = layout(); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
  function evFind(id) {
    var l = layout();
    for (var i = 0; i < l.length; i++) if (l[i].type === "button" && l[i].key === id) return { id: id, label: l[i].label, res: l[i].res, flag: !!l[i].flag };
    if (id === FLAG_EVENT.id) return FLAG_EVENT;
    for (var j = 0; j < DEFAULT_EVENTS.length; j++) if (DEFAULT_EVENTS[j].id === id) return DEFAULT_EVENTS[j];
    return null;
  }
  function evDef(id) { return evFind(id) || { id: id, label: id, res: [] }; }
  function tagLabel(t) { if (t.btn) { var bs = padButtons(); for (var bi = 0; bi < bs.length; bi++) if (bs[bi].id === t.btn) return bs[bi].label; } if (t.lbl) return t.lbl; var e = evFind(t.ev); return e ? e.label : t.ev; }
  function isFlag(t) { return t.ev === FLAG_EVENT.id; }
  function resFor(tag) {
    var lbl = tagLabel(tag), l = layout(), any = null;
    for (var i = 0; i < l.length; i++) {
      if (l[i].type !== "button" || l[i].label !== lbl) continue;
      if (l[i].team === tag.team) return l[i].res;
      if (!any) any = l[i];
    }
    return any ? any.res : evDef(tag.ev).res;
  }
  function allRows(m) {
    var rows = [], seen = {};
    layout().filter(function (b) { return b.type === "button"; }).sort(function (a, b) { return (a.r - b.r) || (a.c - b.c); }).forEach(function (b) {
      var r = seen["k:" + b.label];
      if (!r) { r = seen["k:" + b.label] = { id: b.label, label: b.label, flag: !!b.flag, res: [] }; rows.push(r); }
      b.res.forEach(function (x) { if (r.res.indexOf(x) < 0) r.res.push(x); });
    });
    m.tags.forEach(function (t) {
      var l = tagLabel(t);
      if (!seen["k:" + l]) { seen["k:" + l] = { id: l, label: l, flag: isFlag(t), res: [] }; rows.push(seen["k:" + l]); }
    });
    return rows;
  }
  function padButtons() {
    return layout().filter(function (b) { return b.type === "button"; }).sort(function (a, b) { return (a.r - b.r) || (a.c - b.c); });
  }
  function tagButton(t) {
    var bs = padButtons(), i;
    if (t.btn) for (i = 0; i < bs.length; i++) if (bs[i].id === t.btn) return bs[i];
    var lbl = tagLabel(t);
    for (i = 0; i < bs.length; i++) if (bs[i].label === lbl && (bs[i].flag || bs[i].team === t.team)) return bs[i];
    return null;
  }
  function tagColor(t) { var b = tagButton(t); return b ? b.color : (isHex(t.col) ? t.col : (isFlag(t) ? C_FLAG : teamColor(t.team))); }
  function tlRows(m) {
    var rows = [], byBtn = {}, orphan = {};
    padButtons().forEach(function (b) { var r = { key: "b:" + b.id, label: b.label, color: b.color, team: b.flag ? "" : b.team, tags: [] }; byBtn[b.id] = r; rows.push(r); });
    m.tags.forEach(function (t) {
      var b = tagButton(t);
      if (b) { byBtn[b.id].tags.push(t); return; }
      var k = "k:" + tagLabel(t) + "|" + (isFlag(t) ? "" : t.team);
      if (!orphan[k]) { orphan[k] = { key: k, label: tagLabel(t), color: tagColor(t), team: isFlag(t) ? "" : t.team, tags: [] }; rows.push(orphan[k]); }
      orphan[k].tags.push(t);
    });
    return rows;
  }
  function pre(t) { return typeof t.d0 === "number" ? t.d0 : DEF_PRE; }
  function post(t) { return typeof t.d1 === "number" ? t.d1 : DEF_POST; }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function fmt(sec) { sec = Math.max(0, Math.floor(sec)); return pad(Math.floor(sec / 60)) + ":" + pad(sec % 60); }
  function matchTime(p, t) { return (PERIODS[p] ? PERIODS[p].base : 0) * 60 + t; }
  function fmtLong(sec) { sec = Math.max(0, Math.floor(sec)); return Math.floor(sec / 3600) + ":" + pad(Math.floor(sec / 60) % 60) + ":" + pad(sec % 60); }
  function teamName(m, team) { return team === "home" ? m.home : m.away; }
  var panelMode = false;
  var panelDummy = { id: "__panel", home: "Domicile", away: "Extérieur", date: "", comp: "", tags: [], lists: [], period: 1, phase: "pre", clock: { running: false, startedAt: 0, acc: 0 } };
  function cur() { if (panelMode) return panelDummy; var m = matches[currentMatchId]; return m && !m.deleted ? m : null; }
