// Heightfield terrain and the tide that moves the coast.
// Heights are metres above mean sea level; the tide swings about +/-1.6 m,
// enough to bare or drown every sandbar causeway in worldData.

import { ISLANDS, SANDBARS } from './worldData.js';

function hashNoise(x, z) {
  const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function smoothNoise(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z);
  const xf = x - xi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
  const a = hashNoise(xi, zi), b = hashNoise(xi + 1, zi);
  const c = hashNoise(xi, zi + 1), d = hashNoise(xi + 1, zi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function distToSegment(px, pz, x1, z1, x2, z2) {
  const dx = x2 - x1, dz = z2 - z1;
  const len2 = dx * dx + dz * dz;
  let t = len2 === 0 ? 0 : ((px - x1) * dx + (pz - z1) * dz) / len2;
  t = Math.max(0, Math.min(1, t));
  const cx = x1 + dx * t, cz = z1 + dz * t;
  return Math.hypot(px - cx, pz - cz);
}

/** Terrain height (without tide) at a world position. */
export function terrainHeight(x, z) {
  let h = -7;
  for (const isl of ISLANDS) {
    const d = Math.hypot(x - isl.x, z - isl.z) / isl.r;
    if (d < 1.6) {
      const dome = Math.max(0, 1 - d * d);
      h = Math.max(h, -6 + (isl.h + 6) * dome * dome * (3 - 2 * dome));
    }
  }
  for (const bar of SANDBARS) {
    const d = distToSegment(x, z, bar.x1, bar.z1, bar.x2, bar.z2);
    if (d < bar.w * 2.2) {
      const crest = bar.h * Math.exp(-(d * d) / (bar.w * bar.w));
      h = Math.max(h, crest - 0.4);
    }
  }
  const detail = (smoothNoise(x / 46, z / 46) - 0.5) * 2.4 + (smoothNoise(x / 13, z / 13) - 0.5) * 0.7;
  if (h > 0.4) h += detail * Math.min(1, h / 6);
  else if (h > -2) h += detail * 0.18;
  return h;
}

/** One full tide cycle lasts 150 seconds of play. */
export const TIDE_PERIOD = 150;

export function tideHeight(timeSeconds) {
  return Math.sin((timeSeconds / TIDE_PERIOD) * Math.PI * 2 - Math.PI / 2) * 1.6;
}

export function tidePhase(timeSeconds) {
  const t = ((timeSeconds % TIDE_PERIOD) + TIDE_PERIOD) % TIDE_PERIOD;
  const rising = Math.cos((t / TIDE_PERIOD) * Math.PI * 2 - Math.PI / 2) > 0;
  const level = tideHeight(timeSeconds);
  if (level > 1.25) return 'HIGH TIDE';
  if (level < -1.25) return 'LOW TIDE';
  return rising ? 'RISING' : 'FALLING';
}

/** Ground the player can stand on: terrain above the current waterline. */
export function isWalkable(x, z, tide) {
  return terrainHeight(x, z) > tide - 0.55;
}

/** Water deep enough for the skiff's keel. */
export function isSailable(x, z, tide) {
  return terrainHeight(x, z) < tide - 0.9;
}

/** Surface colour by height and slope, as an [r,g,b] triple. */
export function terrainColour(h, tide, x, z) {
  const jitter = 0.94 + hashNoise(Math.floor(x / 9), Math.floor(z / 9)) * 0.12;
  let rgb;
  if (h < tide - 2.6) rgb = [38, 105, 122];
  else if (h < tide - 0.4) rgb = [64, 150, 158];
  else if (h < tide + 0.55) rgb = [238, 220, 168];
  else if (h < 3.2) rgb = [226, 205, 150];
  else if (h < 9) rgb = [112, 176, 96];
  else if (h < 16) rgb = [82, 154, 86];
  else if (h < 21) rgb = [128, 138, 104];
  else rgb = [168, 160, 146];
  return [rgb[0] * jitter, rgb[1] * jitter, rgb[2] * jitter];
}
