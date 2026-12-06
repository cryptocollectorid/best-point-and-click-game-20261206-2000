// Puzzle logic: the chain that wins the game. A brass key hidden on the
// bookshelf opens the locked drawer, the drawer hides a cogwheel, and the
// cogwheel belongs in the grandfather clock. Using the wrong thing, or
// the right thing in the wrong place, always answers with a story line
// instead of silence.
import { addItem, hasItem, removeItem, setDialogue, queueDialogue } from './state.js';
import { sayMara, sayCorvin, ravenGreeting } from './dialogue.js';
import { playPickupSound, playUnlockSound, playDeniedSound, playWinSound, playTickSound } from './audio.js';

export function useItemOnHotspot(state, itemId, hotspotId) {
  const f = state.flags;
  if (hotspotId === 'drawer' && itemId === 'brassKey') {
    if (f.drawerUnlocked) {
      sayMara(state, 'The drawer is already open. The cogwheel is mine now.');
      return;
    }
    f.drawerUnlocked = true;
    removeItem(state, 'brassKey');
    addItem(state, 'cogwheel');
    playUnlockSound();
    playPickupSound();
    sayMara(state, 'The key turns! Inside the drawer — a bright brass cogwheel, just the size the old clock is missing.');
    queueDialogue(state, [
      { speaker: 'Corvin the Raven', text: 'Caw! Thirty years that drawer kept its secret, and you opened it in one evening.' },
    ]);
    return;
  }
  if (hotspotId === 'clock' && itemId === 'cogwheel') {
    if (f.clockWound) {
      sayMara(state, 'He is already ticking. Listen to him go.');
      return;
    }
    f.clockWound = true;
    f.won = true;
    state.screen = 'won';
    removeItem(state, 'cogwheel');
    playWinSound();
    setDialogue(state, 'Corvin the Raven', 'Tick… tock… tick… tock… He lives! He lives!');
    return;
  }
  if (hotspotId === 'clock' && itemId === 'pocketWatch') {
    sayMara(state, 'The watch and the clock stopped at the same midnight. The watch cannot fix the clock — it needs its cogwheel back.');
    playDeniedSound();
    return;
  }
  if (hotspotId === 'drawer' && itemId === 'cogwheel') {
    sayMara(state, 'The cogwheel does not belong in the drawer. It belongs in the clock.');
    playDeniedSound();
    return;
  }
  if (hotspotId === 'drawer' && itemId === 'pocketWatch') {
    sayMara(state, 'The watch will not pick a lock. I need the right key.');
    playDeniedSound();
    return;
  }
  sayMara(state, 'That does not fit there. Something in this room opens something else — I should look again.');
  playDeniedSound();
}

export function activateHotspot(state, hotspotId) {
  const f = state.flags;
  switch (hotspotId) {
    case 'raven':
      ravenGreeting(state);
      break;
    case 'bookshelf':
      if (!f.foundKey) {
        f.foundKey = true;
        addItem(state, 'brassKey');
        playPickupSound();
        sayMara(state, 'Between the clock manuals — a brass key! It is warm, as if it has been waiting to be held.');
        queueDialogue(state, [
          { speaker: 'Corvin the Raven', text: 'Caw! You found it! Now — what in this attic has a lock and no key?' },
        ]);
      } else {
        sayMara(state, 'Old manuals, star charts, and Grandfather’s notes. The key was the only treasure here.');
      }
      break;
    case 'workbench':
      if (!f.foundWatch) {
        f.foundWatch = true;
        addItem(state, 'pocketWatch');
        playPickupSound();
        sayMara(state, 'On the workbench, under a cloth — Grandfather’s pocket watch. It stopped at midnight, the night the clock stopped too.');
      } else if (!f.drawerUnlocked) {
        sayMara(state, 'Screwdrivers, oil, and tiny gears. Everything here is for fixing clocks — if only I had the drawer open.');
      } else {
        sayMara(state, 'The workbench is tidy now. The clock is the last thing left to fix.');
      }
      break;
    case 'drawer':
      if (!f.drawerUnlocked) {
        playDeniedSound();
        sayMara(state, 'Locked tight. The keyhole is brass, old, and shaped like a tiny gear. I need its key.');
        if (!f.foundKey) {
          queueDialogue(state, [
            { speaker: 'Corvin the Raven', text: 'The drawer keeps secrets. The bookshelf keeps keys. Attics, you see.' },
          ]);
        }
      } else if (!f.foundCog) {
        f.foundCog = true;
        sayMara(state, 'The drawer stands open, empty now. Its cogwheel is safe in my pocket.');
      } else {
        sayMara(state, 'An empty drawer, and a clock waiting for its cogwheel.');
      }
      break;
    case 'clock':
      if (f.clockWound) {
        playTickSound();
        sayCorvin(state, 'Tick. Tock. The sweetest music in the world, little clockmaker.');
      } else if (hasItem(state, 'cogwheel')) {
        sayMara(state, 'The clock’s heart is empty — a cogwheel-shaped hole. I have the cogwheel. I should use it on the clock.');
      } else {
        f.hintedClock = true;
        playTickSound();
        sayMara(state, 'The great clock is silent. Its pendulum hangs still, and inside, a cogwheel is missing. Something in this room must hold it.');
        if (!f.metRaven) {
          queueDialogue(state, [
            { speaker: 'Corvin the Raven', text: 'Caw! Touch him gently. He stopped the night your grandfather left, and he has waited ever since.' },
          ]);
          f.metRaven = true;
        }
      }
      break;
    default:
      sayMara(state, 'Nothing here but dust and moonlight.');
      break;
  }
}
