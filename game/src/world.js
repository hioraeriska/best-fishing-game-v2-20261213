// world.js — dawn reservoir, rust barge, drowned road and pewter water.
import { drawFishSilhouette } from './fish.js';

export const HOURS = [
  { name:'dawn',  label:'Dawn 05:40', sky:['#f7c873','#e88a5a','#7a4a52'], sun:'#ffe9b0', water:['#5d7a6a','#2e4a42'], glow:0.9 },
  { name:'day',   label:'Day 11:20',  sky:['#bcd6cf','#e8ddba','#8aa88f'], sun:'#fff6d8', water:['#6d9182','#33544a'], glow:0.55 },
  { name:'dusk',  label:'Dusk 18:35', sky:['#e0784a','#9a4a52','#46324e'], sun:'#ffb36b', water:['#54686a','#263c40'], glow:0.8 },
  { name:'night', label:'Night 22:10',sky:['#2c3550','#4a4460','#1d2438'], sun:'#eef0ff', water:['#33484e','#16262c'], glow:0.35 },
];

function seeded(seed) {
  let value = seed % 2147483647;
  if (value <= 0) value += 2147483646;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

export function drawSky(ctx, hour, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, 430);
  grad.addColorStop(0, hour.sky[2]);
  grad.addColorStop(0.45, hour.sky[1]);
  grad.addColorStop(1, hour.sky[0]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 432);
  // low sun with halo rings
  const sunX = hour.name === 'night' ? 1030 : 905;
  const sunY = hour.name === 'day' ? 128 : 300;
  for (let ring = 5; ring >= 1; ring -= 1) {
    ctx.fillStyle = `rgba(255,214,140,${0.05 + (5 - ring) * 0.03})`;
    ctx.beginPath();
    ctx.arc(sunX, sunY, ring * 52, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = hour.sun;
  ctx.beginPath();
  ctx.arc(sunX, sunY, hour.name === 'night' ? 42 : 62, 0, Math.PI * 2);
  ctx.fill();
  if (hour.name === 'night') {
    ctx.fillStyle = hour.sky[1];
    ctx.beginPath();
    ctx.arc(sunX + 24, sunY - 12, 38, 0, Math.PI * 2);
    ctx.fill();
    const rand = seeded(77);
    ctx.fillStyle = 'rgba(255,250,230,0.85)';
    for (let i = 0; i < 90; i += 1) {
      ctx.fillRect(rand() * 1280, rand() * 300, 2, 2);
    }
  }
  // long dawn clouds
  ctx.fillStyle = 'rgba(255,236,205,0.5)';
  const clouds = [[210,96,300],[560,64,380],[980,110,320],[380,168,260],[1120,196,240]];
  for (const [cx, cy, w] of clouds) {
    const drift = Math.sin(time * 0.05 + cx) * 8;
    for (let puff = 0; puff < 4; puff += 1) {
      ctx.beginPath();
      ctx.ellipse(cx + drift + puff * w * 0.18 - w * 0.27, cy + (puff % 2) * 9, w * 0.24, 17 - puff * 2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // birds
  ctx.strokeStyle = 'rgba(52,34,28,0.75)';
  ctx.lineWidth = 2.4;
  const birds = [[300,150],[352,132],[404,158],[700,104],[748,90]];
  for (const [bx, by] of birds) {
    const flap = Math.sin(time * 3 + bx) * 4;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap);
    ctx.quadraticCurveTo(bx - 4, by - 6, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 6, bx + 13, by + flap);
    ctx.stroke();
  }
}

export function drawShore(ctx, hour) {
  // far hills
  ctx.fillStyle = hour.name === 'night' ? '#232c3a' : '#6d5a4a';
  ctx.beginPath();
  ctx.moveTo(0, 432);
  ctx.bezierCurveTo(180, 330, 330, 372, 520, 398);
  ctx.bezierCurveTo(760, 430, 900, 338, 1100, 380);
  ctx.bezierCurveTo(1180, 396, 1240, 404, 1280, 398);
  ctx.lineTo(1280, 432);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = hour.name === 'night' ? '#1a2230' : '#4c4238';
  ctx.beginPath();
  ctx.moveTo(0, 432);
  ctx.bezierCurveTo(240, 384, 430, 410, 700, 424);
  ctx.bezierCurveTo(950, 436, 1120, 398, 1280, 420);
  ctx.lineTo(1280, 432);
  ctx.closePath();
  ctx.fill();
  // drowned road signs and a chapel roof above the waterline
  ctx.strokeStyle = '#2e2620';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(1128, 432);
  ctx.lineTo(1128, 356);
  ctx.stroke();
  ctx.fillStyle = '#c8b98a';
  ctx.strokeStyle = '#2e2620';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(1086, 322, 86, 38, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#3a2c1c';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('OLD RD 9', 1129, 347);
  ctx.fillStyle = '#57463a';
  ctx.beginPath();
  ctx.moveTo(96, 432);
  ctx.lineTo(140, 378);
  ctx.lineTo(184, 432);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(134, 348, 9, 34);
  ctx.fillRect(124, 358, 29, 7);
  // dead trees standing in the reservoir
  ctx.strokeStyle = 'rgba(38,28,20,0.9)';
  for (const [tx, tall] of [[640,86],[1210,70],[470,58]]) {
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(tx, 448);
    ctx.quadraticCurveTo(tx + 6, 448 - tall * 0.6, tx - 4, 448 - tall);
    ctx.stroke();
    ctx.lineWidth = 3.4;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(tx, 448 - tall * 0.62);
      ctx.quadraticCurveTo(tx + dir * 30, 448 - tall * 0.8, tx + dir * 48, 448 - tall * 0.72);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(tx - 2, 448 - tall * 0.85);
      ctx.quadraticCurveTo(tx + dir * 22, 448 - tall * 1.02, tx + dir * 36, 448 - tall * 0.98);
      ctx.stroke();
    }
  }
}

export function drawWater(ctx, hour, time, spotIndex) {
  const grad = ctx.createLinearGradient(0, 428, 0, 720);
  grad.addColorStop(0, hour.water[0]);
  grad.addColorStop(0.35, hour.water[1]);
  grad.addColorStop(1, '#12211d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 428, 1280, 292);
  // sun path on the water
  const rand = seeded(1234);
  for (let i = 0; i < 130; i += 1) {
    const y = 438 + rand() * 250;
    const spread = 40 + (y - 428) * 0.55;
    const x = 905 + (rand() - 0.5) * spread * 2 + Math.sin(time * 1.4 + i) * 6;
    const w = 14 + rand() * 46 * ((y - 428) / 292 + 0.3);
    ctx.fillStyle = `rgba(255,205,130,${0.1 + rand() * 0.24 * hour.glow})`;
    ctx.fillRect(x - w / 2, y, w, 2.6);
  }
  // pewter wave lines
  ctx.strokeStyle = 'rgba(230,240,225,0.20)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 9; row += 1) {
    const y = 452 + row * 30;
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 32) {
      const yy = y + Math.sin(x * 0.018 + time * 1.1 + row * 1.7) * 3.2;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // depth zones of the three spots
  const zones = [[430, 'SHALLOWS'], [760, 'SUNKEN ROAD'], [1060, 'DEEP CHANNEL']];
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  zones.forEach(([zx, label], index) => {
    ctx.fillStyle = index === spotIndex ? 'rgba(255,214,140,0.95)' : 'rgba(235,242,230,0.42)';
    ctx.fillText(label, zx, 626);
    if (index === spotIndex) {
      ctx.fillRect(zx - 62, 633, 124, 3);
    }
  });
  // fish shadows cruising under the surface
  drawFishSilhouette(ctx, 560 + Math.sin(time * 0.35) * 40, 560, 120, 0.04, 0.34);
  drawFishSilhouette(ctx, 1010 + Math.cos(time * 0.28) * 46, 620, 150, -0.03, 0.3);
  drawFishSilhouette(ctx, 300 + Math.sin(time * 0.42 + 2) * 30, 632, 88, 0.02, 0.26);
  // reeds at the near edge
  const reedRand = seeded(55);
  ctx.strokeStyle = 'rgba(46,66,44,0.95)';
  for (let i = 0; i < 46; i += 1) {
    const x = reedRand() * 1280;
    if (x > 120 && x < 430) continue;
    const tall = 34 + reedRand() * 54;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, 722);
    ctx.quadraticCurveTo(x + Math.sin(time + i) * 5, 722 - tall * 0.6, x + Math.sin(time * 1.3 + i) * 9, 722 - tall);
    ctx.stroke();
    if (i % 5 === 0) {
      ctx.fillStyle = '#6b4a2a';
      ctx.beginPath();
      ctx.ellipse(x + Math.sin(time * 1.3 + i) * 9, 722 - tall - 6, 4.5, 13, 0.15, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function drawBargeAndAngler(ctx, time, rodBend, rodTip) {
  // rust barge hull
  ctx.save();
  ctx.translate(0, Math.sin(time * 0.9) * 2.4);
  const hull = ctx.createLinearGradient(0, 470, 0, 560);
  hull.addColorStop(0, '#9a4a2a');
  hull.addColorStop(0.55, '#71331d');
  hull.addColorStop(1, '#47200f');
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(64, 486);
  ctx.lineTo(408, 486);
  ctx.lineTo(372, 548);
  ctx.lineTo(104, 548);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(30,16,8,0.7)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#b98a56';
  ctx.fillRect(56, 472, 362, 16);
  ctx.strokeRect(56, 472, 362, 16);
  // planks and rivets
  ctx.strokeStyle = 'rgba(40,22,10,0.45)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.moveTo(92 + i * 52, 488);
    ctx.lineTo(104 + i * 46, 546);
    ctx.stroke();
  }
  ctx.fillStyle = '#e8c98a';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('RUSTWATER', 238, 524);
  // crates, barrel, lantern, coiled rope
  ctx.fillStyle = '#8a6238';
  ctx.fillRect(92, 424, 52, 48);
  ctx.strokeStyle = '#54381c';
  ctx.strokeRect(92, 424, 52, 48);
  ctx.beginPath();
  ctx.moveTo(92, 424); ctx.lineTo(144, 472);
  ctx.moveTo(144, 424); ctx.lineTo(92, 472);
  ctx.stroke();
  ctx.fillStyle = '#5d6e66';
  ctx.beginPath();
  ctx.ellipse(170, 448, 21, 25, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#31423b';
  ctx.beginPath();
  ctx.ellipse(170, 448, 21, 8, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 4;
  for (let ring = 0; ring < 3; ring += 1) {
    ctx.beginPath();
    ctx.ellipse(338, 466 - ring * 5, 30 - ring * 6, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // lantern glow
  const flicker = 0.85 + Math.sin(time * 7) * 0.12;
  const glow = ctx.createRadialGradient(128, 402, 4, 128, 402, 74 * flicker);
  glow.addColorStop(0, 'rgba(255,196,96,0.75)');
  glow.addColorStop(1, 'rgba(255,196,96,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(128, 402, 74 * flicker, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e2620';
  ctx.fillRect(118, 386, 20, 30);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(122, 392, 12, 17);
  // the angler: oilskin coat, hat, boots, big enough to read
  const ax = 268;
  const ay = 472;
  ctx.fillStyle = '#24343a';
  ctx.fillRect(ax - 17, ay - 52, 13, 52);
  ctx.fillRect(ax + 6, ay - 52, 13, 52);
  ctx.fillStyle = '#17120e';
  ctx.fillRect(ax - 20, ay - 8, 19, 9);
  ctx.fillRect(ax + 4, ay - 8, 19, 9);
  const coat = ctx.createLinearGradient(ax - 30, ay - 140, ax + 30, ay - 40);
  coat.addColorStop(0, '#c95f2e');
  coat.addColorStop(1, '#8a3a1a');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(ax - 27, ay - 44);
  ctx.bezierCurveTo(ax - 32, ay - 104, ax - 20, ay - 138, ax, ay - 142);
  ctx.bezierCurveTo(ax + 22, ay - 138, ax + 30, ay - 102, ax + 26, ay - 44);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,26,10,0.6)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(ax + 3, ay - 156, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#31452c';
  ctx.beginPath();
  ctx.ellipse(ax + 3, ay - 168, 30, 8, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(ax + 3, ay - 172, 17, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#5d4630';
  ctx.beginPath();
  ctx.ellipse(ax + 12, ay - 144, 10, 13, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // arms to the rod grip
  ctx.strokeStyle = '#a34a24';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(ax + 16, ay - 122);
  ctx.quadraticCurveTo(ax + 48, ay - 112, ax + 66, ay - 128);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(ax + 8, ay - 104);
  ctx.quadraticCurveTo(ax + 40, ay - 96, ax + 58, ay - 112);
  ctx.stroke();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(ax + 66, ay - 128, 8, 0, Math.PI * 2);
  ctx.arc(ax + 58, ay - 112, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // rod, bent by the fight
  const gripX = 334;
  const gripY = 344 + Math.sin(time * 0.9) * 2.4;
  ctx.strokeStyle = '#3a2a18';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(gripX - 26, gripY + 30);
  ctx.quadraticCurveTo(
    gripX + 130, gripY - 96 + rodBend * 60,
    rodTip.x, rodTip.y,
  );
  ctx.stroke();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  for (let guide = 1; guide <= 4; guide += 1) {
    const t = guide / 5;
    const gx = (1 - t) * (1 - t) * (gripX - 26) + 2 * (1 - t) * t * (gripX + 130) + t * t * rodTip.x;
    const gy = (1 - t) * (1 - t) * (gripY + 30) + 2 * (1 - t) * t * (gripY - 96 + rodBend * 60) + t * t * rodTip.y;
    ctx.beginPath();
    ctx.arc(gx, gy + 5, 4.5, 0, Math.PI * 2);
    ctx.stroke();
  }
  // reel
  ctx.fillStyle = '#8a8f8c';
  ctx.beginPath();
  ctx.arc(gripX + 8, gripY + 22, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a3f3c';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  return { gripX, gripY };
}
