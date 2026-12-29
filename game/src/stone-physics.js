// Stone physics: ice friction, rotational curl, sweeping and collisions.

import { FROST_SHEET, FROST_STONE_RADIUS } from "./rink-geometry.js";

export const FROST_ICE_FRICTION = 52; // px per second^2 of deceleration
export const FROST_SWEEP_FRICTION_FACTOR = 0.42;
export const FROST_CURL_ACCEL = 6.5;
export const FROST_RESTITUTION = 0.93;

export function frostLaunchVelocity(power, aimAngle) {
  // power 0..1 maps to guard-to-takeout speed; draw weight (~0.45)
  // stops near the tee, take-out weight arrives with pace to spare.
  const speed = 168 + power * 302;
  return { vx: Math.cos(aimAngle) * speed, vy: Math.sin(aimAngle) * speed, speed };
}

export function frostStepStone(stone, dt, sweeping) {
  const speed = Math.hypot(stone.vx, stone.vy);
  if (speed <= 0) return;
  // Curl: lateral acceleration grows as the stone slows, like real ice.
  const curlScale = FROST_CURL_ACCEL * (1.6 - Math.min(1.2, speed / 420));
  const sweepStraighten = sweeping ? 0.35 : 1;
  const perpX = -stone.vy / speed;
  const perpY = stone.vx / speed;
  stone.vx += perpX * stone.spin * curlScale * sweepStraighten * dt;
  stone.vy += perpY * stone.spin * curlScale * sweepStraighten * dt;
  const friction = FROST_ICE_FRICTION * (sweeping ? FROST_SWEEP_FRICTION_FACTOR : 1);
  const newSpeed = Math.max(0, Math.hypot(stone.vx, stone.vy) - friction * dt);
  if (newSpeed === 0) {
    stone.vx = 0;
    stone.vy = 0;
    return;
  }
  const ratio = newSpeed / Math.hypot(stone.vx, stone.vy);
  stone.vx *= ratio;
  stone.vy *= ratio;
  stone.x += stone.vx * dt;
  stone.y += stone.vy * dt;
  stone.rotation += stone.spin * dt * (0.6 + speed / 300);
}

export function frostCollideStones(stones) {
  let touched = false;
  for (let i = 0; i < stones.length; i += 1) {
    for (let j = i + 1; j < stones.length; j += 1) {
      const a = stones[i];
      const b = stones[j];
      if (!a.live || !b.live) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      const minDist = FROST_STONE_RADIUS * 2;
      if (dist === 0 || dist >= minDist) continue;
      const nx = dx / dist;
      const ny = dy / dist;
      const overlap = (minDist - dist) / 2;
      a.x -= nx * overlap;
      a.y -= ny * overlap;
      b.x += nx * overlap;
      b.y += ny * overlap;
      const relNormal = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (relNormal < 0) {
        const impulse = (-(1 + FROST_RESTITUTION) * relNormal) / 2;
        a.vx -= impulse * nx;
        a.vy -= impulse * ny;
        b.vx += impulse * nx;
        b.vy += impulse * ny;
        a.touched = true;
        b.touched = true;
        touched = true;
      }
    }
  }
  return touched;
}

export function frostStoneOutOfPlay(stone) {
  return (
    stone.x > FROST_SHEET.backLineX + FROST_STONE_RADIUS ||
    stone.y < FROST_SHEET.top + 4 ||
    stone.y > FROST_SHEET.bottom - 4 ||
    stone.x < FROST_SHEET.left - 30
  );
}

export function frostAnyStoneMoving(stones) {
  return stones.some((s) => s.live && (Math.abs(s.vx) > 0.5 || Math.abs(s.vy) > 0.5));
}

// Predicted resting point for the aim guide: simulate a lone stone.
export function frostPredictPath(startX, startY, power, aimAngle, spin) {
  const v = frostLaunchVelocity(power, aimAngle);
  const ghost = { x: startX, y: startY, vx: v.vx, vy: v.vy, spin, rotation: 0, live: true };
  const points = [];
  for (let step = 0; step < 900; step += 1) {
    frostStepStone(ghost, 1 / 60, false);
    if (step % 9 === 0) points.push({ x: ghost.x, y: ghost.y });
    if (ghost.vx === 0 && ghost.vy === 0) break;
    if (ghost.x > FROST_SHEET.right) break;
  }
  points.push({ x: ghost.x, y: ghost.y });
  return points;
}
