// Inventory strip: the bottom bar of the game. Items are collected by
// clicking hotspots, shown as labelled slots, and selected with a click
// (or keys 1-3) so the player can use one on a hotspot.
import { INVENTORY_Y, INVENTORY_HEIGHT, PALETTE, VIEW_WIDTH } from './config.js';
import { playClickSound } from './audio.js';

export const SLOT_SIZE = 64;
export const SLOT_GAP = 12;

export function inventorySlots(state) {
  const slots = [];
  const startX = 360;
  for (let i = 0; i < 3; i += 1) {
    slots.push({
      index: i,
      item: state.inventory[i] || null,
      x: startX + i * (SLOT_SIZE + SLOT_GAP),
      y: INVENTORY_Y + 12,
      w: SLOT_SIZE,
      h: SLOT_SIZE,
    });
  }
  return slots;
}

export function inventorySlotAt(state, x, y) {
  return inventorySlots(state).find((s) => x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) || null;
}

export function selectInventorySlot(state, slot) {
  if (!slot || !slot.item) {
    state.selectedItem = null;
    return;
  }
  state.selectedItem = state.selectedItem === slot.item.id ? null : slot.item.id;
  playClickSound();
}

export function drawInventoryItemIcon(ctx, item, cx, cy, size) {
  ctx.save();
  ctx.translate(cx, cy);
  if (item.id === 'brassKey') {
    ctx.strokeStyle = '#e8b64c';
    ctx.fillStyle = '#e8b64c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-8, 0, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(size * 0.42, 0);
    ctx.moveTo(size * 0.3, 0);
    ctx.lineTo(size * 0.3, 8);
    ctx.moveTo(size * 0.42, 0);
    ctx.lineTo(size * 0.42, 8);
    ctx.stroke();
  } else if (item.id === 'pocketWatch') {
    ctx.strokeStyle = '#d8c49a';
    ctx.fillStyle = '#f7ead0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 2, size * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.lineTo(0, -size * 0.2);
    ctx.moveTo(0, 2);
    ctx.lineTo(size * 0.18, 2);
    ctx.strokeStyle = '#241608';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -size * 0.36, 4, 0, Math.PI * 2);
    ctx.strokeStyle = '#d8c49a';
    ctx.lineWidth = 3;
    ctx.stroke();
  } else if (item.id === 'cogwheel') {
    ctx.fillStyle = '#e8b64c';
    ctx.strokeStyle = '#b98a2e';
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.save();
      ctx.rotate(a);
      ctx.fillRect(-3, -size * 0.48, 6, 9);
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.12, 0, Math.PI * 2);
    ctx.fillStyle = '#2b1d10';
    ctx.fill();
  }
  ctx.restore();
}

export function drawInventoryStrip(ctx, state) {
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, INVENTORY_Y, VIEW_WIDTH, INVENTORY_HEIGHT);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, INVENTORY_Y, VIEW_WIDTH, 3);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('INVENTORY', 24, INVENTORY_Y + 44);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = '#c9b48a';
  const hint = state.selectedItem
    ? 'Selected — now click the thing it belongs to.'
    : 'Click an object to pick it up, then use it somewhere.';
  ctx.fillText(hint, 24, INVENTORY_Y + 66);
  for (const slot of inventorySlots(state)) {
    const selected = slot.item && state.selectedItem === slot.item.id;
    ctx.fillStyle = selected ? '#4a3410' : '#1d130a';
    ctx.strokeStyle = selected ? PALETTE.hotspot : '#6b5232';
    ctx.lineWidth = selected ? 3 : 2;
    ctx.beginPath();
    ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 8);
    ctx.fill();
    ctx.stroke();
    if (slot.item) {
      drawInventoryItemIcon(ctx, slot.item, slot.x + slot.w / 2, slot.y + slot.h / 2 - 6, 44);
      ctx.fillStyle = PALETTE.cream;
      ctx.font = '11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(slot.item.name, slot.x + slot.w / 2, slot.y + slot.h - 10);
    } else {
      ctx.fillStyle = '#6b5232';
      ctx.font = '20px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('·', slot.x + slot.w / 2, slot.y + slot.h / 2);
    }
  }
  ctx.textAlign = 'right';
  ctx.fillStyle = '#c9b48a';
  ctx.font = '13px Georgia, serif';
  const goal = state.flags.clockWound ? 'The clock ticks again!' : 'Goal: wind the great clock.';
  ctx.fillText(goal, VIEW_WIDTH - 24, INVENTORY_Y + 44);
  ctx.fillText('Click a glowing label to walk there.', VIEW_WIDTH - 24, INVENTORY_Y + 66);
}
