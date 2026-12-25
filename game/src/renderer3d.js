// A small software 3D renderer on Canvas 2D: projected heightfield terrain,
// low-poly landmarks, the explorer and her skiff. Painter's algorithm, no
// library, no assets — every shape is drawn from code.

import { HOUSES, ISLANDS, LANDMARKS } from './worldData.js';
import { terrainColour, terrainHeight } from './terrain.js';

export function createCamera() {
  return { yaw: 0.3, pitch: 0.42, dist: 34, x: 0, y: 20, z: 0 };
}

function shade(rgb, f) {
  return `rgb(${Math.min(255, rgb[0] * f) | 0},${Math.min(255, rgb[1] * f) | 0},${Math.min(255, rgb[2] * f) | 0})`;
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.polys = [];
    this.cam = createCamera();
    this.w = 0; this.h = 0;
  }

  resize() {
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    this.w = window.innerWidth; this.h = window.innerHeight;
    this.canvas.width = this.w * dpr; this.canvas.height = this.h * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /** Place the camera behind a focus point. */
  follow(focus, groundY) {
    const c = this.cam;
    const cy = Math.cos(c.yaw), sy = Math.sin(c.yaw);
    c.x = focus.x - sy * Math.cos(c.pitch) * c.dist;
    c.z = focus.z + cy * Math.cos(c.pitch) * c.dist;
    c.y = groundY + Math.sin(c.pitch) * c.dist + 3;
    this.focus = focus;
  }

  project(x, y, z) {
    const c = this.cam;
    const dx = x - c.x, dy = y - c.y, dz = z - c.z;
    const cy = Math.cos(c.yaw), sy = Math.sin(c.yaw);
    const rx = dx * cy + dz * sy;
    const rz = dx * sy - dz * cy;
    const cp = Math.cos(c.pitch), sp = Math.sin(c.pitch);
    const ry = dy * cp + rz * sp;
    const depth = -dy * sp + rz * cp;
    if (depth < 1.2) return null;
    const f = this.h * 1.05;
    return { x: this.w / 2 + (rx / depth) * f, y: this.h * 0.52 - (ry / depth) * f, d: depth };
  }

  poly(points, colour, alpha = 1) {
    const pts = [];
    let depth = 0;
    for (const p of points) {
      const s = this.project(p[0], p[1], p[2]);
      if (!s) return;
      pts.push(s); depth += s.d;
    }
    this.polys.push({ pts, colour, alpha, depth: depth / pts.length });
  }

  box(cx, cy, cz, sx, sy, sz, rot, rgb) {
    const cos = Math.cos(rot), sin = Math.sin(rot);
    const corner = (lx, ly, lz) => [cx + lx * cos + lz * sin, cy + ly, cz - lx * sin + lz * cos];
    const x0 = -sx / 2, x1 = sx / 2, y0 = 0, y1 = sy, z0 = -sz / 2, z1 = sz / 2;
    const faces = [
      { p: [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], f: 1.12 },
      { p: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], f: 0.92 },
      { p: [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], f: 0.78 },
      { p: [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], f: 0.66 },
      { p: [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], f: 0.84 },
    ];
    for (const face of faces) this.poly(face.p.map(([a, b, cc]) => corner(a, b, cc)), shade(rgb, face.f));
  }

  prism(cx, cy, cz, r, height, sides, rgb, rot = 0) {
    const top = [], ring = [];
    for (let i = 0; i < sides; i++) {
      const a = rot + (i / sides) * Math.PI * 2;
      ring.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]);
      top.push([cx + Math.cos(a) * r, cy + height, cz + Math.sin(a) * r]);
    }
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      this.poly([[ring[i][0], cy, ring[i][1]], [ring[j][0], cy, ring[j][1]], top[j], top[i]],
        shade(rgb, 0.72 + 0.36 * Math.abs(Math.sin(i * 2.3))));
    }
    this.poly(top, shade(rgb, 1.14));
  }

  cone(cx, cy, cz, r, height, sides, rgb) {
    for (let i = 0; i < sides; i++) {
      const a1 = (i / sides) * Math.PI * 2, a2 = ((i + 1) / sides) * Math.PI * 2;
      this.poly([
        [cx + Math.cos(a1) * r, cy, cz + Math.sin(a1) * r],
        [cx + Math.cos(a2) * r, cy, cz + Math.sin(a2) * r],
        [cx, cy + height, cz],
      ], shade(rgb, 0.74 + 0.34 * Math.abs(Math.sin(i * 1.7))));
    }
  }

  drawSky(time) {
    const ctx = this.ctx;
    const g = ctx.createLinearGradient(0, 0, 0, this.h);
    g.addColorStop(0, '#5fb6d9'); g.addColorStop(0.45, '#a8ddef');
    g.addColorStop(0.62, '#f6e3b8'); g.addColorStop(1, '#f2cf9a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, this.w, this.h);
    const sun = this.project(this.focus.x + 700, 260, this.focus.z - 900);
    if (sun) {
      const rg = ctx.createRadialGradient(sun.x, sun.y, 4, sun.x, sun.y, 130);
      rg.addColorStop(0, 'rgba(255,244,196,0.95)'); rg.addColorStop(0.25, 'rgba(255,226,150,0.55)');
      rg.addColorStop(1, 'rgba(255,226,150,0)');
      ctx.fillStyle = rg; ctx.fillRect(sun.x - 140, sun.y - 140, 280, 280);
      ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(sun.x, sun.y, 26, 0, 7); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    for (let i = 0; i < 9; i++) {
      const cx = ((i * 337 + time * 4) % (this.w + 320)) - 160;
      const cyy = 46 + (i % 4) * 44;
      for (const [ox, oy, r] of [[0, 0, 34], [30, 6, 26], [-32, 8, 24], [8, -12, 24]]) {
        ctx.beginPath(); ctx.ellipse(cx + ox, cyy + oy, r * 1.7, r * 0.55, 0, 0, 7); ctx.fill();
      }
    }
  }

  drawTerrain(tide, time) {
    const step = 15, range = 430;
    const fx = this.focus.x, fz = this.focus.z;
    const x0 = Math.floor((fx - range) / step) * step, x1 = fx + range;
    const z0 = Math.floor((fz - range) / step) * step, z1 = fz + range;
    for (let x = x0; x < x1; x += step) {
      for (let z = z0; z < z1; z += step) {
        if (Math.hypot(x + step / 2 - fx, z + step / 2 - fz) > range) continue;
        const h00 = terrainHeight(x, z), h10 = terrainHeight(x + step, z);
        const h11 = terrainHeight(x + step, z + step), h01 = terrainHeight(x, z + step);
        const hm = (h00 + h10 + h11 + h01) / 4;
        if (hm < tide - 0.15) {
          const wob = Math.sin(time * 1.4 + x * 0.05 + z * 0.04) * 0.06;
          const depthF = Math.max(0.64, 1 - (tide - hm) / 11);
          this.poly([[x, tide + wob, z], [x + step, tide + wob, z], [x + step, tide + wob, z + step], [x, tide + wob, z + step]],
            shade([46, 138, 158], depthF), 0.88);
        }
        if (hm > tide - 3.4) {
          const rgb = terrainColour(hm, tide, x, z);
          const slope = Math.min(1.18, Math.max(0.72, 1 + (h00 - h11) * 0.045));
          this.poly([[x, h00, z], [x + step, h10, z], [x + step, h11, z + step], [x, h01, z + step]], shade(rgb, slope));
        }
      }
    }
  }

  drawTrees() {
    let seed = 7;
    const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (const isl of ISLANDS) {
      const count = isl.biome === 'salt' || isl.biome === 'sand' ? 8 : 46;
      for (let i = 0; i < count; i++) {
        const a = rand() * Math.PI * 2, rr = Math.sqrt(rand()) * isl.r * 0.78;
        const x = isl.x + Math.cos(a) * rr, z = isl.z + Math.sin(a) * rr;
        if (Math.hypot(x - this.focus.x, z - this.focus.z) > 430) continue;
        const h = terrainHeight(x, z);
        if (h < 1.6) continue;
        const palm = isl.biome === 'palm' || isl.biome === 'harbour' || isl.biome === 'coral';
        const s = 0.8 + rand() * 0.7;
        this.prism(x, h - 0.2, z, 0.32 * s, (palm ? 5.4 : 3.4) * s, 5, [122, 88, 58]);
        if (palm) {
          for (let f = 0; f < 6; f++) {
            const fa = (f / 6) * Math.PI * 2 + rand();
            const tipX = x + Math.cos(fa) * 3.4 * s, tipZ = z + Math.sin(fa) * 3.4 * s;
            this.poly([[x, h + 5.6 * s, z], [tipX, h + 4.4 * s, tipZ],
              [x + Math.cos(fa + 0.5) * 1.6 * s, h + 5.0 * s, z + Math.sin(fa + 0.5) * 1.6 * s]], shade([52, 148, 84], 0.85 + rand() * 0.3));
          }
        } else {
          this.cone(x, h + 2.6 * s, z, 2.5 * s, 5.2 * s, 7, isl.biome === 'mangrove' ? [46, 122, 82] : [58, 142, 78]);
        }
      }
    }
  }

  drawHouses() {
    for (const house of HOUSES) {
      if (Math.hypot(house.x - this.focus.x, house.z - this.focus.z) > 430) continue;
      const h = terrainHeight(house.x, house.z);
      const rgb = [232, 220, 192];
      this.box(house.x, h - 0.3, house.z, 8, 4.6, 7, house.rot, rgb);
      this.cone(house.x, h + 4.3, house.z, 5.4, 3.2, 4, [196, 96, 58]);
      this.box(house.x, h - 0.3, house.z, 1.8, 3.0, 7.3, house.rot, [110, 76, 48]);
    }
  }

  drawLandmark(lm, tide, time, isTarget, charted) {
    if (Math.hypot(lm.x - this.focus.x, lm.z - this.focus.z) > 460) return;
    const h = Math.max(terrainHeight(lm.x, lm.z), tide - 1);
    const stone = [176, 164, 146], wood = [128, 90, 58], coral = [226, 110, 84];
    switch (lm.kind) {
      case 'docks':
        for (let i = 0; i < 5; i++) this.prism(lm.x - 12 + i * 6, tide - 1, lm.z + 8, 0.5, 4.4, 5, wood);
        this.box(lm.x, tide + 2.6, lm.z + 8, 30, 0.7, 7, 0, wood);
        this.cone(lm.x - 8, h + 4, lm.z, 7, 4, 4, coral); this.cone(lm.x + 8, h + 4, lm.z, 7, 4, 4, [66, 150, 160]);
        break;
      case 'bell': case 'spire': {
        const tall = lm.kind === 'spire' ? 26 : 15;
        this.prism(lm.x, h - 1, lm.z, 3.4, tall, 8, stone);
        this.cone(lm.x, h + tall - 1, lm.z, 5, 6, 8, [52, 128, 140]);
        this.prism(lm.x, h + tall - 5.5, lm.z, 1.7, 3.2, 8, [240, 183, 66]);
        break;
      }
      case 'palms':
        for (const s of [-1, 1]) {
          this.prism(lm.x + s * 3, h - 0.2, lm.z, 0.45, 9, 5, wood);
          this.cone(lm.x + s * 3, h + 8.4, lm.z, 5.4, 2.6, 8, [52, 152, 88]);
        }
        break;
      case 'market':
        for (let i = -1; i <= 1; i++) {
          this.box(lm.x + i * 11, tide + 1.6, lm.z + (i % 2) * 6, 9, 3.4, 8, i * 0.4, [238, 226, 198]);
          this.cone(lm.x + i * 11, tide + 5, lm.z + (i % 2) * 6, 7.6, 3.6, 4, [214, 92, 60]);
        }
        break;
      case 'arch':
        this.prism(lm.x - 9, tide - 2, lm.z, 2.6, 15, 7, coral);
        this.prism(lm.x + 9, tide - 2, lm.z, 2.6, 15, 7, coral);
        this.box(lm.x, tide + 12.4, lm.z, 23, 3.4, 5.4, 0, coral);
        break;
      case 'tower':
        this.prism(lm.x, tide - 3, lm.z, 5, 19, 8, stone);
        this.cone(lm.x, tide + 16, lm.z, 7, 6, 8, [96, 96, 110]);
        this.prism(lm.x, tide + 11.5, lm.z, 2.2, 3.6, 8, [240, 183, 66]);
        break;
      case 'dome':
        this.prism(lm.x, h - 0.5, lm.z, 6.4, 7, 10, stone);
        this.cone(lm.x, h + 6.5, lm.z, 6.8, 5.4, 10, [66, 140, 150]);
        this.box(lm.x + 3, h + 10, lm.z, 1.2, 7, 1.2, 0.6, [240, 183, 66]);
        break;
      case 'cove':
        for (let i = 0; i < 4; i++) {
          const tx = lm.x - 12 + i * 8, tz = lm.z + 10 + (i % 2) * 6;
          this.prism(tx, Math.max(terrainHeight(tx, tz), tide) - 0.2, tz, 2.1, 1.1, 8, [84, 138, 92]);
        }
        break;
      case 'pans':
        for (let i = 0; i < 4; i++) {
          this.box(lm.x - 14 + (i % 2) * 26, h + 0.1, lm.z - 10 + Math.floor(i / 2) * 20, 22, 0.5, 16, 0.12, [246, 244, 236]);
        }
        break;
      case 'windmill': {
        this.prism(lm.x, h - 0.5, lm.z, 4.6, 17, 8, [238, 228, 204]);
        this.cone(lm.x, h + 16.5, lm.z, 6, 5, 8, [196, 96, 58]);
        const spin = time * 0.55;
        for (let b = 0; b < 4; b++) {
          const a = spin + b * Math.PI / 2;
          const tip = [lm.x + Math.cos(a) * 11, h + 15 + Math.sin(a) * 11, lm.z - 4.6];
          this.poly([[lm.x, h + 15, lm.z - 4.6], tip,
            [lm.x + Math.cos(a + 0.24) * 8.6, h + 15 + Math.sin(a + 0.24) * 8.6, lm.z - 4.6]], shade([250, 244, 226], 0.96));
        }
        break;
      }
      case 'flats':
        for (let i = 0; i < 9; i++) {
          const cx = lm.x - 18 + (i * 37) % 38, cz = lm.z - 8 + (i * 23) % 20;
          this.prism(cx, Math.max(terrainHeight(cx, cz), tide) - 0.1, cz, 0.9, 0.55, 6, [214, 84, 52]);
        }
        break;
      default: break;
    }
    if (isTarget) {
      const pulse = 0.55 + Math.sin(time * 3.2) * 0.2;
      this.poly([[lm.x - 2.2, h + 2, lm.z], [lm.x + 2.2, h + 2, lm.z], [lm.x + 0.7, h + 46, lm.z], [lm.x - 0.7, h + 46, lm.z]],
        'rgb(255,196,64)', pulse);
      this.prism(lm.x, h + 0.4, lm.z, 3.6 + Math.sin(time * 3.2) * 0.5, 0.5, 14, [255, 196, 64]);
    } else if (charted) {
      this.prism(lm.x, h + 0.4, lm.z, 4.2, 0.45, 12, [32, 160, 138]);
    }
  }

  drawExplorer(p, time) {
    const bob = p.moving ? Math.abs(Math.sin(p.walkPhase)) * 0.34 : Math.sin(time * 2) * 0.05;
    const y = p.y + bob, rot = p.heading;
    const swing = p.moving ? Math.sin(p.walkPhase) * 0.85 : 0;
    const leg = [58, 74, 92], coat = [22, 122, 138], skin = [238, 190, 150];
    const fwd = [Math.sin(rot), -Math.cos(rot)], side = [Math.cos(rot), Math.sin(rot)];
    for (const s of [-1, 1]) {
      const lx = p.x + side[0] * 0.34 * s + fwd[0] * swing * s;
      const lz = p.z + side[1] * 0.34 * s + fwd[1] * swing * s;
      this.box(lx, y, lz, 0.52, 1.55, 0.52, rot, leg);
      const ax = p.x + side[0] * 0.95 * s - fwd[0] * swing * s;
      const az = p.z + side[1] * 0.95 * s - fwd[1] * swing * s;
      this.box(ax, y + 1.7, az, 0.42, 1.5, 0.42, rot, coat);
    }
    this.box(p.x, y + 1.5, p.z, 1.35, 1.75, 0.85, rot, coat);
    this.box(p.x - fwd[0] * 0.62, y + 1.75, p.z - fwd[1] * 0.62, 1.0, 1.25, 0.5, rot, [226, 96, 64]);
    this.prism(p.x, y + 3.25, p.z, 0.52, 0.95, 8, skin);
    this.prism(p.x, y + 4.05, p.z, 1.05, 0.22, 10, [240, 196, 92]);
    this.prism(p.x, y + 4.2, p.z, 0.58, 0.55, 8, [240, 196, 92]);
    this.box(p.x + fwd[0] * 0.5, y + 2.95, p.z + fwd[1] * 0.5, 0.9, 0.34, 0.3, rot, [226, 96, 64]);
  }

  drawSkiff(boat, tide, time, sailing) {
    const bob = Math.sin(time * 1.7 + boat.x * 0.05) * 0.16;
    const y = Math.max(tide, terrainHeight(boat.x, boat.z)) + 0.25 + bob;
    const rot = boat.heading;
    const fwd = [Math.sin(rot), -Math.cos(rot)], side = [Math.cos(rot), Math.sin(rot)];
    const hull = [146, 96, 58];
    this.box(boat.x, y, boat.z, 3.4, 1.25, 9.5, rot, hull);
    this.box(boat.x + fwd[0] * 5.2, y + 0.25, boat.z + fwd[1] * 5.2, 1.7, 1.1, 2.6, rot, hull);
    this.box(boat.x, y + 1.2, boat.z, 2.9, 0.35, 8.6, rot, [196, 148, 96]);
    this.prism(boat.x, y + 1.2, boat.z, 0.22, 10.5, 6, [110, 76, 48]);
    const billow = sailing ? 1.7 : 0.55;
    const top = [boat.x, y + 11.4, boat.z];
    const foot = [boat.x - fwd[0] * 4.4, y + 2.0, boat.z - fwd[1] * 4.4];
    const clew = [boat.x - fwd[0] * 4.4 + side[0] * billow, y + 6.4, boat.z - fwd[1] * 4.4 + side[1] * billow];
    this.poly([top, foot, clew], 'rgb(252,246,230)');
    this.poly([top, [boat.x + fwd[0] * 4.6, y + 2.2, boat.z + fwd[1] * 4.6], clew], 'rgb(240,226,196)');
    this.poly([top, [boat.x + side[0] * 2.0, y + 10.7, boat.z + side[1] * 2.0],
      [boat.x, y + 10.1, boat.z]], 'rgb(226,96,64)');
  }

  drawShells(shells, tide, time) {
    for (const shell of shells) {
      if (shell.taken) continue;
      if (Math.hypot(shell.x - this.focus.x, shell.z - this.focus.z) > 300) continue;
      const y = Math.max(terrainHeight(shell.x, shell.z), tide) + 0.7 + Math.sin(time * 2.6 + shell.id) * 0.22;
      this.prism(shell.x, y, shell.z, 0.85, 0.6, 7, [250, 214, 228]);
      this.prism(shell.x, y + 0.55, shell.z, 0.42, 0.45, 7, [255, 240, 246]);
    }
  }

  drawRouteRibbon(from, to, tide, time) {
    const dist = Math.hypot(to.x - from.x, to.z - from.z);
    const steps = Math.max(4, Math.min(26, Math.floor(dist / 14)));
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const x = from.x + (to.x - from.x) * t, z = from.z + (to.z - from.z) * t;
      if (Math.hypot(x - this.focus.x, z - this.focus.z) > 430) continue;
      const y = Math.max(terrainHeight(x, z), tide) + 2.2 + Math.sin(time * 3 - i * 0.7) * 0.4;
      const s = 0.5 + Math.sin(time * 3 - i * 0.7) * 0.14;
      this.prism(x, y, z, s, 0.42, 6, [255, 196, 64]);
    }
  }

  render(state) {
    const { player, boat, tide, time, target, charted, shells, sailing } = state;
    this.drawSky(time);
    this.polys = [];
    this.drawTerrain(tide, time);
    this.drawTrees();
    this.drawHouses();
    for (const lm of LANDMARKS) this.drawLandmark(lm, tide, time, target && lm.id === target.id, charted.has(lm.id));
    this.drawShells(shells, tide, time);
    if (target) this.drawRouteRibbon(player, target, tide, time);
    this.drawSkiff(boat, tide, time, sailing);
    if (!sailing) this.drawExplorer(player, time);
    else this.drawExplorer({ ...player, y: Math.max(tide, terrainHeight(boat.x, boat.z)) + 1.55, moving: false }, time);
    this.polys.sort((a, b) => b.depth - a.depth);
    const ctx = this.ctx;
    for (const p of this.polys) {
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.colour;
      ctx.beginPath();
      ctx.moveTo(p.pts[0].x, p.pts[0].y);
      for (let i = 1; i < p.pts.length; i++) ctx.lineTo(p.pts[i].x, p.pts[i].y);
      ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}
