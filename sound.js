// Sons sintetizados na hora (nada de arquivos de áudio). Cada modelo de instrumento tem seu timbre:
// - cordas: Karplus-Strong (ruído num laço de atraso que vai perdendo os agudos, como uma corda pinçada).
//   O brilho do ataque, o ponto onde a corda é tocada, quanto tempo ela soa e o "corpo" (filtros) mudam
//   por modelo. Guitarras simulam o captador (posição na corda) e o amplificador (saturação + caixa).
// - piano: soma de harmônicos que decaem (os agudos mais rápido), com pares de cordas levemente desafinados;
// - piano elétrico: síntese FM (som de "tine"); órgão: registros somados; sintetizador: dente de serra com filtro;
// - ocarina: tom quase puro com sopro e vibrato; metrônomo: estalos curtos.
"use strict";
window.Sound = (() => {
  let ctx = null, out = null;
  const chains = {}, cache = new Map(), voices = new Map();
  let sustain = 2.5; // segundos que a nota continua soando (slider "Duração do som")

  // peak: [freq, ganho dB, Q] (ressonância do corpo); pickup: posição do captador (fração da corda);
  // drive: saturação do amplificador; cab: filtro da caixa; double: "12" (cordas em pares) ou "oct" (oitava junto)
  const P = {
    // violão
    nylon:    { type: "pluck", bright: 0.35, pos: 0.2, t60: 3.0, lp: 3800, peak: [200, 4, 1.1] },
    flamenco: { type: "pluck", bright: 0.62, pos: 0.14, t60: 1.7, lp: 5400, peak: [230, 3, 1.2], peak2: [2500, 2, 1] },
    folk:     { type: "pluck", bright: 0.8, pos: 0.14, t60: 4.0, lp: 7500, peak: [180, 3, 1], peak2: [2800, 2, 1] },
    jumbo:    { type: "pluck", bright: 0.72, pos: 0.16, t60: 4.6, lp: 6200, peak: [105, 6, 0.9], peak2: [2400, 1.5, 1] },
    doze:     { type: "pluck", bright: 0.8, pos: 0.14, t60: 4.0, lp: 7800, peak: [170, 3, 1], peak2: [3200, 2, 1], double: "12", gain: 0.8 },
    // guitarra
    strat:    { type: "pluck", bright: 0.9, pos: 0.13, t60: 5.0, lp: 6000, pickup: 0.11, peak: [3000, 4, 1.4], gain: 0.9 },
    tele:     { type: "pluck", bright: 1.0, pos: 0.1, t60: 4.5, lp: 7500, pickup: 0.06, peak: [4000, 5, 1.8], gain: 0.85 },
    lespaul:  { type: "pluck", bright: 0.8, pos: 0.15, t60: 6.0, lp: 3200, lpQ: 1.2, pickup: 0.2, peak: [260, 3, 1], drive: 1.8, cab: 4500 },
    semi:     { type: "pluck", bright: 0.45, pos: 0.22, t60: 4.0, lp: 1900, pickup: 0.25, peak: [180, 3, 1] },
    drive:    { type: "pluck", bright: 0.9, pos: 0.12, t60: 7.0, lp: 5000, pickup: 0.12, peak: [700, 4, 1], drive: 14, cab: 3600, gain: 0.4 },
    // ukulele / cavaquinho
    soprano:  { type: "pluck", bright: 0.6, pos: 0.2, t60: 1.0, lp: 5500, peak: [420, 3, 1.2] },
    concert:  { type: "pluck", bright: 0.58, pos: 0.2, t60: 1.3, lp: 5200, peak: [330, 3, 1.1] },
    tenor:    { type: "pluck", bright: 0.55, pos: 0.2, t60: 1.8, lp: 5000, peak: [250, 4, 1] },
    cavaco:   { type: "pluck", bright: 0.85, pos: 0.12, t60: 1.3, lp: 7500, peak: [380, 2, 1.2] },
    banjo:    { type: "pluck", bright: 1.0, pos: 0.08, t60: 0.75, lp: 8500, peak: [1200, 7, 1.5], gain: 0.8 },
    // baixo
    jazzbass: { type: "pluck", bright: 0.45, pos: 0.2, t60: 3.0, lp: 2600, pickup: 0.12, peak: [800, 3, 1] },
    pbass:    { type: "pluck", bright: 0.35, pos: 0.25, t60: 2.6, lp: 1700, pickup: 0.2, peak: [100, 5, 1] },
    palheta:  { type: "pluck", bright: 0.8, pos: 0.1, t60: 3.0, lp: 3500, pickup: 0.1, peak: [1200, 4, 1.2] },
    slap:     { type: "pluck", bright: 1.0, pos: 0.05, t60: 2.0, lp: 6000, pickup: 0.08, peak: [2500, 6, 1], peak2: [80, 4, 1], gain: 0.85 },
    fretless: { type: "pluck", bright: 0.4, pos: 0.2, t60: 4.0, lp: 900, lpQ: 4.5, pickup: 0.14 },
    upright:  { type: "pluck", bright: 0.3, pos: 0.3, t60: 1.4, lp: 1200, peak: [90, 6, 1] },
    // teclado
    grand:    { type: "piano", detune: 0.0007, bright: 2600, B: 0.0003, decay: 1 },
    armario:  { type: "piano", detune: 0.0016, bright: 1800, B: 0.0005, decay: 1.35, lp: 6000 },
    epiano:   { type: "epiano", lp: 7000, gain: 0.9 },
    organ:    { type: "organ", lp: 6000, gain: 0.45 },
    harpsi:   { type: "pluck", bright: 1.0, pos: 0.07, t60: 2.5, lp: 9000, peak: [2000, 3, 1], double: "oct", gain: 0.8 },
    synth:    { type: "synth", lp: 9000, gain: 0.5 },
    // ocarina
    ocAlto:    { type: "ocarina", air: 0.12, h2: 0.06, h3: 0.035, gain: 0.5 },
    ocSoprano: { type: "ocarina", air: 0.09, h2: 0.09, h3: 0.05, gain: 0.45 },
    ocBass:    { type: "ocarina", air: 0.18, h2: 0.04, h3: 0.02, gain: 0.55 },
  };
  const preset = (kind) => P[kind] || P.nylon;
  const freq = (midi, a4 = 440) => a4 * Math.pow(2, (midi - 69) / 12);

  function init() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14; comp.ratio.value = 4;
      out = ctx.createGain(); out.gain.value = 0.8;
      out.connect(comp); comp.connect(ctx.destination);
    }
    if (ctx.state !== "running") ctx.resume().catch(() => {});
    return ctx;
  }
  // iOS só libera o áudio depois de um toque: toca um silêncio no primeiro toque
  function unlock() {
    if (!init()) return;
    const b = ctx.createBuffer(1, 1, ctx.sampleRate), s = ctx.createBufferSource();
    s.buffer = b; s.connect(ctx.destination); s.start();
  }

  // filtros do "corpo"/captador → amplificador (se houver) → volume
  function chain(kind) {
    if (chains[kind]) return chains[kind];
    const p = preset(kind);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.value = p.lp || 9000; lp.Q.value = p.lpQ || 0.5;
    let last = lp;
    for (const pk of [p.peak, p.peak2]) {
      if (!pk) continue;
      const f = ctx.createBiquadFilter();
      f.type = "peaking"; f.frequency.value = pk[0]; f.gain.value = pk[1]; f.Q.value = pk[2];
      last.connect(f); last = f;
    }
    if (p.drive) {
      const sh = ctx.createWaveShaper(), n = 2048, curve = new Float32Array(n), k = p.drive;
      for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; curve[i] = Math.tanh(k * x) / Math.tanh(k); }
      sh.curve = curve; sh.oversample = "2x";
      const cab = ctx.createBiquadFilter();
      cab.type = "lowpass"; cab.frequency.value = p.cab || 5000; cab.Q.value = 0.8;
      last.connect(sh); sh.connect(cab); last = cab;
    }
    const trim = ctx.createGain();
    trim.gain.value = p.gain || 1;
    last.connect(trim); trim.connect(out);
    return (chains[kind] = lp);
  }

  function pluckData(sr, f, p, dur, t60) {
    const Pn = Math.max(2, Math.floor(sr / f - 0.5));
    const rate = f / (sr / (Pn + 0.5)); // corrige a afinação do laço de tamanho inteiro
    const len = Math.floor(sr * dur), data = new Float32Array(len), d = new Float32Array(Pn);
    let lp = 0;
    for (let i = 0; i < Pn; i++) { lp += p.bright * (Math.random() * 2 - 1 - lp); d[i] = lp; }
    const q = Math.max(1, Math.round(Pn * p.pos)), e = d.slice(); // posição do dedo/palheta na corda
    let mean = 0;
    for (let i = 0; i < Pn; i++) { d[i] = e[i] - 0.95 * e[(i - q + Pn) % Pn]; mean += d[i]; }
    mean /= Pn;
    for (let i = 0; i < Pn; i++) d[i] -= mean;
    const rho = Math.pow(0.001, 1 / (f * t60));
    let j = 0;
    for (let i = 0; i < len; i++) {
      const k = j + 1 === Pn ? 0 : j + 1, y = d[j];
      data[i] = y; d[j] = rho * 0.5 * (y + d[k]); j = k;
    }
    if (p.pickup) { // captador magnético: "ouve" a corda num ponto, o que cancela alguns harmônicos
      const dd = Math.max(1, Math.round(Pn * p.pickup));
      for (let i = len - 1; i >= dd; i--) data[i] -= data[i - dd];
    }
    return { data, rate };
  }

  // dur: tamanho do som; slow > 1 faz os harmônicos morrerem mais devagar (nota segurada)
  function pianoData(sr, f, dur, slow, p) {
    const len = Math.floor(sr * dur), data = new Float32Array(len);
    for (let k = 1; k <= 16; k++) {
      const fk = k * f * Math.sqrt(1 + p.B * k * k);
      if (fk > sr * 0.42) break;
      const amp = Math.pow(k, -1.1) * Math.exp(-(k - 1) * f / p.bright);
      const d1 = (1.1 + 0.4 * k) * Math.pow(f / 261.6, 0.55) * p.decay / slow, d2 = d1 * 0.16;
      for (const det of [-p.detune, p.detune]) {
        const w = 2 * Math.PI * fk * (1 + det) / sr, c = Math.cos(w), s = Math.sin(w);
        let re = Math.cos(k), im = Math.sin(k), a1 = amp * 0.3, a2 = amp * 0.2;
        const e1 = Math.exp(-d1 / sr), e2 = Math.exp(-d2 / sr);
        for (let i = 0; i < len; i++) {
          data[i] += (a1 + a2) * im;
          const r2 = re * c - im * s; im = re * s + im * c; re = r2;
          a1 *= e1; a2 *= e2;
        }
      }
    }
    let lp = 0; // martelo: ruído curtinho
    const hn = Math.floor(sr * 0.012);
    for (let i = 0; i < hn; i++) { lp += 0.3 * (Math.random() * 2 - 1 - lp); data[i] += lp * 0.25 * (1 - i / hn); }
    return { data, rate: 1 };
  }

  // piano elétrico (tipo Rhodes): FM com índice que cai rápido + "tine" agudo no ataque
  function epianoData(sr, f, dur, slow) {
    const len = Math.floor(sr * dur), data = new Float32Array(len), w = 2 * Math.PI * f;
    const tine = f * 14 < sr * 0.4, dec = (0.5 + f / 1400) / slow;
    for (let i = 0; i < len; i++) {
      const t = i / sr, I = 1.8 * Math.exp(-t * 2.5) + 0.25;
      const env = Math.exp(-t * dec) * Math.min(1, t / 0.003);
      let y = Math.sin(w * t + I * Math.sin(w * t));
      if (tine) y += 0.12 * Math.sin(w * 14.02 * t) * Math.exp(-t * 30);
      data[i] = env * y;
    }
    return { data, rate: 1 };
  }

  // órgão: registros (16', 8', 4', 2 2/3', 2', 1 1/3'), som constante, "clique" da tecla e leve vibrato.
  // Um ciclo da forma de onda vai numa tabela (bem mais rápido que somar senos a cada amostra).
  function organData(sr, f, dur) {
    const len = Math.floor(sr * dur), data = new Float32Array(len);
    const bars = [[1, 0.5], [2, 1], [4, 0.55], [6, 0.35], [8, 0.25], [12, 0.15]]; // em múltiplos de f/2
    const N = 4096, tab = new Float32Array(N + 1);
    for (const [r, a] of bars) if ((f / 2) * r < sr * 0.45) for (let i = 0; i <= N; i++) tab[i] += a * Math.sin(2 * Math.PI * r * i / N);
    let ph = 0;
    const inc = (f / 2) * N / sr;
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      ph += inc * (1 + 0.0025 * Math.sin(2 * Math.PI * 6.5 * t));
      if (ph >= N) ph -= N;
      const k = ph | 0, fr = ph - k;
      data[i] = (tab[k] + (tab[k + 1] - tab[k]) * fr) * Math.min(1, t / 0.008) * (1 + 0.06 * Math.sin(2 * Math.PI * 5.8 * t));
    }
    for (let i = 0; i < Math.floor(sr * 0.005); i++) data[i] += (Math.random() * 2 - 1) * 0.3 * (1 - i / (sr * 0.005));
    return { data, rate: 1 };
  }

  // sintetizador: dois dentes de serra levemente desafinados passando por um filtro que vai fechando
  function synthData(sr, f, dur) {
    const len = Math.floor(sr * dur), data = new Float32Array(len);
    const H = Math.max(1, Math.min(24, Math.floor(sr * 0.45 / f)));
    for (const det of [-0.004, 0.004]) {
      for (let k = 1; k <= H; k++) {
        const w = 2 * Math.PI * f * k * (1 + det) / sr, c = Math.cos(w), s = Math.sin(w);
        let re = 1, im = 0, g = 0;
        for (let i = 0; i < len; i++) {
          if ((i & 127) === 0) { const fc = 600 + 4500 * Math.exp(-(i / sr) * 3); g = (1 / k) / Math.sqrt(1 + Math.pow((k * f) / fc, 4)); }
          data[i] += g * im;
          const r2 = re * c - im * s; im = re * s + im * c; re = r2;
        }
      }
    }
    for (let i = 0; i < len; i++) { const t = i / sr; data[i] *= Math.min(1, t / 0.01) * (0.7 + 0.3 * Math.exp(-t * 4)); }
    return { data, rate: 1 };
  }

  // ocarina: tom quase puro (poucos harmônicos), ataque de sopro, vibrato que entra devagar e ar
  function ocarinaData(sr, f, dur, p) {
    const len = Math.floor(sr * dur), data = new Float32Array(len);
    let ph = 0, lp = 0;
    const att = 0.04 * sr;
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const vib = 1 + 0.0035 * Math.min(1, Math.max(0, (t - 0.25) / 0.4)) * Math.sin(2 * Math.PI * 5.2 * t);
      ph += 2 * Math.PI * f * vib / sr;
      const env = i < att ? (i / att) * (1.1 - 0.1 * i / att) : 1;
      lp += 0.08 * (Math.random() * 2 - 1 - lp);
      const air = lp * (i < att * 2 ? p.air * 5 : p.air);
      data[i] = env * (Math.sin(ph) + p.h2 * Math.sin(2 * ph) + p.h3 * Math.sin(3 * ph) + air);
    }
    return { data, rate: 1 };
  }

  function finish(o, sr) {
    const d = o.data;
    let peak = 0;
    for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (a > peak) peak = a; }
    const g = peak ? 0.55 / peak : 1, att = Math.floor(sr * 0.002), rel = Math.floor(sr * 0.08);
    for (let i = 0; i < d.length; i++) {
      let e = g;
      if (i < att) e *= i / att;
      if (i > d.length - rel) e *= (d.length - i) / rel;
      d[i] *= e;
    }
    const buf = ctx.createBuffer(1, d.length, sr);
    buf.getChannelData(0).set(d);
    return { buf, rate: o.rate };
  }

  // o som é gerado com o tamanho da duração escolhida; para durações longas a corda/piano
  // perde energia mais devagar, para soar até o fim em vez de só ficar em silêncio
  const durKey = () => Math.round((sustain + 0.3) * 10) / 10;
  function buffer(kind, midi) {
    const dur = durKey(), key = kind + midi + "@" + dur;
    let b = cache.get(key);
    if (!b) {
      const sr = ctx.sampleRate, f = freq(midi), p = preset(kind), slow = Math.max(1, sustain / 2.5);
      const o = p.type === "piano" ? pianoData(sr, f, dur, slow, p)
        : p.type === "epiano" ? epianoData(sr, f, dur, slow)
        : p.type === "organ" ? organData(sr, f, dur)
        : p.type === "synth" ? synthData(sr, f, dur)
        : p.type === "ocarina" ? ocarinaData(sr, f, dur, p)
        : pluckData(sr, f, p, dur, Math.max(p.t60, sustain * 1.2));
      b = finish(o, sr);
      cache.set(key, b);
      if (cache.size > 90) cache.delete(cache.keys().next().value); // não acumular memória
    }
    return b;
  }
  function setSustain(sec) { sustain = Math.max(0.2, Math.min(8, sec)); }

  function startSrc(kind, midi, t, gain, rateMul) {
    const b = buffer(kind, midi);
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = b.buf; src.playbackRate.value = b.rate * rateMul; g.gain.value = gain;
    src.connect(g); g.connect(chain(kind)); src.start(t);
    g.gain.setValueAtTime(gain, t + sustain); // solta a nota ao fim da duração escolhida
    g.gain.setTargetAtTime(0, t + sustain, 0.06);
    src.stop(t + sustain + 0.4);
    return { src, g };
  }

  // voice: uma corda/tecla só toca uma nota por vez (tocar de novo corta a anterior)
  function play(kind, midi, voice, delay = 0, gain = 1) {
    if (!init()) return;
    const t = ctx.currentTime + 0.005 + delay, p = preset(kind);
    const old = voice && voices.get(voice);
    if (old) for (const v of old) { v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0, t, 0.012); try { v.src.stop(t + 0.12); } catch (e) {} }
    const srcs = [startSrc(kind, midi, t, gain, 1)];
    // violão de 12 cordas: graves com corda uma oitava acima, agudos com corda dobrada; cravo: oitava junto
    if (p.double === "12") srcs.push(startSrc(kind, midi < 55 ? midi + 12 : midi, t + 0.012, gain * 0.55, 1.003));
    if (p.double === "oct" && midi + 12 <= 108) srcs.push(startSrc(kind, midi + 12, t, gain * 0.4, 1));
    if (voice) {
      voices.set(voice, srcs);
      srcs[0].src.onended = () => { if (voices.get(voice) === srcs) voices.delete(voice); };
    }
  }
  // harmônica natural: a corda vibra em partes iguais (ponto de toque no meio do laço = só
  // harmônicos ímpares do novo modo), som mais puro e "de sino" que a nota presa; midi pode ser fracionário
  function harmonic(kind, midi, voice) {
    if (!init()) return;
    const p = preset(kind);
    if (p.type !== "pluck") { play(kind, Math.round(midi), voice); return; }
    const dur = durKey(), key = kind + "~h" + midi.toFixed(3) + "@" + dur;
    let b = cache.get(key);
    if (!b) {
      const hp = { ...p, bright: Math.min(p.bright, 0.16), pos: 0.5, pickup: 0 };
      b = finish(pluckData(ctx.sampleRate, freq(midi), hp, dur, Math.max(p.t60 * 1.4, sustain * 1.2)), ctx.sampleRate);
      cache.set(key, b);
      if (cache.size > 90) cache.delete(cache.keys().next().value);
    }
    const t = ctx.currentTime + 0.005;
    const old = voice && voices.get(voice);
    if (old) for (const v of old) { v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0, t, 0.012); try { v.src.stop(t + 0.12); } catch (e) {} }
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = b.buf; src.playbackRate.value = b.rate; g.gain.value = 0.8;
    src.connect(g); g.connect(chain(kind)); src.start(t);
    g.gain.setValueAtTime(0.8, t + sustain); g.gain.setTargetAtTime(0, t + sustain, 0.06); src.stop(t + sustain + 0.4);
    if (voice) voices.set(voice, [{ src, g }]);
  }
  function stopAll() {
    if (!ctx) return;
    for (const list of voices.values()) for (const v of list) {
      v.g.gain.cancelScheduledValues(ctx.currentTime);
      v.g.gain.setTargetAtTime(0, ctx.currentTime, 0.02);
      try { v.src.stop(ctx.currentTime + 0.15); } catch (e) {}
    }
    voices.clear();
  }
  // gera os sons de antemão (aos poucos, para não travar)
  function warm(kind, midis) {
    if (!ctx) return;
    const dur = durKey();
    const list = midis.filter((m) => !cache.has(kind + m + "@" + dur));
    const step = () => { const m = list.shift(); if (m === undefined) return; buffer(kind, m); setTimeout(step, 15); };
    setTimeout(step, 50);
  }

  // metrônomo: estalo agendado em `time` (relógio do áudio)
  function click(time, level, type) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    // level: 2 = 1º tempo, 1 = início de grupo, 0 = tempo comum, -1 = subdivisão
    const f = [760, 1050, 1320, 1760][level + 1], v = [0.3, 0.65, 0.8, 1][level + 1];
    o.type = type === "beep" ? "square" : "sine";
    o.frequency.setValueAtTime(type === "wood" ? f * 0.7 : f, time);
    if (type === "wood") o.frequency.exponentialRampToValueAtTime(f * 0.45, time + 0.03);
    const len = type === "beep" ? 0.07 : 0.035;
    g.gain.setValueAtTime(0, time);
    g.gain.linearRampToValueAtTime(v * (type === "beep" ? 0.35 : 0.9), time + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0008, time + len);
    o.connect(g); g.connect(out);
    o.start(time); o.stop(time + len + 0.02);
  }

  // ======================= bateria =======================
  // Cada peça é sintetizada uma vez: tambores = seno com a afinação caindo + ruído filtrado;
  // pratos = vários osciladores "metálicos" (frequências fora de série harmônica) + ruído agudo.
  function biquad(d, sr, type, f0, Q) { // filtro (receitas RBJ), no próprio array
    const w = 2 * Math.PI * f0 / sr, cw = Math.cos(w), al = Math.sin(w) / (2 * Q);
    let b0, b1, b2;
    if (type === "lp") { b0 = (1 - cw) / 2; b1 = 1 - cw; b2 = b0; }
    else if (type === "hp") { b0 = (1 + cw) / 2; b1 = -(1 + cw); b2 = b0; }
    else { b0 = al; b1 = 0; b2 = -al; }
    const a0 = 1 + al, a1 = -2 * cw, a2 = 1 - al;
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < d.length; i++) {
      const x = d[i], y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
      x2 = x1; x1 = x; y2 = y1; y1 = y; d[i] = y;
    }
    return d;
  }
  const noiseArr = (n) => { const d = new Float32Array(n); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return d; };
  const METAL = [205.3, 304.4, 369.6, 522.7, 540, 800]; // razões "metálicas" (estilo bateria eletrônica clássica)
  function metal(sr, len, mul) {
    const d = new Float32Array(len);
    for (const f of METAL) { const p = sr / (f * mul); for (let i = 0; i < len; i++) d[i] += (i % p) < p / 2 ? 1 : -1; }
    return d;
  }
  // Kits: mesmos "moldes" das peças, com afinação, duração e timbre diferentes.
  // kick: kf/ks/kr = frequência final/queda/velocidade da queda, kd = decaimento, kc = estalo do batedor, kl = duração
  // snare: shp = corte do ruído (esteira), sn/snd = ruído e decaimento, st1/st2/sto = tons do corpo, sl = duração
  // hm/hhp/hd = chimbal (metal, brilho, decaimento), tf/td/tsw/tn = tons (afinações, sustentação, queda, ataque)
  // cm/cd/cl = ataque (prato), rf/rd = condução; lp/crush/drive = filtro, "bits" e saturação no fim
  const KIT_BASE = { kf: 48, ks: 110, kr: 32, kd: 7, kc: 0.35, kl: 0.5, shp: 1200, sn: 0.75, snd: 15, st1: 185, st2: 330, sto: 1, sl: 0.32, brush: false,
    hm: 1.9, hhp: 7000, hd: 1, tf: [200, 150, 98], td: 1, tsw: 0.12, tn: 0.5, cm: 3.1, cd: 1.6, cl: 2.6, rf: 1, rd: 1, lp: 0, crush: 0, drive: 0 };
  const JAZZ = { kf: 66, ks: 45, kr: 25, kd: 8, kc: 0.15, kl: 0.45, shp: 2200, sn: 0.55, snd: 19, st1: 245, st2: 410, tf: [270, 205, 145], td: 0.85, tsw: 0.2, hm: 1.6, cm: 2.5, rd: 0.75, rf: 0.85 };
  const KITS = {
    acustica: { name: "Acústica" },
    rock: { name: "Rock (pesada)", kf: 52, ks: 150, kr: 40, kd: 6, kc: 0.6, kl: 0.6, shp: 900, sn: 0.9, snd: 10, st1: 200, sl: 0.45, tf: [165, 125, 82], td: 0.75, cd: 1.2, cl: 3.2, drive: 1.6 },
    jazz: { name: "Jazz", ...JAZZ },
    vassoura: { name: "Jazz (vassourinha)", ...JAZZ, brush: true, hd: 1.3, kc: 0.05 },
    e808: { name: "Eletrônica 808", kf: 49, ks: 70, kr: 22, kd: 2, kc: 0.05, kl: 1.5, shp: 1800, sn: 0.6, snd: 16, st1: 175, st2: 325, sto: 1.6, sl: 0.3, tf: [190, 140, 95], td: 0.6, tsw: 0.25, tn: 0 },
    e909: { name: "Eletrônica 909", kf: 52, ks: 240, kr: 48, kd: 5.5, kc: 0.55, kl: 0.55, shp: 1400, sn: 1.05, snd: 13, st1: 195, sl: 0.35, drive: 1.3, tf: [210, 160, 110], tsw: 0.15 },
    lofi: { name: "Lo-fi", lp: 3800, crush: 6, drive: 1.4, kd: 8, snd: 18 },
  };
  function drumData(name, sr, K) {
    const L = (s) => Math.floor(sr * s);
    let d;
    if (name === "kick") {
      d = new Float32Array(L(K.kl));
      let ph = 0;
      const click = biquad(noiseArr(L(0.01)), sr, "lp", 3000, 0.7);
      for (let i = 0; i < d.length; i++) {
        const t = i / sr;
        ph += 2 * Math.PI * (K.kf + K.ks * Math.exp(-t * K.kr)) / sr;
        d[i] = Math.sin(ph) * Math.exp(-t * K.kd) + (i < click.length ? click[i] * K.kc * (1 - i / click.length) : 0);
      }
    } else if (name === "snare" && K.brush) { // vassourinha: um "chiado" que cresce e some, quase sem corpo
      d = biquad(biquad(noiseArr(L(0.5)), sr, "bp", 3200, 0.6), sr, "lp", 6000, 0.7);
      for (let i = 0; i < d.length; i++) {
        const t = i / sr, env = t < 0.03 ? t / 0.03 : Math.exp(-(t - 0.03) * 7);
        d[i] = d[i] * env + 0.12 * Math.sin(2 * Math.PI * K.st1 * t) * Math.exp(-t * 25);
      }
    } else if (name === "snare") {
      d = biquad(noiseArr(L(K.sl)), sr, "hp", K.shp, 0.7);
      for (let i = 0; i < d.length; i++) {
        const t = i / sr;
        d[i] = d[i] * K.sn * Math.exp(-t * K.snd) + K.sto * (0.5 * Math.sin(2 * Math.PI * K.st1 * t) * Math.exp(-t * 22) + 0.28 * Math.sin(2 * Math.PI * K.st2 * t) * Math.exp(-t * 28));
      }
    } else if (name === "rim") { // aro (cross-stick): estalo de madeira
      d = biquad(noiseArr(L(0.12)), sr, "bp", 2400, 3);
      for (let i = 0; i < d.length; i++) {
        const t = i / sr;
        d[i] = d[i] * 1.6 * Math.exp(-t * 70) + 0.5 * Math.sin(2 * Math.PI * 1650 * t) * Math.exp(-t * 55) + 0.45 * Math.sin(2 * Math.PI * 440 * t) * Math.exp(-t * 45);
      }
    } else if (name === "hhc" || name === "hho" || name === "hhp") {
      const len = name === "hho" ? 0.9 : name === "hhc" ? 0.16 : 0.1, dec = (name === "hho" ? 4.5 : name === "hhc" ? 55 : 80) * K.hd;
      d = biquad(biquad(metal(sr, L(len), K.hm), sr, "hp", K.hhp, 0.7), sr, "bp", 10000, 0.8);
      const nz = biquad(noiseArr(d.length), sr, "hp", 8000, 0.7);
      for (let i = 0; i < d.length; i++) d[i] = (d[i] + nz[i] * 0.4) * Math.exp(-(i / sr) * dec);
    } else if (name === "tom1" || name === "tom2" || name === "floor" || name === "tom3" || name === "floor2") {
      const k = { tom1: 0, tom2: 1, floor: 2, tom3: 3, floor2: 4 }[name];
      // tom 3: entre o tom 2 e o surdo; surdo 2: abaixo do surdo
      const f0 = k === 3 ? Math.sqrt(K.tf[1] * K.tf[2]) : k === 4 ? K.tf[2] * 0.8 : K.tf[k], dec = [7, 6, 4.5, 5.2, 4][k] * K.td;
      d = new Float32Array(L(0.8 / Math.min(1, K.td)));
      let ph = 0;
      const nz = biquad(noiseArr(L(0.03)), sr, "bp", f0 * 6, 1);
      for (let i = 0; i < d.length; i++) {
        const t = i / sr;
        ph += 2 * Math.PI * f0 * (1 + K.tsw * Math.exp(-t * 18)) / sr;
        d[i] = Math.sin(ph) * Math.exp(-t * dec) + (i < nz.length ? nz[i] * K.tn * (1 - i / nz.length) : 0);
      }
    } else if (name === "crash") {
      d = biquad(metal(sr, L(K.cl), K.cm), sr, "hp", 4000, 0.7);
      const nz = biquad(noiseArr(d.length), sr, "hp", 3500, 0.7);
      for (let i = 0; i < d.length; i++) { const t = i / sr; d[i] = (d[i] * 0.35 + nz[i]) * Math.exp(-t * K.cd) * Math.min(1, t / 0.002); }
    } else if (name === "splash") { // prato pequeno: brilhante e curto
      d = biquad(metal(sr, L(K.cl * 0.4), K.cm * 1.35), sr, "hp", 5000, 0.7);
      const nz = biquad(noiseArr(d.length), sr, "hp", 4500, 0.7);
      for (let i = 0; i < d.length; i++) { const t = i / sr; d[i] = (d[i] * 0.35 + nz[i]) * Math.exp(-t * K.cd * 3.2) * Math.min(1, t / 0.002); }
    } else if (name === "china") { // prato "sujo", meio rasgado
      d = biquad(metal(sr, L(K.cl * 0.6), K.cm * 0.8), sr, "bp", 3000, 0.9);
      const nz = biquad(noiseArr(d.length), sr, "bp", 4000, 0.8);
      for (let i = 0; i < d.length; i++) { const t = i / sr; d[i] = Math.tanh((d[i] * 0.5 + nz[i]) * 3) * Math.exp(-t * K.cd * 2) * Math.min(1, t / 0.002); }
    } else if (name === "cowbell") { // duas ondas quadradas, como a clássica das baterias eletrônicas
      d = new Float32Array(L(0.4));
      const p1 = sr / (562 * K.rf), p2 = sr / (845 * K.rf);
      for (let i = 0; i < d.length; i++) d[i] = ((i % p1) < p1 / 2 ? 1 : -1) + ((i % p2) < p2 / 2 ? 0.8 : -0.8);
      biquad(d, sr, "bp", 900, 1.4);
      for (let i = 0; i < d.length; i++) { const t = i / sr; d[i] *= t < 0.006 ? 1 : 0.35 + 0.65 * Math.exp(-(t - 0.006) * 60), d[i] *= Math.exp(-t * 9); }
    } else if (name === "ride" || name === "bell") {
      const bell = name === "bell";
      const parts = bell ? [[740, 1], [1110, 0.7], [1550, 0.5], [2230, 0.35], [3010, 0.2]] : [[3150, 0.5], [3720, 0.45], [4480, 0.4], [5230, 0.3], [6310, 0.25], [520, 0.15]];
      d = new Float32Array(L(bell ? 1.8 : 2.2));
      const nz = biquad(noiseArr(d.length), sr, "hp", 6000, 0.7);
      for (let i = 0; i < d.length; i++) {
        const t = i / sr;
        let y = 0;
        for (const [f, a] of parts) y += a * Math.sin(2 * Math.PI * f * K.rf * t);
        d[i] = y * Math.exp(-t * (bell ? 2.2 : 1.7) * K.rd) + nz[i] * (bell ? 0.15 : 0.35) * Math.exp(-t * 9);
      }
    } else return null;
    if (K.lp) biquad(d, sr, "lp", K.lp, 0.7);
    return d;
  }
  const DRUM_LEVEL = { kick: 1, snare: 0.85, rim: 0.6, hhc: 0.42, hho: 0.42, hhp: 0.32, tom1: 0.8, tom2: 0.8, floor: 0.85, crash: 0.5, ride: 0.42, bell: 0.5, splash: 0.45, china: 0.45, tom3: 0.8, cowbell: 0.45, floor2: 0.85 };
  const drumCache = {};
  let drumBus = null, hhOpen = null;
  function drumBuffer(name, kit) {
    if (!KITS[kit]) kit = "acustica";
    const id = kit + ":" + name;
    if (drumCache[id]) return drumCache[id];
    const K = { ...KIT_BASE, ...KITS[kit] }, sr = ctx.sampleRate, d = drumData(name, sr, K);
    if (!d) return null;
    let peak = 0;
    for (let i = 0; i < d.length; i++) peak = Math.max(peak, Math.abs(d[i]));
    if (peak) for (let i = 0; i < d.length; i++) d[i] /= peak;
    if (K.drive) { const n = Math.tanh(K.drive); for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i] * K.drive) / n; } // saturação
    if (K.crush) { // menos "bits" e amostras repetidas: som de sampler antigo
      const q = 2 ** K.crush, hold = 3;
      for (let i = 0; i < d.length; i++) d[i] = i % hold ? d[i - (i % hold)] : Math.round(d[i] * q) / q;
    }
    const g = 0.7 * DRUM_LEVEL[name], rel = Math.floor(sr * 0.02);
    for (let i = 0; i < d.length; i++) d[i] *= g * (i > d.length - rel ? (d.length - i) / rel : 1);
    const buf = ctx.createBuffer(1, d.length, sr);
    buf.getChannelData(0).set(d);
    return (drumCache[id] = buf);
  }
  // ambiente (reverberação): resposta de sala sintetizada = ruído que decai, um pouco abafado
  const ROOMS = { seco: null, sala: [0.7, 0.25], palco: [2.2, 0.32] };
  let room = "seco", conv = null, wet = null;
  function setDrumRoom(id) { if (id in ROOMS) room = id; applyRoom(); }
  function applyRoom() {
    if (!ctx || !drumBus) return;
    // cria um reverb novo a cada troca (alguns navegadores não deixam trocar o "buffer" de um que já existe)
    if (conv) { try { drumBus.disconnect(conv); } catch (e) {} conv.disconnect(); conv = null; }
    const R = ROOMS[room];
    if (!R) return;
    if (!wet) { wet = ctx.createGain(); wet.connect(out); }
    const sr = ctx.sampleRate, n = Math.floor(sr * R[0]), pre = Math.floor(sr * 0.012), ir = ctx.createBuffer(2, n + pre, sr);
    for (let c = 0; c < 2; c++) {
      const d = biquad(noiseArr(n), sr, "lp", 5500, 0.7), ch = ir.getChannelData(c);
      for (let i = 0; i < n; i++) ch[pre + i] = d[i] * Math.exp((-6.9 * i) / n);
    }
    conv = ctx.createConvolver(); conv.buffer = ir; wet.gain.value = R[1];
    drumBus.connect(conv); conv.connect(wet);
  }
  // toca uma peça; when = tempo do relógio do áudio (0 = agora); pan: -1 esquerda … 1 direita; kit = som (ver KITS)
  function drum(name, when = 0, gain = 1, pan = 0, kit = "acustica") {
    if (!init()) return;
    if (!drumBus) { drumBus = ctx.createGain(); drumBus.gain.value = 0.9; drumBus.connect(out); applyRoom(); }
    const buf = drumBuffer(name, kit);
    if (!buf) return;
    const t = Math.max(when, ctx.currentTime + 0.003);
    if ((name === "hhc" || name === "hhp") && hhOpen) { // chimbal fechando corta o aberto
      hhOpen.g.gain.setTargetAtTime(0, t, 0.015); try { hhOpen.src.stop(t + 0.1); } catch (e) {}
      hhOpen = null;
    }
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = buf; g.gain.value = gain;
    src.connect(g);
    if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(drumBus); }
    else g.connect(drumBus);
    src.start(t);
    if (name === "hho") hhOpen = { src, g };
  }
  function warmDrums(pairs) { // [[peça, kit], …]: prepara os sons aos poucos para não engasgar
    if (!ctx) return;
    const list = pairs.filter(([n, k]) => !drumCache[k + ":" + n]);
    const step = () => { const p = list.shift(); if (!p) return; drumBuffer(p[0], p[1]); setTimeout(step, 10); };
    setTimeout(step, 30);
  }

  return { init, unlock, play, harmonic, stopAll, warm, click, freq, setSustain, drum, warmDrums, setDrumRoom,
    drumKits: () => Object.entries(KITS).map(([id, k]) => [id, k.name]), has: (k) => !!P[k], get ctx() { return ctx; } };
})();
