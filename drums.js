// Bateria: kit tocável (toque ou teclado), levadas numa grade de passos (sequenciador editável)
// e rudimentos com a ordem das mãos (D = direita, E = esquerda). Os sons vêm de Sound.drum.
"use strict";
window.Drums = (() => {
  const KEY = "scaleHelper.drums";
  // linhas da grade (de cima para baixo) e teclas no computador
  const PIECES = [
    { id: "crash", name: "Ataque", key: "w" },
    { id: "ride", name: "Condução", key: "e" },
    { id: "bell", name: "Cúpula", key: "r" },
    { id: "hho", name: "Chimbal aberto", short: "Chimbal ab.", key: "q" },
    { id: "hhc", name: "Chimbal", key: "a" },
    { id: "tom1", name: "Tom 1", key: "s" },
    { id: "tom2", name: "Tom 2", key: "d" },
    { id: "snare", name: "Caixa", key: "x" },
    { id: "rim", name: "Aro", key: "c" },
    { id: "floor", name: "Surdo", key: "f" },
    { id: "kick", name: "Bumbo", key: "z" },
    { id: "hhp", name: "Chimbal (pé)", short: "Chimbal pé", key: "v" },
  ];
  const PNAME = Object.fromEntries(PIECES.map((p) => [p.id, p.name]));

  // Levadas: um caractere por passo — X acento, x normal, g nota fantasma (bem fraca), - pausa.
  // per = passos por tempo (2 = colcheias, 3 = tercinas, 4 = semicolcheias). Os ritmos brasileiros são
  // versões simplificadas para estudo (dá para editar tocando nas casas).
  const GROOVES = [
    { id: "rock", name: "Rock", per: 2, bpm: 100, meter: "4/4", d: "A levada básica: chimbal em colcheias, caixa no 2 e no 4, bumbo no 1 e no 3.",
      rows: { hhc: "xxxxxxxx", snare: "--X---X-", kick: "x---xx--" } },
    { id: "balada", name: "Pop / balada", per: 2, bpm: 72, meter: "4/4", d: "Mais lenta e espaçada; o bumbo antecipa o 3.",
      rows: { hhc: "xxxxxxxx", snare: "--X---X-", kick: "x--xx---" } },
    { id: "disco", name: "Disco", per: 2, bpm: 116, meter: "4/4", d: "Bumbo em todos os tempos (four on the floor) e chimbal abrindo nos contratempos.",
      rows: { hho: "-x-x-x-x", hhc: "x-x-x-x-", snare: "--X---X-", kick: "x-x-x-x-" } },
    { id: "funk", name: "Funk", per: 4, bpm: 96, meter: "4/4", d: "Semicolcheias no chimbal, notas fantasma na caixa e bumbo sincopado.",
      rows: { hhc: "XxxxXxxxXxxxXxxx", snare: "----X--g-g--X--g", kick: "x-x-------x--x--" } },
    { id: "shuffle", name: "Shuffle / blues", per: 3, bpm: 90, meter: "12/8", d: "Tercinas com a do meio em silêncio: o balanço \"tá-da\" do blues.",
      rows: { hhc: "x-xx-xx-xx-x", snare: "---X-----X--", kick: "x-----x-----" } },
    { id: "swing", name: "Jazz (swing)", per: 3, bpm: 140, meter: "4/4", d: "Condução \"ding, ding-da\", chimbal no pé no 2 e no 4 e bumbo bem leve.",
      rows: { ride: "x--x-xx--x-x", hhp: "---x-----x--", kick: "g--g--g--g--" } },
    { id: "reggae", name: "Reggae (one drop)", per: 2, bpm: 76, meter: "4/4", d: "O \"one drop\": bumbo e aro juntos só no 3; o 1 fica vazio.",
      rows: { hhc: "xxxxxxxx", rim: "----X---", kick: "----x---" } },
    { id: "valsa", name: "Valsa", per: 2, bpm: 120, meter: "3/4", d: "Três tempos: bumbo forte no 1, caixa no 2 e no 3.",
      rows: { hhc: "x-x-x-", snare: "--x-x-", kick: "X-----" } },
    { id: "bossa", name: "Bossa nova", per: 2, bpm: 140, meter: "4/4 (2 compassos)",
      d: "Aro faz a clave da bossa em 2 compassos (1, \"e\" do 2 e 4; depois 2 e \"e\" do 3), bumbo suave no 1 e \"e\" do 2, chimbal no pé no 2 e no 4.",
      rows: { hhc: "xxxxxxxxxxxxxxxx", rim: "x--x--x---x--x--", kick: "x--xx--xx--xx--x", hhp: "--x---x---x---x-" } },
    { id: "samba", name: "Samba", per: 4, bpm: 96, meter: "2/4 (2 compassos)",
      d: "Bumbo imita o surdo (o 2º tempo é o mais forte), chimbal em semicolcheias como o ganzá e aro num desenho tipo teleco-teco.",
      rows: { hhc: "xxxXxxxXxxxXxxxX", rim: "x-x--x-x-x-xx-x-", kick: "x--xX--xx--xX--x" } },
    { id: "baiao", name: "Baião", per: 4, bpm: 92, meter: "2/4 (2 compassos)",
      d: "Bumbo faz a célula da zabumba (pontuada + semicolcheia), aro no lugar do bacalhau e chimbal como o triângulo, acentuando o \"e\".",
      rows: { hhc: "xxXxxxXxxxXxxxXx", rim: "----x-x-----x-x-", kick: "X--x----X--x----" } },
  ];

  // Rudimentos: cada item é uma subdivisão do tempo (per por tempo). Letras = mão (r direita, l esquerda);
  // MAIÚSCULA = acento; "rr" = duas notas no espaço de uma (rulo); f = flam (nota de enfeite da outra mão
  // logo antes); d = drag (duas notas de enfeite); "-" = pausa.
  const RUDS = [
    { id: "single", name: "Toque simples", per: 4, seq: "r l r l r l r l", d: "Mãos alternadas. A base de tudo: mesma altura, mesmo volume e espaçamento igual." },
    { id: "double", name: "Toque duplo", per: 4, seq: "r r l l r r l l", d: "Duas notas por mão. Mais rápido, a segunda nota sai do rebote da baqueta." },
    { id: "triple", name: "Toque triplo", per: 3, seq: "r r r l l l", d: "Três notas por mão, em tercinas." },
    { id: "para", name: "Paradiddle simples", per: 4, seq: "R l r r L r l l", d: "D E D D / E D E E: alterna e repete, trocando a mão que começa. Ótimo para levar o acento pelo kit." },
    { id: "para2", name: "Paradiddle duplo", per: 6, seq: "R l r l r r L r l r l l", d: "D E D E D D / E D E D E E, em sextinas." },
    { id: "paradd", name: "Paradiddle-diddle", per: 6, seq: "R l r r l l R l r r l l", d: "D E D D E E: sempre a mesma mão começa. Muito usado em viradas." },
    { id: "trip", name: "Tercinas alternadas", per: 3, seq: "R l r L r l", d: "Tercinas com acento no tempo: o acento cai uma vez em cada mão." },
    { id: "five", name: "Rufo de 5 toques", per: 4, seq: "rr ll R - ll rr L -", d: "Dois rulos (DD EE) e uma nota acentuada." },
    { id: "six", name: "Rufo de 6 toques", per: 4, seq: "R ll rr L R ll rr L", d: "Nota acentuada, dois rulos e outra acentuada (D EE DD E)." },
    { id: "nine", name: "Rufo de 9 toques", per: 4, seq: "rr ll rr ll R - - - ll rr ll rr L - - -", d: "Quatro rulos e uma nota acentuada." },
    { id: "flam", name: "Flam", per: 2, seq: "fR fL fR fL", d: "Nota de enfeite bem baixinha da outra mão quase junto com a principal (\"flã\")." },
    { id: "flamtap", name: "Flam tap", per: 4, seq: "fR r fL l fR r fL l", d: "Flam seguido de uma nota da mesma mão." },
    { id: "swiss", name: "Swiss army triplet", per: 3, seq: "fR r l fR r l", d: "Flam, a mesma mão e a outra, em tercinas." },
    { id: "pataf", name: "Pataflafla", per: 4, seq: "fR l r fL fR l r fL", d: "Flam na 1ª e na 4ª nota de cada grupo." },
    { id: "drag", name: "Drag", per: 2, seq: "dR dL dR dL", d: "Duas notas de enfeite rápidas da outra mão antes da principal." },
  ];
  const parseTok = (tok) => {
    let grace = 0, s = tok;
    if (s[0] === "f") { grace = 1; s = s.slice(1); } else if (s[0] === "d") { grace = 2; s = s.slice(1); }
    if (s === "-") return { grace: 0, strokes: [] };
    return { grace, strokes: [...s].map((c) => ({ hand: c.toLowerCase(), acc: c !== c.toLowerCase() })) };
  };

  let st = { view: "kit", groove: "rock", gbpm: {}, edits: {}, rud: "single", rbpm: 80, click: true, accel: false, allRows: false };
  try { Object.assign(st, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };
  const groove = () => GROOVES.find((g) => g.id === st.groove) || GROOVES[0];
  const rud = () => RUDS.find((r) => r.id === st.rud) || RUDS[0];
  const gRows = (g) => st.edits[g.id] || g.rows;
  const gSteps = (g) => Math.max(...Object.values(g.rows).map((r) => r.length));
  const gBpm = (g) => st.gbpm[g.id] || g.bpm;
  const VAL = { X: 2, x: 1, g: 3 }, GAIN = { 1: 0.75, 2: 1, 3: 0.28 }, CH = ["-", "x", "X", "g"];
  const cellVal = (rows, id, i) => VAL[(rows[id] || "")[i]] || 0;

  let root, visible = false;

  // ---------- desenho do kit (visto de cima) ----------
  // st.rot: kit girado 90° (horário), bom para o celular em pé. Os textos continuam de pé.
  function kitSVG() {
    const drum = (p, cx, cy, r, label, extra = "") =>
      `<g class="dk-g" data-g="${p}"><circle class="dk-shell" cx="${cx}" cy="${cy}" r="${r}"/><circle class="dk-head" data-p="${p}" cx="${cx}" cy="${cy}" r="${r - 6}"/>` +
      `<text class="dk-lbl" x="${cx}" y="${cy + 5}">${label}</text>${extra}</g>`;
    const key = (k, x, y) => `<text class="dk-key" x="${x}" y="${y}">${k.toUpperCase()}</text>`;
    return `<svg class="dk" viewBox="${st.rot ? "0 0 470 640" : "0 0 640 470"}" role="img" aria-label="Bateria">
      <g${st.rot ? ' transform="translate(470 0) rotate(90)"' : ""}>
      <g class="dk-g" data-g="kick"><rect class="dk-shell" x="250" y="290" width="160" height="150" rx="22"/>
        <rect class="dk-head" data-p="kick" x="258" y="298" width="144" height="134" rx="16"/>
        <rect class="dk-pedal" data-p="kick" x="315" y="440" width="30" height="26" rx="5"/>
        <text class="dk-lbl" x="330" y="400">Bumbo</text>${key("z", 330, 422)}</g>
      ${drum("tom1", 268, 205, 50, "Tom 1", key("s", 268, 228))}
      ${drum("tom2", 392, 205, 54, "Tom 2", key("d", 392, 230))}
      ${drum("floor", 500, 345, 70, "Surdo", key("f", 500, 370))}
      <g class="dk-g" data-g="snare"><circle class="dk-rim" data-p="rim" cx="190" cy="335" r="66"/>
        <circle class="dk-head" data-p="snare" cx="190" cy="335" r="52"/>
        <text class="dk-lbl" x="190" y="336">Caixa</text>${key("x", 190, 356)}
        <text class="dk-small" x="190" y="393">aro ${"<tspan class=\"dk-keyi\">C</tspan>"}</text></g>
      <g class="dk-g" data-g="hhp"><rect class="dk-pedal" data-p="hhp" x="52" y="360" width="62" height="96" rx="10"/>
        <text class="dk-small dk-on" x="83" y="408">pé</text>${key("v", 83, 428)}</g>
      <g class="dk-g" data-g="hhc"><circle class="dk-cym" data-p="hho" cx="83" cy="250" r="66"/>
        <circle class="dk-cym in" data-p="hhc" cx="83" cy="250" r="36"/><circle class="dk-bolt" cx="83" cy="250" r="5"/>
        <text class="dk-lbl" x="83" y="232">Chimbal</text>${key("a", 83, 276)}
        <text class="dk-small" x="83" y="309">borda: aberto ${"<tspan class=\"dk-keyi\">Q</tspan>"}</text></g>
      <g class="dk-g" data-g="crash"><circle class="dk-cym" data-p="crash" cx="150" cy="100" r="80"/><circle class="dk-bolt" cx="150" cy="100" r="6"/>
        <text class="dk-lbl" x="150" y="86">Ataque</text>${key("w", 150, 124)}</g>
      <g class="dk-g" data-g="ride"><circle class="dk-cym" data-p="ride" cx="520" cy="130" r="92"/>
        <circle class="dk-cym in" data-p="bell" cx="520" cy="130" r="26"/><circle class="dk-bolt" cx="520" cy="130" r="5"/>
        <text class="dk-lbl" x="520" y="194">Condução</text>${key("e", 520, 214)}
        <text class="dk-small dk-on" x="520" y="98">cúpula ${"<tspan class=\"dk-keyi\">R</tspan>"}</text></g>
      </g></svg>`;
  }
  function drawKit() {
    const card = root.querySelector(".dr-kit");
    card.querySelector(".dk").outerHTML = kitSVG();
    if (!st.rot) return;
    // desgira cada texto em volta do centro da sua peça: fica de pé e do mesmo lado da peça que antes
    for (const g of card.querySelectorAll(".dk-g")) {
      const sh = g.querySelector("circle, rect"), n = (a) => +sh.getAttribute(a);
      const cx = sh.tagName === "circle" ? n("cx") : n("x") + n("width") / 2;
      const cy = sh.tagName === "circle" ? n("cy") : n("y") + n("height") / 2;
      g.querySelectorAll("text").forEach((t) => t.setAttribute("transform", `rotate(-90 ${cx} ${cy})`));
    }
  }

  function hit(p, gain = 1) {
    window.Sound.unlock();
    window.Sound.drum(p, 0, gain);
    flash(p);
  }
  function flash(p) {
    const g = root.querySelector(`.dk-g[data-g="${p === "rim" ? "snare" : p === "hho" ? "hhc" : p === "bell" ? "ride" : p}"]`);
    if (g) { g.classList.remove("hit"); void g.getBBox(); g.classList.add("hit"); }
  }

  // ---------- montagem ----------
  function mount(el) {
    root = el;
    root.innerHTML = `
      <div class="dr-top">
        <div class="seg dr-views" id="dr-view">
          <button data-v="kit">Kit</button><button data-v="grooves">Levadas</button><button data-v="rudiments">Rudimentos</button>
        </div>
        <button class="icon-btn rot fullbtn" id="dr-full" data-act="full" aria-label="Tela cheia" title="Tela cheia, com a tela sempre acesa (Esc sai)"><svg class="i-in" viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg><svg class="i-out" viewBox="0 0 24 24"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg></button>
      </div>
      <div class="dr-pane" data-pane="kit">
        <div class="card dr-kit"><svg class="dk"></svg>
          <button class="icon-btn dr-rot" id="dr-rot" aria-label="Girar a bateria 90°" title="Girar a bateria 90°"><svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg></button></div>
        <p class="hint dr-center">Toque nas peças para ouvir. No computador, use as teclas mostradas (Z bumbo, X caixa, A chimbal…).</p>
      </div>
      <div class="dr-pane" data-pane="grooves">
        <div class="card mt-grid">
          <div class="chips" id="dr-gchips"></div>
          <p class="desc" id="dr-gdesc"></p>
          <div class="row dr-transport">
            <button class="big-btn" id="dr-gplay"></button>
            <div class="stepper"><button data-bpm="-5" data-t="g">−</button><label class="bpm-in"><input type="number" inputmode="numeric" min="40" max="240" step="1" id="dr-gbpm" aria-label="Andamento em BPM"><span>BPM</span></label><button data-bpm="5" data-t="g">+</button></div>
          </div>
          <div class="dr-gridwrap"><div class="dr-grid" id="dr-grid"></div></div>
          <p class="hint">Toque numa casa para mudar: <b>normal → acento → fantasma (fraca) → vazia</b>. Toque no nome da peça para ouvir. Barra de espaço liga/desliga.</p>
          <div class="row dr-opts">
            <label class="switch"><span>Clique do metrônomo</span><input type="checkbox" id="dr-gclick"></label>
            <label class="switch"><span>Mostrar todas as peças</span><input type="checkbox" id="dr-all"></label>
            <button class="btn" id="dr-reset">Restaurar original</button>
          </div>
        </div>
      </div>
      <div class="dr-pane" data-pane="rudiments">
        <div class="card mt-grid">
          <div class="chips" id="dr-rchips"></div>
          <p class="desc" id="dr-rdesc"></p>
          <div class="dr-stick" id="dr-stick"></div>
          <p class="hint dr-center"><b>D</b> = mão direita · <b>E</b> = mão esquerda · <b>›</b> acento · letra pequena antes = nota de enfeite (flam/drag) · duas letras juntas = rulo</p>
          <div class="row dr-transport">
            <button class="big-btn" id="dr-rplay"></button>
            <div class="stepper"><button data-bpm="-5" data-t="r">−</button><label class="bpm-in"><input type="number" inputmode="numeric" min="40" max="240" step="1" id="dr-rbpm" aria-label="Andamento em BPM"><span>BPM</span></label><button data-bpm="5" data-t="r">+</button></div>
          </div>
          <div class="row dr-opts">
            <label class="switch"><span>Clique do metrônomo</span><input type="checkbox" id="dr-rclick"></label>
            <label class="switch"><span>Acelerar (+4 BPM a cada 4 voltas)</span><input type="checkbox" id="dr-accel"></label>
          </div>
        </div>
      </div>`;

    drawKit();
    root.querySelector(".dr-kit").addEventListener("pointerdown", (e) => { // no cartão: o desenho é refeito ao girar
      const p = e.target.closest(".dk [data-p]");
      if (p) { e.preventDefault(); hit(p.dataset.p); }
    });
    root.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b || b.dataset.act) return; // tela cheia: quem cuida é o app.js
      window.Sound.unlock();
      if (b.closest("#dr-view")) { st.view = b.dataset.v; save(); paint(); }
      else if (b.id === "dr-rot") {
        st.rot = !st.rot; save(); drawKit();
        const k = root.querySelector(".dk"); k.classList.add("turn");
      }
      else if (b.dataset.groove) { const was = playing === "groove"; st.groove = b.dataset.groove; save(); paint(); if (was) start("groove"); }
      else if (b.dataset.rud) { const was = playing === "rud"; st.rud = b.dataset.rud; save(); paint(); if (was) start("rud"); }
      else if (b.id === "dr-gplay") playing === "groove" ? stop() : start("groove");
      else if (b.id === "dr-rplay") playing === "rud" ? stop() : start("rud");
      else if (b.dataset.bpm) {
        if (b.dataset.t === "g") { const g = groove(); st.gbpm[g.id] = Math.max(40, Math.min(240, gBpm(g) + +b.dataset.bpm)); }
        else st.rbpm = Math.max(40, Math.min(240, st.rbpm + +b.dataset.bpm));
        save(); paintBpm();
      }
      else if (b.dataset.cell) toggleCell(b);
      else if (b.dataset.play) hit(b.dataset.play);
      else if (b.id === "dr-reset") { delete st.edits[groove().id]; save(); paintGrid(); }
    });
    // BPM digitado: vale ao confirmar (Enter, sair do campo) — e já durante a digitação se for um número válido
    const setTyped = (inp, final) => {
      let v = Math.round(+inp.value);
      if (!inp.value || !isFinite(v)) { if (final) { inp.blur(); paintBpm(); } return; }
      if (v < 40 || v > 240) { if (!final) return; v = Math.max(40, Math.min(240, v)); } // fora da faixa: ajusta ao confirmar
      if (inp.id === "dr-gbpm") st.gbpm[groove().id] = v; else st.rbpm = v;
      save();
      if (final) { inp.value = v; inp.blur(); }
    };
    for (const id of ["#dr-gbpm", "#dr-rbpm"]) {
      const inp = root.querySelector(id);
      inp.addEventListener("input", () => setTyped(inp, false));
      inp.addEventListener("change", () => setTyped(inp, true));
      inp.addEventListener("keydown", (e) => { if (e.key === "Enter") setTyped(inp, true); if (e.key === "Escape") { inp.blur(); paintBpm(); } });
      inp.addEventListener("focus", () => inp.select());
      inp.addEventListener("blur", () => paintBpm());
    }
    root.querySelector("#dr-gclick").addEventListener("change", (e) => { st.click = e.target.checked; save(); paint(); });
    root.querySelector("#dr-rclick").addEventListener("change", (e) => { st.click = e.target.checked; save(); paint(); });
    root.querySelector("#dr-accel").addEventListener("change", (e) => { st.accel = e.target.checked; save(); });
    root.querySelector("#dr-all").addEventListener("change", (e) => { st.allRows = e.target.checked; save(); paintGrid(); });
    document.addEventListener("keydown", (e) => {
      if (!visible || e.ctrlKey || e.metaKey || e.altKey || e.repeat || (e.target.closest && e.target.closest("input, select, textarea"))) return;
      if (e.code === "Space" && st.view !== "kit") {
        e.preventDefault(); window.Sound.unlock();
        const k = st.view === "grooves" ? "groove" : "rud";
        playing === k ? stop() : start(k);
        return;
      }
      const p = PIECES.find((x) => x.key === e.key.toLowerCase());
      if (p && st.view === "kit") { e.preventDefault(); hit(p.id); }
    });
    paint();
  }

  function paint() {
    root.querySelectorAll("#dr-view button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === st.view)));
    root.querySelectorAll(".dr-pane").forEach((p) => (p.hidden = p.dataset.pane !== st.view));
    const g = groove(), r = rud();
    root.querySelector("#dr-gchips").innerHTML = GROOVES.map((x) => `<button class="chip" data-groove="${x.id}" aria-pressed="${x.id === g.id}">${x.name}</button>`).join("");
    root.querySelector("#dr-gdesc").innerHTML = `<b>${g.name}</b> · ${g.meter}. ${g.d}`;
    root.querySelector("#dr-rchips").innerHTML = RUDS.map((x) => `<button class="chip" data-rud="${x.id}" aria-pressed="${x.id === r.id}">${x.name}</button>`).join("");
    root.querySelector("#dr-rdesc").innerHTML = `<b>${r.name}</b>. ${r.d}`;
    root.querySelector("#dr-gclick").checked = st.click;
    root.querySelector("#dr-rclick").checked = st.click;
    root.querySelector("#dr-accel").checked = st.accel;
    root.querySelector("#dr-all").checked = st.allRows;
    const gp = root.querySelector("#dr-gplay"), rp = root.querySelector("#dr-rplay");
    gp.textContent = playing === "groove" ? "■ Parar" : "▶ Tocar levada"; gp.classList.toggle("on", playing === "groove");
    rp.textContent = playing === "rud" ? "■ Parar" : "▶ Tocar rudimento"; rp.classList.toggle("on", playing === "rud");
    paintBpm(); paintGrid(); paintSticking();
  }
  function paintBpm() {
    // não reescreve o campo enquanto a pessoa está digitando nele
    const g = root.querySelector("#dr-gbpm"), r = root.querySelector("#dr-rbpm");
    if (document.activeElement !== g) g.value = gBpm(groove());
    if (document.activeElement !== r) r.value = st.rbpm;
  }

  function paintGrid() {
    const g = groove(), rows = gRows(g), n = gSteps(g), beats = n / g.per;
    const used = PIECES.filter((p) => st.allRows || rows[p.id] && /[xXg]/.test(rows[p.id]));
    // uma coluna estreita vazia entre os tempos separa os grupos sem empurrar as casas
    const gap = (i) => (i && i % g.per === 0 ? `<span class="dr-gap"></span>` : "");
    const cells = used.map((p) => {
      let h = `<button class="dr-lbl" data-play="${p.id}" title="${p.name}">${p.short || p.name}</button>`;
      for (let i = 0; i < n; i++) {
        const v = cellVal(rows, p.id, i);
        h += gap(i) + `<button class="dr-cell v${v}${i % g.per === 0 ? " beat" : ""}" data-cell="1" data-r="${p.id}" data-s="${i}" aria-label="${p.name}, passo ${i + 1}"></button>`;
      }
      return h;
    }).join("");
    const nums = `<span></span>` + Array.from({ length: n }, (_, i) => gap(i) + `<span class="dr-num">${i % g.per === 0 ? i / g.per + 1 : ""}</span>`).join("");
    const grid = root.querySelector("#dr-grid");
    grid.style.gridTemplateColumns = "auto " + Array.from({ length: beats }, () => `repeat(${g.per}, minmax(12px, 1fr))`).join(" 5px ");
    grid.innerHTML = nums + cells;
  }
  function toggleCell(b) {
    const g = groove(), id = b.dataset.r, i = +b.dataset.s, n = gSteps(g);
    const rows = { ...gRows(g) };
    const arr = (rows[id] || "").padEnd(n, "-").split("");
    const v = (VAL[arr[i]] || 0), nv = v === 0 ? 1 : v === 1 ? 2 : v === 2 ? 3 : 0;
    arr[i] = CH[nv];
    rows[id] = arr.join("");
    st.edits[g.id] = rows; save();
    b.className = b.className.replace(/v\d/, "v" + nv);
    if (nv) window.Sound.drum(id, 0, GAIN[nv]);
  }

  function paintSticking() {
    const r = rud(), toks = r.seq.split(" ");
    root.querySelector("#dr-stick").innerHTML = toks.map((t, i) => {
      const p = parseTok(t);
      const hand = (h) => (h === "r" ? "D" : "E");
      const main = p.strokes.length ? p.strokes.map((s) => hand(s.hand)).join("") : "·";
      const acc = p.strokes.some((s) => s.acc);
      const graceHand = p.strokes.length ? (p.strokes[0].hand === "r" ? "E" : "D") : "";
      const grace = p.grace ? `<small class="dr-grace">${graceHand.repeat(p.grace)}</small>` : "";
      return `<span class="dr-tok${i && i % r.per === 0 ? " sep" : ""}${p.strokes.length > 1 ? " dd" : ""}" data-i="${i}"><i class="dr-acc">${acc ? "›" : ""}</i><b>${grace}${main}</b></span>`;
    }).join("");
  }

  // ---------- tocar (agendado no relógio do áudio, como o metrônomo) ----------
  let playing = null, timer = null, raf = 0, nextT = 0, idx = 0, loops = 0, queue = [], wake = null;
  function start(kind) {
    stop();
    const ctx = window.Sound.init();
    if (!ctx) return;
    playing = kind; idx = 0; loops = 0; queue = [];
    window.Sound.warmDrums(PIECES.map((p) => p.id));
    nextT = ctx.currentTime + 0.1;
    timer = setInterval(tick, 25);
    tick(); draw();
    try { if ("wakeLock" in navigator) navigator.wakeLock.request("screen").then((w) => (wake = w)).catch(() => {}); } catch (e) {}
    paint();
  }
  function stop() {
    clearInterval(timer); timer = null; cancelAnimationFrame(raf);
    playing = null; queue = [];
    if (root) root.querySelectorAll(".now").forEach((c) => c.classList.remove("now"));
    if (wake) { wake.release().catch(() => {}); wake = null; }
    if (root) paint();
  }
  function tick() {
    const ctx = window.Sound.ctx, S = window.Sound;
    while (nextT < ctx.currentTime + 0.12) {
      if (playing === "groove") {
        const g = groove(), rows = gRows(g), n = gSteps(g), step = 60 / gBpm(g) / g.per;
        if (idx >= n) idx = 0;
        for (const p of PIECES) { const v = cellVal(rows, p.id, idx); if (v) S.drum(p.id, nextT, GAIN[v]); }
        if (st.click && idx % g.per === 0) S.click(nextT, idx === 0 ? 2 : 0, "click");
        queue.push({ t: nextT, i: idx });
        nextT += step; idx = (idx + 1) % n;
      } else if (playing === "rud") {
        const r = rud(), toks = r.seq.split(" "), step = 60 / st.rbpm / r.per;
        if (idx >= toks.length) idx = 0;
        const p = parseTok(toks[idx]), k = p.strokes.length;
        p.strokes.forEach((s, j) => {
          const t = nextT + (j * step) / k, pan = s.hand === "r" ? 0.3 : -0.3;
          if (j === 0 && p.grace) { // notas de enfeite da outra mão, logo antes
            const gap = Math.min(0.03, step * 0.25);
            for (let q = p.grace; q >= 1; q--) S.drum("snare", t - gap * q, 0.22, -pan);
          }
          S.drum("snare", t, s.acc ? 1 : 0.55, pan);
        });
        if (st.click && idx % r.per === 0) S.click(nextT, idx === 0 ? 2 : 0, "click");
        queue.push({ t: nextT, i: idx });
        nextT += step;
        idx++;
        if (idx >= toks.length) {
          idx = 0; loops++;
          if (st.accel && loops % 4 === 0 && st.rbpm < 240) { st.rbpm = Math.min(240, st.rbpm + 4); save(); paintBpm(); }
        }
      } else return;
    }
  }
  function draw() {
    const ctx = window.Sound.ctx;
    let cur = null;
    while (queue.length && queue[0].t <= ctx.currentTime) cur = queue.shift();
    if (cur && root) {
      if (playing === "groove") {
        root.querySelectorAll("#dr-grid .now").forEach((c) => c.classList.remove("now"));
        root.querySelectorAll(`#dr-grid [data-s="${cur.i}"]`).forEach((c) => {
          c.classList.add("now");
          if (/v[123]/.test(c.className) && visible && st.view === "kit") flash(c.dataset.r);
        });
      } else if (playing === "rud") {
        root.querySelectorAll("#dr-stick .now").forEach((c) => c.classList.remove("now"));
        const t = root.querySelector(`#dr-stick [data-i="${cur.i}"]`);
        if (t) t.classList.add("now");
      }
    }
    if (playing) raf = requestAnimationFrame(draw);
  }

  // continua tocando ao trocar de aba (dá para estudar escalas em cima da levada)
  function show() { visible = true; paint(); }
  function hide() { visible = false; }
  return { mount, show, hide, GROOVES, RUDS };
})();
