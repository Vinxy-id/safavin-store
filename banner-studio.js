// Pure-Canvas high-resolution banner studio engine for Safavin Store (zero external JS dependencies).

const SIZES = {
  "16x9": { w: 1920, h: 1080, label: "Banner 16:9" },
  "4x5": { w: 1080, h: 1350, label: "Feed IG 4:5" },
  "1x1": { w: 1080, h: 1080, label: "Square 1:1" },
  "9x16": { w: 1080, h: 1920, label: "Story 9:16" },
};

const GAME_THEMES = {
  genshin: {
    gameLabel: "Genshin Impact",
    logo: "assets/banners/logo-genshin.png",
    invertLogoWhite: true,
    logo16x9H: 76,
    logoVertH: 56,
    defaultChar: "furina",
    defaultSubtitle: "GENSHIN PILOTING SERVICE",
    characters: [
      {
        id: "furina",
        name: "Furina",
        themeLabel: "Furina Hydro Teal",
        thumb: [270, 45, 8],
        cutout: "assets/banners/char-furina-cutout.png",
        splashBg: "assets/banners/char-furina.png",
        mapBg: "assets/cards/gi-fontaine.png",
        bgStops: ["#1d5fd0", "#2f8fe6", "#22b3d6"],
        footerTint: "12, 45, 110",
        pillAccent: "#12357f",
        pillAccentText: "#ffffff",
        itemText: "#0c4a6e",
        priceBg: "#e0f2fe",
        priceText: "#0369a1",
        bubbleColor: "rgba(186, 230, 253, 0.45)",
        crop16x9: { x: -190, y: 20, h: 1620 },
        crop4x5: { x: -120, y: 20, h: 1080 },
        crop1x1: { x: -105, y: -10, h: 900 },
        crop9x16: { x: -140, y: 110, h: 1180 },
      },
      {
        id: "raiden",
        name: "Raiden",
        themeLabel: "Raiden Electro Violet",
        thumb: [330, 52, 8],
        cutout: "assets/banners/char-raiden-cutout.png",
        splashBg: "assets/banners/char-raiden.png",
        mapBg: "assets/cards/gi-inazuma.png",
        bgStops: ["#6d3be0", "#9a5cf0", "#c65be0"],
        footerTint: "52, 18, 110",
        pillAccent: "#4c1d95",
        pillAccentText: "#ffffff",
        itemText: "#3b0764",
        priceBg: "#f3e8ff",
        priceText: "#6b21a8",
        bubbleColor: "rgba(216, 180, 254, 0.36)",
        crop16x9: { x: -300, y: 0, h: 1500 },
        crop4x5: { x: -185, y: 10, h: 980 },
        crop1x1: { x: -160, y: -10, h: 820 },
        crop9x16: { x: -200, y: 110, h: 1080 },
      },
      {
        id: "mascot",
        name: "Maskot",
        themeLabel: "Maskot Safavin Aqua",
        thumb: [150, 50, 5],
        cutout: "assets/mascot-hero.png",
        splashBg: "assets/cards/gi-mondstadt.png",
        mapBg: "assets/cards/gi-natlan.png",
        bgStops: ["#0fa3a6", "#2dbfc4", "#4aa8e8"],
        footerTint: "6, 66, 80",
        pillAccent: "#0b5560",
        pillAccentText: "#ffffff",
        itemText: "#0f3d47",
        priceBg: "#ccfbf1",
        priceText: "#115e59",
        bubbleColor: "rgba(153, 246, 228, 0.4)",
        crop16x9: { x: 10, y: 110, h: 830 },
        crop4x5: { x: 10, y: 70, h: 500 },
        crop1x1: { x: 10, y: 40, h: 400 },
        crop9x16: { x: 5, y: 170, h: 520 },
      },
    ],
    columns3: [
      [
        {
          heading: "RAWAT AKUN",
          items: [
            { label: "Daily Hemat", price: "2K" },
            { label: "Weekly 7 Hari", price: "15K" },
            { label: "Monthly 30 Hari", price: "80K" },
            { label: "1 Patch 42 Hari", price: "120K" },
          ],
        },
        {
          heading: "QUEST & EVENT",
          items: [
            { label: "Archon Quest", price: "17.5K" },
            { label: "Story & Hangout", price: "12K" },
            { label: "Event Patch", price: "12.5K+" },
            { label: "World Quest", price: "10K+" },
          ],
        },
      ],
      [
        {
          heading: "ENDGAME & IF",
          items: [
            { label: "Spiral Abyss 9-12", price: "15K" },
            { label: "Imaginarium Theater", price: "15K" },
            { label: "Stygian Onslaught", price: "15K" },
            { label: "Intertwined Fate", price: "4K/IF" },
          ],
        },
        {
          heading: "BUILD & UTILITY",
          items: [
            { label: "Build Char 1-90", price: "40K" },
            { label: "Joki Mancing R5", price: "50K" },
            { label: "Paket Starter 7H", price: "20K" },
            { label: "Endgame Duo", price: "25K" },
          ],
        },
      ],
      [
        {
          heading: "EXPLORE 100%",
          items: [
            { label: "Mondstadt & Liyue", price: "50K+" },
            { label: "Inazuma & Enka", price: "40K+" },
            { label: "Sumeru Hutan/Gurun", price: "85K+" },
            { label: "Fontaine 4.0-4.6", price: "45K+" },
            { label: "Natlan 5.0-5.8", price: "60K+" },
            { label: "Nod-Krai 6.0-6.3", price: "85K+" },
            { label: "Snezhnaya 7.0+", price: "140K+" },
          ],
        },
      ],
    ],
    columns2: [
      [
        {
          heading: "RAWAT AKUN & PROMO",
          items: [
            { label: "Starter 7H + Abyss", price: "20K" },
            { label: "Daily Hemat", price: "2K" },
            { label: "Weekly 7 Hari", price: "15K" },
            { label: "30 Hari / 1 Patch 42 Hari", price: "80K / 120K" },
          ],
        },
        {
          heading: "QUEST & UTILITY",
          items: [
            { label: "Archon / Story Quest", price: "12K+" },
            { label: "Event Patch", price: "12.5K+" },
            { label: "Build Karakter 1-90", price: "40K" },
            { label: "Mancing R5", price: "50K" },
          ],
        },
      ],
      [
        {
          heading: "ENDGAME & IF",
          items: [
            { label: "Spiral Abyss 9-12", price: "15K" },
            { label: "Imaginarium Theater", price: "15K" },
            { label: "Endgame Duo", price: "25K" },
            { label: "Intertwined Fate", price: "4K/IF" },
          ],
        },
        {
          heading: "EXPLORE REGION 100%",
          items: [
            { label: "Mondstadt / Liyue", price: "50K+" },
            { label: "Inazuma / Sumeru", price: "40K+" },
            { label: "Fontaine / Natlan", price: "45K+" },
            { label: "Nod-Krai / Snezhnaya", price: "85K+" },
          ],
        },
      ],
    ],
  },

  hsr: {
    gameLabel: "Honkai: Star Rail",
    logo: "assets/banners/logo-hsr.png",
    invertLogoWhite: false,
    logo16x9H: 108,
    logoVertH: 84,
    defaultChar: "firefly",
    defaultSubtitle: "HSR PILOTING SERVICE",
    characters: [
      {
        id: "firefly",
        name: "Firefly",
        themeLabel: "Firefly Cosmic Emerald",
        thumb: [300, 38, 17],
        cutout: "assets/banners/char-firefly-portrait.png",
        splashBg: "assets/banners/char-firefly.png",
        mapBg: "assets/cards/hsr-penacony.png",
        bgStops: ["#0d9488", "#17a09c", "#2f7fd6"],
        footerTint: "6, 62, 78",
        pillAccent: "#0b4f5c",
        pillAccentText: "#ffffff",
        itemText: "#064e3b",
        priceBg: "#ccfbf1",
        priceText: "#115e59",
        bubbleColor: "rgba(153, 246, 228, 0.45)",
        crop16x9: { x: -270, y: 5, h: 1500 },
        crop4x5: { x: -240, y: 5, h: 960 },
        crop1x1: { x: -205, y: -10, h: 800 },
        crop9x16: { x: -265, y: 110, h: 1060 },
      },
      {
        id: "robin",
        name: "Robin",
        themeLabel: "Robin Concert Gold",
        thumb: [420, 66, 32],
        cutout: "assets/banners/char-robin-cutout.png",
        splashBg: "assets/banners/char-robin.png",
        mapBg: "assets/cards/hsr-amphoreus.png",
        bgStops: ["#5a58d6", "#8a78ee", "#f0a04b"],
        footerTint: "45, 35, 110",
        pillAccent: "#3730a3",
        pillAccentText: "#ffffff",
        itemText: "#312e81",
        priceBg: "#fef3c7",
        priceText: "#92400e",
        bubbleColor: "rgba(253, 230, 138, 0.4)",
        crop16x9: { x: -690, y: -395, h: 1900 },
        crop4x5: { x: -430, y: -240, h: 1250 },
        crop1x1: { x: -340, y: -215, h: 1050 },
        crop9x16: { x: -480, y: -160, h: 1350 },
      },
      {
        id: "mascot",
        name: "Maskot",
        themeLabel: "Maskot Safavin Aqua",
        thumb: [150, 50, 5],
        cutout: "assets/mascot-hero.png",
        splashBg: "assets/cards/hsr-express.png",
        mapBg: "assets/cards/hsr-express.png",
        bgStops: ["#1596b8", "#38b0e0", "#6d7cf0"],
        footerTint: "16, 52, 110",
        pillAccent: "#1e3a8a",
        pillAccentText: "#ffffff",
        itemText: "#0f3d47",
        priceBg: "#e0f2fe",
        priceText: "#0369a1",
        bubbleColor: "rgba(186, 230, 253, 0.42)",
        crop16x9: { x: 10, y: 110, h: 830 },
        crop4x5: { x: 10, y: 70, h: 500 },
        crop1x1: { x: 10, y: 40, h: 400 },
        crop9x16: { x: 5, y: 170, h: 520 },
      },
    ],
    columns3: [
      [
        {
          heading: "RAWAT AKUN",
          items: [
            { label: "Harian TB Power", price: "5K" },
            { label: "Mingguan 7 Hari", price: "30K" },
            { label: "Bulanan 30 Hari", price: "120K" },
            { label: "Starter 7H + MoC", price: "20K" },
            { label: "Astral Sibuk 1 Bln", price: "90K" },
          ],
        },
        {
          heading: "FARM & EVENT",
          items: [
            { label: "Farm Relic / Cavern", price: "15K" },
            { label: "Farm Calyx & Trace", price: "15K" },
            { label: "Event Patch HSR", price: "15K" },
          ],
        },
      ],
      [
        {
          heading: "ENDGAME",
          items: [
            { label: "Memory of Chaos", price: "10K/Lt" },
            { label: "Pure Fiction (PF)", price: "10K/Lt" },
            { label: "Apocalyptic Shadow", price: "10K/Lt" },
            { label: "Endgame Trio (3 Mode)", price: "40K" },
            { label: "Full Clear 1 Mode", price: "65K" },
          ],
        },
        {
          heading: "UNIVERSE",
          items: [
            { label: "Divergent Universe", price: "25K+" },
            { label: "Gold & Gears", price: "25K" },
            { label: "Swarm Disaster", price: "25K" },
            { label: "Weekly Points", price: "15K" },
          ],
        },
      ],
      [
        {
          heading: "STORY & EXPLORE",
          items: [
            { label: "Trailblaze Mission", price: "30K" },
            { label: "Story + Chest Mini", price: "20K" },
            { label: "Herta & Belobog", price: "20K" },
            { label: "Xianzhou Luofu", price: "65K" },
            { label: "Penacony 100%", price: "65K" },
            { label: "Amphoreus Map", price: "65K" },
          ],
        },
      ],
    ],
    columns2: [
      [
        {
          heading: "RAWAT AKUN & PROMO",
          items: [
            { label: "Starter 7H + 1 Endgame", price: "20K" },
            { label: "Harian TB Power", price: "5K" },
            { label: "Mingguan 7 Hari", price: "30K" },
            { label: "Bulanan / Astral Sibuk", price: "120K / 90K" },
          ],
        },
        {
          heading: "UNIVERSE & FARM",
          items: [
            { label: "Divergent Universe", price: "25K+" },
            { label: "Gold & Gears / Swarm", price: "25K" },
            { label: "Farm Relic / Calyx", price: "15K" },
            { label: "Event Patch HSR", price: "15K" },
          ],
        },
      ],
      [
        {
          heading: "ENDGAME",
          items: [
            { label: "Memory of Chaos (MoC)", price: "10K/Lt" },
            { label: "Pure Fiction (PF)", price: "10K/Lt" },
            { label: "Apocalyptic Shadow", price: "10K/Lt" },
            { label: "Endgame Trio (3 Mode)", price: "40K" },
          ],
        },
        {
          heading: "STORY & EXPLORE",
          items: [
            { label: "Trailblaze Mission", price: "30K" },
            { label: "Story + Map Mini", price: "20K" },
            { label: "Herta / Belobog", price: "20K" },
            { label: "Luofu / Penacony / Amph.", price: "65K" },
          ],
        },
      ],
    ],
  },
};

const SAMPLE_WHATSAPP = "0812-3456-7890";
const ENDGAME_NOTE = "Hasil endgame tergantung akun. Full star tidak dijamin, tapi diusahakan terbaik.";

const studio = {
  game: "genshin",
  size: "16x9",
  charId: "furina",
  storeName: "SAFAVIN STORE",
  subtitle: "GENSHIN PILOTING SERVICE",
  promoLine: "PROMO OPENING 20K · BISA DP 50% & REKBER",
  instagram: "@safavin.store",
  facebook: "Safavin Store",
  whatsapp: SAMPLE_WHATSAPP,
  showPrices: true,
};

const imageCache = new Map();

function loadImage(src) {
  if (imageCache.has(src)) return imageCache.get(src);
  const promise = new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
  imageCache.set(src, promise);
  return promise;
}

function getWhiteTintedCanvas(img) {
  const off = document.createElement("canvas");
  off.width = img.naturalWidth || img.width;
  off.height = img.naturalHeight || img.height;
  const octx = off.getContext("2d");
  octx.drawImage(img, 0, 0);
  octx.globalCompositeOperation = "source-in";
  octx.fillStyle = "#ffffff";
  octx.fillRect(0, 0, off.width, off.height);
  return off;
}

function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawSparkle(ctx, cx, cy, r, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.quadraticCurveTo(cx, cy, cx + r, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy + r);
  ctx.quadraticCurveTo(cx, cy, cx - r, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy - r);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawBubble(ctx, cx, cy, r, tint) {
  ctx.save();
  const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.08, cx, cy, r);
  g.addColorStop(0, "rgba(255, 255, 255, 0.05)");
  g.addColorStop(0.6, "rgba(255, 255, 255, 0.08)");
  g.addColorStop(0.9, tint);
  g.addColorStop(1, "rgba(255, 255, 255, 0.65)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
  ctx.lineWidth = Math.max(1.5, r * 0.03);
  ctx.stroke();

  ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
  ctx.beginPath();
  ctx.ellipse(cx - r * 0.34, cy - r * 0.34, r * 0.18, r * 0.1, -Math.PI / 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCoverImage(ctx, img, x, y, w, h, alpha) {
  if (!img) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  const ir = img.width / img.height;
  const br = w / h;
  let dw = w;
  let dh = h;
  let dx = x;
  let dy = y;
  if (ir > br) {
    dh = h;
    dw = h * ir;
    dx = x + (w - dw) / 2;
  } else {
    dw = w;
    dh = w / ir;
    dy = y + (h - dh) / 2;
  }
  ctx.drawImage(img, dx, dy, dw, dh);
  ctx.restore();
}

// Sets the largest font that keeps `text` within maxW and returns its size
function fitFont(ctx, text, startPx, minPx, maxW, toFont) {
  let px = startPx;
  ctx.font = toFont(px);
  while (px > minPx && ctx.measureText(text).width > maxW) {
    px -= 1;
    ctx.font = toFont(px);
  }
  return px;
}

// An emptied field drops its badge instead of printing placeholder contact data
function drawSocialRow(ctx, x, y, totalW, scale) {
  const badges = [
    ["ig", "Instagram", studio.instagram],
    ["fb", "FB / Threads", studio.facebook],
    ["wa", "WhatsApp", studio.whatsapp],
  ].filter(([, , value]) => value.trim());
  const slotW = totalW / 3;
  badges.forEach(([kind, title, value], idx) => {
    drawSocialBadge(ctx, kind, x + idx * slotW, y, title, value.trim(), scale, slotW - 16);
  });
}

function drawSocialBadge(ctx, kind, x, y, title, value, scale, maxW) {
  const r = 22 * scale;
  const cy = y + r;
  ctx.save();

  ctx.fillStyle = "#ffffff";
  ctx.shadowColor = "rgba(2, 12, 27, 0.35)";
  ctx.shadowBlur = 10 * scale;
  ctx.beginPath();
  ctx.arc(x + r, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowColor = "transparent";

  ctx.strokeStyle = kind === "wa" ? "#047857" : kind === "ig" ? "#be185d" : "#0369a1";
  ctx.fillStyle = ctx.strokeStyle;
  ctx.lineWidth = 2.6 * scale;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const icx = x + r;
  const icy = cy;
  if (kind === "ig") {
    const s = 18 * scale;
    roundRectPath(ctx, icx - s / 2, icy - s / 2, s, s, 5 * scale);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(icx, icy, 4.4 * scale, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(icx + 5.2 * scale, icy - 5.2 * scale, 1.4 * scale, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === "fb") {
    ctx.font = `800 ${24 * scale}px Inter, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("f", icx, icy + 1.5 * scale);
  } else {
    const rad = 9.5 * scale;
    ctx.beginPath();
    ctx.arc(icx, icy, rad, 0.35 * Math.PI, 2.15 * Math.PI);
    ctx.lineTo(icx - rad * 0.95, icy + rad * 0.95);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(icx, icy, 3.2 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "rgba(226, 232, 240, 0.92)";
  ctx.font = `600 ${14 * scale}px Inter, sans-serif`;
  ctx.fillText(title, x + r * 2 + 12 * scale, y + 17 * scale);

  ctx.fillStyle = "#ffffff";
  fitFont(ctx, value, 19 * scale, 11, maxW - r * 2 - 12 * scale, (px) => `800 ${px}px Inter, sans-serif`);
  ctx.fillText(value, x + r * 2 + 12 * scale, y + 39 * scale);
  ctx.restore();
}

// Official brand logos; `scale` evens out how large each mark looks next to the others
const PAYMENT_LOGOS = [
  { name: "QRIS", src: "assets/banners/pay/qris.svg", scale: 1.05 },
  { name: "SeaBank", src: "assets/banners/pay/seabank.svg", scale: 1.18 },
  { name: "DANA", src: "assets/banners/pay/dana.svg", scale: 1 },
  { name: "ShopeePay", src: "assets/banners/pay/shopeepay.svg", scale: 1.02 },
  { name: "GoPay", src: "assets/banners/pay/gopay.webp", scale: 0.86 },
  { name: "OVO", src: "assets/banners/pay/ovo.svg", scale: 0.86 },
];

function drawPaymentStrip(ctx, x, y, w, h, logoImgs) {
  ctx.save();
  ctx.shadowColor = "rgba(2, 12, 27, 0.38)";
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = "#ffffff";
  roundRectPath(ctx, x, y, w, h, h / 2);
  ctx.fill();
  ctx.restore();

  const usableW = w - 52;
  const minGap = 24;
  const textFont = (px) => `800 ${px}px Inter, sans-serif`;
  const cy = y + h / 2;

  ctx.save();
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";

  // Rekber is a service, not a brand, so it keeps a drawn shield and text
  const measure = (logoH) => {
    const fontPx = Math.round(logoH * 0.72);
    ctx.font = textFont(fontPx);
    const items = PAYMENT_LOGOS.map((p, idx) => {
      const img = logoImgs[idx];
      const ih = logoH * p.scale;
      return img
        ? { img, h: ih, w: (img.width / img.height) * ih }
        : { text: p.name, w: ctx.measureText(p.name).width };
    });
    const mark = logoH * 0.78;
    items.push({ text: "Rekber", mark, w: mark + 7 + ctx.measureText("Rekber").width });
    return { fontPx, items, total: items.reduce((sum, it) => sum + it.w, 0) };
  };

  let logoH = h * 0.52;
  let m = measure(logoH);
  while (logoH > 14 && m.total + minGap * (m.items.length - 1) > usableW) {
    logoH -= 0.5;
    m = measure(logoH);
  }

  const gap = (usableW - m.total) / (m.items.length - 1);
  let cursorX = x + 26;
  ctx.font = textFont(m.fontPx);

  m.items.forEach((it, idx) => {
    if (idx > 0) {
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(cursorX - gap / 2, y + h * 0.27, 1.5, h * 0.46);
    }
    if (it.img) {
      ctx.drawImage(it.img, cursorX, cy - it.h / 2, it.w, it.h);
    } else {
      if (it.mark) drawShield(ctx, cursorX, cy - it.mark / 2, it.mark, "#059669");
      ctx.fillStyle = it.mark ? "#047857" : "#0f172a";
      ctx.fillText(it.text, cursorX + (it.mark ? it.mark + 7 : 0), cy + 1);
    }
    cursorX += it.w + gap;
  });
  ctx.restore();
}

function drawShield(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s / 24, s / 24);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(12, 1);
  ctx.lineTo(21, 4.5);
  ctx.lineTo(21, 11);
  ctx.bezierCurveTo(21, 17, 17, 21, 12, 23);
  ctx.bezierCurveTo(7, 21, 3, 17, 3, 11);
  ctx.lineTo(3, 4.5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(7.8, 12);
  ctx.lineTo(11, 15);
  ctx.lineTo(16.4, 9);
  ctx.stroke();
  ctx.restore();
}

function drawServiceColumn(ctx, groups, x, y, colW, pillH, pillGap, groupGap, charTheme, showPrices) {
  let cursorY = y;
  const headingSize = Math.round(pillH * 0.56);
  const textSize = Math.round(pillH * 0.44);
  const priceSize = Math.round(pillH * 0.36);

  groups.forEach((group) => {
    ctx.save();
    ctx.fillStyle = "#ffffff";
    ctx.font = `800 ${headingSize}px Inter, sans-serif`;
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.shadowColor = "rgba(2, 12, 27, 0.65)";
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 2;
    ctx.fillText(group.heading, x + 8, cursorY + headingSize);
    ctx.restore();

    cursorY += headingSize + Math.round(pillGap * 1.1);

    group.items.forEach((item) => {
      ctx.save();
      ctx.shadowColor = "rgba(2, 12, 27, 0.34)";
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = "#ffffff";
      roundRectPath(ctx, x, cursorY, colW, pillH, pillH / 2);
      ctx.fill();
      ctx.restore();

      let reservedRight = 18;
      if (showPrices && item.price) {
        ctx.save();
        ctx.font = `800 ${priceSize}px Inter, sans-serif`;
        const pw = ctx.measureText(item.price).width + 18;
        const ph = Math.round(pillH * 0.64);
        const px = x + colW - pw - 8;
        const py = cursorY + (pillH - ph) / 2;
        ctx.fillStyle = charTheme.priceBg;
        roundRectPath(ctx, px, py, pw, ph, ph / 2);
        ctx.fill();
        ctx.fillStyle = charTheme.priceText;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(item.price, px + pw / 2, py + ph / 2 + 0.5);
        ctx.restore();
        reservedRight = pw + 18;
      }

      ctx.save();
      ctx.fillStyle = charTheme.itemText;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      let fs = textSize;
      const maxTextW = colW - 22 - reservedRight;
      ctx.font = `700 ${fs}px Inter, sans-serif`;
      while (fs > 12 && ctx.measureText(item.label).width > maxTextW) {
        fs -= 1;
        ctx.font = `700 ${fs}px Inter, sans-serif`;
      }
      ctx.fillText(item.label, x + 20, cursorY + pillH / 2 + 0.5);
      ctx.restore();

      cursorY += pillH + pillGap;
    });

    cursorY += groupGap;
  });
  return cursorY - groupGap - pillGap;
}

function drawEndgameNote(ctx, x, y, w, h, tint) {
  drawTextPill(ctx, ENDGAME_NOTE, x, y, w, h, `rgba(${tint}, 0.72)`, "#ffffff", Math.round(h * 0.56));
}

function drawMascotCrest(ctx, mascotImg, cx, cy, radius, accent) {
  ctx.save();
  ctx.shadowColor = "rgba(2, 12, 27, 0.45)";
  ctx.shadowBlur = 16;
  ctx.fillStyle = "#f0fdfa";
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineWidth = Math.max(3, radius * 0.1);
  ctx.strokeStyle = accent;
  ctx.stroke();
  ctx.shadowColor = "transparent";

  ctx.beginPath();
  ctx.arc(cx, cy, radius - 3, 0, Math.PI * 2);
  ctx.clip();
  if (mascotImg) {
    const w = radius * 2.15;
    const h = (mascotImg.height / mascotImg.width) * w;
    ctx.drawImage(mascotImg, cx - w / 2, cy - radius * 0.86, w, h);
  }
  ctx.restore();
}

function getDisplayFont(sizePx) {
  const hasRusso = document.fonts && document.fonts.check(`400 ${sizePx}px "Russo One"`);
  return hasRusso
    ? `400 ${sizePx}px "Russo One", Impact, "Arial Black", sans-serif`
    : `900 ${sizePx}px Inter, Impact, "Arial Black", sans-serif`;
}

function drawSoftFadedCutout(ctx, img, crop, drawW, drawH, fadeStartY, fadeEndY, canvasW, fadeRight) {
  const off = document.createElement("canvas");
  off.width = canvasW;
  off.height = Math.ceil(fadeEndY) + 4;
  const octx = off.getContext("2d");
  octx.drawImage(img, crop.x, crop.y, drawW, drawH);

  octx.globalCompositeOperation = "destination-in";
  const mask = octx.createLinearGradient(0, 0, 0, fadeEndY);
  mask.addColorStop(0, "rgba(0, 0, 0, 1)");
  mask.addColorStop(Math.max(0.05, Math.min(0.95, fadeStartY / fadeEndY)), "rgba(0, 0, 0, 1)");
  mask.addColorStop(1, "rgba(0, 0, 0, 0)");
  octx.fillStyle = mask;
  octx.fillRect(0, 0, off.width, off.height);

  if (fadeRight) {
    const side = octx.createLinearGradient(fadeRight[0], 0, fadeRight[1], 0);
    side.addColorStop(0, "rgba(0, 0, 0, 1)");
    side.addColorStop(1, "rgba(0, 0, 0, 0)");
    octx.fillStyle = side;
    octx.fillRect(0, 0, off.width, off.height);
  }

  ctx.save();
  ctx.shadowColor = "rgba(2, 12, 27, 0.5)";
  ctx.shadowBlur = 26;
  ctx.drawImage(off, 0, 0);
  ctx.restore();
}

function drawStoryTrustCard(ctx, x, y, w, h, thumbsImg, cTheme) {
  ctx.save();
  ctx.shadowColor = "rgba(2, 12, 27, 0.3)";
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = "#ffffff";
  roundRectPath(ctx, x, y, w, h, 28);
  ctx.fill();
  ctx.restore();

  // Mascot stands on the card and pops out above its top edge
  const mh = h + 46;
  const mw = thumbsImg ? (thumbsImg.width / thumbsImg.height) * mh : 0;
  if (thumbsImg) {
    ctx.save();
    ctx.shadowColor = "rgba(2, 12, 27, 0.35)";
    ctx.shadowBlur = 14;
    ctx.drawImage(thumbsImg, x + 26, y + h - mh - 6, mw, mh);
    ctx.restore();
  }

  const tx = x + 26 + mw + 24;
  const line1 = "100% MANUAL HAND-PLAY · ANTI TABRAKAN LOGIN";
  ctx.save();
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = cTheme.itemText;
  fitFont(ctx, line1, 28, 16, x + w - tx - 28, (px) => `800 ${px}px Inter, sans-serif`);
  ctx.fillText(line1, tx, y + h * 0.46);

  ctx.fillStyle = "#475569";
  ctx.font = '600 22px Inter, sans-serif';
  ctx.fillText("Bisa DP 50% / Rekber · Pantau Progres Live di Order Room", tx, y + h * 0.74);
  ctx.restore();
}

// Splits the store name over two lines of similar length for the vertical layouts
function splitTitle(title) {
  const words = title.split(/\s+/);
  if (words.length < 2) return [title];
  let best = [title];
  let bestLen = Infinity;
  for (let i = 1; i < words.length; i += 1) {
    const lines = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
    const len = Math.max(lines[0].length, lines[1].length);
    if (len < bestLen) {
      best = lines;
      bestLen = len;
    }
  }
  return best;
}

function drawTextPill(ctx, text, x, y, w, h, bg, color, fontPx) {
  ctx.save();
  ctx.shadowColor = "rgba(2, 12, 27, 0.28)";
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = bg;
  roundRectPath(ctx, x, y, w, h, h / 2);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  fitFont(ctx, text, fontPx, 11, w - 36, (px) => `800 ${px}px Inter, sans-serif`);
  ctx.fillText(text, x + w / 2, y + h / 2 + 1);
  ctx.restore();
}

function getActiveCharTheme() {
  const g = GAME_THEMES[studio.game];
  return g.characters.find((c) => c.id === studio.charId) || g.characters[0];
}

async function ensureBannerFonts() {
  if (!document.fonts || !document.fonts.load) return;
  try {
    await Promise.all([
      document.fonts.load('400 104px "Russo One"'),
      document.fonts.load('600 20px "Inter"'),
      document.fonts.load('700 24px "Inter"'),
      document.fonts.load('800 32px "Inter"'),
      document.fonts.load('900 96px "Inter"'),
    ]);
    await document.fonts.ready;
  } catch {
    // Fallback fonts handle offline rendering cleanly
  }
}

let renderToken = 0;

async function renderBanner() {
  const canvas = document.getElementById("bannerCanvas");
  if (!canvas) return;
  const token = ++renderToken;
  const dim = SIZES[studio.size];
  const ctx = canvas.getContext("2d");
  const gTheme = GAME_THEMES[studio.game];
  const cTheme = getActiveCharTheme();

  const [cutoutImg, splashImg, mapImg, logoImg, mascotImg, thumbsImg, ...payImgs] = await Promise.all([
    loadImage(cTheme.cutout),
    loadImage(cTheme.splashBg),
    loadImage(cTheme.mapBg),
    loadImage(gTheme.logo),
    loadImage("assets/mascot-wave.png"),
    loadImage("assets/mascot-thumbsup.png"),
    ...PAYMENT_LOGOS.map((p) => loadImage(p.src)),
  ]);

  // A newer edit started while images were loading; let that render win
  if (token !== renderToken) return;
  canvas.width = dim.w;
  canvas.height = dim.h;

  const missingAssets = [cutoutImg, logoImg, mascotImg, ...payImgs].filter((img) => !img).length;

  const W = dim.w;
  const H = dim.h;

  // 1. Deep multi-stop brand background
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, cTheme.bgStops[0]);
  bgGrad.addColorStop(0.52, cTheme.bgStops[1]);
  bgGrad.addColorStop(1, cTheme.bgStops[2]);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle map + splash art atmosphere
  drawCoverImage(ctx, mapImg, 0, 0, W, H, 0.16);
  if (splashImg) {
    // Feather the left edge so square splash art leaves no visible seam
    const layer = document.createElement("canvas");
    layer.width = W;
    layer.height = H;
    const lctx = layer.getContext("2d");
    drawCoverImage(lctx, splashImg, W * 0.25, -H * 0.06, W * 0.85, H * 1.15, 0.16);
    const feather = lctx.createLinearGradient(W * 0.12, 0, W * 0.5, 0);
    feather.addColorStop(0, "rgba(0, 0, 0, 0)");
    feather.addColorStop(1, "rgba(0, 0, 0, 1)");
    lctx.globalCompositeOperation = "destination-in";
    lctx.fillStyle = feather;
    lctx.fillRect(0, 0, W, H);
    ctx.drawImage(layer, 0, 0);
  }

  // Light tint behind the price list so white headings stay readable on the bright background
  const vig = ctx.createLinearGradient(0, 0, W, 0);
  vig.addColorStop(0, `rgba(${cTheme.footerTint}, 0)`);
  vig.addColorStop(0.45, `rgba(${cTheme.footerTint}, 0.24)`);
  vig.addColorStop(1, `rgba(${cTheme.footerTint}, 0.3)`);
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  // Ambient character halo
  const haloX = studio.size === "16x9" ? W * 0.22 : W * 0.24;
  const haloY = studio.size === "16x9" ? H * 0.45 : H * 0.2;
  const haloR = Math.max(W, H) * 0.34;
  const halo = ctx.createRadialGradient(haloX, haloY, 20, haloX, haloY, haloR);
  halo.addColorStop(0, "rgba(255, 255, 255, 0.42)");
  halo.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, W, H);

  // Background bubbles / bokeh orbs
  if (studio.size === "16x9") {
    drawBubble(ctx, W * 0.965, H * 0.09, 62, cTheme.bubbleColor);
    drawBubble(ctx, W * 0.045, H * 0.12, 54, cTheme.bubbleColor);
    drawBubble(ctx, W * 0.985, H * 0.8, 110, cTheme.bubbleColor);
    drawBubble(ctx, W * 0.04, H * 0.8, 70, cTheme.bubbleColor);
    drawSparkle(ctx, W * 0.33, H * 0.08, 24, "rgba(255,255,255,0.95)");
    drawSparkle(ctx, W * 0.905, H * 0.05, 16, "rgba(255,255,255,0.9)");
    drawSparkle(ctx, W * 0.06, H * 0.3, 18, "rgba(255,255,255,0.9)");
    drawSparkle(ctx, W * 0.78, H * 0.7, 16, "rgba(255,255,255,0.85)");
  } else {
    const topY = studio.size === "9x16" ? 0.075 : 0.05;
    drawBubble(ctx, W * 0.94, H * topY, 58, cTheme.bubbleColor);
    drawBubble(ctx, W * 0.03, H * 0.93, 76, cTheme.bubbleColor);
    drawBubble(ctx, W * 0.98, H * 0.86, 84, cTheme.bubbleColor);
    drawSparkle(ctx, W * 0.84, H * (topY + 0.035), 18, "rgba(255,255,255,0.95)");
    drawSparkle(ctx, W * 0.05, H * (topY + 0.02), 16, "rgba(255,255,255,0.9)");
  }

  // 2. Hero Character Cutout with seamless alpha feathering on vertical layouts
  if (cutoutImg) {
    const cropKey = studio.size === "16x9" ? "crop16x9" : studio.size === "4x5" ? "crop4x5" : studio.size === "1x1" ? "crop1x1" : "crop9x16";
    const crop = cTheme[cropKey];
    const drawH = crop.h;
    const drawW = (cutoutImg.width / cutoutImg.height) * drawH;
    if (studio.size === "16x9") {
      drawSoftFadedCutout(ctx, cutoutImg, crop, drawW, drawH, H * 2, H * 2.1, W, [610, 690]);
    } else {
      const [fadeStartY, fadeEndY] = { "9x16": [540, 690], "4x5": [420, 560], "1x1": [310, 440] }[studio.size];
      drawSoftFadedCutout(ctx, cutoutImg, crop, drawW, drawH, fadeStartY, fadeEndY, W, [440, 520]);
    }
  }

  // Bottom tinted fade for crisp footer text & logos
  const footerFadeH = studio.size === "16x9" ? 190 : 230;
  const footFade = ctx.createLinearGradient(0, H - footerFadeH, 0, H);
  footFade.addColorStop(0, `rgba(${cTheme.footerTint}, 0)`);
  footFade.addColorStop(0.5, `rgba(${cTheme.footerTint}, 0.72)`);
  footFade.addColorStop(1, `rgba(${cTheme.footerTint}, 0.88)`);
  ctx.fillStyle = footFade;
  ctx.fillRect(0, H - footerFadeH, W, footerFadeH);

  // 3. Layout-specific typography, pills, and footer
  const storeTitle = (studio.storeName || "SAFAVIN STORE").trim().toUpperCase();
  const subTitle = (studio.subtitle || gTheme.defaultSubtitle).trim().toUpperCase();
  const promoLine = (studio.promoLine || "").trim().toUpperCase();

  if (studio.size === "16x9") {
    const rightX = 685;
    const rightW = 1175;

    // Header: Mascot Crest + Display Title
    drawMascotCrest(ctx, mascotImg, rightX + 54, 112, 50, "#ffffff");

    ctx.save();
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    let titleFs = 104;
    ctx.font = getDisplayFont(titleFs);
    while (titleFs > 58 && ctx.measureText(storeTitle).width > rightW - 128) {
      titleFs -= 4;
      ctx.font = getDisplayFont(titleFs);
    }
    ctx.shadowColor = `rgba(${cTheme.footerTint}, 0.75)`;
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 6;
    ctx.fillText(storeTitle, rightX + 122, 148);
    ctx.restore();

    // Bright Subtitle Pill + Promo Badge row
    const subPillY = 176;
    const subPillH = 52;
    const subPillW = promoLine ? 610 : rightW;
    drawTextPill(ctx, subTitle, rightX, subPillY, subPillW, subPillH, cTheme.pillAccent, cTheme.pillAccentText, 24);
    if (promoLine) {
      const pX = rightX + subPillW + 16;
      drawTextPill(ctx, promoLine, pX, subPillY, rightW - subPillW - 16, subPillH, "#fbbf24", "#0f172a", 20);
    }

    // 3-Column Service Pills
    const colGap = 28;
    const colW = (rightW - colGap * 2) / 3;
    const startY = 276;
    const colEnds = gTheme.columns3.map((colGroups, idx) =>
      drawServiceColumn(
        ctx,
        colGroups,
        rightX + idx * (colW + colGap),
        startY,
        colW,
        46,
        13,
        24,
        cTheme,
        studio.showPrices
      )
    );
    drawEndgameNote(ctx, rightX, Math.max(colEnds[0], colEnds[1]) + 16, colW * 2 + colGap, 36, cTheme.footerTint);

    // Mascot fills the free corner under the shorter third column
    if (thumbsImg && studio.charId !== "mascot") {
      const mh = 226;
      const mw = (thumbsImg.width / thumbsImg.height) * mh;
      ctx.save();
      ctx.shadowColor = "rgba(2, 12, 27, 0.35)";
      ctx.shadowBlur = 18;
      ctx.drawImage(thumbsImg, rightX + 2 * (colW + colGap) + (colW - mw) / 2, 968 - mh, mw, mh);
      ctx.restore();
    }

    // Bottom Bar: Game Wordmark + Social Contacts + White Payment Strip
    const footY = 960;
    if (logoImg) {
      const logoH = gTheme.logo16x9H || 76;
      const logoW = (logoImg.width / logoImg.height) * logoH;
      const logoY = footY + 34 - logoH / 2;
      const drawLogo = gTheme.invertLogoWhite ? getWhiteTintedCanvas(logoImg) : logoImg;
      ctx.save();
      ctx.shadowColor = "rgba(2, 12, 27, 0.85)";
      ctx.shadowBlur = 14;
      ctx.drawImage(drawLogo, 48, logoY, logoW, logoH);
      ctx.restore();
    }

    drawSocialRow(ctx, 282, footY + 12, 740, 1);

    drawPaymentStrip(ctx, 1028, footY + 2, 836, 68, payImgs);
  } else {
    // Vertical / Square Compositions (4:5, 1:1, 9:16)
    // Story keeps the title, price list, contacts, and payments inside the 250-1580px area that IG leaves uncovered
    const L = {
      "4x5": { crestY: 92, titleY: 254, titlePx: 122, lineH: 114, pillY: 398, gridTop: 540, pillH: 50, pillGap: 10, groupGap: 20, noteH: 34, socY: 1172, payY: 1242, payH: 64 },
      "1x1": { crestY: 66, titleY: 196, titlePx: 100, lineH: 92, pillY: 310, gridTop: 430, pillH: 41, pillGap: 7, groupGap: 10, noteH: 28, socY: 930, payY: 992, payH: 56 },
      "9x16": { crestY: 190, titleY: 362, titlePx: 122, lineH: 116, pillY: 508, gridTop: 662, pillH: 60, pillGap: 11, groupGap: 24, noteH: 38, socY: 1416, payY: 1486, payH: 72 },
    }[studio.size];
    const isStory = studio.size === "9x16";
    const padX = 52;
    const contentW = W - padX * 2;
    const textX = 484;
    const textW = W - padX - textX;

    // Mascot Crest + Official Game Logo top row on right
    drawMascotCrest(ctx, mascotImg, textX + 42, L.crestY, 40, "#ffffff");
    if (logoImg) {
      const lh = (gTheme.logoVertH || 56) * 1.2;
      const lw = (logoImg.width / logoImg.height) * lh;
      const drawLogo = gTheme.invertLogoWhite ? getWhiteTintedCanvas(logoImg) : logoImg;
      ctx.save();
      ctx.shadowColor = `rgba(${cTheme.footerTint}, 0.85)`;
      ctx.shadowBlur = 14;
      ctx.drawImage(drawLogo, textX + 102, L.crestY - lh / 2, lw, lh);
      ctx.restore();
    }

    // Store Display Name, stacked so it reads at feed thumbnail size
    const titleLines = splitTitle(storeTitle);
    const longest = titleLines.reduce((a, b) => (b.length > a.length ? b : a));
    ctx.save();
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    fitFont(ctx, longest, L.titlePx, 30, textW, getDisplayFont);
    ctx.shadowColor = `rgba(${cTheme.footerTint}, 0.75)`;
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 5;
    titleLines.forEach((line, idx) => {
      ctx.fillText(line, textX, titleLines.length === 1 ? L.titleY + L.lineH / 2 : L.titleY + idx * L.lineH);
    });
    ctx.restore();

    const pillsH = isStory ? 52 : studio.size === "4x5" ? 50 : 42;
    drawTextPill(ctx, subTitle, textX, L.pillY, textW, pillsH, cTheme.pillAccent, cTheme.pillAccentText, 23);
    if (promoLine) {
      drawTextPill(ctx, promoLine, textX, L.pillY + pillsH + 12, textW, pillsH, "#fbbf24", "#0f172a", 21);
    }

    // 2-Column Service Pills
    const colGap = 28;
    const colW = (contentW - colGap) / 2;
    const colEnds = gTheme.columns2.map((colGroups, idx) =>
      drawServiceColumn(
        ctx,
        colGroups,
        padX + idx * (colW + colGap),
        L.gridTop,
        colW,
        L.pillH,
        L.pillGap,
        L.groupGap,
        cTheme,
        studio.showPrices
      )
    );
    drawEndgameNote(ctx, padX, Math.max(...colEnds) + 11, contentW, L.noteH, cTheme.footerTint);

    drawSocialRow(ctx, padX, L.socY, contentW, isStory ? 1.1 : 1);
    drawPaymentStrip(ctx, padX, L.payY, contentW, L.payH, payImgs);

    if (isStory) {
      drawStoryTrustCard(ctx, padX, 1628, contentW, 124, thumbsImg || mascotImg, cTheme);
      ctx.save();
      ctx.fillStyle = "#ffffff";
      ctx.font = '700 22px Inter, sans-serif';
      ctx.textAlign = "center";
      ctx.fillText("DM / CHAT WHATSAPP UNTUK ORDER & CEK SLOT HARIAN", W / 2, 1806);
      ctx.restore();
    }
  }

  // Update studio HUD
  const dimEl = document.getElementById("stageDimBadge");
  const infoEl = document.getElementById("stageTitleInfo");
  if (dimEl) dimEl.textContent = `${dim.w} x ${dim.h} px`;
  if (infoEl) infoEl.textContent = `${gTheme.gameLabel} · ${cTheme.themeLabel}`;
  if (missingAssets > 0) {
    setStudioStatus("Sebagian gambar gagal dimuat, menggunakan fallback kanvas", true);
  } else if (studio.whatsapp.trim() === SAMPLE_WHATSAPP) {
    setStudioStatus("Nomor WhatsApp masih contoh, ganti sebelum diposting", true);
  } else {
    setStudioStatus(`Kanvas siap (${dim.w}x${dim.h} px)`);
  }
}

function renderCharPicker() {
  const wrap = document.getElementById("charPickerGrid");
  if (!wrap) return;
  const gTheme = GAME_THEMES[studio.game];
  wrap.innerHTML = gTheme.characters
    .map((c) => {
      const active = c.id === studio.charId;
      return `
        <button type="button" aria-pressed="${active}" onclick="setStudioChar('${c.id}')" class="bs-char-btn">
          <span class="bs-char-thumb" style="background-image:url('${c.cutout}');background-size:${c.thumb[0]}%;background-position:${c.thumb[1]}% ${c.thumb[2]}%"></span>
          <span>${c.name}</span>
        </button>`;
    })
    .join("");
}

function setStudioGame(game) {
  const gTheme = GAME_THEMES[game];
  // Only swap the subtitle while it is still the default, so custom text survives
  if (studio.subtitle.trim() === GAME_THEMES[studio.game].defaultSubtitle) {
    studio.subtitle = gTheme.defaultSubtitle;
  }
  studio.game = game;
  studio.charId = gTheme.defaultChar;
  const subInp = document.getElementById("inpSubtitle");
  if (subInp) subInp.value = studio.subtitle;

  document.getElementById("gameBtnGenshin").setAttribute("aria-pressed", String(game === "genshin"));
  document.getElementById("gameBtnHsr").setAttribute("aria-pressed", String(game === "hsr"));
  renderCharPicker();
  renderBanner();
}

function setStudioSize(size) {
  studio.size = size;
  document.querySelectorAll(".bs-size-btn").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.size === size));
  });
  return renderBanner();
}

function setStudioChar(charId) {
  studio.charId = charId;
  renderCharPicker();
  renderBanner();
}

function updateStudioField(key, val) {
  studio[key] = val;
  renderBanner();
}

function toggleStudioPrices(checked) {
  studio.showPrices = checked;
  renderBanner();
}

function resetStudioDefaults() {
  studio.storeName = "SAFAVIN STORE";
  studio.subtitle = GAME_THEMES[studio.game].defaultSubtitle;
  studio.promoLine = "PROMO OPENING 20K · BISA DP 50% & REKBER";
  studio.instagram = "@safavin.store";
  studio.facebook = "Safavin Store";
  studio.whatsapp = SAMPLE_WHATSAPP;
  studio.showPrices = true;

  document.getElementById("inpStoreName").value = studio.storeName;
  document.getElementById("inpSubtitle").value = studio.subtitle;
  document.getElementById("inpPromoLine").value = studio.promoLine;
  document.getElementById("inpInstagram").value = studio.instagram;
  document.getElementById("inpFacebook").value = studio.facebook;
  document.getElementById("inpWhatsapp").value = studio.whatsapp;
  document.getElementById("chkShowPrices").checked = true;
  renderBanner().then(() => setStudioStatus("Pengaturan dikembalikan ke default"));
}

function setStudioStatus(text, isWarn = false) {
  const el = document.getElementById("studioStatusMsg");
  if (!el) return;
  el.textContent = text;
  el.classList.toggle("is-warn", Boolean(isWarn));
}

async function downloadCurrentPng() {
  const canvas = document.getElementById("bannerCanvas");
  if (!canvas) return false;
  try {
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("toBlob returned null");
    const link = document.createElement("a");
    link.download = `safavin-${studio.game}-${studio.charId}-${studio.size}.png`;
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

async function downloadAllGameFormats() {
  const prevSize = studio.size;
  let saved = 0;
  for (const sz of ["16x9", "4x5", "9x16"]) {
    await setStudioSize(sz);
    if (await downloadCurrentPng()) saved += 1;
    await new Promise((r) => setTimeout(r, 250));
  }
  await setStudioSize(prevSize);
  if (saved === 3) {
    setStudioStatus(`3 ukuran ${GAME_THEMES[studio.game].gameLabel} berhasil diunduh`);
  } else {
    setStudioStatus(`Hanya ${saved} dari 3 ukuran yang terunduh. Buka lewat server lokal (127.0.0.1).`, true);
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  // feed-studio.html loads this file for its drawing helpers only
  if (!document.getElementById("bannerCanvas")) return;
  const params = new URLSearchParams(window.location.search);
  if (params.get("game") && GAME_THEMES[params.get("game")]) {
    studio.game = params.get("game");
    studio.charId = GAME_THEMES[studio.game].defaultChar;
    studio.subtitle = GAME_THEMES[studio.game].defaultSubtitle;
  }
  if (params.get("size") && SIZES[params.get("size")]) {
    studio.size = params.get("size");
  }
  if (GAME_THEMES[studio.game].characters.some((c) => c.id === params.get("char"))) {
    studio.charId = params.get("char");
  }
  if (params.get("prices") === "0") {
    studio.showPrices = false;
  }
  if (params.get("export") === "1") {
    document.body.classList.add("is-export-mode");
  }

  document.getElementById("inpSubtitle").value = studio.subtitle;
  document.getElementById("chkShowPrices").checked = studio.showPrices;
  document.getElementById("gameBtnGenshin").setAttribute("aria-pressed", String(studio.game === "genshin"));
  document.getElementById("gameBtnHsr").setAttribute("aria-pressed", String(studio.game === "hsr"));
  document.querySelectorAll(".bs-size-btn").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.size === studio.size));
  });
  renderCharPicker();

  await ensureBannerFonts();
  await renderBanner();
  document.documentElement.dataset.ready = "1";
});
