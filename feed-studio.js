// Feed post templates (1080x1350) for Instagram and Facebook. Drawing helpers come from banner-studio.js.
// Prices, steps, and guarantee terms repeat data.js and the Garansi page; change them there first.

const FEED_W = 1080;
const FEED_H = 1350;
const FEED_FOOT_H = 104;

const BRAND_THEME = {
  bgStops: ["#10b3ac", "#1b9fdc", "#2f74e8"],
  footerTint: "7, 45, 98",
  pillAccent: "#0b3b7c",
  itemText: "#0b3a66",
  priceBg: "#ccfbf1",
  priceText: "#0f766e",
};

function charTheme(game, id) {
  return GAME_THEMES[game].characters.find((c) => c.id === id);
}

const FEED_POSTS = [
  {
    id: "kenalan",
    name: "Kenalan",
    layout: "intro",
    theme: () => BRAND_THEME,
    title1: "KENALAN SAMA",
    title2: "SAFAVIN STORE",
    sub: "Jasa joki Genshin Impact & Honkai: Star Rail",
    lines: [
      "Akun numpuk tugas tapi waktu main tipis? Titip ke kami. Semua dikerjakan manual oleh tim Safavin, tanpa cheat atau script.",
      "Genshin Impact | Rawat akun, Abyss, IT, Explore 100%, Quest, Fate",
      "Honkai: Star Rail | Rawat akun, MoC, PF, AS, Universe, Story",
    ],
    note: "Bisa DP 50% dan Rekber",
  },
  {
    id: "cara-order",
    name: "Cara Order",
    layout: "steps",
    theme: () => BRAND_THEME,
    mascot: "assets/mascot/mascot-checklist.png",
    title1: "CARA ORDER",
    title2: "4 LANGKAH",
    sub: "Pilih, isi, bayar, tinggal pantau",
    lines: [
      "Pilih Paket | Tentukan layanan, varian, dan kecepatan pengerjaan.",
      "Isi UID & Jam Main | Tulis server, metode login, dan jadwal main harianmu.",
      "Bayar & Kirim Bukti | Lunas, DP 50%, atau lewat Rekber.",
      "Pantau di Order Room | Cek status login penjoki dan progress pesanan.",
    ],
    note: "Isi jam main dengan benar biar nggak bentrok login",
  },
  {
    id: "promo-genshin",
    name: "Promo Genshin",
    layout: "promo",
    game: "genshin",
    char: "furina",
    theme: () => charTheme("genshin", "furina"),
    title1: "PROMO OPENING",
    title2: "STARTER CARE",
    sub: "Khusus 10 pembeli pertama",
    oldPrice: "30K",
    price: "20K",
    lines: [
      "Rawat akun 7 hari (Daily + Resin + BP)",
      "Spiral Abyss 9-12, sesuai kemampuan akun",
      "Dikerjakan 100% manual",
    ],
    note: "Bisa DP 50% dan Rekber",
  },
  {
    id: "garansi",
    name: "Garansi",
    layout: "guarantee",
    theme: () => BRAND_THEME,
    mascot: "assets/mascot/mascot-shield-safe.png",
    title1: "GARANSI",
    title2: "3 HARI",
    sub: "Dihitung sejak progress order 100%",
    lines: [
      "Hasilnya sudah sesuai | Tekan Konfirmasi Selesai, lunasi sisa DP kalau ada, lalu ganti password sementara.",
      "Hasilnya belum sesuai | Tekan Lapor Kendala di Order Room. Penjoki akan mengecek ulang pengerjaannya.",
      "Pakai password sementara | Ganti lagi setelah pesanan dikonfirmasi selesai.",
    ],
    note: "Cek akun dulu, baru tekan Konfirmasi Selesai",
  },
  {
    id: "promo-hsr",
    name: "Promo HSR",
    layout: "promo",
    game: "hsr",
    char: "firefly",
    theme: () => charTheme("hsr", "firefly"),
    title1: "PROMO OPENING",
    title2: "TRAILBLAZER",
    sub: "Khusus 10 pembeli pertama",
    oldPrice: "35K",
    price: "20K",
    lines: [
      "Rawat akun 7 hari (TB Power + Daily)",
      "1 mode endgame, sesuai kemampuan akun",
      "Dikerjakan 100% manual",
    ],
    note: "Bisa DP 50% dan Rekber",
  },
  {
    id: "faq",
    name: "FAQ",
    layout: "faq",
    theme: () => BRAND_THEME,
    mascot: "assets/mascot/mascot-headset-cs.png",
    title1: "FAQ",
    title2: "SERING DITANYA",
    sub: "",
    lines: [
      "Pakai cheat nggak? | Nggak. Semua dikerjakan manual oleh tim Safavin, tanpa cheat atau script.",
      "Nanti bentrok login? | Tulis jam mainmu saat order, lalu cek status login penjoki di Order Room.",
      "Harus lunas di awal? | Boleh lunas, DP 50%, atau Rekber lewat itemku dan GTNest.",
      "Kalau hasilnya kurang? | Ada garansi 3 hari. Tekan Lapor Kendala, nanti dicek ulang.",
    ],
    note: "Masih bingung? Tanya di kolom komentar",
  },
  {
    id: "endgame-genshin",
    name: "Endgame Genshin",
    layout: "pricelist",
    game: "genshin",
    char: "raiden",
    theme: () => charTheme("genshin", "raiden"),
    title1: "JOKI ENDGAME",
    title2: "GENSHIN",
    sub: "Tinggal terima Primogem",
    lines: [
      "Spiral Abyss 9-12 | 15K",
      "Imaginarium Theater | 15K",
      "Theater Lunar Mode | 20K",
      "Stygian Onslaught | 15K",
      "Endgame Duo (Abyss + IT) | 25K",
    ],
    note: "Full star tidak dijamin, hasil tergantung akun",
  },
  {
    id: "cara-bayar",
    name: "Cara Bayar",
    layout: "payment",
    theme: () => BRAND_THEME,
    mascot: "assets/mascot/mascot-holding-coin.png",
    title1: "BAYARNYA",
    title2: "BISA PILIH",
    sub: "Pilih cara yang paling nyaman",
    lines: [
      "Lunas | Bayar penuh di awal, jadi nggak ada sisa tagihan lagi.",
      "DP 50% | Bayar setengah dulu, sisanya setelah pesanan selesai.",
      "Rekber | Dana ditahan itemku atau GTNest sampai kamu konfirmasi.",
    ],
    note: "Simpan bukti bayar untuk verifikasi Admin CS",
  },
  {
    id: "endgame-hsr",
    name: "Endgame HSR",
    layout: "pricelist",
    game: "hsr",
    char: "robin",
    theme: () => charTheme("hsr", "robin"),
    title1: "JOKI ENDGAME",
    title2: "STAR RAIL",
    sub: "Tinggal terima Stellar Jade",
    lines: [
      "MoC / PF / AS per lantai | 10K",
      "Endgame Trio (3 mode) | 40K+",
      "Weekly Points | 15K",
      "Divergent + Weekly Points | 25K",
      "Gold & Gears / Swarm per World | 25K",
    ],
    note: "Full star tidak dijamin, hasil tergantung akun",
  },
];

const FEED_DEFAULTS = JSON.parse(JSON.stringify(FEED_POSTS));

const feed = {
  postId: "kenalan",
  instagram: "@safavin.store",
  facebook: "Safavin Store",
  whatsapp: "Cek di bio",
};

const GAME_ITEMS = {
  genshin: ["assets/cards/gi-primogem.png", "assets/cards/gi-if.png"],
  hsr: ["assets/cards/hsr-jade.png", "assets/cards/hsr-pass.png"],
};

const inter = (weight) => (px) => `${weight} ${px}px Inter, sans-serif`;

function splitPair(line) {
  const at = line.indexOf("|");
  return at < 0 ? [line.trim(), ""] : [line.slice(0, at).trim(), line.slice(at + 1).trim()];
}

function wrapText(ctx, text, maxW) {
  const out = [];
  let line = "";
  text.split(/\s+/).forEach((word) => {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > maxW) {
      out.push(line);
      line = word;
    } else {
      line = next;
    }
  });
  if (line) out.push(line);
  return out;
}

// Shrinks the font until the wrapped text fits the box, then draws it. Returns the drawn height.
function drawParagraph(ctx, text, x, y, maxW, maxH, startPx, weight, color, align = "left") {
  let px = startPx;
  let rows;
  do {
    ctx.font = inter(weight)(px);
    rows = wrapText(ctx, text, maxW);
    if (rows.length * px * 1.34 <= maxH) break;
    px -= 1;
  } while (px > 14);
  ctx.save();
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  rows.forEach((row, i) => ctx.fillText(row, align === "center" ? x + maxW / 2 : x, y + px * 0.98 + i * px * 1.34));
  ctx.restore();
  return rows.length * px * 1.34;
}

// Heading plus wrapped body, centered as one block inside a card of height h
function drawCardText(ctx, name, body, x, y, w, h, theme, namePx = 37, bodyPx = 27) {
  ctx.save();
  namePx = fitFont(ctx, name, namePx, 22, w, inter(800));
  ctx.font = inter(600)(bodyPx);
  const rows = body ? Math.min(2, wrapText(ctx, body, w).length) : 0;
  const top = y + (h - namePx * 1.2 - rows * bodyPx * 1.34) / 2;
  ctx.fillStyle = theme.pillAccent;
  ctx.textBaseline = "alphabetic";
  ctx.font = inter(800)(namePx);
  ctx.fillText(name, x, top + namePx * 0.92);
  ctx.restore();
  if (rows) drawParagraph(ctx, body, x, top + namePx * 1.2, w, bodyPx * 2.7, bodyPx, 600, "#475569");
}

function drawImageH(ctx, img, x, y, h, flip = false) {
  if (!img) return 0;
  const w = (img.width / img.height) * h;
  ctx.save();
  ctx.shadowColor = "rgba(3, 20, 50, 0.4)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  if (flip) {
    ctx.translate(x + w, y);
    ctx.scale(-1, 1);
    ctx.drawImage(img, 0, 0, w, h);
  } else {
    ctx.drawImage(img, x, y, w, h);
  }
  ctx.restore();
  return w;
}

function drawFeedBackground(ctx, theme, splash) {
  const bg = ctx.createLinearGradient(0, 0, FEED_W, FEED_H);
  bg.addColorStop(0, theme.bgStops[0]);
  bg.addColorStop(0.5, theme.bgStops[1]);
  bg.addColorStop(1, theme.bgStops[2]);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, FEED_W, FEED_H);

  if (splash) drawCoverImage(ctx, splash, 0, 0, FEED_W, FEED_H, 0.12);

  // Slanted light panels give the flat gradient some depth
  [[-160, 210, 0.1], [130, 70, 0.13], [700, 250, 0.09], [1010, 90, 0.14]].forEach(([x, w, a]) => {
    ctx.fillStyle = `rgba(255, 255, 255, ${a})`;
    ctx.beginPath();
    ctx.moveTo(x + 420, 0);
    ctx.lineTo(x + 420 + w, 0);
    ctx.lineTo(x + w - 60, FEED_H);
    ctx.lineTo(x - 60, FEED_H);
    ctx.closePath();
    ctx.fill();
  });

  const glow = ctx.createRadialGradient(FEED_W / 2, 380, 30, FEED_W / 2, 380, 620);
  glow.addColorStop(0, "rgba(255, 255, 255, 0.5)");
  glow.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, FEED_W, FEED_H);

  // Halftone corners, fading toward the middle
  const dots = (ox, oy, dx, dy) => {
    for (let r = 0; r < 11; r += 1) {
      for (let c = 0; c < 11 - r; c += 1) {
        ctx.fillStyle = `rgba(255, 255, 255, ${0.34 * (1 - (r + c) / 11)})`;
        ctx.beginPath();
        ctx.arc(ox + dx * c * 24, oy + dy * r * 24, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };
  dots(FEED_W - 16, 18, -1, 1);
  dots(16, FEED_H - FEED_FOOT_H - 18, 1, -1);
}

function drawFeedSparkles(ctx) {
  [[74, 236, 26], [1008, 330, 30], [944, 214, 15], [48, 610, 16], [1040, 700, 18]].forEach(([x, y, r]) => {
    drawSparkle(ctx, x, y, r, "#fff3b0");
  });
}

// White tab hanging from the top edge, the same spot on every post
function drawBrandTab(ctx, crest, theme) {
  ctx.save();
  ctx.shadowColor = "rgba(3, 20, 50, 0.3)";
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = "#ffffff";
  roundRectPath(ctx, 48, -40, 330, 124, 26);
  ctx.fill();
  ctx.restore();
  drawMascotCrest(ctx, crest, 98, 40, 32, theme.pillAccent);
  ctx.save();
  ctx.fillStyle = theme.pillAccent;
  ctx.textBaseline = "middle";
  fitFont(ctx, "SAFAVIN STORE", 27, 18, 218, getDisplayFont);
  ctx.fillText("SAFAVIN STORE", 144, 42);
  ctx.restore();
}

function drawGameLogo(ctx, logo, game, theme) {
  if (!logo || !game) return;
  const h = game === "hsr" ? 100 : 72;
  const w = (logo.width / logo.height) * h;
  ctx.save();
  ctx.shadowColor = `rgba(${theme.footerTint}, 0.8)`;
  ctx.shadowBlur = 14;
  ctx.drawImage(GAME_THEMES[game].invertLogoWhite ? getWhiteTintedCanvas(logo) : logo, FEED_W - 48 - w, 50 - h / 2, w, h);
  ctx.restore();
}

// Slanted two-line title: white then yellow, joined by one thick outline
function drawPopTitle(ctx, line1, line2, cx, top, maxW, theme, size1 = 92, size2 = 124) {
  const rows = [
    { text: line1.trim().toUpperCase(), px: size1, from: "#ffffff", to: "#d8efff" },
    { text: line2.trim().toUpperCase(), px: size2, from: "#fff07a", to: "#ffc21a" },
  ].filter((r) => r.text);
  let y = 0;
  rows.forEach((r) => {
    r.px = fitFont(ctx, r.text, r.px, 30, maxW, getDisplayFont);
    y += r.px * 0.9;
    r.y = y;
    y += r.px * 0.12;
  });

  ctx.save();
  ctx.translate(cx, top);
  ctx.transform(1, -0.045, -0.12, 1, 0, 0);
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.lineJoin = "round";
  const each = (fn) => rows.forEach((r) => {
    ctx.font = getDisplayFont(r.px);
    fn(r);
  });
  ctx.shadowColor = "rgba(3, 20, 50, 0.45)";
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 12;
  ctx.strokeStyle = theme.pillAccent;
  ctx.lineWidth = 34;
  each((r) => ctx.strokeText(r.text, 0, r.y));
  ctx.shadowColor = "transparent";
  each((r) => ctx.strokeText(r.text, 0, r.y));
  each((r) => {
    const g = ctx.createLinearGradient(0, r.y - r.px * 0.72, 0, r.y);
    g.addColorStop(0, r.from);
    g.addColorStop(1, r.to);
    ctx.fillStyle = g;
    ctx.fillText(r.text, 0, r.y);
  });
  ctx.restore();
  return top + y;
}

// White card on a solid offset edge, like a sticker
function drawStickerCard(ctx, x, y, w, h, r, theme, fill = "#ffffff") {
  ctx.save();
  ctx.shadowColor = "rgba(3, 20, 50, 0.26)";
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = theme.pillAccent;
  roundRectPath(ctx, x, y + 7, w, h, r);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = fill;
  roundRectPath(ctx, x, y, w, h, r);
  ctx.fill();
}

function drawRibbon(ctx, text, cx, y, theme, px = 27) {
  if (!text.trim()) return;
  ctx.save();
  px = fitFont(ctx, text, px, 16, FEED_W - 220, inter(800));
  const w = ctx.measureText(text).width + 64;
  const h = px * 1.95;
  ctx.translate(cx, y);
  ctx.transform(1, 0, -0.18, 1, 0, 0);
  ctx.shadowColor = "rgba(3, 20, 50, 0.3)";
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = theme.pillAccent;
  roundRectPath(ctx, -w / 2, 0, w, h, 14);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 0, h / 2 + 1);
  ctx.restore();
}

function drawNote(ctx, text, y) {
  if (!text.trim()) return;
  ctx.save();
  const px = fitFont(ctx, text, 27, 16, FEED_W - 200, inter(800));
  const w = ctx.measureText(text).width + 60;
  ctx.shadowColor = "rgba(3, 20, 50, 0.28)";
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = "#fbbf24";
  roundRectPath(ctx, (FEED_W - w) / 2, y, w, 56, 28);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.fillStyle = "#0f172a";
  ctx.font = inter(800)(px);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, FEED_W / 2, y + 29);
  ctx.restore();
}

function drawFeedFooter(ctx, theme) {
  const y = FEED_H - FEED_FOOT_H;
  ctx.fillStyle = `rgb(${theme.footerTint})`;
  ctx.fillRect(0, y, FEED_W, FEED_FOOT_H);
  ctx.fillStyle = "#fbbf24";
  ctx.fillRect(0, y, FEED_W, 6);
  studio.instagram = feed.instagram;
  studio.facebook = feed.facebook;
  studio.whatsapp = feed.whatsapp;
  drawSocialRow(ctx, 96, y + 30, FEED_W - 110, 1.12);
}

function drawCheck(ctx, cx, cy, r, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = r * 0.26;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.42, cy + r * 0.04);
  ctx.lineTo(cx - r * 0.1, cy + r * 0.36);
  ctx.lineTo(cx + r * 0.46, cy - r * 0.3);
  ctx.stroke();
  ctx.restore();
}

function drawAlert(ctx, cx, cy, r, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  roundRectPath(ctx, cx - r * 0.13, cy - r * 0.56, r * 0.26, r * 0.7, r * 0.13);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy + r * 0.44, r * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawNumberBadge(ctx, n, cx, cy, r, theme) {
  ctx.save();
  ctx.fillStyle = "#fbbf24";
  ctx.strokeStyle = theme.pillAccent;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = theme.pillAccent;
  ctx.font = getDisplayFont(r * 1.15);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(n), cx, cy + r * 0.07);
  ctx.restore();
}

// x/y/h place the cutout inside the 1080x1350 post
const FEED_CHAR_POS = {
  promo: {
    furina: { x: 170, y: 70, h: 1240 },
    firefly: { x: 48, y: 44, h: 1180 },
  },
  pricelist: {
    raiden: { x: 330, y: 70, h: 1180 },
    robin: { x: -20, y: -190, h: 1620, fadeLeft: [430, 580] },
  },
};

// Clears scenery on the cutout's left side; fadeLeft holds post x positions
function fadeCutoutLeft(img, pos) {
  const k = img.height / pos.h;
  const off = document.createElement("canvas");
  off.width = img.width;
  off.height = img.height;
  const octx = off.getContext("2d");
  octx.drawImage(img, 0, 0);
  octx.globalCompositeOperation = "destination-in";
  const g = octx.createLinearGradient((pos.fadeLeft[0] - pos.x) * k, 0, (pos.fadeLeft[1] - pos.x) * k, 0);
  g.addColorStop(0, "rgba(0, 0, 0, 0)");
  g.addColorStop(1, "rgba(0, 0, 0, 1)");
  octx.fillStyle = g;
  octx.fillRect(0, 0, off.width, off.height);
  return off;
}

const FEED_LAYOUTS = {
  intro(ctx, post, a, theme) {
    drawSoftFadedCutout(ctx, a.left, { x: -150, y: 104 }, (a.left.width / a.left.height) * 1080, 1080, 470, 690, FEED_W);
    drawSoftFadedCutout(ctx, a.right, { x: 400, y: 90 }, (a.right.width / a.right.height) * 1000, 1000, 470, 690, FEED_W);
    drawImageH(ctx, a.mascot, 372, 176, 400);
    drawPopTitle(ctx, post.title1, post.title2, 540, 520, 900, theme, 78, 124);
    drawRibbon(ctx, post.sub, 540, 762, theme, 28);

    const [about = "", ...games] = post.lines;
    drawStickerCard(ctx, 60, 840, 960, 142, 28, theme);
    ctx.font = inter(600)(28);
    const aboutH = Math.min(3, wrapText(ctx, about, 888).length) * 28 * 1.34;
    drawParagraph(ctx, about, 96, 840 + (142 - aboutH) / 2, 888, 116, 28, 600, theme.itemText, "center");
    const w = (960 - 28) / 2;
    games.slice(0, 2).forEach((line, i) => {
      const [name, body] = splitPair(line);
      const x = 60 + i * (w + 28);
      drawStickerCard(ctx, x, 1010, w, 142, 24, theme);
      const icon = i === 0 ? a.iconGi : a.iconHsr;
      ctx.save();
      roundRectPath(ctx, x + 20, 1030, 58, 58, 14);
      ctx.clip();
      if (icon) ctx.drawImage(icon, x + 20, 1030, 58, 58);
      ctx.restore();
      ctx.save();
      ctx.fillStyle = theme.pillAccent;
      ctx.textBaseline = "middle";
      fitFont(ctx, name, 30, 18, w - 116, inter(800));
      ctx.fillText(name, x + 92, 1060);
      ctx.restore();
      drawParagraph(ctx, body, x + 22, 1092, w - 44, 54, 21, 600, "#475569");
    });
    drawNote(ctx, post.note, 1174);
  },

  steps(ctx, post, a, theme) {
    drawPopTitle(ctx, post.title1, post.title2, 372, 150, 600, theme, 92, 112);
    drawImageH(ctx, a.mascot, 700, 112, 440);
    drawRibbon(ctx, post.sub, 366, 398, theme, 26);
    const top = 530;
    const h = 138;
    post.lines.slice(0, 4).forEach((line, i) => {
      const [name, body] = splitPair(line);
      const y = top + i * (h + 18);
      const x = 104;
      drawStickerCard(ctx, x, y, 916, h, 28, theme);
      drawNumberBadge(ctx, i + 1, x, y + h / 2, 48, theme);
      drawCardText(ctx, name, body, x + 76, y, 810, h, theme, 38);
    });
    drawNote(ctx, post.note, 1168);
  },

  guarantee(ctx, post, a, theme) {
    drawImageH(ctx, a.mascot, 60, 118, 480);
    drawPopTitle(ctx, post.title1, post.title2, 726, 180, 560, theme, 104, 150);
    drawRibbon(ctx, post.sub, 732, 480, theme, 24);
    const h = 168;
    post.lines.slice(0, 3).forEach((line, i) => {
      const [name, body] = splitPair(line);
      const y = 590 + i * (h + 24);
      drawStickerCard(ctx, 60, y, 960, h, 28, theme);
      if (i === 1) drawAlert(ctx, 124, y + h / 2, 36, "#e11d48");
      else drawCheck(ctx, 124, y + h / 2, 36, i ? "#0369a1" : "#059669");
      drawCardText(ctx, name, body, 190, y, 794, h, theme);
    });
    drawNote(ctx, post.note, 1168);
  },

  promo(ctx, post, a, theme) {
    const pos = FEED_CHAR_POS.promo[post.char];
    drawSoftFadedCutout(ctx, a.char, pos, (a.char.width / a.char.height) * pos.h, pos.h, 610, 800, FEED_W);
    if (a.items[0]) drawImageH(ctx, a.items[0], 60, 420, 150);
    if (a.items[1]) drawImageH(ctx, a.items[1], 880, 470, 140);
    drawPopTitle(ctx, post.title1, post.title2, 540, 590, 900, theme, 96, 132);
    drawRibbon(ctx, post.sub, 540, 848, theme, 28);

    drawStickerCard(ctx, 60, 932, 330, 220, 32, theme, "#fbbf24");
    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = "#7c2d12";
    ctx.font = inter(800)(36);
    const oldW = ctx.measureText(post.oldPrice).width;
    if (post.oldPrice.trim()) {
      ctx.fillText(post.oldPrice, 225, 986);
      ctx.fillRect(225 - oldW / 2 - 8, 971, oldW + 16, 5);
    }
    ctx.fillStyle = theme.pillAccent;
    fitFont(ctx, post.price, 128, 50, 290, getDisplayFont);
    ctx.fillText(post.price, 225, 1108);
    ctx.restore();

    drawStickerCard(ctx, 414, 932, 606, 220, 32, theme);
    post.lines.slice(0, 3).forEach((line, i) => {
      const cy = 978 + i * 64;
      drawCheck(ctx, 456, cy, 19, "#059669");
      ctx.save();
      ctx.fillStyle = theme.itemText;
      ctx.textBaseline = "middle";
      fitFont(ctx, line, 28, 17, 512, inter(700));
      ctx.fillText(line, 490, cy + 1);
      ctx.restore();
    });
    drawNote(ctx, post.note, 1176);
  },

  pricelist(ctx, post, a, theme) {
    const pos = FEED_CHAR_POS.pricelist[post.char];
    const art = pos.fadeLeft ? fadeCutoutLeft(a.char, pos) : a.char;
    drawSoftFadedCutout(ctx, art, pos, (a.char.width / a.char.height) * pos.h, pos.h, 900, 1200, FEED_W);
    drawPopTitle(ctx, post.title1, post.title2, 350, 168, 590, theme, 92, 118);
    drawRibbon(ctx, post.sub, 340, 414, theme, 27);
    const h = 96;
    post.lines.slice(0, 5).forEach((line, i) => {
      const [name, price] = splitPair(line);
      const y = 560 + i * (h + 24);
      const w = 640;
      drawStickerCard(ctx, 60, y, w, h, 26, theme);
      ctx.save();
      ctx.font = getDisplayFont(40);
      const pw = ctx.measureText(price).width + 44;
      ctx.fillStyle = "#fbbf24";
      roundRectPath(ctx, 60 + w - pw - 14, y + 14, pw, h - 28, 18);
      ctx.fill();
      ctx.fillStyle = theme.pillAccent;
      ctx.textBaseline = "middle";
      ctx.fillText(price, 60 + w - pw + 8, y + h / 2 + 3);
      ctx.fillStyle = theme.itemText;
      fitFont(ctx, name, 32, 18, w - pw - 70, inter(800));
      ctx.fillText(name, 90, y + h / 2 + 1);
      ctx.restore();
    });
    drawNote(ctx, post.note, 1168);
  },

  payment(ctx, post, a, theme) {
    drawPopTitle(ctx, post.title1, post.title2, 372, 158, 600, theme, 100, 116);
    drawImageH(ctx, a.mascot, 690, 112, 460);
    drawRibbon(ctx, post.sub, 366, 412, theme, 26);
    const h = 150;
    const colors = ["#0369a1", "#d97706", "#059669"];
    post.lines.slice(0, 3).forEach((line, i) => {
      const [name, body] = splitPair(line);
      const y = 560 + i * (h + 22);
      drawStickerCard(ctx, 60, y, 960, h, 28, theme);
      ctx.save();
      ctx.fillStyle = colors[i];
      roundRectPath(ctx, 78, y + 18, 236, h - 36, 20);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      fitFont(ctx, name.toUpperCase(), 42, 22, 206, getDisplayFont);
      ctx.fillText(name.toUpperCase(), 196, y + h / 2 + 3);
      ctx.restore();
      ctx.font = inter(700)(29);
      const rows = wrapText(ctx, body, 650).length;
      drawParagraph(ctx, body, 344, y + (h - rows * 29 * 1.34) / 2, 650, h - 20, 29, 700, theme.itemText);
    });
    drawPaymentStrip(ctx, 60, 1080, 960, 74, a.pay);
    drawNote(ctx, post.note, 1174);
  },

  faq(ctx, post, a, theme) {
    drawPopTitle(ctx, post.title1, post.title2, 640, 128, 660, theme, 150, 92);
    drawImageH(ctx, a.mascot, 66, 112, 320);
    const rowH = 186;
    post.lines.slice(0, 4).forEach((line, i) => {
      const [q, ans] = splitPair(line);
      const y = 420 + i * rowH;
      ctx.save();
      const px = fitFont(ctx, q, 30, 18, 700, inter(800));
      const qw = ctx.measureText(q).width + 60;
      ctx.restore();
      drawStickerCard(ctx, 60, y, qw, 58, 24, theme);
      ctx.save();
      ctx.font = inter(800)(px);
      ctx.fillStyle = theme.itemText;
      ctx.textBaseline = "middle";
      ctx.fillText(q, 90, y + 30);
      ctx.restore();

      ctx.save();
      ctx.shadowColor = "rgba(3, 20, 50, 0.26)";
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 5;
      ctx.fillStyle = theme.pillAccent;
      roundRectPath(ctx, 190, y + 76, 736, 92, 24);
      ctx.fill();
      ctx.restore();
      ctx.font = inter(600)(26);
      const rows = wrapText(ctx, ans, 676).length;
      drawParagraph(ctx, ans, 220, y + 76 + Math.max(8, (92 - rows * 26 * 1.34) / 2), 676, 78, 26, 600, "#ffffff");
      drawMascotCrest(ctx, a.crest, 980, y + 122, 38, "#fbbf24");
    });
    drawNote(ctx, post.note, 1172);
  },
};

function getFeedPost(id = feed.postId) {
  return FEED_POSTS.find((p) => p.id === id) || FEED_POSTS[0];
}

async function loadFeedAssets(post, theme) {
  const src = {
    crest: "assets/mascot-wave.png",
    mascot: post.layout === "intro" ? "assets/mascot/mascot-peek-bottom.png" : post.mascot,
    char: post.char && charTheme(post.game, post.char).cutout,
    splash: theme.splashBg,
    logo: post.game && GAME_THEMES[post.game].logo,
  };
  if (post.layout === "intro") {
    src.left = "assets/banners/char-furina-cutout.png";
    src.right = "assets/banners/char-firefly-portrait.png";
    src.iconGi = "assets/games/genshin-icon.png";
    src.iconHsr = "assets/games/hsr-icon.png";
  }
  const a = {};
  await Promise.all(Object.entries(src).filter(([, s]) => s).map(async ([k, s]) => {
    a[k] = await loadImage(s);
  }));
  a.items = await Promise.all((GAME_ITEMS[post.game] || []).map(loadImage));
  a.pay = post.layout === "payment" ? await Promise.all(PAYMENT_LOGOS.map((p) => loadImage(p.src))) : [];
  a.missing = Object.keys(src).some((k) => src[k] && !a[k]) || a.items.includes(null) || a.pay.includes(null);
  return a;
}

let feedToken = 0;

async function renderFeed(canvas = document.getElementById("feedCanvas"), post = getFeedPost()) {
  const token = ++feedToken;
  const theme = post.theme();
  const a = await loadFeedAssets(post, theme);
  if (token !== feedToken) return;
  if (a.missing) {
    setStudioStatus("Ada gambar yang gagal dimuat. Buka lewat server lokal (127.0.0.1).", true);
    return;
  }
  canvas.width = FEED_W;
  canvas.height = FEED_H;
  const ctx = canvas.getContext("2d");
  drawFeedBackground(ctx, theme, a.splash);
  drawFeedSparkles(ctx);
  FEED_LAYOUTS[post.layout](ctx, post, a, theme);
  drawBrandTab(ctx, a.crest, theme);
  drawGameLogo(ctx, a.logo, post.game, theme);
  drawFeedFooter(ctx, theme);
  setStudioStatus(`Siap diunduh: ${post.name}`);
}

function renderFeedPicker() {
  document.getElementById("feedPicker").innerHTML = FEED_POSTS.map((p, i) => `
    <button type="button" aria-pressed="${p.id === feed.postId}" onclick="setFeedPost('${p.id}')" class="bs-size-btn">
      <span class="bs-size-name">${i + 1}. ${p.name}</span>
    </button>`).join("");
}

function fillFeedForm() {
  const post = getFeedPost();
  document.getElementById("fpTitle1").value = post.title1;
  document.getElementById("fpTitle2").value = post.title2;
  document.getElementById("fpSub").value = post.sub;
  document.getElementById("fpNote").value = post.note;
  document.getElementById("fpLines").value = post.lines.join("\n");
  document.getElementById("fpPriceRow").hidden = post.layout !== "promo";
  document.getElementById("fpOldPrice").value = post.oldPrice || "";
  document.getElementById("fpPrice").value = post.price || "";
  document.getElementById("feedTitleInfo").textContent = post.name;
}

function setFeedPost(id) {
  feed.postId = id;
  renderFeedPicker();
  fillFeedForm();
  return renderFeed();
}

function updateFeedField(key, val) {
  getFeedPost()[key] = key === "lines" ? val.split("\n").filter((l) => l.trim()) : val;
  renderFeed();
}

function updateFeedContact(key, val) {
  feed[key] = val;
  renderFeed();
}

function resetFeedPost() {
  const i = FEED_POSTS.findIndex((p) => p.id === feed.postId);
  Object.assign(FEED_POSTS[i], JSON.parse(JSON.stringify(FEED_DEFAULTS[i])));
  fillFeedForm();
  renderFeed();
}

function feedFileName(post) {
  const n = String(FEED_POSTS.indexOf(post) + 1).padStart(2, "0");
  return `safavin-feed-${n}-${post.id}.png`;
}

async function downloadFeedPng() {
  try {
    const canvas = document.getElementById("feedCanvas");
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("toBlob returned null");
    const link = document.createElement("a");
    link.download = feedFileName(getFeedPost());
    link.href = URL.createObjectURL(blob);
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
    setStudioStatus(`Tersimpan: ${link.download}`);
    return true;
  } catch {
    setStudioStatus("Gagal export PNG. Buka lewat server lokal (127.0.0.1).", true);
    return false;
  }
}

async function downloadAllFeed() {
  const back = feed.postId;
  let saved = 0;
  for (const p of FEED_POSTS) {
    await setFeedPost(p.id);
    if (await downloadFeedPng()) saved += 1;
    await new Promise((r) => setTimeout(r, 250));
  }
  await setFeedPost(back);
  setStudioStatus(`${saved} dari ${FEED_POSTS.length} postingan terunduh`, saved < FEED_POSTS.length);
}

document.addEventListener("DOMContentLoaded", async () => {
  const id = new URLSearchParams(window.location.search).get("post");
  if (FEED_POSTS.some((p) => p.id === id)) feed.postId = id;
  await ensureBannerFonts();
  await setFeedPost(feed.postId);
  document.documentElement.dataset.ready = "1";
});
