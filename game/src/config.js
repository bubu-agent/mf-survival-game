// EMBERWILD — every tuning number the game runs on, in one place.
// Distances are canvas pixels, times are seconds. The canvas is a fixed
// 1280x800 stage; the page scales it to the window.

export const VIEW = { width: 1280, height: 800 };

/** The valley is one long side-view strip; the camera follows the wanderer. */
export const WORLD = {
  width: 5200,
  horizonY: 300, // where sky meets the far hills on screen
  groundBase: 612, // average height of the walking line
};

export const TIME = {
  dayLength: 300, // one full day+night cycle, seconds
  startHour: 8.2, // the game opens on a bright morning
  dawnHour: 6,
  dayHour: 8,
  duskHour: 17.5,
  nightHour: 19.5,
};

/** What a new wanderer starts with. */
export const PLAYER = {
  width: 34,
  height: 74,
  speed: 235,
  reach: 96, // how far the hands and hatchet reach
  maxHealth: 100,
  maxHunger: 100,
  hungerPerSecond: 100 / 240, // an empty belly in about four minutes
  starvePerSecond: 3.2, // health lost while hunger is empty
  fireHealPerSecond: 2.4, // health regained resting fed by a fire
  berryFood: 26, // hunger one emberberry restores
  gatherSeconds: 0.85, // one chop / chip / pick
  swingSeconds: 0.34,
  swingDamage: 34,
  swingArc: 110, // hatchet arc reach
};

export const COSTS = {
  campfire: { wood: 5, stone: 3 },
  leanTo: { wood: 6 },
};

export const FIRE = {
  lightRadius: 215, // hounds will not cross this ring around a lit fire
  warmRadius: 150,
};

export const HOUND = {
  width: 74,
  height: 44,
  speed: 118,
  lungeSpeed: 265,
  health: 68,
  biteDamage: 9,
  biteSeconds: 1.05,
  keepDistance: 26,
};

/** Sky palettes the day is blended through, keyed by hour. */
export const SKY_STOPS = [
  { hour: 0.0, top: '#0b1026', mid: '#16204a', low: '#2a2a4e', ground: '#232c26', dark: 0.82 },
  { hour: 5.0, top: '#0b1026', mid: '#1a2450', low: '#33305a', ground: '#232c26', dark: 0.8 },
  { hour: 6.5, top: '#3a4a7d', mid: '#b06a8c', low: '#f2a56b', ground: '#3d4a35', dark: 0.42 },
  { hour: 8.0, top: '#3f7fce', mid: '#79aede', low: '#cfe8f5', ground: '#4c6b3c', dark: 0.0 },
  { hour: 12.0, top: '#2f74c9', mid: '#6fb1e8', low: '#d8f0fb', ground: '#527a40', dark: 0.0 },
  { hour: 16.5, top: '#3570bd', mid: '#7ba7d9', low: '#e8ecd9', ground: '#4c6b3c', dark: 0.02 },
  { hour: 18.0, top: '#3d4f8f', mid: '#c96f5e', low: '#ffb347', ground: '#42512f', dark: 0.3 },
  { hour: 19.5, top: '#131a3d', mid: '#27335f', low: '#4a3a5e', ground: '#28331f', dark: 0.66 },
  { hour: 21.0, top: '#0b1026', mid: '#16204a', low: '#2a2a4e', ground: '#232c26', dark: 0.82 },
  { hour: 24.0, top: '#0b1026', mid: '#16204a', low: '#2a2a4e', ground: '#232c26', dark: 0.82 },
];

export const KIND = {
  tree: 'tree',
  rock: 'rock',
  bush: 'bush',
};

/** What each kind of wild thing gives and how many hits it takes. */
export const NODE_YIELD = {
  tree: { item: 'wood', perHit: 1, hits: 4, label: 'Pine tree' },
  rock: { item: 'stone', perHit: 1, hits: 3, label: 'Boulder' },
  bush: { item: 'berry', perHit: 1, hits: 3, label: 'Emberberry bush' },
};
