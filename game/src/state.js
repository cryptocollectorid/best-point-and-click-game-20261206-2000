// Game state for The Clockmaker's Attic: one plain object holding the
// story flags, Mara's position, the inventory and the current dialogue.
// Shot presets and the puzzle module both mutate this same object, so a
// screenshot state and a played state can never drift apart.
import { ITEM_DEFS } from './config.js';

export function createFreshState() {
  return {
    screen: 'title',
    maraX: 640,
    maraTargetX: 640,
    maraFacing: 1,
    maraWalking: false,
    walkStep: 0,
    inventory: [],
    selectedItem: null,
    dialogue: {
      speaker: 'Mara',
      text: 'Grandfather’s attic. Everything smells of dust and old brass.',
    },
    dialogueQueue: [],
    flags: {
      metRaven: false,
      ravenTalks: 0,
      foundKey: false,
      foundWatch: false,
      drawerUnlocked: false,
      foundCog: false,
      clockWound: false,
      won: false,
      hintedClock: false,
    },
    pendingAction: null,
    winTimer: 0,
    elapsed: 0,
    muted: false,
  };
}

export function hasItem(state, id) {
  return state.inventory.some((item) => item.id === id);
}

export function addItem(state, id) {
  if (hasItem(state, id)) return false;
  state.inventory.push({ ...ITEM_DEFS[id] });
  return true;
}

export function removeItem(state, id) {
  const before = state.inventory.length;
  state.inventory = state.inventory.filter((item) => item.id !== id);
  if (state.selectedItem === id) state.selectedItem = null;
  return state.inventory.length < before;
}

export function setDialogue(state, speaker, text) {
  state.dialogue = { speaker, text };
}

export function queueDialogue(state, lines) {
  state.dialogueQueue.push(...lines);
}
