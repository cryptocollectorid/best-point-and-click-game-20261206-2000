// Shared constants for The Clockmaker's Attic: canvas size, palette and
// the geometry of the attic scene. Every other module reads from here so
// the painted room, the hotspots and the walk line always agree.
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 800;
export const SCENE_HEIGHT = 600;
export const DIALOGUE_Y = 604;
export const DIALOGUE_HEIGHT = 92;
export const INVENTORY_Y = 704;
export const INVENTORY_HEIGHT = 88;
export const FLOOR_Y = 560;
export const WALK_SPEED = 300;

export const PALETTE = {
  wallTop: '#5a3d28',
  wallBottom: '#3c2718',
  floor: '#6b4423',
  floorDark: '#54341a',
  beam: '#2e1c0e',
  gold: '#e8b64c',
  goldDark: '#b98a2e',
  cream: '#f7ead0',
  ink: '#241608',
  panel: '#2b1d10',
  panelEdge: '#e8b64c',
  dialogueBg: '#f3e6c8',
  dialogueInk: '#2b1d10',
  hotspot: '#ffd76a',
  raven: '#23232e',
  maraDress: '#7a4a6e',
  maraApron: '#f3e6c8',
  maraHair: '#3a2412',
  clockWood: '#4a2c14',
  clockFace: '#f7ead0',
  drawerWood: '#7c4a21',
  shelfWood: '#5d3a1c',
};

export const ITEM_DEFS = {
  brassKey: { id: 'brassKey', name: 'Brass Key', blurb: 'Warm, old, and cut for one lock in this room.' },
  pocketWatch: { id: 'pocketWatch', name: 'Pocket Watch', blurb: "Grandfather's watch. It stopped at midnight, years ago." },
  cogwheel: { id: 'cogwheel', name: 'Cogwheel', blurb: 'A bright brass cogwheel, exactly clock-sized.' },
};
