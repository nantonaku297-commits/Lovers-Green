(function () {
  const C = window.SITE_CONFIG || {};
  const EVENTS = (window.EVENTS || []).slice();
  const SERIES = window.SERIES || [];
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---------- Nav ----------
  const toggle = $(".nav-toggle");
  toggle.addEventListener("click", () => {
    const open = document.body.classList.toggle("nav-open");
    toggle.setAttribute("aria-expanded", open);
  });
  document.querySelectorAll(".nav a").forEach((a) =>
    a.addEventListener("click", () => document.body.classList.remove("nav-open"))
  );

  // ---------- イベント詳細（フライヤーやタイトルをタップ / クリックで開く） ----------
  const WDJ = ["日", "月", "火", "水", "木", "金", "土"];
  const modal = document.createElement("div");
  modal.className = "ev-modal"; modal.hidden = true;
  modal.setAttribute("role", "dialog"); modal.setAttribute("aria-modal", "true");
  modal.innerHTML = '<div class="ev-backdrop" data-close></div><div class="ev-sheet" tabindex="-1"><button class="ev-close" data-close aria-label="閉じる">×</button><div class="ev-body" id="ev-body"></div></div>';
  document.body.appendChild(modal);
  let lastFocus = null;
  const closeModal = () => { modal.hidden = true; document.body.classList.remove("modal-open"); if (lastFocus) lastFocus.focus(); };
  modal.addEventListener("click", (ev) => { if (ev.target.closest("[data-close]")) closeModal(); });
  document.addEventListener("keydown", (ev) => { if (ev.key === "Escape" && !modal.hidden) closeModal(); });
  window.LG_openEvent = (e) => {
    if (!e) return;
    lastFocus = document.activeElement;
    const d = new Date(e.date + "T00:00:00");
    const isNext = new Date(e.date + "T23:59:59") >= new Date();
    const time = e.open ? (e.close ? `${e.open} - ${e.close}` : `OPEN ${e.open}`) : "";
    const place = [e.venue, e.city].filter(Boolean).join(" / ");
    const rows = [
      ["日時", `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}（${WDJ[d.getDay()]}）${time ? " " + time : ""}`],
      ["会場", place],
      ["料金", e.price],
    ].filter((r) => r[1]);
    const acts = [];
    if (isNext && e.ticketUrl && C.features && C.features.tickets) acts.push(`<a class="btn btn-primary" href="${esc(e.ticketUrl)}" target="_blank" rel="noopener">チケット</a>`);
    if (e.infoUrl) acts.push(`<a class="btn btn-primary" href="${esc(e.infoUrl)}" target="_blank" rel="noopener">Instagramで見る</a>`);
    if (e.photosUrl) acts.push(`<a class="btn btn-primary" href="${esc(e.photosUrl)}" target="_blank" rel="noopener">当日の写真を見る</a>`);
    if (e.flyer) acts.push(`<a class="btn btn-ghost" href="${esc(e.flyer)}" target="_blank" rel="noopener">フライヤーを拡大</a>`);
    $("#ev-body").innerHTML = `
      ${e.flyer ? `<div class="ev-pic"><img src="${esc(e.flyer)}" alt="${esc(e.title)}"></div>` : ""}
      <div class="ev-info">
        <p class="ev-tag">${isNext ? "<em>NEXT</em>" : "PAST"} ${e.type === "own" ? "主催" : "出演"}</p>
        <h3>${esc(e.title)}</h3>
        <dl>${rows.map((r) => `<dt>${r[0]}</dt><dd>${esc(r[1])}</dd>`).join("")}</dl>
        ${e.lineup && e.lineup.length ? `<h4>Lineup</h4><ul class="ev-lineup">${e.lineup.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
        ${e.note ? `<p class="ev-note">${esc(e.note)}</p>` : ""}
        ${acts.length ? `<div class="ev-acts">${acts.join("")}</div>` : ""}
      </div>`;
    modal.hidden = false; document.body.classList.add("modal-open");
    modal.querySelector(".ev-sheet").scrollTop = 0;
    modal.querySelector(".ev-close").focus();
  };
  document.addEventListener("click", (ev) => {
    const b = ev.target.closest(".ev-open");
    if (b) window.LG_openEvent(EVENTS[+b.dataset.ev]);
  });

  // ---------- Config ----------
  document.querySelectorAll("[data-config]").forEach((el) => (el.textContent = C[el.dataset.config] || ""));
  $("#year").textContent = new Date().getFullYear();
  const mail = $("#email-link");
  mail.textContent = C.email; mail.href = "mailto:" + C.email;
  if (C.epkUrl) { const e = $("#epk"); e.hidden = false; e.querySelector("a").href = C.epkUrl; }
  if (C.features && C.features.tickets) $("#tickets").hidden = false;

  // ---------- Events ----------
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const toDate = (e) => new Date(e.date + "T" + (e.open || "00:00") + ":00");
  const upcoming = EVENTS.filter((e) => new Date(e.date + "T23:59:59") >= today).sort((a, b) => toDate(a) - toDate(b));
  const past = EVENTS.filter((e) => new Date(e.date + "T23:59:59") < today).sort((a, b) => toDate(b) - toDate(a));
  const WD = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

  function eventItem(e, isPast) {
    const d = new Date(e.date + "T00:00:00");
    const md = String(d.getMonth() + 1).padStart(2, "0") + "." + String(d.getDate()).padStart(2, "0");
    const badge = e.type === "own" ? '<span class="badge badge-own">主催</span>' : '<span class="badge badge-guest">出演</span>';
    const time = e.open ? (e.close ? `${e.open}-${e.close}` : "OPEN " + e.open) : "";
    const meta = [time, e.venue, e.city, e.price].filter(Boolean).map(esc).join(" / ");
    const lineup = e.lineup && e.lineup.length ? "<br>Lineup: " + e.lineup.map(esc).join(", ") : "";
    const acts = [];
    if (!isPast && e.ticketUrl) acts.push(`<a class="btn btn-primary" href="${esc(e.ticketUrl)}" target="_blank" rel="noopener">チケットを買う</a>`);
    if (!isPast) acts.push(`<a class="btn ${e.ticketUrl ? "btn-ghost" : "btn-primary"} js-reserve" href="#booking" data-event="${esc(e.date.replace(/-/g, ".") + " " + e.title)}">予約・問い合わせ</a>`);
    if (e.infoUrl) acts.push(`<a class="btn btn-ghost" href="${esc(e.infoUrl)}" target="_blank" rel="noopener">Instagramで見る</a>`);
    if (e.photosUrl) acts.push(`<a class="btn btn-ghost" href="${esc(e.photosUrl)}" target="_blank" rel="noopener">当日の写真を見る</a>`);
    return `<li class="event">
      <div class="event-date"><span class="md">${md}</span><span class="y">${d.getFullYear()} ${WD[d.getDay()]}</span></div>
      <div class="event-info">${!isPast && (e.status || []).length ? `<p class="ev-status">${(e.status || []).map((x) => `<span>${esc(x)}</span>`).join("")}</p>` : ""}<p class="event-title">${badge}${esc(e.title)}</p><p class="event-meta">${meta}${lineup}</p>${e.note ? `<p class="event-note">${esc(e.note)}</p>` : ""}</div>
      <div class="event-actions">${acts.join("")}</div>
      ${e.flyer ? `<div class="event-pic"><img class="event-flyer" src="${esc(e.flyer)}" alt="${esc(e.title)} flyer" loading="lazy"></div>` : ""}
    </li>`;
  }
  function renderEvents(which) {
    const list = which === "past" ? past : upcoming;
    $("#event-list").innerHTML = list.length
      ? list.map((e) => eventItem(e, which === "past")).join("")
      : `<li class="empty">${which === "past" ? "過去のイベントはまだありません。" : "次回の予定は近日発表します。SNSをフォローしてお待ちください。"}</li>`;
  }
  document.querySelectorAll(".filter button").forEach((b) =>
    b.addEventListener("click", () => {
      document.querySelectorAll(".filter button").forEach((x) => x.classList.toggle("is-active", x === b));
      renderEvents(b.dataset.filter);
    })
  );
  const startTab = upcoming.length ? "upcoming" : "past";
  document.querySelectorAll(".filter button").forEach((x) => x.classList.toggle("is-active", x.dataset.filter === startTab));
  renderEvents(startTab);

  // Road So Far：上から古い順に並べ、真上から見たトラックがスクロールに合わせて道を進む
  const road = $("#road");
  if (road) {
    const list = EVENTS.slice().sort((a, b) => a.date.localeCompare(b.date));
    $("#road-stops").innerHTML = list.map((e, i) => {
      const isNext = upcoming.includes(e);
      const place = [e.venue, e.city].filter(Boolean).join(" / ");
      const pic = e.flyer
        ? `<a class="stop-pic" href="${esc(e.flyer)}" target="_blank" rel="noopener"><img src="${esc(e.flyer)}" alt="${esc(e.title)}" loading="lazy"></a>`
        : `<div class="stop-pic stop-pic-empty"><span>${isNext ? "COMING SOON" : "NO FLYER"}</span></div>`;
      return `<li class="stop${i % 2 ? " is-right" : ""}${isNext ? " is-next" : ""}">
        <div class="stop-card">${pic}
          <div class="stop-text"><span class="stop-date">${isNext ? "<em>NEXT</em>" : ""}${esc(e.date.replace(/-/g, "."))}</span>
          <b>${esc(e.title)}</b>${place ? `<small>${esc(place)}</small>` : ""}
          ${e.infoUrl ? `<a class="stop-link" href="${esc(e.infoUrl)}" target="_blank" rel="noopener">詳細を見る</a>` : ""}</div>
        </div><span class="stop-pin" aria-hidden="true"></span></li>`;
    }).join("");
    const truckEl = $("#road-truck"), stops = [...road.querySelectorAll(".stop")];
    let rt = false;
    const roadUpdate = () => {
      rt = false;
      const r = road.getBoundingClientRect(), vh = window.innerHeight;
      const th = truckEl.offsetHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.5 - r.top) / (r.height || 1)));
      const y = p * (r.height - th);
      truckEl.style.transform = `translate3d(-50%, ${y}px, 0)`;
      const front = r.top + y + th;
      stops.forEach((li) => { const b = li.getBoundingClientRect(); li.classList.toggle("is-passed", front >= b.top + b.height * 0.35); });
    };
    window.addEventListener("scroll", () => { if (!rt) { rt = true; requestAnimationFrame(roadUpdate); } }, { passive: true });
    window.addEventListener("resize", roadUpdate);
    window.addEventListener("load", roadUpdate);
    roadUpdate();
  }

  // Next event + countdown
  const next = upcoming[0];
  if (next) {
    const box = $("#next-event");
    box.hidden = false;
    box.innerHTML = `<b>NEXT</b><span>${esc(next.date.replace(/-/g, "."))} ${esc(next.title)} @ ${esc(next.venue)}</span><span class="countdown" id="cd"></span>`;
    const tick = () => {
      const ms = toDate(next) - new Date();
      if (ms <= 0) { $("#cd").textContent = "TONIGHT"; return; }
      const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60;
      $("#cd").textContent = `${d}D ${String(h).padStart(2, "0")}H ${String(m).padStart(2, "0")}M`;
    };
    tick(); setInterval(tick, 30000);
  }

  // Structured data (Googleの検索結果にイベントが出やすくなる)
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "MusicGroup", name: C.name, genre: "Reggae", sameAs: Object.values(C.sns || {}).filter(Boolean) },
      ...upcoming.map((e) => ({
        "@type": "MusicEvent", name: e.title, startDate: e.date + "T" + (e.open || "00:00"),
        eventStatus: "https://schema.org/EventScheduled",
        location: { "@type": "Place", name: e.venue, address: e.city },
        performer: (e.lineup || []).map((n) => ({ "@type": "PerformingGroup", name: n })),
        ...(e.ticketUrl ? { offers: { "@type": "Offer", url: e.ticketUrl } } : {})
      }))
    ]
  };
  const s = document.createElement("script");
  s.type = "application/ld+json"; s.textContent = JSON.stringify(ld);
  document.head.appendChild(s);

  // ---------- Series ----------
  $("#series").innerHTML = SERIES.map((x) =>
    `<article class="card"><span class="freq">${esc(x.freq)}</span><h3>${esc(x.name)}</h3><p>${esc(x.desc)}</p></article>`
  ).join("");

  // ---------- Mix ----------
  const mixes = C.mixEmbeds || [];
  const videos = (C.videos || []).map((u) => u.split("?")[0].replace(/\/?$/, "/"));
  const reelHtml = videos.map((u) => `<div class="reel"><iframe loading="lazy" src="${esc(u)}embed/" title="Instagram Reel" allowtransparency="true" allow="encrypted-media; picture-in-picture" scrolling="no"></iframe></div>`).join("");
  const mixHtml = mixes.map((u) => `<iframe loading="lazy" allow="autoplay" src="${esc(u)}" title="Mix"></iframe>`).join("");
  $("#mixes").innerHTML = (reelHtml ? `<div class="reels">${reelHtml}</div>` : "") + (mixHtml ||
    ((C.tracks || []).length ? "" : '<div class="placeholder">Mix 準備中。SoundCloud / Mixcloud の埋め込みURLを config.js に追加すると表示されます。</div>'));

  // ---------- Track player（曲を再生すると波形・スピーカー・ロゴが音に合わせて揺れる） ----------
  const tracks = C.tracks || [];
  if (tracks.length) {
    $("#tracks").innerHTML = `<div class="player" id="player">
      <button class="player-btn" id="player-btn" aria-label="再生"><span class="i-play"></span></button>
      <div class="player-info"><b id="player-title"></b><small id="player-artist"></small>
        <div class="player-bar" id="player-bar"><i id="player-fill"></i></div></div>
      <span class="player-time" id="player-time">0:00</span>
      <audio id="player-audio" preload="none"></audio></div>
      ${tracks.length > 1 ? `<ol class="playlist" id="playlist">${tracks.map((t, i) => `<li><button data-t="${i}"><span class="pl-no">${String(i + 1).padStart(2, "0")}</span><span class="pl-t">${esc(t.title)}</span><span class="pl-a">${esc(t.artist || "")}</span></button></li>`).join("")}</ol>` : ""}`;
    const audio = $("#player-audio"), btn = $("#player-btn"), fill = $("#player-fill"), time = $("#player-time"), bar = $("#player-bar");
    let actx = null, analyser = null, cur = 0;
    const fmt = (x) => `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, "0")}`;
    const load = (i) => {
      cur = i; const t = tracks[i];
      audio.src = t.src; $("#player-title").textContent = t.title; $("#player-artist").textContent = t.artist || "";
      fill.style.transform = "scaleX(0)"; time.textContent = "0:00";
      document.querySelectorAll("#playlist button").forEach((b) => b.classList.toggle("is-cur", +b.dataset.t === i));
    };
    const ensureCtx = async () => {
      if (!actx) {
        try {
          actx = new (window.AudioContext || window.webkitAudioContext)();
          const src = actx.createMediaElementSource(audio);
          analyser = actx.createAnalyser(); analyser.fftSize = 1024; analyser.smoothingTimeConstant = .75;
          src.connect(analyser); analyser.connect(actx.destination);
          window.LG_ANALYSER = analyser;
        } catch (e) { /* 解析できない環境でも再生はする */ }
      }
      if (actx && actx.state === "suspended") await actx.resume();
    };
    load(0);
    btn.addEventListener("click", async () => { await ensureCtx(); if (audio.paused) audio.play(); else audio.pause(); });
    document.querySelectorAll("#playlist button").forEach((b) => b.addEventListener("click", async () => {
      await ensureCtx(); const i = +b.dataset.t;
      if (i === cur && !audio.paused) { audio.pause(); return; }
      if (i !== cur) load(i);
      audio.play();
    }));
    audio.addEventListener("ended", () => { if (cur < tracks.length - 1) { load(cur + 1); audio.play(); } });
    audio.addEventListener("play", () => { $("#player").classList.add("is-playing"); btn.setAttribute("aria-label", "一時停止"); window.LG_PLAYING = true; });
    audio.addEventListener("pause", () => { $("#player").classList.remove("is-playing"); btn.setAttribute("aria-label", "再生"); window.LG_PLAYING = false; });
    audio.addEventListener("timeupdate", () => {
      fill.style.transform = `scaleX(${audio.duration ? audio.currentTime / audio.duration : 0})`;
      time.textContent = fmt(audio.currentTime);
    });
    bar.addEventListener("click", (ev) => {
      if (!audio.duration) return;
      const r = bar.getBoundingClientRect();
      audio.currentTime = ((ev.clientX - r.left) / r.width) * audio.duration;
    });
  }

  // ---------- SNS ----------
  const ICON = {
    instagram: ["Instagram", "M12 7a5 5 0 100 10 5 5 0 000-10zm0 8.2A3.2 3.2 0 1112 8.8a3.2 3.2 0 010 6.4zM17.3 5.5a1.2 1.2 0 100 2.4 1.2 1.2 0 000-2.4zM12 2c-2.7 0-3 0-4.1.1C4.3 2.3 2.3 4.3 2.1 7.9 2 9 2 9.3 2 12s0 3 .1 4.1c.2 3.6 2.2 5.6 5.8 5.8 1.1.1 1.4.1 4.1.1s3 0 4.1-.1c3.6-.2 5.6-2.2 5.8-5.8.1-1.1.1-1.4.1-4.1s0-3-.1-4.1c-.2-3.6-2.2-5.6-5.8-5.8C15 2 14.7 2 12 2z"],
    x: ["X", "M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.2-8.3L1.8 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5z"],
    tiktok: ["TikTok", "M16.6 2h-3.3v13.4a2.9 2.9 0 11-2.9-2.9c.3 0 .6 0 .9.1V9.2a6.3 6.3 0 105.3 6.2V8.6a7.6 7.6 0 004.4 1.4V6.7a4.4 4.4 0 01-4.4-4.7z"],
    youtube: ["YouTube", "M23 7.2a3 3 0 00-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 001 7.2 31 31 0 00.6 12 31 31 0 001 16.8a3 3 0 002.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 002.1-2.1 31 31 0 00.4-4.8 31 31 0 00-.4-4.8zM9.7 15V9l5.8 3-5.8 3z"],
    soundcloud: ["SoundCloud", "M1 15.5l.4-2.5-.4-2.6c0-.1-.1-.2-.2-.2s-.2.1-.2.2L.2 13l.4 2.5c0 .1.1.2.2.2s.2-.1.2-.2zm2.2 1.3l.5-3.8-.5-3.9c0-.1-.1-.2-.2-.2s-.2.1-.2.2L2.4 13l.4 3.8c0 .1.1.2.2.2s.2-.1.2-.2zm2.3.3l.4-4.1-.4-5.5c0-.2-.1-.3-.3-.3s-.3.1-.3.3l-.4 5.5.4 4.1c0 .2.1.3.3.3s.3-.1.3-.3zm2.3 0l.4-4.1-.4-6.3c0-.2-.2-.4-.4-.4s-.4.2-.4.4l-.3 6.3.3 4.1c0 .2.2.4.4.4s.4-.2.4-.4zm2.4 0l.3-4.1-.3-7.6c0-.3-.2-.5-.5-.5s-.5.2-.5.5L9.2 13l.3 4.1c0 .3.2.5.5.5s.5-.2.5-.5zm9.2-7.6c-.4 0-.8.1-1.2.2A5.4 5.4 0 0013.1 5c-.4 0-.8.1-1.1.2-.2.1-.2.2-.2.4v11.6c0 .2.2.4.4.4h7.6a3.2 3.2 0 000-6.4z"],
    mixcloud: ["Mixcloud", "M20.5 9.2a5 5 0 00-9.6-1.5 3.9 3.9 0 00-5 3.7v.2A3.4 3.4 0 006.4 18h12.4a4.1 4.1 0 001.7-8.8zm-1.7 7.3H6.4a1.9 1.9 0 010-3.8h.9l-.1-1.3a2.4 2.4 0 014.6-1l.7 1.5.6-1.6a3.5 3.5 0 016.7 1l.1.8.7.3a2.6 2.6 0 01-1.8 4.1z"],
    line: ["LINE", "M12 3C6.5 3 2 6.6 2 11c0 3.9 3.5 7.2 8.3 7.9.3.1.8.2.9.5.1.3.1.7 0 1l-.1.9c0 .3-.2 1 .9.5s6-3.5 8.2-6.1C21.6 14.5 22 12.8 22 11c0-4.4-4.5-8-10-8zM8.3 13.4H6.4c-.3 0-.5-.2-.5-.5V9.1c0-.3.2-.5.5-.5s.5.2.5.5v3.3h1.4c.3 0 .5.2.5.5s-.2.5-.5.5zm2 -.5c0 .3-.2.5-.5.5s-.5-.2-.5-.5V9.1c0-.3.2-.5.5-.5s.5.2.5.5v3.8zm4.6 0c0 .2-.1.4-.3.5h-.2c-.2 0-.3-.1-.4-.2l-1.9-2.6v2.3c0 .3-.2.5-.5.5s-.5-.2-.5-.5V9.1c0-.2.1-.4.3-.5h.2c.2 0 .3.1.4.2l1.9 2.6V9.1c0-.3.2-.5.5-.5s.5.2.5.5v3.8zm3.1-2.4c.3 0 .5.2.5.5s-.2.5-.5.5h-1.4v.9H18c.3 0 .5.2.5.5s-.2.5-.5.5h-1.9c-.3 0-.5-.2-.5-.5V9.1c0-.3.2-.5.5-.5H18c.3 0 .5.2.5.5s-.2.5-.5.5h-1.4v.9H18z"]
  };
  const links = Object.entries(C.sns || {}).filter(([, u]) => u);
  const snsHtml = links.map(([k, u]) =>
    `<a href="${esc(u)}" target="_blank" rel="noopener" aria-label="${ICON[k][0]}"><svg viewBox="0 0 24 24"><path d="${ICON[k][1]}"/></svg><span>${ICON[k][0]}</span></a>`
  ).join("");
  $("#sns").innerHTML = snsHtml || '<p class="small">SNSアカウントは準備中です。</p>';
  $("#sns-footer").innerHTML = snsHtml;


  // ---------- Rental ----------
  const R = C.rental;
  if (R) {
    $("#rental-lead").textContent = R.lead || "";
    $("#rental-scenes").innerHTML = (R.scenes || []).map((x) => `<li>${esc(x)}</li>`).join("");
    const priceRow = (x) => `<li><span class="pl-name">${esc(x.name)}<small>${esc(x.detail || "")}</small></span><span class="pl-dots"></span><b>${esc(x.price)}</b></li>`;
    $("#rental-sets").innerHTML = (R.sets || []).map(priceRow).join("");
    $("#rental-items").innerHTML = (R.items || []).map(priceRow).join("");
    if (R.pa) {
      $("#rental-pa-price").textContent = R.pa.price || "";
      $("#rental-pa-desc").textContent = R.pa.desc || "";
      $("#rental-pa").innerHTML = (R.pa.items || []).map((x) => `<li>${esc(x)}</li>`).join("");
    }
    $("#rental-for").innerHTML = (R.forWho || []).map((x) => `<li>${esc(x)}</li>`).join("");
    const photos = R.photos || [];
    if ($("#rental-photos")) $("#rental-photos").innerHTML = photos.length
      ? photos.map((p) => `<a href="${esc(p.src)}" target="_blank" rel="noopener"><img src="${esc(p.src)}" alt="${esc(p.alt || "機材写真")}" loading="lazy"></a>`).join("")
      : ["Speaker", "DJ Controller", "Mixer"].map((t) => `<div class="photo-soon"><b>${t}</b><span>写真 準備中</span></div>`).join("");
    const dm = $("#rental-dm");
    if (R.dm) dm.href = R.dm; else dm.remove();
    $("#rental-note").textContent = R.note || "";
  } else {
    $("#rental").hidden = true;
  }

  // ---------- フォーム：依頼の種類ごとに入力欄を切り替える ----------
  const typeSel = document.getElementById("form-type");
  const extra = document.getElementById("form-extra");
  const msg = document.querySelector('#booking-form textarea[name="message"]');
  const upcomingNames = upcoming.map((e) => e.date.replace(/-/g, ".") + " " + e.title);
  const sel = (name, label, opts) => `<label>${label}<select name="${name}">${opts.map((o) => `<option>${esc(o)}</option>`).join("")}</select></label>`;
  const FORM_TYPES = {
    "イベントの予約・チケット": {
      html: () => (upcomingNames.length ? sel("event", "イベント", upcomingNames) : `<label>イベント名<input name="event"></label>`) +
        `<label>人数<input type="number" name="people" min="1" value="1" inputmode="numeric"></label>`,
      ph: "予約したいイベント、人数、質問などがあれば書いてください。"
    },
    "出演依頼（クラブ / バー）": { html: () => "", ph: "イベント名、日時、出演時間の目安、予算などを書いてください。決まっていない部分は空欄で大丈夫です。" },
    "出演依頼（フェス / 野外）": { html: () => "", ph: "イベント名、日時、場所、出演時間の目安、予算などを書いてください。" },
    "サウンドシステム貸出": {
      html: () => sel("plan", "希望プラン", ["DJセット", "フルセット", "機材単体", "まだ決めていない"]) +
        sel("pa", "PAサポート（当日の音響）", ["希望しない", "希望する", "相談したい"]),
      ph: "利用日数、場所、使いたい機材、人数の目安などを書いてください。"
    },
    "プライベートパーティー": { html: () => "", ph: "日時、場所、人数、やりたいことなどを書いてください。" },
    "スポンサー・協賛": {
      html: () => sel("sponsor", "希望の協賛の形", ["イベントへの協賛", "フライヤー・SNSでの紹介", "会場での出店・物販", "物品の提供", "長期パートナー", "まだ決めていない"]),
      ph: "会社名・お店の名前、協賛したいイベント、ご予算の目安などを書いてください。"
    },
    "取材・メディア": { html: () => "", ph: "媒体名、取材の内容、希望の日時を書いてください。" },
    "その他": { html: () => "", ph: "" }
  };
  const applyType = () => {
    if (!typeSel) return;
    const t = FORM_TYPES[typeSel.value] || { html: () => "", ph: "" };
    extra.innerHTML = t.html();
    if (msg) msg.placeholder = t.ph;
  };
  if (typeSel) { typeSel.addEventListener("change", applyType); applyType(); }

  // スケジュールの「予約・問い合わせ」→ フォームへ移動し、イベント名を入れておく
  document.addEventListener("click", (ev) => {
    const r = ev.target.closest(".js-reserve");
    if (!r || !typeSel) return;
    typeSel.value = "イベントの予約・チケット"; applyType();
    const evSel = extra.querySelector('[name="event"]');
    if (evSel) evSel.value = r.dataset.event;
  });

  // 「フォームで問い合わせる」で依頼の種類を自動選択
  document.querySelectorAll("[data-booking-type]").forEach((a) =>
    a.addEventListener("click", () => {
      if (typeSel) { typeSel.value = a.dataset.bookingType; applyType(); }
    })
  );

  // ---------- Instagram ----------
  const ig = (C.sns || {}).instagram;
  if (ig) { $("#ig-phone").href = ig; $("#ig-handle").href = ig; }

  // ---------- Booking form ----------
  // FormSubmit（https://formsubmit.co）経由で loversgreen0914@gmail.com に届く。
  // 最初の1通だけ、届いた確認メールの「Activate Form」を押すと以後そのまま届くようになる。
  const form = $("#booking-form"), status = $("#form-status");
  const gmailLink = (sub, body) => `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(C.email)}&su=${encodeURIComponent(sub)}&body=${encodeURIComponent(body)}`;
  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const data = new FormData(form);
    const subject = "[Lover's Green] " + (data.get("type") || "お問い合わせ") + "（" + (data.get("name") || "") + "）";
    const body = [...data.entries()].map(([k, v]) => `${k}: ${v}`).join("\n");
    const fallback = `送信できませんでした。お手数ですが <a href="${gmailLink(subject, body)}" target="_blank" rel="noopener">Gmailで送る</a> か、${esc(C.email)} へ直接ご連絡ください。`;
    if (!C.formEndpoint) { status.innerHTML = fallback; return; }
    status.textContent = "送信中...";
    const btn = form.querySelector('button[type="submit"]'); btn.disabled = true;
    try {
      const payload = Object.fromEntries(data.entries());
      payload._subject = subject; payload._template = "table"; payload._replyto = data.get("email");
      const r = await fetch(C.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(payload) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || String(j.success) !== "true") throw new Error(j.message || r.status);
      form.reset();
      status.textContent = "送信しました。数日以内にご連絡します。";
    } catch (e) {
      status.innerHTML = fallback;
    } finally { btn.disabled = false; }
  });

  // ---------- 各パーティーの写真（外部ページへ） ----------
  const PH = C.photos || {};
  const withPhotos = EVENTS.filter((e) => e.photosUrl).sort((a, b) => b.date.localeCompare(a.date));
  $("#photo-cta").innerHTML = PH.folderUrl
    ? `<a class="btn btn-primary" href="${esc(PH.folderUrl)}" target="_blank" rel="noopener">写真フォルダを開く（Googleドライブ）</a>`
    : `<span class="btn btn-ghost is-disabled" aria-disabled="true">写真フォルダ 準備中</span>`;
  $("#photo-list").innerHTML = withPhotos.map((e) => `<li><a href="${esc(e.photosUrl)}" target="_blank" rel="noopener">
      ${e.flyer ? `<img src="${esc(e.flyer)}" alt="" loading="lazy">` : ""}
      <span><b>${esc(e.date.replace(/-/g, "."))}</b>${esc(e.title)}</span><em>写真を見る</em></a></li>`).join("");

  // events.js の photosUrl に写真のページ（Googleフォト / Googleドライブ / カメラマンのInstagram など）を入れるとボタンが出る。

  // ---------- 動き：スクロールで要素がふわっと出る ----------
  const revealSel = [".section .eyebrow", ".section h2", ".section .lead", ".about-logo", ".prose p", ".card", "#event-list .event",
    ".photo-cta", ".photo-list li", ".rental-flyer", ".rental-box", ".rental-for", ".player", ".roadmap li", ".phone", ".form", ".ig-handle"].join(",");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
    }), { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    const arm = () => document.querySelectorAll(revealSel).forEach((el) => {
      if (el.classList.contains("reveal") || el.closest("#drive")) return;
      const sibs = el.parentElement ? [...el.parentElement.children].filter((c) => c.matches(revealSel)) : [];
      el.style.setProperty("--d", `${Math.min(sibs.indexOf(el), 5) * 0.08}s`);
      el.classList.add("reveal"); io.observe(el);
    });
    arm();
    // スケジュールのタブ切り替えで増えた行にも付ける
    document.querySelectorAll(".filter button").forEach((b) => b.addEventListener("click", () => setTimeout(arm, 0)));
  }
})();
