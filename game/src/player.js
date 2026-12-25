// Explorer and skiff movement: walking, wading, sailing, hopping.
// The tide gates both: deep water stops the walker, dry sand stops the skiff.

import { SPAWN, SKIFF_START, WORLD } from './worldData.js';
import { isSailable, isWalkable, terrainHeight } from './terrain.js';

export function createPlayer() {
  return {
    x: SPAWN.x, z: SPAWN.z, y: 0, heading: SPAWN.heading,
    vy: 0, airborne: false, moving: false, walkPhase: 0, speed: 0,
  };
}

export function createBoat() {
  return { x: SKIFF_START.x, z: SKIFF_START.z, heading: SKIFF_START.heading, speed: 0 };
}

function clampWorld(p) {
  p.x = Math.max(-WORLD.half + 8, Math.min(WORLD.half - 8, p.x));
  p.z = Math.max(-WORLD.half + 8, Math.min(WORLD.half - 8, p.z));
}

/** Move the explorer with WASD relative to the camera yaw. */
export function stepExplorer(player, input, camYaw, tide, dt) {
  const fwd = (input.w ? 1 : 0) - (input.s ? 1 : 0);
  const strafe = (input.d ? 1 : 0) - (input.a ? 1 : 0);
  player.moving = fwd !== 0 || strafe !== 0;
  if (player.moving) {
    const moveYaw = camYaw + Math.atan2(strafe, fwd);
    const wading = terrainHeight(player.x, player.z) < tide + 0.25;
    const speed = (input.shift ? 17 : 10.5) * (wading ? 0.55 : 1);
    player.speed = speed;
    const nx = player.x + Math.sin(moveYaw) * speed * dt;
    const nz = player.z - Math.cos(moveYaw) * speed * dt;
    if (isWalkable(nx, player.z, tide)) player.x = nx;
    if (isWalkable(player.x, nz, tide)) player.z = nz;
    let turn = moveYaw - player.heading;
    while (turn > Math.PI) turn -= Math.PI * 2;
    while (turn < -Math.PI) turn += Math.PI * 2;
    player.heading += turn * Math.min(1, dt * 10);
    player.walkPhase += dt * (input.shift ? 13 : 9.5);
  } else {
    player.speed = 0;
  }
  const ground = Math.max(terrainHeight(player.x, player.z), tide - 0.4);
  if (input.space && !player.airborne) { player.vy = 8.5; player.airborne = true; }
  if (player.airborne) {
    player.y += player.vy * dt;
    player.vy -= 24 * dt;
    if (player.y <= ground) { player.y = ground; player.airborne = false; player.vy = 0; }
  } else {
    player.y += (ground - player.y) * Math.min(1, dt * 14);
  }
  clampWorld(player);
}

/** Sail the skiff: W raises sail, A/D steer, S spills wind. */
export function stepSkiff(boat, player, input, tide, dt) {
  const target = input.w ? (input.shift ? 30 : 19) : input.s ? -6 : 0;
  boat.speed += (target - boat.speed) * Math.min(1, dt * 0.55);
  if (input.a) boat.heading -= dt * 0.85 * Math.min(1, Math.abs(boat.speed) / 8 + 0.25);
  if (input.d) boat.heading += dt * 0.85 * Math.min(1, Math.abs(boat.speed) / 8 + 0.25);
  const nx = boat.x + Math.sin(boat.heading) * boat.speed * dt;
  const nz = boat.z - Math.cos(boat.heading) * boat.speed * dt;
  if (isSailable(nx, nz, tide)) { boat.x = nx; boat.z = nz; }
  else boat.speed *= 0.4;
  clampWorld(boat);
  player.x = boat.x; player.z = boat.z; player.heading = boat.heading;
  player.moving = Math.abs(boat.speed) > 2;
  player.speed = Math.abs(boat.speed);
}

export function distance(a, b) {
  return Math.hypot(a.x - b.x, a.z - b.z);
}
