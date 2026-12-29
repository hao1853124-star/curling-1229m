// Match rules: end scoring, hammer rotation and the Azure skip's brain.

import {
  FROST_SHEET,
  frostDistanceToButton,
  frostInsideHouse,
} from "./rink-geometry.js";

// Returns { team, points, counting: [stones] } for the stones in the house.
export function frostScoreEnd(stones) {
  const inHouse = stones
    .filter((s) => s.live && frostInsideHouse(s))
    .sort((a, b) => frostDistanceToButton(a) - frostDistanceToButton(b));
  if (inHouse.length === 0) return { team: -1, points: 0, counting: [] };
  const bestTeam = inHouse[0].team;
  const counting = [];
  for (const stone of inHouse) {
    if (stone.team !== bestTeam) break;
    counting.push(stone);
  }
  return { team: bestTeam, points: counting.length, counting };
}

// The team that did not score takes the hammer; a blank end keeps it.
export function frostNextHammer(currentHammer, scoredTeam) {
  if (scoredTeam === -1) return currentHammer;
  return 1 - scoredTeam;
}

// Azure skip: take out a counting Crimson stone when one sits shot,
// otherwise draw toward the button with a guard-aware offset.
export function frostChooseAiShot(stones, aiTeam, stonesLeftForAi, rng) {
  const standing = frostScoreEnd(stones);
  const shotStone = standing.counting[0];
  const lastStone = stonesLeftForAi === 1;
  if (shotStone && shotStone.team !== aiTeam && (lastStone || rng() < 0.72)) {
    return {
      kind: "takeout",
      targetX: shotStone.x,
      targetY: shotStone.y,
      power: 0.86 + rng() * 0.1,
      spin: rng() < 0.5 ? -1 : 1,
      call: "Azure calls the take-out!",
    };
  }
  const guard = stones.some(
    (s) => s.live && s.x > FROST_SHEET.hogFarX - 130 && s.x < FROST_SHEET.teeX - 150
      && Math.abs(s.y - FROST_SHEET.centreY) < 60,
  );
  const offsetY = (rng() - 0.5) * 56 + (guard ? (rng() < 0.5 ? -64 : 64) : 0);
  return {
    kind: "draw",
    targetX: FROST_SHEET.teeX + (rng() - 0.5) * 40,
    targetY: FROST_SHEET.centreY + offsetY,
    power: 0.41 + rng() * 0.07,
    spin: offsetY > 0 ? -1 : 1,
    call: guard ? "Azure draws around the guard…" : "Azure draws to the button…",
  };
}

// Convert a target point + power into a launch angle, allowing for curl
// drift and a human-sized aiming error.
export function frostAimAtTarget(fromX, fromY, shot, errorScale, rng) {
  const dx = shot.targetX - fromX;
  const dy = shot.targetY - fromY;
  const curlDrift = shot.kind === "takeout" ? 7 : 20;
  const aimY = dy - shot.spin * curlDrift;
  const angle = Math.atan2(aimY, dx) + (rng() - 0.5) * errorScale;
  return angle;
}
