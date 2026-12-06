// Scene painter: draws the whole attic on canvas — wooden walls and
// beams, a round moonlit window, the grandfather clock, bookshelf,
// workbench, drawer chest, the rug, and Mara herself walking the floor.
// No image files: every shape is painted in code.
import { PALETTE, FLOOR_Y, VIEW_WIDTH, SCENE_HEIGHT } from './config.js';
import { drawInventoryItemIcon } from './inventory.js';

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawWallAndFloor(ctx, state) {
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE_HEIGHT);
  wall.addColorStop(0, PALETTE.wallTop);
  wall.addColorStop(1, PALETTE.wallBottom);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW_WIDTH, SCENE_HEIGHT);
  ctx.fillStyle = PALETTE.beam;
  ctx.fillRect(0, 0, VIEW_WIDTH, 26);
  ctx.fillRect(0, 96, VIEW_WIDTH, 12);
  for (const bx of [140, 480, 820, 1120]) {
    ctx.fillRect(bx, 0, 18, 108);
  }
  const floor = ctx.createLinearGradient(0, FLOOR_Y - 40, 0, SCENE_HEIGHT);
  floor.addColorStop(0, PALETTE.floor);
  floor.addColorStop(1, PALETTE.floorDark);
  ctx.fillStyle = floor;
  ctx.fillRect(0, FLOOR_Y - 40, VIEW_WIDTH, SCENE_HEIGHT - FLOOR_Y + 40);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = FLOOR_Y - 20; y < SCENE_HEIGHT; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_WIDTH, y);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a2f3c';
  ctx.beginPath();
  ctx.ellipse(640, 545, 260, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(640, 545, 260, 34, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(232,182,76,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(640, 545, 200, 24, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawWindow(ctx, state) {
  const cx = 1120;
  const cy = 150;
  const glow = state.flags.clockWound ? '#ffe9a8' : '#cfe4ff';
  ctx.save();
  ctx.fillStyle = '#1d130a';
  ctx.beginPath();
  ctx.arc(cx, cy, 86, 0, Math.PI * 2);
  ctx.fill();
  const sky = ctx.createRadialGradient(cx - 20, cy - 20, 10, cx, cy, 84);
  sky.addColorStop(0, glow);
  sky.addColorStop(1, '#2c3e63');
  ctx.fillStyle = sky;
  ctx.beginPath();
  ctx.arc(cx, cy, 78, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff6d8';
  ctx.beginPath();
  ctx.arc(cx - 18, cy - 22, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  for (const [sx, sy] of [[cx + 30, cy - 40], [cx + 44, cy + 8], [cx - 48, cy + 26], [cx + 8, cy + 44], [cx - 30, cy - 52]]) {
    ctx.beginPath();
    ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#2e1c0e';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(cx, cy, 78, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 78, cy);
  ctx.lineTo(cx + 78, cy);
  ctx.moveTo(cx, cy - 78);
  ctx.lineTo(cx, cy + 78);
  ctx.stroke();
  ctx.restore();
  if (state.flags.clockWound) {
    ctx.save();
    ctx.globalAlpha = 0.25 + 0.1 * Math.sin(state.elapsed * 2);
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.arc(cx, cy, 120, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawClock(ctx, state) {
  const x = 84;
  const y = 170;
  ctx.fillStyle = PALETTE.clockWood;
  roundRectPath(ctx, x, y, 190, 400, 12);
  ctx.fill();
  ctx.fillStyle = '#5d3a1c';
  roundRectPath(ctx, x + 12, y + 12, 166, 90, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.clockFace;
  ctx.beginPath();
  ctx.arc(x + 95, y + 57, 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#241608';
  ctx.lineWidth = 3;
  ctx.stroke();
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x + 95 + Math.sin(a) * 30, y + 57 - Math.cos(a) * 30);
    ctx.lineTo(x + 95 + Math.sin(a) * 34, y + 57 - Math.cos(a) * 34);
    ctx.stroke();
  }
  const ticking = state.flags.clockWound;
  const swing = ticking ? Math.sin(state.elapsed * 4) * 0.35 : 0;
  const handAngle = ticking ? (state.elapsed * 0.5) % (Math.PI * 2) : -0.6;
  ctx.beginPath();
  ctx.moveTo(x + 95, y + 57);
  ctx.lineTo(x + 95 + Math.sin(handAngle) * 24, y + 57 - Math.cos(handAngle) * 24);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 95, y + 57);
  ctx.lineTo(x + 95 + Math.sin(handAngle + 2.4) * 16, y + 57 - Math.cos(handAngle + 2.4) * 16);
  ctx.stroke();
  ctx.fillStyle = '#2b1d10';
  ctx.fillRect(x + 30, y + 130, 130, 200);
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 30, y + 130, 130, 200);
  ctx.save();
  ctx.translate(x + 95, y + 150);
  ctx.rotate(swing);
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 120);
  ctx.stroke();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.arc(0, 132, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (!ticking) {
    ctx.fillStyle = '#c9b48a';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('silent…', x + 95, y + 380);
  } else {
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('tick · tock', x + 95, y + 380);
  }
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.arc(x + 95, y + 410, 8, 0, Math.PI * 2);
  ctx.fill();
}

function drawBookshelf(ctx, state) {
  const x = 320;
  const y = 170;
  ctx.fillStyle = PALETTE.shelfWood;
  roundRectPath(ctx, x, y, 170, 400, 8);
  ctx.fill();
  const colors = ['#8a2f3c', '#2f5d3a', '#2f4a6e', '#b98a2e', '#7a4a6e', '#3a6e6e'];
  for (let shelf = 0; shelf < 3; shelf += 1) {
    const sy = y + 30 + shelf * 120;
    ctx.fillStyle = '#241608';
    ctx.fillRect(x + 12, sy, 146, 96);
    for (let b = 0; b < 8; b += 1) {
      ctx.fillStyle = colors[(shelf * 8 + b) % colors.length];
      const bw = 14 + ((b * 7) % 6);
      ctx.fillRect(x + 16 + b * 17, sy + 96 - 62 - (b % 3) * 4, bw, 62 + (b % 3) * 4);
    }
    ctx.fillStyle = PALETTE.shelfWood;
    ctx.fillRect(x + 8, sy + 96, 154, 10);
  }
  if (!state.flags.foundKey) {
    ctx.save();
    ctx.globalAlpha = 0.7 + 0.3 * Math.sin(state.elapsed * 3);
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.arc(x + 140, y + 60, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawWorkbench(ctx, state) {
  const x = 620;
  const y = 380;
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(x, y + 130, 230, 60);
  ctx.fillStyle = '#8a6238';
  ctx.fillRect(x - 8, y + 118, 246, 18);
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(x + 10, y + 136, 12, 54);
  ctx.fillRect(x + 208, y + 136, 12, 54);
  ctx.fillStyle = '#2f4a6e';
  ctx.beginPath();
  ctx.arc(x + 60, y + 100, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b98a2e';
  ctx.fillRect(x + 120, y + 88, 60, 12);
  ctx.fillRect(x + 140, y + 100, 20, 18);
  if (!state.flags.foundWatch) {
    ctx.save();
    ctx.translate(x + 190, y + 96);
    drawInventoryItemIcon(ctx, { id: 'pocketWatch' }, 0, 0, 30);
    ctx.restore();
  }
  ctx.fillStyle = '#c9b48a';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('tools & tiny gears', x + 115, y + 170);
}

function drawDrawer(ctx, state) {
  const x = 920;
  const y = 380;
  ctx.fillStyle = PALETTE.drawerWood;
  roundRectPath(ctx, x, y, 200, 190, 8);
  ctx.fill();
  ctx.fillStyle = '#5d3410';
  for (let d = 0; d < 2; d += 1) {
    const dy = y + 18 + d * 82;
    roundRectPath(ctx, x + 14, dy, 172, 66, 6);
    ctx.fill();
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.arc(x + 100, dy + 33, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5d3410';
  }
  if (state.flags.drawerUnlocked) {
    ctx.fillStyle = '#241608';
    ctx.fillRect(x + 20, y + 24, 160, 54);
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('open — it held a cogwheel', x + 100, y + 56);
  } else {
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('— locked —', x + 100, y + 100);
  }
}

function drawRaven(ctx, state) {
  const bob = Math.sin(state.elapsed * 2) * 2;
  const x = 215;
  const y = 100 + bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = PALETTE.raven;
  ctx.beginPath();
  ctx.ellipse(0, 12, 26, 30, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(14, -16, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(26, -18);
  ctx.lineTo(44, -12);
  ctx.lineTo(26, -8);
  ctx.closePath();
  ctx.fillStyle = '#e8b64c';
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(18, -20, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241608';
  ctx.beginPath();
  ctx.arc(19, -20, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a3a4a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-18, 0);
  ctx.quadraticCurveTo(-38, 18, -30, 44);
  ctx.stroke();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.moveTo(-8, 40);
  ctx.lineTo(8, 40);
  ctx.lineTo(0, 52);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#2e1c0e';
  ctx.fillRect(150, 148, 130, 10);
}

export function drawMara(ctx, state) {
  const x = state.maraX;
  const y = FLOOR_Y;
  const step = state.maraWalking ? Math.sin(state.walkStep * 10) * 5 : 0;
  const bob = state.maraWalking ? Math.abs(Math.sin(state.walkStep * 10)) * 3 : Math.sin(state.elapsed * 2) * 1.5;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(state.maraFacing * 1.3, 1.3);
  ctx.fillStyle = '#241608';
  ctx.fillRect(-7 + step, -4, 6, 14);
  ctx.fillRect(1 - step, -4, 6, 14);
  ctx.fillStyle = PALETTE.maraDress;
  ctx.beginPath();
  ctx.moveTo(-16, -52);
  ctx.quadraticCurveTo(-20, -10, -26, 0);
  ctx.lineTo(26, 0);
  ctx.quadraticCurveTo(20, -10, 16, -52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.maraApron;
  ctx.beginPath();
  ctx.moveTo(-11, -48);
  ctx.lineTo(11, -48);
  ctx.lineTo(16, -8);
  ctx.lineTo(-16, -8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8bfa8';
  ctx.fillRect(-16, -78, 6, 26);
  ctx.fillRect(10, -78, 6, 26);
  ctx.beginPath();
  ctx.arc(0, -92, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.maraHair;
  ctx.beginPath();
  ctx.arc(0, -96, 15, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -110, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.fillRect(-4, -104, 8, 3);
  ctx.fillStyle = '#241608';
  ctx.beginPath();
  ctx.arc(6, -92, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(x, FLOOR_Y + 4, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawDust(ctx, state) {
  ctx.save();
  for (let i = 0; i < 24; i += 1) {
    const px = (i * 173 + 60) % VIEW_WIDTH;
    const py = 120 + ((i * 97) % 380) + Math.sin(state.elapsed * 0.6 + i) * 6;
    ctx.globalAlpha = 0.12 + 0.1 * Math.sin(state.elapsed + i * 2);
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(px, py, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawScene(ctx, state) {
  drawWallAndFloor(ctx, state);
  drawWindow(ctx, state);
  drawClock(ctx, state);
  drawBookshelf(ctx, state);
  drawWorkbench(ctx, state);
  drawDrawer(ctx, state);
  drawRaven(ctx, state);
  drawMara(ctx, state);
  drawDust(ctx, state);
  if (state.flags.clockWound) {
    ctx.save();
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = '#ffd76a';
    ctx.fillRect(0, 0, VIEW_WIDTH, SCENE_HEIGHT);
    ctx.restore();
  }
}
