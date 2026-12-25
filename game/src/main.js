// Kala Reef entry point: input, game loop, interaction and screenshot scenes.
// Open world loop: survey landmarks along the gold route, ride the tide,
// sail the skiff between isles, and finish the chart at the Meridian Spire.

import { LANDMARKS, SHELLS, landmarkById } from './worldData.js';
import { isWalkable, terrainHeight, tideHeight, tidePhase } from './terrain.js';
import { Renderer } from './renderer3d.js';
import { createBoat, createPlayer, distance, stepExplorer, stepSkiff } from './player.js';
import { QuestSystem } from './questSystem.js';
import { drawFullMap, drawMinimap, updateHud } from './minimapHud.js';
import { ReefAudio } from './audioSynth.js';

const canvas = document.getElementById('scene');
const minimap = document.getElementById('minimap');
const fullMap = document.getElementById('fullMap');
const renderer = new Renderer(canvas);
const player = createPlayer();
const boat = createBoat();
const quest = new QuestSystem();
const audio = new ReefAudio();
const input = { w: false, a: false, s: false, d: false, shift: false, space: false };

let sailing = false;
let started = false;
let mapOpen = false;
let time = 18; // start mid-morning of the tide cycle, water falling
let toastUntil = 0;

const shot = new URLSearchParams(location.search).get('shot');

function toast(text, seconds = 4.2) {
  const el = document.getElementById('toast');
  el.textContent = text;
  el.hidden = false;
  toastUntil = time + seconds;
}

function nearestSurveyable() {
  let best = null, bestDist = 30;
  for (const lm of LANDMARKS) {
    if (quest.charted.has(lm.id)) continue;
    const d = distance(player, lm);
    if (d < bestDist) { best = lm; bestDist = d; }
  }
  return best;
}

function surveyNearest() {
  const lm = nearestSurveyable();
  if (!lm) return;
  const event = quest.survey(lm);
  if (!event) return;
  if (event.type === 'campaignComplete') {
    audio.bell();
    document.getElementById('winText').textContent =
      `All 12 landmarks charted · ${quest.shells} pearl shells · score ${quest.score}. The moving coast is on the chart at last.`;
    document.getElementById('winCard').hidden = false;
  } else if (event.type === 'taskComplete') {
    audio.taskDone();
    toast(`Task complete: ${event.taskTitle} (+${event.reward}). Next: ${quest.task.title}.`, 5.5);
  } else {
    audio.survey();
    toast(`Charted ${lm.name}. ${lm.note} (+60)`);
  }
}

function toggleBoat(tide) {
  if (!sailing) {
    if (distance(player, boat) < 34) {
      sailing = true;
      toast('Aboard the skiff. W to sail, A/D to steer, Shift for full sail, F to step ashore.');
    } else {
      toast(`The skiff is ${Math.round(distance(player, boat))} m away — follow the blue dot on the chart.`);
    }
  } else {
    for (let r = 6; r < 30; r += 4) {
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 8) {
        const x = boat.x + Math.cos(a) * r, z = boat.z + Math.sin(a) * r;
        if (isWalkable(x, z, tide) && terrainHeight(x, z) > tide + 0.2) {
          player.x = x; player.z = z; sailing = false; boat.speed = 0;
          toast('Ashore. The skiff waits where you left her.');
          return;
        }
      }
    }
    toast('No dry landing here — sail closer to a beach.');
  }
}

function setMap(open) {
  mapOpen = open;
  document.getElementById('mapOverlay').hidden = !open;
}

const KEYMAP = {
  KeyW: 'w', ArrowUp: 'w', KeyA: 'a', ArrowLeft: 'a',
  KeyS: 's', ArrowDown: 's', KeyD: 'd', ArrowRight: 'd',
  ShiftLeft: 'shift', ShiftRight: 'shift', Space: 'space',
};

window.addEventListener('keydown', (e) => {
  if (KEYMAP[e.code]) { input[KEYMAP[e.code]] = true; e.preventDefault(); }
  if (e.code === 'KeyE' && started && !mapOpen) surveyNearest();
  if (e.code === 'KeyF' && started && !mapOpen) toggleBoat(tideHeight(time));
  if (e.code === 'KeyM' && started) setMap(!mapOpen);
  if (e.code === 'Escape') setMap(false);
});
window.addEventListener('keyup', (e) => {
  if (KEYMAP[e.code]) input[KEYMAP[e.code]] = false;
});

let dragging = false, lastX = 0, lastY = 0;
canvas.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; lastY = e.clientY; });
window.addEventListener('pointerup', () => { dragging = false; });
window.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  renderer.cam.yaw -= (e.clientX - lastX) * 0.0052;
  renderer.cam.pitch = Math.max(0.08, Math.min(1.15, renderer.cam.pitch + (e.clientY - lastY) * 0.004));
  lastX = e.clientX; lastY = e.clientY;
});
canvas.addEventListener('wheel', (e) => {
  renderer.cam.dist = Math.max(16, Math.min(64, renderer.cam.dist + e.deltaY * 0.03));
}, { passive: true });

document.getElementById('startButton').addEventListener('click', () => {
  started = true;
  audio.start();
  document.getElementById('startCard').hidden = true;
  toast('Survey the gold beacons. The Pearl Docks are first — press E beside a landmark.');
});
document.getElementById('againButton').addEventListener('click', () => {
  document.getElementById('winCard').hidden = true;
});
document.getElementById('closeMap').addEventListener('click', () => setMap(false));
window.addEventListener('resize', () => renderer.resize());
renderer.resize();

/** Deterministic scenes for the entry screenshots (?shot=cover|map|sail|quest). */
function applyShotScene(name) {
  started = true;
  document.getElementById('startCard').hidden = true;
  if (name === 'cover') {
    player.x = -276; player.z = 342; player.heading = -1.95;
    boat.x = -330; boat.z = 378; boat.heading = -0.6;
    renderer.cam.yaw = -1.95; renderer.cam.pitch = 0.36; renderer.cam.dist = 33;
    time = 118;
  } else if (name === 'sail') {
    for (const id of ['pearl-docks', 'harbour-bell', 'twin-palms', 'crab-flats']) quest.survey(landmarkById(id));
    sailing = true;
    boat.x = -168; boat.z = 196; boat.heading = 0.88; boat.speed = 19;
    player.x = boat.x; player.z = boat.z; player.heading = boat.heading;
    renderer.cam.yaw = 0.88; renderer.cam.pitch = 0.3; renderer.cam.dist = 46;
    quest.shells = 5; quest.score += 75;
    time = 96;
  } else if (name === 'quest') {
    for (const id of ['pearl-docks', 'harbour-bell', 'twin-palms', 'crab-flats', 'coral-gate']) quest.survey(landmarkById(id));
    player.x = -309; player.z = -22; player.heading = -0.57;
    boat.x = -292; boat.z = -2; boat.heading = 1.2;
    renderer.cam.yaw = -0.57; renderer.cam.pitch = 0.34; renderer.cam.dist = 34;
    quest.shells = 9; quest.score += 135;
    time = 128;
    toast('Charted Coral Gate. A coral arch the skiffs thread at high water. (+60)', 999);
  } else if (name === 'map') {
    for (const id of ['pearl-docks', 'harbour-bell', 'twin-palms', 'crab-flats', 'coral-gate']) quest.survey(landmarkById(id));
    sailing = true;
    boat.x = -210; boat.z = 40; boat.heading = 0.6;
    player.x = boat.x; player.z = boat.z; player.heading = boat.heading;
    renderer.cam.yaw = 0.6; renderer.cam.pitch = 0.36; renderer.cam.dist = 42;
    quest.shells = 7; quest.score += 105;
    time = 132;
    setMap(true);
  }
}
if (shot) applyShotScene(shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  time += dt;
  const tide = tideHeight(time);
  if (started && !mapOpen) {
    if (sailing) stepSkiff(boat, player, input, tide, dt);
    else stepExplorer(player, input, renderer.cam.yaw, tide, dt);
    for (const shell of SHELLS) {
      if (!shell.taken && distance(player, shell) < 4.6) {
        shell.taken = true;
        audio.shell();
        toast(`Pearl shell ${quest.collectShell()} of 24 (+15)`, 2.4);
      }
    }
  }
  const target = quest.currentTarget();
  const focusY = sailing ? tide + 2 : player.y;
  renderer.follow(player, focusY);
  renderer.render({
    player, boat, tide, time, target,
    charted: quest.charted, shells: SHELLS, sailing,
  });
  const state = {
    player, boat, tide, time, target,
    charted: quest.charted, quest, sailing, tideLabel: tidePhase(time),
  };
  drawMinimap(minimap, state);
  if (mapOpen) drawFullMap(fullMap, state);
  updateHud(state);
  const near = started && !mapOpen ? nearestSurveyable() : null;
  const prompt = document.getElementById('prompt');
  if (near) {
    prompt.innerHTML = `Press <b>E</b> to survey ${near.name}`;
    prompt.hidden = false;
  } else if (!sailing && started && distance(player, boat) < 34) {
    prompt.innerHTML = 'Press <b>F</b> to board the skiff';
    prompt.hidden = false;
  } else {
    prompt.hidden = true;
  }
  if (time > toastUntil) document.getElementById('toast').hidden = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
