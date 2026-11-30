// Desenho em SVG: braço (horizontal/vertical, canhoto), teclado e diagrama de acorde.
// Cada função devolve { svg, geo }; geo serve para descobrir onde a pessoa tocou.
"use strict";
window.Render = (() => {
  const f1 = (x) => Math.round(x * 10) / 10;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const BLACK = [false, true, false, true, false, false, true, false, true, false, true, false];

  // bolinha com o nome da nota
  function ball(x, y, r, m) {
    const t = m.text == null ? "" : String(m.text);
    const len = [...t].length;
    const fs = r * (len <= 1 ? 1.02 : len === 2 ? 0.88 : len === 3 ? 0.7 : 0.56);
    const cls = "ball" + (m.ghost ? " ghost" : "") + (m.root ? " root" : "") + (m.cls ? " " + m.cls : "");
    return `<g transform="translate(${f1(x)} ${f1(y)})"><g class="${cls}" data-k="${m.key}"${m.pc != null ? ` data-pc="${m.pc}"` : ""}>` +
      `<circle r="${f1(r)}" style="fill:${m.fill}"/>` +
      (t ? `<text dy=".36em" font-size="${f1(fs)}">${esc(t)}</text>` : "") + `</g></g>`;
  }

  // ---------- braço ----------
  function fretboard(o) {
    const { W, H, tuning, frets: F, vertical, lefty } = o;
    const n = tuning.length;
    // from: primeira casa mostrada (0 = desde a pestana, com as cordas soltas); a borda esquerda é o traste sw
    const from = o.from > 1 ? o.from : 0, sw0 = from ? from - 1 : 0;
    const L = vertical ? H : W, A = vertical ? W : H;
    const numZ = 20, edge = 8;
    const a0 = vertical ? numZ : edge, a1 = A - (vertical ? edge : numZ);
    const gap = Math.min((a1 - a0) / n, 64);
    const c0 = a0 + (a1 - a0 - gap * n) / 2, c1 = c0 + gap * n;
    let r = Math.min(gap * 0.42, 21);
    const nutU = r * 2 + 16, endU = L - 6;
    const w = [];
    let tot = 0;
    for (let f = sw0 + 1; f <= F; f++) { const x = 0.45 + 0.55 * Math.pow(2, -(f - 1) / 12); w[f] = x; tot += x; }
    const fu = [];
    fu[sw0] = nutU;
    for (let f = sw0 + 1; f <= F; f++) fu[f] = fu[f - 1] + (w[f] / tot) * (endU - nutU);
    r = Math.max(7, Math.min(r, (fu[F] - fu[F - 1]) * 0.45));
    const first = Math.max(1, from); // primeira casa com número/marcação
    const cellU = (f) => (f === 0 ? nutU / 2 + 1 : (fu[f - 1] + fu[f]) / 2);
    const strV = (s) => c0 + gap * ((vertical ? s : n - 1 - s) + 0.5);
    const P = (u, v) => { let x = vertical ? v : u; const y = vertical ? u : v; if (lefty) x = W - x; return [x, y]; };
    const rect = (u1, v1, u2, v2, cls, rx = 0) => {
      const [x1, y1] = P(u1, v1), [x2, y2] = P(u2, v2);
      return `<rect class="${cls}" x="${f1(Math.min(x1, x2))}" y="${f1(Math.min(y1, y2))}" width="${f1(Math.abs(x2 - x1))}" height="${f1(Math.abs(y2 - y1))}" rx="${rx}"/>`;
    };
    const line = (u1, v1, u2, v2, cls, sw) => {
      const [x1, y1] = P(u1, v1), [x2, y2] = P(u2, v2);
      return `<line class="${cls}" x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}"${sw ? ` stroke-width="${f1(sw)}"` : ""}/>`;
    };
    const out = [rect(nutU, c0, endU, c1, "neck", 3)];
    const single = [3, 5, 7, 9, 15, 17, 19, 21], dbl = [12, 24], ir = Math.max(3, Math.min(gap * 0.15, 6));
    const k1 = Math.round(n * 0.25) || 1;
    for (let f = first; f <= F; f++) {
      const pts = single.includes(f) ? [(c0 + c1) / 2] : dbl.includes(f) ? [c0 + gap * k1, c0 + gap * (n - k1)] : [];
      for (const v of pts) { const [x, y] = P(cellU(f), v); out.push(`<circle class="inlay" cx="${f1(x)}" cy="${f1(y)}" r="${f1(ir)}"/>`); }
    }
    for (let f = first; f <= F; f++) out.push(line(fu[f], c0, fu[f], c1, "fret"));
    if (from) out.push(line(fu[sw0], c0, fu[sw0], c1, "fret")); // começa no meio do braço: só o traste, sem pestana
    else out.push(rect(nutU - 5, c0 - 1, nutU + 1, c1 + 1, "nut", 1));
    const lo = Math.min(...tuning), hi = Math.max(...tuning);
    for (let s = 0; s < n; s++) {
      const sw = (0.8 + 2.3 * (hi - tuning[s]) / (hi - lo || 1)) * (o.bass ? 1.4 : 1);
      out.push(line(2, strV(s), endU, strV(s), "string", sw));
    }
    const numV = vertical ? c0 - numZ / 2 - 1 : c1 + numZ / 2 + 1;
    for (let f = first; f <= F; f++) {
      const [x, y] = P(cellU(f), numV);
      out.push(`<text class="fnum${single.includes(f) || dbl.includes(f) ? " in" : ""}" x="${f1(x)}" y="${f1(y)}" dy=".35em">${f}</text>`);
    }
    // harmônicas naturais: losango sobre o traste, em cada corda
    const hs = Math.max(3.5, Math.min(gap * 0.17, 6.5));
    if (o.harm) for (const f of o.harm) if (f <= F && f >= sw0 + (from ? 0 : 1)) for (let s = 0; s < n; s++) {
      const [x, y] = P(fu[f], strV(s));
      out.push(`<g transform="translate(${f1(x)} ${f1(y)})"><g class="harm" data-k="h${s}:${f}"><path d="M0 ${-hs}L${hs} 0L0 ${hs}L${-hs} 0Z"/></g></g>`);
    }
    const marks = o.marks || [];
    const taken = new Set(marks.map(([k]) => k));
    if (o.openNames) for (let s = 0; s < n; s++) {
      if (!from && taken.has(s + ":0")) continue;
      const [x, y] = P(cellU(0), strV(s));
      out.push(`<text class="oname" x="${f1(x)}" y="${f1(y)}" dy=".35em">${esc(o.openNames[s])}</text>`);
    }
    for (const [k, m] of marks) {
      const [s, f] = k.split(":").map(Number);
      if (f > F || (from && f < from)) continue; // fora da janela
      const [x, y] = P(cellU(f), strV(s));
      out.push(ball(x, y, r, m));
    }
    const geo = { kind: "fret", W, H, n, F, from, sw0, fu, nutU, endU, c0, gap, vertical, lefty, r, tuning,
      harm: o.harm && o.harm.filter((f) => f <= F && f >= sw0 + (from ? 0 : 1) && fu[f - 1] !== undefined),
      pos: (s, f) => P(cellU(f), strV(s)), wire: (s, f) => P(fu[f], strV(s)) };
    return { svg: `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${out.join("")}<g class="fx"></g></svg>`, geo };
  }

  function hitFret(g, x, y) {
    if (g.lefty) x = g.W - x;
    const u = g.vertical ? y : x, v = g.vertical ? x : y;
    if (v < g.c0 - g.gap * 0.4 || v > g.c0 + g.gap * (g.n + 0.4) || u > g.endU + 4) return null;
    const idx = Math.max(0, Math.min(g.n - 1, Math.floor((v - g.c0) / g.gap)));
    const s = g.vertical ? idx : g.n - 1 - idx;
    // bem em cima de um traste com harmônica → toca a harmônica
    if (g.harm) for (const hf of g.harm) {
      const tol = Math.min(9, 0.24 * Math.min(g.fu[hf] - g.fu[hf - 1], (g.fu[hf + 1] || g.endU + 20) - g.fu[hf]));
      if (Math.abs(u - g.fu[hf]) <= tol) return { s, f: hf, harm: true, midi: g.tuning[s], key: `h${s}:${hf}`, voice: "s" + s };
    }
    let f = 0;
    if (u < g.nutU && g.from) return null; // à esquerda da janela: só os nomes das cordas
    if (u >= g.nutU) { f = g.fu.findIndex((p, i) => i > g.sw0 && p !== undefined && u < p); if (f < 0) f = g.F; }
    return { s, f, midi: g.tuning[s] + f, key: s + ":" + f, voice: "s" + s };
  }

  // ---------- teclado ----------
  function piano(o) {
    const { W, H, start, end } = o;
    const whites = [];
    for (let m = start; m <= end; m++) if (!BLACK[m % 12]) whites.push(m);
    const nW = whites.length;
    const ww = Math.max(o.minW || 30, Math.min(W / nW, 66)), totalW = ww * nW;
    const svgW = Math.max(W, Math.ceil(totalW)), x0 = (svgW - totalW) / 2;
    const kh = Math.max(90, Math.min(H - 16, ww * 5.2)), top = Math.max(8, (H - kh) / 2);
    const bw = ww * 0.6, bh = kh * 0.62, r = Math.min(bw * 0.47, 20);
    const keys = new Map();
    whites.forEach((m, i) => keys.set(m, { m, black: false, x: x0 + i * ww, w: ww, h: kh, cx: x0 + i * ww + ww / 2, cy: top + kh - r - 18 }));
    for (let m = start; m <= end; m++) if (BLACK[m % 12] && keys.has(m - 1)) {
      const cx = keys.get(m - 1).x + ww;
      keys.set(m, { m, black: true, x: cx - bw / 2, w: bw, h: bh, cx, cy: top + bh - r - 6 });
    }
    const out = [];
    for (const k of keys.values()) if (!k.black) {
      out.push(`<rect class="wk" data-m="${k.m}" x="${f1(k.x)}" y="${f1(top)}" width="${f1(ww)}" height="${f1(kh)}" rx="4"/>`);
      if (k.m % 12 === 0 && o.cLabel) out.push(`<text class="clabel" x="${f1(k.cx)}" y="${f1(top + kh - 7)}">${esc(o.cLabel(k.m))}</text>`);
    }
    for (const k of keys.values()) if (k.black) out.push(`<rect class="bk" data-m="${k.m}" x="${f1(k.x)}" y="${f1(top - 1)}" width="${f1(bw)}" height="${f1(bh)}" rx="3"/>`);
    for (const [m, mark] of o.marks || []) { const k = keys.get(m); if (k) out.push(ball(k.cx, k.cy, r, mark)); }
    const geo = { kind: "piano", keys, top, kh, bh, r, svgW, pos: (m) => keys.get(m) };
    return { svg: `<svg width="${svgW}" height="${H}" viewBox="0 0 ${svgW} ${H}">${out.join("")}<g class="fx"></g></svg>`, geo };
  }

  function hitPiano(g, x, y) {
    if (y < g.top - 2 || y > g.top + g.kh + 2) return null;
    let hit = null;
    for (const k of g.keys.values()) if (k.black && x >= k.x && x <= k.x + k.w && y <= g.top + g.bh) hit = k;
    if (!hit) for (const k of g.keys.values()) if (!k.black && x >= k.x && x < k.x + k.w) hit = k;
    return hit && { midi: hit.m, key: "k" + hit.m, voice: "k" + hit.m };
  }

  // ---------- diagrama de acorde ----------
  // o.v = { frets, fingers, barre }; o.dot(s) → { fill, text, root }; o.below(s) → [nome, grau]
  function diagram(o) {
    const { W, H, tuning, v, lefty, mini } = o;
    const n = tuning.length;
    const fretted = v.frets.filter((f) => f > 0);
    const maxF = fretted.length ? Math.max(...fretted) : 0, minF = fretted.length ? Math.min(...fretted) : 1;
    const base = maxF <= 4 ? 1 : minF;
    const rows = Math.max(4, maxF - base + 1);
    const topZ = mini ? 14 : 34, botZ = mini ? 4 : 50, leftZ = mini ? 14 : 64, rightZ = mini ? 6 : 26;
    const gw = W - leftZ - rightZ, gh = H - topZ - botZ;
    const sx = Math.min(gw / (n - 1 + 0.9), gh / rows / 1.25, mini ? 22 : 64), fy = sx * 1.25; // +0.9: espaço p/ a bolinha das pontas
    const gridW = sx * (n - 1), gridH = fy * rows;
    const x0 = leftZ + (gw - gridW) / 2, y0 = topZ + (gh - gridH) / 2;
    const X = (s) => x0 + sx * (lefty ? n - 1 - s : s);
    const out = [];
    for (let k = 0; k <= rows; k++) out.push(`<line class="dfret" x1="${f1(x0)}" y1="${f1(y0 + fy * k)}" x2="${f1(x0 + gridW)}" y2="${f1(y0 + fy * k)}"/>`);
    for (let s = 0; s < n; s++) out.push(`<line class="dstring" x1="${f1(X(s))}" y1="${f1(y0)}" x2="${f1(X(s))}" y2="${f1(y0 + gridH)}"/>`);
    const r = Math.min(sx * 0.42, fy * 0.36); // raio das bolinhas (o número da casa fica à esquerda delas)
    if (base === 1) out.push(`<rect class="dnut" x="${f1(x0 - 1)}" y="${f1(y0 - (mini ? 3 : 6))}" width="${f1(gridW + 2)}" height="${mini ? 3 : 6}" rx="1"/>`);
    else out.push(`<text class="dbase" x="${f1(x0 - (mini ? 4 : r + 6))}" y="${f1(y0 + fy / 2)}" dy=".35em" font-size="${mini ? 9 : 15}">${base}${mini ? "" : "ª"}</text>`);
    const mk = mini ? 4 : Math.min(9, sx * 0.22);
    for (let s = 0; s < n; s++) {
      const x = X(s), y = y0 - (mini ? 8 : 18), f = v.frets[s];
      if (f < 0) out.push(`<g class="dx"><line x1="${f1(x - mk)}" y1="${f1(y - mk)}" x2="${f1(x + mk)}" y2="${f1(y + mk)}"/><line x1="${f1(x + mk)}" y1="${f1(y - mk)}" x2="${f1(x - mk)}" y2="${f1(y + mk)}"/></g>`);
      else if (f === 0) out.push(`<circle class="dopen" cx="${f1(x)}" cy="${f1(y)}" r="${f1(mk)}"/>`);
    }
    if (v.barre) {
      const b = v.barre, y = y0 + fy * (b.fret - base + 0.5);
      const xa = Math.min(X(b.from), X(b.to)), xb = Math.max(X(b.from), X(b.to));
      out.push(`<rect class="dbarre" x="${f1(xa - r)}" y="${f1(y - r)}" width="${f1(xb - xa + 2 * r)}" height="${f1(2 * r)}" rx="${f1(r)}"/>`);
    }
    for (let s = 0; s < n; s++) {
      const f = v.frets[s];
      if (f <= 0) continue;
      const d = o.dot(s);
      out.push(ball(X(s), y0 + fy * (f - base + 0.5), r, { ...d, key: "d" + s, text: mini ? "" : d.text }));
    }
    if (!mini && o.below) for (let s = 0; s < n; s++) {
      const [a, b] = o.below(s);
      out.push(`<text class="dname" x="${f1(X(s))}" y="${f1(y0 + gridH + 20)}">${esc(a)}</text>`);
      if (b) out.push(`<text class="ddeg" x="${f1(X(s))}" y="${f1(y0 + gridH + 37)}">${esc(b)}</text>`);
    }
    const geo = { kind: "diagram", x0, sx, n, lefty, y0, H, tuning, frets: v.frets, X };
    return { svg: `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${out.join("")}<g class="fx"></g></svg>`, geo };
  }

  function hitDiagram(g, x) {
    let i = Math.round((x - g.x0) / g.sx);
    if (i < 0 || i >= g.n || Math.abs(x - (g.x0 + i * g.sx)) > g.sx * 0.5) return null;
    const s = g.lefty ? g.n - 1 - i : i;
    if (g.frets[s] < 0) return null;
    return { s, midi: g.tuning[s] + g.frets[s], key: "d" + s, voice: "s" + s };
  }

  // ---------- ocarina ----------
  // desenho de cima (bocal à esquerda); polegares ficam por baixo (contorno tracejado)
  const OC_POS = {
    L1: [150, 112, 15], L2: [204, 101, 15], L3: [257, 99, 15], L4: [300, 140, 11],
    R1: [372, 104, 15], R2: [426, 108, 15], R3: [479, 119, 15], R4: [522, 160, 11],
    LS: [222, 138, 7], RS: [444, 146, 7], LT: [235, 212, 15], RT: [430, 214, 15],
  };
  function ocHoles(fing) {
    if (!fing) return `<text class="oc-none" x="330" y="160">fora da extensão</text>`;
    return Object.entries(OC_POS).map(([h, [x, y, r]]) => {
      const v = fing[h], thumb = h === "LT" || h === "RT";
      const base = `<circle class="oc-hole${thumb ? " thumb" : ""}" cx="${x}" cy="${y}" r="${r}"/>`;
      if (v === 1) return base + `<circle class="oc-fill" cx="${x}" cy="${y}" r="${r - 2.5}"/>`;
      if (v === 0.5) return base + `<path class="oc-fill" d="M${x} ${y - r + 2.5} A${r - 2.5} ${r - 2.5} 0 0 0 ${x} ${y + r - 2.5} Z"/>`;
      return base;
    }).join("");
  }
  function ocarina(o) {
    const { W, H } = o;
    const stripH = Math.round(Math.min(160, Math.max(110, H * 0.32)));
    const st = piano({ W, H: stripH, start: o.strip.start, end: o.strip.end, marks: o.strip.marks, cLabel: o.strip.cLabel, minW: 24 });
    const topH = H - stripH;
    const bw = 680, bh = 250, titleH = 64;
    const sc = Math.max(0.2, Math.min((W - 24) / bw, (topH - titleH - 8) / bh, 1.05));
    const ox = (W - bw * sc) / 2 + 40 * sc, oy = titleH + (topH - titleH - bh * sc) / 2 - 30 * sc;
    const svgW = Math.max(W, st.geo.svgW);
    const out = [
      `<text class="oc-title" x="${W / 2}" y="34">${esc(o.title || "")}</text>`,
      `<text class="oc-sub" x="${W / 2}" y="56">${esc(o.sub || "")}</text>`,
      `<g transform="translate(${f1(ox)} ${f1(oy)}) scale(${sc.toFixed(3)})">`,
      `<rect class="oc-mouth" x="-36" y="132" width="92" height="30" rx="9"/>`,
      `<path class="oc-body" d="M40 150 C40 62 190 44 340 58 C480 72 640 104 640 162 C640 232 480 258 330 250 C190 244 40 236 40 150 Z"/>`,
      `<rect class="oc-window" x="64" y="104" width="30" height="12" rx="3"/>`,
      `<g class="oc-holes">${ocHoles(o.fing)}</g></g>`,
      st.svg.replace("<svg ", `<svg x="0" y="${topH}" `),
    ];
    const geo = { kind: "ocarina", strip: st.geo, topH, svgW };
    return { svg: `<svg width="${svgW}" height="${H}" viewBox="0 0 ${svgW} ${H}">${out.join("")}<g class="fx"></g></svg>`, geo };
  }

  function hit(g, x, y) {
    if (!g) return null;
    if (g.kind === "ocarina") return y >= g.topH ? hitPiano(g.strip, x, y - g.topH) : null;
    return g.kind === "fret" ? hitFret(g, x, y) : g.kind === "piano" ? hitPiano(g, x, y) : hitDiagram(g, x, y);
  }

  return { ball, fretboard, piano, diagram, ocarina, ocHoles, hit, BLACK };
})();
