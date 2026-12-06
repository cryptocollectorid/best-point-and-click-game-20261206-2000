// Main loop and input for The Clockmaker's Attic: wires the canvas to the
// scene painter, the hotspots, the inventory and the puzzle, and paints
// the dialogue bar, title screen and win screen on top of the room.
import { VIEW_WIDTH, VIEW_HEIGHT, SCENE_HEIGHT, DIALOGUE_Y, DIALOGUE_HEIGHT, PALETTE, WALK_SPEED, FLOOR_Y } from './config.js';
import { createFreshState, hasItem } from './state.js';
import { drawScene } from './scene.js';
import { drawInventoryStrip, inventorySlotAt, selectInventorySlot } from './inventory.js';
import { HOTSPOTS, hotspotAt, drawHotspotHints } from './hotspots.js';
import { activateHotspot, useItemOnHotspot } from './puzzle.js';
import { advanceDialogue, introLines } from './dialogue.js';
import { applyShotPreset } from './shots.js';
import { unlockAudio, playClickSound, setMuted, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const state = createFreshState();
let hoveredHotspot = null;
let hoveredSlot = null;
let hoveredButton = null;
let lastTime = 0;
let framesPainted = 0;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) applyShotPreset(state, shot);

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_WIDTH, window.innerHeight / VIEW_HEIGHT);
  canvas.style.width = `${Math.floor(VIEW_WIDTH * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_HEIGHT * scale)}px`;
}

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_HEIGHT,
  };
}

function buttonRects() {
  if (state.screen === 'title') {
    return [{ id: 'begin', x: 490, y: 520, w: 300, h: 64, label: 'Begin the Story' }];
  }
  if (state.screen === 'won') {
    return [{ id: 'again', x: 490, y: 520, w: 300, h: 64, label: 'Play Again' }];
  }
  return [];
}

function soundButtonRect() {
  return { id: 'sound', x: VIEW_WIDTH - 150, y: 8, w: 140, h: 30 };
}

function pointInRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function updateCursor(x, y) {
  if (state.screen !== 'play') {
    canvas.style.cursor = pointInRect(x, y, soundButtonRect()) || buttonRects().some((b) => pointInRect(x, y, b)) ? 'pointer' : 'default';
    return;
  }
  const slot = inventorySlotAt(state, x, y);
  if (slot && slot.item) {
    canvas.style.cursor = 'pointer';
    return;
  }
  const hot = hotspotAt(x, y);
  canvas.style.cursor = hot ? 'pointer' : 'default';
}

function walkToAndAct(hotspot) {
  state.maraTargetX = hotspot.walkX;
  state.maraFacing = hotspot.walkX >= state.maraX ? 1 : -1;
  state.pendingAction = hotspot.id;
}

function handleCanvasClick(event) {
  unlockAudio();
  const { x, y } = toGameCoords(event);
  const sound = soundButtonRect();
  if (pointInRect(x, y, sound)) {
    setMuted(!isMuted());
    playClickSound();
    return;
  }
  for (const b of buttonRects()) {
    if (pointInRect(x, y, b)) {
      playClickSound();
      if (b.id === 'begin') {
        state.screen = 'play';
        introLines(state);
      } else if (b.id === 'again') {
        const fresh = createFreshState();
        Object.assign(state, fresh);
        state.screen = 'play';
        introLines(state);
      }
      return;
    }
  }
  if (state.screen !== 'play') return;
  if (y >= DIALOGUE_Y && y < DIALOGUE_Y + DIALOGUE_HEIGHT) {
    if (!advanceDialogue(state)) playClickSound();
    return;
  }
  const slot = inventorySlotAt(state, x, y);
  if (slot) {
    selectInventorySlot(state, slot);
    return;
  }
  const hot = hotspotAt(x, y);
  if (hot) {
    playClickSound();
    walkToAndAct(hot);
    return;
  }
  state.maraTargetX = Math.max(60, Math.min(VIEW_WIDTH - 60, x));
  state.maraFacing = state.maraTargetX >= state.maraX ? 1 : -1;
  state.pendingAction = null;
  playClickSound();
}

function update(dt) {
  state.elapsed += dt;
  if (state.maraX !== state.maraTargetX) {
    const step = WALK_SPEED * dt;
    const before = state.maraX;
    state.maraX += Math.sign(state.maraTargetX - state.maraX) * Math.min(step, Math.abs(state.maraTargetX - state.maraX));
    state.maraWalking = true;
    state.walkStep += dt;
    state.maraFacing = state.maraX >= before ? state.maraFacing : -state.maraFacing;
    if (Math.abs(state.maraTargetX - state.maraX) < 1) state.maraX = state.maraTargetX;
  } else {
    state.maraWalking = false;
  }
  if (state.pendingAction && !state.maraWalking && state.maraX === state.maraTargetX) {
    const action = state.pendingAction;
    state.pendingAction = null;
    if (state.selectedItem) {
      const item = state.selectedItem;
      state.selectedItem = null;
      useItemOnHotspot(state, item, action);
    } else {
      activateHotspot(state, action);
    }
  }
  if (state.screen === 'won') state.winTimer += dt;
}

function drawDialogueBar() {
  ctx.fillStyle = PALETTE.dialogueBg;
  ctx.fillRect(0, DIALOGUE_Y, VIEW_WIDTH, DIALOGUE_HEIGHT);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, DIALOGUE_Y, VIEW_WIDTH, 3);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(state.dialogue.speaker, 28, DIALOGUE_Y + 12);
  ctx.font = '17px Georgia, serif';
  wrapText(state.dialogue.text, 28, DIALOGUE_Y + 38, VIEW_WIDTH - 180, 22);
  if (state.dialogueQueue.length > 0) {
    ctx.fillStyle = '#7a4a1e';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('click to continue ▸', VIEW_WIDTH - 24, DIALOGUE_Y + DIALOGUE_HEIGHT - 24);
  }
}

function wrapText(text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, cy);
}

function drawSoundButton() {
  const r = soundButtonRect();
  ctx.fillStyle = 'rgba(43,29,16,0.85)';
  ctx.beginPath();
  ctx.roundRect(r.x, r.y, r.w, r.h, 14);
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(isMuted() ? '♪ Sound: off' : '♪ Sound: on', r.x + r.w / 2, r.y + r.h / 2 + 1);
}

function drawTitleScreen() {
  ctx.fillStyle = 'rgba(20,12,6,0.62)';
  ctx.fillRect(0, 0, VIEW_WIDTH, SCENE_HEIGHT);
  ctx.fillStyle = PALETTE.cream;
  ctx.textAlign = 'center';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('The Clockmaker’s Attic', VIEW_WIDTH / 2, 190);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('A point-and-click tale of a girl, a raven, and a silent clock', VIEW_WIDTH / 2, 240);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '17px Georgia, serif';
  ctx.fillText('Mara has come home to wind her grandfather’s great clock.', VIEW_WIDTH / 2, 300);
  ctx.fillText('Click the glowing labels to walk and explore. Talk to Corvin,', VIEW_WIDTH / 2, 328);
  ctx.fillText('find the brass key, open the locked drawer, and wake the clock.', VIEW_WIDTH / 2, 356);
  const b = buttonRects()[0];
  const hover = hoveredButton === 'begin';
  ctx.fillStyle = hover ? '#ffd76a' : PALETTE.gold;
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 14);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(b.label, VIEW_WIDTH / 2, b.y + b.h / 2 + 1);
  ctx.fillStyle = '#c9b48a';
  ctx.font = '14px Georgia, serif';
  ctx.fillText('An original story · painted in code · sounds made with WebAudio', VIEW_WIDTH / 2, 492);
}

function drawWinScreen() {
  ctx.fillStyle = 'rgba(20,12,6,0.55)';
  ctx.fillRect(0, 0, VIEW_WIDTH, SCENE_HEIGHT);
  for (let i = 0; i < 14; i += 1) {
    const a = state.winTimer * 0.7 + (i / 14) * Math.PI * 2;
    const r = 120 + ((state.winTimer * 40 + i * 53) % 260);
    const gx = VIEW_WIDTH / 2 + Math.cos(a) * r * 1.4;
    const gy = 260 + Math.sin(a) * r * 0.55;
    ctx.save();
    ctx.translate(gx, gy);
    ctx.rotate(a);
    ctx.fillStyle = '#e8b64c';
    ctx.fillRect(-8, -8, 16, 16);
    ctx.restore();
  }
  ctx.fillStyle = '#fff3c4';
  ctx.textAlign = 'center';
  ctx.font = 'bold 58px Georgia, serif';
  ctx.fillText('The clock lives again!', VIEW_WIDTH / 2, 200);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('Tick… tock… The attic sings, and Corvin sings with it.', VIEW_WIDTH / 2, 252);
  ctx.font = '17px Georgia, serif';
  ctx.fillText('Mara found the brass key, opened the locked drawer,', VIEW_WIDTH / 2, 310);
  ctx.fillText('and gave the great clock back its missing cogwheel.', VIEW_WIDTH / 2, 338);
  const b = buttonRects()[0];
  const hover = hoveredButton === 'again';
  ctx.fillStyle = hover ? '#ffd76a' : PALETTE.gold;
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 14);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(b.label, VIEW_WIDTH / 2, b.y + b.h / 2 + 1);
}

function render() {
  ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  drawScene(ctx, state);
  if (state.screen === 'play') drawHotspotHints(ctx, state, hoveredHotspot);
  drawDialogueBar();
  drawInventoryStrip(ctx, state);
  drawSoundButton();
  if (state.screen === 'title') drawTitleScreen();
  if (state.screen === 'won') drawWinScreen();
  const label = state.screen === 'title'
    ? 'The Clockmaker’s Attic — title screen. Press Begin to play.'
    : state.screen === 'won'
      ? `You won. ${state.dialogue.speaker}: ${state.dialogue.text}`
      : `${state.dialogue.speaker}: ${state.dialogue.text}`;
  statusEl.textContent = label;
}

function frame(time) {
  const dt = Math.min(0.05, lastTime ? (time - lastTime) / 1000 : 0.016);
  lastTime = time;
  update(dt);
  render();
  framesPainted += 1;
  if (framesPainted === 3) window.__shotReady = true;
  requestAnimationFrame(frame);
}

canvas.addEventListener('click', handleCanvasClick);
canvas.addEventListener('mousemove', (event) => {
  const { x, y } = toGameCoords(event);
  hoveredHotspot = state.screen === 'play' ? hotspotAt(x, y) : null;
  hoveredSlot = inventorySlotAt(state, x, y);
  hoveredButton = null;
  for (const b of buttonRects()) {
    if (pointInRect(x, y, b)) hoveredButton = b.id;
  }
  updateCursor(x, y);
});
window.addEventListener('keydown', (event) => {
  if (event.key === ' ') {
    event.preventDefault();
    advanceDialogue(state);
  } else if (event.key >= '1' && event.key <= '3') {
    const slot = { item: state.inventory[Number(event.key) - 1] || null, index: Number(event.key) - 1 };
    selectInventorySlot(state, slot);
  } else if (event.key === 'r' || event.key === 'R') {
    const fresh = createFreshState();
    Object.assign(state, fresh);
    state.screen = 'play';
    introLines(state);
  } else if (event.key === 'm' || event.key === 'M') {
    setMuted(!isMuted());
  }
});
window.addEventListener('resize', fitCanvas);
fitCanvas();
requestAnimationFrame(frame);
