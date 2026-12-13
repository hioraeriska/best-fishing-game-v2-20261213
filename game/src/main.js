// main.js — game state, cast / chew-ring / pulse-reel loop and rendering.
import { SPECIES, SPOTS, BAITS, GEAR, speciesForCast } from './species.js';
import { drawFish } from './fish.js';
import { HOURS, drawSky, drawShore, drawWater, drawBargeAndAngler } from './world.js';
import {
  drawTitleBar, drawLedger, drawBottomBar, drawChewRings,
  drawPulseMeter, drawShop, drawGuide, drawCatchCard,
} from './panels.js';
import { playCast, playSplash, playNibble, playBite, playCatch, playSnap, playCoin } from './audio.js';

const canvas = document.getElementById('water');
const ctx = canvas.getContext('2d');

let seed = 1962;
function roll() {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
}

const state = {
  phase: 'idle', // idle | casting | waiting | nibble | bite | reeling | caught | shop | guide
  day: 4,
  hourIndex: 0,
  spot: 2,
  bait: 1,
  baits: BAITS,
  salvage: 186,
  caught: 7,
  log: new Set(['plate-carp', 'tire-perch', 'cap-bream', 'cork-pike', 'coin-gudgeon', 'spoon-trout', 'bell-perch']),
  recent: [],
  gear: { rod: 2, line: 1, winch: 1, lamp: 1 },
  message: 'Dawn on the reservoir. SPACE to cast toward the deep channel.',
  bobber: { x: 1060, y: 470 },
  castT: 0,
  waitT: 0,
  biteWindow: 0,
  hooked: null,
  tension: 0.42,
  bandCenter: 0.52,
  bandWidth: 0.3,
  distance: 38,
  surge: false,
  surgeT: 0,
  holding: false,
  lastCatch: null,
  splash: [],
  spotName: SPOTS[2].name,
};

function seedRecent() {
  const byId = (id) => SPECIES.find((fish) => fish.id === id);
  state.recent = [
    { fish: byId('plate-carp'), value: 64, cm: 71 },
    { fish: byId('tire-perch'), value: 38, cm: 44 },
    { fish: byId('coin-gudgeon'), value: 26, cm: 23 },
  ];
}
seedRecent();

function hour() { return HOURS[state.hourIndex]; }

function rodTipFor() {
  const bend = state.phase === 'reeling' ? 0.35 + state.tension * 0.65 : state.phase === 'bite' ? 0.3 : 0.08;
  return { x: 640 - bend * 90, y: 196 + bend * 92, bend };
}

function spotX() { return [500, 780, 1060][state.spot]; }

function startCast() {
  state.phase = 'casting';
  state.castT = 0;
  state.message = `Casting to ${SPOTS[state.spot].name} — ${SPOTS[state.spot].note}.`;
  playCast();
}

function landCast() {
  state.phase = 'waiting';
  state.waitT = 1.6 + roll() * 2.6;
  state.bobber = { x: spotX() + (roll() - 0.5) * 60, y: 462 + SPOTS[state.spot].depth * 46 };
  state.hooked = speciesForCast(state.spot, hour().name, state.bait, roll());
  state.message = state.gear.lamp > 0 && state.hooked.value >= 50
    ? 'The dawn lamp catches a glint under the bobber — heavy salvage below.'
    : 'Bobber down. Read the chew-rings; hook only on the deep ring.';
  playSplash();
  spawnSplash(state.bobber.x, state.bobber.y, 14);
}

function hookFish() {
  state.phase = 'reeling';
  state.tension = 0.42;
  state.distance = 30 + state.hooked.size * 16 - state.gear.rod * 3;
  state.bandWidth = 0.24 + state.gear.line * 0.045;
  state.surge = false;
  state.surgeT = 1.4 + roll() * 1.6;
  state.message = `Hooked: ${state.hooked.name}. Hold in the green, ease off on the surge.`;
  playBite();
  spawnSplash(state.bobber.x, state.bobber.y, 26);
}

function landFish() {
  const fish = state.hooked;
  const cm = Math.round((34 + roll() * 44) * fish.size);
  const value = Math.round(fish.value * (0.85 + roll() * 0.5));
  state.caught += 1;
  state.salvage += value;
  state.log.add(fish.id);
  state.lastCatch = { fish, value, cm };
  state.recent.unshift(state.lastCatch);
  state.recent = state.recent.slice(0, 5);
  state.phase = 'caught';
  state.message = `Catch #${state.caught} counted: ${fish.name}, +${value} salvage. SPACE to cast again.`;
  playCatch();
  spawnSplash(560, 452, 34);
}

function loseFish(reason) {
  state.phase = 'idle';
  state.hooked = null;
  state.message = reason;
  playSnap();
}

function spawnSplash(x, y, count) {
  for (let i = 0; i < count; i += 1) {
    state.splash.push({
      x, y,
      vx: (roll() - 0.5) * 190,
      vy: -60 - roll() * 190,
      life: 0.55 + roll() * 0.5,
    });
  }
}

function update(dt, time) {
  if (state.phase === 'casting') {
    state.castT += dt * 1.5;
    if (state.castT >= 1) landCast();
  } else if (state.phase === 'waiting') {
    state.waitT -= dt;
    if (state.waitT <= 0) {
      state.phase = 'nibble';
      state.waitT = 0.9 + roll() * 1.1;
      playNibble();
    }
  } else if (state.phase === 'nibble') {
    state.waitT -= dt;
    if (state.waitT <= 0) {
      state.phase = 'bite';
      state.biteWindow = 1.15;
      state.message = 'Deep ring — it has the bait. SPACE now!';
      playBite();
    }
  } else if (state.phase === 'bite') {
    state.biteWindow -= dt;
    if (state.biteWindow <= 0) loseFish('Too slow — the rings faded and the fish kept the bait.');
  } else if (state.phase === 'reeling') {
    state.surgeT -= dt;
    if (state.surgeT <= 0) {
      state.surge = !state.surge;
      state.surgeT = state.surge ? 0.85 + roll() * 0.6 : 1.3 + roll() * 1.5;
      if (state.surge) spawnSplash(state.bobber.x, state.bobber.y, 16);
    }
    state.bandCenter = 0.52 + Math.sin(time * 0.85) * 0.13;
    const pull = state.holding ? 0.52 : -0.34;
    const fishPull = state.surge ? 0.34 : 0.05;
    state.tension += (pull + fishPull) * dt;
    state.tension = Math.max(0, Math.min(1.08, state.tension));
    const inBand = Math.abs(state.tension - state.bandCenter) <= state.bandWidth / 2;
    if (inBand && state.holding) {
      state.distance -= dt * (4.2 + state.gear.winch * 1.5);
    } else if (!state.holding && state.tension < 0.12) {
      state.distance += dt * 2.2;
    }
    if (state.tension >= 1) loseFish('The line snapped at full tension. Ease off when it surges.');
    else if (state.distance > 74) loseFish('Too much slack — it shook the hook in the sunken road.');
    else if (state.distance <= 6) landFish();
  }
  state.splash = state.splash.filter((drop) => {
    drop.life -= dt;
    drop.x += drop.vx * dt;
    drop.y += drop.vy * dt;
    drop.vy += 520 * dt;
    return drop.life > 0;
  });
}

function drawLineAndFish(time) {
  const tip = rodTipFor();
  ctx.save();
  ctx.strokeStyle = 'rgba(38,26,16,0.85)';
  ctx.lineWidth = 3.6;
  if (state.phase === 'casting') {
    const t = state.castT;
    const x = tip.x + (spotX() - tip.x) * t;
    const y = tip.y + (470 - tip.y) * t - Math.sin(t * Math.PI) * 130;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(tip.x + 150, tip.y - 60, x, y);
    ctx.stroke();
    drawBobber(x, y);
  } else if (['waiting', 'nibble', 'bite'].includes(state.phase)) {
    const dip = state.phase === 'bite' ? 13 : state.phase === 'nibble' ? 6 + Math.sin(time * 14) * 3 : Math.sin(time * 2.2) * 3;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + state.bobber.x) / 2, Math.max(tip.y, state.bobber.y) + 66, state.bobber.x, state.bobber.y + dip);
    ctx.stroke();
    drawBobber(state.bobber.x, state.bobber.y + dip);
    // the fish nosing the bait, visible under the rings
    if (state.hooked) {
      const fx = state.bobber.x - 74 + Math.sin(time * 1.6) * 16;
      drawFish(ctx, state.hooked, fx, state.bobber.y + 58, 168 * state.hooked.size, 0.1, false);
    }
  } else if (state.phase === 'reeling' && state.hooked) {
    const leap = Math.max(0, Math.sin(time * 2.1)) ** 2;
    const fishX = 540 + state.distance * 6.6;
    const fishY = 486 - leap * 176 - state.tension * 22;
    const fishLength = 272 * state.hooked.size;
    if (leap < 0.25) {
      ctx.strokeStyle = 'rgba(255,240,210,0.65)';
      ctx.beginPath();
      ctx.ellipse(fishX, 492, 120, 17, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    drawFish(ctx, state.hooked, fishX, fishY, fishLength, -0.34 + leap * 0.5, false);
    ctx.strokeStyle = 'rgba(38,26,16,0.9)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + fishX) / 2, Math.min(tip.y, fishY) - 52 - state.tension * 40, fishX + fishLength * 0.47, fishY + 4);
    ctx.stroke();
  } else if (state.phase === 'caught' && state.lastCatch) {
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(560, 300, 700, 386);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(tip.x + 96, tip.y + 92, tip.x + 118, tip.y + 168);
    ctx.stroke();
    drawBobber(tip.x + 118, tip.y + 174);
  }
  // splash droplets
  ctx.fillStyle = 'rgba(240,248,238,0.9)';
  for (const drop of state.splash) {
    ctx.beginPath();
    ctx.arc(drop.x, drop.y, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  return tip;
}

function drawBobber(x, y) {
  ctx.save();
  ctx.fillStyle = '#e8e2d2';
  ctx.beginPath();
  ctx.arc(x, y, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.arc(x, y, 11, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,26,16,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, 11, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#2e2620';
  ctx.fillRect(x - 1.6, y - 24, 3.2, 14);
  ctx.restore();
}

function render(time) {
  const tip = rodTipFor();
  drawSky(ctx, hour(), time);
  drawShore(ctx, hour());
  drawWater(ctx, hour(), time, state.spot);
  drawBargeAndAngler(ctx, time, tip.bend, tip);
  drawLineAndFish(time);
  drawTitleBar(ctx, state, hour());
  if (state.phase !== 'shop' && state.phase !== 'guide') drawLedger(ctx, state);
  if (['waiting', 'nibble', 'bite'].includes(state.phase)) drawChewRings(ctx, state, time);
  if (state.phase === 'reeling') drawPulseMeter(ctx, state);
  if (state.phase === 'caught') drawCatchCard(ctx, state);
  if (state.phase === 'shop') drawShop(ctx, state);
  if (state.phase === 'guide') drawGuide(ctx, state);
  drawBottomBar(ctx, state);
}

// deterministic scenes for the maker's screenshots: real renders of this code
function applyScene(name) {
  const plate = SPECIES[0];
  if (name === 'cover') {
    state.phase = 'reeling';
    state.hooked = plate;
    state.tension = 0.56;
    state.bandCenter = 0.55;
    state.distance = 31;
    state.surge = false;
    state.message = 'Pulse reel: hold in the green — the License-Plate Carp is airborne.';
    spawnSplash(800, 486, 30);
  } else if (name === 'bite') {
    state.phase = 'bite';
    state.hooked = SPECIES.find((fish) => fish.id === 'tire-perch');
    state.spot = 1;
    state.spotName = SPOTS[1].name;
    state.bobber = { x: 800, y: 492 };
    state.message = 'Deep ring — it has the bait. SPACE now!';
  } else if (name === 'ledger') {
    state.phase = 'shop';
    state.salvage = 248;
    state.caught = 9;
    state.message = 'The pawn barge: salvage becomes gear before the next dawn.';
  } else if (name === 'guide') {
    state.phase = 'guide';
    state.salvage = 248;
    state.caught = 9;
    ['key-eel', 'boot-cat', 'anchor-bass'].forEach((id) => state.log.add(id));
    state.message = 'Field guide: ten of sixteen swallowed things logged.';
  }
}
const scene = new URLSearchParams(location.hash.replace('#', '')).get('scene');
if (scene) applyScene(scene);
const frozenTime = scene === 'cover' ? 0.75 : scene ? 2.35 : null;

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const time = frozenTime ?? now / 1000;
  if (!frozenTime) update(dt, time);
  render(time);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

function pressAction() {
  if (state.phase === 'idle' || state.phase === 'caught') startCast();
  else if (state.phase === 'bite') hookFish();
  else if (state.phase === 'nibble') loseFish('Struck at a nibble — it spat the bait and left.');
  else if (state.phase === 'waiting') {
    state.phase = 'idle';
    state.message = 'Reeled in empty. Pick a spot or bait, then cast again.';
  }
}

window.addEventListener('keydown', (event) => {
  if (event.repeat && event.code !== 'Space') return;
  if (event.code === 'Space') {
    event.preventDefault();
    if (!state.holding) pressAction();
    state.holding = true;
  } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    const dir = event.key === 'ArrowLeft' ? -1 : 1;
    state.spot = Math.max(0, Math.min(2, state.spot + dir));
    state.spotName = SPOTS[state.spot].name;
    state.message = `${SPOTS[state.spot].name}: ${SPOTS[state.spot].note}.`;
  } else if (event.key.toLowerCase() === 's') {
    state.phase = state.phase === 'shop' ? 'idle' : 'shop';
  } else if (event.key.toLowerCase() === 'l') {
    state.phase = state.phase === 'guide' ? 'idle' : 'guide';
  } else if (event.key.toLowerCase() === 't') {
    state.hourIndex = (state.hourIndex + 1) % HOURS.length;
    if (state.hourIndex === 0) state.day += 1;
    state.message = `${hour().label}: different fish rise. Spots and times matter.`;
  } else if (event.key === 'Escape') {
    if (state.phase === 'shop' || state.phase === 'guide') state.phase = 'idle';
  } else if (['1', '2', '3', '4'].includes(event.key)) {
    const index = Number(event.key) - 1;
    if (state.phase === 'shop') {
      const gear = GEAR[index];
      const level = state.gear[gear.id];
      if (level < 3 && state.salvage >= gear.costs[level]) {
        state.salvage -= gear.costs[level];
        state.gear[gear.id] += 1;
        state.message = `${gear.name} upgraded to level ${state.gear[gear.id]}.`;
        playCoin();
      }
    } else if (index < 3) {
      state.bait = index;
      state.message = `Bait: ${BAITS[index].name} — ${BAITS[index].note}.`;
    }
  }
});
window.addEventListener('keyup', (event) => {
  if (event.code === 'Space') state.holding = false;
});
canvas.addEventListener('pointerdown', () => {
  if (!state.holding) pressAction();
  state.holding = true;
});
window.addEventListener('pointerup', () => { state.holding = false; });
