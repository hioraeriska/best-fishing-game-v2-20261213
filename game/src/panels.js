// panels.js — salvage ledger, pawn-barge shop, field guide and fight meters.
import { SPECIES, GEAR } from './species.js';
import { drawFish } from './fish.js';

export function panel(ctx, x, y, w, h, alpha) {
  ctx.save();
  ctx.fillStyle = `rgba(24,20,16,${alpha})`;
  ctx.strokeStyle = 'rgba(232,201,138,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawTitleBar(ctx, state, hour) {
  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(20,15,10,0.72)';
  ctx.beginPath();
  ctx.roundRect(22, 18, 548, 76, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(232,201,138,0.5)';
  ctx.stroke();
  ctx.fillStyle = '#f7e3b0';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText('RUSTWATER', 42, 60);
  ctx.fillStyle = '#e8a86a';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('THE SALVAGE ANGLER', 44, 83);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#f2e7cf';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText(`Day ${state.day} · ${hour.label}`, 552, 48);
  ctx.fillStyle = '#cfe0d2';
  ctx.font = '16px Georgia, serif';
  ctx.fillText(`${state.spotName}`, 552, 74);
  ctx.restore();
}

export function drawLedger(ctx, state) {
  const x = 972;
  const y = 18;
  panel(ctx, x, y, 286, 196, 0.82);
  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#e8a86a';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('SALVAGE LEDGER', x + 18, y + 30);
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(`${state.salvage} salvage`, x + 18, y + 66);
  ctx.fillStyle = '#f2e7cf';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText(`Caught ${state.caught} fish · Log ${state.log.size}/16`, x + 18, y + 92);
  ctx.font = '15px Georgia, serif';
  state.recent.slice(0, 3).forEach((entry, i) => {
    const yy = y + 122 + i * 26;
    drawFish(ctx, entry.fish, x + 36, yy - 5, 44, 0, false);
    ctx.fillStyle = '#f2e7cf';
    ctx.fillText(`${entry.fish.name}`, x + 72, yy);
    ctx.fillStyle = '#ffd98a';
    ctx.textAlign = 'right';
    ctx.fillText(`+${entry.value}`, x + 268, yy);
    ctx.textAlign = 'left';
  });
  ctx.restore();
}

export function drawBottomBar(ctx, state) {
  panel(ctx, 22, 640, 1236, 62, 0.78);
  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f7e3b0';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText(state.message, 44, 678);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#cfe0d2';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('SPACE cast / hook / reel   ←→ spot   1-3 bait   S pawn shop   L field guide   T time', 1236, 678);
  ctx.restore();
}

export function drawChewRings(ctx, state, time) {
  // the bite is read in rings around the bobber, never mashed
  const { bobber } = state;
  ctx.save();
  for (let ring = 0; ring < 4; ring += 1) {
    const phase = (time * 0.9 + ring * 0.25) % 1;
    ctx.strokeStyle = `rgba(255,224,160,${0.75 * (1 - phase)})`;
    ctx.lineWidth = 3.4 - phase * 2;
    ctx.beginPath();
    ctx.ellipse(bobber.x, bobber.y + 4, 18 + phase * 96, 6 + phase * 26, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  const label = state.phase === 'bite' ? 'CHEW-RING: it has the bait — SPACE to hook!'
    : state.phase === 'nibble' ? 'CHEW-RING: nibbling… wait for the deep ring'
    : 'CHEW-RING: read the rings, do not mash';
  panel(ctx, bobber.x - 218, bobber.y - 118, 436, 46, 0.85);
  ctx.fillStyle = state.phase === 'bite' ? '#ffd98a' : '#f2e7cf';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, bobber.x, bobber.y - 89);
  // bait choices stay visible while waiting
  state.baits.forEach((bait, i) => {
    const bx = 452 + i * 132;
    panel(ctx, bx, 574, 122, 52, i === state.bait ? 0.92 : 0.62);
    ctx.fillStyle = i === state.bait ? '#ffd98a' : '#d8e2d2';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(`${i + 1} ${bait.name}`, bx + 61, 597);
    ctx.font = '12px Georgia, serif';
    ctx.fillStyle = '#b9c8ba';
    ctx.fillText(bait.note.split(' ').slice(0, 3).join(' '), bx + 61, 616);
  });
  ctx.restore();
}

export function drawPulseMeter(ctx, state) {
  // pulse reel: hold inside the moving green band, ease off on the surge
  const x = 340;
  const y = 556;
  const w = 600;
  panel(ctx, x - 18, y - 44, w + 36, 104, 0.88);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = state.surge ? '#ff9a6a' : '#ffd98a';
  ctx.font = 'bold 19px Georgia, serif';
  const fish = state.hooked;
  ctx.fillText(
    state.surge
      ? `SURGE — ease off! ${fish.name} is running`
      : `PULSE REEL — hold in the green · ${Math.round(state.distance)} m`,
    x + w / 2, y - 14,
  );
  ctx.fillStyle = '#3a342c';
  ctx.beginPath();
  ctx.roundRect(x, y + 2, w, 26, 13);
  ctx.fill();
  const bandX = x + state.bandCenter * w - state.bandWidth * w / 2;
  ctx.fillStyle = '#7fc46a';
  ctx.beginPath();
  ctx.roundRect(bandX, y + 2, state.bandWidth * w, 26, 13);
  ctx.fill();
  ctx.fillStyle = '#c95f2e';
  ctx.beginPath();
  ctx.roundRect(x + w * 0.88, y + 2, w * 0.12, 26, 13);
  ctx.fill();
  const needleX = x + Math.min(1, state.tension) * w;
  ctx.fillStyle = '#fff6e0';
  ctx.fillRect(needleX - 3, y - 4, 6, 38);
  ctx.textAlign = 'left';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillStyle = '#cfe0d2';
  ctx.fillText('SLACK', x, y + 50);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ff9a6a';
  ctx.fillText('SNAP', x + w, y + 50);
  ctx.restore();
}

export function drawShop(ctx, state) {
  panel(ctx, 252, 96, 776, 500, 0.94);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f7e3b0';
  ctx.font = 'bold 36px Georgia, serif';
  ctx.fillText('THE PAWN BARGE', 640, 150);
  ctx.fillStyle = '#e8a86a';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText(`Day ${state.day} salvage ${state.salvage} · caught ${state.caught} · gear changes the cast`, 640, 180);
  GEAR.forEach((gear, i) => {
    const y = 214 + i * 84;
    const level = state.gear[gear.id];
    const cost = level >= 3 ? null : gear.costs[level];
    panel(ctx, 292, y, 696, 70, 0.55);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd98a';
    ctx.font = 'bold 23px Georgia, serif';
    ctx.fillText(`${i + 1}. ${gear.name}`, 318, y + 32);
    ctx.fillStyle = '#d8e2d2';
    ctx.font = '16px Georgia, serif';
    ctx.fillText(gear.note, 318, y + 56);
    for (let pip = 0; pip < 3; pip += 1) {
      ctx.fillStyle = pip < level ? '#7fc46a' : '#4a4238';
      ctx.beginPath();
      ctx.roundRect(742 + pip * 34, y + 18, 26, 14, 7);
      ctx.fill();
    }
    ctx.textAlign = 'right';
    ctx.fillStyle = cost === null ? '#7fc46a' : state.salvage >= cost ? '#ffd98a' : '#9a8f7d';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText(cost === null ? 'MAX' : `${cost} salvage`, 962, y + 56);
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = '#cfe0d2';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Keys 1-4 buy · ESC back to the water', 640, 578);
  ctx.restore();
}

export function drawGuide(ctx, state) {
  panel(ctx, 172, 72, 936, 548, 0.95);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f7e3b0';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('FIELD GUIDE OF SWALLOWED THINGS', 640, 122);
  ctx.fillStyle = '#e8a86a';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText(`Logged ${state.log.size} of 16 species · the day is worth ${state.salvage} salvage`, 640, 150);
  SPECIES.forEach((fish, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = 206 + col * 228;
    const y = 172 + row * 106;
    const known = state.log.has(fish.id);
    panel(ctx, x, y, 212, 94, known ? 0.6 : 0.38);
    if (known) {
      drawFish(ctx, fish, x + 62, y + 34, 104, 0, false);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#f2e7cf';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.fillText(fish.name, x + 14, y + 72);
      ctx.fillStyle = '#b9c8ba';
      ctx.font = '13px Georgia, serif';
      ctx.fillText(`swallowed ${fish.junk}`, x + 14, y + 89);
    } else {
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(216,226,210,0.55)';
      ctx.font = 'bold 26px Georgia, serif';
      ctx.fillText('?', x + 106, y + 46);
      ctx.font = '13px Georgia, serif';
      ctx.fillText(`${fish.hour} · spot ${fish.spot + 1}`, x + 106, y + 74);
    }
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = '#cfe0d2';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('ESC back to the water', 640, 604);
  ctx.restore();
}

export function drawCatchCard(ctx, state) {
  const entry = state.lastCatch;
  if (!entry) return;
  panel(ctx, 402, 128, 476, 252, 0.93);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e8a86a';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText(`CATCH #${state.caught} COUNTED`, 640, 164);
  drawFish(ctx, entry.fish, 618, 232, 300, -0.06, false);
  ctx.fillStyle = '#f7e3b0';
  ctx.font = 'bold 31px Georgia, serif';
  ctx.fillText(entry.fish.name, 640, 322);
  ctx.fillStyle = '#d8e2d2';
  ctx.font = '17px Georgia, serif';
  ctx.fillText(`${entry.cm} cm · swallowed ${entry.fish.junk} · +${entry.value} salvage`, 640, 350);
  ctx.restore();
}
