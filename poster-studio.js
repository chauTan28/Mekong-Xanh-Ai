// MEKONG XANH AI 3.0 — Bộ dựng Poster & Infographic thực tế trên HTML5 Canvas (chuẩn dấu tiếng Việt)

const THEMES = {
  river: {
    name: "Sông Tiền Xanh",
    skyTop: "#cfefff",
    skyBottom: "#e8f8f5",
    kickerA: "#166534",
    kickerB: "#b45309",
    title: "#0f4c64",
    subtitle: "#157347",
    badgeBg: "#155e75",
    panelBg: "#f2f8f4",
    ctaFrom: "#15803d",
    ctaTo: "#0f766e",
    footerBg: "#0f4c45",
    accent: "#0d9488",
    cardColors: ["#0d9488", "#0284c7", "#16a34a", "#d97706"]
  },
  lotus: {
    name: "Sen Hồng Đồng Tháp",
    skyTop: "#fde8f1",
    skyBottom: "#f0fdf4",
    kickerA: "#9d174d",
    kickerB: "#15803d",
    title: "#831843",
    subtitle: "#065f46",
    badgeBg: "#9d174d",
    panelBg: "#fdf7fa",
    ctaFrom: "#be185d",
    ctaTo: "#15803d",
    footerBg: "#14532d",
    accent: "#db2777",
    cardColors: ["#db2777", "#16a34a", "#0284c7", "#d97706"]
  },
  recycle: {
    name: "Phân Loại Rác Xanh",
    skyTop: "#d1fae5",
    skyBottom: "#f0fdf4",
    kickerA: "#065f46",
    kickerB: "#b45309",
    title: "#064e3b",
    subtitle: "#047857",
    badgeBg: "#065f46",
    panelBg: "#f3faf6",
    ctaFrom: "#059669",
    ctaTo: "#047857",
    footerBg: "#064e3b",
    accent: "#059669",
    cardColors: ["#16a34a", "#0284c7", "#d97706", "#dc2626"]
  },
  plastic: {
    name: "Giảm Nhựa Dùng Một Lần",
    skyTop: "#e0f2fe",
    skyBottom: "#ecfdf5",
    kickerA: "#0369a1",
    kickerB: "#15803d",
    title: "#0c4a6e",
    subtitle: "#0f766e",
    badgeBg: "#0369a1",
    panelBg: "#f2f9fc",
    ctaFrom: "#0284c7",
    ctaTo: "#059669",
    footerBg: "#0c4a6e",
    accent: "#0284c7",
    cardColors: ["#0284c7", "#0d9488", "#16a34a", "#ea580c"]
  },
  forest: {
    name: "Tràm Chim Xanh",
    skyTop: "#dcfce7",
    skyBottom: "#fefce8",
    kickerA: "#166534",
    kickerB: "#a16207",
    title: "#14532d",
    subtitle: "#15803d",
    badgeBg: "#166534",
    panelBg: "#f7faf4",
    ctaFrom: "#15803d",
    ctaTo: "#4d7c0f",
    footerBg: "#14532d",
    accent: "#16a34a",
    cardColors: ["#15803d", "#65a30d", "#0284c7", "#ca8a04"]
  }
};

export const THEME_KEYS = Object.keys(THEMES);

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

function wrapLines(ctx, text, maxWidth, maxLines = 3) {
  const words = String(text || "").trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines = [];
  let line = words[0];
  for (let i = 1; i < words.length; i++) {
    const test = line + " " + words[i];
    if (ctx.measureText(test).width <= maxWidth) {
      line = test;
    } else {
      lines.push(line);
      line = words[i];
      if (lines.length === maxLines - 1) {
        const rest = words.slice(i).join(" ");
        line = rest;
        break;
      }
    }
  }
  lines.push(line);
  return lines.slice(0, maxLines);
}

function drawCoverImage(ctx, img, x, y, w, h) {
  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let sx = 0, sy = 0, sw = img.width, sh = img.height;
  if (imgRatio > boxRatio) {
    sw = img.height * boxRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / boxRatio;
    sy = (img.height - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

// Vẽ cảnh minh họa sông nước Đồng Tháp (Sông Tiền, hoa sen, thuyền ghe, cây xanh) ngay lập tức khi chưa có ảnh
function drawMekongScene(ctx, x, y, w, h, themeKey) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  // Bầu trời
  const skyGrad = ctx.createLinearGradient(x, y, x, y + h * 0.55);
  if (themeKey === "lotus") {
    skyGrad.addColorStop(0, "#ffe4ef");
    skyGrad.addColorStop(1, "#fff7ed");
  } else {
    skyGrad.addColorStop(0, "#bae6fd");
    skyGrad.addColorStop(1, "#ecfeff");
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(x, y, w, h);

  // Mặt trời dịu
  const sunGrad = ctx.createRadialGradient(x + w * 0.78, y + h * 0.18, 12, x + w * 0.78, y + h * 0.18, 130);
  sunGrad.addColorStop(0, "rgba(254, 240, 138, 0.95)");
  sunGrad.addColorStop(1, "rgba(254, 240, 138, 0)");
  ctx.fillStyle = sunGrad;
  ctx.fillRect(x, y, w, h);

  // Mây trắng mềm
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  const clouds = [
    [x + w * 0.16, y + h * 0.15, 36],
    [x + w * 0.21, y + h * 0.14, 46],
    [x + w * 0.26, y + h * 0.16, 32],
    [x + w * 0.62, y + h * 0.12, 30],
    [x + w * 0.66, y + h * 0.11, 40],
    [x + w * 0.71, y + h * 0.13, 28]
  ];
  clouds.forEach(([cx, cy, r]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  });

  // Đàn chim nhỏ bay trên trời
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 2.2;
  [[0.46, 0.16], [0.51, 0.12], [0.55, 0.17], [0.49, 0.21]].forEach(([bx, by]) => {
    const px = x + w * bx, py = y + h * by;
    ctx.beginPath();
    ctx.arc(px - 8, py, 8, Math.PI * 1.15, Math.PI * 1.9);
    ctx.arc(px + 8, py, 8, Math.PI * 1.1, Math.PI * 1.85);
    ctx.stroke();
  });

  // Lùm cây xa phía chân trời
  ctx.fillStyle = "#86efac";
  for (let i = 0; i < 18; i++) {
    ctx.beginPath();
    ctx.arc(x + i * (w / 16), y + h * 0.42, 42 + (i % 3) * 14, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#4ade80";
  for (let i = 0; i < 14; i++) {
    ctx.beginPath();
    ctx.arc(x + 25 + i * (w / 13), y + h * 0.45, 34 + (i % 2) * 14, 0, Math.PI * 2);
    ctx.fill();
  }

  // Dòng Sông Tiền uốn lượn
  const riverGrad = ctx.createLinearGradient(x, y + h * 0.42, x, y + h);
  riverGrad.addColorStop(0, "#7dd3fc");
  riverGrad.addColorStop(0.55, "#38bdf8");
  riverGrad.addColorStop(1, "#0284c7");
  ctx.fillStyle = riverGrad;
  ctx.fillRect(x, y + h * 0.44, w, h * 0.56);

  // Ánh sóng lấp lánh trên mặt sông
  ctx.strokeStyle = "rgba(255,255,255,0.45)";
  ctx.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    const wy = y + h * (0.50 + i * 0.05);
    const wx = x + w * (0.18 + (i % 3) * 0.22);
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.quadraticCurveTo(wx + 55, wy - 5, wx + 110, wy);
    ctx.stroke();
  }

  // Nhà sàn / chòi lá ven sông phía xa
  function drawHouse(hx, hy, sc) {
    ctx.fillStyle = "#92400e";
    ctx.fillRect(hx, hy, 58 * sc, 34 * sc);
    ctx.fillStyle = "#fde68a";
    ctx.fillRect(hx + 10 * sc, hy + 8 * sc, 16 * sc, 16 * sc);
    ctx.fillStyle = "#78350f";
    ctx.beginPath();
    ctx.moveTo(hx - 10 * sc, hy + 2 * sc);
    ctx.lineTo(hx + 29 * sc, hy - 22 * sc);
    ctx.lineTo(hx + 68 * sc, hy + 2 * sc);
    ctx.closePath();
    ctx.fill();
  }
  drawHouse(x + w * 0.08, y + h * 0.37, 0.9);
  drawHouse(x + w * 0.80, y + h * 0.36, 1.0);

  // Thuyền ghe nhỏ trên sông Tiền
  const bx = x + w * 0.36, by = y + h * 0.62;
  ctx.fillStyle = "#78350f";
  ctx.beginPath();
  ctx.moveTo(bx - 78, by);
  ctx.quadraticCurveTo(bx, by + 30, bx + 78, by);
  ctx.quadraticCurveTo(bx, by + 8, bx - 78, by);
  ctx.fill();
  ctx.fillStyle = "#d97706";
  ctx.beginPath();
  ctx.arc(bx + 8, by - 4, 34, Math.PI, 0);
  ctx.fill();
  // Nón lá người chèo xuồng
  ctx.fillStyle = "#fef08a";
  ctx.beginPath();
  ctx.moveTo(bx - 52, by - 16);
  ctx.lineTo(bx - 36, by - 32);
  ctx.lineTo(bx - 20, by - 16);
  ctx.closePath();
  ctx.fill();

  // Bờ trái xanh có bụi cây và lá sen
  ctx.fillStyle = "#22c55e";
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.62);
  ctx.quadraticCurveTo(x + w * 0.25, y + h * 0.68, x + w * 0.34, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fill();

  // Bờ phải vàng cát + cỏ xanh tươi
  ctx.fillStyle = "#fde68a";
  ctx.beginPath();
  ctx.moveTo(x + w * 0.56, y + h);
  ctx.quadraticCurveTo(x + w * 0.68, y + h * 0.66, x + w, y + h * 0.58);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#16a34a";
  ctx.beginPath();
  ctx.moveTo(x + w * 0.68, y + h);
  ctx.quadraticCurveTo(x + w * 0.80, y + h * 0.72, x + w, y + h * 0.66);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();

  // Hoa sen hồng đặc trưng Đồng Tháp
  function drawLotus(lx, ly, sc) {
    ctx.fillStyle = "#15803d";
    ctx.beginPath();
    ctx.ellipse(lx, ly + 10 * sc, 34 * sc, 12 * sc, 0, 0, Math.PI * 2);
    ctx.fill();
    const petals = [-0.55, -0.28, 0, 0.28, 0.55];
    petals.forEach((ang, idx) => {
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(ang);
      ctx.fillStyle = idx === 2 ? "#f472b6" : "#ec4899";
      ctx.beginPath();
      ctx.ellipse(0, -14 * sc, 8 * sc, 18 * sc, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.arc(lx, ly - 6 * sc, 5 * sc, 0, Math.PI * 2);
    ctx.fill();
  }
  drawLotus(x + w * 0.14, y + h * 0.85, 1.15);
  drawLotus(x + w * 0.23, y + h * 0.90, 0.9);
  drawLotus(x + w * 0.44, y + h * 0.88, 0.85);
  if (themeKey === "lotus") {
    drawLotus(x + w * 0.62, y + h * 0.84, 1.05);
    drawLotus(x + w * 0.76, y + h * 0.90, 1.1);
  }

  // Cây xanh hai bên khung cảnh
  function drawTree(tx, ty, sc) {
    ctx.fillStyle = "#78350f";
    ctx.fillRect(tx - 8 * sc, ty, 16 * sc, 78 * sc);
    ctx.fillStyle = "#15803d";
    ctx.beginPath();
    ctx.arc(tx, ty - 14 * sc, 42 * sc, 0, Math.PI * 2);
    ctx.arc(tx - 28 * sc, ty + 6 * sc, 30 * sc, 0, Math.PI * 2);
    ctx.arc(tx + 28 * sc, ty + 6 * sc, 30 * sc, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#22c55e";
    ctx.beginPath();
    ctx.arc(tx - 6 * sc, ty - 22 * sc, 24 * sc, 0, Math.PI * 2);
    ctx.fill();
  }
  drawTree(x + w * 0.06, y + h * 0.56, 1.1);
  drawTree(x + w * 0.93, y + h * 0.54, 1.15);

  // Thùng rác xanh nhỏ xinh bên bờ phải
  const rx = x + w * 0.84, ry = y + h * 0.77;
  ctx.fillStyle = "#15803d";
  roundRectPath(ctx, rx, ry, 42, 54, 6);
  ctx.fill();
  ctx.fillStyle = "#166534";
  roundRectPath(ctx, rx - 4, ry - 8, 50, 11, 4);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 20px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("♻", rx + 21, ry + 34);

  ctx.restore();
}

function drawBadgeIcon(ctx, iconName, cx, cy, accentColor) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 24, 0, Math.PI * 2);
  ctx.fillStyle = iconName === "no-trash" ? "#fee2e2" : "#dcfce7";
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = iconName === "no-trash" ? "#dc2626" : accentColor;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 24px system-ui, 'Segoe UI Emoji', sans-serif";
  const glyphs = {
    "no-trash": "🚯",
    "recycle": "♻️",
    "leaf": "🌿",
    "water": "💧",
    "megaphone": "📢",
    "check": "✅"
  };
  ctx.fillStyle = iconName === "no-trash" ? "#dc2626" : accentColor;
  ctx.fillText(glyphs[iconName] || "🌿", cx, cy + 1);
  ctx.restore();
}

function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function renderPosterCanvas(canvas, artifact, opts = {}) {
  const themeKey = THEMES[opts.theme || artifact.theme] ? (opts.theme || artifact.theme) : "river";
  const t = THEMES[themeKey];
  const isInfo = artifact.type === "infographic";

  canvas.width = 1080;
  canvas.height = isInfo ? 1600 : 1520;
  const ctx = canvas.getContext("2d");

  const photoImg = await loadImage(opts.imageSrc || "");

  if (isInfo) {
    renderInfographicLayout(ctx, canvas.width, canvas.height, artifact, t, themeKey, photoImg);
  } else {
    renderPosterLayout(ctx, canvas.width, canvas.height, artifact, t, themeKey, photoImg);
  }
}

function renderPosterLayout(ctx, W, H, a, t, themeKey, photoImg) {
  // 1. Nền gradient tổng thể
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, t.skyTop);
  bg.addColorStop(0.45, t.skyBottom);
  bg.addColorStop(0.65, t.panelBg);
  bg.addColorStop(1, t.panelBg);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Họa tiết vòng sáng góc trên
  const glow = ctx.createRadialGradient(W / 2, 160, 40, W / 2, 160, 520);
  glow.addColorStop(0, "rgba(255,255,255,0.75)");
  glow.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, 450);

  // 2. Kicker (dòng mở đầu)
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const kickerText = String(a.kicker || "ĐỒNG THÁP QUYẾT TÂM").toUpperCase();
  ctx.font = "900 42px system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif";
  ctx.lineWidth = 8;
  ctx.strokeStyle = "#ffffff";
  ctx.strokeText(kickerText, W / 2, 82);
  ctx.fillStyle = t.kickerA;
  ctx.fillText(kickerText, W / 2, 82);

  // 3. Tiêu đề chính (lớn, nổi bật, có viền trắng)
  const titleText = String(a.title || "CHUNG TAY BẢO VỆ MÔI TRƯỜNG ĐỒNG THÁP").toUpperCase();
  ctx.font = "900 76px system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif";
  let titleLines = wrapLines(ctx, titleText, W - 110, 2);
  if (titleLines.some(l => ctx.measureText(l).width > W - 110)) {
    ctx.font = "900 62px system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif";
    titleLines = wrapLines(ctx, titleText, W - 110, 2);
  }
  const startY = titleLines.length === 1 ? 195 : 168;
  titleLines.forEach((line, idx) => {
    const ly = startY + idx * 88;
    ctx.save();
    ctx.shadowColor = "rgba(15, 76, 100, 0.18)";
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;
    ctx.lineWidth = 14;
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#ffffff";
    ctx.strokeText(line, W / 2, ly);
    ctx.fillStyle = t.title;
    ctx.fillText(line, W / 2, ly);
    ctx.restore();
  });

  // 4. Tiêu đề phụ
  const subY = titleLines.length === 1 ? 280 : 326;
  const subText = String(a.subtitle || "VÌ MỘT QUÊ HƯƠNG XANH - SẠCH - ĐẸP").toUpperCase();
  ctx.font = "800 34px system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif";
  ctx.lineWidth = 6;
  ctx.strokeStyle = "#ffffff";
  ctx.strokeText(subText, W / 2, subY);
  ctx.fillStyle = t.subtitle;
  ctx.fillText(subText, W / 2, subY);

  // 5. Khung hình ảnh trung tâm (ảnh hiện trường người dùng tải lên / ảnh AI / cảnh Đồng Tháp)
  const fx = 46, fy = 376, fw = W - 92, fh = 576;
  ctx.save();
  ctx.shadowColor = "rgba(15, 76, 69, 0.18)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  roundRectPath(ctx, fx, fy, fw, fh, 28);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.restore();

  ctx.save();
  roundRectPath(ctx, fx + 8, fy + 8, fw - 16, fh - 16, 22);
  ctx.clip();
  if (photoImg) {
    drawCoverImage(ctx, photoImg, fx + 8, fy + 8, fw - 16, fh - 16);
  } else {
    drawMekongScene(ctx, fx + 8, fy + 8, fw - 16, fh - 16, themeKey);
  }

  // Nhãn nguồn tư liệu góc dưới phải khung ảnh (nếu có)
  if (a.sourceNote) {
    ctx.font = "600 20px system-ui, sans-serif";
    const note = String(a.sourceNote).slice(0, 72);
    const nw = Math.min(ctx.measureText(note).width + 28, fw - 48);
    roundRectPath(ctx, fx + fw - nw - 22, fy + fh - 68, nw, 34, 17);
    ctx.fillStyle = "rgba(15, 23, 42, 0.62)";
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "right";
    ctx.fillText(note, fx + fw - 36, fy + fh - 51);
  }
  ctx.restore();

  // 6. Khung khẩu hiệu trung tâm nổi bật (nằm đè nhẹ mép dưới khung ảnh)
  const badgeText = String(a.badge || "BẢO VỆ NGUỒN NƯỚC - BẢO VỆ SỰ SỐNG").toUpperCase();
  ctx.font = "800 30px system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif";
  const badgeW = Math.min(Math.max(ctx.measureText(badgeText).width + 76, 520), W - 90);
  const badgeX = (W - badgeW) / 2;
  const badgeY = fy + fh - 26;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.2)";
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  roundRectPath(ctx, badgeX, badgeY, badgeW, 62, 31);
  ctx.fillStyle = t.badgeBg;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#ffffff";
  ctx.stroke();
  ctx.restore();

  ctx.textAlign = "center";
  ctx.fillStyle = "#ffffff";
  ctx.fillText(badgeText, W / 2, badgeY + 32);

  // 7. Khu vực các thông điệp hành động (3–4 dòng rõ ràng)
  const items = Array.isArray(a.items) && a.items.length ? a.items.slice(0, 4) : [
    { icon: "no-trash", heading: "KHÔNG XẢ RÁC THẢI, TÚI NI-LÔNG XUỐNG SÔNG", text: "" },
    { icon: "recycle", heading: "PHÂN LOẠI RÁC TẠI NGUỒN, TÁI CHẾ ĐÚNG CÁCH", text: "" },
    { icon: "check", heading: "CHUNG TAY GIỮ GÌN DÒNG SÔNG QUÊ HƯƠNG ĐỒNG THÁP", text: "" }
  ];

  const rowStartY = 1044;
  const rowGap = items.length <= 3 ? 88 : 70;
  items.forEach((item, idx) => {
    const cy = rowStartY + idx * rowGap;
    drawBadgeIcon(ctx, item.icon, 112, cy, t.accent);

    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    const heading = String(item.heading || item.text || "").toUpperCase();
    ctx.font = "800 31px system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif";
    const hLines = wrapLines(ctx, heading, W - 210, 2);
    ctx.fillStyle = "#0f172a";
    if (hLines.length === 1) {
      ctx.fillText(hLines[0], 158, cy);
    } else {
      ctx.fillText(hLines[0], 158, cy - 16);
      ctx.fillText(hLines[1], 158, cy + 18);
    }
  });

  // 8. Nút khẩu hiệu kết (CTA)
  const ctaText = String(a.cta || "HÀNH ĐỘNG HÔM NAY · VÌ THẾ HỆ MAI SAU").toUpperCase();
  const ctaY = 1332, ctaH = 74, ctaW = W - 180, ctaX = 90;
  const ctaGrad = ctx.createLinearGradient(ctaX, ctaY, ctaX + ctaW, ctaY);
  ctaGrad.addColorStop(0, t.ctaFrom);
  ctaGrad.addColorStop(1, t.ctaTo);
  ctx.save();
  ctx.shadowColor = "rgba(21, 128, 61, 0.25)";
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  roundRectPath(ctx, ctaX, ctaY, ctaW, ctaH, 37);
  ctx.fillStyle = ctaGrad;
  ctx.fill();
  ctx.restore();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "800 33px system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif";
  ctx.fillStyle = "#ffffff";
  ctx.fillText(ctaText, W / 2, ctaY + ctaH / 2 + 1);

  // 9. Chân trang thương hiệu Mekong Xanh
  ctx.fillStyle = t.footerBg;
  ctx.fillRect(0, H - 76, W, 76);
  ctx.font = "700 22px system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif";
  ctx.fillStyle = "#d1fae5";
  ctx.fillText(
    String(a.footer || "CHIẾN DỊCH GIÁO DỤC & BẢO VỆ MÔI TRƯỜNG ĐỒNG THÁP · MEKONG XANH 3.0").toUpperCase(),
    W / 2,
    H - 38
  );
}

function renderInfographicLayout(ctx, W, H, a, t, themeKey, photoImg) {
  ctx.fillStyle = t.panelBg;
  ctx.fillRect(0, 0, W, H);

  // Banner đầu trang
  const headerGrad = ctx.createLinearGradient(0, 0, W, 320);
  headerGrad.addColorStop(0, t.footerBg);
  headerGrad.addColorStop(1, t.ctaFrom);
  ctx.fillStyle = headerGrad;
  ctx.fillRect(0, 0, W, 310);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "700 26px system-ui, sans-serif";
  ctx.fillStyle = "#a7f3d0";
  ctx.fillText(String(a.kicker || "INFOGRAPHIC GIÁO DỤC MÔI TRƯỜNG ĐỒNG THÁP").toUpperCase(), W / 2, 62);

  ctx.font = "900 58px system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif";
  const titleLines = wrapLines(ctx, String(a.title || "PHÂN LOẠI RÁC TẠI NGUỒN").toUpperCase(), W - 100, 2);
  titleLines.forEach((line, i) => {
    ctx.fillStyle = "#ffffff";
    ctx.fillText(line, W / 2, (titleLines.length === 1 ? 148 : 126) + i * 66);
  });

  ctx.font = "700 27px system-ui, sans-serif";
  ctx.fillStyle = "#fef08a";
  ctx.fillText(String(a.subtitle || "HƯỚNG DẪN THỰC HÀNH XANH TẠI TRƯỜNG HỌC & CỘNG ĐỒNG").toUpperCase(), W / 2, 260);

  // Khung ảnh minh họa ngang
  const vx = 52, vy = 336, vw = W - 104, vh = 290;
  ctx.save();
  roundRectPath(ctx, vx, vy, vw, vh, 22);
  ctx.clip();
  if (photoImg) {
    drawCoverImage(ctx, photoImg, vx, vy, vw, vh);
  } else {
    drawMekongScene(ctx, vx, vy, vw, vh, themeKey);
  }
  ctx.restore();

  // Badge giữa
  const badgeText = String(a.badge || "4 BƯỚC HÀNH ĐỘNG ĐƠN GIẢN MỖI NGÀY").toUpperCase();
  ctx.font = "800 26px system-ui, sans-serif";
  const bw = Math.min(Math.max(ctx.measureText(badgeText).width + 64, 460), W - 100);
  roundRectPath(ctx, (W - bw) / 2, vy + vh - 24, bw, 50, 25);
  ctx.fillStyle = t.badgeBg;
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.fillText(badgeText, W / 2, vy + vh + 2);

  // Các thẻ nội dung Infographic (tối đa 4 thẻ)
  const items = Array.isArray(a.items) && a.items.length ? a.items.slice(0, 4) : [
    { icon: "leaf", heading: "1. RÁC HỮU CƠ DỄ PHÂN HỦY", text: "Thức ăn thừa, vỏ rau củ, lá cây rụng — gom riêng để ủ phân xanh." },
    { icon: "recycle", heading: "2. RÁC TÁI CHẾ", text: "Chai nhựa, lon nhôm, giấy báo sạch — rửa sơ, gấp gọn để tái chế." },
    { icon: "no-trash", heading: "3. RÁC THẢI CÒN LẠI", text: "Bao bì bẩn, đồ dùng hỏng không tái chế được — bỏ đúng thùng quy định." },
    { icon: "check", heading: "4. GIẢM NHỰA DÙNG MỘT LẦN", text: "Mang bình nước cá nhân, hộp cơm và túi vải khi đi học, đi chợ." }
  ];

  const cardStartY = 678;
  const cardH = 152;
  const cardGap = 20;
  items.forEach((item, idx) => {
    const cy = cardStartY + idx * (cardH + cardGap);
    const col = t.cardColors[idx % t.cardColors.length];

    ctx.save();
    ctx.shadowColor = "rgba(15, 23, 42, 0.08)";
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 4;
    roundRectPath(ctx, 52, cy, W - 104, cardH, 20);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.restore();

    // Thanh màu bên trái thẻ
    ctx.save();
    roundRectPath(ctx, 52, cy, W - 104, cardH, 20);
    ctx.clip();
    ctx.fillStyle = col;
    ctx.fillRect(52, cy, 18, cardH);
    ctx.restore();

    // Vòng số thứ tự
    ctx.beginPath();
    ctx.arc(118, cy + cardH / 2, 30, 0, Math.PI * 2);
    ctx.fillStyle = col;
    ctx.fill();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "900 32px system-ui, sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(String(idx + 1), 118, cy + cardH / 2 + 1);

    // Tiêu đề & mô tả
    ctx.textAlign = "left";
    ctx.font = "800 30px system-ui, sans-serif";
    ctx.fillStyle = "#0f172a";
    ctx.fillText(String(item.heading || "").toUpperCase(), 170, cy + 44);

    ctx.font = "500 25px system-ui, sans-serif";
    ctx.fillStyle = "#334155";
    const descLines = wrapLines(ctx, String(item.text || ""), W - 250, 2);
    descLines.forEach((line, li) => {
      ctx.fillText(line, 170, cy + 90 + li * 34);
    });
  });

  // CTA + Nguồn
  const ctaY = 1388;
  roundRectPath(ctx, 86, ctaY, W - 172, 68, 34);
  ctx.fillStyle = t.ctaFrom;
  ctx.fill();
  ctx.textAlign = "center";
  ctx.font = "800 30px system-ui, sans-serif";
  ctx.fillStyle = "#ffffff";
  ctx.fillText(String(a.cta || "HÀNH ĐỘNG XANH MỖI NGÀY CÙNG ĐỒNG THÁP").toUpperCase(), W / 2, ctaY + 35);

  if (a.sourceNote) {
    ctx.font = "italic 21px system-ui, sans-serif";
    ctx.fillStyle = "#475569";
    ctx.fillText(String(a.sourceNote).slice(0, 95), W / 2, ctaY + 96);
  }

  // Footer
  ctx.fillStyle = t.footerBg;
  ctx.fillRect(0, H - 72, W, 72);
  ctx.font = "700 22px system-ui, sans-serif";
  ctx.fillStyle = "#d1fae5";
  ctx.fillText(
    String(a.footer || "CHIẾN DỊCH GIÁO DỤC & BẢO VỆ MÔI TRƯỜNG ĐỒNG THÁP · MEKONG XANH 3.0").toUpperCase(),
    W / 2,
    H - 36
  );
}
