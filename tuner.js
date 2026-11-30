// Afinador cromático: ouve o microfone e acha a frequência com o algoritmo YIN
// (compara o som com ele mesmo atrasado; o atraso em que mais se parece é o período da nota).
"use strict";
window.Tuner = (() => {
  const KEY = "scaleHelper.tuner";
  let st = { a4: 440, mode: "strings" };
  try { Object.assign(st, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };

  let root, info = null, visible = false;
  let stream = null, src = null, an = null, buf = null, timer = null, raf = 0;
  let hist = [], lastHeard = 0, needle = 0, needleTarget = 0, cur = null, noise = 0, work = null;

  const NAMES = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
  const SOLF = ["Dó", "Dó♯", "Ré", "Ré♯", "Mi", "Fá", "Fá♯", "Sol", "Sol♯", "Lá", "Lá♯", "Si"];
  const noteName = (m) => (info && info.solfa ? SOLF : NAMES)[((m % 12) + 12) % 12];
  const octave = (m) => Math.floor(m / 12) - 1;

  function mount(el) {
    root = el;
    const ticks = [];
    for (let c = -50; c <= 50; c += 5) {
      const a = (c / 50) * 60 * Math.PI / 180, big = c % 25 === 0;
      const r1 = big ? 112 : 118, r2 = 128;
      ticks.push(`<line class="tick${big ? " big" : ""}" x1="${150 + r1 * Math.sin(a)}" y1="${150 - r1 * Math.cos(a)}" x2="${150 + r2 * Math.sin(a)}" y2="${150 - r2 * Math.cos(a)}"/>`);
      if (big) ticks.push(`<text x="${150 + 100 * Math.sin(a)}" y="${150 - 100 * Math.cos(a) + 4}">${c > 0 ? "+" + c : c}</text>`);
    }
    const z = (5 / 50) * 60 * Math.PI / 180;
    root.innerHTML = `
      <div class="card tn-main">
        <div class="tn-note" id="tn-note">—</div>
        <div class="tn-hz" id="tn-hz">&nbsp;</div>
        <svg class="tn-gauge" id="tn-gauge" viewBox="0 10 300 160">
          <path class="zone" d="M150 150 L${150 - 130 * Math.sin(z)} ${150 - 130 * Math.cos(z)} A130 130 0 0 1 ${150 + 130 * Math.sin(z)} ${150 - 130 * Math.cos(z)} Z"/>
          ${ticks.join("")}
          <line class="needle" id="tn-needle" x1="150" y1="150" x2="150" y2="34"/>
          <circle class="hub" cx="150" cy="150" r="7"/>
        </svg>
        <div class="tn-msg" id="tn-msg">Ligue o microfone e toque uma corda</div>
      </div>
      <div class="card">
        <div class="row" style="margin-bottom:12px"><div class="seg" id="tn-mode" style="width:100%;max-width:340px"></div></div>
        <div class="tn-strings" id="tn-strings"></div>
        <p class="hint" style="text-align:center;margin-top:10px" id="tn-hint">Toque num botão para ouvir a nota de referência.</p>
      </div>
      <div class="row">
        <button class="big-btn" id="tn-go">🎤 Ligar microfone</button>
        <div class="stepper"><button id="tn-down">−</button><span id="tn-a4"></span><button id="tn-up">+</button></div>
      </div>
      <p class="err" id="tn-err" hidden></p>`;
    root.querySelector("#tn-go").addEventListener("click", () => (stream ? stop() : start()));
    // tela cheia (sem o botão do microfone): tocar no mostrador liga o microfone
    root.querySelector(".tn-main").addEventListener("click", () => { if (!stream && document.getElementById("app").classList.contains("full")) start(); });
    root.querySelector("#tn-down").addEventListener("click", () => setA4(st.a4 - 1));
    root.querySelector("#tn-up").addEventListener("click", () => setA4(st.a4 + 1));
    root.querySelector("#tn-mode").addEventListener("click", (e) => {
      const b = e.target.closest("button[data-v]");
      if (b) { st.mode = b.dataset.v; save(); paintStatic(); }
    });
    root.querySelector("#tn-strings").addEventListener("click", (e) => {
      const b = e.target.closest("[data-m]");
      if (!b) return;
      window.Sound.unlock();
      window.Sound.play(info.kind, +b.dataset.m, "tuner");
    });
    setA4(st.a4);
  }

  function setA4(v) {
    st.a4 = Math.max(415, Math.min(466, v)); save();
    root.querySelector("#tn-a4").textContent = `Lá = ${st.a4} Hz`;
  }

  function paintStatic() {
    const hasStrings = !!(info && info.notes);
    const mode = hasStrings ? st.mode : "chromatic";
    root.querySelector("#tn-mode").innerHTML = hasStrings
      ? `<button data-v="strings" aria-pressed="${mode === "strings"}">Cordas (${info.name})</button><button data-v="chromatic" aria-pressed="${mode === "chromatic"}">Cromático</button>`
      : `<button aria-pressed="true">Cromático</button>`;
    const notes = hasStrings ? info.notes : [60, 62, 64, 65, 67, 69, 71];
    root.querySelector("#tn-strings").innerHTML = notes.map((m, i) =>
      `<button class="tn-str" data-m="${m}" data-i="${i}"><b>${noteName(m)}</b><small>${hasStrings ? (notes.length - i) + "ª corda" : noteName(m) + octave(m)}</small></button>`).join("");
    root.querySelector("#tn-hint").textContent = hasStrings
      ? "A 1ª corda é a mais fina. Toque num botão para ouvir a nota de referência."
      : "Toque num botão para ouvir a nota de referência.";
  }

  async function start() {
    const err = root.querySelector("#tn-err");
    err.hidden = true;
    const ctx = window.Sound.init();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !ctx) {
      err.textContent = "Este navegador não deixa usar o microfone aqui (precisa abrir o app pelo endereço https).";
      err.hidden = false; return;
    }
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    } catch (e) {
      err.textContent = "Não consegui acessar o microfone. Verifique a permissão do navegador para este site.";
      err.hidden = false; stream = null; return;
    }
    src = ctx.createMediaStreamSource(stream);
    an = ctx.createAnalyser(); an.fftSize = 8192;
    src.connect(an);
    buf = new Float32Array(an.fftSize); work = new Float32Array(an.fftSize);
    hist = []; noise = 0;
    timer = setInterval(tick, 40);
    loop();
    const b = root.querySelector("#tn-go");
    b.classList.add("on"); b.textContent = "■ Desligar microfone";
    root.querySelector("#tn-msg").textContent = "Toque uma corda…";
  }

  function stop() {
    clearInterval(timer); timer = null;
    cancelAnimationFrame(raf);
    if (src) src.disconnect();
    if (stream) stream.getTracks().forEach((t) => t.stop());
    stream = src = an = null;
    const b = root.querySelector("#tn-go");
    b.classList.remove("on"); b.textContent = "🎤 Ligar microfone";
  }

  // devolve { f, rms }: f = null quando não achou nota (silêncio ou ruído)
  function detect(raw, sr, fmin, fmax, gate) {
    const N = raw.length, x = work;
    let mean = 0;
    for (let i = 0; i < N; i++) mean += raw[i];
    mean /= N;
    let rms = 0;
    for (let i = 0; i < N; i++) { const v = raw[i] - mean; x[i] = v; rms += v * v; } // tira o "DC" do microfone
    rms = Math.sqrt(rms / N);
    if (rms < gate) return { f: null, rms };
    // 1ª passada (YIN) no trecho mais recente do som: acha o período rápido
    const W = 2048;
    const tmax = Math.min(W - 2, Math.floor(sr / fmin)), tmin = Math.max(2, Math.floor(sr / fmax));
    const off = Math.max(0, N - (W + tmax + 2));
    const d = new Float32Array(tmax + 2);
    for (let t = 1; t <= tmax + 1; t++) {
      let s = 0;
      for (let i = off, e = off + W; i < e; i++) { const q = x[i] - x[i + t]; s += q * q; }
      d[t] = s;
    }
    const c = new Float32Array(tmax + 2);
    c[0] = 1;
    let run = 0;
    for (let t = 1; t <= tmax + 1; t++) { run += d[t]; c[t] = run ? (d[t] * t) / run : 1; }
    let tau = -1;
    for (let t = tmin; t <= tmax; t++) {
      if (c[t] < 0.15) { while (t + 1 <= tmax && c[t + 1] < c[t]) t++; tau = t; break; }
    }
    if (tau < 0) {
      let best = tmin;
      for (let t = tmin; t <= tmax; t++) if (c[t] < c[best]) best = t;
      if (c[best] > 0.35) return { f: null, rms };
      tau = best;
    }
    // 2ª passada: mede de novo só em volta desse período, usando o som todo guardado (bem mais longo),
    // o que deixa os cents precisos também nas notas graves (baixo, violão 6ª corda)
    const dd = (t) => { let s = 0; for (let i = 0, e = N - t; i < e; i++) { const q = x[i] - x[i + t]; s += q * q; } return s / (N - t); };
    let b = dd(tau), a = dd(tau - 1), e = dd(tau + 1);
    for (let k = 0; k < 4 && a < b && tau - 1 > tmin; k++) { tau--; e = b; b = a; a = dd(tau - 1); } // ajusta o período
    for (let k = 0; k < 4 && e < b && tau + 1 < tmax; k++) { tau++; a = b; b = e; e = dd(tau + 1); } // para o fundo do vale
    // notas graves têm o vale bem largo: mede a curva com pontos mais afastados (h) para o ruído não atrapalhar
    const h = Math.max(1, Math.round(tau / 120));
    if (h > 1) { a = dd(tau - h); e = dd(tau + h); }
    const den = a + e - 2 * b;
    const shift = den > 0 ? Math.max(-h, Math.min(h, (h * (a - e)) / (2 * den))) : 0;
    return { f: sr / (tau + shift), rms };
  }

  function tick() {
    if (!an) return;
    an.getFloatTimeDomainData(buf);
    const notes = info && info.notes;
    const fmin = notes ? Math.max(25, 440 * Math.pow(2, (Math.min(...notes) - 69) / 12) * 0.7) : 40;
    // sensibilidade automática: escuta bem baixinho (microfone de celular, corda morrendo),
    // mas fica acima do chiado do ambiente, que é medido enquanto não tem nota
    const gate = Math.max(0.0012, Math.min(0.008, noise * 2.2));
    const { f, rms } = detect(buf, an.context.sampleRate, fmin, 2000, gate);
    const now = performance.now();
    if (!f) {
      noise = noise ? noise * 0.92 + rms * 0.08 : rms;
      if (now - lastHeard > 2000 && cur) { cur = null; paint(); }
      return;
    }
    const mf = 69 + 12 * Math.log2(f / st.a4);
    // nota nova (pulo de mais de meio tom): basta 2 leituras seguidas concordando para trocar
    if (hist.length && Math.abs(mf - hist[hist.length - 1]) > 0.5) { hist = [mf]; return; }
    hist.push(mf);
    if (hist.length > 3) hist.shift();
    const sorted = hist.slice().sort((p, q) => p - q), med = sorted[sorted.length >> 1];
    lastHeard = now;
    cur = { midiF: med, f: st.a4 * Math.pow(2, (med - 69) / 12) };
    paint();
  }

  function paint() {
    const noteEl = root.querySelector("#tn-note"), hz = root.querySelector("#tn-hz"), msg = root.querySelector("#tn-msg");
    const gauge = root.querySelector("#tn-gauge");
    root.querySelectorAll(".tn-str").forEach((b) => b.classList.remove("near", "good"));
    if (!cur) {
      noteEl.style.opacity = ".35"; hz.innerHTML = "&nbsp;"; msg.textContent = stream ? "Toque uma corda…" : document.getElementById("app").classList.contains("full") ? "Toque aqui para ligar o microfone" : "Ligue o microfone e toque uma corda";
      msg.className = "tn-msg"; needleTarget = 0; gauge.classList.remove("good");
      return;
    }
    noteEl.style.opacity = "1";
    const notes = info && info.notes;
    let target = Math.round(cur.midiF), btn = null;
    if (notes && st.mode === "strings") {
      let bi = 0;
      notes.forEach((m, i) => { if (Math.abs(cur.midiF - m) < Math.abs(cur.midiF - notes[bi])) bi = i; });
      target = notes[bi];
      btn = root.querySelector(`.tn-str[data-i="${bi}"]`);
    } else {
      btn = root.querySelector(`.tn-str[data-m="${target}"]`);
    }
    const cents = (cur.midiF - target) * 100;
    noteEl.innerHTML = `${noteName(target)}<sub>${octave(target)}</sub>`;
    hz.textContent = `${cur.f.toFixed(1)} Hz · ${cents >= 0 ? "+" : ""}${Math.round(cents)} cents`;
    needleTarget = Math.max(-50, Math.min(50, cents));
    const good = Math.abs(cents) < 5;
    gauge.classList.toggle("good", good);
    if (good) { msg.textContent = "Afinado ✓"; msg.className = "tn-msg good"; }
    else if (cents < 0) { msg.textContent = Math.abs(cents) > 50 ? "Bem baixo: aperte a corda ↑" : "Um pouco baixo: aperte ↑"; msg.className = "tn-msg low"; }
    else { msg.textContent = cents > 50 ? "Bem alto: afrouxe a corda ↓" : "Um pouco alto: afrouxe ↓"; msg.className = "tn-msg high"; }
    if (btn) btn.classList.add(good ? "good" : "near");
  }

  function loop() {
    needle += (needleTarget - needle) * 0.25;
    const n = root.querySelector("#tn-needle");
    if (n) n.setAttribute("transform", `rotate(${(needle / 50) * 60} 150 150)`);
    raf = requestAnimationFrame(loop);
  }

  function show(i) {
    const changed = !info || info.inst !== i.inst || info.kind !== i.kind || String(info.notes) !== String(i.notes) || info.solfa !== i.solfa;
    info = i;
    if (changed || !visible) { paintStatic(); paint(); }
    visible = true;
  }
  function hide() { if (visible) { visible = false; if (stream) stop(); } }

  return { mount, show, hide, listen: () => { if (!stream) start(); }, repaint: () => { if (root) paint(); } };
})();
