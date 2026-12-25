// The Kala Reef archipelago: islands, landmarks, harbours and the charting route.
// Coordinates are metres in a 960 x 960 world; north is -Z.

export const WORLD = { size: 960, half: 480 };

export const ISLANDS = [
  { name: 'Pearl Harbour Isle', x: -300, z: 300, r: 150, h: 15, biome: 'harbour' },
  { name: 'Mangrove Isle', x: -330, z: -60, r: 135, h: 12, biome: 'mangrove' },
  { name: 'Bellrock', x: -90, z: -300, r: 125, h: 24, biome: 'rock' },
  { name: 'Turtle Cove Isle', x: 190, z: -300, r: 140, h: 13, biome: 'palm' },
  { name: 'Salt Pan Isle', x: 340, z: -40, r: 130, h: 10, biome: 'salt' },
  { name: 'Windmill Hill', x: 300, z: 260, r: 145, h: 20, biome: 'grass' },
  { name: 'Coral Gate Isle', x: 20, z: 60, r: 105, h: 11, biome: 'coral' },
  { name: 'Crab Flats', x: -60, z: 330, r: 95, h: 7, biome: 'sand' },
  { name: 'Meridian Isle', x: 60, z: -80, r: 80, h: 17, biome: 'spire' },
];

// Sandbars whose crests sit near sea level: the tide decides whether they are
// walkable causeways or drowned reefs. This is the moving coast.
export const SANDBARS = [
  { name: 'Sandspit Causeway', x1: -190, z1: 320, x2: -110, z2: 335, w: 26, h: 1.15 },
  { name: 'Gate Causeway', x1: -180, z1: 190, x2: -55, z2: 110, w: 24, h: 1.05 },
  { name: 'Bellrock Bar', x1: -215, z1: -150, x2: -130, z2: -245, w: 24, h: 1.2 },
  { name: 'Meridian Bar', x1: 95, z1: -15, x2: 70, z2: -55, w: 22, h: 1.0 },
  { name: 'Salt Causeway', x1: 150, z1: 15, x2: 245, z2: -15, w: 24, h: 1.1 },
];

export const LANDMARKS = [
  { id: 'pearl-docks', name: 'Pearl Docks', x: -318, z: 356, kind: 'docks', note: 'Oyster boats unload under striped awnings.' },
  { id: 'harbour-bell', name: 'Harbour Bell', x: -272, z: 268, kind: 'bell', note: 'Its rope is polished by a hundred wet hands.' },
  { id: 'twin-palms', name: 'Twin Palms', x: -238, z: 318, kind: 'palms', note: 'Two palms lean together like old ferrymen.' },
  { id: 'mangrove-market', name: 'Mangrove Market', x: -332, z: -52, kind: 'market', note: 'Stalls on stilts; the floor is the tide itself.' },
  { id: 'coral-gate', name: 'Coral Gate', x: 18, z: 42, kind: 'arch', note: 'A coral arch the skiffs thread at high water.' },
  { id: 'sunken-bell', name: 'Sunken Bell Tower', x: -92, z: -306, kind: 'tower', note: 'Only the belfry clears the reef at low tide.' },
  { id: 'observatory', name: 'Old Observatory', x: -48, z: -262, kind: 'dome', note: 'Brass rings still track a patient star.' },
  { id: 'turtle-cove', name: 'Turtle Cove', x: 196, z: -318, kind: 'cove', note: 'Turtles haul out where the sand stays warm.' },
  { id: 'salt-pans', name: 'Salt Pans', x: 346, z: -58, kind: 'pans', note: 'White mirrors that flash at noon.' },
  { id: 'windmill', name: 'Windmill Hill', x: 306, z: 238, kind: 'windmill', note: 'It grinds grain and gossip in equal measure.' },
  { id: 'crab-flats', name: 'Crab Flats', x: -62, z: 336, kind: 'flats', note: 'A thousand red crabs march at dusk.' },
  { id: 'meridian-spire', name: 'Meridian Spire', x: 62, z: -86, kind: 'spire', note: 'The bell that only high water lets you reach.' },
];

// The five charting tasks. Each names its targets in route order; the gold
// route on the map always leads to the next unfinished target.
export const TASKS = [
  {
    title: 'Chart the harbour landmarks',
    text: 'Walk the home isle and survey each gold beacon with E.',
    targets: ['pearl-docks', 'harbour-bell', 'twin-palms', 'crab-flats'],
    reward: 120,
  },
  {
    title: 'Carry the tide chart to Mangrove Market',
    text: 'Board the skiff (F), sail north-west, and survey the market and Coral Gate on the way.',
    targets: ['coral-gate', 'mangrove-market'],
    reward: 180,
  },
  {
    title: 'Survey the northern rocks',
    text: 'Bellrock and Turtle Cove: mind the bar, it drowns as the tide rises.',
    targets: ['sunken-bell', 'observatory', 'turtle-cove'],
    reward: 240,
  },
  {
    title: 'Chart the eastern shore',
    text: 'Salt Pans and Windmill Hill, then gather any pearl shells you pass.',
    targets: ['salt-pans', 'windmill'],
    reward: 220,
  },
  {
    title: 'Ring the Meridian bell at high tide',
    text: 'The last landmark. Reach the Meridian Spire and survey it to finish the chart.',
    targets: ['meridian-spire'],
    reward: 400,
  },
];

export const SPAWN = { x: -292, z: 330, heading: 0.3 };
export const SKIFF_START = { x: -352, z: 384, heading: -0.6 };

// Pearl shells scattered on beaches and bars: 24 small reasons to detour.
export const SHELLS = [
  [-350, 300], [-262, 356], [-300, 238], [-205, 300], [-120, 348], [-40, 300],
  [-360, -20], [-300, -110], [-255, 130], [-90, 120], [30, 130], [95, 30],
  [-150, -230], [-60, -340], [120, -260], [250, -340], [300, -120], [390, 10],
  [250, 180], [360, 320], [180, 330], [60, 250], [-180, 60], [140, -90],
].map(([x, z], i) => ({ id: i, x, z, taken: false }));

export const HOUSES = [
  { x: -330, z: 318, rot: 0.4, c: '#e8dcc0' }, { x: -306, z: 300, rot: -0.3, c: '#f2e3c2' },
  { x: -282, z: 326, rot: 0.9, c: '#e6d2ae' }, { x: -258, z: 292, rot: 0.2, c: '#efe0bd' },
  { x: -352, z: -78, rot: 0.6, c: '#e8dcc0' }, { x: -318, z: -30, rot: -0.5, c: '#f2e3c2' },
  { x: -300, z: -84, rot: 1.1, c: '#e6d2ae' }, { x: 322, z: -22, rot: 0.3, c: '#f4ead2' },
  { x: 366, z: -78, rot: -0.7, c: '#eee2c4' }, { x: 282, z: 282, rot: 0.5, c: '#e8dcc0' },
  { x: 330, z: 300, rot: -0.2, c: '#f2e3c2' }, { x: 172, z: -282, rot: 0.8, c: '#efe0bd' },
  { x: -70, z: -282, rot: -0.4, c: '#e6d2ae' }, { x: 36, z: 84, rot: 0.1, c: '#f2e3c2' },
];

export function landmarkById(id) {
  return LANDMARKS.find((l) => l.id === id);
}
