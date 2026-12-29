// Granite & Frost application: match flow, input, AI turns and the loop.

import {
  FROST_ENDS_IN_MATCH,
  FROST_SHEET,
  FROST_STONES_PER_END,
  FROST_TEAMS,
  frostClamp,
} from "./rink-geometry.js";
import {
  frostAnyStoneMoving,
  frostCollideStones,
  frostLaunchVelocity,
  frostPredictPath,
  frostStepStone,
  frostStoneOutOfPlay,
} from "./stone-physics.js";
import { frostAimAtTarget, frostChooseAiShot, frostNextHammer, frostScoreEnd } from "./match-rules.js";
import { renderFrostFrame } from "./ice-renderer.js";

const canvas = document.getElementById("frost-sheet");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const shotPreset = params.get("shot");

const state = {
  stones: [],
  trail: [],
  score: [0, 0],
  end: 1,
  endsTotal: FROST_ENDS_IN_MATCH,
  hammer: 1,
  turnTeam: 0,
  thrownThisEnd: 0,
  stonesLeft: [FROST_STONES_PER_END, FROST_STONES_PER_END],
  phase: "aim", // aim | charging | sliding | ai-wait | end-banner | match-over
  aimAngle: -0.018,
  power: 0.45,
  powerDirection: 1,
  spin: 1,
  aimPoints: null,
  deliveryStone: null,
  broom: null,
  sweeping: false,
  counting: [],
  banner: null,
  message: "",
  aiTimer: 0,
  bannerTimer: 0,
  activeStone: null,
  mouseDown: false,
  spaceDown: false,
  frozenPreset: false,
};

let rngState = 987654321;
function frostRng() {
  rngState = (rngState * 1103515245 + 12345) & 0x7fffffff;
  return rngState / 0x7fffffff;
}

function refreshStonesLeft() {
  const thrown = [0, 0];
  for (const s of state.stones) thrown[s.team] += 1;
  if (state.deliveryStone) thrown[state.deliveryStone.team] += 1;
  state.stonesLeft = [
    FROST_STONES_PER_END - thrown[0],
    FROST_STONES_PER_END - thrown[1],
  ];
}

function refreshCounting() {
  state.counting = frostScoreEnd(state.stones).counting;
}

function setMessage(text) {
  state.message = text;
}

function startEnd() {
  state.stones = [];
  state.trail = [];
  state.thrownThisEnd = 0;
  state.banner = null;
  state.turnTeam = 1 - state.hammer;
  beginTurn();
}

function beginTurn() {
  refreshCounting();
  state.activeStone = null;
  state.broom = null;
  state.sweeping = false;
  if (state.thrownThisEnd >= FROST_STONES_PER_END * 2) {
    finishEnd();
    return;
  }
  state.turnTeam = state.thrownThisEnd % 2 === 0 ? 1 - state.hammer : state.hammer;
  state.deliveryStone = {
    x: FROST_SHEET.hackX,
    y: FROST_SHEET.centreY,
    vx: 0,
    vy: 0,
    spin: state.spin,
    rotation: 0,
    team: state.turnTeam,
    live: true,
    touched: false,
  };
  refreshStonesLeft();
  if (state.turnTeam === 0) {
    state.phase = "aim";
    state.power = 0.45;
    setMessage("Your stone: move mouse to aim · A/D choose curl · hold mouse or Space for weight, release to throw");
  } else {
    state.phase = "ai-wait";
    state.aiTimer = 1.15;
    setMessage("Azure skip studies the house…");
  }
  updateAimGuide();
}

function updateAimGuide() {
  if (state.phase === "aim" || state.phase === "charging") {
    state.aimPoints = frostPredictPath(
      FROST_SHEET.hackX, FROST_SHEET.centreY, state.power, state.aimAngle, state.spin,
    );
  } else {
    state.aimPoints = null;
  }
}

function throwStone(power, angle, spin) {
  const stone = state.deliveryStone;
  const v = frostLaunchVelocity(power, angle);
  stone.vx = v.vx;
  stone.vy = v.vy;
  stone.spin = spin;
  state.stones.push(stone);
  state.activeStone = stone;
  state.deliveryStone = null;
  state.thrownThisEnd += 1;
  state.phase = "sliding";
  state.aimPoints = null;
  refreshStonesLeft();
  setMessage(
    stone.team === 0
      ? "Stone away! Hold mouse or Space to sweep — sweeping carries it farther and straightens the curl"
      : "Azure stone sliding… watch the line",
  );
}

function aiThrow() {
  const leftForAi = FROST_STONES_PER_END - state.stones.filter((s) => s.team === 1).length;
  const shot = frostChooseAiShot(state.stones, 1, leftForAi, frostRng);
  const angle = frostAimAtTarget(FROST_SHEET.hackX, FROST_SHEET.centreY, shot, 0.012, frostRng);
  state.power = shot.power;
  setMessage(shot.call);
  throwStone(shot.power, angle, shot.spin);
}

function settleAfterShot() {
  for (const stone of state.stones) {
    if (stone.live && frostStoneOutOfPlay(stone)) stone.live = false;
  }
  const active = state.activeStone;
  if (
    active && active.live && !active.touched
    && active.x < FROST_SHEET.hogFarX
  ) {
    active.live = false;
    setMessage("Hogged! The stone never crossed the far hog line, so it comes off.");
  }
  state.broom = null;
  state.sweeping = false;
  refreshCounting();
  beginTurn();
}

function finishEnd() {
  const result = frostScoreEnd(state.stones);
  state.counting = result.counting;
  state.deliveryStone = null;
  state.aimPoints = null;
  if (result.team >= 0) state.score[result.team] += result.points;
  const nextHammer = frostNextHammer(state.hammer, result.team);
  if (state.end >= state.endsTotal) {
    state.phase = "match-over";
    const winner = state.score[0] === state.score[1] ? -1 : state.score[0] > state.score[1] ? 0 : 1;
    state.banner = {
      title: winner === -1 ? "MATCH TIED" : `${FROST_TEAMS[winner].name} WINS`,
      subtitle: `Final score ${state.score[0]} – ${state.score[1]} · press R to play again`,
    };
    setMessage("Match complete — press R for a rematch");
    return;
  }
  state.banner = {
    title: result.team === -1 ? "BLANK END" : `${FROST_TEAMS[result.team].name} SCORES ${result.points}`,
    subtitle: `End ${state.end} done · score ${state.score[0]} – ${state.score[1]} · ${FROST_TEAMS[nextHammer].name} takes the hammer`,
  };
  state.hammer = nextHammer;
  state.phase = "end-banner";
  state.bannerTimer = 3.2;
  setMessage("Counting stones glow gold — next end coming up");
}

function advanceFromBanner() {
  state.end += 1;
  startEnd();
}

function restartMatch() {
  state.score = [0, 0];
  state.end = 1;
  state.hammer = 1;
  startEnd();
}

function stepSliding(dt) {
  const active = state.activeStone;
  const activeSpeed = active ? Math.hypot(active.vx, active.vy) : 0;
  const sweepingNow = Boolean(
    active && active.live && activeSpeed > 25
    && (state.mouseDown || state.spaceDown
      || (active.team === 1 && activeSpeed < 330 && active.x > FROST_SHEET.hogNearX)),
  );
  if (active && active.live && activeSpeed > 20) {
    setMessage(
      active.team === 0
        ? `Stone sliding at ${(activeSpeed / 28).toFixed(1)} m/s — hold mouse or Space to sweep it farther`
        : `Azure stone sliding at ${(activeSpeed / 28).toFixed(1)} m/s…`,
    );
  }
  state.sweeping = sweepingNow;
  const subSteps = 3;
  for (let i = 0; i < subSteps; i += 1) {
    for (const stone of state.stones) {
      if (stone.live) frostStepStone(stone, dt / subSteps, sweepingNow && stone === active);
    }
    frostCollideStones(state.stones);
  }
  if (active && active.live) {
    const speed = Math.hypot(active.vx, active.vy);
    if (speed > 20) {
      const angle = Math.atan2(active.vy, active.vx);
      state.broom = {
        x: active.x + Math.cos(angle) * 34,
        y: active.y + Math.sin(angle) * 34,
        angle,
      };
      if (sweepingNow) {
        state.trail.push({ x: state.broom.x, y: state.broom.y, angle, life: 1 });
        if (state.trail.length > 90) state.trail.shift();
      }
    }
  }
  for (const mark of state.trail) mark.life = Math.max(0, mark.life - dt * 0.16);
  state.trail = state.trail.filter((m) => m.life > 0.02);
  if (!frostAnyStoneMoving(state.stones)) settleAfterShot();
}

function update(dt) {
  if (state.frozenPreset) return;
  if (state.phase === "charging") {
    state.power += state.powerDirection * dt * 0.85;
    if (state.power >= 1) { state.power = 1; state.powerDirection = -1; }
    if (state.power <= 0.12) { state.power = 0.12; state.powerDirection = 1; }
    updateAimGuide();
  } else if (state.phase === "ai-wait") {
    state.aiTimer -= dt;
    if (state.aiTimer <= 0) aiThrow();
  } else if (state.phase === "sliding") {
    stepSliding(dt);
  } else if (state.phase === "end-banner") {
    state.bannerTimer -= dt;
    if (state.bannerTimer <= 0) advanceFromBanner();
  }
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

canvas.addEventListener("mousemove", (event) => {
  if (state.phase !== "aim" && state.phase !== "charging") return;
  const point = canvasPoint(event);
  const angle = Math.atan2(point.y - FROST_SHEET.centreY, Math.max(60, point.x - FROST_SHEET.hackX));
  state.aimAngle = frostClamp(angle, -0.17, 0.17);
  updateAimGuide();
});

canvas.addEventListener("mousedown", () => {
  state.mouseDown = true;
  if (state.phase === "aim") {
    state.phase = "charging";
    state.power = 0.12;
    state.powerDirection = 1;
    setMessage("Charging weight… release to deliver the stone");
  } else if (state.phase === "end-banner") {
    advanceFromBanner();
  }
});

window.addEventListener("mouseup", () => {
  state.mouseDown = false;
  if (state.phase === "charging") throwStone(state.power, state.aimAngle, state.spin);
});

window.addEventListener("keydown", (event) => {
  if (event.code === "Space") {
    event.preventDefault();
    if (!state.spaceDown && state.phase === "aim") {
      state.phase = "charging";
      state.power = 0.12;
      state.powerDirection = 1;
    }
    state.spaceDown = true;
  }
  if (event.code === "KeyA" || event.code === "ArrowLeft" || event.code === "KeyQ") state.spin = -1;
  if (event.code === "KeyD" || event.code === "ArrowRight" || event.code === "KeyE") state.spin = 1;
  if (event.code === "KeyR" && state.phase === "match-over") restartMatch();
  if (state.deliveryStone) state.deliveryStone.spin = state.spin;
  updateAimGuide();
});

window.addEventListener("keyup", (event) => {
  if (event.code === "Space") {
    state.spaceDown = false;
    if (state.phase === "charging") throwStone(state.power, state.aimAngle, state.spin);
  }
});

// --- Screenshot presets: real game states, arranged for the camera. ---
function presetStone(team, x, y, rotation) {
  return { x, y, vx: 0, vy: 0, spin: 1, rotation, team, live: true, touched: true };
}

function applyShotPreset(name) {
  state.frozenPreset = true;
  state.score = [3, 2];
  state.end = 3;
  state.hammer = 0;
  state.stones = [
    presetStone(0, 1006, 352, 0.4),
    presetStone(1, 1044, 392, 2.1),
    presetStone(0, 952, 300, 1.2),
    presetStone(1, 1088, 318, 2.8),
    presetStone(0, 878, 402, 0.9),
    presetStone(1, 720, 330, 1.7),
  ];
  state.thrownThisEnd = 6;
  state.turnTeam = 0;
  state.deliveryStone = presetStone(0, FROST_SHEET.hackX, FROST_SHEET.centreY, 0.2);
  state.power = 0.47;
  state.spin = 1;
  state.aimAngle = -0.03;
  state.phase = "aim";
  state.trail = [];
  for (let i = 0; i < 16; i += 1) {
    state.trail.push({ x: 600 + i * 17, y: 356 - i * 2.2, angle: -0.12, life: 0.35 + i / 24 });
  }
  state.broom = null;
  state.sweeping = false;
  setMessage("Your stone: move mouse to aim · A/D choose curl · hold mouse or Space for weight, release to throw");
  if (name === "sweep") {
    state.phase = "sliding";
    state.deliveryStone = null;
    const moving = presetStone(0, 846, 330, 1.1);
    moving.vx = 190;
    moving.vy = -22;
    state.stones.push(moving);
    state.activeStone = moving;
    state.broom = { x: 884, y: 322, angle: -0.12 };
    setMessage("Sweep! Hold mouse or Space — sweeping carries the stone farther and straightens its curl");
  }
  if (name === "score") {
    state.phase = "end-banner";
    state.deliveryStone = null;
    state.banner = {
      title: "CRIMSON SCORES 2",
      subtitle: "End 3 done · score 5 – 2 · AZURE takes the hammer",
    };
    state.score = [5, 2];
    state.hammer = 1;
    setMessage("Counting stones glow gold — next end coming up");
  }
  if (name === "aim") {
    state.power = 0.78;
    state.trail = [];
    state.broom = null;
    state.sweeping = false;
    setMessage("Charging weight… release to deliver the stone · A/D choose curl");
  }
  refreshStonesLeft();
  refreshCounting();
  updateAimGuide();
  if (name === "sweep" || name === "score") state.aimPoints = null;
}

if (shotPreset) {
  applyShotPreset(shotPreset);
} else {
  restartMatch();
}

window.__frostState = state;

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  update(dt);
  renderFrostFrame(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
