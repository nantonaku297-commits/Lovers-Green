// ===== 試作：ベースで揺れる波形とスピーカー =====
// 曲を再生していない間は、ワンドロップ（約76BPM、3拍目にキック）のリズムで画面だけ揺らす。
// Mix欄の曲を再生すると、実際の低音に合わせて揺れる。
// スクロールの勢いでも少し大きく揺れる。config.js の features.bassFx=false で非表示。
(function () {
  const C = window.SITE_CONFIG || {};
  const box = document.getElementById("bass");
  if (!box || !(C.features && C.features.bassFx)) return;
  box.hidden = false;

  const wall = document.getElementById("bass-wall");
  const SPEAKERS = window.innerWidth < 700 ? 4 : 6;
  wall.innerHTML = Array.from({ length: SPEAKERS }, (_, i) =>
    `<div class="cab${i % 3 === 1 ? " cab-top" : ""}"><span class="cone cone-s"></span><span class="cone cone-l"></span></div>`
  ).join("");

  // 踊るロゴ（Art: Yoppy）：文字ごとに切り出した画像を並べ、1文字ずつ跳ねさせる
  // x, y, w, h は元の絵（幅533×高さ470）の中の位置
  const LETTERS = [
    ["l0", 14, 21, 92, 211], ["l1", 106, 22, 76, 210], ["l2", 182, 10, 96, 215], ["l3", 278, 9, 92, 211], ["l4", 370, 5, 68, 212], ["l5", 438, 21, 95, 189],
    ["l6", 1, 229, 207, 220], ["l7", 208, 236, 104, 227], ["l8", 312, 241, 96, 226], ["l9", 408, 243, 115, 219]
  ];
  const AW = 533, AH = 470;
  const dance = document.getElementById("dance");
  let glyphs = [];
  if (dance) {
    dance.innerHTML = LETTERS.map(([f, x, y, w2, h2]) =>
      `<img src="dance/${f}.png" alt="" draggable="false" style="left:${(x / AW) * 100}%;top:${(y / AH) * 100}%;width:${(w2 / AW) * 100}%">`).join("");
    glyphs = [...dance.querySelectorAll("img")];
  }

  // 「視差効果を減らす」設定では、曲を再生していない間は止めておく（再生中だけ動く）
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const canvas = document.getElementById("bass-wave");
  const ctx = canvas.getContext("2d");
  let w = 0, h = 0, dpr = 1, visible = false, lastY = window.scrollY, push = 0;

  const resize = () => {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener("resize", resize);

  new IntersectionObserver((es) => {
    visible = es[0].isIntersecting;
    if (visible) requestAnimationFrame(loop);
  }).observe(box);

  window.addEventListener("scroll", () => {
    push = Math.min(1, push + Math.abs(window.scrollY - lastY) / 600);
    lastY = window.scrollY;
  }, { passive: true });

  const BEAT = 60 / 76;
  // ベースラインの8分音符ごとの強さ（2小節）
  const LINE = [1, 0, .6, .8, 0, .7, .5, 0, 1, 0, .6, 0, .9, .6, .4, 0];
  let freq = null, lastLo = 0;
  const COLORS = ["#a9d8e8", "#f5b4c8", "#f2b632"];

  function loop(now) {
    if (!visible) return;
    const s = now / 1000;
    const inBar = (s % (BEAT * 4)) / BEAT;          // 0〜4
    let kick = Math.exp(-Math.max(0, inBar - 2) * 7) * (inBar >= 2 ? 1 : 0); // 3拍目
    const step = Math.floor(s / (BEAT / 2)) % LINE.length;
    const stepT = (s % (BEAT / 2)) / (BEAT / 2);
    let bass = LINE[step] * Math.exp(-stepT * 3.5);
    push *= 0.94;
    let energy = Math.min(1.4, kick * 0.9 + bass * 0.5 + push * 0.6);
    // 曲を再生中は、実際の低音の大きさで揺らす
    const an = window.LG_ANALYSER;
    if (an && window.LG_PLAYING) {
      if (!freq || freq.length !== an.frequencyBinCount) freq = new Uint8Array(an.frequencyBinCount);
      an.getByteFrequencyData(freq);
      let lo = 0; for (let i = 1; i < 8; i++) lo += freq[i];          // 約40-350Hz
      let mid = 0; for (let i = 8; i < 40; i++) mid += freq[i];
      lo = lo / (7 * 255); mid = mid / (32 * 255);
      const hit = Math.max(0, lo - lastLo) * 4; lastLo = lo * 0.9 + lastLo * 0.1;
      kick = Math.min(1, hit + lo * 0.35);
      bass = Math.min(1, lo);
      energy = Math.min(1.5, lo * 1.1 + mid * 0.4 + hit + push * 0.4);
    }

    const live = !!(an && window.LG_PLAYING);
    if (reduce && !live) { kick = 0; bass = 0; energy = 0.15; }

    // 文字のダンス：1文字ずつ少しずらして跳ねる。曲の低音が強いほど大きく。
    if (glyphs.length) {
      const amp = live ? 1 : 0.45;
      glyphs.forEach((g, i) => {
        const ph = i * 0.55 + (i > 5 ? 1.7 : 0);
        const sway = Math.sin(s * (live ? 4.2 : 2.4) + ph);
        const hop = Math.max(0, Math.sin(s * (live ? 8.4 : 3.3) + ph * 1.3));
        const y = -(hop * 10 + kick * 26 * (0.6 + 0.4 * Math.sin(ph * 2.1)) + bass * 8) * amp;
        const rot = sway * (live ? 7 : 4) * amp + (i % 2 ? 1 : -1) * kick * 6 * amp;
        const sc = 1 + kick * 0.08 * amp;
        g.style.transform = `translate3d(0,${y.toFixed(1)}px,0) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
      });
    }

    box.style.setProperty("--kick", kick.toFixed(3));
    box.style.setProperty("--bass", bass.toFixed(3));

    ctx.clearRect(0, 0, w, h);
    const mid = h / 2;
    COLORS.forEach((c, k) => {
      ctx.beginPath();
      ctx.lineWidth = k === 2 ? 3 : 2;
      ctx.strokeStyle = c;
      ctx.globalAlpha = k === 2 ? 0.95 : 0.55;
      const amp = (h * 0.38) * (0.25 + energy) * (1 - k * 0.18);
      for (let x = 0; x <= w; x += 4) {
        const u = x / w;
        const env = Math.sin(Math.PI * u);           // 両端は細く
        const y = mid
          + Math.sin(u * 9 + s * 2.2 + k) * amp * 0.55 * env
          + Math.sin(u * 23 - s * 3.1 + k * 2) * amp * 0.25 * env * (0.4 + kick)
          + Math.sin(u * 51 + s * 7) * amp * 0.08 * env * bass;
        x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
    requestAnimationFrame(loop);
  }
})();
