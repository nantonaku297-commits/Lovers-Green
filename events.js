// ===== スケジュール =====
// 1件ずつ追加するだけで、日付が過ぎたものは自動で「Past」に移ります。
// type: "own"（主催）/ "guest"（出演）
// flyer: flyersフォルダの画像。空なら非表示。
// ticketUrl: 前売り券の販売ページ。入れると「チケットを買う」ボタンが出る。
// status: 予定のイベントに出すバッジ。例：["前売り受付中", "当日券あり", "DM予約可"]。空なら出ない。
// photosUrl: 当日の写真のページ（Googleフォトの共有アルバムなど）。入れると「当日の写真を見る」ボタンが出る。
window.EVENTS = [
  {
    date: "2024-09-14", open: "19:30", close: "21:30",
    title: "Lover's Green vol.1 DJ Cruising Party",
    venue: "みなとみらい ぷかり桟橋", city: "Yokohama", type: "own",
    lineup: ["YUKI", "RAKU", "and more"],
    note: "Photo: Yuto / Tokiharu / Ryunosuke",
    price: "¥12,000（Drink Free / 120名限定）",
    flyer: "flyers/2024-09-14.jpg"
  },
  {
    date: "2024-11-02", open: "18:00", close: "23:00",
    title: "LOVER'S GREEN vol.2 DJ Halloween Party",
    venue: "Frequency Chigasaki", city: "Chigasaki", type: "own",
    lineup: ["Raku", "Rin", "Taneto", "Takeru", "Yuki", "3cats"],
    note: "Photo: Yuto / Tokiharu / Ryunosuke",
    price: "Door F ¥2,500 / M ¥3,000",
    flyer: "flyers/2024-11-02.jpg"
  },
  {
    date: "2025-02-07", open: "20:00", close: "25:00",
    title: "LOVER'S GREEN MUSIC PARTY",
    venue: "PALMNY HOUSE", city: "Chigasaki", type: "own",
    lineup: ["Sweety Dogg", "Seed Man", "Dengg"],
    price: "",
    flyer: "flyers/2025-02-07.jpg"
  },
  {
    date: "2025-03-01", open: "17:00", close: "22:30",
    title: "LOVER'S GREEN MUSIC PARTYYY -Be Happy-",
    venue: "Frequency Chigasaki", city: "Chigasaki", type: "own",
    lineup: ["Sweetydogg", "Luna", "Yzn", "Kosa (LIVE)", "3cats", "Seedman & F.P Journey", "Raku"],
    price: "",
    flyer: "flyers/2025-03-01.jpg"
  },
  {
    date: "2025-04-25", open: "17:30", close: "22:00",
    title: "LOVER'S GREEN",
    venue: "楽園（ブランチ茅ヶ崎2 1F）", city: "Chigasaki", type: "own",
    lineup: ["導楽 (Special Guest)", "Seedman", "Raku", "HIGH SOUND", "Goodmawning"],
    price: "¥4,000",
    note: "Special Guest: 導楽 / Used & Flea Market: Tsukihi, Sakaken / Food: Bistro楽, 楽園 / Photo: Yuto",
    flyer: "flyers/2025-04-25.jpg"
  },
  {
    date: "2025-08-09", open: "17:00", close: "22:45",
    title: "LOVER'S GREEN",
    venue: "Frequency Chigasaki", city: "Chigasaki", type: "own",
    lineup: ["Youth of Roots (Band Live Showcase)", "Seedman", "Raku", "High Sound", "Goodmawning", "Sweetydogg", "Zion"],
    note: "Photo: Yuto",
    price: "¥3,500",
    flyer: "flyers/2025-08-09.jpg"
  },
  {
    date: "2025-09-20", open: "15:00", close: "22:15",
    title: "LOVER'S GREEN 1st Anniversary Dance Party",
    venue: "Frequency Chigasaki", city: "Chigasaki", type: "own",
    lineup: ["KING LIFE STAR (Special Guest)", "Sweetydogg", "K3", "yui", "Luna", "yuzan", "zion", "4CATS", "Kippei", "Seedman", "Raku"],
    price: "¥3,000",
    note: "Live Paint: Ken / Photo: Yuto, Dara",
    flyer: "flyers/2025-09-20.jpg"
  },
  {
    date: "2026-01-17", open: "14:00", close: "22:00",
    title: "LOVER'S GREEN vol.9 ネオトキワ未来ツアー横浜編",
    venue: "BACKYARD Brooklyn Park Yokohama", city: "Yokohama", type: "own",
    lineup: ["Neo Tokiwa (Special Guest Live)", "Wency", "ruca with Yuten", "KING LIFE STAR (Sound System)", "Ace Souljah fr Cool Runnings", "Yuzan", "Sweetydogg", "Zion fr Cool Runnings", "Seedman", "High Sound", "Luna", "Kippei"],
    note: "Neo Tokiwa: Zendaman, SOMAJI, Jr.SANTA, ARIWA, Yoppy, U the Star, Tanzi",
    price: "¥2,500（14:00-15:00 限定100名）/ ¥4,000",
    flyer: "flyers/2026-01-17.jpg"
  },
  {
    date: "2026-05-30", open: "16:00", close: "23:00",
    title: "LOVER'S GREEN vol.10 Time To Get Loud",
    venue: "Frequency Chigasaki", city: "Chigasaki", type: "own",
    lineup: ["DJ ACE from Jahworks", "YZN", "LUNA", "SEEDMAN", "SWEETYDOGG", "KIPPEI", "TK"],
    price: "",
    note: "Food: Frequency Chigasaki (Yuno), Bistro楽 (Raku)",
    flyer: "flyers/2026-05-30.jpg"
  },
  {
    date: "2026-07-04", open: "16:00", close: "23:00",
    title: "LOVER'S GREEN vol.11",
    venue: "Frequency Chigasaki", city: "Chigasaki", type: "own",
    lineup: ["ZENDAMAN (Special Guest)", "ONEDER (Special Guest)", "Narse (Live)", "Sweetydogg", "kippei", "YZN", "Father Bros", "CLUCHAUS", "IBJ", "MAPO"],
    note: "MC: Zion, Seedman / PA & System: 三四音響 / Food: Bistro楽",
    price: "¥3,000（16:00-18:00）/ ¥3,500（18:00-）",
    flyer: "flyers/2026-07-04.jpg"
  },
  {
    date: "2026-10-10", open: "16:00", close: "23:00",
    title: "LOVER'S GREEN vol.12 2nd Anniversary",
    venue: "Frequency Chigasaki", city: "Chigasaki", type: "own",
    lineup: ["Youth of Roots (Special Guest)", "Yoppy (Special Guest)", "King Life Star", "Madmyaz", "Lover's Green Sound", "IBJ", "Kippei", "YZN", "Zion"],
    price: "¥3,500（Lover's Green IG Follower）",
    note: "Sound System: 三四音響 / Photo: Shunsuke, Sousuke / Supported by HABUSH",
    flyer: "flyers/2026-10-10.jpg"
  },
  {
    date: "2026-11-09", open: "16:00", close: "21:00",
    title: "GREEN MONDAY グリマン",
    venue: "山吹", city: "辻堂", type: "own",
    lineup: ["Lovers Green & Friends"],
    price: "ADM ¥1,000",
    note: "21:00からLounge Time",
    flyer: "flyers/2026-11-09.jpg"
  },
  {
    date: "2026-12-12", open: "15:00", close: "23:00",
    title: "LOVER'S GREEN vol.13 Xmas \"White\" Party",
    venue: "BUTCHER No Ginger", city: "江ノ島", type: "own",
    lineup: ["Star I (Live)", "bopcat.jr (Live)", "Narse crew (Live)", "kiki (Live)", "Leo (Live)", "Wency (Live)", "Slowdy (Live)", "MARRZ (Live)", "Lover's Green Sound", "YZN", "Zion", "Kippei", "Nambali & Minato", "Raku", "Luna", "meg", "CLUCHAUS"],
    price: "¥2,000",
    note: "ドレスコード \"White\"（全身白でもワンポイントでもOK）/ reggae, dancehall, hiphop, afrobeats, house, jungle / Photo: Dara / VJ: SHEGAR",
    infoUrl: "https://www.instagram.com/p/DfzTqFlmv5n/",
    flyer: "flyers/2026-12-12.jpg"
  }
];

// ===== 主催イベントシリーズの紹介 =====
window.SERIES = [
  {
    name: "Lover's Green",
    desc: "Frequency（茅ヶ崎）、BUTCHER No Ginger（江ノ島）、Backyard（横浜）を中心に開くメインパーティー。Artist / DJ / Sound / Live paint / VJをゲストに呼び、季節に合わせて開催。",
    freq: "Main Party"
  },
  {
    name: "Cruising Party",
    desc: "年に1度の横浜みなとみらいクルージング。Lover's Greenが始動したイベント。",
    freq: "年1回 / 横浜"
  },
  {
    name: "IRIE SUNDAY",
    desc: "疲れた心をReggae musicで癒そう。海の風を感じながら、音楽、食事、物販出店を楽しめる茅ヶ崎の野外パーティー。",
    freq: "年2回 / 日曜・野外"
  },
  {
    name: "Green Monday",
    desc: "辻堂・山吹でのローカルパーティー。Lover's Green sound only。Jinta & Sayakaのフードも。月曜日から茅ヶ崎の風を感じたい人は是非。",
    freq: "毎月第4月曜 / 辻堂"
  }
];
