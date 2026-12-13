// fish.js — draws one species-like fish, scales, fins and swallowed salvage.
function bodyPath(ctx, length, height) {
  ctx.beginPath();
  ctx.moveTo(-length * 0.5, 0);
  ctx.bezierCurveTo(-length * 0.28, -height * 0.62, length * 0.22, -height * 0.58, length * 0.5, -height * 0.08);
  ctx.bezierCurveTo(length * 0.53, height * 0.1, length * 0.3, height * 0.52, -length * 0.05, height * 0.55);
  ctx.bezierCurveTo(-length * 0.3, height * 0.56, -length * 0.46, height * 0.3, -length * 0.5, 0);
  ctx.closePath();
}

function drawScales(ctx, fish, length, height) {
  ctx.save();
  bodyPath(ctx, length, height);
  ctx.clip();
  ctx.strokeStyle = 'rgba(255,244,214,0.34)';
  ctx.lineWidth = Math.max(1.4, length * 0.008);
  const rows = 6;
  for (let row = 0; row < rows; row += 1) {
    const y = -height * 0.38 + row * height * 0.15;
    for (let col = 0; col < 11; col += 1) {
      const x = -length * 0.42 + col * length * 0.082 + (row % 2) * length * 0.04;
      ctx.beginPath();
      ctx.arc(x, y, length * 0.045, Math.PI * 0.08, Math.PI * 0.92);
      ctx.stroke();
    }
  }
  if (fish.mark === 'stripes') {
    ctx.fillStyle = 'rgba(38,28,18,0.30)';
    for (let i = 0; i < 5; i += 1) {
      const x = -length * 0.3 + i * length * 0.15;
      ctx.beginPath();
      ctx.moveTo(x, -height * 0.55);
      ctx.lineTo(x + length * 0.055, -height * 0.55);
      ctx.lineTo(x - length * 0.02, height * 0.55);
      ctx.lineTo(x - length * 0.075, height * 0.55);
      ctx.closePath();
      ctx.fill();
    }
  }
  if (fish.mark === 'bands') {
    ctx.fillStyle = 'rgba(255,238,196,0.38)';
    for (let i = 0; i < 3; i += 1) {
      const x = -length * 0.18 + i * length * 0.2;
      ctx.fillRect(x, -height * 0.6, length * 0.07, height * 1.2);
    }
  }
  if (fish.mark === 'spots') {
    ctx.fillStyle = 'rgba(40,30,20,0.4)';
    const spots = [[-0.3,-0.2],[-0.12,0.08],[0.02,-0.28],[0.16,0.14],[-0.22,0.28],[0.28,-0.1]];
    for (const [sx, sy] of spots) {
      ctx.beginPath();
      ctx.arc(sx * length, sy * height, length * 0.028, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const sheen = ctx.createLinearGradient(0, -height * 0.6, 0, height * 0.6);
  sheen.addColorStop(0, 'rgba(255,255,255,0.30)');
  sheen.addColorStop(0.45, 'rgba(255,255,255,0)');
  sheen.addColorStop(1, 'rgba(20,12,6,0.28)');
  ctx.fillStyle = sheen;
  ctx.fillRect(-length * 0.55, -height * 0.65, length * 1.1, height * 1.3);
  ctx.restore();
}

function drawJunk(ctx, fish, length, height) {
  const x = length * 0.52;
  const y = height * 0.12;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.35);
  if (fish.id === 'plate-carp') {
    ctx.fillStyle = '#e8e2d2';
    ctx.strokeStyle = '#7a2e1d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-length * 0.02, -height * 0.15, length * 0.3, height * 0.32, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#7a2e1d';
    ctx.font = `bold ${Math.round(height * 0.16)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText('RW-1962', length * 0.13, height * 0.07);
  } else if (fish.id === 'tire-perch') {
    ctx.strokeStyle = '#26221e';
    ctx.lineWidth = height * 0.16;
    ctx.beginPath();
    ctx.arc(length * 0.1, 0, height * 0.3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#8d8578';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(length * 0.1, 0, height * 0.38, 0, Math.PI * 2);
    ctx.stroke();
  } else if (fish.id === 'kettle-sturgeon') {
    ctx.fillStyle = '#b87333';
    ctx.beginPath();
    ctx.ellipse(length * 0.12, 0, length * 0.13, height * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6e3f16';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(length * 0.12, -height * 0.28, length * 0.09, Math.PI, 0);
    ctx.stroke();
  } else if (fish.id === 'boot-cat') {
    ctx.fillStyle = '#4a3421';
    ctx.beginPath();
    ctx.moveTo(0, -height * 0.3);
    ctx.lineTo(length * 0.12, -height * 0.3);
    ctx.lineTo(length * 0.12, height * 0.08);
    ctx.lineTo(length * 0.3, height * 0.2);
    ctx.lineTo(length * 0.3, height * 0.34);
    ctx.lineTo(0, height * 0.34);
    ctx.closePath();
    ctx.fill();
  } else if (fish.id === 'clock-carp') {
    ctx.fillStyle = '#e9d9ae';
    ctx.strokeStyle = '#8a6420';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(length * 0.1, 0, height * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#3d2c10';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(length * 0.1, 0);
    ctx.lineTo(length * 0.1, -height * 0.2);
    ctx.moveTo(length * 0.1, 0);
    ctx.lineTo(length * 0.19, height * 0.08);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#d9b84a';
    ctx.strokeStyle = '#7a5c14';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(length * 0.08, 0, height * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#7a5c14';
    ctx.beginPath();
    ctx.arc(length * 0.08, 0, height * 0.07, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawFish(ctx, fish, x, y, length, angle, flip) {
  const height = length * 0.42;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (flip) ctx.scale(-1, 1);
  // tail fin, forked
  ctx.fillStyle = fish.fin;
  ctx.beginPath();
  ctx.moveTo(-length * 0.44, 0);
  ctx.bezierCurveTo(-length * 0.66, -height * 0.55, -length * 0.72, -height * 0.62, -length * 0.7, -height * 0.18);
  ctx.bezierCurveTo(-length * 0.62, -height * 0.02, -length * 0.62, height * 0.02, -length * 0.7, height * 0.2);
  ctx.bezierCurveTo(-length * 0.72, height * 0.62, -length * 0.64, height * 0.55, -length * 0.44, height * 0.12);
  ctx.closePath();
  ctx.fill();
  // dorsal fin
  ctx.beginPath();
  ctx.moveTo(-length * 0.22, -height * 0.42);
  ctx.bezierCurveTo(-length * 0.05, -height * 0.85, length * 0.16, -height * 0.8, length * 0.24, -height * 0.4);
  ctx.bezierCurveTo(length * 0.05, -height * 0.5, -length * 0.1, -height * 0.48, -length * 0.22, -height * 0.42);
  ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -height * 0.6, 0, height * 0.6);
  grad.addColorStop(0, fish.body);
  grad.addColorStop(0.62, fish.body);
  grad.addColorStop(1, fish.belly);
  bodyPath(ctx, length, height);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(34,22,12,0.55)';
  ctx.lineWidth = Math.max(1.6, length * 0.008);
  ctx.stroke();
  drawScales(ctx, fish, length, height);
  // pectoral fin
  ctx.fillStyle = fish.fin;
  ctx.globalAlpha = 0.92;
  ctx.beginPath();
  ctx.moveTo(length * 0.16, height * 0.18);
  ctx.bezierCurveTo(length * 0.02, height * 0.52, -length * 0.1, height * 0.58, -length * 0.16, height * 0.44);
  ctx.bezierCurveTo(-length * 0.04, height * 0.3, length * 0.06, height * 0.2, length * 0.16, height * 0.18);
  ctx.fill();
  ctx.globalAlpha = 1;
  // gill curve
  ctx.strokeStyle = 'rgba(34,22,12,0.5)';
  ctx.lineWidth = Math.max(2, length * 0.01);
  ctx.beginPath();
  ctx.arc(length * 0.3, 0, height * 0.42, Math.PI * 0.62, Math.PI * 1.38);
  ctx.stroke();
  // eye
  ctx.fillStyle = '#f7efdc';
  ctx.beginPath();
  ctx.arc(length * 0.38, -height * 0.16, length * 0.045, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d150c';
  ctx.beginPath();
  ctx.arc(length * 0.395, -height * 0.16, length * 0.026, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(length * 0.405, -height * 0.19, length * 0.01, 0, Math.PI * 2);
  ctx.fill();
  // mouth, open around the salvage
  ctx.strokeStyle = '#2a1a0e';
  ctx.lineWidth = Math.max(2.4, length * 0.012);
  ctx.beginPath();
  ctx.arc(length * 0.47, height * 0.1, height * 0.16, Math.PI * 0.35, Math.PI * 1.15);
  ctx.stroke();
  drawJunk(ctx, fish, length, height);
  ctx.restore();
}

export function drawFishSilhouette(ctx, x, y, length, angle, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = '#10201c';
  const height = length * 0.4;
  ctx.beginPath();
  ctx.moveTo(-length * 0.5, 0);
  ctx.bezierCurveTo(-length * 0.25, -height * 0.6, length * 0.25, -height * 0.55, length * 0.5, 0);
  ctx.bezierCurveTo(length * 0.25, height * 0.55, -length * 0.25, height * 0.6, -length * 0.5, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-length * 0.46, 0);
  ctx.lineTo(-length * 0.68, -height * 0.5);
  ctx.lineTo(-length * 0.68, height * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
