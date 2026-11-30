// Metrônomo: os estalos são agendados no relógio do áudio um pouco à frente (não atrasam
// mesmo se a tela engasgar); a parte visual acompanha esse mesmo relógio.
"use strict";
window.Metro = (() => {
  const KEY = "scaleHelper.metro";
  // sig: compasso; groups: como as batidas se agrupam (acentos secundários)
  const SIGS = [
    { id: "2/4", beats: 2, groups: [1, 1] }, { id: "3/4", beats: 3, groups: [1, 1, 1] },
    { id: "4/4", beats: 4, groups: [1, 1, 1, 1] }, { id: "5/4", beats: 5, groups: [1, 1, 1, 1, 1] },
    { id: "6/8", beats: 6, groups: [3, 3] }, { id: "7/8", beats: 7, groups: [2, 2, 3] },
    { id: "9/8", beats: 9, groups: [3, 3, 3] }, { id: "12/8", beats: 12, groups: [3, 3, 3, 3] },
  ];
  const SUBS = [[1, "♩"], [2, "♪♪"], [3, "3"], [4, "♬♬"]];
  let st = { bpm: 90, sig: "4/4", sub: 1, accent: true, sound: "click", mutes: [] };
  try { Object.assign(st, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };

  let root, running = false, timer = null, raf = 0, nextT = 0, beat = 0, subI = 0, queue = [], taps = [], wake = null;
  const sig = () => SIGS.find((s) => s.id === st.sig) || SIGS[2];
  const clampBpm = (v) => Math.max(30, Math.min(260, Math.round(v)));

  function tempoName(b) {
    return b < 50 ? "Largo" : b < 66 ? "Adagio" : b < 80 ? "Andante" : b < 100 ? "Moderato" : b < 120 ? "Allegretto" : b < 160 ? "Allegro" : b < 200 ? "Vivace" : "Presto";
  }
  // nível de cada batida: 2 = 1º tempo, 1 = início de grupo, 0 = comum
  function levels() {
    const s = sig(), lv = new Array(s.beats).fill(0);
    let i = 0;
    for (const g of s.groups) { lv[i] = 1; i += g; }
    if (st.accent) lv[0] = 2; else lv[0] = 1;
    return lv;
  }

  function mount(el) {
    root = el;
    root.innerHTML = `
      <div class="card mt-grid">
        <div class="mt-bpm">
          <button class="round" data-m="-1">−</button>
          <div class="val"><span id="mt-val"></span><small id="mt-name"></small></div>
          <button class="round" data-m="1">+</button>
        </div>
        <input type="range" min="30" max="260" id="mt-range" aria-label="Andamento (BPM)">
        <div class="row">
          <button class="btn" data-m="-5">−5</button>
          <button class="btn" id="mt-tap">Bater o tempo</button>
          <button class="btn" data-m="5">+5</button>
        </div>
      </div>
      <div class="card mt-grid">
        <div class="mt-beats" id="mt-beats"></div>
        <div class="mt-flash"><i id="mt-bar"></i></div>
        <div class="row"><button class="big-btn" id="mt-go"></button></div>
        <p class="hint" style="text-align:center">Toque numa bolinha para silenciar aquele tempo. Barra de espaço liga/desliga.</p>
      </div>
      <div class="card mt-grid">
        <div class="lbl">Compasso</div><div class="chips" id="mt-sig"></div>
        <div class="lbl">Subdivisão</div><div class="seg" id="mt-sub"></div>
        <div class="lbl">Som</div><div class="seg" id="mt-snd"></div>
        <label class="switch"><span>Acentuar o 1º tempo</span><input type="checkbox" id="mt-acc"></label>
      </div>`;
    root.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      window.Sound.unlock();
      if (b.dataset.m) setBpm(st.bpm + +b.dataset.m);
      else if (b.id === "mt-go") toggle();
      else if (b.id === "mt-tap") tap();
      else if (b.dataset.sig) { st.sig = b.dataset.sig; st.mutes = []; beat = 0; save(); paint(); }
      else if (b.dataset.sub) { st.sub = +b.dataset.sub; save(); paint(); }
      else if (b.dataset.snd) { st.sound = b.dataset.snd; save(); paint(); }
      else if (b.dataset.beat) {
        const i = +b.dataset.beat, m = new Set(st.mutes);
        m.has(i) ? m.delete(i) : m.add(i);
        st.mutes = [...m]; save(); paint();
      }
    });
    root.querySelector("#mt-range").addEventListener("input", (e) => setBpm(+e.target.value));
    root.querySelector("#mt-acc").addEventListener("change", (e) => { st.accent = e.target.checked; save(); paint(); });
    document.addEventListener("keydown", (e) => {
      if (e.code !== "Space" || !root.offsetParent || (e.target.closest && e.target.closest("input, select, textarea"))) return;
      e.preventDefault(); window.Sound.unlock(); toggle();
    });
    document.addEventListener("visibilitychange", () => { if (!document.hidden && running) requestWake(); });
    paint();
  }

  function setBpm(v) {
    st.bpm = clampBpm(v); save();
    root.querySelector("#mt-val").textContent = st.bpm;
    root.querySelector("#mt-name").textContent = tempoName(st.bpm) + " · BPM";
    root.querySelector("#mt-range").value = st.bpm;
  }

  function tap() {
    const now = performance.now();
    if (taps.length && now - taps[taps.length - 1] > 2000) taps = [];
    taps.push(now);
    if (taps.length > 5) taps.shift();
    if (taps.length >= 2) {
      const iv = (taps[taps.length - 1] - taps[0]) / (taps.length - 1);
      setBpm(60000 / iv);
    }
  }

  function paint() {
    setBpm(st.bpm);
    const s = sig(), lv = levels();
    let start = 0;
    const groupStart = new Set(s.groups.map((g) => { const r = start; start += g; return r; }));
    root.querySelector("#mt-beats").innerHTML = lv.map((l, i) =>
      `<button class="mt-beat${l === 2 ? " acc" : l === 1 && s.groups.length < s.beats ? " mid" : ""}${st.mutes.includes(i) ? " mute" : ""}${i && groupStart.has(i) && s.groups.length < s.beats ? " gap" : ""}" data-beat="${i}" aria-label="Tempo ${i + 1}"></button>`).join("");
    root.querySelector("#mt-sig").innerHTML = SIGS.map((x) => `<button class="chip" data-sig="${x.id}" aria-pressed="${x.id === st.sig}">${x.id}</button>`).join("");
    root.querySelector("#mt-sub").innerHTML = SUBS.map(([v, l]) => `<button data-sub="${v}" aria-pressed="${v === st.sub}">${l}</button>`).join("");
    root.querySelector("#mt-snd").innerHTML = [["click", "Clique"], ["wood", "Bloco"], ["beep", "Bipe"]].map(([v, l]) => `<button data-snd="${v}" aria-pressed="${v === st.sound}">${l}</button>`).join("");
    root.querySelector("#mt-acc").checked = st.accent;
    const go = root.querySelector("#mt-go");
    go.textContent = running ? "■ Parar" : "▶ Começar";
    go.classList.toggle("on", running);
  }

  function schedule() {
    const ctx = window.Sound.ctx;
    const lv = levels(), s = sig();
    while (nextT < ctx.currentTime + 0.12) {
      const isBeat = subI === 0;
      if (!st.mutes.includes(beat)) window.Sound.click(nextT, isBeat ? lv[beat] : -1, st.sound);
      if (isBeat) queue.push({ t: nextT, beat });
      // em compassos x/8 o BPM conta a colcheia
      const step = 60 / st.bpm / st.sub;
      nextT += step;
      if (++subI >= st.sub) { subI = 0; beat = (beat + 1) % s.beats; }
    }
  }

  function draw() {
    const ctx = window.Sound.ctx;
    let curB = null;
    while (queue.length && queue[0].t <= ctx.currentTime) curB = queue.shift();
    if (curB) {
      root.querySelectorAll(".mt-beat").forEach((b, i) => b.classList.toggle("now", i === curB.beat));
      const bar = root.querySelector("#mt-bar");
      bar.style.transition = "none"; bar.style.width = "100%"; bar.style.opacity = "1";
      void bar.offsetWidth;
      bar.style.transition = `width ${60 / st.bpm}s linear, opacity .3s`; bar.style.width = "0";
    }
    raf = requestAnimationFrame(draw);
  }

  async function requestWake() {
    try { if ("wakeLock" in navigator) wake = await navigator.wakeLock.request("screen"); } catch (e) {}
  }

  function toggle() {
    const ctx = window.Sound.init();
    if (!ctx) return;
    running = !running;
    if (running) {
      beat = 0; subI = 0; queue = [];
      nextT = ctx.currentTime + 0.08;
      timer = setInterval(schedule, 25);
      schedule(); draw(); requestWake();
    } else {
      clearInterval(timer); cancelAnimationFrame(raf);
      root.querySelectorAll(".mt-beat").forEach((b) => b.classList.remove("now"));
      if (wake) { wake.release().catch(() => {}); wake = null; }
    }
    paint();
  }

  // o metrônomo continua tocando ao trocar de aba (dá para estudar escalas com ele)
  function show() { paint(); }
  return { mount, show };
})();
