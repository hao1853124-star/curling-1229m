// Ice renderer: every pixel of Granite & Frost is drawn here on Canvas 2D.

import {
  FROST_SHEET,
  FROST_STONE_RADIUS,
  FROST_TEAMS,
  FROST_VIEW,
  frostPebbleField,
} from "./rink-geometry.js";

const pebbles = frostPebbleField(900);

function roundedPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arc(x + w - r, y + r, r, -Math.PI / 2, 0);
  ctx.lineTo(x + w, y + h - r);
  ctx.arc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  ctx.lineTo(x + r, y + h);
  ctx.arc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  ctx.lineTo(x, y + r);
  ctx.arc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  ctx.closePath();
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function drawBackdrop(ctx) {
  const grad = ctx.createLinearGradient(0, 0, 0, FROST_VIEW.height);
  grad.addColorStop(0, "#12263f");
  grad.addColorStop(0.55, "#0b1a2e");
  grad.addColorStop(1, "#071222");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, FROST_VIEW.width, FROST_VIEW.height);
  // Arena light pools.
  for (const lx of [220, 640, 1060]) {
    circle(ctx, lx, 40, 190, "rgba(140,190,255,0.07)");
    circle(ctx, lx, 40, 110, "rgba(170,215,255,0.07)");
  }
}

export function drawIceSheet(ctx) {
  const s = FROST_SHEET;
  // Wooden boards around the sheet.
  roundedPath(ctx, s.left - 18, s.top - 18, s.right - s.left + 36, s.bottom - s.top + 36, 26);
  ctx.fillStyle = "#5a3d24";
  ctx.fill();
  roundedPath(ctx, s.left - 10, s.top - 10, s.right - s.left + 20, s.bottom - s.top + 20, 20);
  ctx.fillStyle = "#7a5636";
  ctx.fill();
  ctx.fillStyle = "rgba(255,232,200,0.75)";
  ctx.font = "700 13px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("· GRANITE & FROST RINK · EST. 2026 · SHEET 1 ·", 640, s.top - 24 + 18);
  // Ice body with a lengthwise sheen.
  const ice = ctx.createLinearGradient(s.left, s.top, s.right, s.bottom);
  ice.addColorStop(0, "#dceef7");
  ice.addColorStop(0.45, "#eef7fb");
  ice.addColorStop(0.75, "#d7e9f4");
  ice.addColorStop(1, "#e8f3f9");
  roundedPath(ctx, s.left, s.top, s.right - s.left, s.bottom - s.top, 14);
  ctx.fillStyle = ice;
  ctx.fill();
  // Pebble texture.
  for (const p of pebbles) {
    circle(ctx, p.x, p.y, p.r, `rgba(120,165,195,${p.a})`);
  }
  // Skate-polished centre lane.
  ctx.fillStyle = "rgba(255,255,255,0.20)";
  ctx.fillRect(s.left + 8, s.centreY - 86, s.right - s.left - 16, 172);
  // Centre line and hog lines.
  ctx.strokeStyle = "rgba(70,110,150,0.35)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(s.left + 6, s.centreY);
  ctx.lineTo(s.right - 6, s.centreY);
  ctx.stroke();
  ctx.fillStyle = "rgba(198,47,59,0.75)";
  ctx.fillRect(s.hogNearX - 3, s.top + 6, 6, s.bottom - s.top - 12);
  ctx.fillRect(s.hogFarX - 3, s.top + 6, 6, s.bottom - s.top - 12);
  ctx.fillStyle = "rgba(40,70,110,0.8)";
  ctx.font = "700 13px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("HOG LINE", s.hogFarX, s.top + 24);
  // Back line and tee line.
  ctx.fillStyle = "rgba(31,111,214,0.55)";
  ctx.fillRect(s.backLineX - 2, s.top + 6, 4, s.bottom - s.top - 12);
  ctx.fillRect(s.teeX - 1, s.top + 6, 2, s.bottom - s.top - 12);
  drawHouse(ctx);
  drawHack(ctx);
}

export function drawHouse(ctx) {
  const s = FROST_SHEET;
  circle(ctx, s.teeX, s.centreY, s.houseOuter + 5, "rgba(90,130,170,0.35)");
  circle(ctx, s.teeX, s.centreY, s.houseOuter, "#2f6fb8");
  circle(ctx, s.teeX, s.centreY, s.houseBlue, "#f4f9fc");
  circle(ctx, s.teeX, s.centreY, s.houseRed, "#c62f3b");
  circle(ctx, s.teeX, s.centreY, s.button, "#f7fbfd");
  ctx.strokeStyle = "rgba(255,255,255,0.65)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(s.teeX, s.centreY, s.houseOuter, 0, Math.PI * 2);
  ctx.stroke();
  circle(ctx, s.teeX, s.centreY, 4, "#24425f");
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.font = "700 12px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("12 FT", s.teeX, s.centreY - s.houseOuter + 18);
  ctx.fillText("8 FT", s.teeX, s.centreY - s.houseBlue + 18);
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.fillText("4 FT", s.teeX, s.centreY - s.houseRed + 17);
}

export function drawHack(ctx) {
  const s = FROST_SHEET;
  ctx.fillStyle = "#33475e";
  roundedPath(ctx, s.hackX - 26, s.centreY - 30, 16, 60, 6);
  ctx.fill();
  ctx.fillStyle = "#101c2a";
  roundedPath(ctx, s.hackX - 22, s.centreY - 24, 8, 48, 4);
  ctx.fill();
  ctx.fillStyle = "rgba(40,70,110,0.85)";
  ctx.font = "700 13px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("HACK", s.hackX - 18, s.centreY + 52);
}

export function drawBrushTrail(ctx, trail) {
  for (const mark of trail) {
    ctx.save();
    ctx.translate(mark.x, mark.y);
    ctx.rotate(mark.angle);
    ctx.fillStyle = `rgba(255,255,255,${0.34 * mark.life})`;
    ctx.fillRect(-26, -13, 52, 26);
    ctx.fillStyle = `rgba(170,205,235,${0.30 * mark.life})`;
    for (let i = -2; i <= 2; i += 1) ctx.fillRect(-26, i * 6 - 1, 52, 2);
    ctx.restore();
  }
}

export function drawStone(ctx, stone, highlighted) {
  const team = FROST_TEAMS[stone.team];
  const r = FROST_STONE_RADIUS;
  if (highlighted) circle(ctx, stone.x, stone.y, r + 9, "rgba(255,214,90,0.45)");
  // Contact shadow, then granite body.
  circle(ctx, stone.x + 4, stone.y + 6, r, "rgba(35,60,90,0.35)");
  circle(ctx, stone.x, stone.y, r, "#8d99a6");
  circle(ctx, stone.x, stone.y, r - 3, "#aeb9c4");
  circle(ctx, stone.x - 4, stone.y - 5, r - 8, "rgba(255,255,255,0.55)");
  // Running band and handle, rotating with the stone's spin.
  ctx.strokeStyle = "#5d6a78";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(stone.x, stone.y, r - 5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.save();
  ctx.translate(stone.x, stone.y);
  ctx.rotate(stone.rotation);
  roundedPath(ctx, -11, -4, 22, 8, 4);
  ctx.fillStyle = team.handle;
  ctx.fill();
  roundedPath(ctx, -11, -4, 22, 3, 2);
  ctx.fillStyle = team.glow;
  ctx.fill();
  circle(ctx, 0, 0, 4.5, team.handleDark);
  ctx.restore();
}

export function drawBroom(ctx, x, y, angle, sweeping) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = "#6b4a2a";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-6, 0);
  ctx.lineTo(-64, -34);
  ctx.stroke();
  roundedPath(ctx, -8, -17, 16, 34, 5);
  ctx.fillStyle = sweeping ? "#e8b13c" : "#c99a3a";
  ctx.fill();
  ctx.fillStyle = "rgba(90,60,20,0.8)";
  for (let i = -2; i <= 2; i += 1) ctx.fillRect(-8, i * 7 - 1, 16, 2);
  ctx.restore();
}

export function drawAimGuide(ctx, points, teamIndex) {
  if (points.length < 2) return;
  ctx.save();
  ctx.strokeStyle = FROST_TEAMS[teamIndex].handle;
  ctx.lineWidth = 3;
  ctx.setLineDash([2, 11]);
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (const p of points.slice(1)) ctx.lineTo(p.x, p.y);
  ctx.stroke();
  ctx.setLineDash([]);
  const end = points[points.length - 1];
  ctx.strokeStyle = "rgba(20,40,70,0.75)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(end.x, end.y, FROST_STONE_RADIUS, 0, Math.PI * 2);
  ctx.stroke();
  circle(ctx, end.x, end.y, 3, "rgba(20,40,70,0.8)");
  ctx.restore();
}

function stonePips(ctx, x, y, left, teamIndex) {
  for (let i = 0; i < 6; i += 1) {
    const px = x + i * 24;
    circle(ctx, px, y, 9, i < left ? FROST_TEAMS[teamIndex].handle : "rgba(255,255,255,0.16)");
    if (i < left) circle(ctx, px - 2, y - 3, 3, "rgba(255,255,255,0.65)");
  }
}

export function drawHud(ctx, state) {
  // Title block.
  ctx.textAlign = "left";
  ctx.fillStyle = "#f2f7fc";
  ctx.font = "700 40px Georgia, serif";
  ctx.fillText("GRANITE & FROST", 48, 58);
  ctx.fillStyle = "#9fc3e2";
  ctx.font = "italic 17px Georgia, serif";
  ctx.fillText("a curling match in four ends — draw, guard, take out", 50, 86);
  // Scoreboard card.
  roundedPath(ctx, 742, 18, 490, 82, 14);
  ctx.fillStyle = "rgba(10,24,42,0.88)";
  ctx.fill();
  ctx.strokeStyle = "rgba(150,195,235,0.55)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd65a";
  ctx.font = "700 19px Georgia, serif";
  ctx.fillText(`END ${Math.min(state.end, state.endsTotal)} / ${state.endsTotal}`, 987, 44);
  for (let t = 0; t < 2; t += 1) {
    const cx = t === 0 ? 838 : 1136;
    ctx.fillStyle = FROST_TEAMS[t].glow;
    ctx.font = "700 17px Georgia, serif";
    ctx.fillText(FROST_TEAMS[t].name, cx, 66);
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 30px Georgia, serif";
    ctx.fillText(String(state.score[t]), cx, 95);
    if (state.hammer === t) {
      ctx.fillStyle = "#ffd65a";
      ctx.font = "700 15px Georgia, serif";
      ctx.fillText("⚒ HAMMER", cx, 44);
    }
  }
  ctx.fillStyle = "#7fa8c9";
  ctx.font = "700 22px Georgia, serif";
  ctx.fillText("—", 987, 84);
  // Stones remaining.
  ctx.textAlign = "left";
  ctx.fillStyle = "#cfe4f4";
  ctx.font = "700 15px Georgia, serif";
  ctx.fillText("CRIMSON stones", 56, 646);
  stonePips(ctx, 66, 668, state.stonesLeft[0], 0);
  ctx.fillStyle = "#cfe4f4";
  ctx.fillText("AZURE stones", 252, 646);
  stonePips(ctx, 262, 668, state.stonesLeft[1], 1);
}

export function drawPowerMeter(ctx, state) {
  const x = 470;
  const y = 638;
  const w = 420;
  ctx.textAlign = "left";
  ctx.fillStyle = "#cfe4f4";
  ctx.font = "700 15px Georgia, serif";
  ctx.fillText("WEIGHT", x, y - 8);
  roundedPath(ctx, x, y, w, 22, 11);
  ctx.fillStyle = "rgba(255,255,255,0.14)";
  ctx.fill();
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, "#3fa7d6");
  grad.addColorStop(0.55, "#7fd08a");
  grad.addColorStop(0.82, "#e8b13c");
  grad.addColorStop(1, "#c62f3b");
  roundedPath(ctx, x, y, Math.max(22, w * state.power), 22, 11);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "700 14px Georgia, serif";
  const label = state.power < 0.34 ? "guard weight" : state.power < 0.56 ? "draw weight" : state.power < 0.8 ? "hit weight" : "take-out weight";
  ctx.fillText(label, x + 12, y + 16);
  // Curl selector.
  ctx.fillStyle = "#cfe4f4";
  ctx.fillText("CURL", x + w + 28, y - 8);
  ctx.font = "700 20px Georgia, serif";
  ctx.fillStyle = state.spin < 0 ? "#ffd65a" : "#7fa8c9";
  ctx.fillText("◀ in-turn", x + w + 28, y + 18);
  ctx.fillStyle = state.spin > 0 ? "#ffd65a" : "#7fa8c9";
  ctx.fillText("out-turn ▶", x + w + 150, y + 18);
}

export function drawFooter(ctx, state) {
  ctx.textAlign = "center";
  ctx.fillStyle = "#a9c8e2";
  ctx.font = "16px Georgia, serif";
  ctx.fillText(state.message, FROST_VIEW.width / 2, 706);
}

export function drawBanner(ctx, title, subtitle) {
  roundedPath(ctx, 340, 268, 600, 150, 20);
  ctx.fillStyle = "rgba(8,20,38,0.90)";
  ctx.fill();
  ctx.strokeStyle = "#ffd65a";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd65a";
  ctx.font = "700 44px Georgia, serif";
  ctx.fillText(title, 640, 332);
  ctx.fillStyle = "#e6f1fa";
  ctx.font = "italic 21px Georgia, serif";
  ctx.fillText(subtitle, 640, 374);
}

export function renderFrostFrame(ctx, state) {
  drawBackdrop(ctx);
  drawIceSheet(ctx);
  drawBrushTrail(ctx, state.trail);
  if (state.aimPoints) drawAimGuide(ctx, state.aimPoints, state.turnTeam);
  const counting = new Set(state.counting || []);
  for (const stone of state.stones) {
    if (stone.live) drawStone(ctx, stone, counting.has(stone));
  }
  if (state.deliveryStone) drawStone(ctx, state.deliveryStone, false);
  if (state.broom) drawBroom(ctx, state.broom.x, state.broom.y, state.broom.angle, state.sweeping);
  drawHud(ctx, state);
  drawPowerMeter(ctx, state);
  drawFooter(ctx, state);
  if (state.banner) drawBanner(ctx, state.banner.title, state.banner.subtitle);
}
