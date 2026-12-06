// Dialogue for The Clockmaker's Attic. Corvin the clockwork raven is the
// NPC who remembers: his lines change with the story flags, so talking to
// him before and after each discovery gives a different answer.
import { setDialogue, queueDialogue } from './state.js';
import { playTalkSound } from './audio.js';

export function sayMara(state, text) {
  setDialogue(state, 'Mara', text);
  playTalkSound();
}

export function sayCorvin(state, text) {
  setDialogue(state, 'Corvin the Raven', text);
  playTalkSound();
}

export function ravenGreeting(state) {
  const f = state.flags;
  f.metRaven = true;
  f.ravenTalks += 1;
  if (f.clockWound) {
    sayCorvin(state, 'Tick. Tock. Music again, little clockmaker. You did what your grandfather could not finish.');
    return;
  }
  if (f.foundCog) {
    sayCorvin(state, 'That cogwheel belongs in the old clock’s heart. Fit it in, and wind him gently — he has waited so long.');
    return;
  }
  if (f.drawerUnlocked) {
    sayCorvin(state, 'The drawer gave up its cogwheel? Clever girl. The clock is still missing its heart, you know.');
    return;
  }
  if (f.foundKey) {
    sayCorvin(state, 'A brass key! The locked drawer by the window has been hungry for it for thirty years. Try it — if you dare.');
    return;
  }
  if (f.ravenTalks > 1) {
    sayCorvin(state, 'Still here? The bookshelf hides things, the drawer keeps things, and the clock… the clock is waiting.');
    return;
  }
  sayCorvin(state, 'Caw! A visitor! I am Corvin, keeper of this attic. The great clock stopped the night your grandfather left. Fix it, and I shall sing.');
  queueDialogue(state, [
    { speaker: 'Mara', text: 'A talking raven? Grandfather really did build wonders up here.' },
    { speaker: 'Corvin the Raven', text: 'Search the room. Something here opens something else. That is how attics work.' },
  ]);
}

export function advanceDialogue(state) {
  const next = state.dialogueQueue.shift();
  if (!next) return false;
  setDialogue(state, next.speaker, next.text);
  playTalkSound();
  return true;
}

export function introLines(state) {
  setDialogue(state, 'Mara', 'The attic at last. Grandfather’s clock has been silent for thirty years — tonight I will make it tick again.');
  queueDialogue(state, [
    { speaker: 'Corvin the Raven', text: 'Caw! Who creeps into my attic after dark?' },
    { speaker: 'Mara', text: 'Only me, Corvin. I grew up, you know. I came to finish Grandfather’s clock.' },
  ]);
}
