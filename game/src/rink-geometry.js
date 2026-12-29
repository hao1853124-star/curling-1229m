// Rink geometry for Granite & Frost: one horizontal sheet, hack on the
// left, house on the right, drawn top-down on a 1280x720 canvas.

export const FROST_VIEW = { width: 1280, height: 720 };

export const FROST_SHEET = {
  left: 56,
  top: 118,
  right: 1224,
  bottom: 612,
  centreY: 365,
  hackX: 150,
  teeX: 1012,
  hogNearX: 330,
  hogFarX: 838,
  backLineX: 1168,
  houseOuter: 132,
  houseBlue: 99,
  houseRed: 55,
  button: 22,
};

export const FROST_STONE_RADIUS = 17;
export const FROST_STONES_PER_END = 6;
export const FROST_ENDS_IN_MATCH = 4;

export const FROST_TEAMS = [
  { id: "crimson", name: "CRIMSON", handle: "#c62f3b", handleDark: "#7e1620", glow: "#ff8a7a" },
  { id: "azure", name: "AZURE", handle: "#1f6fd6", handleDark: "#0f3f80", glow: "#8fc6ff" },
];

export function frostDistanceToButton(stone) {
  const dx = stone.x - FROST_SHEET.teeX;
  const dy = stone.y - FROST_SHEET.centreY;
  return Math.hypot(dx, dy);
}

export function frostInsideHouse(stone) {
  return frostDistanceToButton(stone) <= FROST_SHEET.houseOuter + FROST_STONE_RADIUS;
}

export function frostClamp(value, low, high) {
  return value < low ? low : value > high ? high : value;
}

// Deterministic pebble field so the ice texture is identical every frame.
export function frostPebbleField(count) {
  let seed = 12291229;
  const next = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
  const pebbles = [];
  for (let i = 0; i < count; i += 1) {
    pebbles.push({
      x: FROST_SHEET.left + next() * (FROST_SHEET.right - FROST_SHEET.left),
      y: FROST_SHEET.top + next() * (FROST_SHEET.bottom - FROST_SHEET.top),
      r: 0.8 + next() * 1.9,
      a: 0.05 + next() * 0.16,
    });
  }
  return pebbles;
}
