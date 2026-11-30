import { MultiplayerManager } from './multiplayer.js?v=35';

const SETTINGS_KEY = 'voxel-survival-settings-v7';
import {
  CHUNK_SIZE, MAX_Y, SEA_LEVEL,
  BLOCK_DEFS, BLOCK_KEYS, BLOCK_ID, ID_TO_BLOCK, ID_TO_TILES, WATER_ID,
  ITEM_DEFS, RECIPES, SMELT_RECIPES, BIOME_LABELS,
  parseSeedInput, hash2, isCaveAt, getColumnInfo, findSafeSpawn,
  buildChunkGeometryArrays,
  ensureAudio, playSfx, toggleSoundEnabled,
} from './world-defs.js?v=35';
import { createTextureAtlas, createBlockTexture, createItemIcon, createHudIcons, createMobMesh } from './visuals.js?v=35';
import { createSkySystem, createDropSystem, createMinimap, WorldStore } from './world-extras.js?v=35';

// --- Automatic Mobile Detection & Settings ---
let isMobile = Boolean(
  (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
  /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
  ('ontouchstart' in window && navigator.maxTouchPoints > 0)
);

let renderRadius = isMobile ? 3 : 5;
let touchSensitivity = 1.0;
let mouseSensitivity = 1.0;
let baseFov = 72;
let graphicsQuality = isMobile ? 'low' : 'medium';
let showFps = false;
let autoJumpEnabled = isMobile;
try {
  const savedSettings = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
  if (Number.isInteger(savedSettings.renderRadius) && savedSettings.renderRadius >= 2 && savedSettings.renderRadius <= 32) {
    renderRadius = savedSettings.renderRadius;
  }
  if (typeof savedSettings.touchSensitivity === 'number' && savedSettings.touchSensitivity >= 0.5 && savedSettings.touchSensitivity <= 2.2) {
    touchSensitivity = savedSettings.touchSensitivity;
  }
  if (typeof savedSettings.mouseSensitivity === 'number' && savedSettings.mouseSensitivity >= 0.4 && savedSettings.mouseSensitivity <= 2.5) {
    mouseSensitivity = savedSettings.mouseSensitivity;
  }
  if (typeof savedSettings.baseFov === 'number' && savedSettings.baseFov >= 60 && savedSettings.baseFov <= 100) {
    baseFov = savedSettings.baseFov;
  }
  if (['low', 'medium', 'high'].includes(savedSettings.graphicsQuality)) {
    graphicsQuality = savedSettings.graphicsQuality;
  }
  if (typeof savedSettings.showFps === 'boolean') {
    showFps = savedSettings.showFps;
  }
  if (typeof savedSettings.autoJumpEnabled === 'boolean') {
    autoJumpEnabled = savedSettings.autoJumpEnabled;
  }
} catch {}
document.body.classList.toggle('is-mobile', isMobile);

function saveSettings() {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({
      renderRadius, touchSensitivity, mouseSensitivity, baseFov, graphicsQuality, showFps, autoJumpEnabled,
    }));
  } catch {}
}

// --- Three.js Scene ---
const canvas = document.getElementById('viewport');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = false;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#87ceeb');
scene.fog = new THREE.Fog('#87ceeb', 34, 96);

const camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.08, 720);
camera.rotation.order = 'YXZ';
scene.add(camera);

const hemiLight = new THREE.HemisphereLight('#dbeafe', '#475569', 0.58);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight('#fffbeb', 0.72);
sunLight.position.set(28, 64, 24);
sunLight.shadow.mapSize.set(1024, 1024);
sunLight.shadow.camera.near = 10;
sunLight.shadow.camera.far = 140;
const shRange = 34;
sunLight.shadow.camera.left = -shRange;
sunLight.shadow.camera.right = shRange;
sunLight.shadow.camera.top = shRange;
sunLight.shadow.camera.bottom = -shRange;
sunLight.shadow.bias = -0.0006;
sunLight.shadow.normalBias = 0.14;
scene.add(sunLight);
scene.add(sunLight.target);

// Voxel Sky (Sun, Moon, Stars, Drifting Clouds) & 3D Drop System
const skySystem = createSkySystem(scene);
const dropSystem = createDropSystem(scene);

function applyRenderDistance(newRadius) {
  renderRadius = Math.max(2, Math.min(32, Math.round(newRadius)));
  const viewDist = (renderRadius + 0.6) * CHUNK_SIZE;
  scene.fog.near = Math.max(24, viewDist * 0.68);
  scene.fog.far = viewDist * 1.06;
  camera.far = Math.max(720, viewDist + 160);
  camera.updateProjectionMatrix();
  lastCenterChunkKey = '';
  saveSettings();

  const label = `${renderRadius} 청크 (${(renderRadius * 2 + 1) * CHUNK_SIZE}m)`;
  if (menuRenderRange) menuRenderRange.value = String(renderRadius);
  if (menuRenderVal) menuRenderVal.textContent = label;
  if (pauseRenderRange) pauseRenderRange.value = String(renderRadius);
  if (pauseRenderVal) pauseRenderVal.textContent = label;
}

// --- App State ---
let inMainMenu = true;
let isLocked = false;
let touchPlaying = false;
let yaw = 0;
let pitch = -0.12;
let menuOrbitAngle = 0;
let currentWorldId = null;
let currentWorldName = '';

const isActivePlay = () => !inMainMenu && (isLocked || (isMobile && touchPlaying));

function enableMobileAuto() {
  if (isMobile) return;
  isMobile = true;
  document.body.classList.add('is-mobile');
  updateDeviceHint();
  if (!inMainMenu && !player.dead && !chatOpen && !isAnyModalOpen()) {
    touchPlaying = true;
    pauseOverlay.classList.add('hidden');
    crosshairWrap.classList.remove('hidden');
    touchControlsEl.classList.remove('hidden');
  }
}
window.addEventListener('touchstart', enableMobileAuto, { passive: true, once: true });

function lockPointer() {
  if (inMainMenu) return;
  if (isMobile) {
    touchPlaying = true;
    pauseOverlay.classList.add('hidden');
    crosshairWrap.classList.remove('hidden');
    touchControlsEl.classList.remove('hidden');
    return;
  }
  if (canvas.requestPointerLock) {
    try {
      const p = canvas.requestPointerLock({ unadjustedMovement: true });
      if (p && typeof p.catch === 'function') {
        p.catch(() => { try { canvas.requestPointerLock(); } catch {} });
      }
    } catch {
      try { canvas.requestPointerLock(); } catch {}
    }
  }
}

function unlockPointer() {
  touchPlaying = false;
  isMining = false;
  touchSneak = false;
  clearTimeout(holdMineTimer);
  if (btnTouchSneak) btnTouchSneak.classList.remove('active-toggle');
  if (document.pointerLockElement && document.exitPointerLock) {
    try { document.exitPointerLock(); } catch {}
  }
  crosshairWrap.classList.add('hidden');
  touchControlsEl.classList.add('hidden');
}

let pointerLockedAt = 0;
document.addEventListener('pointerlockchange', () => {
  isLocked = document.pointerLockElement === canvas;
  if (isLocked) pointerLockedAt = performance.now();
  if (inMainMenu) return;
  if (isLocked) {
    pauseOverlay.classList.add('hidden');
    crosshairWrap.classList.remove('hidden');
  } else if (!isMobile) {
    isMining = false;
    crosshairWrap.classList.add('hidden');
    if (!player.dead && !chatOpen && !isAnyModalOpen()) {
      pauseOverlay.classList.remove('hidden');
    }
  }
});

document.addEventListener('mousemove', (e) => {
  if (!isLocked || inMainMenu) return;
  if (performance.now() - pointerLockedAt < 70) return;
  const dx = e.movementX || 0;
  const dy = e.movementY || 0;
  // Filter Chromium Pointer Lock cursor-warp spike events
  if (Math.abs(dx) > 220 || Math.abs(dy) > 220) return;
  const cdx = Math.max(-140, Math.min(140, dx));
  const cdy = Math.max(-140, Math.min(140, dy));
  const ms = 0.0022 * mouseSensitivity;
  yaw -= cdx * ms;
  pitch = Math.max(-1.48, Math.min(1.48, pitch - cdy * ms));
});

// Shared Atlas Materials with Greedy-Meshed Tiled UV Shader Hook (v13)
const atlasTexture = createTextureAtlas();
const chunkOpaqueMat = new THREE.MeshLambertMaterial({
  map: atlasTexture,
  vertexColors: true,
});
chunkOpaqueMat.onBeforeCompile = (shader) => {
  shader.vertexShader = 'attribute vec4 aTile;\nvarying vec4 vTile;\n' + shader.vertexShader.replace(
    '#include <uv_vertex>',
    '#include <uv_vertex>\nvTile = aTile;'
  );
  shader.fragmentShader = 'varying vec4 vTile;\n' + shader.fragmentShader.replace(
    '#include <map_fragment>',
    `#ifdef USE_MAP
      vec2 tiledUv = vTile.xy + clamp(fract(vUv), 0.002, 0.998) * vTile.zw;
      vec4 texelColor = texture2D( map, tiledUv );
      texelColor = mapTexelToLinear( texelColor );
      diffuseColor *= texelColor;
    #endif`
  );
};

const chunkTransMat = new THREE.MeshLambertMaterial({
  map: atlasTexture,
  vertexColors: true,
  transparent: true,
  opacity: 0.78,
  side: THREE.DoubleSide,
  depthWrite: false,
});

const chunkCrossMat = new THREE.MeshLambertMaterial({
  map: atlasTexture,
  vertexColors: true,
  alphaTest: 0.45,
  side: THREE.FrontSide,
});

const blockMaterials = new Map();
const blockSwatches = new Map();
for (const id of BLOCK_KEYS) {
  const def = BLOCK_DEFS[id];
  const { texture, dataUrl } = createBlockTexture(id, def);
  blockSwatches.set(id, dataUrl);
  blockMaterials.set(
    id,
    new THREE.MeshLambertMaterial({
      map: texture,
      transparent: Boolean(def.transparent || def.cross),
      alphaTest: def.cross ? 0.45 : 0,
      opacity: def.opacity ?? 1,
      emissive: def.emissive ? new THREE.Color(def.emissive) : new THREE.Color('#000000'),
      emissiveIntensity: def.emissive ? 0.65 : 0,
    })
  );
}

// 16x16 Pixel-Art Item Icons & Textures (Zero Emojis for Items in v14)
const itemIcons = new Map();
const itemTextures = new Map();
for (const [id, def] of Object.entries(ITEM_DEFS)) {
  if (def.kind === 'block') {
    itemIcons.set(id, blockSwatches.get(def.block));
  } else {
    const { texture, dataUrl } = createItemIcon(id, def);
    itemIcons.set(id, dataUrl);
    itemTextures.set(id, texture);
  }
}

const hudIcons = createHudIcons();

function itemIconImg(id, cls = 'slot-swatch') {
  const def = ITEM_DEFS[id];
  const src = itemIcons.get(id);
  if (src) return `<img class="${cls} pixel-icon" src="${src}" alt="${def?.name || id}" />`;
  return `<span class="slot-emoji">${def?.emoji || '?'}</span>`;
}

// 6-stage Mining Crack Overlay Textures
const crackTextures = [];
for (let stage = 0; stage < 6; stage++) {
  const c = document.createElement('canvas');
  c.width = 16; c.height = 16;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 16, 16);
  ctx.fillStyle = 'rgba(10, 14, 23, 0.85)';
  const lines = stage + 2;
  for (let i = 0; i < lines; i++) {
    let px = 8, py = 8;
    const ang = (i * 2.15 + stage * 0.4);
    for (let step = 0; step < stage + 3; step++) {
      px = Math.max(0, Math.min(15, Math.round(px + Math.cos(ang + step * 0.35) * 1.4)));
      py = Math.max(0, Math.min(15, Math.round(py + Math.sin(ang - step * 0.35) * 1.4)));
      ctx.fillRect(px, py, 1, 1);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  crackTextures.push(t);
}
const crackMat = new THREE.MeshBasicMaterial({
  map: crackTextures[0],
  transparent: true,
  depthTest: true,
  polygonOffset: true,
  polygonOffsetFactor: -1,
});
const crackMesh = new THREE.Mesh(new THREE.BoxGeometry(1.018, 1.018, 1.018), crackMat);
crackMesh.visible = false;
scene.add(crackMesh);

// Break & Hit Particle Pool
const particles = [];
const particleGeo = new THREE.BoxGeometry(0.13, 0.13, 0.13);
const particleMatCache = new Map();
function spawnParticles(x, y, z, colorHex, count = 9) {
  if (graphicsQuality === 'low') count = Math.max(2, Math.floor(count * 0.45));
  let mat = particleMatCache.get(colorHex);
  if (!mat) {
    mat = new THREE.MeshLambertMaterial({ color: colorHex });
    particleMatCache.set(colorHex, mat);
  }
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(particleGeo, mat);
    m.position.set(
      x + (Math.random() - 0.5) * 0.7,
      y + (Math.random() - 0.5) * 0.7,
      z + (Math.random() - 0.5) * 0.7
    );
    scene.add(m);
    particles.push({
      mesh: m,
      vx: (Math.random() - 0.5) * 4.2,
      vy: 2.2 + Math.random() * 3.4,
      vz: (Math.random() - 0.5) * 4.2,
      life: 0.35 + Math.random() * 0.25,
      maxLife: 0.55,
    });
  }
}

function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      scene.remove(p.mesh);
      particles.splice(i, 1);
      continue;
    }
    p.vy -= 14 * dt;
    p.mesh.position.x += p.vx * dt;
    p.mesh.position.y += p.vy * dt;
    p.mesh.position.z += p.vz * dt;
    p.mesh.rotation.x += 6 * dt;
    p.mesh.rotation.y += 5 * dt;
    const s = Math.max(0.1, p.life / p.maxLife);
    p.mesh.scale.setScalar(s);
  }
}

// 1st-Person Hand & 3D Tool Group
const handMat = new THREE.MeshLambertMaterial({ color: '#e5b887' });
const handleMat = new THREE.MeshLambertMaterial({ color: '#6b4423' });
const heldMesh = new THREE.Group();
heldMesh.position.set(0.44, -0.36, -0.64);
heldMesh.rotation.set(0.25, 0.55, 0.08);
heldMesh.visible = false;

const heldCube = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), handMat);
heldMesh.add(heldCube);

const toolGroup = new THREE.Group();
const toolHandle = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.42, 0.055), handleMat);
toolGroup.add(toolHandle);
const toolHeadMat = new THREE.MeshLambertMaterial({ color: '#94a3b8' });
const pickHead = new THREE.Group();
const pickBar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.075, 0.075), toolHeadMat);
pickBar.position.set(0, 0.19, 0);
const pickTipL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.08, 0.07), toolHeadMat);
pickTipL.position.set(-0.15, 0.14, 0);
const pickTipR = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.08, 0.07), toolHeadMat);
pickTipR.position.set(0.15, 0.14, 0);
pickHead.add(pickBar, pickTipL, pickTipR);

const swordHead = new THREE.Group();
const swordGuard = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 0.07), handleMat);
swordGuard.position.set(0, 0.04, 0);
const swordBlade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.36, 0.04), toolHeadMat);
swordBlade.position.set(0, 0.23, 0);
swordHead.add(swordGuard, swordBlade);

toolGroup.add(pickHead, swordHead);
toolGroup.visible = false;
heldMesh.add(toolGroup);

const heldSpriteMat = new THREE.MeshLambertMaterial({
  transparent: true,
  alphaTest: 0.5,
  side: THREE.FrontSide,
  emissive: new THREE.Color('#334155'),
  emissiveIntensity: 0.35,
});
const heldItemGeo = new THREE.PlaneGeometry(0.36, 0.36);
const heldToolGeo = new THREE.PlaneGeometry(0.46, 0.46);
{
  const uv = heldToolGeo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
  uv.needsUpdate = true;
}
const heldSpriteMesh = new THREE.Mesh(heldItemGeo, heldSpriteMat);
heldSpriteMesh.visible = false;
heldMesh.add(heldSpriteMesh);
let heldMode = 'block';

camera.add(heldMesh);
let swingTimer = 0;

// Dynamic Torch PointLight Pool
const torchCoords = new Set();
const torchLights = [];
for (let i = 0; i < 6; i++) {
  const pl = new THREE.PointLight(0xffb454, 1.4, 12, 1.7);
  pl.visible = false;
  scene.add(pl);
  torchLights.push(pl);
}

function updateTorchLights(px, py, pz) {
  if (torchCoords.size === 0) {
    for (const pl of torchLights) pl.visible = false;
    return;
  }
  const near = [];
  for (const k of torchCoords) {
    const [tx, ty, tz] = k.split(',').map(Number);
    const d2 = (tx - px) ** 2 + (ty - py) ** 2 + (tz - pz) ** 2;
    if (d2 <= 484) near.push({ tx, ty, tz, d2 });
  }
  near.sort((a, b) => a.d2 - b.d2);
  for (let i = 0; i < torchLights.length; i++) {
    if (i < near.length) {
      torchLights[i].position.set(near[i].tx, near[i].ty + 0.3, near[i].tz);
      torchLights[i].visible = true;
    } else {
      torchLights[i].visible = false;
    }
  }
}

// --- Greedy-Meshed Multi-Worker Chunk Engine (v13) ---
const blockGeo = new THREE.BoxGeometry(1, 1, 1);
const chunks = new Map();
const worldEdits = new Map();
const chestData = new Map();
const fallingBlocks = [];
const primedTnts = [];
let worldSeed = 1001;
let worldSpawnX = 0, worldSpawnZ = 0, worldSpawnY = SEA_LEVEL + 2;
let lastCenterChunkKey = '';
let bedSpawn = null;

const highlightMesh = new THREE.Mesh(
  new THREE.BoxGeometry(1.03, 1.03, 1.03),
  new THREE.MeshBasicMaterial({ color: '#ffffff', wireframe: true, transparent: true, opacity: 0.78 })
);
highlightMesh.visible = false;
scene.add(highlightMesh);

const keyOf = (x, y, z) => `${x},${y},${z}`;
const chunkCoord = (v) => Math.floor(v / CHUNK_SIZE);
const chunkKeyOf = (cx, cz) => `${cx},${cz}`;
const localIdx = (lx, y, lz) => (y << 8) | (lz << 4) | lx;

function buildMeshFromArrays(arr, mat, hasTile = false) {
  if (!arr || !arr.idx || arr.idx.length === 0) return null;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(arr.pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(arr.nor, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(arr.uv, 2));
  if (hasTile && arr.tile) geo.setAttribute('aTile', new THREE.BufferAttribute(arr.tile, 4));
  geo.setAttribute('color', new THREE.BufferAttribute(arr.col, 3));
  geo.setIndex(new THREE.BufferAttribute(arr.idx, 1));
  geo.computeBoundingSphere();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = true;
  return mesh;
}

function attachChunkGeometry(chunk, geomData) {
  for (const m of chunk.meshes) {
    scene.remove(m);
    m.geometry.dispose();
  }
  chunk.meshes.length = 0;

  const opMesh = buildMeshFromArrays(geomData.opaque, chunkOpaqueMat, true);
  if (opMesh) { opMesh.castShadow = true; opMesh.receiveShadow = true; scene.add(opMesh); chunk.meshes.push(opMesh); }
  const trMesh = buildMeshFromArrays(geomData.trans, chunkTransMat, false);
  if (trMesh) { scene.add(trMesh); chunk.meshes.push(trMesh); }
  const crMesh = buildMeshFromArrays(geomData.cross, chunkCrossMat, false);
  if (crMesh) { scene.add(crMesh); chunk.meshes.push(crMesh); }
  chunk.dirty = false;
}

// Multi-Worker Pool (3 workers for stutter-free 12-chunk streaming)
const chunkWorkers = [];
let nextWorkerIdx = 0;
const pendingWorkerChunks = new Set();
const WORKER_COUNT = isMobile ? 2 : Math.min(4, navigator.hardwareConcurrency || 4);

for (let wi = 0; wi < WORKER_COUNT; wi++) {
  try {
    const w = new Worker('./chunk-worker.js?v=35');
    w.onmessage = (e) => {
      const { cx, cz, seed, isDistant, structureChests, structureTorches, buffer, opaque, trans, cross } = e.data;
      const k = chunkKeyOf(cx, cz);
      pendingWorkerChunks.delete(k);
      if (seed !== worldSeed) return;
      const existing = chunks.get(k);
      const upgradedFromDistant = Boolean(existing && existing.isDistant && !isDistant);
      if (existing && (!existing.isDistant || isDistant)) return;
      if (existing) unloadChunk(k);
      const data = new Uint8Array(buffer);
      const chunk = { cx, cz, data, meshes: [], dirty: false, isDistant: Boolean(isDistant) };
      attachChunkGeometry(chunk, { opaque, trans, cross });
      if (upgradedFromDistant) {
        for (const [nx, nz] of [[cx - 1, cz], [cx + 1, cz], [cx, cz - 1], [cx, cz + 1]]) {
          const nc = chunks.get(chunkKeyOf(nx, nz));
          if (nc && !nc.isDistant) nc.dirty = true;
        }
      }
      if (!isDistant && worldEdits.size > 0) {
        const x0 = cx * CHUNK_SIZE, z0 = cz * CHUNK_SIZE;
        for (const ek of worldEdits.keys()) {
          const p = ek.split(',');
          const ex = Number(p[0]), ez = Number(p[2]);
          if (
            ((ex === x0 - 1 || ex === x0 + CHUNK_SIZE) && ez >= z0 && ez < z0 + CHUNK_SIZE) ||
            ((ez === z0 - 1 || ez === z0 + CHUNK_SIZE) && ex >= x0 && ex < x0 + CHUNK_SIZE)
          ) {
            chunk.dirty = true;
            break;
          }
        }
      }
      chunks.set(k, chunk);

      // Register treasure chests from generated structures (if not already populated)
      if (Array.isArray(structureChests)) {
        for (const sc of structureChests) {
          if (!chestData.has(sc.key)) {
            const slots = Array(18).fill(null);
            sc.loot.forEach((item, idx) => { if (idx < 18) slots[idx] = { ...item }; });
            chestData.set(sc.key, slots);
          }
        }
      }
      if (Array.isArray(structureTorches)) {
        for (const tk of structureTorches) torchCoords.add(tk);
      }
    };
    w.onerror = () => {
      const idx = chunkWorkers.indexOf(w);
      if (idx !== -1) chunkWorkers.splice(idx, 1);
      pendingWorkerChunks.clear();
    };
    chunkWorkers.push(w);
  } catch {
    break;
  }
}

function getBlockId(x, y, z) {
  if (y < 0) return BLOCK_ID.bedrock;
  if (y >= MAX_Y) return 0;
  const cx = chunkCoord(x), cz = chunkCoord(z);
  const c = chunks.get(chunkKeyOf(cx, cz));
  if (c) {
    const lx = x - cx * CHUNK_SIZE;
    const lz = z - cz * CHUNK_SIZE;
    return c.data[localIdx(lx, y, lz)];
  }
  const k = keyOf(x, y, z);
  if (worldEdits.has(k)) {
    const t = worldEdits.get(k);
    return t ? (BLOCK_ID[t] || 0) : 0;
  }
  const { h } = getColumnInfo(x, z, worldSeed);
  if (y === 0) return BLOCK_ID.bedrock;
  if (y < h) return isCaveAt(x, y, z, worldSeed, h) ? 0 : BLOCK_ID.stone;
  if (y === h) return (h >= SEA_LEVEL + 2 && isCaveAt(x, y, z, worldSeed, h)) ? 0 : BLOCK_ID.stone;
  if (y <= SEA_LEVEL) return WATER_ID;
  return 0;
}

function getBlock(x, y, z) {
  return ID_TO_BLOCK[getBlockId(x, y, z)] || null;
}

const isSolidBlock = (x, y, z) => {
  const t = getBlock(x, y, z);
  return Boolean(t && BLOCK_DEFS[t]?.solid);
};
const isWaterAt = (x, y, z) => getBlockId(x, y, z) === WATER_ID;

function generateChunkData(cx, cz) {
  const data = new Uint8Array(CHUNK_SIZE * MAX_Y * CHUNK_SIZE);
  const x0 = cx * CHUNK_SIZE;
  const z0 = cz * CHUNK_SIZE;

  const heights = new Int16Array(18 * 18);
  const biomes = new Array(16 * 16);
  for (let gx = -1; gx <= 16; gx++) {
    for (let gz = -1; gz <= 16; gz++) {
      const info = getColumnInfo(x0 + gx, z0 + gz, worldSeed);
      heights[(gx + 1) * 18 + (gz + 1)] = info.h;
      if (gx >= 0 && gx < 16 && gz >= 0 && gz < 16) biomes[gx * 16 + gz] = info.biome;
    }
  }

  for (let lx = 0; lx < CHUNK_SIZE; lx++) {
    const wx = x0 + lx;
    for (let lz = 0; lz < CHUNK_SIZE; lz++) {
      const wz = z0 + lz;
      const h = heights[(lx + 1) * 18 + (lz + 1)];
      const biome = biomes[lx * 16 + lz];

      const slope = Math.max(
        Math.abs(heights[(lx + 2) * 18 + (lz + 1)] - h),
        Math.abs(heights[lx * 18 + (lz + 1)] - h),
        Math.abs(heights[(lx + 1) * 18 + (lz + 2)] - h),
        Math.abs(heights[(lx + 1) * 18 + lz] - h)
      );
      const rockySurface = (biome === 'mountain' && h >= SEA_LEVEL + 9) || slope >= 3;
      const sandySurface = biome === 'desert' || h <= SEA_LEVEL + 1;

      data[localIdx(lx, 0, lz)] = BLOCK_ID.bedrock;

      for (let y = 1; y < h; y++) {
        if (isCaveAt(wx, y, wz, worldSeed, h)) continue;
        let id = y <= 7 ? BLOCK_ID.deepslate : BLOCK_ID.stone;
        if (!rockySurface && y >= h - 3) id = sandySurface ? BLOCK_ID.sand : BLOCK_ID.dirt;
        else {
          const oreH = hash2(wx * 31 + y * 17, wz * 23 + y * 11, worldSeed + 555);
          if (y <= 7 && oreH < 0.04) id = BLOCK_ID.diamond;
          else if (y <= 18 && oreH < 0.088) id = BLOCK_ID.iron;
          else if (oreH < 0.145) id = BLOCK_ID.coal;
        }
        data[localIdx(lx, y, lz)] = id;
      }

      let topId = BLOCK_ID.grass;
      if (rockySurface) topId = h >= SEA_LEVEL + 16 ? BLOCK_ID.snow : BLOCK_ID.stone;
      else if (sandySurface) topId = BLOCK_ID.sand;
      else if (biome === 'snow' || h >= SEA_LEVEL + 16) topId = BLOCK_ID.snow;
      else if (biome === 'savanna') topId = BLOCK_ID.savanna_grass;
      else if (biome === 'jungle') topId = BLOCK_ID.jungle_grass;
      if (!(h >= SEA_LEVEL + 2 && isCaveAt(wx, h, wz, worldSeed, h))) data[localIdx(lx, h, lz)] = topId;

      if (h < SEA_LEVEL) {
        for (let wy = h + 1; wy <= SEA_LEVEL; wy++) data[localIdx(lx, wy, lz)] = WATER_ID;
      }

      if (data[localIdx(lx, h, lz)] !== 0 && h <= SEA_LEVEL + 1 && h >= SEA_LEVEL - 3 && !rockySurface) {
        if (hash2(wx * 3 + 7, wz * 5 - 3, worldSeed + 3137) < 0.18) data[localIdx(lx, h, lz)] = BLOCK_ID.clay;
      }

      if (data[localIdx(lx, h, lz)] !== 0 && h > SEA_LEVEL + 1 && !rockySurface && h + 1 < MAX_Y) {
        const r = hash2(wx, wz, worldSeed + 999);
        let placedTree = false;
        if (lx >= 2 && lx <= CHUNK_SIZE - 3 && lz >= 2 && lz <= CHUNK_SIZE - 3 && slope <= 1 && (Math.abs(wx) > 3 || Math.abs(wz) > 3)) {
          if (biome === 'desert' && topId === BLOCK_ID.sand && r < 0.012) {
            const cH = 2 + (r < 0.005 ? 1 : 0);
            for (let dy = 1; dy <= cH && h + dy < MAX_Y; dy++) data[localIdx(lx, h + dy, lz)] = BLOCK_ID.cactus;
            placedTree = true;
          } else if (biome === 'savanna' && topId === BLOCK_ID.savanna_grass && r < 0.011 && lx >= 3 && lx <= CHUNK_SIZE - 4 && lz >= 3 && lz <= CHUNK_SIZE - 4) {
            const leanX = hash2(wx + 19, wz - 5, worldSeed + 411) < 0.5 ? 1 : -1;
            for (let dy = 1; dy <= 3 && h + dy < MAX_Y; dy++) data[localIdx(lx, h + dy, lz)] = BLOCK_ID.acacia_log;
            const cx2 = lx + leanX;
            for (let dy = 4; dy <= 5 && h + dy < MAX_Y; dy++) data[localIdx(cx2, h + dy, lz)] = BLOCK_ID.acacia_log;
            for (let dx = -2; dx <= 2; dx++) {
              for (let dz = -2; dz <= 2; dz++) {
                if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
                const nx = cx2 + dx, nz = lz + dz, ty = h + 5;
                if (nx >= 0 && nx < CHUNK_SIZE && nz >= 0 && nz < CHUNK_SIZE && ty < MAX_Y && data[localIdx(nx, ty, nz)] === 0) {
                  data[localIdx(nx, ty, nz)] = BLOCK_ID.acacia_leaves;
                }
              }
            }
            if (h + 6 < MAX_Y) {
              for (let dx = -1; dx <= 1; dx++) {
                for (let dz = -1; dz <= 1; dz++) {
                  const nx = cx2 + dx, nz = lz + dz;
                  if (nx >= 0 && nx < CHUNK_SIZE && nz >= 0 && nz < CHUNK_SIZE && data[localIdx(nx, h + 6, nz)] === 0) {
                    data[localIdx(nx, h + 6, nz)] = BLOCK_ID.acacia_leaves;
                  }
                }
              }
            }
            placedTree = true;
          } else if (biome === 'jungle' && topId === BLOCK_ID.jungle_grass && r < 0.044) {
            const trunkH = 7 + (r < 0.018 ? 3 : r < 0.032 ? 2 : 0);
            for (let dy = 1; dy <= trunkH && h + dy < MAX_Y; dy++) data[localIdx(lx, h + dy, lz)] = BLOCK_ID.jungle_log;
            for (let dx = -2; dx <= 2; dx++) {
              for (let dz = -2; dz <= 2; dz++) {
                for (let ly = trunkH - 1; ly <= trunkH + 1; ly++) {
                  if (Math.abs(dx) === 2 && Math.abs(dz) === 2 && ly !== trunkH) continue;
                  if (dx === 0 && dz === 0 && ly <= trunkH) continue;
                  const ty = h + ly;
                  if (ty < MAX_Y) {
                    const idx = localIdx(lx + dx, ty, lz + dz);
                    if (data[idx] === 0) data[idx] = BLOCK_ID.jungle_leaves;
                  }
                }
              }
            }
            const topY = h + trunkH + 2;
            if (topY < MAX_Y) {
              for (let dx = -1; dx <= 1; dx++) {
                for (let dz = -1; dz <= 1; dz++) {
                  const idx = localIdx(lx + dx, topY, lz + dz);
                  if (data[idx] === 0) data[idx] = BLOCK_ID.jungle_leaves;
                }
              }
            }
            placedTree = true;
          } else if (topId === BLOCK_ID.grass || topId === BLOCK_ID.snow) {
            const treeChance = biome === 'forest' ? 0.032 : (biome === 'snow' ? 0.015 : 0.008);
            if (r < treeChance) {
              const isBirch = biome === 'forest' && hash2(wx + 7, wz - 13, worldSeed + 333) < 0.45;
              const logType = isBirch ? BLOCK_ID.birch_log : BLOCK_ID.log;
              const leafType = topId === BLOCK_ID.snow ? BLOCK_ID.snow_leaves : BLOCK_ID.leaves;
              const trunkH = 4 + (r < treeChance * 0.35 ? 1 : 0);
              for (let dy = 1; dy <= trunkH && h + dy < MAX_Y; dy++) data[localIdx(lx, h + dy, lz)] = logType;
              for (let dx = -2; dx <= 2; dx++) {
                for (let dz = -2; dz <= 2; dz++) {
                  for (let ly = trunkH; ly <= trunkH + 1; ly++) {
                    if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
                    if (dx === 0 && dz === 0 && ly === trunkH) continue;
                    const ty = h + ly;
                    if (ty < MAX_Y) {
                      const idx = localIdx(lx + dx, ty, lz + dz);
                      if (data[idx] === 0) data[idx] = leafType;
                    }
                  }
                }
              }
              const topY = h + trunkH + 2;
              if (topY < MAX_Y) {
                for (let dx = -1; dx <= 1; dx++) {
                  for (let dz = -1; dz <= 1; dz++) {
                    const idx = localIdx(lx + dx, topY, lz + dz);
                    if (data[idx] === 0) data[idx] = leafType;
                  }
                }
              }
              placedTree = true;
            }
          }
        }
        if (!placedTree && (topId === BLOCK_ID.grass || topId === BLOCK_ID.savanna_grass || topId === BLOCK_ID.jungle_grass) && data[localIdx(lx, h + 1, lz)] === 0) {
          const v = hash2(wx * 5 + 3, wz * 7 - 11, worldSeed + 2222);
          const grassLimit = biome === 'jungle' ? 0.28 : (biome === 'savanna' ? 0.22 : 0.14);
          const flowerLimit = biome === 'jungle' ? 0.055 : 0.025;
          if ((biome === 'plains' || biome === 'forest') && v < 0.012) data[localIdx(lx, h + 1, lz)] = BLOCK_ID.pumpkin;
          else if (v < flowerLimit) data[localIdx(lx, h + 1, lz)] = BLOCK_ID.flower;
          else if (v < grassLimit) data[localIdx(lx, h + 1, lz)] = BLOCK_ID.tall_grass;
        }
      }
    }
  }

  for (const [k, t] of worldEdits.entries()) {
    const parts = k.split(',');
    const ex = Number(parts[0]), ey = Number(parts[1]), ez = Number(parts[2]);
    if (ey >= 0 && ey < MAX_Y && chunkCoord(ex) === cx && chunkCoord(ez) === cz) {
      data[localIdx(ex - x0, ey, ez - z0)] = t ? (BLOCK_ID[t] || 0) : 0;
    }
  }

  return { cx, cz, data, meshes: [], dirty: true };
}

function buildChunkMeshes(chunk) {
  const geomData = buildChunkGeometryArrays(chunk.data, chunk.cx, chunk.cz, getBlockId);
  attachChunkGeometry(chunk, geomData);
}

function unloadChunk(key) {
  const c = chunks.get(key);
  if (!c) return;
  for (const m of c.meshes) {
    scene.remove(m);
    m.geometry.dispose();
  }
  chunks.delete(key);
}

function clearAllChunks() {
  for (const key of Array.from(chunks.keys())) unloadChunk(key);
  pendingWorkerChunks.clear();
  for (const fb of fallingBlocks) scene.remove(fb.mesh);
  fallingBlocks.length = 0;
  for (const pt of primedTnts) scene.remove(pt.mesh);
  primedTnts.length = 0;
  dropSystem.clear();
  torchCoords.clear();
  for (const pl of torchLights) pl.visible = false;
  lastCenterChunkKey = '';
}

function markChunkAndNeighborsDirty(x, z) {
  const cx = chunkCoord(x), cz = chunkCoord(z);
  const c = chunks.get(chunkKeyOf(cx, cz));
  if (c) c.dirty = true;
  const lx = x - cx * CHUNK_SIZE;
  const lz = z - cz * CHUNK_SIZE;
  if (lx === 0) { const n = chunks.get(chunkKeyOf(cx - 1, cz)); if (n) n.dirty = true; }
  if (lx === CHUNK_SIZE - 1) { const n = chunks.get(chunkKeyOf(cx + 1, cz)); if (n) n.dirty = true; }
  if (lz === 0) { const n = chunks.get(chunkKeyOf(cx, cz - 1)); if (n) n.dirty = true; }
  if (lz === CHUNK_SIZE - 1) { const n = chunks.get(chunkKeyOf(cx, cz + 1)); if (n) n.dirty = true; }
}

function collectChunkEdits(cx, cz) {
  if (worldEdits.size === 0) return [];
  const x0 = cx * CHUNK_SIZE, z0 = cz * CHUNK_SIZE;
  const out = [];
  for (const [k, t] of worldEdits.entries()) {
    const parts = k.split(',');
    const ex = Number(parts[0]), ey = Number(parts[1]), ez = Number(parts[2]);
    if (ey >= 0 && ey < MAX_Y && chunkCoord(ex) === cx && chunkCoord(ez) === cz) {
      out.push([ex - x0, ey, ez - z0, t ? (BLOCK_ID[t] || 0) : 0]);
    }
  }
  return out;
}

function streamChunksAround(px, pz, maxBuildPerFrame = 3, forceSyncCenter = false) {
  const pcx = chunkCoord(Math.round(px));
  const pcz = chunkCoord(Math.round(pz));
  const effR = renderRadius;
  const centerKey = `${pcx},${pcz},${effR}`;

  const maxDistSq = (effR + 0.5) * (effR + 0.5);
  const unloadDistSq = (effR + 2) * (effR + 2);
  if (centerKey !== lastCenterChunkKey) {
    lastCenterChunkKey = centerKey;
    for (const [k, c] of chunks.entries()) {
      const ddx = c.cx - pcx, ddz = c.cz - pcz;
      if (ddx * ddx + ddz * ddz > unloadDistSq) {
        unloadChunk(k);
      }
    }
  }

  let built = 0;
  const fwdX = -Math.sin(yaw);
  const fwdZ = -Math.cos(yaw);
  const missingQueue = [];
  const maxPending = effR > 14 ? 64 : 28;
  const canQueueMore = pendingWorkerChunks.size < maxPending;

  for (let dx = -effR; dx <= effR; dx++) {
    for (let dz = -effR; dz <= effR; dz++) {
      const distSq = dx * dx + dz * dz;
      if (distSq > maxDistSq) continue;
      const cx = pcx + dx, cz = pcz + dz;
      const k = chunkKeyOf(cx, cz);
      let c = chunks.get(k);
      if (!c || (c.isDistant && distSq <= 144)) {
        if (chunkWorkers.length > 0 && !(forceSyncCenter && dx === 0 && dz === 0)) {
          if (canQueueMore && !pendingWorkerChunks.has(k)) {
            const d = Math.sqrt(distSq) || 1;
            const dot = (dx * fwdX + dz * fwdZ) / d;
            missingQueue.push({ cx, cz, k, isDistant: distSq > 196, score: d - dot * 2.4 });
          }
          continue;
        }
        if (!c && built < maxBuildPerFrame) {
          c = generateChunkData(cx, cz);
          chunks.set(k, c);
        } else if (!c) {
          continue;
        }
      }
      if (c && c.dirty && built < maxBuildPerFrame) {
        buildChunkMeshes(c);
        built++;
      }
    }
  }

  if (missingQueue.length > 0 && pendingWorkerChunks.size < maxPending) {
    missingQueue.sort((a, b) => a.score - b.score);
    for (const item of missingQueue) {
      if (pendingWorkerChunks.size >= maxPending) break;
      pendingWorkerChunks.add(item.k);
      const w = chunkWorkers[nextWorkerIdx];
      nextWorkerIdx = (nextWorkerIdx + 1) % chunkWorkers.length;
      w.postMessage({
        cx: item.cx, cz: item.cz,
        seed: worldSeed,
        isDistant: Boolean(item.isDistant),
        blockIds: BLOCK_ID,
        idToTiles: ID_TO_TILES,
        edits: collectChunkEdits(item.cx, item.cz),
      });
    }
  }
}

function startFalling(x, y, z, type) {
  let targetY = y;
  while (targetY > 1 && !isSolidBlock(x, targetY - 1, z)) targetY--;
  const mesh = new THREE.Mesh(blockGeo, blockMaterials.get(type));
  mesh.position.set(x, y, z);
  scene.add(mesh);
  fallingBlocks.push({ x, z, targetY, type, mesh, vy: 0 });
}

function writeChunkBlock(x, y, z, type) {
  const cx = chunkCoord(x), cz = chunkCoord(z);
  const c = chunks.get(chunkKeyOf(cx, cz));
  if (c && y >= 0 && y < MAX_Y) {
    c.data[localIdx(x - cx * CHUNK_SIZE, y, z - cz * CHUNK_SIZE)] = type ? (BLOCK_ID[type] || 0) : 0;
  }
  markChunkAndNeighborsDirty(x, z);
}

function setBlock(x, y, z, type, { checkGravity = true, withSound = false, broadcast = false, recordEdit = true, allowReplace = false } = {}) {
  x = Math.round(x);
  y = Math.max(1, Math.min(MAX_Y - 1, Math.round(y)));
  z = Math.round(z);
  if (!BLOCK_DEFS[type]) return false;
  const existing = getBlock(x, y, z);
  const isDoorToggle = (existing === 'door_closed' && type === 'door_open') || (existing === 'door_open' && type === 'door_closed') || (existing === 'door_top_closed' && type === 'door_top_open') || (existing === 'door_top_open' && type === 'door_top_closed');
  if (!allowReplace && existing && existing !== 'water' && !BLOCK_DEFS[existing]?.cross && !isDoorToggle) return false;

  if (withSound) playSfx('place', BLOCK_DEFS[type]?.mat || 'dirt');
  if (broadcast) mp.sendBlockAdd(x, y, z, type);

  if (checkGravity && BLOCK_DEFS[type].gravity && y > 1 && !isSolidBlock(x, y - 1, z)) {
    startFalling(x, y, z, type);
    return true;
  }

  const k = keyOf(x, y, z);
  if (recordEdit) worldEdits.set(k, type);
  if (type === 'torch' || type === 'glowstone' || type === 'jack_o_lantern') torchCoords.add(k);
  else if (existing === 'torch' || existing === 'glowstone' || existing === 'jack_o_lantern') torchCoords.delete(k);
  writeChunkBlock(x, y, z, type);
  return true;
}

function triggerColumnGravity(x, startY, z) {
  let y = startY;
  while (y < MAX_Y) {
    const t = getBlock(x, y, z);
    if (!t || !BLOCK_DEFS[t]?.gravity) break;
    worldEdits.set(keyOf(x, y, z), null);
    writeChunkBlock(x, y, z, null);
    startFalling(x, y, z, t);
    y++;
  }
}

function removeBlock(x, y, z, { withSound = false, broadcast = false, recordEdit = true, allowWater = false, skipPair = false } = {}) {
  const t = getBlock(x, y, z);
  if (!t || t === 'bedrock' || (t === 'water' && !allowWater)) return false;
  const k = keyOf(x, y, z);
  if (recordEdit) worldEdits.set(k, null);
  if (t === 'torch' || t === 'glowstone' || t === 'jack_o_lantern') torchCoords.delete(k);
  if (t === 'chest') {
    const savedSlots = chestData.get(k);
    if (Array.isArray(savedSlots)) {
      for (const s of savedSlots) {
        if (s && s.id && s.count > 0) {
          dropSystem.spawn(x, y + 0.2, z, s.id, s.count, blockMaterials, ITEM_DEFS, itemTextures);
        }
      }
    }
    chestData.delete(k);
  }
  writeChunkBlock(x, y, z, null);
  spawnParticles(x, y, z, BLOCK_DEFS[t]?.base || '#94a3b8', 9);
  if (withSound) playSfx('break', BLOCK_DEFS[t]?.mat || 'dirt');
  if (broadcast) mp.sendBlockRemove(x, y, z);

  if (!skipPair) {
    if (t === 'door_closed' || t === 'door_open') {
      const above = getBlock(x, y + 1, z);
      if (above === 'door_top_closed' || above === 'door_top_open') {
        removeBlock(x, y + 1, z, { withSound: false, broadcast, recordEdit, skipPair: true });
      }
    } else if (t === 'door_top_closed' || t === 'door_top_open') {
      const below = getBlock(x, y - 1, z);
      if (below === 'door_closed' || below === 'door_open') {
        removeBlock(x, y - 1, z, { withSound: false, broadcast, recordEdit, skipPair: true });
      }
    } else if (t === 'bed' || t === 'bed_head') {
      const partner = t === 'bed' ? 'bed_head' : 'bed';
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (getBlock(x + dx, y, z + dz) === partner) {
          removeBlock(x + dx, y, z + dz, { withSound: false, broadcast, recordEdit, skipPair: true });
          break;
        }
      }
      if (bedSpawn && bedSpawn[1] === y + 1 && Math.abs(bedSpawn[0] - x) <= 1 && Math.abs(bedSpawn[2] - z) <= 1) {
        bedSpawn = null;
      }
    }
  }

  triggerColumnGravity(x, y + 1, z);
  return true;
}

function surfaceHeightAt(x, z) {
  for (let y = MAX_Y - 1; y >= 0; y--) {
    if (isSolidBlock(x, y, z)) return y + 1;
  }
  return SEA_LEVEL + 2;
}

function floorHeightBelow(x, startY, z) {
  const top = Math.min(MAX_Y - 1, Math.floor(startY + 0.6));
  for (let y = top; y >= 0; y--) {
    if (isSolidBlock(x, y, z)) return y + 1;
  }
  return 1;
}

function loadInfiniteWorld(seed, editsList = [], spawnPos = null, savedChests = null, savedBed = null, savedArmor = null) {
  worldSeed = seed;
  clearAllChunks();
  worldEdits.clear();
  chestData.clear();
  bedSpawn = savedBed || null;
  player.armor = savedArmor || null;
  player.oxygen = 10;
  clearMobs();

  for (const [k, t] of editsList) {
    worldEdits.set(k, t);
    if (t === 'torch' || t === 'glowstone' || t === 'jack_o_lantern') torchCoords.add(k);
  }
  if (savedChests && typeof savedChests === 'object') {
    for (const [ck, slots] of Object.entries(savedChests)) {
      if (Array.isArray(slots)) chestData.set(ck, slots.slice(0, 18));
    }
  }

  const safeSp = findSafeSpawn(seed);
  worldSpawnX = safeSp.x;
  worldSpawnZ = safeSp.z;
  worldSpawnY = safeSp.h;
  const sx = spawnPos ? spawnPos[0] : worldSpawnX;
  const sz = spawnPos ? spawnPos[2] : worldSpawnZ;
  streamChunksAround(sx, sz, 9, true);

  if (spawnPos) {
    player.pos.set(spawnPos[0], spawnPos[1], spawnPos[2]);
    player.vel.set(0, 0, 0);
    player.fallStartY = player.pos.y;
    player.dead = false;
    deathOverlayEl.classList.add('hidden');
  } else {
    respawnPlayer(false);
  }
  seedBadgeEl.textContent = `시드: ${worldSeed}`;
  renderStatusBars();
}

function getWorldSyncData() {
  return {
    seed: worldSeed,
    edits: Array.from(worldEdits.entries()),
    chests: Object.fromEntries(chestData.entries()),
    worldTime,
    dayCount,
  };
}

function applyWorldSyncData(data) {
  if (typeof data.worldTime === 'number') worldTime = data.worldTime;
  if (typeof data.dayCount === 'number') dayCount = data.dayCount;
  loadInfiniteWorld(data.seed || 1337, data.edits || [], null, data.chests || null, null, null);
  if (inventory.every((s) => !s)) resetStarterInventory();
  closeMpModal();
  if (inMainMenu) enterGameFromMenu();
  else lockPointer();
}

// --- Survival Player State & 36-Slot Inventory ---
const player = {
  pos: new THREE.Vector3(0, SEA_LEVEL + 8, 0),
  vel: new THREE.Vector3(0, 0, 0),
  halfW: 0.3,
  height: 1.75,
  eyeHeight: 1.56,
  grounded: false,
  fallStartY: SEA_LEVEL + 8,
  walkPhase: 0,
  hp: 20,
  maxHp: 20,
  hunger: 20,
  maxHunger: 20,
  oxygen: 10,
  drownTimer: 0,
  armor: null,
  hungerTimer: 0,
  regenTimer: 0,
  dead: false,
  hurtCooldown: 0,
};

const INV_SIZE = 36;
const MAX_STACK = 64;
const inventory = Array(INV_SIZE).fill(null);
let selectedSlot = 0;
let invSelectedIdx = null;

function resetStarterInventory() {
  inventory.fill(null);
  addItem('wood_pick', 1);
  addItem('apple', 3);
  addItem('torch', 8);
}

function addItem(id, count = 1) {
  if (!ITEM_DEFS[id] || count <= 0) return false;
  const maxStack = (ITEM_DEFS[id].kind === 'tool' || ITEM_DEFS[id].kind === 'armor') ? 1 : MAX_STACK;
  let rem = count;

  if (maxStack > 1) {
    for (let i = 0; i < INV_SIZE && rem > 0; i++) {
      if (inventory[i]?.id === id && inventory[i].count < maxStack) {
        const space = maxStack - inventory[i].count;
        const add = Math.min(space, rem);
        inventory[i].count += add;
        rem -= add;
      }
    }
  }
  for (let i = 0; i < INV_SIZE && rem > 0; i++) {
    if (!inventory[i]) {
      const add = Math.min(maxStack, rem);
      const maxD = ITEM_DEFS[id].maxDur;
      inventory[i] = maxD ? { id, count: add, dur: maxD, maxDur: maxD } : { id, count: add };
      rem -= add;
    }
  }
  renderHotbar();
  if (!craftModal.classList.contains('hidden')) renderInventoryModal();
  if (rem > 0) {
    showToast('인벤토리가 가득 찼습니다!');
    return false;
  }
  return true;
}

function countItem(id) {
  return inventory.reduce((sum, slot) => (slot?.id === id ? sum + slot.count : sum), 0);
}

function consumeItem(id, amount = 1) {
  let rem = amount;
  for (let i = 0; i < inventory.length && rem > 0; i++) {
    if (inventory[i]?.id === id) {
      const take = Math.min(rem, inventory[i].count);
      inventory[i].count -= take;
      rem -= take;
      if (inventory[i].count <= 0) inventory[i] = null;
    }
  }
  renderHotbar();
}

function consumeSelectedSlot(amount = 1) {
  const slot = inventory[selectedSlot];
  if (!slot) return;
  slot.count -= amount;
  if (slot.count <= 0) inventory[selectedSlot] = null;
  renderHotbar();
}

function damageSelectedTool(cost = 1) {
  const slot = inventory[selectedSlot];
  if (!slot) return;
  const maxD = slot.maxDur || ITEM_DEFS[slot.id]?.maxDur;
  if (!maxD) return;
  if (typeof slot.dur !== 'number') slot.dur = maxD;
  slot.maxDur = maxD;
  slot.dur -= cost;
  if (slot.dur <= 0) {
    const name = ITEM_DEFS[slot.id]?.name || '도구';
    inventory[selectedSlot] = null;
    playSfx('break', 'stone');
    showToast(`${name}의 내구도가 다해 부서졌습니다!`);
  }
  renderHotbar();
}

function slotDurBarHtml(slot) {
  if (!slot) return '';
  const maxD = slot.maxDur || ITEM_DEFS[slot.id]?.maxDur;
  if (!maxD || typeof slot.dur !== 'number' || slot.dur >= maxD) return '';
  const pct = Math.max(0, Math.min(100, (slot.dur / maxD) * 100));
  const col = pct > 50 ? '#4ade80' : pct > 22 ? '#facc15' : '#ef4444';
  return `<div class="slot-dur-bar"><div class="slot-dur-fill" style="width:${pct}%;background:${col}"></div></div>`;
}

// --- HUD & Menu DOM ---
const mainMenuEl = document.getElementById('main-menu');
const menuWorldNameInput = document.getElementById('menu-world-name');
const menuSeedInput = document.getElementById('menu-seed');
const savedWorldsListEl = document.getElementById('saved-worlds-list');
const menuDeviceHint = document.getElementById('menu-device-hint');
const menuRenderRange = document.getElementById('menu-render-range');
const menuRenderVal = document.getElementById('menu-render-val');
const pauseRenderRange = document.getElementById('pause-render-range');
const pauseRenderVal = document.getElementById('pause-render-val');
const pauseSensRange = document.getElementById('pause-sens-range');
const pauseSensVal = document.getElementById('pause-sens-val');
const pauseMouseRange = document.getElementById('pause-mouse-range');
const pauseMouseVal = document.getElementById('pause-mouse-val');
const pauseFovRange = document.getElementById('pause-fov-range');
const pauseFovVal = document.getElementById('pause-fov-val');
const pauseGfxSelect = document.getElementById('pause-gfx-select');
const pauseFpsChk = document.getElementById('pause-fps-chk');
const pauseAutoJumpChk = document.getElementById('pause-autojump');
const fpsBadgeEl = document.getElementById('fps-badge');
const topbarEl = document.getElementById('topbar');
const bottomHudEl = document.getElementById('bottom-hud');
const chatBoxEl = document.getElementById('chat-box');
const minimapWrapEl = document.getElementById('minimap-wrap');
const minimap = createMinimap(document.getElementById('minimap-canvas'), getColumnInfo, SEA_LEVEL);
const hpBarEl = document.getElementById('hp-bar');
const hungerBarEl = document.getElementById('hunger-bar');
const armorBarEl = document.getElementById('armor-bar');
const oxygenBarEl = document.getElementById('oxygen-bar');
const heldLabelEl = document.getElementById('held-label');
const hotbarEl = document.getElementById('hotbar');
const damageFlashEl = document.getElementById('damage-flash');
const underwaterTintEl = document.getElementById('underwater-tint');
const deathOverlayEl = document.getElementById('death-overlay');
const deathReasonEl = document.getElementById('death-reason');
const timeBadgeEl = document.getElementById('time-badge');
const biomeBadgeEl = document.getElementById('biome-badge');
const coordsBadgeEl = document.getElementById('coords-badge');
const seedBadgeEl = document.getElementById('seed-badge');

function applyGraphicsQuality(q) {
  graphicsQuality = ['low', 'medium', 'high'].includes(q) ? q : 'medium';
  const maxDpr = graphicsQuality === 'low' ? 1.0 : graphicsQuality === 'high' ? 2.0 : 1.5;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  const shadowsOn = graphicsQuality === 'high';
  renderer.shadowMap.enabled = shadowsOn;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  sunLight.castShadow = shadowsOn;
  skySystem.setCloudsVisible(graphicsQuality !== 'low');
  if (pauseGfxSelect) pauseGfxSelect.value = graphicsQuality;
  saveSettings();
}

function syncMobileSettingsUi() {
  if (pauseSensRange) pauseSensRange.value = String(touchSensitivity);
  if (pauseSensVal) pauseSensVal.textContent = `${touchSensitivity.toFixed(1)}x`;
  if (pauseMouseRange) pauseMouseRange.value = String(mouseSensitivity);
  if (pauseMouseVal) pauseMouseVal.textContent = `${mouseSensitivity.toFixed(1)}x`;
  if (pauseFovRange) pauseFovRange.value = String(baseFov);
  if (pauseFovVal) pauseFovVal.textContent = `${baseFov}°`;
  if (pauseGfxSelect) pauseGfxSelect.value = graphicsQuality;
  if (pauseFpsChk) pauseFpsChk.checked = showFps;
  if (fpsBadgeEl) fpsBadgeEl.classList.toggle('hidden', !showFps);
  if (pauseAutoJumpChk) pauseAutoJumpChk.checked = autoJumpEnabled;
}

if (pauseMouseRange) {
  pauseMouseRange.addEventListener('input', (e) => {
    mouseSensitivity = Number(e.target.value);
    syncMobileSettingsUi();
    saveSettings();
  });
}
if (pauseFovRange) {
  pauseFovRange.addEventListener('input', (e) => {
    baseFov = Number(e.target.value);
    camera.fov = baseFov;
    camera.updateProjectionMatrix();
    syncMobileSettingsUi();
    saveSettings();
  });
}
if (pauseGfxSelect) {
  pauseGfxSelect.addEventListener('change', (e) => applyGraphicsQuality(e.target.value));
}
if (pauseFpsChk) {
  pauseFpsChk.addEventListener('change', (e) => {
    showFps = e.target.checked;
    syncMobileSettingsUi();
    saveSettings();
  });
}

menuRenderRange.addEventListener('input', (e) => applyRenderDistance(Number(e.target.value)));
pauseRenderRange.addEventListener('input', (e) => applyRenderDistance(Number(e.target.value)));
if (pauseSensRange) {
  pauseSensRange.addEventListener('input', (e) => {
    touchSensitivity = Number(e.target.value);
    syncMobileSettingsUi();
    saveSettings();
  });
}
if (pauseAutoJumpChk) {
  pauseAutoJumpChk.addEventListener('change', (e) => {
    autoJumpEnabled = e.target.checked;
    saveSettings();
  });
}
syncMobileSettingsUi();

function updateDeviceHint() {
  if (!menuDeviceHint) return;
  menuDeviceHint.textContent = isMobile
    ? '📱 모바일 자동 감지 — 조이스틱 이동 · 화면 탭 설치/공격 · 길게 눌러 채굴'
    : '💻 PC 환경 감지됨 — WASD + 마우스 1인칭으로 플레이';
}

function renderStatusBars() {
  const hearts = Math.ceil(player.hp / 2);
  let hpHtml = '';
  for (let i = 0; i < 10; i++) {
    hpHtml += `<img class="hud-px-icon" src="${i < hearts ? hudIcons.heartFull : hudIcons.heartEmpty}" alt="" />`;
  }
  hpBarEl.innerHTML = hpHtml;

  const foods = Math.ceil(player.hunger / 2);
  let foodHtml = '';
  for (let i = 0; i < 10; i++) {
    foodHtml += `<img class="hud-px-icon" src="${i < foods ? hudIcons.hungerFull : hudIcons.hungerEmpty}" alt="" />`;
  }
  hungerBarEl.innerHTML = foodHtml;

  if (armorBarEl) {
    if (player.armor && ITEM_DEFS[player.armor]) {
      const def = ITEM_DEFS[player.armor];
      const shields = def.tier === 'diamond' ? 10 : 6;
      let aHtml = '';
      for (let i = 0; i < 10; i++) {
        aHtml += `<img class="hud-px-icon" src="${i < shields ? hudIcons.armorFull : hudIcons.armorEmpty}" alt="" />`;
      }
      armorBarEl.innerHTML = aHtml;
      armorBarEl.classList.remove('hidden');
    } else {
      armorBarEl.classList.add('hidden');
    }
  }

  if (oxygenBarEl) {
    const bubbles = Math.ceil(player.oxygen);
    let oHtml = '';
    for (let i = 0; i < 10; i++) {
      oHtml += `<img class="hud-px-icon" src="${i < bubbles ? hudIcons.bubbleFull : hudIcons.bubbleEmpty}" alt="" />`;
    }
    oxygenBarEl.innerHTML = oHtml;
  }
}

function updateHeldVisual() {
  const slot = inventory[selectedSlot];
  if (!slot) {
    heldMode = 'block';
    heldCube.visible = true;
    toolGroup.visible = false;
    heldSpriteMesh.visible = false;
    heldCube.material = handMat;
    heldCube.scale.set(0.65, 1.1, 0.65);
    heldLabelEl.textContent = '맨손';
    return;
  }
  const def = ITEM_DEFS[slot.id];
  heldLabelEl.textContent = `${def.name}${slot.count > 1 ? ` ×${slot.count}` : ''}`;
  if (def.kind === 'block') {
    heldMode = 'block';
    heldCube.visible = true;
    toolGroup.visible = false;
    heldSpriteMesh.visible = false;
    heldCube.material = blockMaterials.get(def.block);
    heldCube.scale.set(1, 1, 1);
  } else if (itemTextures.has(slot.id)) {
    const isTool = def.kind === 'tool';
    heldMode = isTool ? 'tool' : 'item';
    heldCube.visible = false;
    toolGroup.visible = false;
    heldSpriteMesh.visible = true;
    heldSpriteMesh.geometry = isTool ? heldToolGeo : heldItemGeo;
    if (isTool) {
      heldSpriteMesh.position.set(0, 0, 0);
      heldSpriteMesh.rotation.set(-0.14, -1.05, 0.14);
    } else {
      heldSpriteMesh.position.set(0, 0, 0);
      heldSpriteMesh.rotation.set(0.05, -0.32, 0.04);
    }
    heldSpriteMat.map = itemTextures.get(slot.id);
    heldSpriteMat.needsUpdate = true;
  } else {
    heldMode = 'block';
    heldCube.visible = true;
    toolGroup.visible = false;
    heldSpriteMesh.visible = false;
    heldCube.material = handMat;
    heldCube.scale.set(0.55, 0.7, 0.55);
  }
}

function renderHotbar() {
  hotbarEl.innerHTML = '';
  for (let i = 0; i < 9; i++) {
    const slot = inventory[i];
    const div = document.createElement('div');
    div.className = `slot${i === selectedSlot ? ' active' : ''}`;
    let inner = `<span class="slot-key">${i + 1}</span>`;
    if (slot) {
      inner += itemIconImg(slot.id, 'slot-swatch');
      if (slot.count > 1) inner += `<span class="slot-count">${slot.count}</span>`;
      inner += slotDurBarHtml(slot);
    }
    div.innerHTML = inner;
    div.addEventListener('click', () => selectSlot(i));
    hotbarEl.appendChild(div);
  }
  updateHeldVisual();
}

function selectSlot(i) {
  selectedSlot = ((i % 9) + 9) % 9;
  renderHotbar();
}

function hurtPlayer(amount, reason = '몬스터에게 공격받았습니다.', ignoreArmor = false) {
  if (player.dead || player.hurtCooldown > 0 || inMainMenu) return;
  let dmg = amount;
  if (!ignoreArmor && player.armor && ITEM_DEFS[player.armor]?.defense) {
    dmg = Math.max(1, Math.round(amount * (1 - ITEM_DEFS[player.armor].defense)));
  }
  player.hp = Math.max(0, player.hp - dmg);
  player.hurtCooldown = 0.5;
  playSfx('hurt');
  renderStatusBars();

  damageFlashEl.classList.add('show');
  setTimeout(() => damageFlashEl.classList.remove('show'), 180);

  if (player.hp <= 0) {
    player.dead = true;
    unlockPointer();
    deathReasonEl.textContent = reason;
    deathOverlayEl.classList.remove('hidden');
  }
}

function respawnPlayer(resetItems = false) {
  player.dead = false;
  player.hp = player.maxHp;
  player.hunger = player.maxHunger;
  player.oxygen = 10;
  if (bedSpawn) {
    player.pos.set(bedSpawn[0], bedSpawn[1] + 0.2, bedSpawn[2]);
  } else {
    const sy = surfaceHeightAt(worldSpawnX, worldSpawnZ);
    player.pos.set(worldSpawnX, Math.max(SEA_LEVEL + 1, sy) + 0.2, worldSpawnZ);
  }
  player.vel.set(0, 0, 0);
  player.fallStartY = player.pos.y;
  deathOverlayEl.classList.add('hidden');
  if (resetItems) resetStarterInventory();
  renderStatusBars();
}

document.getElementById('btn-respawn').addEventListener('click', () => {
  respawnPlayer(false);
  lockPointer();
});

// --- Multi-World Main Menu Transitions ---
function renderSavedWorldsList() {
  if (!savedWorldsListEl) return;
  const list = WorldStore.list();
  savedWorldsListEl.innerHTML = '';
  if (list.length === 0) {
    savedWorldsListEl.classList.add('hidden');
    return;
  }
  savedWorldsListEl.classList.remove('hidden');
  for (const w of list) {
    const row = document.createElement('div');
    row.className = 'world-slot-row';
    row.innerHTML = `
      <div class="world-slot-info">
        <strong class="world-slot-name"></strong>
        <span class="world-slot-seed"></span>
      </div>
      <div class="world-slot-actions">
        <button class="success btn-w-play">플레이</button>
        <button class="danger btn-w-del" title="삭제">✕</button>
      </div>
    `;
    row.querySelector('.world-slot-name').textContent = String(w.name || '');
    row.querySelector('.world-slot-seed').textContent = `시드: ${w.seed}`;
    row.querySelector('.btn-w-play').addEventListener('click', () => {
      ensureAudio();
      const saved = w.data;
      if (!saved?.sync?.seed) return;
      currentWorldId = w.id;
      currentWorldName = w.name;
      if (typeof saved.sync.worldTime === 'number') worldTime = saved.sync.worldTime;
      if (typeof saved.sync.dayCount === 'number') dayCount = saved.sync.dayCount;
      loadInfiniteWorld(saved.sync.seed, saved.sync.edits || [], saved.pos || null, saved.sync.chests || null, saved.bedSpawn || null, saved.armor || null);
      if (Array.isArray(saved.inventory)) {
        for (let i = 0; i < INV_SIZE; i++) inventory[i] = saved.inventory[i] || null;
      } else {
        resetStarterInventory();
      }
      enterGameFromMenu();
      showToast(`'${w.name}' 월드를 불러왔습니다!`);
    });
    row.querySelector('.btn-w-del').addEventListener('click', () => {
      WorldStore.remove(w.id);
      renderSavedWorldsList();
    });
    savedWorldsListEl.appendChild(row);
  }
}

function enterGameFromMenu() {
  inMainMenu = false;
  mainMenuEl.classList.add('hidden');
  topbarEl.classList.remove('hidden');
  bottomHudEl.classList.remove('hidden');
  chatBoxEl.classList.remove('hidden');
  if (minimapWrapEl) minimapWrapEl.classList.remove('hidden');
  heldMesh.visible = true;
  renderHotbar();
  renderStatusBars();
  lockPointer();
}

function returnToMainMenu() {
  saveCurrentWorld(true);
  inMainMenu = true;
  unlockPointer();
  pauseOverlay.classList.add('hidden');
  deathOverlayEl.classList.add('hidden');
  if (underwaterTintEl) underwaterTintEl.classList.remove('show');
  closeCraftModal();
  closeFurnaceModal();
  closeChestModal();
  closeMpModal();
  closeChat();
  topbarEl.classList.add('hidden');
  bottomHudEl.classList.add('hidden');
  chatBoxEl.classList.add('hidden');
  if (minimapWrapEl) minimapWrapEl.classList.add('hidden');
  heldMesh.visible = false;
  renderSavedWorldsList();
  mainMenuEl.classList.remove('hidden');
}

document.getElementById('btn-seed-random').addEventListener('click', () => {
  const newSeed = Math.floor(10000 + Math.random() * 899999);
  menuSeedInput.value = String(newSeed);
  if (inMainMenu) loadInfiniteWorld(newSeed, []);
});

document.getElementById('btn-menu-new').addEventListener('click', () => {
  ensureAudio();
  const seed = parseSeedInput(menuSeedInput.value);
  menuSeedInput.value = String(seed);
  currentWorldId = `w-${Date.now()}`;
  currentWorldName = (menuWorldNameInput?.value || '').trim() || `서바이벌 월드 (${seed})`;
  worldTime = 0.15;
  dayCount = 1;
  loadInfiniteWorld(seed, []);
  resetStarterInventory();
  saveCurrentWorld(true);
  enterGameFromMenu();
  showToast(`'${currentWorldName}' 생성 완료!`);
});

document.getElementById('btn-menu-mp').addEventListener('click', () => {
  ensureAudio();
  openMpModal();
});

document.getElementById('btn-to-menu').addEventListener('click', returnToMainMenu);

// --- Unified Inventory (36 slots) & Crafting UI ---
const craftModal = document.getElementById('craft-modal');
const craftListEl = document.getElementById('craft-list');
const invBackpackEl = document.getElementById('inv-backpack');
const invHotbarEl = document.getElementById('inv-hotbar');
const invDetailEl = document.getElementById('inv-detail');
const btnInvSplit = document.getElementById('btn-inv-split');
const btnInvDrop = document.getElementById('btn-inv-drop');
const btnInvSort = document.getElementById('btn-inv-sort');
const tabInvBtn = document.getElementById('tab-inv');
const tabCraftBtn = document.getElementById('tab-craft');
const panelInvEl = document.getElementById('panel-inv');
const panelCraftEl = document.getElementById('panel-craft');

function setInvTab(tab) {
  const isInv = tab === 'inv';
  tabInvBtn.classList.toggle('active', isInv);
  tabCraftBtn.classList.toggle('active', !isInv);
  panelInvEl.classList.toggle('hidden', !isInv);
  panelCraftEl.classList.toggle('hidden', isInv);
}

tabInvBtn.addEventListener('click', () => setInvTab('inv'));
tabCraftBtn.addEventListener('click', () => setInvTab('craft'));

function describeItem(slot) {
  if (!slot) return '슬롯을 눌러 아이템을 이동하거나 맞바꿀 수 있습니다.';
  const def = ITEM_DEFS[slot.id];
  if (def.kind === 'tool') return `${def.name} — 채굴 속도 ${def.mineSpeed}x · 공격력 ${def.damage}`;
  if (def.kind === 'armor') return `${def.name} — 우클릭/탭으로 장착 (피해 ${Math.round(def.defense * 100)}% 감소)`;
  if (def.kind === 'food') return `${def.name} (×${slot.count}) — 우클릭/탭으로 섭취 (허기 +${def.hunger}, 체력 +${def.heal})`;
  if (def.kind === 'block') return `${def.name} (×${slot.count}) — 건축 블록`;
  return `${def.name} (×${slot.count}) — 제작 재료`;
}

function handleInvSlotClick(idx) {
  if (invSelectedIdx === null) {
    if (!inventory[idx]) return;
    invSelectedIdx = idx;
    renderInventoryModal();
    return;
  }
  if (invSelectedIdx === idx) {
    invSelectedIdx = null;
    renderInventoryModal();
    return;
  }

  const src = inventory[invSelectedIdx];
  const dst = inventory[idx];
  const stackable = ITEM_DEFS[src.id].kind !== 'tool' && ITEM_DEFS[src.id].kind !== 'armor';
  if (src && dst && src.id === dst.id && stackable) {
    const space = MAX_STACK - dst.count;
    const moved = Math.min(space, src.count);
    dst.count += moved;
    src.count -= moved;
    if (src.count <= 0) inventory[invSelectedIdx] = null;
  } else {
    inventory[idx] = src;
    inventory[invSelectedIdx] = dst;
  }
  invSelectedIdx = null;
  playSfx('place');
  renderHotbar();
  renderInventoryModal();
}

function splitSelectedInvSlot() {
  if (invSelectedIdx === null) return;
  const src = inventory[invSelectedIdx];
  if (!src || src.count < 2 || ITEM_DEFS[src.id].kind === 'tool' || ITEM_DEFS[src.id].kind === 'armor') return;
  const emptyIdx = inventory.findIndex((s) => !s);
  if (emptyIdx === -1) { showToast('빈 슬롯이 없습니다.'); return; }
  const half = Math.floor(src.count / 2);
  src.count -= half;
  inventory[emptyIdx] = { id: src.id, count: half };
  invSelectedIdx = emptyIdx;
  playSfx('place');
  renderHotbar();
  renderInventoryModal();
}

function dropSelectedInvSlot() {
  if (invSelectedIdx === null || !inventory[invSelectedIdx]) return;
  const item = inventory[invSelectedIdx];
  const name = ITEM_DEFS[item.id].name;
  inventory[invSelectedIdx] = null;
  invSelectedIdx = null;
  playSfx('break');
  renderHotbar();
  renderInventoryModal();
  showToast(`${name} 버림`);
}

function sortBackpack() {
  const order = { tool: 0, armor: 1, food: 2, block: 3, mat: 4 };
  const merged = new Map();
  const singles = [];
  for (let i = 9; i < INV_SIZE; i++) {
    const s = inventory[i];
    if (!s) continue;
    if (ITEM_DEFS[s.id].kind === 'tool' || ITEM_DEFS[s.id].kind === 'armor') singles.push(s);
    else merged.set(s.id, (merged.get(s.id) || 0) + s.count);
    inventory[i] = null;
  }
  const stacks = [...singles];
  for (const [id, total] of merged.entries()) {
    let rem = total;
    while (rem > 0) {
      const c = Math.min(MAX_STACK, rem);
      stacks.push({ id, count: c });
      rem -= c;
    }
  }
  stacks.sort((a, b) => {
    const ka = order[ITEM_DEFS[a.id].kind] ?? 9;
    const kb = order[ITEM_DEFS[b.id].kind] ?? 9;
    if (ka !== kb) return ka - kb;
    return a.id.localeCompare(b.id);
  });
  for (let i = 0; i < stacks.length && 9 + i < INV_SIZE; i++) inventory[9 + i] = stacks[i];
  invSelectedIdx = null;
  playSfx('place');
  renderInventoryModal();
  showToast('가방을 자동 정렬했습니다.');
}

btnInvSplit.addEventListener('click', splitSelectedInvSlot);
btnInvDrop.addEventListener('click', dropSelectedInvSlot);
btnInvSort.addEventListener('click', sortBackpack);

function makeInvSlotEl(idx, isHotbar) {
  const slot = inventory[idx];
  const div = document.createElement('div');
  div.className = `slot inv-slot${invSelectedIdx === idx ? ' inv-picked' : ''}${isHotbar && idx === selectedSlot ? ' active' : ''}`;
  let inner = isHotbar ? `<span class="slot-key">${idx + 1}</span>` : '';
  if (slot) {
    inner += itemIconImg(slot.id, 'slot-swatch');
    if (slot.count > 1) inner += `<span class="slot-count">${slot.count}</span>`;
    inner += slotDurBarHtml(slot);
  }
  div.innerHTML = inner;
  div.addEventListener('click', (e) => {
    if (e.shiftKey && inventory[idx]) {
      const start = idx < 9 ? 9 : 0;
      const end = idx < 9 ? INV_SIZE : 9;
      let target = -1;
      for (let t = start; t < end; t++) { if (!inventory[t]) { target = t; break; } }
      if (target !== -1) {
        inventory[target] = inventory[idx];
        inventory[idx] = null;
        invSelectedIdx = null;
        playSfx('place');
        renderHotbar();
        renderInventoryModal();
        return;
      }
    }
    handleInvSlotClick(idx);
  });
  div.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    invSelectedIdx = idx;
    splitSelectedInvSlot();
  });
  return div;
}

function renderCrafting() {
  craftListEl.innerHTML = '';
  const sorted = [...RECIPES].sort((a, b) => {
    const ca = Object.entries(a.cost).every(([id, need]) => countItem(id) >= need) ? 0 : 1;
    const cb = Object.entries(b.cost).every(([id, need]) => countItem(id) >= need) ? 0 : 1;
    return ca - cb;
  });

  for (const r of sorted) {
    const outDef = ITEM_DEFS[r.out];
    const canCraft = Object.entries(r.cost).every(([id, need]) => countItem(id) >= need);
    const costHtml = Object.entries(r.cost).map(([id, need]) => {
      const have = countItem(id);
      const ok = have >= need;
      return `<span class="cost-chip ${ok ? 'ok' : 'lack'}">${ITEM_DEFS[id].name} ${have}/${need}</span>`;
    }).join(' ');

    const row = document.createElement('div');
    row.className = `craft-row${canCraft ? ' craftable' : ''}`;
    row.innerHTML = `
      <div class="craft-info">
        <strong>${itemIconImg(r.out, 'craft-icon')}${outDef.name} ×${r.count} <small>${r.note}</small></strong>
        <div class="cost-row">${costHtml}</div>
      </div>
      <button class="${canCraft ? 'primary' : ''}" ${canCraft ? '' : 'disabled'}>제작</button>
    `;
    row.querySelector('button').addEventListener('click', () => {
      if (!Object.entries(r.cost).every(([id, need]) => countItem(id) >= need)) return;
      for (const [id, need] of Object.entries(r.cost)) consumeItem(id, need);
      addItem(r.out, r.count);
      playSfx('place');
      renderInventoryModal();
    });
    craftListEl.appendChild(row);
  }
}

const invArmorSlotEl = document.getElementById('inv-armor-slot');
const invArmorNameEl = document.getElementById('inv-armor-name');
const invArmorDescEl = document.getElementById('inv-armor-desc');

function renderArmorSlotUI() {
  if (!invArmorSlotEl) return;
  const equippedId = player.armor && ITEM_DEFS[player.armor] ? player.armor : null;
  invArmorSlotEl.classList.toggle('equipped', Boolean(equippedId));
  if (equippedId) {
    const def = ITEM_DEFS[equippedId];
    invArmorSlotEl.innerHTML = itemIconImg(equippedId, 'slot-icon');
    if (invArmorNameEl) invArmorNameEl.textContent = `${def.name} 장착 중 (피해 -${Math.round(def.defense * 100)}%)`;
    if (invArmorDescEl) invArmorDescEl.textContent = '방어구 슬롯을 클릭하면 해제하여 가방으로 옮깁니다.';
  } else {
    invArmorSlotEl.innerHTML = '<span style="font-size:18px;opacity:0.45;">🛡️</span>';
    if (invArmorNameEl) invArmorNameEl.textContent = '장착된 방어구 없음';
    if (invArmorDescEl) invArmorDescEl.textContent = '가방에서 갑옷을 선택한 뒤 방어구 슬롯을 누르거나 우클릭해 장착하세요.';
  }
}

if (invArmorSlotEl) {
  invArmorSlotEl.addEventListener('click', () => {
    const picked = invSelectedIdx !== null ? inventory[invSelectedIdx] : null;
    if (picked && ITEM_DEFS[picked.id]?.kind === 'armor') {
      const prev = player.armor;
      player.armor = picked.id;
      inventory[invSelectedIdx] = prev ? { id: prev, count: 1 } : null;
      invSelectedIdx = null;
      playSfx('chest');
      renderStatusBars();
      renderHotbar();
      renderInventoryModal();
      showToast(`🛡️ ${ITEM_DEFS[player.armor].name} 장착 완료!`);
      return;
    }
    if (player.armor) {
      const prev = player.armor;
      if (addItem(prev, 1)) {
        player.armor = null;
        playSfx('chest');
        renderStatusBars();
        renderInventoryModal();
        showToast(`🛡️ ${ITEM_DEFS[prev]?.name || '방어구'} 장착 해제`);
      } else {
        showToast('가방이 가득 차서 방어구를 해제할 수 없습니다.');
      }
    }
  });
}

function renderInventoryModal() {
  renderArmorSlotUI();
  invBackpackEl.innerHTML = '';
  for (let i = 9; i < INV_SIZE; i++) invBackpackEl.appendChild(makeInvSlotEl(i, false));

  invHotbarEl.innerHTML = '';
  for (let i = 0; i < 9; i++) invHotbarEl.appendChild(makeInvSlotEl(i, true));

  const picked = invSelectedIdx !== null ? inventory[invSelectedIdx] : null;
  invDetailEl.textContent = describeItem(picked);
  btnInvSplit.disabled = !(picked && picked.count >= 2 && ITEM_DEFS[picked.id].kind !== 'tool' && ITEM_DEFS[picked.id].kind !== 'armor');
  btnInvDrop.disabled = !picked;

  renderCrafting();
}

function openCraftModal(defaultTab = 'inv') {
  unlockPointer();
  pauseOverlay.classList.add('hidden');
  invSelectedIdx = null;
  setInvTab(defaultTab);
  renderInventoryModal();
  craftModal.classList.remove('hidden');
}

function closeCraftModal() {
  invSelectedIdx = null;
  craftModal.classList.add('hidden');
  if (isMobile && !inMainMenu && !player.dead) lockPointer();
}

document.getElementById('btn-craft').addEventListener('click', () => openCraftModal('inv'));
document.getElementById('btn-craft-close').addEventListener('click', closeCraftModal);

// --- Furnace & Chest Modals ---
const furnaceModal = document.getElementById('furnace-modal');
const furnaceListEl = document.getElementById('furnace-list');
const furnaceFuelInfoEl = document.getElementById('furnace-fuel-info');
const chestModal = document.getElementById('chest-modal');
const chestGridEl = document.getElementById('chest-grid');
const chestPlayerGridEl = document.getElementById('chest-player-grid');
let activeChestKey = null;

function findFuelOption() {
  if (countItem('coal') >= 1) return { id: 'coal', need: 1, label: '석탄 1개' };
  if (countItem('plank') >= 2) return { id: 'plank', need: 2, label: '판자 2개' };
  if (countItem('log') >= 1) return { id: 'log', need: 1, label: '원목 1개' };
  if (countItem('birch_log') >= 1) return { id: 'birch_log', need: 1, label: '자작나무 1개' };
  if (countItem('acacia_log') >= 1) return { id: 'acacia_log', need: 1, label: '아카시아 1개' };
  if (countItem('jungle_log') >= 1) return { id: 'jungle_log', need: 1, label: '정글 원목 1개' };
  return null;
}

function renderFurnaceModal() {
  const fuel = findFuelOption();
  furnaceFuelInfoEl.textContent = fuel
    ? `사용 가능한 연료: ${fuel.label} (보유 석탄 ${countItem('coal')} · 판자 ${countItem('plank')})`
    : '연료가 부족합니다! 석탄 1개 또는 판자 2개를 준비해 주세요.';

  furnaceListEl.innerHTML = '';
  for (const r of SMELT_RECIPES) {
    const inDef = ITEM_DEFS[r.inId];
    const outDef = ITEM_DEFS[r.outId];
    const haveIn = countItem(r.inId);
    const canSmelt = Boolean(fuel && haveIn >= r.inCount);

    const row = document.createElement('div');
    row.className = `craft-row${canSmelt ? ' craftable' : ''}`;
    row.innerHTML = `
      <div class="craft-info">
        <strong>${itemIconImg(r.outId, 'craft-icon')}${outDef.name} ×${r.outCount} <span class="furnace-badge">제련</span></strong>
        <div class="cost-row">
          <span class="cost-chip ${haveIn >= r.inCount ? 'ok' : 'lack'}">${inDef.name} ${haveIn}/${r.inCount}</span>
          <span class="cost-chip ${fuel ? 'ok' : 'lack'}">연료 ${fuel ? '준비됨' : '부족'}</span>
          <small style="color:#94a3b8">${r.note}</small>
        </div>
      </div>
      <button class="${canSmelt ? 'primary' : ''}" ${canSmelt ? '' : 'disabled'}>제련</button>
    `;
    row.querySelector('button').addEventListener('click', () => {
      const f = findFuelOption();
      if (!f || countItem(r.inId) < r.inCount) return;
      consumeItem(r.inId, r.inCount);
      consumeItem(f.id, f.need);
      addItem(r.outId, r.outCount);
      playSfx('smelt');
      renderFurnaceModal();
      showToast(`🔥 ${outDef.name} 제련 완료!`);
    });
    furnaceListEl.appendChild(row);
  }
}

function openFurnaceModal() {
  unlockPointer();
  pauseOverlay.classList.add('hidden');
  renderFurnaceModal();
  furnaceModal.classList.remove('hidden');
  playSfx('chest');
}

function closeFurnaceModal() {
  furnaceModal.classList.add('hidden');
  if (isMobile && !inMainMenu && !player.dead) lockPointer();
}

function getChestSlots(key) {
  if (!chestData.has(key)) chestData.set(key, Array(18).fill(null));
  return chestData.get(key);
}

function moveSlotIntoContainer(srcArr, srcIdx, dstArr) {
  const item = srcArr[srcIdx];
  if (!item) return false;
  const maxStack = (ITEM_DEFS[item.id]?.kind === 'tool' || ITEM_DEFS[item.id]?.kind === 'armor') ? 1 : MAX_STACK;
  let rem = item.count;
  if (maxStack > 1) {
    for (let i = 0; i < dstArr.length && rem > 0; i++) {
      if (dstArr[i]?.id === item.id && dstArr[i].count < maxStack) {
        const add = Math.min(maxStack - dstArr[i].count, rem);
        dstArr[i].count += add;
        rem -= add;
      }
    }
  }
  for (let i = 0; i < dstArr.length && rem > 0; i++) {
    if (!dstArr[i]) {
      const add = Math.min(maxStack, rem);
      dstArr[i] = { id: item.id, count: add };
      rem -= add;
    }
  }
  if (rem === item.count) return false;
  if (rem <= 0) srcArr[srcIdx] = null;
  else item.count = rem;
  return true;
}

function makeTransferSlotEl(slot, onClick) {
  const div = document.createElement('div');
  div.className = 'slot inv-slot';
  if (slot && ITEM_DEFS[slot.id]) {
    const def = ITEM_DEFS[slot.id];
    let inner = itemIconImg(slot.id, 'slot-swatch');
    if (slot.count > 1) inner += `<span class="slot-count">${slot.count}</span>`;
    div.innerHTML = inner;
    div.title = def.name;
  }
  div.addEventListener('click', onClick);
  return div;
}

function renderChestModal() {
  if (!activeChestKey) return;
  const slots = getChestSlots(activeChestKey);
  chestGridEl.innerHTML = '';
  for (let i = 0; i < 18; i++) {
    chestGridEl.appendChild(makeTransferSlotEl(slots[i], () => {
      if (moveSlotIntoContainer(slots, i, inventory)) {
        playSfx('place', 'wood');
        mp.sendChestSync(activeChestKey, slots);
        renderHotbar();
        renderChestModal();
      }
    }));
  }
  chestPlayerGridEl.innerHTML = '';
  for (let i = 0; i < INV_SIZE; i++) {
    chestPlayerGridEl.appendChild(makeTransferSlotEl(inventory[i], () => {
      if (moveSlotIntoContainer(inventory, i, slots)) {
        playSfx('place', 'wood');
        mp.sendChestSync(activeChestKey, slots);
        renderHotbar();
        renderChestModal();
      }
    }));
  }
}

function openChestModal(key) {
  activeChestKey = key;
  unlockPointer();
  pauseOverlay.classList.add('hidden');
  renderChestModal();
  chestModal.classList.remove('hidden');
  playSfx('chest');
}

function closeChestModal() {
  activeChestKey = null;
  chestModal.classList.add('hidden');
  if (isMobile && !inMainMenu && !player.dead) lockPointer();
}

document.getElementById('btn-furnace-close').addEventListener('click', closeFurnaceModal);
document.getElementById('btn-chest-close').addEventListener('click', closeChestModal);

// --- Animals (Pig, Cow) & Hostile Mobs (Zombie, Skeleton + Arrows, Creeper + Explosion) ---
const mobs = [];
const projectiles = [];
let mobSpawnTimer = 0;
let nextMobId = 1;

function isHostileMob(kind) {
  return kind === 'zombie' || kind === 'skeleton' || kind === 'creeper';
}

function spawnMob(kind) {
  if (inMainMenu || mp.isGuest) return;
  const angle = Math.random() * Math.PI * 2;
  const dist = 11 + Math.random() * 14;
  const x = Math.round(player.pos.x + Math.cos(angle) * dist);
  const z = Math.round(player.pos.z + Math.sin(angle) * dist);
  const y = surfaceHeightAt(x, z) - 0.5;
  if (y <= SEA_LEVEL + 0.4) return;

  const mesh = createMobMesh(kind);
  mesh.position.set(x, y, z);
  const maxHp = kind === 'zombie' ? 16 : kind === 'skeleton' ? 14 : kind === 'creeper' ? 14 : kind === 'cow' ? 12 : 10;
  const mob = {
    id: nextMobId++,
    kind,
    mesh,
    pos: new THREE.Vector3(x, y, z),
    targetPos: new THREE.Vector3(x, y, z),
    hp: maxHp,
    maxHp,
    hurtFlash: 0,
    vy: 0,
    attackCd: 0,
    fuseTimer: 0,
    fuseSoundPlayed: false,
    wanderAngle: Math.random() * Math.PI * 2,
    wanderTimer: 2 + Math.random() * 3,
    fleeTimer: 0,
  };
  mesh.traverse((child) => { child.userData.mob = mob; });
  scene.add(mesh);
  mobs.push(mob);
  return mob;
}

function spawnMobAt(kind, x, z) {
  if (inMainMenu || mp.isGuest) return null;
  const y = floorHeightBelow(Math.round(x), player.pos.y + 4, Math.round(z)) - 0.5;
  const mesh = createMobMesh(kind);
  mesh.position.set(x, y, z);
  const maxHp = kind === 'cow' ? 12 : 10;
  const mob = {
    id: nextMobId++,
    kind,
    mesh,
    pos: new THREE.Vector3(x, y, z),
    targetPos: new THREE.Vector3(x, y, z),
    hp: maxHp,
    maxHp,
    hurtFlash: 0,
    vy: 0,
    attackCd: 0,
    fuseTimer: 0,
    fuseSoundPlayed: false,
    wanderAngle: Math.random() * Math.PI * 2,
    wanderTimer: 2 + Math.random() * 3,
    fleeTimer: 0,
    loveTimer: 0,
  };
  mesh.traverse((child) => { child.userData.mob = mob; });
  scene.add(mesh);
  mobs.push(mob);
  return mob;
}

function clearMobs() {
  for (const m of mobs) scene.remove(m.mesh);
  mobs.length = 0;
  for (const p of projectiles) scene.remove(p.mesh);
  projectiles.length = 0;
}

const arrowGeo = new THREE.BoxGeometry(0.08, 0.08, 0.55);
const arrowMat = new THREE.MeshLambertMaterial({ color: '#e2e8f0' });

function spawnSkeletonArrow(mob) {
  const origin = new THREE.Vector3(mob.pos.x, mob.pos.y + 1.35, mob.pos.z);
  const target = new THREE.Vector3(player.pos.x, player.pos.y + 1.1, player.pos.z);
  const dir = target.sub(origin).normalize();
  const mesh = new THREE.Mesh(arrowGeo, arrowMat);
  mesh.position.copy(origin);
  mesh.lookAt(origin.clone().add(dir));
  scene.add(mesh);
  projectiles.push({ mesh, pos: origin, vel: dir.multiplyScalar(14.5), life: 2.8, fromPlayer: false, damage: 3 });
  playSfx('bow');
}

function firePlayerArrow() {
  if (countItem('arrow') < 1) {
    showToast('🏹 화살이 부족합니다! 제작대에서 화살을 만들어주세요.');
    return false;
  }
  consumeItem('arrow', 1);
  damageSelectedTool(1);
  const dir = new THREE.Vector3();
  camera.getWorldDirection(dir).normalize();
  const origin = camera.position.clone().addScaledVector(dir, 0.7);
  const mesh = new THREE.Mesh(arrowGeo, arrowMat);
  mesh.position.copy(origin);
  mesh.lookAt(origin.clone().add(dir));
  scene.add(mesh);
  projectiles.push({ mesh, pos: origin, vel: dir.multiplyScalar(23.5), life: 3.2, fromPlayer: true, damage: 9 });
  playSfx('bow');
  swingTimer = 0.2;
  return true;
}

function explodeCreeper(mob) {
  playSfx('explode');
  spawnParticles(mob.pos.x, mob.pos.y + 1, mob.pos.z, '#f97316', 18);
  spawnParticles(mob.pos.x, mob.pos.y + 1, mob.pos.z, '#e2e8f0', 14);

  const cx = Math.round(mob.pos.x), cy = Math.round(mob.pos.y), cz = Math.round(mob.pos.z);
  for (let dx = -2; dx <= 2; dx++) {
    for (let dy = -1; dy <= 2; dy++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (dx * dx + dy * dy + dz * dz <= 5) {
          removeBlock(cx + dx, cy + dy, cz + dz, { withSound: false, broadcast: true });
        }
      }
    }
  }

  const dist = player.pos.distanceTo(mob.pos);
  if (dist < 5.5 && !player.dead) {
    const dmg = Math.max(2, Math.round((1 - dist / 5.8) * 12));
    hurtPlayer(dmg, '크리퍼 폭발에 휘말렸습니다.');
  }

  scene.remove(mob.mesh);
  const idx = mobs.indexOf(mob);
  if (idx !== -1) mobs.splice(idx, 1);
}

function updateProjectiles(dt) {
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i];
    p.life -= dt;
    p.vel.y -= (p.fromPlayer ? 9.5 : 4.5) * dt;
    p.pos.addScaledVector(p.vel, dt);
    p.mesh.position.copy(p.pos);
    p.mesh.lookAt(p.pos.clone().add(p.vel));

    if (p.fromPlayer) {
      let hitMob = null;
      for (const m of mobs) {
        if (Math.hypot(p.pos.x - m.pos.x, p.pos.z - m.pos.z) < 0.72 && p.pos.y >= m.pos.y - 0.1 && p.pos.y <= m.pos.y + 1.85) {
          hitMob = m;
          break;
        }
      }
      if (hitMob) {
        const dmg = p.damage || 9;
        playSfx('hit');
        spawnParticles(p.pos.x, p.pos.y, p.pos.z, '#ef4444', 8);
        if (mp.isGuest) {
          mp.sendMobHit(hitMob.id, dmg);
        } else {
          hitMob.hp -= dmg;
          hitMob.hurtFlash = 0.25;
          const kbX = p.vel.x, kbZ = p.vel.z;
          const kbLen = Math.hypot(kbX, kbZ) || 1;
          for (let s = 0; s < 4; s++) {
            tryMoveMob(hitMob, (kbX / kbLen) * 0.22, (kbZ / kbLen) * 0.22);
          }
          if (hitMob.hp <= 0) killMobAndDrop(hitMob);
        }
        scene.remove(p.mesh);
        projectiles.splice(i, 1);
        continue;
      }
    } else {
      const hitPlayer =
        !player.dead &&
        Math.hypot(p.pos.x - player.pos.x, p.pos.z - player.pos.z) < 0.65 &&
        p.pos.y >= player.pos.y &&
        p.pos.y <= player.pos.y + player.height;
      if (hitPlayer) {
        hurtPlayer(p.damage || 3, '스켈레톤의 화살에 맞았습니다.');
        scene.remove(p.mesh);
        projectiles.splice(i, 1);
        continue;
      }
    }

    const hitSolid = isSolidBlock(Math.round(p.pos.x), Math.round(p.pos.y), Math.round(p.pos.z));
    if (hitSolid || p.life <= 0) {
      scene.remove(p.mesh);
      projectiles.splice(i, 1);
    }
  }
}

function spawnMobLootDrop(x, y, z, id, count) {
  dropSystem.spawn(x, y, z, id, count, blockMaterials, ITEM_DEFS, itemTextures);
  if (mp.isHost) mp.sendItemDrop(x, y, z, id, count);
}

function killMobAndDrop(mob) {
  spawnParticles(mob.pos.x, mob.pos.y + 0.8, mob.pos.z, isHostileMob(mob.kind) ? '#ef4444' : '#f9a8d4', 12);
  const mx = mob.pos.x, my = mob.pos.y, mz = mob.pos.z;
  scene.remove(mob.mesh);
  const idx = mobs.indexOf(mob);
  if (idx !== -1) mobs.splice(idx, 1);

  if (mob.kind === 'zombie') {
    spawnMobLootDrop(mx, my, mz, 'raw_meat', 1);
  } else if (mob.kind === 'skeleton') {
    spawnMobLootDrop(mx, my, mz, 'bone', 1);
    spawnMobLootDrop(mx + 0.3, my, mz, 'arrow', 2);
  } else if (mob.kind === 'creeper') {
    spawnMobLootDrop(mx, my, mz, 'gunpowder', 2);
    showToast('크리퍼 처치! 💥 화약 드롭');
  } else {
    spawnMobLootDrop(mx, my, mz, 'raw_meat', 2);
  }
}

function mobOverlapsSolid(mx, my, mz, halfW = 0.34, height = 1.65) {
  const minX = Math.floor(mx - halfW + 0.5);
  const maxX = Math.floor(mx + halfW + 0.5);
  const minY = Math.floor(my + 0.5);
  const maxY = Math.floor(my + height - 0.05 + 0.5);
  const minZ = Math.floor(mz - halfW + 0.5);
  const maxZ = Math.floor(mz + halfW + 0.5);
  for (let x = minX; x <= maxX; x++) {
    for (let y = minY; y <= maxY; y++) {
      for (let z = minZ; z <= maxZ; z++) {
        if (isSolidBlock(x, y, z)) return true;
      }
    }
  }
  return false;
}

function tryMoveMob(m, nx, nz, avoidWater = false) {
  const mobH = (m.kind === 'pig' || m.kind === 'cow') ? 1.1 : 1.75;
  const ty = floorHeightBelow(Math.round(nx), m.pos.y + 1.1, Math.round(nz)) - 0.5;
  if (avoidWater && ty <= SEA_LEVEL + 0.4) return;
  if (ty > m.pos.y + 1.1) return;
  if (getBlock(Math.round(nx), Math.floor(m.pos.y + 0.5), Math.round(nz)) === 'fence') return;
  const checkY = Math.max(m.pos.y, ty) + 0.05;
  if (!mobOverlapsSolid(nx, checkY, m.pos.z, 0.34, mobH)) m.pos.x = nx;
  if (!mobOverlapsSolid(m.pos.x, checkY, nz, 0.34, mobH)) m.pos.z = nz;
}

function hitMob(mob) {
  const slot = inventory[selectedSlot];
  const dmg = (slot && ITEM_DEFS[slot.id]?.damage) || 2;
  playSfx('hit');
  spawnParticles(mob.pos.x, mob.pos.y + 0.8, mob.pos.z, '#ef4444', 6);

  if (mp.isGuest) {
    mp.sendMobHit(mob.id, dmg);
    return;
  }

  damageSelectedTool(1);
  mob.hp -= dmg;
  mob.hurtFlash = 0.18;
  mob.mesh.traverse((ch) => {
    if (ch.isMesh && ch.material?.emissive) ch.material.emissive.set('#dc2626');
  });
  if (mob.mesh.userData.hpBar) {
    mob.mesh.userData.hpBar.visible = true;
    const ratio = Math.max(0.01, mob.hp / (mob.maxHp || 14));
    mob.mesh.userData.hpFill.scale.x = ratio;
    mob.mesh.userData.hpFillMat.color.set(ratio > 0.5 ? '#22c55e' : ratio > 0.25 ? '#facc15' : '#ef4444');
  }
  const kb = mob.pos.clone().sub(player.pos);
  kb.y = 0;
  if (kb.lengthSq() > 0.001) kb.normalize();
  const kbSteps = 4;
  const stepDist = 0.85 / kbSteps;
  const mobH = (mob.kind === 'pig' || mob.kind === 'cow') ? 1.1 : 1.75;
  for (let s = 0; s < kbSteps; s++) {
    const nx = mob.pos.x + kb.x * stepDist;
    if (!mobOverlapsSolid(nx, mob.pos.y + 0.15, mob.pos.z, 0.34, mobH)) mob.pos.x = nx;
    const nz = mob.pos.z + kb.z * stepDist;
    if (!mobOverlapsSolid(mob.pos.x, mob.pos.y + 0.15, nz, 0.34, mobH)) mob.pos.z = nz;
  }
  mob.vy = 4.5;
  if (!isHostileMob(mob.kind)) mob.fleeTimer = 3.0;

  if (mob.hp <= 0) killMobAndDrop(mob);
}

function applyRemoteMobHit(mobId, dmg) {
  const mob = mobs.find((m) => m.id === mobId);
  if (!mob) return;
  mob.hp -= dmg || 3;
  mob.vy = 4.0;
  mob.hurtFlash = 0.18;
  mob.mesh.traverse((ch) => {
    if (ch.isMesh && ch.material?.emissive) ch.material.emissive.set('#dc2626');
  });
  if (mob.mesh.userData.hpBar) {
    mob.mesh.userData.hpBar.visible = true;
    const ratio = Math.max(0.01, mob.hp / (mob.maxHp || 14));
    mob.mesh.userData.hpFill.scale.x = ratio;
    mob.mesh.userData.hpFillMat.color.set(ratio > 0.5 ? '#22c55e' : ratio > 0.25 ? '#facc15' : '#ef4444');
  }
  spawnParticles(mob.pos.x, mob.pos.y + 0.9, mob.pos.z, '#ef4444', 6);
  if (!isHostileMob(mob.kind)) mob.fleeTimer = 3.0;
  if (mob.hp <= 0) killMobAndDrop(mob);
}

function applyMobsSyncFromHost(list) {
  const seen = new Set();
  for (const data of list) {
    seen.add(data.id);
    let m = mobs.find((x) => x.id === data.id);
    if (!m) {
      const mesh = createMobMesh(data.kind || 'zombie');
      mesh.position.set(data.x, data.y, data.z);
      m = {
        id: data.id,
        kind: data.kind || 'zombie',
        mesh,
        pos: new THREE.Vector3(data.x, data.y, data.z),
        targetPos: new THREE.Vector3(data.x, data.y, data.z),
        targetYaw: data.yaw || 0,
        hp: data.hp || 10,
      };
      mesh.traverse((child) => { child.userData.mob = m; });
      scene.add(mesh);
      mobs.push(m);
    } else {
      m.targetPos.set(data.x, data.y, data.z);
      m.targetYaw = data.yaw || 0;
      m.hp = data.hp;
    }
  }
  for (let i = mobs.length - 1; i >= 0; i--) {
    if (!seen.has(mobs[i].id)) {
      scene.remove(mobs[i].mesh);
      mobs.splice(i, 1);
    }
  }
}

function updateMobs(dt, isNight) {
  if (inMainMenu) return;

  if (mp.isGuest) {
    const alpha = Math.min(1, dt * 12);
    for (const m of mobs) {
      m.pos.lerp(m.targetPos, alpha);
      m.mesh.position.copy(m.pos);
      m.mesh.rotation.y = m.targetYaw || 0;
    }
    return;
  }

  mobSpawnTimer += dt;
  const spawnInterval = isNight ? 5.5 : 8.5;
  if (mobSpawnTimer >= spawnInterval) {
    mobSpawnTimer = 0;
    const hostileCount = mobs.filter((m) => isHostileMob(m.kind)).length;
    const passiveCount = mobs.length - hostileCount;
    if (isNight && hostileCount < 5) {
      const r = Math.random();
      spawnMob(r < 0.30 ? 'creeper' : r < 0.62 ? 'skeleton' : 'zombie');
    } else if (!isNight && passiveCount < 4) {
      spawnMob(Math.random() < 0.5 ? 'pig' : 'cow');
    }
  }

  for (let i = mobs.length - 1; i >= 0; i--) {
    const m = mobs[i];
    m.attackCd = Math.max(0, m.attackCd - dt);
    const dx = player.pos.x - m.pos.x;
    const dz = player.pos.z - m.pos.z;
    const dist = Math.hypot(dx, dz);

    if (dist > 46) {
      scene.remove(m.mesh);
      mobs.splice(i, 1);
      continue;
    }

    if (isHostileMob(m.kind)) {
      if (m.kind === 'creeper') {
        if (dist < 3.2 && !player.dead) {
          if (!m.fuseSoundPlayed) {
            playSfx('fuse');
            m.fuseSoundPlayed = true;
          }
          m.fuseTimer += dt;
          const flash = Math.floor(m.fuseTimer * 10) % 2 === 0;
          if (m.mesh.userData.creeperMat) {
            m.mesh.userData.creeperMat.color.set(flash ? '#ffffff' : '#22c55e');
          }
          const sc = 1 + m.fuseTimer * 0.14;
          m.mesh.scale.set(sc, 1 + m.fuseTimer * 0.06, sc);
          if (m.fuseTimer >= 1.5) {
            explodeCreeper(m);
            continue;
          }
        } else {
          if (dist > 5.5 && m.fuseTimer > 0) {
            m.fuseTimer = 0;
            m.fuseSoundPlayed = false;
            m.mesh.scale.set(1, 1, 1);
            if (m.mesh.userData.creeperMat) m.mesh.userData.creeperMat.color.set('#22c55e');
          }
          if (dist > 1.2 && dist < 24) {
            const nx = m.pos.x + (dx / dist) * 2.2 * dt;
            const nz = m.pos.z + (dz / dist) * 2.2 * dt;
            tryMoveMob(m, nx, nz, false);
            m.mesh.rotation.y = Math.atan2(-dx, -dz);
          }
        }
      } else if (m.kind === 'skeleton') {
        if (dist < 26) {
          m.mesh.rotation.y = Math.atan2(-dx, -dz);
          if (dist > 9.5) {
            const nx = m.pos.x + (dx / dist) * 2.1 * dt;
            const nz = m.pos.z + (dz / dist) * 2.1 * dt;
            tryMoveMob(m, nx, nz, false);
          } else if (dist < 14 && m.attackCd <= 0 && !player.dead) {
            m.attackCd = 2.2;
            spawnSkeletonArrow(m);
          }
        }
      } else {
        if (dist > 0.8 && dist < 28) {
          const speed = isNight ? 2.5 : 1.7;
          const nx = m.pos.x + (dx / dist) * speed * dt;
          const nz = m.pos.z + (dz / dist) * speed * dt;
          tryMoveMob(m, nx, nz, false);
          m.mesh.rotation.y = Math.atan2(-dx, -dz);
        }
        if (dist < 1.25 && Math.abs(player.pos.y - m.pos.y) < 1.5 && m.attackCd <= 0 && !player.dead) {
          m.attackCd = 1.1;
          hurtPlayer(3, '좀비에게 당했습니다.');
        }
      }
    } else {
      m.wanderTimer -= dt;
      if (m.loveTimer > 0) m.loveTimer = Math.max(0, m.loveTimer - dt);
      const holdingWheat = inventory[selectedSlot]?.id === 'wheat';
      if (m.fleeTimer > 0) {
        m.fleeTimer -= dt;
        const speed = 3.2;
        const nx = m.pos.x - (dx / Math.max(0.1, dist)) * speed * dt;
        const nz = m.pos.z - (dz / Math.max(0.1, dist)) * speed * dt;
        tryMoveMob(m, nx, nz, false);
        m.mesh.rotation.y = Math.atan2(dx, dz);
      } else if (holdingWheat && dist > 1.9 && dist < 13 && !player.dead) {
        const speed = 1.9;
        const nx = m.pos.x + (dx / dist) * speed * dt;
        const nz = m.pos.z + (dz / dist) * speed * dt;
        tryMoveMob(m, nx, nz, false);
        m.mesh.rotation.y = Math.atan2(-dx, -dz);
      } else {
        if (m.wanderTimer <= 0) {
          m.wanderTimer = 2.5 + Math.random() * 4;
          m.wanderAngle = Math.random() * Math.PI * 2;
        }
        const vx = Math.cos(m.wanderAngle) * 1.1;
        const vz = Math.sin(m.wanderAngle) * 1.1;
        const nx = m.pos.x + vx * dt;
        const nz = m.pos.z + vz * dt;
        tryMoveMob(m, nx, nz, true);
        m.mesh.rotation.y = Math.atan2(-vx, -vz);
      }
    }

    const floorY = floorHeightBelow(Math.round(m.pos.x), m.pos.y + 0.5, Math.round(m.pos.z)) - 0.5;
    m.vy -= 22 * dt;
    m.pos.y += m.vy * dt;
    if (m.pos.y <= floorY) {
      m.pos.y = floorY;
      m.vy = 0;
    }
    if (m.hurtFlash > 0) {
      m.hurtFlash = Math.max(0, m.hurtFlash - dt);
      if (m.hurtFlash === 0) {
        m.mesh.traverse((ch) => {
          if (ch.isMesh && ch.material?.emissive) ch.material.emissive.set('#000000');
        });
      }
    }
    if (m.mesh.userData.hpBar?.visible) {
      m.mesh.userData.hpBar.lookAt(camera.position);
    }
    m.mesh.position.copy(m.pos);
  }

  mp.sendMobsSync(mobs, performance.now());
}

// --- Day / Night Cycle ---
let worldTime = 0.15;
let dayCount = 1;
const daySky = new THREE.Color('#87ceeb');
const sunsetSky = new THREE.Color('#f97316');
const nightSky = new THREE.Color('#0b1120');
const curSky = new THREE.Color();

function updateDayNight(dt) {
  if (!inMainMenu && !mp.isGuest) {
    worldTime += dt / 150;
    if (worldTime >= 1) {
      worldTime -= 1;
      dayCount++;
    }
    mp.sendTimeSync(worldTime, dayCount, performance.now(), false);
  }
  const isNight = worldTime >= 0.55 && worldTime < 0.92;
  if (worldTime < 0.45) {
    curSky.copy(daySky);
    sunLight.intensity = 0.72;
    hemiLight.intensity = 0.58;
  } else if (worldTime < 0.55) {
    const t = (worldTime - 0.45) / 0.1;
    curSky.copy(daySky).lerp(sunsetSky, t);
    sunLight.intensity = 0.72 - t * 0.44;
    hemiLight.intensity = 0.58 - t * 0.24;
  } else if (worldTime < 0.92) {
    curSky.copy(nightSky);
    sunLight.intensity = 0.22;
    hemiLight.intensity = 0.32;
  } else {
    const t = (worldTime - 0.92) / 0.08;
    curSky.copy(nightSky).lerp(daySky, t);
    sunLight.intensity = 0.22 + t * 0.50;
    hemiLight.intensity = 0.32 + t * 0.26;
  }

  scene.background.copy(curSky);
  scene.fog.color.copy(curSky);
  timeBadgeEl.innerHTML = `<img class="time-px-icon" src="${isNight ? hudIcons.moon : hudIcons.sun}" alt="" />${isNight ? '밤' : '낮'} (${dayCount}일차)`;
  if (sunLight.castShadow && !inMainMenu) {
    const sx = Math.round(player.pos.x / 2) * 2;
    const sy = Math.round(player.pos.y / 2) * 2;
    const sz = Math.round(player.pos.z / 2) * 2;
    sunLight.position.set(sx + 26, sy + 48, sz + 20);
    sunLight.target.position.set(sx, sy, sz);
  }
  return isNight;
}

// --- Collision Helpers ---
function boxOverlapsWorld(px, py, pz) {
  const minX = Math.floor(px - player.halfW + 0.5);
  const maxX = Math.floor(px + player.halfW + 0.5);
  const minY = Math.floor(py + 0.5);
  const maxY = Math.floor(py + player.height - 0.01 + 0.5);
  const minZ = Math.floor(pz - player.halfW + 0.5);
  const maxZ = Math.floor(pz + player.halfW + 0.5);

  for (let x = minX; x <= maxX; x++) {
    for (let y = minY; y <= maxY; y++) {
      for (let z = minZ; z <= maxZ; z++) {
        if (isSolidBlock(x, y, z)) return true;
      }
    }
  }
  return false;
}

function blockOverlapsPlayer(bx, by, bz) {
  return (
    player.pos.x + player.halfW > bx - 0.5 && player.pos.x - player.halfW < bx + 0.5 &&
    player.pos.y + player.height > by - 0.5 && player.pos.y < by + 0.5 &&
    player.pos.z + player.halfW > bz - 0.5 && player.pos.z - player.halfW < bz + 0.5
  );
}

// --- O(1) Voxel Raymarcher ---
const rayDir = new THREE.Vector3();
function raycastVoxel(maxDist = 5.5, includeWater = false) {
  camera.getWorldDirection(rayDir);
  const ox = camera.position.x;
  const oy = camera.position.y;
  const oz = camera.position.z;
  let prevX = Math.round(ox);
  let prevY = Math.round(oy);
  let prevZ = Math.round(oz);

  const step = 0.08;
  for (let d = 0.15; d <= maxDist; d += step) {
    const bx = Math.round(ox + rayDir.x * d);
    const by = Math.round(oy + rayDir.y * d);
    const bz = Math.round(oz + rayDir.z * d);
    if (bx === prevX && by === prevY && bz === prevZ) continue;

    const type = getBlock(bx, by, bz);
    if (type && (includeWater || type !== 'water')) {
      return {
        x: bx, y: by, z: bz, type,
        nx: prevX - bx, ny: prevY - by, nz: prevZ - bz,
      };
    }
    prevX = bx; prevY = by; prevZ = bz;
  }
  return null;
}

const mobRaycaster = new THREE.Raycaster();
const centerNdc = new THREE.Vector2(0, 0);
function getCrosshairMobHit() {
  if (mobs.length === 0) return null;
  mobRaycaster.setFromCamera(centerNdc, camera);
  mobRaycaster.far = 4.2;
  const hits = mobRaycaster.intersectObjects(mobs.map((m) => m.mesh), true);
  return hits.length > 0 ? hits[0].object.userData.mob : null;
}

// --- Mining & Placement ---
const mineBarEl = document.getElementById('mine-bar');
const mineFillEl = document.getElementById('mine-fill');
let isMining = false;
let miningKey = null;
let miningProgress = 0;

function igniteTntAt(x, y, z, broadcast = false) {
  removeBlock(x, y, z, { withSound: false, broadcast });
  const mat = new THREE.MeshLambertMaterial({ map: blockMaterials.get('tnt')?.map || null, color: '#ffffff' });
  const mesh = new THREE.Mesh(blockGeo, mat);
  mesh.position.set(x, y, z);
  scene.add(mesh);
  primedTnts.push({ x, y, z, mesh, mat, timer: 2.0 });
  playSfx('fuse');
  if (broadcast) mp.sendTntIgnite(x, y, z);
}

function handleRightClick() {
  const interactHit = raycastVoxel(5.5);
  if (interactHit) {
    if (
      interactHit.type === 'door_closed' || interactHit.type === 'door_open' ||
      interactHit.type === 'door_top_closed' || interactHit.type === 'door_top_open'
    ) {
      const isTop = interactHit.type === 'door_top_closed' || interactHit.type === 'door_top_open';
      const isClosed = interactHit.type === 'door_closed' || interactHit.type === 'door_top_closed';
      const dx = interactHit.x, by = isTop ? interactHit.y - 1 : interactHit.y, dz = interactHit.z;
      const nextBot = isClosed ? 'door_open' : 'door_closed';
      const nextTop = isClosed ? 'door_top_open' : 'door_top_closed';
      const curBot = getBlock(dx, by, dz);
      const curTop = getBlock(dx, by + 1, dz);
      if (curBot === 'door_closed' || curBot === 'door_open') {
        worldEdits.set(keyOf(dx, by, dz), nextBot);
        writeChunkBlock(dx, by, dz, nextBot);
        mp.sendBlockAdd(dx, by, dz, nextBot);
      }
      if (curTop === 'door_top_closed' || curTop === 'door_top_open') {
        worldEdits.set(keyOf(dx, by + 1, dz), nextTop);
        writeChunkBlock(dx, by + 1, dz, nextTop);
        mp.sendBlockAdd(dx, by + 1, dz, nextTop);
      }
      playSfx('place', 'wood');
      return;
    }
    if (interactHit.type === 'tnt') {
      igniteTntAt(interactHit.x, interactHit.y, interactHit.z, true);
      showToast('TNT 점화! 2초 뒤 폭발합니다!');
      return;
    }
    if (interactHit.type === 'furnace') { openFurnaceModal(); return; }
    if (interactHit.type === 'chest') { openChestModal(keyOf(interactHit.x, interactHit.y, interactHit.z)); return; }
    if (interactHit.type === 'bed' || interactHit.type === 'bed_head') {
      bedSpawn = [interactHit.x, interactHit.y + 1, interactHit.z];
      playSfx('sleep');
      if (worldTime >= 0.46 || worldTime < 0.04) {
        worldTime = 0.08;
        dayCount++;
        player.hp = Math.min(player.maxHp, player.hp + 6);
        player.hunger = Math.min(player.maxHunger, player.hunger + 4);
        renderStatusBars();
        mp.sendTimeSync(worldTime, dayCount, performance.now(), true);
        showToast('🛏️ 푹 자고 아침이 되었습니다! (체력 +6 · 허기 +4 · 리스폰 저장)');
      } else {
        showToast('🛏️ 리스폰 지점이 침대로 설정되었습니다! (해질녘·밤에 우클릭하면 취침)');
      }
      return;
    }
  }

  const slot = inventory[selectedSlot];
  if (!slot) return;
  const def = ITEM_DEFS[slot.id];

  if (def.kind === 'armor') {
    const prev = player.armor;
    player.armor = slot.id;
    consumeSelectedSlot(1);
    if (prev) addItem(prev, 1);
    playSfx('chest');
    renderStatusBars();
    showToast(`🛡️ ${def.name} 장착 완료! (받는 피해 ${Math.round(def.defense * 100)}% 감소)`);
    return;
  }

  if (slot.id === 'bow') {
    firePlayerArrow();
    return;
  }

  if (slot.id === 'bucket') {
    const wHit = raycastVoxel(5.5, true);
    if (wHit && wHit.type === 'water') {
      removeBlock(wHit.x, wHit.y, wHit.z, { withSound: true, broadcast: true, allowWater: true });
      inventory[selectedSlot] = { id: 'water_bucket', count: 1 };
      renderHotbar();
      showToast('💧 물을 양동이에 담았습니다!');
    } else {
      showToast('물 블록을 조준하고 우클릭하면 물을 담을 수 있습니다.');
    }
    return;
  }

  if (slot.id === 'water_bucket') {
    const hit = raycastVoxel(5.5, false);
    if (!hit) return;
    const tx = hit.x + hit.nx;
    const ty = hit.y + hit.ny;
    const tz = hit.z + hit.nz;
    if (setBlock(tx, ty, tz, 'water', { checkGravity: false, withSound: true, broadcast: true })) {
      inventory[selectedSlot] = { id: 'bucket', count: 1 };
      renderHotbar();
      swingTimer = 0.16;
      showToast('💧 물을 설치했습니다!');
    }
    return;
  }

  if (slot.id === 'wheat') {
    // Feed nearby passive mob (cow / pig) to breed!
    const lookDir = new THREE.Vector3();
    camera.getWorldDirection(lookDir);
    let targetMob = null, bestDist = 4.6;
    for (const m of mobs) {
      if (isHostileMob(m.kind)) continue;
      const toMob = new THREE.Vector3(m.pos.x - camera.position.x, (m.pos.y + 0.7) - camera.position.y, m.pos.z - camera.position.z);
      const d = toMob.length();
      if (d < bestDist && toMob.normalize().dot(lookDir) > 0.86) {
        bestDist = d;
        targetMob = m;
      }
    }
    if (targetMob) {
      consumeSelectedSlot(1);
      playSfx('eat');
      swingTimer = 0.16;
      targetMob.loveTimer = 25;
      spawnParticles(targetMob.pos.x, targetMob.pos.y + 1.1, targetMob.pos.z, '#f43f5e', 10);
      const mate = mobs.find((o) => o !== targetMob && o.kind === targetMob.kind && o.loveTimer > 0 && o.pos.distanceTo(targetMob.pos) < 8);
      if (mate && mobs.length < 18) {
        targetMob.loveTimer = 0;
        mate.loveTimer = 0;
        const bx = (targetMob.pos.x + mate.pos.x) * 0.5;
        const bz = (targetMob.pos.z + mate.pos.z) * 0.5;
        spawnMobAt(targetMob.kind, bx, bz);
        spawnParticles(bx, targetMob.pos.y + 1.0, bz, '#fb7185', 14);
        showToast(targetMob.kind === 'cow' ? '🐮 아기 소가 태어났습니다!' : '🐷 아기 돼지가 태어났습니다!');
      } else {
        showToast('❤️ 먹이를 주었습니다! 근처 같은 동물에게도 밀을 주면 번식합니다.');
      }
      return;
    }
  }

  if (def.toolType === 'hoe') {
    const hit = raycastVoxel(5.5);
    if (hit && (hit.type === 'grass' || hit.type === 'dirt' || hit.type === 'savanna_grass' || hit.type === 'jungle_grass')) {
      if (!getBlock(hit.x, hit.y + 1, hit.z)) {
        worldEdits.set(keyOf(hit.x, hit.y, hit.z), 'farmland');
        writeChunkBlock(hit.x, hit.y, hit.z, 'farmland');
        mp.sendBlockAdd(hit.x, hit.y, hit.z, 'farmland');
        damageSelectedTool(1);
        playSfx('place', 'dirt');
        spawnParticles(hit.x, hit.y + 0.6, hit.z, '#5a381b', 6);
        swingTimer = 0.16;
        return;
      }
    }
    showToast('잔디나 흙 블록 위를 우클릭해 경작지로 갈아주세요.');
    return;
  }

  if (slot.id === 'wheat_seeds') {
    const hit = raycastVoxel(5.5);
    if (hit && hit.type === 'farmland' && !getBlock(hit.x, hit.y + 1, hit.z)) {
      if (setBlock(hit.x, hit.y + 1, hit.z, 'wheat_0', { checkGravity: false, withSound: true, broadcast: true })) {
        consumeSelectedSlot(1);
        swingTimer = 0.16;
      }
    } else {
      showToast('호미로 간 경작지 위에 밀 씨앗을 심어주세요.');
    }
    return;
  }

  if (slot.id === 'bonemeal') {
    const hit = raycastVoxel(5.5);
    if (hit && (hit.type === 'wheat_0' || hit.type === 'wheat_1')) {
      const nextStage = hit.type === 'wheat_0' ? 'wheat_1' : 'wheat_2';
      worldEdits.set(keyOf(hit.x, hit.y, hit.z), nextStage);
      writeChunkBlock(hit.x, hit.y, hit.z, nextStage);
      mp.sendBlockAdd(hit.x, hit.y, hit.z, nextStage);
      consumeSelectedSlot(1);
      playSfx('place', 'dirt');
      spawnParticles(hit.x, hit.y + 0.5, hit.z, '#facc15', 10);
      swingTimer = 0.16;
      showToast(nextStage === 'wheat_2' ? '🌾 밀이 완전히 익었습니다!' : '🌱 밀이 쑥쑥 자랐습니다!');
      return;
    }
    if (!hit || (hit.type !== 'grass' && hit.type !== 'savanna_grass' && hit.type !== 'jungle_grass')) {
      showToast('잔디 블록이나 밀 작물에 사용해 주세요.');
      return;
    }
    consumeSelectedSlot(1);
    playSfx('place', 'dirt');
    spawnParticles(hit.x, hit.y + 1, hit.z, '#4ade80', 10);
    if (Math.random() < 0.25 && !getBlock(hit.x, hit.y + 1, hit.z) && !getBlock(hit.x, hit.y + 4, hit.z)) {
      for (let dy = 1; dy <= 4; dy++) setBlock(hit.x, hit.y + dy, hit.z, 'log', { checkGravity: false, broadcast: true });
      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
          for (let ly = 4; ly <= 5; ly++) {
            if (dx === 0 && dz === 0 && ly === 4) continue;
            if (!getBlock(hit.x + dx, hit.y + ly, hit.z + dz)) {
              setBlock(hit.x + dx, hit.y + ly, hit.z + dz, 'leaves', { checkGravity: false, broadcast: true });
            }
          }
        }
      }
      showToast('뼛가루로 나무가 자랐습니다!');
    } else {
      for (let dx = -2; dx <= 2; dx++) {
        for (let dz = -2; dz <= 2; dz++) {
          if (Math.random() > 0.45) continue;
          const gx = hit.x + dx, gz = hit.z + dz;
          const gy = floorHeightBelow(gx, hit.y + 2, gz) - 1;
          const gType = getBlock(gx, gy, gz);
          if ((gType === 'grass' || gType === 'savanna_grass' || gType === 'jungle_grass') && !getBlock(gx, gy + 1, gz)) {
            setBlock(gx, gy + 1, gz, Math.random() < 0.35 ? 'flower' : 'tall_grass', { checkGravity: false, broadcast: true });
          }
        }
      }
    }
    return;
  }

  if (def.kind === 'food') {
    if (player.hunger < player.maxHunger || player.hp < player.maxHp) {
      player.hunger = Math.min(player.maxHunger, player.hunger + def.hunger);
      player.hp = Math.min(player.maxHp, player.hp + def.heal);
      consumeSelectedSlot(1);
      playSfx('eat');
      renderStatusBars();
      showToast(`${def.name} 섭취! 허기/체력 회복`);
    }
    return;
  }

  if (def.kind === 'block') {
    const hit = raycastVoxel(5.5);
    if (!hit) return;
    const tx = hit.x + hit.nx;
    const ty = hit.y + hit.ny;
    const tz = hit.z + hit.nz;
    if (def.block === 'door_closed') {
      const topExist = getBlock(tx, ty + 1, tz);
      if (topExist && topExist !== 'water' && !BLOCK_DEFS[topExist]?.cross) {
        showToast('문은 위쪽으로 2칸 높이가 필요합니다.');
        return;
      }
      if (blockOverlapsPlayer(tx, ty, tz) || blockOverlapsPlayer(tx, ty + 1, tz)) return;
      if (setBlock(tx, ty, tz, 'door_closed', { checkGravity: false, withSound: true, broadcast: true })) {
        setBlock(tx, ty + 1, tz, 'door_top_closed', { checkGravity: false, withSound: false, broadcast: true });
        consumeSelectedSlot(1);
        swingTimer = 0.16;
      }
      return;
    }
    if (def.block === 'bed') {
      const sinY = -Math.sin(yaw), cosY = -Math.cos(yaw);
      let fx = 0, fz = 0;
      if (Math.abs(sinY) >= Math.abs(cosY)) fx = sinY >= 0 ? 1 : -1;
      else fz = cosY >= 0 ? 1 : -1;
      const hx = tx + fx, hz = tz + fz;
      const headExist = getBlock(hx, ty, hz);
      if (headExist && headExist !== 'water' && !BLOCK_DEFS[headExist]?.cross) {
        showToast('침대는 바라보는 방향으로 2칸 공간이 필요합니다.');
        return;
      }
      if (blockOverlapsPlayer(tx, ty, tz) || blockOverlapsPlayer(hx, ty, hz)) return;
      if (setBlock(tx, ty, tz, 'bed', { checkGravity: false, withSound: true, broadcast: true })) {
        setBlock(hx, ty, hz, 'bed_head', { checkGravity: false, withSound: false, broadcast: true });
        consumeSelectedSlot(1);
        swingTimer = 0.16;
      }
      return;
    }
    if (BLOCK_DEFS[def.block]?.solid && blockOverlapsPlayer(tx, ty, tz)) return;
    if (setBlock(tx, ty, tz, def.block, { checkGravity: true, withSound: true, broadcast: true })) {
      consumeSelectedSlot(1);
      swingTimer = 0.16;
    }
  }
}

function updateMining(dt) {
  if (!isMining || !isActivePlay() || player.dead) {
    miningKey = null;
    miningProgress = 0;
    mineBarEl.classList.add('hidden');
    crackMesh.visible = false;
    return;
  }

  const hit = raycastVoxel(5.5);
  if (!hit) {
    miningKey = null;
    miningProgress = 0;
    mineBarEl.classList.add('hidden');
    crackMesh.visible = false;
    return;
  }

  const def = BLOCK_DEFS[hit.type];
  if (!def || !isFinite(def.hardness)) {
    mineBarEl.classList.add('hidden');
    crackMesh.visible = false;
    return;
  }

  const k = keyOf(hit.x, hit.y, hit.z);
  if (k !== miningKey) {
    miningKey = k;
    miningProgress = 0;
  }

  const slot = inventory[selectedSlot];
  const toolDef = slot ? ITEM_DEFS[slot.id] : null;
  const speed = def.pickaxe && toolDef?.mineSpeed ? toolDef.mineSpeed : 1.0;

  miningProgress += (dt * speed) / def.hardness;
  mineBarEl.classList.remove('hidden');
  mineFillEl.style.width = `${Math.min(100, miningProgress * 100)}%`;
  if (!def.cross) {
    crackMesh.visible = true;
    crackMesh.position.set(hit.x, hit.y, hit.z);
    const stage = Math.min(5, Math.floor(miningProgress * 6));
    if (crackMat.map !== crackTextures[stage]) {
      crackMat.map = crackTextures[stage];
      crackMat.needsUpdate = true;
    }
  } else {
    crackMesh.visible = false;
  }
  if (swingTimer <= 0) {
    swingTimer = 0.18;
    spawnParticles(hit.x, hit.y, hit.z, def.base, 2);
  }

  if (miningProgress >= 1) {
    removeBlock(hit.x, hit.y, hit.z, { withSound: true, broadcast: true });
    if (def.pickaxe) damageSelectedTool(1);
    if ((hit.type === 'leaves' || hit.type === 'snow_leaves' || hit.type === 'acacia_leaves' || hit.type === 'jungle_leaves') && Math.random() < 0.25) {
      dropSystem.spawn(hit.x, hit.y, hit.z, 'apple', 1, blockMaterials, ITEM_DEFS, itemTextures);
    } else if (hit.type === 'tall_grass') {
      if (Math.random() < 0.30) dropSystem.spawn(hit.x, hit.y, hit.z, 'wheat_seeds', 1, blockMaterials, ITEM_DEFS, itemTextures);
    } else if (hit.type === 'wheat_2') {
      dropSystem.spawn(hit.x, hit.y, hit.z, 'wheat', 1, blockMaterials, ITEM_DEFS, itemTextures);
      dropSystem.spawn(hit.x, hit.y, hit.z, 'wheat_seeds', Math.random() < 0.5 ? 2 : 1, blockMaterials, ITEM_DEFS, itemTextures);
    } else if (def.drop) {
      dropSystem.spawn(hit.x, hit.y, hit.z, def.drop, 1, blockMaterials, ITEM_DEFS, itemTextures);
    }
    player.hunger = Math.max(0, player.hunger - 0.15);
    renderStatusBars();
    miningProgress = 0;
    miningKey = null;
    mineBarEl.classList.add('hidden');
    crackMesh.visible = false;
  }
}

// --- Modals, Chat, Multiplayer Wiring ---
const pauseOverlay = document.getElementById('pause-overlay');
const crosshairWrap = document.getElementById('crosshair-wrap');
const mpBadgeEl = document.getElementById('mp-badge');
const mpModal = document.getElementById('mp-modal');
const mpNicknameInput = document.getElementById('mp-nickname');
const mpRoomInput = document.getElementById('mp-room-input');
const mpLobbyEl = document.getElementById('mp-lobby');
const mpConnectedEl = document.getElementById('mp-connected');
const mpStatusTextEl = document.getElementById('mp-status-text');
const mpRoomCodeEl = document.getElementById('mp-room-code');
const mpPeerCountEl = document.getElementById('mp-peer-count');
const mpErrorEl = document.getElementById('mp-error');
const chatLogEl = document.getElementById('chat-log');
const chatFormEl = document.getElementById('chat-form');
const chatInputEl = document.getElementById('chat-input');
const toastEl = document.getElementById('toast');

let chatOpen = false;
let toastTimer = null;

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2000);
}

function addChatMessage({ name, text, system = false }) {
  const div = document.createElement('div');
  div.className = `chat-msg${system ? ' system' : ''}`;
  if (system) div.textContent = text;
  else {
    const strong = document.createElement('strong');
    strong.textContent = `${name}:`;
    div.appendChild(strong);
    div.appendChild(document.createTextNode(text));
  }
  chatLogEl.appendChild(div);
  while (chatLogEl.children.length > 25) chatLogEl.removeChild(chatLogEl.firstChild);
  chatLogEl.scrollTop = chatLogEl.scrollHeight;
}

const isAnyModalOpen = () => !mpModal.classList.contains('hidden') || !craftModal.classList.contains('hidden') || !furnaceModal.classList.contains('hidden') || !chestModal.classList.contains('hidden');

function openChat() {
  chatOpen = true;
  unlockPointer();
  pauseOverlay.classList.add('hidden');
  chatFormEl.classList.remove('hidden');
  chatInputEl.focus();
}

function closeChat() {
  chatOpen = false;
  chatFormEl.classList.add('hidden');
  chatInputEl.value = '';
  chatInputEl.blur();
}

chatFormEl.addEventListener('submit', (e) => {
  e.preventDefault();
  if (chatInputEl.value.trim()) mp.sendChat(chatInputEl.value);
  closeChat();
  lockPointer();
});

const mp = new MultiplayerManager({
  scene,
  getWorldSyncData,
  applyWorldSyncData,
  onRemoteBlockAdd: (x, y, z, blockType) => setBlock(x, y, z, blockType, { checkGravity: true, allowReplace: true }),
  onRemoteBlockRemove: (x, y, z) => removeBlock(x, y, z),
  onTimeSync: (wt, dc) => {
    if (typeof wt === 'number') worldTime = wt;
    if (typeof dc === 'number') dayCount = dc;
  },
  onMobsSync: applyMobsSyncFromHost,
  onRemoteMobHit: applyRemoteMobHit,
  onRemoteChestSync: (key, slots) => {
    if (Array.isArray(slots)) {
      chestData.set(key, slots.slice(0, 18));
      if (activeChestKey === key && !chestModal.classList.contains('hidden')) renderChestModal();
    }
  },
  onRemoteTntIgnite: (x, y, z) => igniteTntAt(x, y, z, false),
  onRemoteItemDrop: (x, y, z, id, count) => {
    dropSystem.spawn(x, y, z, id, count, blockMaterials, ITEM_DEFS, itemTextures);
  },
  onChat: addChatMessage,
  onStatusChange: ({ connected, role, roomCode, count }) => {
    if (connected) {
      mpLobbyEl.classList.add('hidden');
      mpConnectedEl.classList.remove('hidden');
      mpStatusTextEl.textContent = role === 'host' ? '호스트 (방장)' : '게스트 (참가 중)';
      mpRoomCodeEl.textContent = roomCode;
      mpPeerCountEl.textContent = `${count}명`;
      mpBadgeEl.textContent = `멀티 #${roomCode} (${count}명)`;
      mpBadgeEl.classList.remove('hidden');
    } else {
      mpLobbyEl.classList.remove('hidden');
      mpConnectedEl.classList.add('hidden');
      mpBadgeEl.classList.add('hidden');
    }
  },
});

mpNicknameInput.value = mp.nickname;

function openMpModal() {
  unlockPointer();
  pauseOverlay.classList.add('hidden');
  mpErrorEl.classList.add('hidden');
  mpModal.classList.remove('hidden');
}

function closeMpModal() {
  mpModal.classList.add('hidden');
  if (isMobile && !inMainMenu && !player.dead) lockPointer();
}

function showMpError(msg) {
  mpErrorEl.textContent = msg;
  mpErrorEl.classList.remove('hidden');
}

document.getElementById('btn-mp').addEventListener('click', openMpModal);
document.getElementById('btn-open-mp-from-pause').addEventListener('click', openMpModal);
document.getElementById('btn-mp-close').addEventListener('click', closeMpModal);
document.getElementById('btn-host').addEventListener('click', () => {
  mpErrorEl.classList.add('hidden');
  mp.setNickname(mpNicknameInput.value);
  if (inMainMenu) {
    const seed = parseSeedInput(menuSeedInput.value);
    currentWorldId = `w-${Date.now()}`;
    currentWorldName = (menuWorldNameInput?.value || '').trim() || `멀티 월드 (${seed})`;
    loadInfiniteWorld(seed, []);
    resetStarterInventory();
    enterGameFromMenu();
  }
  mp.hostRoom(showMpError);
});
document.getElementById('btn-join').addEventListener('click', () => {
  mpErrorEl.classList.add('hidden');
  mp.setNickname(mpNicknameInput.value);
  mp.joinRoom(mpRoomInput.value, showMpError);
});
document.getElementById('btn-copy-link').addEventListener('click', async () => {
  if (!mp.roomCode) return;
  const url = `${window.location.origin}${window.location.pathname}?room=${mp.roomCode}`;
  try { await navigator.clipboard.writeText(url); showToast('초대 링크를 복사했습니다!'); }
  catch { showToast(`방 코드: ${mp.roomCode}`); }
});
document.getElementById('btn-copy-code').addEventListener('click', async () => {
  if (!mp.roomCode) return;
  try { await navigator.clipboard.writeText(mp.roomCode); showToast(`방 코드(${mp.roomCode}) 복사 완료!`); }
  catch { showToast(`방 코드: ${mp.roomCode}`); }
});
document.getElementById('btn-disconnect').addEventListener('click', () => {
  mp.disconnect();
  showToast('멀티플레이 연결 종료');
});

document.getElementById('btn-play').addEventListener('click', () => {
  ensureAudio();
  closeMpModal();
  closeCraftModal();
  closeFurnaceModal();
  closeChestModal();
  closeChat();
  lockPointer();
});

const btnSound = document.getElementById('btn-sound');
btnSound.addEventListener('click', () => {
  const on = toggleSoundEnabled();
  btnSound.textContent = on ? '소리: 켜짐' : '소리: 꺼짐';
});

function saveCurrentWorld(silent = false) {
  const id = WorldStore.save(currentWorldId, currentWorldName || `월드 (${worldSeed})`, {
    sync: getWorldSyncData(),
    inventory,
    pos: [player.pos.x, player.pos.y, player.pos.z],
    bedSpawn,
    armor: player.armor,
  });
  if (id) {
    currentWorldId = id;
    if (!silent) showToast('서바이벌 월드 저장 완료!');
  } else if (!silent) {
    showToast('저장 공간이 부족합니다.');
  }
}

document.getElementById('btn-save').addEventListener('click', () => saveCurrentWorld(false));

// Input listeners
const keys = new Set();

canvas.addEventListener('pointerdown', (e) => {
  ensureAudio();
  if (inMainMenu || e.pointerType === 'touch' || isMobile || player.dead) return;
  if (!isLocked) {
    if (!chatOpen && !isAnyModalOpen()) lockPointer();
    return;
  }
  if (e.button === 0) {
    swingTimer = 0.16;
    const mob = getCrosshairMobHit();
    if (mob) hitMob(mob);
    else isMining = true;
  } else if (e.button === 2) {
    handleRightClick();
  }
});

window.addEventListener('pointerup', (e) => {
  if (e.button === 0 && !isMobile) isMining = false;
});

canvas.addEventListener('contextmenu', (e) => e.preventDefault());

window.addEventListener('wheel', (e) => {
  if (isLocked && !inMainMenu) selectSlot(selectedSlot + (e.deltaY > 0 ? 1 : -1));
});

window.addEventListener('keydown', (e) => {
  if (inMainMenu) {
    if (e.code === 'Escape' && !mpModal.classList.contains('hidden')) closeMpModal();
    return;
  }
  if (chatOpen) {
    if (e.code === 'Escape') { closeChat(); pauseOverlay.classList.remove('hidden'); }
    return;
  }
  if (e.code === 'KeyE' && !mpModal.classList.contains('hidden')) return;
  if (e.code === 'KeyE' && !player.dead) {
    e.preventDefault();
    if (craftModal.classList.contains('hidden')) openCraftModal('inv');
    else { closeCraftModal(); lockPointer(); }
    return;
  }
  if (isAnyModalOpen()) {
    if (e.code === 'Escape') { closeCraftModal(); closeFurnaceModal(); closeChestModal(); closeMpModal(); }
    return;
  }
  if (e.code === 'KeyT' && isActivePlay()) {
    e.preventDefault();
    openChat();
    return;
  }
  if (e.code === 'KeyQ' && isActivePlay() && inventory[selectedSlot]) {
    const id = inventory[selectedSlot].id;
    consumeSelectedSlot(1);
    const dx = player.pos.x - Math.sin(yaw) * 1.4;
    const dy = player.pos.y + 1;
    const dz = player.pos.z - Math.cos(yaw) * 1.4;
    dropSystem.spawn(dx, dy, dz, id, 1, blockMaterials, ITEM_DEFS, itemTextures);
    mp.sendItemDrop(dx, dy, dz, id, 1);
    playSfx('break');
    return;
  }
  if (e.code === 'KeyW' && !keys.has('KeyW')) {
    const now = performance.now();
    if (now - lastWTapTime < 280) sprintActive = true;
    lastWTapTime = now;
  }
  if (e.key >= '1' && e.key <= '9') selectSlot(Number(e.key) - 1);
  keys.add(e.code);
});

let lastWTapTime = 0;
let sprintActive = false;
window.addEventListener('keyup', (e) => {
  keys.delete(e.code);
  if (e.code === 'KeyW') sprintActive = false;
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- Player Physics & Survival Loop ---
function updatePlayer(dt) {
  if (inMainMenu) {
    menuOrbitAngle += dt * 0.11;
    const r = 26;
    const baseH = Math.max(SEA_LEVEL + 2, worldSpawnY);
    const camY = baseH + 10.5 + Math.sin(menuOrbitAngle * 0.8) * 2.2;
    camera.position.set(worldSpawnX + Math.cos(menuOrbitAngle) * r, camY, worldSpawnZ + Math.sin(menuOrbitAngle) * r);
    camera.lookAt(worldSpawnX + Math.cos(menuOrbitAngle + 1.4) * 14, baseH + 5.5, worldSpawnZ + Math.sin(menuOrbitAngle + 1.4) * 14);
    return;
  }
  if (player.dead) return;
  player.hurtCooldown = Math.max(0, player.hurtCooldown - dt);

  camera.rotation.y = yaw;
  camera.rotation.x = pitch;
  camera.rotation.z = 0;

  const forwardX = -Math.sin(yaw);
  const forwardZ = -Math.cos(yaw);
  const rightX = Math.cos(yaw);
  const rightZ = -Math.sin(yaw);

  let moveX = 0;
  let moveZ = 0;
  if (isActivePlay()) {
    if (keys.has('KeyW')) { moveX += forwardX; moveZ += forwardZ; }
    if (keys.has('KeyS')) { moveX -= forwardX; moveZ -= forwardZ; }
    if (keys.has('KeyD')) { moveX += rightX; moveZ += rightZ; }
    if (keys.has('KeyA')) { moveX -= rightX; moveZ -= rightZ; }
    if (Math.abs(joyX) > 0.08 || Math.abs(joyY) > 0.08) {
      moveX += forwardX * (-joyY) + rightX * joyX;
      moveZ += forwardZ * (-joyY) + rightZ * joyX;
    }
  }

  const inWater = isWaterAt(Math.round(player.pos.x), Math.round(player.pos.y + 0.3), Math.round(player.pos.z));
  const onLadder = getBlock(Math.round(player.pos.x), Math.round(player.pos.y + 0.2), Math.round(player.pos.z)) === 'ladder'
    || getBlock(Math.round(player.pos.x), Math.round(player.pos.y + 1.1), Math.round(player.pos.z)) === 'ladder';
  const moveLen = Math.hypot(moveX, moveZ);
  const sneaking = keys.has('ShiftLeft') || keys.has('ShiftRight') || touchSneak;
  const sprinting = !sneaking && !inWater && (keys.has('KeyW') || joyY < -0.7) && (sprintActive || keys.has('ControlLeft') || keys.has('ControlRight')) && player.hunger > 4;
  const speed = inWater ? 3.2 : (sneaking ? 2.8 : (sprinting ? 8.2 : 5.8));
  const targetFov = sprinting ? Math.min(110, baseFov + 8) : baseFov;
  if (Math.abs(camera.fov - targetFov) > 0.08) {
    camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 10);
    camera.updateProjectionMatrix();
  }
  if (moveLen > 0) {
    moveX = (moveX / moveLen) * speed;
    moveZ = (moveZ / moveLen) * speed;
  }

  if (onLadder) {
    player.fallStartY = player.pos.y;
    if (isActivePlay() && (keys.has('Space') || touchJump || keys.has('KeyW') || joyY < -0.35)) player.vel.y = 4.6;
    else if (sneaking) player.vel.y = 0;
    else player.vel.y = -2.4;
  } else if (inWater) {
    player.fallStartY = player.pos.y;
    if (isActivePlay() && (keys.has('Space') || touchJump)) player.vel.y = 4.2;
    else player.vel.y = Math.max(-3.0, player.vel.y - 8 * dt);
  } else {
    if (isActivePlay() && (keys.has('Space') || touchJump) && player.grounded) {
      player.vel.y = 8.6;
      player.grounded = false;
      player.fallStartY = player.pos.y;
      playSfx('jump');
    }
    player.vel.y = Math.max(-28, player.vel.y - 24 * dt);
  }

  let blockedHoriz = false;
  const nextX = player.pos.x + moveX * dt;
  if (!boxOverlapsWorld(nextX, player.pos.y, player.pos.z)) player.pos.x = nextX;
  else blockedHoriz = true;

  const nextZ = player.pos.z + moveZ * dt;
  if (!boxOverlapsWorld(player.pos.x, player.pos.y, nextZ)) player.pos.z = nextZ;
  else blockedHoriz = true;

  if (blockedHoriz && !inWater && !sneaking && player.grounded && moveLen > 0.15) {
    const stepBlock = getBlock(Math.round(nextX), Math.floor(player.pos.y + 0.1), Math.round(nextZ));
    if ((BLOCK_DEFS[stepBlock]?.slab || BLOCK_DEFS[stepBlock]?.stairs) && !boxOverlapsWorld(nextX, player.pos.y + 1.05, nextZ)) {
      player.pos.x = nextX;
      player.pos.z = nextZ;
      player.pos.y += 1.0;
      blockedHoriz = false;
    }
  }
  if (
    autoJumpEnabled &&
    blockedHoriz &&
    !inWater &&
    !sneaking &&
    player.grounded &&
    moveLen > 0.2 &&
    !boxOverlapsWorld(nextX, player.pos.y + 1.05, nextZ)
  ) {
    player.vel.y = 8.6;
    player.grounded = false;
    player.fallStartY = player.pos.y;
    playSfx('jump');
  }

  const nextY = player.pos.y + player.vel.y * dt;
  if (nextY < -10) {
    hurtPlayer(20, '공허로 떨어졌습니다.', true);
    return;
  }

  if (boxOverlapsWorld(player.pos.x, nextY, player.pos.z)) {
    if (player.vel.y < 0) {
      if (!player.grounded && !inWater) {
        const fallDist = player.fallStartY - player.pos.y;
        if (fallDist > 3.8) {
          hurtPlayer(Math.floor((fallDist - 3.2) * 2), '높은 곳에서 떨어졌습니다.');
        }
      }
      player.grounded = true;
      player.fallStartY = player.pos.y;
    }
    player.vel.y = 0;
  } else {
    if (player.grounded) player.fallStartY = player.pos.y;
    player.pos.y = nextY;
    player.grounded = false;
    if (player.pos.y > player.fallStartY) player.fallStartY = player.pos.y;
  }

  // Underwater Oxygen & Drowning System
  const eyeOffset = sneaking ? player.eyeHeight - 0.25 : player.eyeHeight;
  const headInWater = isWaterAt(Math.round(player.pos.x), Math.round(player.pos.y + eyeOffset), Math.round(player.pos.z));
  if (underwaterTintEl) underwaterTintEl.classList.toggle('show', headInWater);
  if (headInWater) {
    const prevO2 = Math.ceil(player.oxygen);
    player.oxygen = Math.max(0, player.oxygen - dt * 0.85);
    if (oxygenBarEl) oxygenBarEl.classList.remove('hidden');
    if (Math.ceil(player.oxygen) !== prevO2) renderStatusBars();
    if (player.oxygen <= 0) {
      player.drownTimer += dt;
      if (player.drownTimer >= 1.2) {
        player.drownTimer = 0;
        hurtPlayer(2, '물속에서 숨이 막혔습니다.', true);
      }
    }
  } else {
    player.drownTimer = 0;
    if (player.oxygen < 10) {
      const prevO2 = Math.ceil(player.oxygen);
      player.oxygen = Math.min(10, player.oxygen + dt * 3.5);
      if (Math.ceil(player.oxygen) !== prevO2) renderStatusBars();
    } else if (oxygenBarEl) {
      oxygenBarEl.classList.add('hidden');
    }
  }

  player.hungerTimer += dt * (moveLen > 0.1 ? 1.5 : 0.35);
  if (player.hungerTimer >= 18) {
    player.hungerTimer = 0;
    if (player.hunger > 0) {
      player.hunger = Math.max(0, player.hunger - 1);
      renderStatusBars();
    } else {
      hurtPlayer(1, '굶주림으로 쓰러졌습니다.', true);
    }
  }

  if (player.hunger >= 16 && player.hp < player.maxHp) {
    player.regenTimer += dt;
    if (player.regenTimer >= 4) {
      player.regenTimer = 0;
      player.hp = Math.min(player.maxHp, player.hp + 1);
      renderStatusBars();
    }
  }

  const prevStepCycle = Math.floor(player.walkPhase / Math.PI);
  const bob = player.grounded && moveLen > 0.1 ? Math.sin(player.walkPhase) * 0.045 : 0;
  if (moveLen > 0.1) {
    player.walkPhase += dt * (sneaking ? 7.5 : 11);
    if (player.grounded && !inWater && Math.floor(player.walkPhase / Math.PI) !== prevStepCycle) {
      const under = getBlock(Math.round(player.pos.x), Math.floor(player.pos.y - 0.1), Math.round(player.pos.z));
      playSfx('step', BLOCK_DEFS[under]?.mat || 'dirt');
    }
  }
  camera.position.set(player.pos.x, player.pos.y + eyeOffset + bob, player.pos.z);

  const bx = heldMode === 'tool' ? 0.44 : heldMode === 'item' ? 0.40 : 0.44;
  const by = heldMode === 'tool' ? -0.30 : heldMode === 'item' ? -0.33 : -0.36;
  const bz = heldMode === 'tool' ? -0.58 : heldMode === 'item' ? -0.58 : -0.64;
  const rx = heldMode === 'block' ? 0.25 : 0;
  const ry = heldMode === 'block' ? 0.55 : 0;
  const rz = heldMode === 'block' ? 0.08 : 0;
  if (swingTimer > 0) {
    swingTimer = Math.max(0, swingTimer - dt);
    const p = Math.sin((swingTimer / 0.16) * Math.PI);
    if (heldMode === 'tool') {
      heldMesh.position.set(bx - p * 0.10, by - p * 0.10, bz - p * 0.14);
      heldMesh.rotation.set(-p * 0.85, p * 0.15, p * 0.18);
    } else {
      heldMesh.position.set(bx - p * 0.1, by - p * 0.08, bz - p * 0.12);
      heldMesh.rotation.set(rx + p * 0.55, ry, rz + p * 0.2);
    }
  } else {
    heldMesh.position.set(bx, by + bob * 0.5, bz);
    heldMesh.rotation.set(rx, ry, rz);
  }

  if (isActivePlay()) {
    const hit = raycastVoxel(5.5);
    if (hit) {
      highlightMesh.visible = true;
      highlightMesh.position.set(hit.x, hit.y, hit.z);
    } else {
      highlightMesh.visible = false;
    }
  } else {
    highlightMesh.visible = false;
  }

  const pxR = Math.round(player.pos.x);
  const pzR = Math.round(player.pos.z);
  coordsBadgeEl.textContent = `X:${pxR} Y:${Math.round(player.pos.y)} Z:${pzR}`;
  if (biomeBadgeEl) {
    const { biome } = getColumnInfo(pxR, pzR, worldSeed);
    biomeBadgeEl.textContent = BIOME_LABELS[biome] || '🌿 초원';
  }
  mp.sendLocalPlayerState(player.pos, yaw, pitch, inventory[selectedSlot]?.id || null, performance.now());
}

// --- Mobile Touch Controls ---
const touchControlsEl = document.getElementById('touch-controls');
const touchJoyEl = document.getElementById('touch-joy');
const touchKnobEl = document.getElementById('touch-knob');

let joyPointerId = null;
let joyCenter = { x: 0, y: 0 };
let joyX = 0;
let joyY = 0;
let lookPointerId = null;
let lookStart = { x: 0, y: 0, time: 0 };
let lookLast = { x: 0, y: 0 };
let lookMoved = false;
let holdMineTimer = null;
let touchJump = false;
let touchSneak = false;

touchJoyEl.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  ensureAudio();
  joyPointerId = e.pointerId;
  touchJoyEl.setPointerCapture(e.pointerId);
  const rect = touchJoyEl.getBoundingClientRect();
  joyCenter = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  updateJoystick(e.clientX, e.clientY);
});

touchJoyEl.addEventListener('pointermove', (e) => {
  if (e.pointerId !== joyPointerId) return;
  e.preventDefault();
  updateJoystick(e.clientX, e.clientY);
});

function resetJoystick(e) {
  if (e.pointerId !== joyPointerId) return;
  joyPointerId = null;
  joyX = 0;
  joyY = 0;
  touchKnobEl.style.transform = 'translate(-50%, -50%)';
}
touchJoyEl.addEventListener('pointerup', resetJoystick);
touchJoyEl.addEventListener('pointercancel', resetJoystick);

function updateJoystick(cx, cy) {
  const maxR = 42;
  let dx = cx - joyCenter.x;
  let dy = cy - joyCenter.y;
  const dist = Math.hypot(dx, dy);
  if (dist > maxR) {
    dx = (dx / dist) * maxR;
    dy = (dy / dist) * maxR;
  }
  joyX = dx / maxR;
  joyY = dy / maxR;
  touchKnobEl.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
}

canvas.addEventListener('pointerdown', (e) => {
  if (!isMobile || !touchPlaying || inMainMenu || player.dead) return;
  if (lookPointerId !== null) return;
  ensureAudio();
  lookPointerId = e.pointerId;
  lookStart = { x: e.clientX, y: e.clientY, time: performance.now() };
  lookLast = { x: e.clientX, y: e.clientY };
  lookMoved = false;
  try { canvas.setPointerCapture(e.pointerId); } catch {}

  clearTimeout(holdMineTimer);
  holdMineTimer = setTimeout(() => {
    if (lookPointerId === e.pointerId && !lookMoved && isActivePlay() && !player.dead) {
      isMining = true;
    }
  }, 260);
});

canvas.addEventListener('pointermove', (e) => {
  if (!isMobile || e.pointerId !== lookPointerId) return;
  const dx = e.clientX - lookLast.x;
  const dy = e.clientY - lookLast.y;
  lookLast = { x: e.clientX, y: e.clientY };
  if (Math.hypot(e.clientX - lookStart.x, e.clientY - lookStart.y) > 10) {
    lookMoved = true;
    clearTimeout(holdMineTimer);
    isMining = false;
  }
  const sens = 0.0052 * touchSensitivity;
  yaw -= dx * sens;
  pitch = Math.max(-1.48, Math.min(1.48, pitch - dy * sens));
});

function endLook(e) {
  if (e.pointerId !== lookPointerId) return;
  clearTimeout(holdMineTimer);
  const elapsed = performance.now() - lookStart.time;
  const wasTap = !lookMoved && elapsed < 260;
  lookPointerId = null;
  isMining = false;

  if (wasTap && isActivePlay() && !player.dead) {
    const mob = getCrosshairMobHit();
    if (mob) {
      swingTimer = 0.16;
      hitMob(mob);
    } else {
      handleRightClick();
    }
  }
}
canvas.addEventListener('pointerup', endLook);
canvas.addEventListener('pointercancel', endLook);

const btnTouchSneak = document.getElementById('btn-touch-sneak');
if (btnTouchSneak) {
  btnTouchSneak.addEventListener('click', () => {
    touchSneak = !touchSneak;
    btnTouchSneak.classList.toggle('active-toggle', touchSneak);
  });
}

const btnTouchFull = document.getElementById('btn-touch-full');
if (btnTouchFull) {
  btnTouchFull.addEventListener('click', () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.().catch(() => {});
  });
}

const btnTouchJump = document.getElementById('btn-touch-jump');
btnTouchJump.addEventListener('pointerdown', (e) => { e.preventDefault(); ensureAudio(); touchJump = true; });
btnTouchJump.addEventListener('pointerup', () => { touchJump = false; });
btnTouchJump.addEventListener('pointercancel', () => { touchJump = false; });
btnTouchJump.addEventListener('pointerleave', () => { touchJump = false; });

const btnTouchMine = document.getElementById('btn-touch-mine');
btnTouchMine.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  ensureAudio();
  if (player.dead) return;
  swingTimer = 0.16;
  const mob = getCrosshairMobHit();
  if (mob) hitMob(mob);
  else isMining = true;
});
btnTouchMine.addEventListener('pointerup', () => { isMining = false; });
btnTouchMine.addEventListener('pointercancel', () => { isMining = false; });
btnTouchMine.addEventListener('pointerleave', () => { isMining = false; });

document.getElementById('btn-touch-place').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  ensureAudio();
  if (!player.dead) handleRightClick();
});

document.getElementById('btn-touch-chat').addEventListener('click', () => openChat());
document.getElementById('btn-touch-pause').addEventListener('click', () => {
  unlockPointer();
  pauseOverlay.classList.remove('hidden');
});

// --- Main Loop ---
const clock = new THREE.Clock();
let cropGrowthTimer = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  const isNight = updateDayNight(dt);
  updatePlayer(dt);
  updateMining(dt);
  updateMobs(dt, isNight);
  updateProjectiles(dt);
  updateParticles(dt);

  const cxTarget = inMainMenu ? worldSpawnX : player.pos.x;
  const czTarget = inMainMenu ? worldSpawnZ : player.pos.z;
  const curBiome = inMainMenu ? 'plains' : getColumnInfo(Math.round(cxTarget), Math.round(czTarget), worldSeed).biome;
  skySystem.update(dt, worldTime, cxTarget, czTarget, inMainMenu ? 28 : player.pos.y, curBiome);
  if (!inMainMenu && !mp.isGuest) {
    cropGrowthTimer += dt;
    if (cropGrowthTimer >= 3.0) {
      cropGrowthTimer = 0;
      for (let tries = 0; tries < 24; tries++) {
        const rx = Math.round(player.pos.x + (Math.random() - 0.5) * 28);
        const rz = Math.round(player.pos.z + (Math.random() - 0.5) * 28);
        const ry = floorHeightBelow(rx, player.pos.y + 6, rz);
        const bt = getBlock(rx, ry, rz);
        if (bt === 'wheat_0' || bt === 'wheat_1') {
          let hydrated = false;
          for (let wx = -3; wx <= 3 && !hydrated; wx++) {
            for (let wz = -3; wz <= 3 && !hydrated; wz++) {
              if (getBlock(rx + wx, ry - 1, rz + wz) === 'water') hydrated = true;
            }
          }
          if (Math.random() < (hydrated ? 0.55 : 0.22)) {
            const nextStage = bt === 'wheat_0' ? 'wheat_1' : 'wheat_2';
            worldEdits.set(keyOf(rx, ry, rz), nextStage);
            writeChunkBlock(rx, ry, rz, nextStage);
            mp.sendBlockAdd(rx, ry, rz, nextStage);
          }
        }
      }
    }
  }
  if (!inMainMenu) {
    dropSystem.update(dt, player.pos, floorHeightBelow, isSolidBlock, (id, count) => {
      const ok = addItem(id, count);
      if (ok) playSfx('pickup');
      return ok;
    });
    minimap.update(dt, player.pos.x, player.pos.z, yaw, worldSeed, bedSpawn, mobs);
    updateTorchLights(player.pos.x, player.pos.y, player.pos.z);
  }
  mp.updateAvatars(dt);
  streamChunksAround(cxTarget, czTarget, 3);

  for (let i = fallingBlocks.length - 1; i >= 0; i--) {
    const fb = fallingBlocks[i];
    fb.vy += 24 * dt;
    fb.mesh.position.y -= fb.vy * dt;
    if (fb.mesh.position.y <= fb.targetY) {
      scene.remove(fb.mesh);
      worldEdits.set(keyOf(fb.x, fb.targetY, fb.z), fb.type);
      writeChunkBlock(fb.x, fb.targetY, fb.z, fb.type);
      fallingBlocks.splice(i, 1);
    }
  }

  for (let i = primedTnts.length - 1; i >= 0; i--) {
    const pt = primedTnts[i];
    pt.timer -= dt;
    const flash = Math.floor(pt.timer * 10) % 2 === 0;
    pt.mat.color.set(flash ? '#ffffff' : '#ff6b6b');
    const sc = 1 + (2.0 - Math.max(0, pt.timer)) * 0.08;
    pt.mesh.scale.setScalar(sc);
    if (pt.timer <= 0) {
      scene.remove(pt.mesh);
      pt.mat.dispose();
      primedTnts.splice(i, 1);
      playSfx('explode');
      spawnParticles(pt.x, pt.y + 0.5, pt.z, '#f97316', 22);
      spawnParticles(pt.x, pt.y + 0.5, pt.z, '#e2e8f0', 16);
      for (let dx = -3; dx <= 3; dx++) {
        for (let dy = -2; dy <= 3; dy++) {
          for (let dz = -3; dz <= 3; dz++) {
            if (dx * dx + dy * dy + dz * dz <= 9) {
              removeBlock(pt.x + dx, pt.y + dy, pt.z + dz, { withSound: false, broadcast: false });
            }
          }
        }
      }
      const pDist = Math.hypot(player.pos.x - pt.x, player.pos.y - pt.y, player.pos.z - pt.z);
      if (pDist < 6.5 && !player.dead) {
        hurtPlayer(Math.max(2, Math.round((1 - pDist / 6.8) * 14)), 'TNT 폭발에 휘말렸습니다.');
      }
      if (!mp.isGuest) {
        for (let mi = mobs.length - 1; mi >= 0; mi--) {
          const m = mobs[mi];
          if (Math.hypot(m.pos.x - pt.x, m.pos.y - pt.y, m.pos.z - pt.z) < 6.5) {
            m.hp -= 16;
            if (m.hp <= 0) killMobAndDrop(m);
          }
        }
      }
    }
  }

  if (showFps && fpsBadgeEl) {
    fpsFrames++;
    fpsAccum += dt;
    if (fpsAccum >= 0.5) {
      fpsBadgeEl.textContent = `${Math.round(fpsFrames / fpsAccum)} FPS`;
      fpsFrames = 0;
      fpsAccum = 0;
    }
  }

  renderer.render(scene, camera);
}
let fpsFrames = 0;
let fpsAccum = 0;

// --- Init ---
function init() {
  camera.fov = baseFov;
  applyGraphicsQuality(graphicsQuality);
  applyRenderDistance(renderRadius);
  updateDeviceHint();
  renderSavedWorldsList();
  menuSeedInput.value = String(Math.floor(10000 + Math.random() * 899999));

  const emL = document.getElementById('menu-emblem-left');
  const emR = document.getElementById('menu-emblem-right');
  if (emL) emL.innerHTML = itemIconImg('diamond_pick', 'pixel-icon');
  if (emR) emR.innerHTML = itemIconImg('diamond_sword', 'pixel-icon');

  const splashEl = document.getElementById('menu-splash');
  if (splashEl) {
    const splashes = [
      '무한 시드 서바이벌!',
      '16×16 픽셀 아트!',
      '크리퍼 폭발 주의!',
      'P2P 멀티플레이 지원!',
      'TNT 점화 가능!',
      '뼛가루로 숲 만들기!',
      '실시간 태양 그림자!',
    ];
    splashEl.textContent = splashes[Math.floor(Math.random() * splashes.length)];
  }
  document.querySelectorAll('.preset-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sVal = parseSeedInput(btn.dataset.seed || '1001');
      menuSeedInput.value = String(sVal);
      if (menuWorldNameInput) menuWorldNameInput.value = btn.dataset.name || '';
      if (inMainMenu) loadInfiniteWorld(sVal, []);
      playSfx('place', 'wood');
    });
  });

  menuSeedInput.value = '1001';
  loadInfiniteWorld(1001, []);
  resetStarterInventory();

  topbarEl.classList.add('hidden');
  bottomHudEl.classList.add('hidden');
  chatBoxEl.classList.add('hidden');
  pauseOverlay.classList.add('hidden');
  if (minimapWrapEl) minimapWrapEl.classList.add('hidden');

  const urlRoom = new URLSearchParams(window.location.search).get('room');
  if (urlRoom) {
    mpRoomInput.value = urlRoom;
    openMpModal();
  }

  animate();
}

init();
