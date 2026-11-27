import { MultiplayerManager } from './multiplayer.js?v=4';

const STORAGE_KEY = 'voxel-survival-inf-v7';
const SETTINGS_KEY = 'voxel-survival-settings-v7';
const CHUNK_SIZE = 16;
const MAX_Y = 48;
const SEA_LEVEL = 24;

// --- Block & Item Definitions ---
const BLOCK_DEFS = {
  grass:     { name: '잔디', base: '#4ea832', accent: '#3c8924', hardness: 0.45, drop: 'dirt', solid: true },
  dirt:      { name: '흙', base: '#8b5a2b', accent: '#6e4520', hardness: 0.4, drop: 'dirt', solid: true },
  stone:     { name: '돌', base: '#7c8594', accent: '#606978', hardness: 1.5, pickaxe: true, drop: 'stone', solid: true },
  deepslate: { name: '심층암', base: '#475569', accent: '#334155', hardness: 2.2, pickaxe: true, drop: 'stone', solid: true },
  coal:      { name: '석탄 광석', base: '#7c8594', accent: '#1e293b', ore: true, hardness: 1.8, pickaxe: true, drop: 'coal', solid: true },
  iron:      { name: '철 광석', base: '#7c8594', accent: '#e2a378', ore: true, hardness: 2.1, pickaxe: true, drop: 'iron', solid: true },
  diamond:   { name: '다이아몬드 광석', base: '#475569', accent: '#38bdf8', ore: true, hardness: 2.8, pickaxe: true, drop: 'diamond', solid: true },
  log:       { name: '원목', base: '#6b4423', accent: '#4a2e16', hardness: 0.9, drop: 'log', solid: true },
  leaves:    { name: '나뭇잎', base: '#2e7d32', accent: '#1b5e20', hardness: 0.25, drop: 'leaves', solid: true },
  plank:     { name: '판자', base: '#c4935a', accent: '#9e703c', hardness: 0.7, drop: 'plank', solid: true },
  sand:      { name: '모래', base: '#e2c779', accent: '#c9ae60', hardness: 0.4, gravity: true, drop: 'sand', solid: true },
  snow:      { name: '눈', base: '#f1f5f9', accent: '#cbd5e1', hardness: 0.35, drop: 'snow', solid: true },
  torch:     { name: '횃불 블록', base: '#fde047', accent: '#f59e0b', emissive: '#f59e0b', hardness: 0.2, drop: 'torch', solid: true },
  water:     { name: '물', base: '#2563eb', accent: '#3b82f6', transparent: true, opacity: 0.62, hardness: Infinity, drop: null, solid: false },
  bedrock:   { name: '기반암', base: '#1e293b', accent: '#090d16', hardness: Infinity, drop: null, solid: true },
};

const BLOCK_KEYS = Object.keys(BLOCK_DEFS);
const BLOCK_ID = {};
const ID_TO_BLOCK = [null];
BLOCK_KEYS.forEach((k, idx) => {
  BLOCK_ID[k] = idx + 1;
  ID_TO_BLOCK[idx + 1] = k;
});
const WATER_ID = BLOCK_ID.water;

const ITEM_DEFS = {
  dirt:    { name: '흙', kind: 'block', block: 'dirt' },
  stone:   { name: '돌', kind: 'block', block: 'stone' },
  log:     { name: '원목', kind: 'block', block: 'log' },
  plank:   { name: '판자', kind: 'block', block: 'plank' },
  sand:    { name: '모래', kind: 'block', block: 'sand' },
  snow:    { name: '눈', kind: 'block', block: 'snow' },
  torch:   { name: '횃불 블록', kind: 'block', block: 'torch' },
  leaves:  { name: '나뭇잎', kind: 'block', block: 'leaves' },
  coal:    { name: '석탄', kind: 'mat', emoji: '🪨' },
  iron:    { name: '철 원석', kind: 'mat', emoji: '⚙️' },
  diamond: { name: '다이아몬드', kind: 'mat', emoji: '💎' },
  stick:   { name: '막대기', kind: 'mat', emoji: '🥢' },
  wood_pick:    { name: '나무 곡괭이', kind: 'tool', emoji: '⛏️', mineSpeed: 2.6, damage: 3 },
  stone_pick:   { name: '돌 곡괭이', kind: 'tool', emoji: '⛏️', mineSpeed: 4.2, damage: 4 },
  iron_pick:    { name: '철 곡괭이', kind: 'tool', emoji: '⚒️', mineSpeed: 5.4, damage: 5 },
  diamond_pick: { name: '다이아 곡괭이', kind: 'tool', emoji: '💎', mineSpeed: 6.5, damage: 6 },
  wood_sword:   { name: '나무 검', kind: 'tool', emoji: '🗡️', mineSpeed: 1.2, damage: 6 },
  stone_sword:  { name: '돌 검', kind: 'tool', emoji: '⚔️', mineSpeed: 1.2, damage: 9 },
  iron_sword:   { name: '철 검', kind: 'tool', emoji: '🗡️', mineSpeed: 1.3, damage: 11 },
  diamond_sword:{ name: '다이아 검', kind: 'tool', emoji: '⚔️', mineSpeed: 1.5, damage: 14 },
  apple:   { name: '사과', kind: 'food', emoji: '🍎', hunger: 4, heal: 2 },
  meat:    { name: '고기', kind: 'food', emoji: '🍖', hunger: 6, heal: 4 },
};

const RECIPES = [
  { out: 'plank', count: 4, cost: { log: 1 }, note: '건축 기본 블록' },
  { out: 'stick', count: 4, cost: { plank: 2 }, note: '도구·횃불 재료' },
  { out: 'torch', count: 4, cost: { coal: 1, stick: 1 }, note: '어두운 동굴·밤 조명' },
  { out: 'wood_pick', count: 1, cost: { plank: 3, stick: 2 }, note: '돌 채굴 2.6배' },
  { out: 'stone_pick', count: 1, cost: { stone: 3, stick: 2 }, note: '광석 채굴 4.2배' },
  { out: 'iron_pick', count: 1, cost: { iron: 3, stick: 2 }, note: '고속 채굴 5.4배' },
  { out: 'diamond_pick', count: 1, cost: { diamond: 3, stick: 2 }, note: '초고속 채굴 6.5배' },
  { out: 'wood_sword', count: 1, cost: { plank: 2, stick: 1 }, note: '공격력 6' },
  { out: 'stone_sword', count: 1, cost: { stone: 2, stick: 1 }, note: '공격력 9' },
  { out: 'iron_sword', count: 1, cost: { iron: 2, stick: 1 }, note: '공격력 11' },
  { out: 'diamond_sword', count: 1, cost: { diamond: 2, stick: 1 }, note: '공격력 14' },
];

// --- Seed Parsing & Infinite Procedural Noise ---
function parseSeedInput(raw) {
  const s = String(raw || '').trim();
  if (!s) return Math.floor(10000 + Math.random() * 899999);
  if (/^-?\d+$/.test(s)) return (parseInt(s, 10) >>> 0) % 2147483647 || 1337;
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % 2147483647 || 1337;
}

function hash2(ix, iz, seed) {
  let n = Math.imul(ix, 374761393) + Math.imul(iz, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function valueNoise2D(x, z, seed) {
  const ix = Math.floor(x), iz = Math.floor(z);
  const fx = x - ix, fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz, seed);
  const b = hash2(ix + 1, iz, seed);
  const c = hash2(ix, iz + 1, seed);
  const d = hash2(ix + 1, iz + 1, seed);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

function fbm2D(x, z, seed) {
  return (
    valueNoise2D(x * 0.028, z * 0.028, seed) * 0.56 +
    valueNoise2D(x * 0.075, z * 0.075, seed + 101) * 0.29 +
    valueNoise2D(x * 0.17, z * 0.17, seed + 211) * 0.15
  );
}

function isCaveAt(wx, wy, wz, seed) {
  if (wy < 3 || wy > SEA_LEVEL - 3) return false;
  const s = (seed & 1023) * 0.013;
  const v =
    Math.sin(wx * 0.14 + s) * Math.cos(wz * 0.14 - s) +
    Math.sin(wy * 0.22 + wx * 0.08) * Math.cos(wz * 0.11 + wy * 0.15);
  return v > 1.28;
}

function getColumnInfo(wx, wz, seed) {
  const biomeVal = valueNoise2D(wx * 0.012, wz * 0.012, seed + 777);
  const n = fbm2D(wx, wz, seed);
  let h;
  let biome = 'plains';
  if (biomeVal < 0.28) {
    biome = 'desert';
    h = Math.max(SEA_LEVEL - 1, Math.round(SEA_LEVEL - 1 + n * 5));
  } else if (biomeVal > 0.72) {
    biome = 'mountain';
    h = Math.max(SEA_LEVEL, Math.round(SEA_LEVEL + Math.pow(n, 1.3) * 15));
  } else {
    biome = biomeVal > 0.48 ? 'forest' : 'plains';
    h = Math.max(SEA_LEVEL - 3, Math.round(SEA_LEVEL - 3 + n * 10));
  }
  return { h: Math.min(MAX_Y - 8, h), biome };
}

// --- Web Audio API SFX ---
let audioCtx = null;
let soundEnabled = true;

function ensureAudio() {
  if (!soundEnabled) return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  return audioCtx;
}

function playSfx(kind) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);

  if (kind === 'place') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.06);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.start(now); osc.stop(now + 0.08);
  } else if (kind === 'break') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.1);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.start(now); osc.stop(now + 0.11);
  } else if (kind === 'hit') {
    osc.type = 'square';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.07);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.start(now); osc.stop(now + 0.08);
  } else if (kind === 'hurt') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.16);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.start(now); osc.stop(now + 0.18);
  } else if (kind === 'eat') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.09);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.start(now); osc.stop(now + 0.1);
  } else if (kind === 'jump') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(300, now + 0.07);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.start(now); osc.stop(now + 0.08);
  }
}

// --- Automatic Mobile Detection & Settings ---
let isMobile = Boolean(
  (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
  /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
  ('ontouchstart' in window && navigator.maxTouchPoints > 0)
);

let renderRadius = isMobile ? 2 : 3;
let touchSensitivity = 1.0;
let autoJumpEnabled = isMobile;
try {
  const savedSettings = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
  if (Number.isInteger(savedSettings.renderRadius) && savedSettings.renderRadius >= 2 && savedSettings.renderRadius <= 6) {
    renderRadius = savedSettings.renderRadius;
  }
  if (typeof savedSettings.touchSensitivity === 'number' && savedSettings.touchSensitivity >= 0.5 && savedSettings.touchSensitivity <= 2.2) {
    touchSensitivity = savedSettings.touchSensitivity;
  }
  if (typeof savedSettings.autoJumpEnabled === 'boolean') {
    autoJumpEnabled = savedSettings.autoJumpEnabled;
  }
} catch {}

function saveSettings() {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ renderRadius, touchSensitivity, autoJumpEnabled }));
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
scene.fog = new THREE.Fog('#87ceeb', 24, 64);

const camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.08, 120);
camera.rotation.order = 'YXZ';
scene.add(camera);

const hemiLight = new THREE.HemisphereLight('#e0f2fe', '#475569', 0.85);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight('#ffffff', 1.1);
sunLight.position.set(28, 64, 24);
scene.add(sunLight);

function applyRenderDistance(newRadius) {
  renderRadius = Math.max(2, Math.min(6, Math.round(newRadius)));
  const viewDist = (renderRadius + 0.6) * CHUNK_SIZE;
  scene.fog.near = Math.max(16, viewDist * 0.45);
  scene.fog.far = viewDist;
  camera.far = viewDist + 24;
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

const isActivePlay = () => !inMainMenu && (isLocked || (isMobile && touchPlaying));

function enableMobileAuto() {
  if (isMobile) return;
  isMobile = true;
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
    try { canvas.requestPointerLock(); } catch {}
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

document.addEventListener('pointerlockchange', () => {
  isLocked = document.pointerLockElement === canvas;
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
  yaw -= e.movementX * 0.0022;
  pitch = Math.max(-1.48, Math.min(1.48, pitch - e.movementY * 0.0022));
});

// --- Procedural Textures ---
function createBlockTexture(id, def) {
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 16;
  const ctx = c.getContext('2d');
  ctx.fillStyle = def.base;
  ctx.fillRect(0, 0, 16, 16);

  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      if (def.ore) {
        const spot = ((x * 19 + y * 31) ^ (x * 7)) % 11;
        if (spot === 0 || (spot === 1 && x > 2 && x < 13 && y > 2 && y < 13)) {
          ctx.fillStyle = def.accent;
          ctx.fillRect(x, y, 2, 2);
        }
      } else if (id === 'plank') {
        if (y % 4 === 0) {
          ctx.fillStyle = def.accent;
          ctx.fillRect(x, y, 1, 1);
        }
      } else if (id === 'log') {
        if (x % 3 === 0) {
          ctx.fillStyle = def.accent;
          ctx.fillRect(x, y, 1, 1);
        }
      } else if (id === 'water') {
        if ((x + y * 2) % 6 === 0) {
          ctx.fillStyle = def.accent;
          ctx.fillRect(x, y, 2, 1);
        }
      } else {
        const n = ((x * 37 + y * 17) ^ (x * 13)) % 7;
        if (n === 0 || n === 3) {
          ctx.fillStyle = def.accent;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  return { texture: tex, dataUrl: c.toDataURL() };
}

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
      transparent: Boolean(def.transparent),
      opacity: def.opacity ?? 1,
      emissive: def.emissive ? new THREE.Color(def.emissive) : new THREE.Color('#000000'),
      emissiveIntensity: def.emissive ? 0.65 : 0,
    })
  );
}

// 1st-person hand / held block
const handMat = new THREE.MeshLambertMaterial({ color: '#e5b887' });
const heldMesh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), handMat);
heldMesh.position.set(0.44, -0.36, -0.64);
heldMesh.rotation.set(0.25, 0.55, 0.08);
heldMesh.visible = false;
camera.add(heldMesh);
let swingTimer = 0;

// --- High-Speed Uint8Array Infinite Chunk Engine (16 x 48 x 16) ---
const blockGeo = new THREE.BoxGeometry(1, 1, 1);
const dummyObj = new THREE.Object3D();
const chunks = new Map();
const worldEdits = new Map();
const fallingBlocks = [];
let worldSeed = 1337;
let lastCenterChunkKey = '';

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
  if (y <= h) return isCaveAt(x, y, z, worldSeed) ? 0 : BLOCK_ID.stone;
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

  for (let lx = 0; lx < CHUNK_SIZE; lx++) {
    const wx = x0 + lx;
    for (let lz = 0; lz < CHUNK_SIZE; lz++) {
      const wz = z0 + lz;
      const { h, biome } = getColumnInfo(wx, wz, worldSeed);

      data[localIdx(lx, 0, lz)] = BLOCK_ID.bedrock;

      for (let y = 1; y < h; y++) {
        if (isCaveAt(wx, y, wz, worldSeed)) continue;
        let id = y <= 7 ? BLOCK_ID.deepslate : BLOCK_ID.stone;
        if (y >= h - 3 && h > SEA_LEVEL) {
          id = biome === 'desert' ? BLOCK_ID.sand : BLOCK_ID.dirt;
        } else {
          const oreH = hash2(wx * 31 + y * 17, wz * 23 + y * 11, worldSeed + 555);
          if (y <= 7 && oreH < 0.04) id = BLOCK_ID.diamond;
          else if (y <= 18 && oreH < 0.085) id = BLOCK_ID.iron;
          else if (oreH < 0.145) id = BLOCK_ID.coal;
        }
        data[localIdx(lx, y, lz)] = id;
      }

      let topId = BLOCK_ID.grass;
      if (h <= SEA_LEVEL + 1 || biome === 'desert') topId = BLOCK_ID.sand;
      else if (h >= SEA_LEVEL + 10) topId = BLOCK_ID.snow;
      data[localIdx(lx, h, lz)] = topId;

      if (h < SEA_LEVEL) {
        for (let wy = h + 1; wy <= SEA_LEVEL; wy++) {
          data[localIdx(lx, wy, lz)] = WATER_ID;
        }
      }

      if (
        lx >= 2 && lx <= CHUNK_SIZE - 3 &&
        lz >= 2 && lz <= CHUNK_SIZE - 3 &&
        biome !== 'desert' && h > SEA_LEVEL + 1 && h < SEA_LEVEL + 10 &&
        (Math.abs(wx) > 2 || Math.abs(wz) > 2)
      ) {
        const treeChance = biome === 'forest' ? 0.032 : 0.011;
        const r = hash2(wx, wz, worldSeed + 999);
        if (r < treeChance) {
          const trunkH = 4 + (r < treeChance * 0.35 ? 1 : 0);
          for (let dy = 1; dy <= trunkH && h + dy < MAX_Y; dy++) {
            data[localIdx(lx, h + dy, lz)] = BLOCK_ID.log;
          }
          for (let dx = -2; dx <= 2; dx++) {
            for (let dz = -2; dz <= 2; dz++) {
              for (let ly = trunkH; ly <= trunkH + 1; ly++) {
                if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
                if (dx === 0 && dz === 0 && ly === trunkH) continue;
                const ty = h + ly;
                if (ty < MAX_Y) {
                  const idx = localIdx(lx + dx, ty, lz + dz);
                  if (data[idx] === 0) data[idx] = BLOCK_ID.leaves;
                }
              }
            }
          }
          const topY = h + trunkH + 2;
          if (topY < MAX_Y) {
            for (let dx = -1; dx <= 1; dx++) {
              for (let dz = -1; dz <= 1; dz++) {
                const idx = localIdx(lx + dx, topY, lz + dz);
                if (data[idx] === 0) data[idx] = BLOCK_ID.leaves;
              }
            }
          }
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
  for (const im of chunk.meshes) {
    scene.remove(im);
    im.dispose();
  }
  chunk.meshes.length = 0;

  const buckets = Array.from({ length: BLOCK_KEYS.length + 1 }, () => []);
  const data = chunk.data;
  const x0 = chunk.cx * CHUNK_SIZE;
  const z0 = chunk.cz * CHUNK_SIZE;

  for (let y = 0; y < MAX_Y; y++) {
    for (let lz = 0; lz < CHUNK_SIZE; lz++) {
      const wz = z0 + lz;
      for (let lx = 0; lx < CHUNK_SIZE; lx++) {
        const id = data[localIdx(lx, y, lz)];
        if (id === 0) continue;
        const wx = x0 + lx;

        let exposed = false;
        if (id === WATER_ID) {
          exposed = y + 1 >= MAX_Y || data[localIdx(lx, y + 1, lz)] === 0;
        } else {
          const up = y + 1 >= MAX_Y ? 0 : data[localIdx(lx, y + 1, lz)];
          const dn = y === 0 ? BLOCK_ID.bedrock : data[localIdx(lx, y - 1, lz)];
          const px = lx < 15 ? data[localIdx(lx + 1, y, lz)] : getBlockId(wx + 1, y, wz);
          const nx = lx > 0 ? data[localIdx(lx - 1, y, lz)] : getBlockId(wx - 1, y, wz);
          const pz = lz < 15 ? data[localIdx(lx, y, lz + 1)] : getBlockId(wx, y, wz + 1);
          const nz = lz > 0 ? data[localIdx(lx, y, lz - 1)] : getBlockId(wx, y, wz - 1);

          if (
            up === 0 || up === WATER_ID ||
            dn === 0 || dn === WATER_ID ||
            px === 0 || px === WATER_ID ||
            nx === 0 || nx === WATER_ID ||
            pz === 0 || pz === WATER_ID ||
            nz === 0 || nz === WATER_ID
          ) {
            exposed = true;
          }
        }

        if (exposed) buckets[id].push(wx, y, wz);
      }
    }
  }

  for (let id = 1; id < buckets.length; id++) {
    const coords = buckets[id];
    const count = coords.length / 3;
    if (count === 0) continue;
    const type = ID_TO_BLOCK[id];
    const im = new THREE.InstancedMesh(blockGeo, blockMaterials.get(type), count);
    for (let i = 0; i < count; i++) {
      dummyObj.position.set(coords[i * 3], coords[i * 3 + 1], coords[i * 3 + 2]);
      dummyObj.updateMatrix();
      im.setMatrixAt(i, dummyObj.matrix);
    }
    im.instanceMatrix.needsUpdate = true;
    im.frustumCulled = false;
    scene.add(im);
    chunk.meshes.push(im);
  }
  chunk.dirty = false;
}

function unloadChunk(key) {
  const c = chunks.get(key);
  if (!c) return;
  for (const im of c.meshes) {
    scene.remove(im);
    im.dispose();
  }
  chunks.delete(key);
}

function clearAllChunks() {
  for (const key of Array.from(chunks.keys())) unloadChunk(key);
  for (const fb of fallingBlocks) scene.remove(fb.mesh);
  fallingBlocks.length = 0;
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

function streamChunksAround(px, pz, maxBuildPerFrame = 2) {
  const pcx = chunkCoord(Math.round(px));
  const pcz = chunkCoord(Math.round(pz));
  const centerKey = `${pcx},${pcz},${renderRadius}`;

  if (centerKey !== lastCenterChunkKey) {
    lastCenterChunkKey = centerKey;
    for (const [k, c] of chunks.entries()) {
      if (Math.abs(c.cx - pcx) > renderRadius + 1 || Math.abs(c.cz - pcz) > renderRadius + 1) {
        unloadChunk(k);
      }
    }
  }

  let built = 0;
  for (let r = 0; r <= renderRadius && built < maxBuildPerFrame; r++) {
    for (let dx = -r; dx <= r && built < maxBuildPerFrame; dx++) {
      for (let dz = -r; dz <= r && built < maxBuildPerFrame; dz++) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
        const cx = pcx + dx, cz = pcz + dz;
        const k = chunkKeyOf(cx, cz);
        let c = chunks.get(k);
        if (!c) {
          c = generateChunkData(cx, cz);
          chunks.set(k, c);
        }
        if (c.dirty) {
          buildChunkMeshes(c);
          built++;
        }
      }
    }
  }
}

function startFalling(x, y, z, type) {
  let landingY = y;
  while (landingY > 1 && !isSolidBlock(x, landingY - 1, z)) landingY--;
  for (const fb of fallingBlocks) {
    if (fb.x === x && fb.z === z && fb.targetY >= landingY) landingY = fb.targetY + 1;
  }
  const mesh = new THREE.Mesh(blockGeo, blockMaterials.get(type));
  mesh.position.set(x, y, z);
  scene.add(mesh);
  fallingBlocks.push({ mesh, type, x, z, targetY: landingY, vy: 0 });
}

function writeChunkBlock(x, y, z, type) {
  if (y < 0 || y >= MAX_Y) return;
  const cx = chunkCoord(x), cz = chunkCoord(z);
  const c = chunks.get(chunkKeyOf(cx, cz));
  if (c) {
    c.data[localIdx(x - cx * CHUNK_SIZE, y, z - cz * CHUNK_SIZE)] = type ? (BLOCK_ID[type] || 0) : 0;
  }
  markChunkAndNeighborsDirty(x, z);
}

function setBlock(x, y, z, type, { checkGravity = true, withSound = false, broadcast = false, recordEdit = true } = {}) {
  x = Math.round(x);
  y = Math.max(1, Math.min(MAX_Y - 1, Math.round(y)));
  z = Math.round(z);
  if (!BLOCK_DEFS[type]) return false;
  const existing = getBlock(x, y, z);
  if (existing && existing !== 'water') return false;

  if (withSound) playSfx('place');
  if (broadcast) mp.sendBlockAdd(x, y, z, type);

  if (checkGravity && BLOCK_DEFS[type].gravity && y > 1 && !isSolidBlock(x, y - 1, z)) {
    startFalling(x, y, z, type);
    return true;
  }

  if (recordEdit) worldEdits.set(keyOf(x, y, z), type);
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

function removeBlock(x, y, z, { withSound = false, broadcast = false, recordEdit = true } = {}) {
  const t = getBlock(x, y, z);
  if (!t || t === 'bedrock' || t === 'water') return false;

  if (recordEdit) worldEdits.set(keyOf(x, y, z), null);
  writeChunkBlock(x, y, z, null);

  if (withSound) playSfx('break');
  if (broadcast) mp.sendBlockRemove(x, y, z);
  triggerColumnGravity(x, y + 1, z);
  return true;
}

function surfaceHeightAt(x, z) {
  for (let y = MAX_Y - 1; y >= 0; y--) {
    if (isSolidBlock(x, y, z)) return y + 1;
  }
  return SEA_LEVEL + 2;
}

function loadInfiniteWorld(seed, editsList = [], spawnPos = null) {
  worldSeed = seed;
  clearAllChunks();
  worldEdits.clear();
  clearMobs();

  for (const [k, t] of editsList) {
    worldEdits.set(k, t);
  }

  const sx = spawnPos ? spawnPos[0] : 0;
  const sz = spawnPos ? spawnPos[2] : 0;
  streamChunksAround(sx, sz, 9);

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
}

function getWorldSyncData() {
  return { seed: worldSeed, edits: Array.from(worldEdits.entries()) };
}

function applyWorldSyncData(data) {
  loadInfiniteWorld(data.seed || 1337, data.edits || []);
  if (inMainMenu) enterGameFromMenu();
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
  const maxStack = ITEM_DEFS[id].kind === 'tool' ? 1 : MAX_STACK;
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
      inventory[i] = { id, count: add };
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

// --- HUD & Menu DOM ---
const mainMenuEl = document.getElementById('main-menu');
const menuSeedInput = document.getElementById('menu-seed');
const menuDeviceHint = document.getElementById('menu-device-hint');
const menuRenderRange = document.getElementById('menu-render-range');
const menuRenderVal = document.getElementById('menu-render-val');
const pauseRenderRange = document.getElementById('pause-render-range');
const pauseRenderVal = document.getElementById('pause-render-val');
const pauseSensRange = document.getElementById('pause-sens-range');
const pauseSensVal = document.getElementById('pause-sens-val');
const pauseAutoJumpChk = document.getElementById('pause-autojump');
const btnContinue = document.getElementById('btn-menu-continue');
const topbarEl = document.getElementById('topbar');
const bottomHudEl = document.getElementById('bottom-hud');
const chatBoxEl = document.getElementById('chat-box');
const hpBarEl = document.getElementById('hp-bar');
const hungerBarEl = document.getElementById('hunger-bar');
const heldLabelEl = document.getElementById('held-label');
const hotbarEl = document.getElementById('hotbar');
const damageFlashEl = document.getElementById('damage-flash');
const deathOverlayEl = document.getElementById('death-overlay');
const deathReasonEl = document.getElementById('death-reason');
const timeBadgeEl = document.getElementById('time-badge');
const coordsBadgeEl = document.getElementById('coords-badge');
const seedBadgeEl = document.getElementById('seed-badge');

function syncMobileSettingsUi() {
  if (pauseSensRange) pauseSensRange.value = String(touchSensitivity);
  if (pauseSensVal) pauseSensVal.textContent = `${touchSensitivity.toFixed(1)}x`;
  if (pauseAutoJumpChk) pauseAutoJumpChk.checked = autoJumpEnabled;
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
  for (let i = 0; i < 10; i++) hpHtml += `<span class="stat-icon${i < hearts ? '' : ' empty'}">❤️</span>`;
  hpBarEl.innerHTML = hpHtml;

  const foods = Math.ceil(player.hunger / 2);
  let foodHtml = '';
  for (let i = 0; i < 10; i++) foodHtml += `<span class="stat-icon${i < foods ? '' : ' empty'}">🍖</span>`;
  hungerBarEl.innerHTML = foodHtml;
}

function updateHeldVisual() {
  const slot = inventory[selectedSlot];
  if (!slot) {
    heldMesh.material = handMat;
    heldMesh.scale.set(0.65, 1.1, 0.65);
    heldLabelEl.textContent = '맨손';
    return;
  }
  const def = ITEM_DEFS[slot.id];
  heldLabelEl.textContent = `${def.name}${slot.count > 1 ? ` ×${slot.count}` : ''}`;
  if (def.kind === 'block') {
    heldMesh.material = blockMaterials.get(def.block);
    heldMesh.scale.set(1, 1, 1);
  } else {
    heldMesh.material = handMat;
    heldMesh.scale.set(0.6, 1.2, 0.4);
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
      const def = ITEM_DEFS[slot.id];
      if (def.kind === 'block') {
        inner += `<img class="slot-swatch" src="${blockSwatches.get(def.block)}" alt="${def.name}" />`;
      } else {
        inner += `<span class="slot-emoji">${def.emoji}</span>`;
      }
      if (slot.count > 1) inner += `<span class="slot-count">${slot.count}</span>`;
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

function hurtPlayer(amount, reason = '몬스터에게 공격받았습니다.') {
  if (player.dead || player.hurtCooldown > 0 || inMainMenu) return;
  player.hp = Math.max(0, player.hp - amount);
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
  const sy = surfaceHeightAt(0, 0);
  player.pos.set(0, Math.max(SEA_LEVEL + 1, sy) + 0.2, 0);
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

// --- Main Menu Transitions ---
function refreshContinueButton() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      if (saved.sync?.seed) {
        btnContinue.classList.remove('hidden');
        btnContinue.textContent = `저장된 월드 이어하기 (시드: ${saved.sync.seed})`;
        return;
      }
    }
  } catch {}
  btnContinue.classList.add('hidden');
}

function enterGameFromMenu() {
  inMainMenu = false;
  mainMenuEl.classList.add('hidden');
  topbarEl.classList.remove('hidden');
  bottomHudEl.classList.remove('hidden');
  chatBoxEl.classList.remove('hidden');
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
  closeCraftModal();
  closeMpModal();
  closeChat();
  topbarEl.classList.add('hidden');
  bottomHudEl.classList.add('hidden');
  chatBoxEl.classList.add('hidden');
  heldMesh.visible = false;
  refreshContinueButton();
  mainMenuEl.classList.remove('hidden');
}

document.getElementById('btn-seed-random').addEventListener('click', () => {
  menuSeedInput.value = String(Math.floor(10000 + Math.random() * 899999));
});

document.getElementById('btn-menu-new').addEventListener('click', () => {
  ensureAudio();
  const seed = parseSeedInput(menuSeedInput.value);
  menuSeedInput.value = String(seed);
  loadInfiniteWorld(seed, []);
  resetStarterInventory();
  enterGameFromMenu();
  showToast(`무한 월드 생성 완료 (시드: ${seed})`);
});

btnContinue.addEventListener('click', () => {
  ensureAudio();
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved?.sync?.seed) {
      loadInfiniteWorld(saved.sync.seed, saved.sync.edits || [], saved.pos || null);
      if (Array.isArray(saved.inventory)) {
        for (let i = 0; i < INV_SIZE; i++) inventory[i] = saved.inventory[i] || null;
      } else {
        resetStarterInventory();
      }
      enterGameFromMenu();
      showToast(`저장된 월드를 불러왔습니다 (시드: ${saved.sync.seed})`);
    }
  } catch {
    showToast('저장된 월드를 불러오지 못했습니다.');
  }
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
  if (src && dst && src.id === dst.id && ITEM_DEFS[src.id].kind !== 'tool') {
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
  if (!src || src.count < 2 || ITEM_DEFS[src.id].kind === 'tool') return;
  const emptyIdx = inventory.findIndex((s) => !s);
  if (emptyIdx === -1) {
    showToast('빈 슬롯이 없습니다.');
    return;
  }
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
  const name = ITEM_DEFS[inventory[invSelectedIdx].id].name;
  inventory[invSelectedIdx] = null;
  invSelectedIdx = null;
  playSfx('break');
  renderHotbar();
  renderInventoryModal();
  showToast(`${name} 버림`);
}

function sortBackpack() {
  const order = { tool: 0, food: 1, block: 2, mat: 3 };
  const merged = new Map();
  const tools = [];
  for (let i = 9; i < INV_SIZE; i++) {
    const s = inventory[i];
    if (!s) continue;
    if (ITEM_DEFS[s.id].kind === 'tool') tools.push(s);
    else merged.set(s.id, (merged.get(s.id) || 0) + s.count);
    inventory[i] = null;
  }
  const stacks = [...tools];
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
  for (let i = 0; i < stacks.length && 9 + i < INV_SIZE; i++) {
    inventory[9 + i] = stacks[i];
  }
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
    const def = ITEM_DEFS[slot.id];
    if (def.kind === 'block') {
      inner += `<img class="slot-swatch" src="${blockSwatches.get(def.block)}" alt="${def.name}" />`;
    } else {
      inner += `<span class="slot-emoji">${def.emoji}</span>`;
    }
    if (slot.count > 1) inner += `<span class="slot-count">${slot.count}</span>`;
  }
  div.innerHTML = inner;
  div.addEventListener('click', () => handleInvSlotClick(idx));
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
        <strong>${outDef.emoji ? `${outDef.emoji} ` : ''}${outDef.name} ×${r.count} <small>${r.note}</small></strong>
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

function renderInventoryModal() {
  invBackpackEl.innerHTML = '';
  for (let i = 9; i < INV_SIZE; i++) invBackpackEl.appendChild(makeInvSlotEl(i, false));

  invHotbarEl.innerHTML = '';
  for (let i = 0; i < 9; i++) invHotbarEl.appendChild(makeInvSlotEl(i, true));

  const picked = invSelectedIdx !== null ? inventory[invSelectedIdx] : null;
  invDetailEl.textContent = describeItem(picked);
  btnInvSplit.disabled = !(picked && picked.count >= 2 && ITEM_DEFS[picked.id].kind !== 'tool');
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

// --- Zombies ---
const mobs = [];
let mobSpawnTimer = 0;

function createZombieMesh() {
  const g = new THREE.Group();
  const skin = new THREE.MeshLambertMaterial({ color: '#4d8b31' });
  const shirt = new THREE.MeshLambertMaterial({ color: '#0284c7' });
  const pants = new THREE.MeshLambertMaterial({ color: '#3b2f63' });
  const eye = new THREE.MeshBasicMaterial({ color: '#0f172a' });

  const legGeo = new THREE.BoxGeometry(0.24, 0.65, 0.24);
  const lLeg = new THREE.Mesh(legGeo, pants); lLeg.position.set(-0.14, 0.325, 0);
  const rLeg = new THREE.Mesh(legGeo, pants); rLeg.position.set(0.14, 0.325, 0);
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.66, 0.28), shirt); body.position.set(0, 0.98, 0);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 0.48), skin); head.position.set(0, 1.56, 0);
  const lEye = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.02), eye); lEye.position.set(-0.1, 1.58, -0.25);
  const rEye = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.02), eye); rEye.position.set(0.1, 1.58, -0.25);
  const armGeo = new THREE.BoxGeometry(0.18, 0.2, 0.62);
  const lArm = new THREE.Mesh(armGeo, skin); lArm.position.set(-0.37, 1.15, -0.25);
  const rArm = new THREE.Mesh(armGeo, skin); rArm.position.set(0.37, 1.15, -0.25);

  g.add(lLeg, rLeg, body, head, lEye, rEye, lArm, rArm);
  return g;
}

function spawnZombie() {
  if (mobs.length >= 6 || inMainMenu) return;
  const angle = Math.random() * Math.PI * 2;
  const dist = 10 + Math.random() * 14;
  const x = Math.round(player.pos.x + Math.cos(angle) * dist);
  const z = Math.round(player.pos.z + Math.sin(angle) * dist);
  const y = surfaceHeightAt(x, z);
  if (y <= SEA_LEVEL) return;

  const mesh = createZombieMesh();
  mesh.position.set(x, y, z);
  const mob = { mesh, pos: new THREE.Vector3(x, y, z), hp: 16, vy: 0, attackCd: 0 };
  mesh.traverse((child) => { child.userData.mob = mob; });
  scene.add(mesh);
  mobs.push(mob);
}

function clearMobs() {
  for (const m of mobs) scene.remove(m.mesh);
  mobs.length = 0;
}

function hitMob(mob) {
  const slot = inventory[selectedSlot];
  const dmg = (slot && ITEM_DEFS[slot.id]?.damage) || 2;
  mob.hp -= dmg;
  playSfx('hit');

  const kb = mob.pos.clone().sub(player.pos);
  kb.y = 0;
  if (kb.lengthSq() > 0.001) kb.normalize();
  mob.pos.x += kb.x * 0.7;
  mob.pos.z += kb.z * 0.7;
  mob.vy = 4.5;

  if (mob.hp <= 0) {
    scene.remove(mob.mesh);
    const idx = mobs.indexOf(mob);
    if (idx !== -1) mobs.splice(idx, 1);
    addItem('meat', 1);
    showToast('좀비 처치! 🍖 고기 +1');
  }
}

function updateMobs(dt, isNight) {
  if (inMainMenu) return;
  mobSpawnTimer += dt;
  const spawnInterval = isNight ? 6 : 22;
  if (mobSpawnTimer >= spawnInterval) {
    mobSpawnTimer = 0;
    if (isNight || mobs.length < 2) spawnZombie();
  }

  for (let i = mobs.length - 1; i >= 0; i--) {
    const m = mobs[i];
    m.attackCd = Math.max(0, m.attackCd - dt);
    const dx = player.pos.x - m.pos.x;
    const dz = player.pos.z - m.pos.z;
    const dist = Math.hypot(dx, dz);

    if (dist > 44) {
      scene.remove(m.mesh);
      mobs.splice(i, 1);
      continue;
    }

    if (dist > 0.8 && dist < 28) {
      const speed = isNight ? 2.5 : 1.7;
      const nx = m.pos.x + (dx / dist) * speed * dt;
      const nz = m.pos.z + (dz / dist) * speed * dt;
      const targetGround = surfaceHeightAt(Math.round(nx), Math.round(nz));
      if (targetGround <= m.pos.y + 1.2) {
        m.pos.x = nx;
        m.pos.z = nz;
      }
      m.mesh.rotation.y = Math.atan2(-dx, -dz);
    }

    const floorY = surfaceHeightAt(Math.round(m.pos.x), Math.round(m.pos.z));
    m.vy -= 22 * dt;
    m.pos.y += m.vy * dt;
    if (m.pos.y <= floorY) {
      m.pos.y = floorY;
      m.vy = 0;
    }

    m.mesh.position.copy(m.pos);

    if (dist < 1.25 && Math.abs(player.pos.y - m.pos.y) < 1.5 && m.attackCd <= 0 && !player.dead) {
      m.attackCd = 1.1;
      hurtPlayer(3, '좀비에게 당했습니다.');
    }
  }
}

// --- Day / Night Cycle ---
let worldTime = 0.15;
let dayCount = 1;
const daySky = new THREE.Color('#87ceeb');
const sunsetSky = new THREE.Color('#f97316');
const nightSky = new THREE.Color('#0b1120');
const curSky = new THREE.Color();

function updateDayNight(dt) {
  if (!inMainMenu) {
    worldTime += dt / 150;
    if (worldTime >= 1) {
      worldTime -= 1;
      dayCount++;
    }
  }
  const isNight = worldTime >= 0.55 && worldTime < 0.92;
  if (worldTime < 0.45) {
    curSky.copy(daySky);
    sunLight.intensity = 1.1;
    hemiLight.intensity = 0.85;
  } else if (worldTime < 0.55) {
    const t = (worldTime - 0.45) / 0.1;
    curSky.copy(daySky).lerp(sunsetSky, t);
    sunLight.intensity = 1.1 - t * 0.7;
    hemiLight.intensity = 0.85 - t * 0.4;
  } else if (worldTime < 0.92) {
    curSky.copy(nightSky);
    sunLight.intensity = 0.25;
    hemiLight.intensity = 0.35;
  } else {
    const t = (worldTime - 0.92) / 0.08;
    curSky.copy(nightSky).lerp(daySky, t);
    sunLight.intensity = 0.25 + t * 0.85;
    hemiLight.intensity = 0.35 + t * 0.5;
  }

  scene.background.copy(curSky);
  scene.fog.color.copy(curSky);
  timeBadgeEl.textContent = isNight ? `🌙 밤 (${dayCount}일차)` : `☀️ 낮 (${dayCount}일차)`;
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
function raycastVoxel(maxDist = 5.5) {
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
    if (type && type !== 'water') {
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

function handleRightClick() {
  const slot = inventory[selectedSlot];
  if (!slot) return;
  const def = ITEM_DEFS[slot.id];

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
    if (blockOverlapsPlayer(tx, ty, tz)) return;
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
    return;
  }

  const hit = raycastVoxel(5.5);
  if (!hit) {
    miningKey = null;
    miningProgress = 0;
    mineBarEl.classList.add('hidden');
    return;
  }

  const def = BLOCK_DEFS[hit.type];
  if (!def || !isFinite(def.hardness)) {
    mineBarEl.classList.add('hidden');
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
  if (swingTimer <= 0) swingTimer = 0.18;

  if (miningProgress >= 1) {
    removeBlock(hit.x, hit.y, hit.z, { withSound: true, broadcast: true });
    if (hit.type === 'leaves' && Math.random() < 0.25) {
      addItem('apple', 1);
      showToast('🍎 사과를 얻었습니다!');
    } else if (def.drop) {
      addItem(def.drop, 1);
    }
    player.hunger = Math.max(0, player.hunger - 0.15);
    renderStatusBars();
    miningProgress = 0;
    miningKey = null;
    mineBarEl.classList.add('hidden');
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
  if (system) {
    div.textContent = text;
  } else {
    const strong = document.createElement('strong');
    strong.textContent = `${name}:`;
    div.appendChild(strong);
    div.appendChild(document.createTextNode(text));
  }
  chatLogEl.appendChild(div);
  while (chatLogEl.children.length > 25) chatLogEl.removeChild(chatLogEl.firstChild);
  chatLogEl.scrollTop = chatLogEl.scrollHeight;
}

const isAnyModalOpen = () => !mpModal.classList.contains('hidden') || !craftModal.classList.contains('hidden');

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
  onRemoteBlockAdd: (x, y, z, blockType) => setBlock(x, y, z, blockType, { checkGravity: true }),
  onRemoteBlockRemove: (x, y, z) => removeBlock(x, y, z),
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
  closeChat();
  lockPointer();
});

const btnSound = document.getElementById('btn-sound');
btnSound.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  btnSound.textContent = soundEnabled ? '소리: 켜짐' : '소리: 꺼짐';
});

function saveCurrentWorld(silent = false) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      sync: getWorldSyncData(),
      inventory,
      pos: [player.pos.x, player.pos.y, player.pos.z],
    }));
    if (!silent) showToast('서바이벌 월드 저장 완료!');
  } catch {
    if (!silent) showToast('저장할 수 없는 환경입니다.');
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
    if (e.code === 'Escape') { closeCraftModal(); closeMpModal(); }
    return;
  }
  if (e.code === 'KeyT' && isActivePlay()) {
    e.preventDefault();
    openChat();
    return;
  }
  if (e.code === 'KeyQ' && isActivePlay() && inventory[selectedSlot]) {
    consumeSelectedSlot(1);
    playSfx('break');
    showToast('들고 있던 아이템 1개 버림');
    return;
  }
  if (e.key >= '1' && e.key <= '9') selectSlot(Number(e.key) - 1);
  keys.add(e.code);
});

window.addEventListener('keyup', (e) => keys.delete(e.code));

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- Player Physics & Survival Loop ---
function updatePlayer(dt) {
  if (inMainMenu) {
    menuOrbitAngle += dt * 0.14;
    const r = 20;
    camera.position.set(Math.cos(menuOrbitAngle) * r, SEA_LEVEL + 16, Math.sin(menuOrbitAngle) * r);
    camera.lookAt(0, SEA_LEVEL + 5, 0);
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
  const moveLen = Math.hypot(moveX, moveZ);
  const sneaking = keys.has('ShiftLeft') || keys.has('ShiftRight') || touchSneak;
  const speed = inWater ? 3.2 : (sneaking ? 2.8 : 5.8);
  if (moveLen > 0) {
    moveX = (moveX / moveLen) * speed;
    moveZ = (moveZ / moveLen) * speed;
  }

  if (inWater) {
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
    hurtPlayer(20, '공허로 떨어졌습니다.');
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

  player.hungerTimer += dt * (moveLen > 0.1 ? 1.5 : 0.35);
  if (player.hungerTimer >= 18) {
    player.hungerTimer = 0;
    if (player.hunger > 0) {
      player.hunger = Math.max(0, player.hunger - 1);
      renderStatusBars();
    } else {
      hurtPlayer(1, '굶주림으로 쓰러졌습니다.');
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

  const eyeOffset = sneaking ? player.eyeHeight - 0.25 : player.eyeHeight;
  const bob = player.grounded && moveLen > 0.1 ? Math.sin(player.walkPhase) * 0.045 : 0;
  if (moveLen > 0.1) player.walkPhase += dt * 11;
  camera.position.set(player.pos.x, player.pos.y + eyeOffset + bob, player.pos.z);

  if (swingTimer > 0) {
    swingTimer = Math.max(0, swingTimer - dt);
    const p = Math.sin((swingTimer / 0.16) * Math.PI);
    heldMesh.position.set(0.44 - p * 0.1, -0.36 - p * 0.08, -0.64 - p * 0.12);
    heldMesh.rotation.set(0.25 + p * 0.65, 0.55, 0.08 + p * 0.25);
  } else {
    heldMesh.position.set(0.44, -0.36 + bob * 0.5, -0.64);
    heldMesh.rotation.set(0.25, 0.55, 0.08);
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

  coordsBadgeEl.textContent = `X:${Math.round(player.pos.x)} Y:${Math.round(player.pos.y)} Z:${Math.round(player.pos.z)}`;
  mp.sendLocalPlayerState(player.pos, yaw, pitch, performance.now());
}

// --- Mobile Touch Controls (PE-style Direct Screen Tap/Hold + Buttons) ---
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
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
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

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  const isNight = updateDayNight(dt);
  updatePlayer(dt);
  updateMining(dt);
  updateMobs(dt, isNight);
  mp.updateAvatars(dt);

  const cxTarget = inMainMenu ? 0 : player.pos.x;
  const czTarget = inMainMenu ? 0 : player.pos.z;
  streamChunksAround(cxTarget, czTarget, 2);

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

  renderer.render(scene, camera);
}

// --- Init ---
function init() {
  applyRenderDistance(renderRadius);
  updateDeviceHint();
  refreshContinueButton();
  menuSeedInput.value = String(Math.floor(10000 + Math.random() * 899999));

  loadInfiniteWorld(1337, []);
  resetStarterInventory();

  topbarEl.classList.add('hidden');
  bottomHudEl.classList.add('hidden');
  chatBoxEl.classList.add('hidden');
  pauseOverlay.classList.add('hidden');

  const urlRoom = new URLSearchParams(window.location.search).get('room');
  if (urlRoom) {
    mpRoomInput.value = urlRoom;
    openMpModal();
  }

  animate();
}

init();
