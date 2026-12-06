// Screenshot presets: the ?shot= states the game can jump straight into,
// so a headless browser can capture a title, a mid-game and a win frame
// without playing through. Each one sets a complete, painted state.
import { addItem, setDialogue } from './state.js';

export function applyShotPreset(state, shot) {
  if (shot === 'start') {
    state.screen = 'title';
    state.maraX = 640;
    state.maraTargetX = 640;
    setDialogue(state, 'Mara', 'Grandfather’s attic. Everything smells of dust and old brass.');
    return;
  }
  if (shot === 'play') {
    state.screen = 'play';
    state.maraX = 430;
    state.maraTargetX = 430;
    state.flags.metRaven = true;
    state.flags.ravenTalks = 1;
    state.flags.foundKey = true;
    state.flags.foundWatch = true;
    addItem(state, 'brassKey');
    addItem(state, 'pocketWatch');
    state.selectedItem = 'brassKey';
    setDialogue(state, 'Corvin the Raven', 'A brass key! The locked drawer by the window has been hungry for it for thirty years. Try it — if you dare.');
    return;
  }
  if (shot === 'end') {
    state.screen = 'won';
    state.maraX = 280;
    state.maraTargetX = 280;
    state.flags.metRaven = true;
    state.flags.foundKey = true;
    state.flags.foundWatch = true;
    state.flags.drawerUnlocked = true;
    state.flags.foundCog = true;
    state.flags.clockWound = true;
    state.flags.won = true;
    addItem(state, 'pocketWatch');
    setDialogue(state, 'Corvin the Raven', 'Tick… tock… tick… tock… He lives! He lives!');
  }
}
