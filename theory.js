// Teoria: escalas, nome certo de cada nota (uma letra por grau: Fá maior tem Si♭, não Lá♯)
// e os desenhos (posições) no braço. Roda no navegador (window.Theory) e no Node (testes).
(function (G) {
"use strict";

const LETTERS = ["C", "D", "E", "F", "G", "A", "B"];
const SOLFA = ["Dó", "Ré", "Mi", "Fá", "Sol", "Lá", "Si"];
const NAT = [0, 2, 4, 5, 7, 9, 11]; // semitons das notas naturais (e dos graus da escala maior)
const mod = (a, m) => ((a % m) + m) % m;

// grau como "b3", "#4", "bb7", "5"
function parseDegree(tok) {
  const m = /^(b{1,2}|#{1,2})?(\d+)$/.exec(tok);
  if (!m) throw new Error("grau inválido: " + tok);
  const acc = !m[1] ? 0 : m[1][0] === "b" ? -m[1].length : m[1].length;
  return { n: +m[2], acc };
}
const degSemis = (d) => mod(NAT[(d.n - 1) % 7] + d.acc, 12);
const accStr = (a) => (a > 0 ? "♯".repeat(a) : "♭".repeat(-a));
const degLabel = (tok) => { const d = parseDegree(tok); return accStr(d.acc) + d.n; };
const degNum = (tok) => parseDegree(tok).n;

const FAMILIES = [
  { id: "maior", name: "Maior", scales: [
    { id: "major", name: "Maior natural", alt: "Jônio", f: "1 2 3 4 5 6 7", d: "A escala base da música ocidental: alegre e estável." },
    { id: "harmMajor", name: "Maior harmônica", f: "1 2 3 4 5 b6 7", d: "Maior com a 6ª abaixada: brilho com um toque sombrio." },
    { id: "bebopMajor", name: "Bebop maior", f: "1 2 3 4 5 #5 6 7", d: "Maior com uma nota de passagem (♯5), usada no jazz." },
  ] },
  { id: "menor", name: "Menor", scales: [
    { id: "minor", name: "Menor natural", alt: "Eólio", f: "1 2 b3 4 5 b6 b7", d: "Melancólica. É a relativa da maior: começa no 6º grau dela." },
    { id: "harmMinor", name: "Menor harmônica", f: "1 2 b3 4 5 b6 7", d: "Menor com 7ª maior: som clássico/árabe, cria o acorde dominante." },
    { id: "melMinor", name: "Menor melódica", f: "1 2 b3 4 5 6 7", d: "Menor com 6ª e 7ª maiores (forma do jazz, igual subindo e descendo)." },
    { id: "hungMinor", name: "Menor húngara", alt: "cigana", f: "1 2 b3 #4 5 b6 7", d: "Menor harmônica com ♯4: som cigano e dramático." },
  ] },
  { id: "penta", name: "Pentatônica", scales: [
    { id: "pentaMinor", name: "Pentatônica menor", f: "1 b3 4 5 b7", d: "5 notas. A mais usada em solos de rock e blues." },
    { id: "pentaMajor", name: "Pentatônica maior", f: "1 2 3 5 6", d: "5 notas, som aberto (country, pop, MPB). Mesmos desenhos da pentatônica menor relativa (3 casas abaixo)." },
    { id: "pentaSus", name: "Pentatônica suspensa", alt: "egípcia", f: "1 2 4 5 b7", d: "Sem 3ª: nem maior nem menor." },
    { id: "hirajoshi", name: "Hirajoshi", alt: "japonesa", f: "1 2 b3 5 b6", d: "Pentatônica tradicional japonesa." },
    { id: "insen", name: "In-Sen", alt: "japonesa", f: "1 b2 4 5 b7", d: "Pentatônica japonesa, sombria." },
  ] },
  { id: "blues", name: "Blues", scales: [
    { id: "bluesMinor", name: "Blues menor", f: "1 b3 4 b5 5 b7", d: "Pentatônica menor + a blue note (♭5)." },
    { id: "bluesMajor", name: "Blues maior", f: "1 2 b3 3 5 6", d: "Pentatônica maior + ♭3 de passagem." },
  ] },
  { id: "modos", name: "Modos gregos", scales: [
    { id: "ionian", name: "Jônio", alt: "= maior", f: "1 2 3 4 5 6 7", d: "1º modo: a própria escala maior." },
    { id: "dorian", name: "Dórico", f: "1 2 b3 4 5 6 b7", d: "Menor com 6ª maior: jazz, funk, Santana." },
    { id: "phrygian", name: "Frígio", f: "1 b2 b3 4 5 b6 b7", d: "Menor com ♭2: som espanhol/metal." },
    { id: "lydian", name: "Lídio", f: "1 2 3 #4 5 6 7", d: "Maior com ♯4: som de sonho, trilhas de filme." },
    { id: "mixolydian", name: "Mixolídio", f: "1 2 3 4 5 6 b7", d: "Maior com ♭7: rock, blues, baião, forró." },
    { id: "aeolian", name: "Eólio", alt: "= menor natural", f: "1 2 b3 4 5 b6 b7", d: "6º modo: a menor natural." },
    { id: "locrian", name: "Lócrio", f: "1 b2 b3 4 b5 b6 b7", d: "O mais instável: sobre acordes meio-diminutos (m7♭5)." },
  ] },
  { id: "dim", name: "Diminuta", scales: [
    { id: "dimWH", name: "Diminuta tom-semitom", f: "1 2 b3 4 b5 b6 6 7", d: "8 notas, simétrica (se repete a cada 3 casas). Sobre acordes diminutos." },
    { id: "dimHW", name: "Diminuta semitom-tom", alt: "dominante", f: "1 b2 #2 3 #4 5 6 b7", d: "8 notas, simétrica. Sobre acordes dominantes 7(♭9)." },
  ] },
  { id: "simetricas", name: "Simétricas", scales: [
    { id: "wholeTone", name: "Tons inteiros", f: "1 2 3 #4 #5 b7", d: "6 notas a um tom de distância: som de sonho/suspense." },
    { id: "augmented", name: "Aumentada", f: "1 #2 3 5 #5 7", d: "Alterna 3ª menor e semitom." },
    { id: "chromatic", name: "Cromática", f: "1 b2 2 b3 3 4 #4 5 b6 6 b7 7", d: "Todas as 12 notas." },
  ] },
  { id: "melModes", name: "Modos da menor melódica", scales: [
    { id: "dorianb2", name: "Dórico ♭2", f: "1 b2 b3 4 5 6 b7", d: "2º modo da menor melódica." },
    { id: "lydianAug", name: "Lídio aumentado", f: "1 2 3 #4 #5 6 7", d: "3º modo: sobre acordes maj7(♯5)." },
    { id: "lydianDom", name: "Lídio dominante", alt: "lídio ♭7", f: "1 2 3 #4 5 6 b7", d: "4º modo: sobre acordes 7(♯11). Som de baião nordestino." },
    { id: "mixob6", name: "Mixolídio ♭6", f: "1 2 3 4 5 b6 b7", d: "5º modo da menor melódica." },
    { id: "locrian2", name: "Lócrio ♮2", f: "1 2 b3 4 b5 b6 b7", d: "6º modo: sobre acordes m7(♭5)." },
    { id: "altered", name: "Alterada", alt: "superlócrio", f: "1 b2 b3 b4 b5 b6 b7", d: "7º modo: sobre dominantes alterados (7♯9, 7♭13…)." },
  ] },
  { id: "harmModes", name: "Modos da menor harmônica", scales: [
    { id: "locrian6", name: "Lócrio ♮6", f: "1 b2 b3 4 b5 6 b7", d: "2º modo da menor harmônica." },
    { id: "ionianAug", name: "Jônio ♯5", f: "1 2 3 4 #5 6 7", d: "3º modo da menor harmônica." },
    { id: "dorian4", name: "Dórico ♯4", alt: "romena", f: "1 2 b3 #4 5 6 b7", d: "4º modo: som do leste europeu." },
    { id: "phrygDom", name: "Frígio dominante", alt: "espanhola", f: "1 b2 3 4 5 b6 b7", d: "5º modo: flamenco, música árabe, metal." },
    { id: "lydian2", name: "Lídio ♯2", f: "1 #2 3 #4 5 6 7", d: "6º modo da menor harmônica." },
    { id: "superLocBb7", name: "Superlócrio ♭♭7", f: "1 b2 b3 b4 b5 b6 bb7", d: "7º modo: sobre acordes diminutos." },
  ] },
  { id: "outras", name: "Outras", scales: [
    { id: "doubleHarm", name: "Dupla harmônica", alt: "árabe/bizantina", f: "1 b2 3 4 5 b6 7", d: "Dois intervalos de 1 tom e meio: som do Oriente Médio." },
    { id: "napMinor", name: "Napolitana menor", f: "1 b2 b3 4 5 b6 7", d: "Menor harmônica com ♭2." },
    { id: "napMajor", name: "Napolitana maior", f: "1 b2 b3 4 5 6 7", d: "Menor melódica com ♭2." },
    { id: "persian", name: "Persa", f: "1 b2 3 4 b5 b6 7", d: "Som persa/oriental." },
    { id: "bebopDom", name: "Bebop dominante", f: "1 2 3 4 5 6 b7 7", d: "Mixolídio + 7ª maior de passagem (jazz)." },
    { id: "bebopDorian", name: "Bebop dórico", f: "1 2 b3 3 4 5 6 b7", d: "Dórico + 3ª maior de passagem (jazz)." },
    { id: "enigmatic", name: "Enigmática", f: "1 b2 3 #4 #5 #6 7", d: "Escala de Verdi, bem incomum." },
  ] },
];

const SCALES = {};
for (const fam of FAMILIES) for (const s of fam.scales) {
  s.family = fam.id;
  s.degrees = s.f.split(" ");
  s.semis = s.degrees.map((t) => degSemis(parseDegree(t)));
  SCALES[s.id] = s;
}

// nomes das notas da escala, com a letra certa para cada grau
function spellScale(root, scale) {
  const rootPc = mod(NAT[root.letter] + root.acc, 12);
  return scale.degrees.map((tok, i) => {
    const d = parseDegree(tok);
    const letter = mod(root.letter + d.n - 1, 7);
    const pc = mod(rootPc + scale.semis[i], 12);
    let acc = mod(pc - NAT[letter], 12);
    if (acc > 6) acc -= 12;
    return { i, pc, letter, acc, deg: tok, semis: scale.semis[i] };
  });
}
const spellCost = (notes) => notes.reduce((c, n) => c + Math.abs(n.acc) + (Math.abs(n.acc) > 1 ? 4 : 0), 0);

// tônica: tecla branca é sempre natural; tecla preta com ♯, ♭ ou "auto" (a grafia com menos acidentes)
function chooseRoot(pc, pref, scale) {
  const nat = NAT.indexOf(pc);
  if (nat >= 0) return { letter: nat, acc: 0 };
  const sharp = { letter: NAT.indexOf(pc - 1), acc: 1 };
  const flat = { letter: NAT.indexOf(mod(pc + 1, 12)), acc: -1 };
  if (pref === "sharp") return sharp;
  if (pref === "flat") return flat;
  return spellCost(spellScale(flat, scale)) < spellCost(spellScale(sharp, scale)) ? flat : sharp;
}

const noteName = (n, solfa) => (solfa ? SOLFA : LETTERS)[n.letter] + accStr(n.acc);

// nome de uma nota fora da escala
function pcName(pc, flats, solfa) {
  const nat = NAT.indexOf(pc);
  const n = nat >= 0 ? { letter: nat, acc: 0 }
    : flats ? { letter: NAT.indexOf(mod(pc + 1, 12)), acc: -1 } : { letter: NAT.indexOf(pc - 1), acc: 1 };
  return noteName(n, solfa);
}

// ---- desenhos no braço ----
// Afinação "linear" (cada corda mais aguda que a anterior): no ukulele (Sol agudo) a corda Sol desce
// uma oitava só para o cálculo; as casas são as mesmas.
function linearTuning(t) {
  const r = t.slice();
  for (let i = r.length - 2; i >= 0; i--) while (r[i] >= r[i + 1]) r[i] -= 12;
  return r;
}

// Posição (caixa): começa no grau escolhido na corda mais grave e vai subindo nota a nota;
// passa para a corda seguinte quando a nota sairia da janela de 4 casas (início..início+3).
// Na pentatônica isso dá exatamente as 5 caixas clássicas; na blues, as caixas com a ♭5.
function positionShape(lt, pcSet, start, span = 3) {
  const notes = [];
  let s = 0;
  const max = start + span;
  for (let p = lt[0] + start; p < lt[0] + start + 120; p++) {
    if (!pcSet.has(mod(p, 12))) continue;
    while (s < lt.length && p - lt[s] > max) s++;
    if (s >= lt.length) break;
    if (p - lt[s] >= 0) notes.push({ s, f: p - lt[s] });
  }
  return notes;
}

// 3 notas por corda
function npsShape(lt, pcSet, start, per = 3) {
  const notes = [];
  let s = 0, k = 0;
  for (let p = lt[0] + start; s < lt.length; p++) {
    if (!pcSet.has(mod(p, 12))) continue;
    notes.push({ s, f: p - lt[s] });
    if (++k === per) { k = 0; s++; }
  }
  return notes;
}

// um desenho por grau da escala; o 1º começa na tônica, na corda mais grave
function shapes(mode, lt, rootPc, scale) {
  const pcSet = new Set(scale.semis.map((x) => mod(rootPc + x, 12)));
  return scale.semis.map((x, i) => {
    const start = mod(rootPc + x - lt[0], 12);
    let notes = mode === "nps" ? npsShape(lt, pcSet, start) : positionShape(lt, pcSet, start);
    if (Math.min(...notes.map((q) => q.f)) >= 12) notes = notes.map((q) => ({ s: q.s, f: q.f - 12 }));
    return { degree: i, start: notes[0].f, notes, minF: Math.min(...notes.map((q) => q.f)), maxF: Math.max(...notes.map((q) => q.f)) };
  });
}

// ---- acordes ----
// opt: graus que podem faltar (a 5ª quase sempre). Cifra no estilo brasileiro (7M, °, m7(♭5)).
const CHORD_GROUPS = [
  { name: "Tríades", list: [
    { id: "M", sym: "", name: "Maior", f: "1 3 5" },
    { id: "m", sym: "m", name: "Menor", f: "1 b3 5" },
    { id: "dim", sym: "°", name: "Diminuto", f: "1 b3 b5" },
    { id: "aug", sym: "+", name: "Aumentado", f: "1 3 #5" },
    { id: "sus2", sym: "sus2", name: "Com 2ª suspensa", f: "1 2 5" },
    { id: "sus4", sym: "sus4", name: "Com 4ª suspensa", f: "1 4 5" },
    { id: "5", sym: "5", name: "Power chord (quinta)", f: "1 5", power: true },
  ] },
  { name: "Tétrades", list: [
    { id: "7", sym: "7", name: "Com sétima", f: "1 3 5 b7", opt: ["5"] },
    { id: "maj7", sym: "7M", name: "Com sétima maior", f: "1 3 5 7", opt: ["5"] },
    { id: "m7", sym: "m7", name: "Menor com sétima", f: "1 b3 5 b7", opt: ["5"] },
    { id: "mMaj7", sym: "m7M", name: "Menor com sétima maior", f: "1 b3 5 7", opt: ["5"] },
    { id: "m7b5", sym: "m7(♭5)", name: "Meio-diminuto", f: "1 b3 b5 b7" },
    { id: "dim7", sym: "°7", name: "Diminuto com sétima", f: "1 b3 b5 bb7" },
    { id: "7sus4", sym: "7sus4", name: "Com sétima e 4ª suspensa", f: "1 4 5 b7", opt: ["5"] },
    { id: "6", sym: "6", name: "Com sexta", f: "1 3 5 6", opt: ["5"] },
    { id: "m6", sym: "m6", name: "Menor com sexta", f: "1 b3 5 6", opt: ["5"] },
    { id: "7s5", sym: "7(♯5)", name: "Com sétima e 5ª aumentada", f: "1 3 #5 b7" },
  ] },
  { name: "Com tensões", list: [
    { id: "add9", sym: "add9", name: "Com nona adicionada", f: "1 3 5 9", opt: ["5"] },
    { id: "madd9", sym: "m(add9)", name: "Menor com nona adicionada", f: "1 b3 5 9", opt: ["5"] },
    { id: "9", sym: "7(9)", name: "Com sétima e nona", f: "1 3 5 b7 9", opt: ["5"] },
    { id: "m9", sym: "m7(9)", name: "Menor com sétima e nona", f: "1 b3 5 b7 9", opt: ["5"] },
    { id: "maj9", sym: "7M(9)", name: "Com sétima maior e nona", f: "1 3 5 7 9", opt: ["5"] },
    { id: "69", sym: "6(9)", name: "Com sexta e nona", f: "1 3 5 6 9", opt: ["5"] },
    { id: "7b9", sym: "7(♭9)", name: "Com sétima e nona menor", f: "1 3 5 b7 b9", opt: ["5"] },
    { id: "7s9", sym: "7(♯9)", name: "Com sétima e nona aumentada", f: "1 3 5 b7 #9", opt: ["5"] },
    { id: "13", sym: "7(13)", name: "Com sétima e 13ª", f: "1 3 5 b7 13", opt: ["5"] },
  ] },
];
const CHORDS = {};
for (const g of CHORD_GROUPS) for (const c of g.list) {
  c.degrees = c.f.split(" ");
  c.semis = c.degrees.map((t) => degSemis(parseDegree(t)));
  c.up = c.degrees.map((t) => { const d = parseDegree(t); return degSemis(d) + (d.n >= 8 ? 12 : 0); }); // altura real (9ª = 14)
  c.opt = c.opt || [];
  CHORDS[c.id] = c;
}

// ---- busca de acordes pelo nome digitado ----
// Ordem de "quão comum" é cada tipo (para a lista de variações) e os jeitos de escrever cada um
// (já normalizados: sem espaços/parênteses, ♯→#, ♭→b, palavras sem acento e minúsculas).
// Convenção brasileira: "A9" e "A2" = A(add9); "A7(9)" = com sétima e nona; "Am9" = Am(add9).
const CHORD_ORDER = ["M", "m", "7", "m7", "maj7", "sus4", "sus2", "6", "m6", "add9", "9", "dim", "m7b5", "dim7",
  "aug", "7sus4", "madd9", "m9", "maj9", "5", "69", "mMaj7", "7b9", "7s9", "13", "7s5"];
const CHORD_ALIASES = {
  M: ["", "M", "maior", "maj"], m: ["m", "min", "menor", "-"], dim: ["°", "o", "dim", "diminuto"],
  aug: ["+", "aug", "aum", "aumentado", "#5", "+5"], sus2: ["sus2"], sus4: ["sus4", "sus", "4"], 5: ["5", "power"],
  7: ["7", "comsetima", "setima", "dom7"], maj7: ["7M", "maj7", "M7", "7+", "Δ", "Δ7", "7maior", "maior7", "comsetimamaior"],
  m7: ["m7", "min7", "-7", "menor7", "menorcomsetima"], mMaj7: ["m7M", "mM7", "mmaj7", "-7M", "m7maior"],
  m7b5: ["m7b5", "ø", "ø7", "-7b5", "meiodiminuto"], dim7: ["°7", "o7", "dim7", "diminutocomsetima"],
  "7sus4": ["7sus4", "7sus", "sus7", "74"], 6: ["6", "comsexta", "sexta"], m6: ["m6", "-6", "menorcomsexta"],
  "7s5": ["7#5", "7+5", "7aug", "+7", "aug7"], add9: ["add9", "9", "2", "add2"], madd9: ["madd9", "m9", "m2", "madd2"],
  9: ["79", "7/9", "9dom"], m9: ["m79", "m7/9", "min9"], maj9: ["7M9", "maj9", "M9", "7M/9"], 69: ["69", "6/9"],
  "7b9": ["7b9", "7-9"], "7s9": ["7#9", "7+9"], 13: ["713", "13", "7/13"],
};
const stripAcc = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "");
const normSuffix = (s) => {
  s = s.replace(/♯/g, "#").replace(/♭/g, "b").replace(/º/g, "°").replace(/[()\s]/g, "");
  s = s.replace(/\/[A-Ga-g][#b]?$/, ""); // baixo invertido (C/E): ignora o baixo
  return stripAcc(s).replace(/[A-Za-z]{2,}/g, (w) => w.toLowerCase());
};
const SOLFA_ROOT = [["do", 0], ["re", 1], ["mi", 2], ["fa", 3], ["sol", 4], ["la", 5], ["si", 6]];
// "Am7", "C#m7(b5)", "Lá menor", "sol 7" → { root: {letter, acc}, suffix: "m7b5" } (root null se não achar a nota)
function parseChordQuery(text) {
  let t = (text || "").trim().replace(/♯/g, "#").replace(/♭/g, "b");
  if (!t) return { root: null, suffix: "" };
  let letter = -1, len = 0;
  const low = stripAcc(t).toLowerCase();
  for (const [w, L] of SOLFA_ROOT) if (low.startsWith(w)) { letter = L; len = w.length; break; }
  if (letter < 0 && /^[A-Ga-g]/.test(t)) { letter = LETTERS.indexOf(t[0].toUpperCase()); len = 1; }
  if (letter < 0) return { root: null, suffix: "" };
  let rest = t.slice(len), acc = 0;
  const am = /^\s*(sustenido|bemol|##|#|bb|b)/i.exec(rest);
  if (am) {
    const a = am[1].toLowerCase();
    acc = a === "##" ? 2 : a === "#" || a === "sustenido" ? 1 : a === "bb" ? -2 : -1;
    rest = rest.slice(am[0].length);
  }
  return { root: { letter, acc }, suffix: normSuffix(rest) };
}
// lista de tipos para a busca: o exato primeiro, depois os que começam com o que foi digitado,
// depois o resto, cada grupo pela ordem de quão comum é
function searchChords(text) {
  const { root, suffix } = parseChordQuery(text);
  if (!root) return { root: null, results: [] };
  const rank = (id) => CHORD_ORDER.indexOf(id);
  const exact = [], prefix = [], other = [];
  for (const id of CHORD_ORDER) {
    const al = CHORD_ALIASES[id];
    if (al.includes(suffix)) exact.push(id);
    // começo de palavra (maior, menor…) só conta a partir de 2 letras: "m" é menor, não o começo de "maior"
    else if (suffix && al.some((a) => a.startsWith(suffix) && (suffix.length >= 2 || !/^[a-z]{3,}/.test(a)))) prefix.push(id);
    else other.push(id);
  }
  const by = (a, b) => rank(a) - rank(b);
  return { root, suffix, results: [...exact.sort(by).map((id) => ({ id, match: "exact" })),
    ...prefix.sort(by).map((id) => ({ id, match: "prefix" })), ...other.sort(by).map((id) => ({ id, match: "other" }))] };
}

// dedos: primeiro tenta um dedo por nota (ordem casa→corda, cada dedo na sua casa ou depois);
// se faltar dedo, pestana com o indicador na menor casa
function fingering(frets) {
  const fr = [];
  frets.forEach((f, s) => { if (f > 0) fr.push({ s, f }); });
  const fingers = frets.map(() => 0);
  if (!fr.length) return { fingers, barre: null };
  const min = Math.min(...fr.map((x) => x.f));
  // share: notas na mesma casa em cordas vizinhas podem usar o mesmo dedo (mini-pestana)
  const assign = (list, first, share) => {
    let prev = first - 1, last = null;
    for (const x of list.sort((a, b) => a.f - b.f || a.s - b.s)) {
      if (share && last && last.f === x.f && last.s === x.s - 1) { fingers[x.s] = prev; last = x; continue; }
      const fi = Math.max(prev + 1, x.f - min + 1);
      if (fi > 4) return false;
      fingers[x.s] = fi; prev = fi; last = x;
    }
    return true;
  };
  if (assign(fr.slice(), 1, false)) return { fingers, barre: null };
  const atMin = fr.filter((x) => x.f === min);
  if (atMin.length < 2) return null;
  const lo = atMin[0].s, hi = atMin[atMin.length - 1].s;
  for (let s = lo; s <= hi; s++) if (frets[s] < min) return null; // corda solta/abafada no meio da pestana
  fingers.fill(0);
  frets.forEach((f, s) => { if (f === min && s >= lo && s <= hi) fingers[s] = 1; });
  if (!assign(fr.filter((x) => x.f > min), 2, false) && !assign(fr.filter((x) => x.f > min), 2, true)) return null;
  return { fingers, barre: { fret: min, from: lo, to: hi } };
}

// procura formas do acorde no braço: janelas de 4 casas, cordas abafadas só nas pontas,
// todas as notas obrigatórias presentes e (no violão/baixo) a tônica no baixo
function chordVoicings(tuning, rootPc, chord, opts = {}) {
  const n = tuning.length, maxFret = opts.frets || 15, rootBass = opts.rootBass !== false;
  const pcs = chord.semis.map((x) => mod(rootPc + x, 12));
  const tones = new Set(pcs);
  const req = pcs.filter((_, i) => !chord.opt.includes(chord.degrees[i]));
  const minStrings = chord.power ? 2 : n >= 6 ? 4 : 3;
  const found = new Map();
  const cur = new Array(n);
  const evaluate = () => {
    const snd = [];
    for (let s = 0; s < n; s++) if (cur[s] >= 0) snd.push(s);
    if (snd.length < minStrings || snd[snd.length - 1] - snd[0] + 1 !== snd.length) return; // abafadas só nas pontas
    const have = new Set(snd.map((s) => mod(tuning[s] + cur[s], 12)));
    for (const p of req) if (!have.has(p)) return;
    let low = snd[0];
    for (const s of snd) if (tuning[s] + cur[s] < tuning[low] + cur[low]) low = s;
    const bassRoot = mod(tuning[low] + cur[low], 12) === rootPc;
    if (rootBass && !bassRoot) return;
    const key = cur.join(",");
    if (found.has(key)) return;
    const fg = fingering(cur);
    if (!fg) return;
    const fretted = snd.filter((s) => cur[s] > 0).map((s) => cur[s]);
    const minF = fretted.length ? Math.min(...fretted) : 0, maxF = fretted.length ? Math.max(...fretted) : 0;
    const opens = snd.filter((s) => cur[s] === 0).length;
    const lowMutes = snd[0], highMutes = n - 1 - snd[snd.length - 1];
    // corda solta ajuda perto da pestana do braço; lá em cima vira um salto estranho
    let score = have.size * 1.2 + snd.length * 0.6 + opens * (maxF <= 4 ? 0.9 : -1.5) - (maxF - minF) * 0.5 - minF * 0.12
      - (fg.barre ? 1.2 : 0) - new Set(fg.fingers.filter((x) => x)).size * 0.25;
    score -= chord.power ? highMutes * 0.2 + lowMutes * 0.6 : lowMutes * 0.6 + highMutes * 2.5;
    if (!rootBass && bassRoot) score += 1.5;
    if (chord.power && have.size === 2) score += 1;
    found.set(key, { frets: cur.slice(), fingers: fg.fingers, barre: fg.barre, minF, maxF, score, bassRoot });
  };
  const rec = (s, base) => {
    if (s === n) { evaluate(); return; }
    cur[s] = -1; rec(s + 1, base);
    if (tones.has(mod(tuning[s], 12))) { cur[s] = 0; rec(s + 1, base); }
    for (let f = base; f <= base + 3 && f <= maxFret; f++) if (tones.has(mod(tuning[s] + f, 12))) { cur[s] = f; rec(s + 1, base); }
  };
  for (let base = 1; base <= maxFret - 3; base++) rec(0, base);
  // melhor forma de cada região do braço, depois as melhores no geral, em ordem de casa
  const best = new Map();
  for (const v of found.values()) {
    const region = v.maxF <= 4 ? 0 : v.minF;
    const b = best.get(region);
    if (!b || v.score > b.score) best.set(region, v);
  }
  let list = [...best.values()].sort((a, b) => b.score - a.score);
  if (list.filter((v) => v.score > 0).length >= 3) list = list.filter((v) => v.score > 0); // descarta formas esquisitas
  list = list.slice(0, opts.max || 10);
  const top = list[0];
  list.sort((a, b) => (a.maxF <= 4 ? 0 : a.minF) - (b.maxF <= 4 ? 0 : b.minF));
  return { list, best: list.indexOf(top) };
}

// ---- ocarina de 12 furos em Dó (alto C), extensão Lá4–Fá6 ----
// Furos de cima: L1–L4 (mão esquerda, indicador→mínimo), R1–R4 (mão direita); subfuros LS/RS
// (ao lado dos médios); LT/RT polegares (por baixo). 1 = tampado, 0.5 = meio furo, 0 = aberto.
// Naturais: tudo tampado = Dó5 e vai abrindo na ordem abaixo. Sustenidos: meio furo no próximo.
// Os subfuros (Si4 e Lá4) e os sustenidos variam um pouco entre fabricantes.
const OC_HOLES = ["L1", "L2", "L3", "L4", "R1", "R2", "R3", "R4", "LS", "RS", "LT", "RT"];
const OC_OPEN = ["R4", "R3", "R2", "R1", "L4", "L3", "L2", "L1", "LT", "RT"];
const OC_RANGE = [69, 89];
const OC_NAT = { 72: 0, 74: 1, 76: 2, 77: 3, 79: 4, 81: 5, 83: 6, 84: 7, 86: 8, 88: 9, 89: 10 };
function ocarinaFingering(midi) {
  if (midi < OC_RANGE[0] || midi > OC_RANGE[1]) return null;
  const f = {};
  for (const h of OC_HOLES) f[h] = 1;
  f.LS = 0; f.RS = 0;
  if (midi < 72) { // abaixo do Dó: subfuros
    f.RS = 1;
    if (midi === 70) f.LS = 0.5;
    if (midi === 69) f.LS = 1;
    return f;
  }
  let open = OC_NAT[midi], half = false;
  if (open === undefined) { open = OC_NAT[midi - 1]; half = true; }
  for (let i = 0; i < open; i++) f[OC_OPEN[i]] = 0;
  if (half) f[OC_OPEN[open]] = 0.5;
  return f;
}

const Theory = { LETTERS, SOLFA, NAT, FAMILIES, SCALES, CHORD_GROUPS, CHORDS, mod, parseDegree, degLabel, degNum, accStr,
  spellScale, chooseRoot, noteName, pcName, linearTuning, positionShape, npsShape, shapes, fingering, chordVoicings, parseChordQuery, searchChords, CHORD_ORDER, OC_HOLES, OC_RANGE, ocarinaFingering };
if (typeof module !== "undefined" && module.exports) module.exports = Theory;
else G.Theory = Theory;
})(typeof window !== "undefined" ? window : globalThis);
