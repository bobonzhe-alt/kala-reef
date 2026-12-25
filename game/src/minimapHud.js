// The chart itself: circular minimap, full-screen map, route ribbon and HUD.
// The map is drawn from the same heightfield the player walks, so the chart
// always matches the world — including which causeways the tide has bared.

import { ISLANDS, LANDMARKS, SANDBARS, WORLD } from './worldData.js';
import { terrainHeight } from './terrain.js';

function mapColour(h, tide) {
  if (h < tide - 2.6) return '#2e7f96';
  if (h < tide - 0.3) return '#57a8b5';
  if (h < tide + 0.6) return '#eeddab';
  if (h < 4) return '#dcc98f';
  if (h < 10) return '#7cb56a';
  if (h < 17) return '#5b9e62';
  return '#a39a86';
}

function paintLand(ctx, toMap, tide, step) {
  for (let x = -WORLD.half; x < WORLD.half; x += step) {
    for (let z = -WORLD.half; z < WORLD.half; z += step) {
      const h = terrainHeight(x + step / 2, z + step / 2);
      ctx.fillStyle = mapColour(h, tide);
      const [mx, my] = toMap(x, z);
      const [mx2, my2] = toMap(x + step, z + step);
      ctx.fillRect(mx, my, mx2 - mx + 1, my2 - my + 1);
    }
  }
}

function paintRoute(ctx, toMap, from, target, time) {
  if (!target) return;
  const [x1, y1] = toMap(from.x, from.z);
  const [x2, y2] = toMap(target.x, target.z);
  ctx.save();
  ctx.strokeStyle = '#f2b33d'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.setLineDash([2, 11]); ctx.lineDashOffset = -time * 26;
  ctx.beginPath(); ctx.moveTo(x1, y1);
  const mx = (x1 + x2) / 2 + (y2 - y1) * 0.14, my = (y1 + y2) / 2 - (x2 - x1) * 0.14;
  ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#f2b33d';
  ctx.beginPath(); ctx.arc(x2, y2, 8 + Math.sin(time * 4) * 2, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.beginPath(); ctx.arc(x2, y2, 3.4, 0, 7); ctx.fill();
}

function paintMarkers(ctx, toMap, charted, labels) {
  for (const lm of LANDMARKS) {
    const [mx, my] = toMap(lm.x, lm.z);
    ctx.fillStyle = charted.has(lm.id) ? '#15917b' : '#e2603f';
    ctx.strokeStyle = '#fff8e7'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(mx, my, labels ? 6 : 4.6, 0, 7); ctx.fill(); ctx.stroke();
    if (labels) {
      ctx.font = '700 13px Georgia, serif';
      ctx.fillStyle = 'rgba(247,236,210,0.88)';
      const w = ctx.measureText(lm.name).width;
      ctx.fillRect(mx + 9, my - 10, w + 8, 19);
      ctx.fillStyle = '#17333a';
      ctx.fillText(lm.name, mx + 13, my + 4);
    }
  }
}

export function drawMinimap(canvas, state) {
  const ctx = canvas.getContext('2d');
  const size = canvas.width, mid = size / 2, scale = size / (WORLD.size * 0.92);
  const toMap = (x, z) => [mid + x * scale, mid + z * scale];
  ctx.clearRect(0, 0, size, size);
  ctx.save();
  ctx.beginPath(); ctx.arc(mid, mid, mid - 2, 0, 7); ctx.clip();
  ctx.fillStyle = '#2e7f96'; ctx.fillRect(0, 0, size, size);
  paintLand(ctx, toMap, state.tide, 26);
  paintRoute(ctx, toMap, state.player, state.target, state.time);
  paintMarkers(ctx, toMap, state.charted, false);
  const [bx, by] = toMap(state.boat.x, state.boat.z);
  ctx.fillStyle = '#2b6cb0'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(bx, by, 5, 0, 7); ctx.fill(); ctx.stroke();
  const [px, py] = toMap(state.player.x, state.player.z);
  ctx.save();
  ctx.translate(px, py); ctx.rotate(Math.atan2(Math.sin(state.player.heading), Math.cos(state.player.heading)));
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#17333a'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(6.5, 7); ctx.lineTo(0, 3.4); ctx.lineTo(-6.5, 7); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.restore();
  ctx.fillStyle = '#fff8e7'; ctx.font = '700 15px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('N', mid, 20);
  ctx.textAlign = 'left';
}

export function drawFullMap(canvas, state) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  const scale = Math.min(w, h) / (WORLD.size * 1.02);
  const toMap = (x, z) => [w / 2 + x * scale, h / 2 + z * scale];
  ctx.fillStyle = '#2e7f96'; ctx.fillRect(0, 0, w, h);
  paintLand(ctx, toMap, state.tide, 16);
  ctx.save();
  ctx.strokeStyle = 'rgba(255,248,231,0.75)'; ctx.lineWidth = 2.4; ctx.setLineDash([7, 7]);
  for (const bar of SANDBARS) {
    const [x1, y1] = toMap(bar.x1, bar.z1), [x2, y2] = toMap(bar.x2, bar.z2);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }
  ctx.restore();
  ctx.font = 'italic 15px Georgia, serif'; ctx.fillStyle = 'rgba(23,51,58,0.78)';
  for (const isl of ISLANDS) {
    const [mx, my] = toMap(isl.x, isl.z);
    ctx.textAlign = 'center';
    ctx.fillText(isl.name, mx, my - isl.r * scale * 0.52);
  }
  ctx.textAlign = 'left';
  paintRoute(ctx, toMap, state.player, state.target, state.time);
  paintMarkers(ctx, toMap, state.charted, true);
  const [bx, by] = toMap(state.boat.x, state.boat.z);
  ctx.fillStyle = '#2b6cb0'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(bx, by, 6.5, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#17333a'; ctx.font = '700 12px Verdana, sans-serif';
  ctx.fillText('skiff', bx + 10, by + 4);
  const [px, py] = toMap(state.player.x, state.player.z);
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#17333a'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(px, py, 8, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#17333a'; ctx.font = '700 13px Verdana, sans-serif';
  ctx.fillText('YOU', px + 12, py + 4);
  ctx.font = '700 20px Georgia, serif'; ctx.fillStyle = '#fff8e7';
  ctx.fillText('N ↑', w - 58, 34);
}

const $ = (id) => document.getElementById(id);

export function updateHud(state) {
  const { quest, target, player, tideLabel, tide, sailing } = state;
  const task = quest.task;
  const prog = quest.taskProgress();
  $('questStep').textContent = quest.finished ? 'CHART COMPLETE' : `TASK ${quest.taskIndex + 1} OF 5`;
  $('questTitle').textContent = quest.finished ? 'The coast is charted' : task.title;
  $('questText').textContent = quest.finished
    ? 'Free sailing: shells, causeways and the whole reef are yours.'
    : task.text;
  $('questBar').style.width = `${(prog.done / prog.total) * 100}%`;
  const dist = target ? Math.round(Math.hypot(player.x - target.x, player.z - target.z)) : 0;
  $('questMeta').textContent = quest.finished
    ? `${quest.charted.size} / 12 landmarks charted`
    : `${prog.done} / ${prog.total} charted · next: ${target.name} · ${dist} m`;
  $('modeStat').textContent = sailing ? 'Sailing the skiff' : 'On foot';
  $('shellStat').textContent = `${quest.shells} / 24`;
  $('chartStat').textContent = `${quest.charted.size} / 12`;
  $('scoreStat').textContent = String(quest.score);
  $('tideLabel').textContent = `TIDE · ${tideLabel}`;
  const pct = ((tide + 1.6) / 3.2) * 100;
  $('tideFill').style.width = `${pct}%`;
  $('tideMark').style.left = `calc(${pct}% - 2px)`;
  $('tideHint').textContent = tide < -0.7
    ? 'Causeways are bare — walk the bars'
    : tide > 0.7 ? 'Channels are deep — sail anywhere' : 'The coast is changing…';
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const idx = ((Math.round(player.heading / (Math.PI / 4)) % 8) + 8) % 8;
  $('compassNeedle').textContent = dirs[idx];
  $('compassText').textContent = target ? `${dirs[idx]} · ${target.name} ${dist} m` : `${dirs[idx]} · free sailing`;
}
