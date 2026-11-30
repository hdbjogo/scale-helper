// Scale Helper: painel de opções, telas de escalas e acordes, troca de abas.
"use strict";
(() => {
const T = window.Theory, R = window.Render, Snd = window.Sound;
const $ = (s, r = document) => r.querySelector(s);
const mod = T.mod;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// rootBass: no violão/baixo o acorde procurado tem a tônica no baixo (no ukulele/cavaquinho não dá)
// models: o tipo do instrumento; o id é o nome do timbre em sound.js
const INSTR = {
  violao: { name: "Violão", short: "Violão", frets: 15, rootBass: true, tunings: [
    { name: "Padrão", notes: [40, 45, 50, 55, 59, 64] },
    { name: "Drop D", notes: [38, 45, 50, 55, 59, 64] },
    { name: "Meio tom abaixo", notes: [39, 44, 49, 54, 58, 63] },
    { name: "Um tom abaixo", notes: [38, 43, 48, 53, 57, 62] },
    { name: "7 cordas (Dó)", notes: [36, 40, 45, 50, 55, 59, 64] },
    { name: "7 cordas (Si)", notes: [35, 40, 45, 50, 55, 59, 64] },
  ], models: [
    { id: "nylon", name: "Clássico (nylon)", d: "Macio e redondo: MPB, bossa nova, erudito" },
    { id: "flamenco", name: "Flamenco (nylon)", d: "Mais brilhante e seco, ataque forte" },
    { id: "folk", name: "Folk (aço)", d: "Cordas de aço: brilhante e equilibrado" },
    { id: "jumbo", name: "Jumbo (aço)", d: "Corpo grande: graves fortes e muito volume" },
    { id: "doze", name: "12 cordas (aço)", d: "Cordas em pares (oitavas nos graves): cheio e cintilante" },
  ] },
  guitarra: { name: "Guitarra", short: "Guitarra", frets: 17, rootBass: true, tunings: [
    { name: "Padrão", notes: [40, 45, 50, 55, 59, 64] },
    { name: "Drop D", notes: [38, 45, 50, 55, 59, 64] },
    { name: "Meio tom abaixo", notes: [39, 44, 49, 54, 58, 63] },
    { name: "Um tom abaixo", notes: [38, 43, 48, 53, 57, 62] },
    { name: "Drop C", notes: [36, 43, 48, 53, 57, 62] },
    { name: "7 cordas (Si)", notes: [35, 40, 45, 50, 55, 59, 64] },
  ], models: [
    { id: "strat", name: "Strato (single-coil)", d: "Brilhante e cristalina: blues, funk, pop" },
    { id: "tele", name: "Tele (single-coil da ponte)", d: "Agudo estalado (twang): country, rock clássico" },
    { id: "lespaul", name: "Les Paul (humbucker)", d: "Grave e encorpada, sustain longo: rock" },
    { id: "semi", name: "Semi-acústica (jazz)", d: "Escura e aveludada: jazz, blues suave" },
    { id: "drive", name: "Com distorção", d: "Humbucker num amplificador saturado: rock pesado" },
  ] },
  ukulele: { name: "Ukulele", short: "Ukulele", frets: 15, rootBass: false, tunings: [
    { name: "Padrão (Sol agudo)", notes: [67, 60, 64, 69] },
    { name: "Sol grave", notes: [55, 60, 64, 69] },
    { name: "Barítono", notes: [50, 55, 59, 64] },
  ], models: [
    { id: "soprano", name: "Soprano", d: "O menor e mais comum: agudo e curtinho" },
    { id: "concert", name: "Concerto", d: "Um pouco maior: mais volume e sustain" },
    { id: "tenor", name: "Tenor", d: "Corpo maior: mais grave e cheio" },
  ] },
  cavaquinho: { name: "Cavaquinho", short: "Cavaquinho", frets: 17, rootBass: false, tunings: [
    { name: "Padrão", notes: [62, 67, 71, 74] },
    { name: "Natural", notes: [62, 67, 71, 76] },
  ], models: [
    { id: "cavaco", name: "Cavaquinho", d: "Tampo de madeira e cordas de aço: choro e samba" },
    { id: "banjo", name: "Banjo (cavaco-banjo)", d: "Pele no lugar do tampo: muito brilhante e curto, pagode" },
  ] },
  baixo: { name: "Baixo", short: "Baixo", frets: 15, rootBass: true, tunings: [
    { name: "4 cordas", notes: [28, 33, 38, 43] },
    { name: "5 cordas", notes: [23, 28, 33, 38, 43] },
    { name: "6 cordas", notes: [23, 28, 33, 38, 43, 48] },
    { name: "4 cordas Drop D", notes: [26, 33, 38, 43] },
    { name: "4 cordas meio tom abaixo", notes: [27, 32, 37, 42] },
  ], models: [
    { id: "jazzbass", name: "Jazz Bass (dedo)", d: "Definido, com médios: pop, funk, MPB" },
    { id: "pbass", name: "Precision (dedo)", d: "Grave cheio e \"socado\": rock, soul" },
    { id: "palheta", name: "Com palheta", d: "Ataque marcado: rock, punk" },
    { id: "slap", name: "Slap", d: "Estalado e percussivo: funk" },
    { id: "fretless", name: "Fretless", d: "Sem trastes: som \"mwah\", cantado" },
    { id: "upright", name: "Contrabaixo acústico", d: "De pé, escuro e curto: jazz, samba, choro" },
  ] },
  piano: { name: "Teclado", short: "Teclado", models: [
    { id: "grand", name: "Piano de cauda", d: "Cheio e brilhante" },
    { id: "armario", name: "Piano de armário", d: "Mais seco e um pouco \"honky-tonk\"" },
    { id: "epiano", name: "Piano elétrico", d: "Tipo Rhodes: macio, com sino no ataque" },
    { id: "organ", name: "Órgão", d: "Som contínuo, com vibrato: gospel, rock" },
    { id: "harpsi", name: "Cravo", d: "Cordas pinçadas (oitava junto): barroco" },
    { id: "synth", name: "Sintetizador", d: "Dente de serra com filtro: anos 80, pop" },
  ] },
  // tr: transposição em relação à ocarina alto (o dedilhado é o mesmo)
  ocarina: { name: "Ocarina (12 furos)", short: "Ocarina", models: [
    { id: "ocAlto", name: "Alto em Dó", d: "A mais comum: Lá4 a Fá6", tr: 0 },
    { id: "ocSoprano", name: "Soprano em Dó", d: "Uma oitava acima: mais aguda e clara", tr: 12 },
    { id: "ocBass", name: "Baixo em Dó", d: "Uma oitava abaixo: grave e soprosa", tr: -12 },
  ] },
};
const ORDER = ["violao", "guitarra", "ukulele", "cavaquinho", "baixo", "piano", "ocarina"];
const PIANO_START = { 1: 60, 2: 48, 3: 48, 4: 36 };
const DEG_COLORS = { 1: "var(--root)", 2: "#d97706", 3: "#16a34a", 4: "#0e9fb3", 5: "#2b63d9", 6: "#7c3aed", 7: "#d6336c" };

const KEY = "scaleHelper.v1";
const DEF = {
  tab: "scales", inst: "violao", tuning: { violao: 0, guitarra: 0, ukulele: 0, cavaquinho: 0, baixo: 0 },
  model: { violao: "nylon", guitarra: "strat", ukulele: "soprano", cavaquinho: "cavaco", baixo: "jazzbass", piano: "grand", ocarina: "ocAlto" },
  rootPc: 9, spell: "auto", family: "penta", scale: "pentaMinor", shapeMode: "pos", shapeIdx: 0, shapeSel: [0], ghost: true,
  label: "note", names: "letters", colorDeg: false, orient: "auto", lefty: false, harm: true,
  pianoOct: 2, pianoOne: false, sideOpen: true, closed: [],
  chord: "M", voicing: -1, chordLabel: "finger", inversion: 0, sustain: 2.5,
  fretsShown: {}, // por instrumento: até qual casa o braço mostra (sem valor = automático)
};
// celular (tela de toque pequena): ao abrir, o braço sempre começa no automático, que no celular em pé fica em pé
const phone = matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 600;
let S = load();
function load() {
  const s = JSON.parse(JSON.stringify(DEF));
  try {
    const saved = JSON.parse(localStorage.getItem(KEY)) || {};
    Object.assign(s, saved);
    if (!saved.shapeSel && saved.shapeIdx != null) s.shapeSel = [saved.shapeIdx]; // versão antiga: uma posição só
    if (phone) s.orient = "auto"; // girar (⟳) vale só até fechar o app
  } catch (e) {}
  return s;
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

function fix() {
  if (!INSTR[S.inst]) S.inst = "violao";
  if (!["scales", "chords", "tuner", "metro", "drums"].includes(S.tab)) S.tab = "scales";
  const fam = T.FAMILIES.find((f) => f.id === S.family) || T.FAMILIES[0];
  S.family = fam.id;
  if (!fam.scales.some((s) => s.id === S.scale)) S.scale = fam.scales[0].id;
  const sc = T.SCALES[S.scale];
  if (S.shapeMode === "nps" && sc.semis.length < 7) S.shapeMode = "pos";
  S.shapeIdx = mod(S.shapeIdx | 0, sc.semis.length);
  // posições marcadas (pode ser mais de uma; sempre pelo menos uma)
  const sel = (Array.isArray(S.shapeSel) ? S.shapeSel : [S.shapeIdx]).map((x) => mod(x | 0, sc.semis.length));
  S.shapeSel = [...new Set(sel.length ? sel : [S.shapeIdx])].sort((a, b) => a - b);
  S.tuning = Object.assign({}, DEF.tuning, S.tuning);
  for (const id of ORDER) if (INSTR[id].tunings && !INSTR[id].tunings[S.tuning[id]]) S.tuning[id] = 0;
  S.model = Object.assign({}, DEF.model, S.model);
  for (const id of ORDER) if (!INSTR[id].models.some((x) => x.id === S.model[id])) S.model[id] = DEF.model[id];
  const tr = curModel().tr || 0;
  OC_LO = T.OC_RANGE[0] + tr; OC_HI = T.OC_RANGE[1] + tr;
  S.rootPc = mod(S.rootPc | 0, 12);
  if (!T.CHORDS[S.chord]) S.chord = "M";
  if (!PIANO_START[S.pianoOct]) S.pianoOct = 2;
  S.sustain = Math.max(0.2, Math.min(8, +S.sustain || 2.5));
  Snd.setSustain(S.sustain);
}
function set(patch) { Object.assign(S, patch); fix(); save(); ocCur = null; render(); }

const isPiano = () => S.inst === "piano";
const isOcarina = () => S.inst === "ocarina";
const isFret = () => !!INSTR[S.inst].tunings;
// extensão da ocarina (depende do modelo: soprano/alto/baixo) e dedilhado transposto
let OC_LO = T.OC_RANGE[0], OC_HI = T.OC_RANGE[1];
const curModel = () => INSTR[S.inst].models.find((x) => x.id === S.model[S.inst]) || INSTR[S.inst].models[0];
const ocFing = (midi) => T.ocarinaFingering(midi - (curModel().tr || 0));
// nota de referência no meio da extensão do instrumento (para os chips de nota e o slider de som)
const baseMidi = () => (isPiano() ? 60 : isOcarina() ? OC_LO + 3 : T.linearTuning(tuningNotes())[0] + 12);
const tuningNotes = () => INSTR[S.inst].tunings[S.tuning[S.inst]].notes;
const solfa = () => S.names === "solfa";
const soundKind = () => S.model[S.inst];

function scaleModel() {
  const scale = T.SCALES[S.scale];
  const root = T.chooseRoot(S.rootPc, S.spell, scale);
  const notes = T.spellScale(root, scale);
  return { scale, root, notes, byPc: new Map(notes.map((n) => [n.pc, n])) };
}
function chordModel() {
  const chord = T.CHORDS[S.chord];
  const root = T.chooseRoot(S.rootPc, S.spell, chord);
  const notes = T.spellScale(root, chord);
  return { chord, root, notes, byPc: new Map(notes.map((n) => [n.pc, n])) };
}
const usesFlats = (m) => m.notes.filter((n) => n.acc < 0).length > m.notes.filter((n) => n.acc > 0).length || m.root.acc < 0;
const nameOf = (n) => T.noteName(n, solfa());
const pcLabel = (pc, m) => { const n = m && m.byPc.get(pc); return n ? nameOf(n) : T.pcName(pc, m ? usesFlats(m) : false, solfa()); };
const midiLabel = (midi, m) => pcLabel(mod(midi, 12), m) + (Math.floor(midi / 12) - 1);
function fillFor(n) {
  if (n.i === 0) return "var(--root)";
  return S.colorDeg ? DEG_COLORS[T.degNum(n.deg) % 7 || 7] : "var(--dot)";
}
const labelFor = (n) => (S.label === "degree" ? T.degLabel(n.deg) : nameOf(n));
const mark = (n, ghost, key, text) => ({ fill: fillFor(n), text: text != null ? text : labelFor(n), ghost, root: n.i === 0, key, pc: n.pc });
function rootTitle(m) { return `<span class="key">${esc(nameOf(m.notes[0]))}</span>`; }
const selText = () => S.shapeSel.map((i) => i + 1).join("+");
const fmtSec = (x) => x.toFixed(1).replace(".", ",") + " s";
// automático: em pé quando o espaço é mais alto que largo (no celular, basta não estar deitado)
function isVertical(W, H) { return S.orient === "vertical" || (S.orient === "auto" && H > W * (phone ? 0.8 : 1.15)); }

// ======================= painel lateral =======================
const chip = (act, v, label, on, extra = "") => `<button class="chip${extra}" data-act="${act}" data-v="${v}" aria-pressed="${on}">${label}</button>`;
const seg = (act, items, cur) => `<div class="seg">${items.map(([v, l, dis]) => `<button data-act="${act}" data-v="${v}" aria-pressed="${String(v) === String(cur)}"${dis ? " disabled" : ""}>${l}</button>`).join("")}</div>`;
const sw = (act, label, on) => `<label class="switch"><span>${label}</span><input type="checkbox" data-act="${act}"${on ? " checked" : ""}></label>`;

function renderSide() {
  const app = $("#app");
  const sideTab = S.tab === "scales" || S.tab === "chords";
  app.classList.toggle("no-side", !sideTab);
  document.querySelectorAll(".sec").forEach((d) => {
    d.hidden = !d.dataset.tabs.split(" ").includes(S.tab);
    d.open = !S.closed.includes(d.dataset.sec);
  });
  if (!sideTab) return;
  const inst = INSTR[S.inst];
  const m = S.tab === "chords" ? chordModel() : scaleModel();

  // instrumento
  let h = `<div class="chips">${ORDER.map((id) => chip("inst", id, INSTR[id].short, S.inst === id)).join("")}</div>`;
  h += `<div class="lbl">Modelo</div><div class="opts">${inst.models.map((x) =>
    `<button class="opt" data-act="model" data-v="${x.id}" aria-pressed="${x.id === S.model[S.inst]}"><b>${esc(x.name)}</b><small>${esc(x.d)}</small></button>`).join("")}</div>`;
  if (inst.tunings) {
    h += `<div class="lbl">Afinação</div><select data-act="tuning">${inst.tunings.map((t, i) =>
      `<option value="${i}"${i === S.tuning[S.inst] ? " selected" : ""}>${esc(t.name)} — ${t.notes.map((x) => T.pcName(mod(x, 12), false, solfa())).join(" ")}</option>`).join("")}</select>`;
  }
  $("#s-inst").innerHTML = h;
  $("#v-inst").textContent = inst.short + " · " + curModel().name;

  // tônica
  const struct = S.tab === "chords" ? m.chord : m.scale;
  const rootName = (pc) => nameOf({ ...T.chooseRoot(pc, S.spell, struct) });
  h = `<div class="roots">${Array.from({ length: 12 }, (_, pc) => chip("root", pc, rootName(pc), S.rootPc === pc, R.BLACK[pc] ? " blk" : "")).join("")}</div>`;
  h += `<div class="lbl">Teclas pretas</div>` + seg("spell", [["sharp", "Sustenido ♯"], ["auto", "Auto"], ["flat", "Bemol ♭"]], S.spell);
  h += `<p class="hint">Auto escolhe a grafia com menos acidentes (ex.: Si♭ maior em vez de Lá♯ maior).</p>`;
  $("#s-root").innerHTML = h;
  $("#v-root").textContent = nameOf(m.notes[0]);

  if (S.tab === "scales") {
    $("#s-family").innerHTML = `<div class="chips">${T.FAMILIES.map((f) => chip("family", f.id, f.name, S.family === f.id)).join("")}</div>`;
    const fam = T.FAMILIES.find((f) => f.id === S.family);
    $("#v-family").textContent = fam.name;
    const sc = m.scale;
    $("#s-scale").innerHTML = `<div class="opts">${fam.scales.map((s) =>
      `<button class="opt" data-act="scale" data-v="${s.id}" aria-pressed="${s.id === S.scale}"><b>${esc(s.name)}${s.alt ? ` <small>(${esc(s.alt)})</small>` : ""}</b><small>${s.degrees.map(T.degLabel).join(" ")}</small></button>`).join("")}</div>
      <p class="desc">${esc(sc.d)} <span style="color:var(--muted)">${sc.semis.length} notas.</span></p>`;
    $("#v-scale").textContent = sc.name;

    // desenho
    if (isOcarina()) {
      h = `<p class="hint">Ocarina de 12 furos, ${esc(curModel().name.toLowerCase())}, de ${esc(midiLabel(OC_LO))} a ${esc(midiLabel(OC_HI))}. Toque nas notas embaixo para ouvir e ver o dedilhado; "Tocar escala" mostra o dedilhado de cada nota.</p>
        <p class="hint">Furo preto = tampado, claro = aberto, metade preta = meio furo. Contorno tracejado = furo do polegar (por baixo). Os furinhos ao lado dos médios são os subfuros (Si e Lá graves). Sustenidos e subfuros podem variar um pouco conforme o fabricante.</p>`;
      $("#v-shape").textContent = "Dedilhado";
    } else if (isPiano()) {
      h = `<div class="lbl">Mostrar</div>` + seg("pianoOne", [["0", "Todas as notas"], ["1", "Uma oitava"]], S.pianoOne ? "1" : "0");
      if (S.pianoOne) h += sw("ghost", "Mostrar o resto esmaecido", S.ghost);
      $("#v-shape").textContent = S.pianoOne ? "Uma oitava" : "Todas";
    } else {
      const n = sc.semis.length;
      h = seg("shapeMode", [["all", "Braço todo"], ["pos", "Posições"], ["nps", "3 por corda", n < 7]], S.shapeMode);
      if (S.shapeMode !== "all") {
        const list = shapeList(S.shapeMode, sc);
        h += `<div class="pos-grid">${list.map((x, i) => `<button class="chip" data-act="shape" data-v="${i}" aria-pressed="${S.shapeSel.includes(i)}">${i + 1}<small>casa ${x.start}${x.copy ? "/" + (x.start + 12) : ""}</small></button>`).join("")}</div>`;
        h += `<div class="chips"><button class="chip" data-act="shapeAll">Marcar todas</button><button class="chip" data-act="shapeOne">Só uma</button></div>`;
        h += `<p class="hint">Toque em várias posições para marcar mais de uma; toque de novo para desmarcar. As setas ‹ › voltam a mostrar uma só.</p>`;
        h += sw("ghost", "Mostrar o resto da escala esmaecido", S.ghost);
        h += S.shapeMode === "pos"
          ? `<p class="hint">Cada posição começa num grau da escala na corda mais grave e cabe em 4 casas (um dedo por casa). A posição 1 começa na tônica. ${n === 5 ? "Na pentatônica são as 5 caixas clássicas; a maior usa os mesmos desenhos da menor relativa." : n === 7 ? "Nas escalas de 7 notas, 5 delas correspondem ao sistema CAGED." : ""}</p>`
          : `<p class="hint">Sempre 3 notas em cada corda: desenhos mais longos, bons para tocar rápido e subir pelo braço.</p>`;
        $("#v-shape").textContent = `${S.shapeMode === "pos" ? "Posição" : "3 por corda"} ${selText()}/${n}`;
      } else {
        h += `<p class="hint">Todas as notas da escala no braço inteiro. Escolha "Posições" para ver os desenhos (caixas).</p>`;
        $("#v-shape").textContent = "Braço todo";
      }
    }
    $("#s-shape").innerHTML = h;
  } else {
    // tipo de acorde
    $("#s-chord").innerHTML = T.CHORD_GROUPS.map((g) => `<div class="lbl">${g.name}</div><div class="chips">${g.list.map((c) =>
      chip("chord", c.id, esc(nameOf(m.notes[0]) + c.sym), S.chord === c.id)).join("")}</div>`).join("") +
      `<p class="desc"><b>${esc(nameOf(m.notes[0]) + m.chord.sym)}</b>: ${esc(m.chord.name.toLowerCase())}. Notas: ${m.chord.degrees.map(T.degLabel).join(" ")}${m.chord.opt.length ? ` (a ${m.chord.opt.map(T.degLabel).join(", ")} pode ficar de fora)` : ""}.</p>`;
    $("#v-chord").textContent = nameOf(m.notes[0]) + m.chord.sym;
  }

  // exibição
  if (S.tab === "scales") {
    h = `<div class="lbl">Dentro da bolinha</div>` + seg("label", [["note", "Nome da nota"], ["degree", "Grau"]], S.label);
  } else {
    h = `<div class="lbl">Dentro da bolinha</div>` + seg("chordLabel", [["finger", "Dedo"], ["note", "Nota"], ["degree", "Grau"]], S.chordLabel);
    if (isOcarina()) h += `<p class="hint">A ocarina toca uma nota por vez: o acorde sai como arpejo, e o dedilhado de cada nota aparece no desenho.</p>`;
    else h += `<p class="hint">Dedos: 1 indicador, 2 médio, 3 anelar, 4 mínimo${isPiano() ? " (no teclado, 1 é o polegar)" : ""}.</p>`;
  }
  h += `<div class="lbl">Nomes das notas</div>` + seg("names", [["letters", "C D E F G A B"], ["solfa", "Dó Ré Mi"]], S.names);
  h += sw("colorDeg", "Cores por grau", S.colorDeg);
  if (isFret()) {
    if (S.tab === "scales") {
      h += `<div class="lbl">Braço</div>` + seg("orient", [["auto", "Automático"], ["horizontal", "Deitado"], ["vertical", "Em pé"]], S.orient);
      h += sw("harm", "Harmônicas naturais (◇ nos trastes)", S.harm);
      if (S.harm) h += `<p class="hint">Toque bem em cima de um traste com ◇ para ouvir a harmônica: encoste o dedo de leve na corda sobre o traste, sem apertar. Casa 12 = oitava, 7 e 19 = oitava + quinta, 5 = duas oitavas, 4/9/16 = duas oitavas + terça, 3 = duas oitavas + quinta.</p>`;
    }
    h += sw("lefty", "Canhoto", S.lefty);
  }
  $("#s-view").innerHTML = h;

  // som
  $("#s-sound").innerHTML = `<div class="lbl">Duração do som</div>
    <div class="slider-row"><input type="range" data-act="sustain" min="0.2" max="8" step="0.1" value="${S.sustain}" aria-label="Duração do som"><output id="o-sustain">${fmtSec(S.sustain)}</output></div>
    <p class="hint">Por quanto tempo a corda ou tecla continua soando depois do toque. Vale também para os acordes, as escalas tocadas e as notas de referência do afinador.</p>`;
  $("#v-sound").textContent = fmtSec(S.sustain);
  $("#v-view").textContent = (S.names === "solfa" ? "Dó Ré Mi" : "C D E") + (S.lefty && isFret() ? " · canhoto" : "");
}

// ======================= escalas =======================
// Desenhos da escala; quando um desenho também começa dentro do braço uma oitava acima
// (ex.: casa 0 → 12, casa 3 → 15), ganha a cópia: aparece marcado nos dois lugares ("casa 0/12").
// até qual casa o braço vai: escolha da pessoa (por instrumento) ou automático (null)
const FRET_CHOICES = [12, 15, 17, 19, 21, 24];
const fretLimit = () => (S.fretsShown && FRET_CHOICES.includes(S.fretsShown[S.inst]) ? S.fretsShown[S.inst] : null);
function shapeList(mode, scale) {
  const lim = fretLimit();
  return T.shapes(mode, T.linearTuning(tuningNotes()), S.rootPc, scale).map((sh) => ({
    ...sh, copy: (lim ? sh.maxF + 12 <= lim : sh.minF + 12 <= INSTR[S.inst].frets) ? sh.notes.map((q) => ({ s: q.s, f: q.f + 12 })) : null,
  }));
}
let scGeo = null, scModel = null;
function renderScales() {
  const m = (scModel = scaleModel());
  const sc = m.scale;
  $("#sc-title").innerHTML = `${rootTitle(m)} ${esc(sc.name)}`;
  $("#sc-sub").textContent = sc.degrees.map(T.degLabel).join("  ") + (sc.alt ? `  ·  ${sc.alt}` : "");
  $("#sc-notes").innerHTML = m.notes.map((n) =>
    `<button class="nchip" data-act="note" data-v="${n.pc}"><i style="background:${fillFor(n)}"></i><b>${esc(nameOf(n))}</b><small>${T.degLabel(n.deg)}</small></button>`).join("");
  const nav = $("#sc-nav");
  nav.hidden = !isFret() || S.shapeMode === "all";
  $("#sc-rot").hidden = !isFret();
  if (!nav.hidden) $("#sc-navlbl").textContent = S.shapeSel.length === 1
    ? `${S.shapeMode === "pos" ? "Posição" : "3/corda"} ${S.shapeIdx + 1} de ${sc.semis.length}`
    : S.shapeSel.length === sc.semis.length ? `Todas as ${sc.semis.length}` : `${S.shapeMode === "pos" ? "Posições" : "3/corda"} ${selText()}`;
  // tamanho do instrumento (casas / oitavas): barrinha embaixo à esquerda do braço
  const foot = $("#sc-foot");
  foot.hidden = isOcarina();
  foot.innerHTML = isPiano()
    ? `<span>Oitavas</span>` + seg("pianoOct", [[1, "1"], [2, "2"], [3, "3"], [4, "4"]], S.pianoOct)
    : isFret() ? `<span>Casas</span>` + seg("fretsShown", [["auto", "Auto"], ...FRET_CHOICES.map((f) => [f, f])], fretLimit() || "auto")
      + (fretLimit() ? "" : `<small>${S.shapeMode === "all" ? `até a ${INSTR[S.inst].frets}ª` : "região do desenho marcado, com 2 casas de folga"}</small>`) : "";
  drawScaleBoard();
}

function drawScaleBoard() {
  const el = $("#sc-board"), m = scModel;
  el.classList.toggle("keys", !isFret());
  const W = el.clientWidth, H = el.clientHeight;
  if (!W || !H || !m) return;
  if (isOcarina()) {
    const marks = [];
    for (let k = OC_LO; k <= OC_HI; k++) { const n = m.byPc.get(mod(k, 12)); if (n) marks.push([k, mark(n, false, "k" + k)]); }
    if (ocCur == null) ocCur = OC_LO + mod(S.rootPc - OC_LO, 12);
    drawOcarina(el, W, H, marks, m, (g) => (scGeo = g));
    Snd.warm(soundKind(), marks.map(([k]) => k));
    return;
  }
  if (isPiano()) {
    const start = PIANO_START[S.pianoOct], end = start + 12 * S.pianoOct;
    const lo = S.pianoOne ? start + mod(S.rootPc - start, 12) : start, hi = S.pianoOne ? lo + 12 : end;
    const marks = [];
    for (let k = start; k <= end; k++) {
      const n = m.byPc.get(mod(k, 12));
      if (!n) continue;
      const ghost = k < lo || k > hi;
      if (ghost && !S.ghost) continue;
      marks.push([k, mark(n, ghost, "k" + k)]);
    }
    const r = R.piano({ W, H, start, end, marks, cLabel: (k) => midiLabel(k) });
    el.innerHTML = r.svg; scGeo = r.geo;
    Snd.warm(soundKind(), marks.map(([k]) => k));
    return;
  }
  const tun = tuningNotes(), lt = T.linearTuning(tun);
  const list = S.shapeMode === "all" ? [] : shapeList(S.shapeMode, m.scale);
  const shape = list.length > 0; // há posições marcadas: o que fica fora delas aparece esmaecido
  const inShape = shape && new Set(S.shapeSel.flatMap((i) => list[i].notes.concat(list[i].copy || []).map((q) => q.s + ":" + q.f)));
  // Casas: número escolhido = braço inteiro até ela; Auto com posições marcadas = só a região
  // do(s) desenho(s) marcado(s), com 2 casas de folga de cada lado (perto da pestana, começa na casa 0)
  let F = fretLimit() || INSTR[S.inst].frets, from = 0;
  if (!fretLimit() && list.length) {
    const sel = S.shapeSel.map((i) => list[i]);
    const lo = Math.min(...sel.map((x) => x.minF)), hi = Math.max(...sel.map((x) => x.maxF));
    from = lo - 2 <= 1 ? 0 : lo - 2;
    F = Math.min(24, hi + 2);
  }
  const marks = [];
  for (let s = 0; s < tun.length; s++) for (let f = 0; f <= F; f++) {
    const n = m.byPc.get(mod(tun[s] + f, 12));
    if (!n) continue;
    const key = s + ":" + f, ghost = !!shape && !inShape.has(key);
    if (ghost && !S.ghost) continue;
    marks.push([key, mark(n, ghost, key)]);
  }
  marks.sort((a, b) => b[1].ghost - a[1].ghost);
  const r = R.fretboard({ W, H, tuning: tun, frets: F, from, vertical: isVertical(W, H), lefty: S.lefty, marks, bass: S.inst === "baixo",
    harm: S.harm ? Object.keys(HARM).map(Number) : null,
    openNames: tun.map((t) => pcLabel(mod(t, 12), m)) });
  el.innerHTML = r.svg; scGeo = r.geo;
}

function scaleSequence() {
  const m = scModel;
  const upDown = (up) => up.concat(up.slice(0, -1).reverse());
  if (isOcarina()) {
    const r0 = OC_LO + mod(S.rootPc - OC_LO, 12), up = [];
    for (let k = r0; k <= Math.min(r0 + 12, OC_HI); k++) if (m.byPc.has(mod(k, 12))) up.push({ midi: k, key: "k" + k, voice: "oc" });
    return upDown(up);
  }
  if (isPiano()) {
    const start = PIANO_START[S.pianoOct], r0 = start + mod(S.rootPc - start, 12), up = [];
    for (let k = r0; k <= r0 + 12; k++) if (m.byPc.has(mod(k, 12))) up.push({ midi: k, key: "k" + k, voice: "k" + k });
    return upDown(up);
  }
  const tun = tuningNotes();
  const list = T.shapes(S.shapeMode === "all" ? "pos" : S.shapeMode, T.linearTuning(tun), S.rootPc, m.scale);
  let notes = S.shapeMode === "all" ? list[0].notes : list[S.shapeSel[0]].notes;
  if (S.shapeMode === "all") { // uma oitava, da tônica à tônica
    const j = notes.findIndex((q, i) => i > 0 && mod(tun[q.s] + q.f, 12) === S.rootPc);
    if (j > 0) notes = notes.slice(0, j + 1);
  } else if (S.shapeSel.length > 1) { // várias posições: todas as notas marcadas, do grave ao agudo (cada altura uma vez)
    const seen = new Map();
    for (const i of S.shapeSel) for (const q of list[i].notes) { const p = tun[q.s] + q.f; if (!seen.has(p)) seen.set(p, q); }
    notes = [...seen.entries()].sort((a, b) => a[0] - b[0]).map(([, q]) => q);
  }
  return upDown(notes.map((q) => ({ midi: tun[q.s] + q.f, key: q.s + ":" + q.f, voice: "s" + q.s })));
}

// ======================= acordes =======================
let chGeo = null, chModel = null, chVo = null, chVoKey = "";
function voicings() {
  const key = [S.inst, S.tuning[S.inst], S.rootPc, S.chord].join("|");
  if (key !== chVoKey) {
    const inst = INSTR[S.inst];
    chVo = T.chordVoicings(tuningNotes(), S.rootPc, T.CHORDS[S.chord], { rootBass: inst.rootBass, frets: inst.frets, max: 10 });
    chVoKey = key;
  }
  return chVo;
}
const curVoicing = (vo) => (S.voicing >= 0 && S.voicing < vo.list.length ? S.voicing : vo.best);

// teclado: acorde perto do Dó central, com inversões
function pianoChord(m) {
  let base = 60 + S.rootPc;
  if (base > 66) base -= 12;
  const tones = m.chord.up.map((u, i) => ({ midi: base + u, n: m.notes[i] })).sort((a, b) => a.midi - b.midi);
  const inv = Math.min(S.inversion, tones.length - 1);
  for (let i = 0; i < inv; i++) tones[i].midi += 12;
  tones.sort((a, b) => a.midi - b.midi);
  const k = tones.length;
  const fingers = k === 2 ? [1, 5] : k === 3 ? (inv === 1 ? [1, 2, 5] : [1, 3, 5]) : k === 4 ? [1, 2, 3, 5] : [1, 2, 3, 4, 5];
  tones.forEach((t, i) => (t.finger = fingers[i] || ""));
  return tones;
}

function renderChords() {
  const m = (chModel = chordModel());
  // troca rápida do que vai dentro da bolinha (dedo usado ↔ nota ↔ grau)
  $("#ch-labelseg").innerHTML = seg("chordLabel", [["finger", "Dedo"], ["note", "Nota"], ["degree", "Grau"]], S.chordLabel);
  const name = nameOf(m.notes[0]) + m.chord.sym;
  $("#ch-title").innerHTML = `<span class="key">${esc(name)}</span> <small style="font-weight:500;color:var(--muted);font-size:15px">${esc(m.chord.name)}</small>`;
  $("#ch-sub").textContent = m.chord.degrees.map(T.degLabel).join("  ");
  $("#ch-notes").innerHTML = m.notes.map((n) =>
    `<button class="nchip" data-act="note" data-v="${n.pc}"><i style="background:${fillFor(n)}"></i><b>${esc(nameOf(n))}</b><small>${T.degLabel(n.deg)}</small></button>`).join("");
  const vEl = $("#ch-voicings");
  vEl.hidden = isOcarina();
  if (isOcarina()) {
    vEl.innerHTML = "";
  } else if (isPiano()) {
    const n = m.chord.semis.length;
    const names = ["Fundamental", "1ª inversão", "2ª inversão", "3ª inversão", "4ª inversão"];
    vEl.innerHTML = names.slice(0, n).map((t, i) => `<button class="vthumb inv" data-act="inversion" data-v="${i}" aria-pressed="${i === Math.min(S.inversion, n - 1)}">${t}</button>`).join("");
  } else {
    const vo = voicings(), cur = curVoicing(vo), tun = tuningNotes();
    vEl.innerHTML = vo.list.map((v, i) => {
      const d = R.diagram({ W: 76, H: 84, tuning: tun, v, lefty: S.lefty, mini: true, dot: (s) => { const nn = m.byPc.get(mod(tun[s] + v.frets[s], 12)); return { fill: fillFor(nn), root: nn.i === 0 }; } });
      const pos = v.maxF <= 4 ? "aberto" : `casa ${v.minF}`;
      return `<button class="vthumb" data-act="voicing" data-v="${i}" aria-pressed="${i === cur}">${d.svg}<span>${pos}</span></button>`;
    }).join("");
  }
  drawChordDiagram();
}

function drawChordDiagram() {
  const el = $("#ch-diagram"), m = chModel;
  el.classList.toggle("keys", !isFret());
  const W = el.clientWidth, H = el.clientHeight;
  if (!W || !H || !m) return;
  const lbl = (n, finger) => (S.chordLabel === "finger" ? finger : S.chordLabel === "degree" ? T.degLabel(n.deg) : nameOf(n));
  if (isOcarina()) {
    const set = new Set(ocarinaChord().map((q) => q.midi));
    const marks = [];
    for (let k = OC_LO; k <= OC_HI; k++) {
      const n = m.byPc.get(mod(k, 12));
      if (n) marks.push([k, mark(n, !set.has(k), "k" + k, lbl(n, nameOf(n)))]);
    }
    if (ocCur == null) ocCur = [...set][0];
    drawOcarina(el, W, H, marks, m, (g) => (chGeo = g));
    Snd.warm(soundKind(), [...set]);
    return;
  }
  if (isPiano()) {
    const tones = pianoChord(m);
    const start = Math.floor(tones[0].midi / 12) * 12 - (tones[0].midi % 12 < 3 ? 12 : 0);
    const end = Math.max(start + 24, Math.ceil((tones[tones.length - 1].midi + 1) / 12) * 12);
    const marks = tones.map((t) => [t.midi, mark(t.n, false, "k" + t.midi, lbl(t.n, t.finger))]);
    const r = R.piano({ W, H, start, end, marks, cLabel: (k) => midiLabel(k) });
    el.innerHTML = r.svg; chGeo = r.geo;
    Snd.warm(soundKind(), tones.map((t) => t.midi));
    return;
  }
  const vo = voicings();
  if (!vo.list.length) { el.innerHTML = `<p class="empty">Não achei uma forma confortável desse acorde neste instrumento.</p>`; chGeo = null; return; }
  const v = vo.list[curVoicing(vo)], tun = tuningNotes();
  const noteAt = (s) => m.byPc.get(mod(tun[s] + v.frets[s], 12));
  const r = R.diagram({
    W, H, tuning: tun, v, lefty: S.lefty,
    dot: (s) => { const n = noteAt(s); return { fill: fillFor(n), root: n.i === 0, text: lbl(n, v.fingers[s] || "") }; },
    below: (s) => (v.frets[s] < 0 ? ["×", ""] : [nameOf(noteAt(s)), T.degLabel(noteAt(s).deg)]),
  });
  el.innerHTML = r.svg; chGeo = r.geo;
}

// ocarina toca uma nota por vez: o acorde vira arpejo a partir da tônica mais grave
function ocarinaChord() {
  const r0 = OC_LO + mod(S.rootPc - OC_LO, 12);
  return T.CHORDS[S.chord].up.slice().sort((a, b) => a - b).map((u) => r0 + u).filter((k) => k <= OC_HI)
    .map((k) => ({ midi: k, key: "k" + k, voice: "oc" }));
}
function chordNotes() {
  if (isOcarina()) return ocarinaChord();
  if (isPiano()) return pianoChord(chModel).map((t) => ({ midi: t.midi, key: "k" + t.midi, voice: "k" + t.midi }));
  const vo = voicings();
  if (!vo.list.length) return [];
  const v = vo.list[curVoicing(vo)], tun = tuningNotes(), out = [];
  v.frets.forEach((f, s) => { if (f >= 0) out.push({ midi: tun[s] + f, key: "d" + s, voice: "s" + s }); });
  return out;
}
function strum() {
  stopSeq();
  chordNotes().forEach((q, i) => {
    const delay = isOcarina() ? i * 0.22 : isPiano() ? i * 0.012 : i * 0.035;
    Snd.play(soundKind(), q.midi, q.voice, delay);
    setTimeout(() => flash($("#ch-diagram"), chGeo, q), delay * 1000);
  });
}

// ======================= busca de acordes =======================
// Digitando "A", "Am7", "Lá menor"…: o tipo mais exato primeiro, depois as variações da mesma nota
// por ordem de quão comuns são, cada uma com até 6 jeitos de fazer.
let chQuery = "", searchJob = 0;
const searchVo = new Map();
function searchVoicings(rootPc, id) {
  const inst = INSTR[S.inst], key = [S.inst, S.tuning[S.inst], rootPc, id].join("|");
  if (!searchVo.has(key)) searchVo.set(key, T.chordVoicings(tuningNotes(), rootPc, T.CHORDS[id], { rootBass: inst.rootBass, frets: inst.frets, max: 6 }).list);
  return searchVo.get(key);
}
// a busca fica numa coluna à direita do diagrama; só é remontada quando o texto ou o instrumento muda
// (tocar num resultado só troca a marcação, sem perder a rolagem)
let searchKey = "";
function renderSearch() {
  const on = chQuery.trim() !== "", box = $("#ch-results");
  box.hidden = !on; $("#ch-q-clear").hidden = !on;
  $("#ch-area").classList.toggle("searching", on);
  if (on) $("#ch-voicings").hidden = true; // as formas já aparecem na busca
  if (!on) { searchKey = ""; $("#ch-voicings").hidden = isOcarina(); return; }
  const key = [chQuery, S.inst, S.tuning[S.inst], S.names, S.lefty, S.colorDeg].join("|");
  if (key === searchKey) { markSearch(); return; }
  searchKey = key;
  const r = T.searchChords(chQuery), job = ++searchJob;
  if (!r.root) { box.innerHTML = `<p class="empty">Comece pela nota: A, Lá, C#, Sib, Ré…</p>`; return; }
  const hasExact = r.results[0].match === "exact";
  box.innerHTML = `<p class="hint">Toque num desenho para ouvir; toque no nome para abrir o acorde.${!hasExact && r.suffix ? ` Não achei o tipo "${esc(chQuery.trim())}" exato; mostrando os parecidos.` : ""}</p>`;
  let i = 0;
  const step = () => { // monta aos poucos para a digitação não travar
    if (job !== searchJob) return;
    let h = "";
    for (const x of r.results.slice(i, i + 4)) {
      const prev = r.results[r.results.indexOf(x) - 1];
      if (x.match === "other" && prev && prev.match !== "other") h += `<div class="cr-sep">Outras variações</div>`;
      h += searchSection(r.root, x);
    }
    box.insertAdjacentHTML("beforeend", h);
    markSearch();
    i += 4;
    if (i < r.results.length) setTimeout(step, 0);
  };
  box.scrollTop = 0;
  step();
}
// marca na busca a forma que está no diagrama
function markSearch() {
  let cur = "";
  if (isFret()) { const vo = voicings(); const v = vo.list[curVoicing(vo)]; cur = v ? v.frets.join(",") : ""; }
  document.querySelectorAll("#ch-results .vthumb").forEach((b) => {
    const same = +b.dataset.pc === S.rootPc && b.dataset.id === S.chord;
    const on = same && (isFret() ? b.dataset.f === cur : isPiano() ? +b.dataset.i === Math.min(S.inversion, T.CHORDS[S.chord].semis.length - 1) : true);
    b.setAttribute("aria-pressed", String(on));
  });
}
function searchSection(root, x) {
  const chord = T.CHORDS[x.id], notes = T.spellScale(root, chord), rootPc = notes[0].pc;
  const byPc = new Map(notes.map((n) => [n.pc, n]));
  const cifra = T.noteName(notes[0], false) + chord.sym;
  const pt = T.SOLFA[root.letter] + T.accStr(root.acc) + " " + chord.name.toLowerCase();
  let row;
  if (isFret()) {
    const tun = tuningNotes(), list = searchVoicings(rootPc, x.id);
    row = list.length ? `<div class="cr-row">${list.map((v, i) => {
      const d = R.diagram({ W: 84, H: 96, tuning: tun, v, lefty: S.lefty, mini: true, dot: (s) => { const n = byPc.get(mod(tun[s] + v.frets[s], 12)); return { fill: fillFor(n), root: n.i === 0 }; } });
      return `<button class="vthumb" data-act="crPlay" data-pc="${rootPc}" data-l="${root.letter}" data-a="${root.acc}" data-id="${x.id}" data-i="${i}" data-f="${v.frets.join(",")}">${d.svg}<span>${v.maxF <= 4 ? "aberto" : "casa " + v.minF}</span></button>`;
    }).join("")}</div>` : `<p class="hint">Sem forma confortável neste instrumento.</p>`;
  } else if (isPiano()) {
    const k = notes.length;
    row = `<div class="cr-row keys">${["Fundamental", "1ª inversão", "2ª inversão", "3ª inversão", "4ª inversão"].slice(0, k).map((t, inv) => {
      const tones = searchPianoTones(rootPc, chord, inv);
      const st = Math.floor(tones[0] / 12) * 12, en = Math.max(st + 24, Math.ceil((tones[tones.length - 1] + 1) / 12) * 12);
      const marks = tones.map((m) => [m, { fill: fillFor(byPc.get(mod(m, 12))), text: "", key: "k" + m }]);
      return `<button class="vthumb" data-act="crPlay" data-pc="${rootPc}" data-l="${root.letter}" data-a="${root.acc}" data-id="${x.id}" data-i="${inv}">${R.piano({ W: 150, H: 106, start: st, end: en, marks, minW: 6 }).svg}<span>${t}</span></button>`;
    }).join("")}</div>`;
  } else {
    row = `<div class="cr-row"><button class="vthumb inv" data-act="crPlay" data-pc="${rootPc}" data-l="${root.letter}" data-a="${root.acc}" data-id="${x.id}" data-i="0">▶ Arpejo: ${notes.map((n) => esc(nameOf(n))).join(" ")}</button></div>`;
  }
  return `<section class="cr ${x.match}"><div class="cr-head">
    <button class="cr-title" data-act="crOpen" data-l="${root.letter}" data-a="${root.acc}" data-id="${x.id}"><b>${esc(cifra)}</b><span>${esc(pt)}</span></button>
    ${x.match === "exact" ? `<span class="cr-tag">o que você digitou</span>` : ""}
    <small>${notes.map((n) => esc(nameOf(n))).join(" ")} · ${chord.degrees.map(T.degLabel).join(" ")}</small></div>${row}</section>`;
}
function searchPianoTones(rootPc, chord, inv) {
  let base = 60 + rootPc;
  if (base > 66) base -= 12;
  const t = chord.up.map((u) => base + u).sort((a, b) => a - b);
  for (let i = 0; i < inv; i++) t[i] += 12;
  return t.sort((a, b) => a - b);
}
let qT = null;
$("#ch-q").addEventListener("input", (e) => { chQuery = e.target.value; clearTimeout(qT); qT = setTimeout(renderSearch, 120); });
$("#ch-q").addEventListener("keydown", (e) => { if (e.key === "Escape") { e.target.value = chQuery = ""; renderSearch(); } });
$("#ch-q-clear").addEventListener("click", () => { $("#ch-q").value = chQuery = ""; renderSearch(); $("#ch-q").focus(); });

// ======================= tocar / animar =======================
// harmônicas naturais: traste → em quantas partes a corda vibra (a nota sobe 12·log2(n) semitons)
const HARM = { 12: 2, 7: 3, 19: 3, 5: 4, 4: 5, 9: 5, 16: 5, 3: 6 };
const harmMidi = (open, fret) => open + 12 * Math.log2(HARM[fret]);
function flash(el, geo, q, m) {
  const svg = el.querySelector("svg");
  if (!svg) return;
  if (q.harm) { // harmônica: acende o losango e mostra a nota que soa
    const d = svg.querySelector(`.harm[data-k="${q.key}"]`);
    if (d) { d.classList.remove("hit"); void d.getBBox(); d.classList.add("hit"); }
    const [x, y] = geo.wire(q.s, q.f);
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.innerHTML = R.ball(x, y, geo.r * 0.9, { fill: "var(--harm)", text: pcLabel(mod(Math.round(harmMidi(q.midi, q.f)), 12), m), key: "tmp", cls: "tmp" });
    svg.querySelector(".fx").appendChild(g);
    setTimeout(() => g.remove(), 950);
    return;
  }
  const ball = svg.querySelector(`.ball[data-k="${q.key}"]`);
  if (ball) { ball.classList.remove("hit"); void ball.getBBox(); ball.classList.add("hit"); }
  if (geo && geo.kind === "ocarina") ocShow(svg, q.midi);
  if (geo && (geo.kind === "piano" || geo.kind === "ocarina")) {
    const k = svg.querySelector(`[data-m="${q.midi}"]`);
    if (k) { k.classList.add("down"); setTimeout(() => k.classList.remove("down"), 220); }
  }
  if (!ball && geo && geo.kind === "fret") { // nota fora da escala: bolinha cinza que some
    const [x, y] = geo.pos(q.s, q.f);
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.innerHTML = R.ball(x, y, geo.r, { fill: "var(--muted)", text: pcLabel(mod(q.midi, 12), m), key: "tmp", cls: "tmp" });
    svg.querySelector(".fx").appendChild(g);
    setTimeout(() => g.remove(), 950);
  }
}

// ---- ocarina: desenho com o dedilhado da nota atual + faixa de notas para tocar ----
let ocCur = null;
function ocText(midi) {
  const m = S.tab === "chords" ? chModel : scModel, n = m && m.byPc.get(mod(midi, 12));
  const fing = ocFing(midi);
  const half = fing && Object.values(fing).includes(0.5);
  return { title: midiLabel(midi, m), sub: (n ? `grau ${T.degLabel(n.deg)}` : "fora da " + (S.tab === "chords" ? "harmonia" : "escala")) + (half ? " · meio furo" : "") };
}
function drawOcarina(el, W, H, marks, m, setGeo) {
  const t = ocText(ocCur);
  const r = R.ocarina({ W, H, fing: ocFing(ocCur), title: t.title, sub: t.sub,
    strip: { start: OC_LO, end: OC_HI, marks, cLabel: (k) => midiLabel(k) } });
  el.innerHTML = r.svg; setGeo(r.geo);
}
function ocShow(svg, midi) {
  ocCur = midi;
  const t = ocText(midi);
  svg.querySelector(".oc-holes").innerHTML = R.ocHoles(ocFing(midi));
  svg.querySelector(".oc-title").textContent = t.title;
  svg.querySelector(".oc-sub").textContent = t.sub;
}

let seqT = null, seqBtn = null;
function stopSeq() {
  clearTimeout(seqT); seqT = null;
  if (seqBtn) { seqBtn.classList.remove("on"); seqBtn.innerHTML = seqBtn.dataset.html; seqBtn = null; }
}
function runSeq(seq, btn, el, getGeo, gap) {
  const was = seqBtn === btn;
  stopSeq();
  if (was || !seq.length) return;
  seqBtn = btn; btn.dataset.html = btn.innerHTML; btn.classList.add("on");
  btn.innerHTML = "■ <span class=\"lbl-t\">Parar</span>";
  let i = 0;
  const step = () => {
    if (i >= seq.length) { stopSeq(); return; }
    const q = seq[i++];
    Snd.play(soundKind(), q.midi, q.voice);
    flash(el, getGeo(), q);
    seqT = setTimeout(step, i === seq.length ? 700 : gap);
  };
  step();
}

function playPc(pc) { // tocar uma nota pelo chip: acende todas as bolinhas dessa nota
  const base = baseMidi();
  const midi = base + mod(pc - base, 12);
  Snd.play(soundKind(), midi, "chip");
  const el = S.tab === "chords" ? $("#ch-diagram") : $("#sc-board");
  el.querySelectorAll(`.ball[data-pc="${pc}"]`).forEach((b) => { b.classList.remove("hit"); void b.getBBox(); b.classList.add("hit"); });
}

// toque no instrumento (arrastar = deslizar/rasgueado)
function bindTouch(el, getGeo, getModel) {
  let down = false, last = null;
  const at = (e) => {
    const svg = el.querySelector("svg");
    if (!svg) return null;
    const rc = svg.getBoundingClientRect();
    return R.hit(getGeo(), e.clientX - rc.left, e.clientY - rc.top);
  };
  const hitIt = (h) => { // ocarina: uma nota por vez; traste com ◇: harmônica
    if (h.harm) Snd.harmonic(soundKind(), harmMidi(h.midi, h.f), h.voice);
    else Snd.play(soundKind(), h.midi, isOcarina() ? "oc" : h.voice);
    flash(el, getGeo(), h, getModel());
  };
  el.addEventListener("pointerdown", (e) => {
    Snd.unlock();
    const h = at(e);
    if (!h) return;
    down = true; last = h.key; hitIt(h);
    if (!el.classList.contains("keys")) try { el.setPointerCapture(e.pointerId); } catch (err) {}
  });
  el.addEventListener("pointermove", (e) => {
    if (!down) return;
    const h = at(e);
    if (h && h.key !== last) { last = h.key; hitIt(h); }
  });
  for (const ev of ["pointerup", "pointercancel", "pointerleave"]) el.addEventListener(ev, () => { down = false; last = null; });
}

// ======================= geral =======================
function render() {
  document.querySelectorAll(".tab").forEach((t) => t.setAttribute("aria-selected", String(t.dataset.v === S.tab)));
  document.querySelectorAll(".view").forEach((v) => v.classList.toggle("on", v.dataset.view === S.tab));
  $("#app").classList.toggle("side-closed", !S.sideOpen);
  renderSide();
  if (S.tab === "scales") renderScales();
  else if (S.tab === "chords") { renderChords(); renderSearch(); }
  if (S.tab === "tuner") window.Tuner.show(tunerInfo()); else window.Tuner.hide();
  if (S.tab === "metro") window.Metro.show();
  if (S.tab === "drums") window.Drums.show(); else window.Drums.hide();
}
function tunerInfo() {
  return { inst: S.inst, kind: soundKind(), name: INSTR[S.inst].short, notes: isFret() ? tuningNotes() : null, label: (midi) => midiLabel(midi), solfa: solfa() };
}
const mobile = () => matchMedia("(max-width: 760px)").matches;

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-act]");
  if (!b || b.tagName === "INPUT" || b.tagName === "SELECT") return;
  const a = b.dataset.act, v = b.dataset.v;
  Snd.unlock();
  switch (a) {
    case "tab": stopSeq(); set({ tab: v }); break;
    case "menu": break;
    case "closeSide": $("#app").classList.remove("drawer"); break;
    case "inst": stopSeq(); set({ inst: v, voicing: -1 }); break;
    case "model": { // troca o modelo e toca a tônica para ouvir o timbre novo
      stopSeq(); set({ model: { ...S.model, [S.inst]: v } });
      const base = baseMidi();
      Snd.play(soundKind(), base + mod(S.rootPc - base, 12), "chip");
      break;
    }
    case "root": set({ rootPc: +v, voicing: -1 }); break;
    case "spell": set({ spell: v }); break;
    case "family": stopSeq(); set({ family: v, shapeIdx: 0, shapeSel: [0] }); break;
    case "scale": stopSeq(); set({ scale: v, shapeIdx: 0, shapeSel: [0] }); break;
    case "shapeMode": stopSeq(); set({ shapeMode: v, shapeIdx: 0, shapeSel: [0] }); break;
    case "shape": { // marca/desmarca (a última marcada não sai)
      stopSeq();
      const i = +v, sel = new Set(S.shapeSel);
      if (sel.has(i) && sel.size > 1) sel.delete(i); else sel.add(i);
      set({ shapeSel: [...sel], shapeIdx: sel.has(i) ? i : [...sel][0] });
      break;
    }
    case "shapeAll": stopSeq(); set({ shapeSel: T.SCALES[S.scale].semis.map((_, i) => i) }); break;
    case "shapeOne": stopSeq(); set({ shapeSel: [S.shapeIdx] }); break;
    case "prev": case "next": stepShape(a === "next" ? 1 : -1); break;
    case "pianoOct": set({ pianoOct: +v }); break;
    case "fretsShown": set({ fretsShown: { ...S.fretsShown, [S.inst]: v === "auto" ? null : +v } }); break;
    case "pianoOne": set({ pianoOne: v === "1" }); break;
    case "label": set({ label: v }); break;
    case "chordLabel": set({ chordLabel: v }); break;
    case "crPlay": case "crOpen": { // leva o acorde (e a forma) da busca para o diagrama e toca; a busca continua aberta
      const L = +b.dataset.l, A = +b.dataset.a, id = b.dataset.id;
      const patch = { rootPc: mod(T.NAT[L] + A, 12), chord: id, voicing: -1, inversion: 0, spell: A > 0 ? "sharp" : A < 0 ? "flat" : S.spell };
      if (a === "crPlay" && isPiano()) patch.inversion = +b.dataset.i;
      set(patch);
      if (a === "crPlay" && isFret()) { // acha a mesma forma na lista do diagrama
        const vo = voicings(), j = vo.list.findIndex((v) => v.frets.join(",") === b.dataset.f);
        if (j >= 0) set({ voicing: j });
      }
      Snd.unlock(); strum();
      break;
    }
    case "names": set({ names: v }); break;
    case "orient": set({ orient: v }); break;
    case "rotate": rotate(); break;
    case "full": toggleFull(); break;
    case "chord": set({ chord: v, voicing: -1, inversion: 0 }); break;
    case "voicing": set({ voicing: +v }); setTimeout(strum, 30); break;
    case "inversion": set({ inversion: +v }); setTimeout(strum, 30); break;
    case "note": playPc(+v); break;
    case "playScale": runSeq(scaleSequence(), b, $("#sc-board"), () => scGeo, 300); break;
    case "strum": strum(); break;
    case "arp": runSeq(chordNotes(), b, $("#ch-diagram"), () => chGeo, 320); break;
  }
});
$("#menu").addEventListener("click", () => {
  if (mobile()) $("#app").classList.toggle("drawer");
  else set({ sideOpen: !S.sideOpen });
});
document.addEventListener("input", (e) => {
  if (e.target.dataset.act !== "sustain") return;
  S.sustain = +e.target.value;
  Snd.setSustain(S.sustain);
  $("#o-sustain").textContent = $("#v-sound").textContent = fmtSec(S.sustain);
  save();
});
document.addEventListener("change", (e) => {
  const a = e.target.dataset.act;
  if (a === "tuning") set({ tuning: { ...S.tuning, [S.inst]: +e.target.value }, voicing: -1 });
  else if (["ghost", "colorDeg", "lefty", "harm"].includes(a)) set({ [a]: e.target.checked });
  else if (a === "sustain") { // ao soltar o slider, toca uma nota para ouvir a nova duração
    const base = baseMidi();
    Snd.play(soundKind(), base + mod(S.rootPc - base, 12), "chip");
  }
});
document.addEventListener("toggle", (e) => { // seções abertas/fechadas ficam salvas
  const d = e.target;
  if (!d.classList || !d.classList.contains("sec")) return;
  const id = d.dataset.sec, closed = new Set(S.closed);
  if (d.open) closed.delete(id); else closed.add(id);
  if (closed.size !== S.closed.length) { S.closed = [...closed]; save(); }
}, true);
// setas: volta a mostrar uma posição só, a anterior/seguinte
function stepShape(d) {
  stopSeq();
  const n = T.SCALES[S.scale].semis.length, i = mod(S.shapeIdx + d, n);
  set({ shapeIdx: i, shapeSel: [i] });
}
// gira o braço 90°: troca deitado ↔ em pé (a partir do que está na tela, mesmo no automático)
function rotate() {
  if (S.tab !== "scales" || !isFret()) return;
  const el = $("#sc-board");
  set({ orient: scGeo && scGeo.vertical ? "horizontal" : "vertical" });
  el.classList.remove("turn"); void el.offsetWidth; el.classList.add("turn");
}
// ---------- arrastar para abrir/fechar o menu ----------
// Arrastar para a direita (em qualquer lugar, não precisa ser da borda: a borda é o "voltar" do celular)
// abre o painel; para a esquerda, fecha. Fora do instrumento/bateria (lá arrastar toca notas) e de faixas
// que rolam para o lado (notas, formas, sequenciador, teclado).
let swp = null;
const noSwipe = (el) => {
  if (el.closest("input, select, textarea, .board, .diagram, .dk")) return true;
  for (let n = el; n && n !== document.body; n = n.parentElement) {
    if (n.scrollWidth > n.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(n).overflowX)) return true;
  }
  return false;
};
const sideIsOpen = () => mobile() ? $("#app").classList.contains("drawer") : S.sideOpen;
document.addEventListener("touchstart", (e) => {
  swp = null;
  if (e.touches.length !== 1 || isFull() || $("#app").classList.contains("no-side")) return;
  const t = e.touches[0], inSide = !!e.target.closest(".side");
  if (!inSide && !e.target.closest(".scrim") && noSwipe(e.target)) return;
  swp = { x: t.clientX, y: t.clientY, t: Date.now(), inSide };
}, { passive: true });
document.addEventListener("touchend", (e) => {
  if (!swp || e.changedTouches.length !== 1) return;
  const t = e.changedTouches[0], dx = t.clientX - swp.x, dy = t.clientY - swp.y, s0 = swp;
  swp = null;
  if (Date.now() - s0.t > 700 || Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
  const open = dx > 0;
  if (open === sideIsOpen() || (open && s0.inSide)) return;
  if (mobile()) $("#app").classList.toggle("drawer", open);
  else set({ sideOpen: open });
}, { passive: true });
document.addEventListener("touchcancel", () => { swp = null; }, { passive: true });

// ---------- tela cheia + tela sempre acesa ----------
// Esconde barra de cima, abas e painel (fica só a escala, o acorde, a bateria, o afinador ou o metrônomo). Onde o navegador deixa, também pede a tela
// cheia de verdade (some a barra do navegador/sistema). Enquanto estiver assim, pede para a tela não apagar.
let wake = null;
const isFull = () => $("#app").classList.contains("full");
async function keepAwake(on) {
  try {
    if (on && !wake && "wakeLock" in navigator && document.visibilityState === "visible") {
      wake = await navigator.wakeLock.request("screen");
      wake.addEventListener("release", () => { wake = null; });
    } else if (!on && wake) { const w = wake; wake = null; await w.release(); }
  } catch (err) { wake = null; } // sem suporte/bateria fraca: segue sem
}
function setFull(on) {
  if (on === isFull()) return;
  $("#app").classList.toggle("full", on);
  $("#app").classList.remove("drawer");
  document.querySelectorAll(".fullbtn").forEach((b) => {
    b.setAttribute("aria-label", on ? "Sair da tela cheia" : "Tela cheia");
    const k = b.id === "dr-full" ? "" : "tecla F ou "; // na bateria o F toca o surdo
    b.title = on ? `Sair da tela cheia (${k}Esc)` : `Tela cheia, com a tela sempre acesa (${k ? "tecla F" : "Esc sai"})`;
  });
  keepAwake(on);
  if (on && S.tab === "tuner") window.Tuner.listen(); // sem o botão do microfone na tela cheia: já liga
  if (S.tab === "tuner") window.Tuner.repaint(); // atualiza a mensagem
  const d = document, fsEl = d.fullscreenElement || d.webkitFullscreenElement;
  if (on && !fsEl) {
    const el = d.documentElement, req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (req) try { const p = req.call(el, { navigationUI: "hide" }); if (p && p.catch) p.catch(() => {}); } catch (err) {}
  } else if (!on && fsEl) {
    const ex = d.exitFullscreen || d.webkitExitFullscreen;
    if (ex) try { const p = ex.call(d); if (p && p.catch) p.catch(() => {}); } catch (err) {}
  }
}
function toggleFull() { if (["scales", "chords", "drums", "tuner", "metro"].includes(S.tab) || isFull()) setFull(!isFull()); }
// saiu da tela cheia pelo sistema (Esc, gesto de voltar): sai do modo também
for (const ev of ["fullscreenchange", "webkitfullscreenchange"]) document.addEventListener(ev, () => {
  if (!(document.fullscreenElement || document.webkitFullscreenElement)) setFull(false);
});
// o sistema solta a trava quando a aba fica escondida; ao voltar, pede de novo
document.addEventListener("visibilitychange", () => { if (!document.hidden && isFull()) keepAwake(true); });

document.addEventListener("keydown", (e) => {
  if (e.target.closest && e.target.closest("input, select, textarea")) return;
  if ((e.key === "r" || e.key === "R") && !e.ctrlKey && !e.metaKey && !e.altKey) rotate();
  if ((e.key === "f" || e.key === "F") && S.tab !== "drums" && !e.ctrlKey && !e.metaKey && !e.altKey) toggleFull(); // na bateria F é o surdo
  if (e.key === "Escape" && isFull()) setFull(false);
  if (S.tab === "scales" && S.shapeMode !== "all" && isFret() && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
    stepShape(e.key === "ArrowRight" ? 1 : -1);
  }
});

bindTouch($("#sc-board"), () => scGeo, () => scModel);
bindTouch($("#ch-diagram"), () => chGeo, () => chModel);
let rzT = null;
const ro = new ResizeObserver(() => {
  cancelAnimationFrame(rzT);
  rzT = requestAnimationFrame(() => { if (S.tab === "scales") drawScaleBoard(); else if (S.tab === "chords") drawChordDiagram(); });
});
// observa também os próprios quadros: eles mudam de tamanho quando a coluna da busca abre/fecha
for (const el of [$("main"), $("#sc-board"), $("#ch-diagram")]) ro.observe(el);
document.addEventListener("visibilitychange", () => { if (document.hidden) { stopSeq(); Snd.stopAll(); } });

window.Tuner.mount($("#tuner"));
window.Metro.mount($("#metro"));
window.Drums.mount($("#drums"));
fix();
render();

// versão nova: quando o service worker novo assume logo depois de abrir, recarrega uma vez para já mostrá-la
if ("serviceWorker" in navigator && location.protocol === "https:") {
  const had = !!navigator.serviceWorker.controller, t0 = Date.now();
  let done = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (had && !done && Date.now() - t0 < 15000) { done = true; location.reload(); }
  });
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
})();
