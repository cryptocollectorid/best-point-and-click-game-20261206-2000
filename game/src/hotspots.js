// Hotspots: the clickable places in the attic. Each one has a painted
// rectangle, a visible label chip, a walk-to point and a cursor verb, so
// the player can always see what will answer back before clicking.
import { PALETTE } from './config.js';

export const HOTSPOTS = [
  { id: 'raven', label: 'Corvin the Raven', verb: 'Talk', x: 150, y: 52, w: 130, h: 110, walkX: 300 },
  { id: 'clock', label: 'Grandfather Clock', verb: 'Examine', x: 84, y: 170, w: 190, h: 400, walkX: 280 },
  { id: 'bookshelf', label: 'Bookshelf', verb: 'Search', x: 320, y: 170, w: 170, h: 400, walkX: 405 },
  { id: 'workbench', label: 'Workbench', verb: 'Search', x: 620, y: 380, w: 230, h: 190, walkX: 735 },
  { id: 'drawer', label: 'Locked Drawer', verb: 'Open', x: 920, y: 380, w: 200, h: 190, walkX: 1020 },
];

export function hotspotAt(x, y) {
  return HOTSPOTS.find((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) || null;
}

export function hotspotLabel(hotspot, state) {
  if (hotspot.id === 'drawer') return state.flags.drawerUnlocked ? 'Open Drawer' : 'Locked Drawer';
  if (hotspot.id === 'clock') return state.flags.clockWound ? 'The Ticking Clock' : 'Grandfather Clock';
  return hotspot.label;
}

export function drawHotspotHints(ctx, state, hovered) {
  const t = state.elapsed;
  for (const h of HOTSPOTS) {
    const isHover = hovered && hovered.id === h.id;
    const pulse = 0.45 + 0.25 * Math.sin(t * 3 + h.x);
    ctx.save();
    ctx.strokeStyle = isHover ? '#ffffff' : PALETTE.hotspot;
    ctx.globalAlpha = isHover ? 0.95 : pulse;
    ctx.lineWidth = isHover ? 3 : 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.roundRect(h.x, h.y, h.w, h.h, 10);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    const label = hotspotLabel(h, state);
    const verb = state.selectedItem ? `Use ${state.selectedItem === 'brassKey' ? 'Brass Key' : state.selectedItem === 'cogwheel' ? 'Cogwheel' : 'Pocket Watch'}` : h.verb;
    ctx.font = 'bold 13px Georgia, serif';
    const text = `${label} · ${verb}`;
    const tw = ctx.measureText(text).width;
    const bx = Math.max(8, Math.min(h.x + h.w / 2 - tw / 2 - 10, 1280 - tw - 28));
    const by = h.y - 30 < 8 ? h.y + h.h + 8 : h.y - 30;
    ctx.fillStyle = isHover ? '#fff3c4' : 'rgba(43,29,16,0.88)';
    ctx.beginPath();
    ctx.roundRect(bx, by, tw + 20, 24, 12);
    ctx.fill();
    ctx.fillStyle = isHover ? '#241608' : PALETTE.hotspot;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + 10, by + 13);
    ctx.restore();
  }
}
