// ===== HERO：トラック × フライヤーの演出 =====
// PC：縦スクロールに合わせて道路と看板（フライヤー）が流れ、トラックが走っているように見せる。
// スマホ・タブレット：トップ画面を横にスワイプするとトラックが進む（縦スクロールはそのまま下の内容へ）。
// フライヤーをタップ / クリックすると詳細が開く（main.js の LG_openEvent）。
// フライヤーは events.js の EVENTS から古い順に自動で並びます。
(function () {
  const section = document.getElementById("drive");
  if (!section) return;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const track = $("drive-track"), road = $("drive-road"), palms = $("drive-palms");
  const truck = $("drive-truck"), title = $("drive-title"), caption = $("drive-caption");
  const endBox = $("drive-end"), bar = $("drive-bar"), hint = $("drive-hint");
  const wheels = truck.querySelectorAll(".wheel");
  const box = document.getElementById("tr-box"), crane = document.getElementById("tr-crane");

  const shows = (window.EVENTS || []).filter((e) => e.flyer).sort((a, b) => a.date.localeCompare(b.date));
  const n = shows.length;

  track.innerHTML = shows.map((e, i) => `
    <figure class="board" data-i="${i}">
      <div class="board-frame"><img src="${esc(e.flyer)}" alt="${esc(e.title)}" loading="${i < 3 ? "eager" : "lazy"}" decoding="async"></div>
      <figcaption><b>No.${String(i + 1).padStart(2, "0")}</b>${esc(e.date.replace(/-/g, "."))}</figcaption>
    </figure>`).join("");
  const boards = [...track.querySelectorAll(".board")];

  // 道路標識「ROAD TO ZION」（最初のフライヤーの手前に立つ）
  const sign = document.createElement("div");
  sign.className = "zion-sign";
  sign.setAttribute("aria-label", "Road to Zion");
  sign.innerHTML = `<div class="zs-plate"><span class="zs-small">ROAD TO</span><span class="zs-big">ZION</span><span class="zs-arrow">→</span></div><i class="zs-post"></i><i class="zs-post"></i>`;
  track.prepend(sign);

  // 道路に描いた「DON'T STOP MUSIC」
  const roadText = $("drive-roadtext");
  const swipeHint = $("swipe-hint"), nextBtn = $("swipe-next");

  // 「視差効果を減らす」設定のPCでも、スクロールに合わせて動く演出は見せる（自動で走る導入だけ省く）
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!n) { section.classList.add("is-static"); return; }

  // スマホはスワイプで進める
  // 画面幅ではなく「タッチ操作の端末か」で判定する（PCでウィンドウを狭くしてもスクロールで進む）
  const swipeMQ = window.matchMedia("(hover: none) and (pointer: coarse)");
  let swipe = swipeMQ.matches, sp = 0, vel = 0, glide = 0;
  // PCのスクロールの長さ：フライヤー1枚につき画面0.45枚分
  const setHeight = () => {
    swipe = swipeMQ.matches;
    section.classList.toggle("is-swipe", swipe);
    section.style.height = swipe ? "" : `${Math.round((1.5 + n * 0.45) * 100)}svh`;
    hint.textContent = swipe ? "SWIPE ←" : "SCROLL";
  };
  setHeight();

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const T_LOAD = 0.08, T_LIFT = 0.12; // 最初にクレーンでコンテナを積む区間
  const T_START = 0.13, T_END = 0.86;   // フライヤーが流れる区間
  const INTRO_MS = 1900;
  let introStart = performance.now();
  let vw = 0, vh = 0, gap = 0, bw = 0, wheelR = 0, lastActive = -1, ticking = false;

  function measure() {
    vw = window.innerWidth; vh = window.innerHeight;
    bw = boards[0].offsetWidth;
    gap = bw + Math.max(40, vw * 0.06);
    boards.forEach((b, i) => (b.style.left = `${i * gap}px`));
    sign.style.left = `${-Math.max(gap * 0.75, 150)}px`;
    if (roadText) {
      const step = Math.max(vw * 0.9, 520), count = Math.ceil(((n + 2) * gap + vw * 2) / step) + 1;
      roadText.innerHTML = Array.from({ length: count }, (_, i) => `<span style="left:${i * step - vw * 0.4}px">DON'T STOP MUSIC</span>`).join("");
    }
    // SVG上のタイヤ半径46 → 画面上のpx
    wheelR = 46 * (truck.querySelector("svg").getBoundingClientRect().width / 1400) || 20;
    update();
  }

  function setCaption(i) {
    if (i === lastActive) return;
    lastActive = i;
    boards.forEach((b, k) => b.classList.toggle("is-active", k === i));
    if (i < 0) { caption.classList.remove("is-on"); return; }
    const e = shows[i];
    const place = [e.venue, e.city].filter(Boolean).join(" / ");
    caption.innerHTML = `<span class="cap-no">No.${String(i + 1).padStart(2, "0")}<em>/ ${String(n).padStart(2, "0")}</em></span>
      <span class="cap-date">${esc(e.date.replace(/-/g, "."))}</span>
      <span class="cap-title">${esc(e.title)}</span>${place ? `<span class="cap-place">${esc(place)}</span>` : ""}`;
    caption.classList.add("is-on");
  }

  function update() {
    ticking = false;
    let p;
    if (swipe) p = sp;
    else {
      const rect = section.getBoundingClientRect();
      const total = section.offsetHeight - vh;
      p = clamp(-rect.top / (total || 1));
    }
    const t = clamp((p - T_START) / (T_END - T_START));

    // 看板の列：最初は画面の右外、最後は左外へ
    const travel = vw + (n - 1) * gap + bw + 60;
    const x = vw - t * travel;
    track.style.transform = `translate3d(${x}px,0,0)`;
    if (roadText) roadText.style.transform = `translate3d(${x}px,0,0)`;
    if (swipe && nextBtn) nextBtn.classList.toggle("is-hidden", p > 0.985);
    road.style.backgroundPositionX = `${x}px`;
    palms.style.backgroundPositionX = `${x * 0.35}px`;

    // 最後はトラックが右へ走り去る
    const exit = smooth(T_END + 0.01, 0.95, p);
    const truckX = exit * exit * vw * 1.1;

    // 積み込み：クレーンが吊ったコンテナを荷台に下ろし、クレーンは上へ戻る
    const L = smooth(0, T_LOAD, p);
    const svgScale = (truck.querySelector("svg").getBoundingClientRect().width || 900) / 1400;
    const drop = (1 - L) * Math.min(vh * 0.22, 170) / svgScale; // 画面上で最大170pxぶん上から下ろす
    const sway = Math.sin(L * Math.PI * 3) * (1 - L) * 2.5;
    if (box) box.setAttribute("transform", `translate(0 ${-drop}) rotate(${sway} 430 40)`);
    if (crane) {
      const lift = smooth(T_LOAD, T_LIFT, p) * 900;
      crane.setAttribute("transform", `translate(0 ${-drop - lift}) rotate(${sway} 430 40)`);
      crane.setAttribute("opacity", p < T_LIFT ? 1 : 0);
    }
    truck.classList.toggle("is-loading", L < 1);
    truck.style.setProperty("--tx", `${truckX}px`);
    const deg = ((-x + truckX) / wheelR) * (180 / Math.PI);
    wheels.forEach((w) => (w.style.transform = `rotate(${deg}deg)`));

    // 画面の右寄りを通過中のフライヤーを強調
    const focus = vw * (vw < 700 ? 0.5 : 0.62);
    // 最後に通過したフライヤーを表示し続ける（間が空いても消えない）
    let active = -1;
    if (t > 0 && t < 0.985) {
      boards.forEach((b, i) => { if (x + i * gap + bw / 2 <= focus + gap * 0.5) active = i; });
    }
    setCaption(p > T_END + 0.03 ? -1 : active);

    title.style.opacity = 1 - smooth(T_LOAD, T_START, p);
    title.style.transform = `translateY(${-smooth(T_LOAD, T_START, p) * 40}px)`;
    hint.style.opacity = 1 - smooth(0.0, 0.03, p);
    const endOn = smooth(0.93, 0.995, p);
    endBox.style.opacity = endOn;
    endBox.style.transform = `translateY(${(1 - endOn) * 30}px)`;
    endBox.style.pointerEvents = endOn > 0.6 ? "auto" : "none";
    bar.style.transform = `scaleX(${p})`;
    section.classList.toggle("is-moving", t > 0 && t < 1);
  }

  const onScroll = () => { if (swipe) return; if (!ticking) { ticking = true; requestAnimationFrame(update); } };

  // ---------- スマホ：横スワイプで進む ----------
  // 指1本分の横移動で進む量。旅全体 ≒ 画面幅 ×（1.2 + フライヤー数 × 0.55）
  const swipeLen = () => vw * (1.2 + n * 0.55);
  const stage = section.querySelector(".drive-sticky");
  let down = null, moved = 0, lastX = 0, lastT = 0, dragged = false;
  const animateGlide = () => {
    if (Math.abs(vel) < 0.00002) { vel = 0; glide = 0; return; }
    sp = clamp(sp + vel * 16); vel *= 0.94;
    if (sp <= 0 || sp >= 1) vel = 0;
    update(); glide = requestAnimationFrame(animateGlide);
  };
  // ---------- 初めての人向け：スワイプの案内 ----------
  let hinted = false;
  function hideHint() { if (hinted) return; hinted = true; swipeHint && swipeHint.classList.add("is-gone"); }
  // 少しだけ自動で進めて「横に動く」ことを見せる
  const demo = () => {
    if (!swipe || sp > 0.001 || hinted) return;
    const t0 = performance.now(), D = 1500, peak = 0.05;
    const step = (now) => {
      if (hinted || down) return;
      const k = Math.min(1, (now - t0) / D);
      sp = peak * Math.sin(Math.PI * k) * (1 - k * 0.6);
      update();
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if (swipe) { swipeHint && swipeHint.classList.add("is-on"); setTimeout(demo, 900); }
  // 「›」ボタン：次のフライヤーまで進む
  const goTo = (target) => {
    cancelAnimationFrame(glide); vel = 0;
    const from = sp, to = clamp(target), t0 = performance.now(), D = 650;
    const step = (now) => {
      const k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3);
      sp = from + (to - from) * e; update();
      if (k < 1) glide = requestAnimationFrame(step);
    };
    glide = requestAnimationFrame(step);
  };
  if (nextBtn) nextBtn.addEventListener("click", () => {
    hideHint();
    // 次のフライヤーが画面の中央付近に来る位置
    const travel = vw + (n - 1) * gap + bw + 60;
    const want = (k) => T_START + ((vw - (vw * 0.5 - bw / 2 - k * gap)) / travel) * (T_END - T_START);
    let k = 0; while (k < n && want(k) <= sp + 0.004) k++;
    goTo(k < n ? want(k) : 1);
  });

  stage.addEventListener("pointerdown", (ev) => {
    if (!swipe || ev.button > 0) return;
    if (ev.target.closest("a, button")) return;
    cancelAnimationFrame(glide); vel = 0;
    down = { x: ev.clientX, y: ev.clientY }; moved = 0; dragged = false; lastX = ev.clientX; lastT = performance.now();
  });
  window.addEventListener("pointermove", (ev) => {
    if (!down) return;
    const dx = ev.clientX - lastX, now = performance.now();
    moved += Math.abs(dx);
    if (Math.abs(ev.clientX - down.x) > 8) { dragged = true; hideHint(); }
    sp = clamp(sp - dx / swipeLen());
    vel = (-dx / swipeLen()) / Math.max(1, now - lastT);
    lastX = ev.clientX; lastT = now;
    update();
  }, { passive: true });
  const endDrag = (ev) => {
    if (!down) return;
    const wasTap = !dragged && moved < 8;
    down = null;
    if (wasTap && ev.type === "pointerup") {
      const b = ev.target.closest && ev.target.closest(".board");
      if (b && window.LG_openEvent) window.LG_openEvent(shows[+b.dataset.i]);
      return;
    }
    if (Math.abs(vel) > 0.00005) { vel = Math.max(-0.004, Math.min(0.004, vel)); glide = requestAnimationFrame(animateGlide); }
  };
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", () => { down = null; });

  // PC：フライヤーをクリックで詳細
  boards.forEach((b) => b.addEventListener("click", () => {
    if (swipe) return;
    if (window.LG_openEvent) window.LG_openEvent(shows[+b.dataset.i]);
  }));
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => { setHeight(); measure(); });
  swipeMQ.addEventListener && swipeMQ.addEventListener("change", () => { setHeight(); measure(); });
  window.addEventListener("load", measure);
  measure();
  requestAnimationFrame(update);
})();
