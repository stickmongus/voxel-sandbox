import { MultiplayerManager } from './multiplayer.js?v=3';

const STORAGE_KEY = 'voxel-survival-world-v2';
const WORLD_RADIUS = 10;

// --- Item & Block Definitions ---
const BLOCK_DEFS = {
  grass:   { name: '잔디', base: '#4ea832', accent: '#3c8924', hardness: 0.45, drop: 'dirt' },
  dirt:    { name: '흙', base: '#8b5a2b', accent: '#6e4520', hardness: 0.4, drop: 'dirt' },
  stone:   { name: '돌', base: '#7c8594', accent: '#606978', hardness: 1.5, pickaxe: true, drop: 'stone' },
  coal:    { name: '석탄 광석', base: '#7c8594', accent: '#1e293b', ore: true, hardness: 1.8, pickaxe: true, drop: 'coal' },
  iron:    { name: '철 광석', base: '#7c8594', accent: '#e2a378', ore: true, hardness: 2.1, pickaxe: true, drop: 'iron' },
  log:     { name: '원목', base: '#6b4423', accent: '#4a2e16', hardness: 0.9, drop: 'log' },
  leaves:  { name: '나뭇잎', base: '#2e7d32', accent: '#1b5e20', hardness: 0.25, drop: 'leaves' },
  plank:   { name: '판자', base: '#c4935a', accent: '#9e703c', hardness: 0.7, drop: 'plank' },
  sand:    { name: '모래', base: '#e2c779', accent: '#c9ae60', hardness: 0.4, gravity: true, drop: 'sand' },
  torch:   { name: '횃불 블록', base: '#fde047', accent: '#f59e0b', emissive: '#f59e0b', hardness: 0.2, drop: 'torch' },
  bedrock: { name: '기반암', base: '#334155', accent: '#0f172a', hardness: Infinity, drop: null },
};

const ITEM_DEFS = {
  dirt:    { name: '흙', kind: 'block', block: 'dirt' },
  stone:   { name: '돌', kind: 'block', block: 'stone' },
  log:     { name: '원목', kind: 'block', block: 'log' },
  plank:   { name: '판자', kind: 'block', block: 'plank' },
  sand:    { name: '모래', kind: 'block', block: 'sand' },
  torch:   { name: '횃불 블록', kind: 'block', block: 'torch' },
  leaves:  { name: '나뭇잎', kind: 'block', block: 'leaves' },
  coal:    { name: '석탄', kind: 'mat', emoji: '🪨' },
  iron:    { name: '철 원석', kind: 'mat', emoji: '⚙️' },
  stick:   { name: '막대기', kind: 'mat', emoji: '🥢' },
  wood_pick:  { name: '나무 곡괭이', kind: 'tool', emoji: '⛏️', mineSpeed: 2.6, damage: 3 },
  stone_pick: { name: '돌 곡괭이', kind: 'tool', emoji: '⛏️', mineSpeed: 4.2, damage: 4 },
  wood_sword: { name: '나무 검', kind: 'tool', emoji: '🗡️', mineSpeed: 1.2, damage: 6 },
  stone_sword:{ name: '돌 검', kind: 'tool', emoji: '⚔️', mineSpeed: 1.2, damage: 9 },
  apple:   { name: '사과', kind: 'food', emoji: '🍎', hunger: 4, heal: 2 },
  meat:    { name: '고기', kind: 'food', emoji: '🍖', hunger: 6, heal: 4 },
};

const RECIPES = [
  { out: 'plank', count: 4, cost: { log: 1 }, desc: '원목 1 → 판자 4' },
  { out: 'stick', count: 4, cost: { plank: 2 }, desc: '판자 2 → 막대기 4' },
  { out: 'torch', count: 4, cost: { coal: 1, stick: 1 }, desc: '석탄 1 + 막대기 1 → 횃불 블록 4' },
  { out: 'wood_pick', count: 1, cost: { plank: 3, stick: 2 }, desc: '판자 3 + 막대기 2 → 돌 채굴 2.6배' },
  { out: 'stone_pick', count: 1, cost: { stone: 3, stick: 2 }, desc: '돌 3 + 막대기 2 → 돌/광석 채굴 4.2배' },
  { out: 'wood_sword', count: 1, cost: { plank: 2, stick: 1 }, desc: '판자 2 + 막대기 1 → 공격력 6' },
  { out: 'stone_sword', count: 1, cost: { stone: 2, stick: 1 }, desc: '돌 2 + 막대기 1 → 공격력 9' },
];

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

// --- Three.js Scene ---
const canvas = document.getElementById('viewport');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = false;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#87ceeb');
scene.fog = new THREE.Fog('#87ceeb', 28, 80);

const camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.08, 120);
camera.rotation.order = 'YXZ';
scene.add(camera);

const hemiLight = new THREE.HemisphereLight('#e0f2fe', '#475569', 0.85);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight('#ffffff', 1.1);
sunLight.position.set(18, 32, 16);
sunLight.castShadow = false;
scene.add(sunLight);

// --- Built-in Pointer Lock Controller ---
let isLocked = false;
let yaw = 0;
let pitch = -0.15;

function lockPointer() {
  if (canvas.requestPointerLock) {
    try { canvas.requestPointerLock(); } catch {}
  }
}

function unlockPointer() {
  if (document.pointerLockElement && document.exitPointerLock) {
    try { document.exitPointerLock(); } catch {}
  }
}

document.addEventListener('pointerlockchange', () => {
  isLocked = document.pointerLockElement === canvas;
  if (isLocked) {
    pauseOverlay.classList.add('hidden');
    crosshairWrap.classList.remove('hidden');
  } else {
    isMining = false;
    crosshairWrap.classList.add('hidden');
    if (!player.dead && !chatOpen && !isAnyModalOpen()) {
      pauseOverlay.classList.remove('hidden');
    }
  }
});

document.addEventListener('mousemove', (e) => {
  if (!isLocked) return;
  yaw -= e.movementX * 0.0022;
  pitch = Math.max(-1.48, Math.min(1.48, pitch - e.movementY * 0.0022));
});

// --- Procedural Block Textures ---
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
for (const [id, def] of Object.entries(BLOCK_DEFS)) {
  const { texture, dataUrl } = createBlockTexture(id, def);
  blockSwatches.set(id, dataUrl);
  blockMaterials.set(
    id,
    new THREE.MeshLambertMaterial({
      map: texture,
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
camera.add(heldMesh);
let swingTimer = 0;

// --- World State & Visibility Culling ---
const blockGeo = new THREE.BoxGeometry(1, 1, 1);
const blockMap = new Map();
const fallingBlocks = [];

const highlightMesh = new THREE.Mesh(
  new THREE.BoxGeometry(1.03, 1.03, 1.03),
  new THREE.MeshBasicMaterial({ color: '#ffffff', wireframe: true, transparent: true, opacity: 0.78 })
);
highlightMesh.visible = false;
scene.add(highlightMesh);

const keyOf = (x, y, z) => `${x},${y},${z}`;
const hasSolidBlock = (x, y, z) => blockMap.has(keyOf(x, y, z));

const DIRS = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
function isExposed(x, y, z) {
  for (let i = 0; i < 6; i++) {
    if (!blockMap.has(keyOf(x + DIRS[i][0], y + DIRS[i][1], z + DIRS[i][2]))) return true;
  }
  return false;
}
function refreshNeighborhoodVisibility(x, y, z) {
  const self = blockMap.get(keyOf(x, y, z));
  if (self) self.mesh.visible = isExposed(x, y, z);
  for (let i = 0; i < 6; i++) {
    const nx = x + DIRS[i][0], ny = y + DIRS[i][1], nz = z + DIRS[i][2];
    const n = blockMap.get(keyOf(nx, ny, nz));
    if (n) n.mesh.visible = isExposed(nx, ny, nz);
  }
}
function refreshAllVisibility() {
  for (const entry of blockMap.values()) {
    entry.mesh.visible = isExposed(entry.x, entry.y, entry.z);
  }
}

function startFalling(mesh, x, y, z, type) {
  let landingY = y;
  while (landingY > 1 && !blockMap.has(keyOf(x, landingY - 1, z))) landingY--;
  for (const fb of fallingBlocks) {
    if (fb.x === x && fb.z === z && fb.targetY >= landingY) landingY = fb.targetY + 1;
  }
  fallingBlocks.push({ mesh, type, x, z, targetY: landingY, vy: 0 });
}

function addBlock(x, y, z, type, { checkGravity = true, withSound = false, broadcast = false } = {}) {
  x = Math.round(x);
  y = Math.max(0, Math.round(y));
  z = Math.round(z);
  const k = keyOf(x, y, z);
  if (blockMap.has(k) || !BLOCK_DEFS[type]) return false;

  const def = BLOCK_DEFS[type];
  const mesh = new THREE.Mesh(blockGeo, blockMaterials.get(type));
  mesh.position.set(x, y, z);
  mesh.userData = { x, y, z, type };
  scene.add(mesh);

  if (withSound) playSfx('place');
  if (broadcast) mp.sendBlockAdd(x, y, z, type);

  if (checkGravity && def.gravity && y > 1 && !blockMap.has(keyOf(x, y - 1, z))) {
    startFalling(mesh, x, y, z, type);
    return true;
  }

  blockMap.set(k, { x, y, z, type, mesh });
  if (checkGravity) refreshNeighborhoodVisibility(x, y, z);
  return true;
}

function triggerColumnGravity(x, startY, z) {
  let y = startY;
  while (blockMap.has(keyOf(x, y, z))) {
    const entry = blockMap.get(keyOf(x, y, z));
    if (!BLOCK_DEFS[entry.type]?.gravity) break;
    blockMap.delete(keyOf(x, y, z));
    startFalling(entry.mesh, x, y, z, entry.type);
    y++;
  }
}

function removeBlock(x, y, z, { withSound = false, broadcast = false } = {}) {
  const k = keyOf(x, y, z);
  const entry = blockMap.get(k);
  if (!entry || entry.type === 'bedrock') return false;

  scene.remove(entry.mesh);
  blockMap.delete(k);
  if (withSound) playSfx('break');
  if (broadcast) mp.sendBlockRemove(x, y, z);
  refreshNeighborhoodVisibility(x, y, z);
  triggerColumnGravity(x, y + 1, z);
  return true;
}

function clearWorld() {
  for (const entry of blockMap.values()) scene.remove(entry.mesh);
  for (const fb of fallingBlocks) scene.remove(fb.mesh);
  blockMap.clear();
  fallingBlocks.length = 0;
  clearMobs();
}

function surfaceHeightAt(x, z) {
  for (let y = 20; y >= 0; y--) {
    if (hasSolidBlock(x, y, z)) return y + 1;
  }
  return 5;
}

function buildSurvivalWorld() {
  clearWorld();

  for (let x = -WORLD_RADIUS; x <= WORLD_RADIUS; x++) {
    for (let z = -WORLD_RADIUS; z <= WORLD_RADIUS; z++) {
      const h = 3 + Math.round(Math.sin(x * 0.28) * 1.1 + Math.cos(z * 0.28) * 1.1);
      addBlock(x, 0, z, 'bedrock', { checkGravity: false });

      for (let y = 1; y < h; y++) {
        let type = 'stone';
        if (y === h - 1) {
          type = 'dirt';
        } else {
          const r = Math.random();
          if (r < 0.1) type = 'coal';
          else if (r < 0.15) type = 'iron';
        }
        addBlock(x, y, z, type, { checkGravity: false });
      }

      const isEdgeSand = Math.abs(x) >= WORLD_RADIUS - 1 || Math.abs(z) >= WORLD_RADIUS - 1;
      addBlock(x, h, z, isEdgeSand ? 'sand' : 'grass', { checkGravity: false });
    }
  }

  const treeSpots = [[-5, -4], [5, -5], [-6, 5], [6, 4], [0, -7], [7, -1]];
  for (const [tx, tz] of treeSpots) {
    const baseY = surfaceHeightAt(tx, tz);
    for (let dy = 0; dy < 4; dy++) addBlock(tx, baseY + dy, tz, 'log', { checkGravity: false });
    for (let lx = -1; lx <= 1; lx++) {
      for (let lz = -1; lz <= 1; lz++) {
        for (let ly = 3; ly <= 4; ly++) {
          if (lx === 0 && lz === 0 && ly === 3) continue;
          addBlock(tx + lx, baseY + ly, tz + lz, 'leaves', { checkGravity: false });
        }
      }
    }
    addBlock(tx, baseY + 5, tz, 'leaves', { checkGravity: false });
  }

  refreshAllVisibility();
  respawnPlayer(false);
}

function serializeWorld() {
  return Array.from(blockMap.values()).map(({ x, y, z, type }) => [x, y, z, type]);
}

function applyWorldSnapshot(blocks) {
  clearWorld();
  for (const [x, y, z, type] of blocks) {
    addBlock(x, y, z, type, { checkGravity: false });
  }
  refreshAllVisibility();
  respawnPlayer(false);
}

// --- Survival Player State & Inventory ---
const player = {
  pos: new THREE.Vector3(0, 6, 0),
  vel: new THREE.Vector3(0, 0, 0),
  halfW: 0.3,
  height: 1.75,
  eyeHeight: 1.56,
  grounded: false,
  fallStartY: 6,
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

const inventory = Array(9).fill(null);
let selectedSlot = 0;

function resetStarterInventory() {
  inventory.fill(null);
  addItem('wood_pick', 1);
  addItem('apple', 3);
  addItem('torch', 4);
}

function addItem(id, count = 1) {
  if (!ITEM_DEFS[id] || count <= 0) return false;
  const isTool = ITEM_DEFS[id].kind === 'tool';
  if (!isTool) {
    for (let i = 0; i < inventory.length; i++) {
      if (inventory[i]?.id === id) {
        inventory[i].count += count;
        renderHotbar();
        return true;
      }
    }
  }
  for (let i = 0; i < inventory.length; i++) {
    if (!inventory[i]) {
      inventory[i] = { id, count };
      renderHotbar();
      return true;
    }
  }
  showToast('인벤토리가 가득 찼습니다!');
  return false;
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

// --- Survival HUD ---
const hpBarEl = document.getElementById('hp-bar');
const hungerBarEl = document.getElementById('hunger-bar');
const heldLabelEl = document.getElementById('held-label');
const hotbarEl = document.getElementById('hotbar');
const damageFlashEl = document.getElementById('damage-flash');
const deathOverlayEl = document.getElementById('death-overlay');
const deathReasonEl = document.getElementById('death-reason');
const timeBadgeEl = document.getElementById('time-badge');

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
  if (player.dead || player.hurtCooldown > 0) return;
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
  player.pos.set(0, sy + 0.2, 0);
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

// --- Crafting UI ---
const craftModal = document.getElementById('craft-modal');
const craftListEl = document.getElementById('craft-list');

function renderCrafting() {
  craftListEl.innerHTML = '';
  for (const r of RECIPES) {
    const outDef = ITEM_DEFS[r.out];
    const canCraft = Object.entries(r.cost).every(([id, need]) => countItem(id) >= need);
    const row = document.createElement('div');
    row.className = 'craft-row';
    row.innerHTML = `
      <div class="craft-info">
        <strong>${outDef.emoji ? `${outDef.emoji} ` : ''}${outDef.name} ×${r.count}</strong>
        <span>${r.desc}</span>
      </div>
      <button class="${canCraft ? 'primary' : ''}" ${canCraft ? '' : 'disabled'}>제작</button>
    `;
    row.querySelector('button').addEventListener('click', () => {
      if (!Object.entries(r.cost).every(([id, need]) => countItem(id) >= need)) return;
      for (const [id, need] of Object.entries(r.cost)) consumeItem(id, need);
      addItem(r.out, r.count);
      playSfx('place');
      renderCrafting();
    });
    craftListEl.appendChild(row);
  }
}

function openCraftModal() {
  unlockPointer();
  pauseOverlay.classList.add('hidden');
  renderCrafting();
  craftModal.classList.remove('hidden');
}

function closeCraftModal() {
  craftModal.classList.add('hidden');
}

document.getElementById('btn-craft').addEventListener('click', openCraftModal);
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
  if (mobs.length >= 5) return;
  const angle = Math.random() * Math.PI * 2;
  const dist = 7 + Math.random() * 6;
  const x = Math.max(-WORLD_RADIUS + 1, Math.min(WORLD_RADIUS - 1, Math.round(player.pos.x + Math.cos(angle) * dist)));
  const z = Math.max(-WORLD_RADIUS + 1, Math.min(WORLD_RADIUS - 1, Math.round(player.pos.z + Math.sin(angle) * dist)));
  const y = surfaceHeightAt(x, z);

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
  mobSpawnTimer += dt;
  const spawnInterval = isNight ? 7 : 22;
  if (mobSpawnTimer >= spawnInterval) {
    mobSpawnTimer = 0;
    if (isNight || mobs.length === 0) spawnZombie();
  }

  for (const m of mobs) {
    m.attackCd = Math.max(0, m.attackCd - dt);
    const dx = player.pos.x - m.pos.x;
    const dz = player.pos.z - m.pos.z;
    const dist = Math.hypot(dx, dz);

    if (dist > 0.8 && dist < 24) {
      const speed = isNight ? 2.4 : 1.7;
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
  worldTime += dt / 150;
  if (worldTime >= 1) {
    worldTime -= 1;
    dayCount++;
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
        if (hasSolidBlock(x, y, z)) return true;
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

// --- Mining & Interaction ---
const raycaster = new THREE.Raycaster();
const centerNdc = new THREE.Vector2(0, 0);
const mineBarEl = document.getElementById('mine-bar');
const mineFillEl = document.getElementById('mine-fill');

let isMining = false;
let miningKey = null;
let miningProgress = 0;

function getNearbyBlockMeshes() {
  const px = Math.round(player.pos.x);
  const py = Math.round(player.pos.y + 1);
  const pz = Math.round(player.pos.z);
  const list = [];
  for (let x = px - 6; x <= px + 6; x++) {
    for (let y = py - 5; y <= py + 5; y++) {
      for (let z = pz - 6; z <= pz + 6; z++) {
        const entry = blockMap.get(keyOf(x, y, z));
        if (entry && entry.mesh.visible) list.push(entry.mesh);
      }
    }
  }
  return list;
}

function getCrosshairBlockHit() {
  raycaster.setFromCamera(centerNdc, camera);
  raycaster.far = 5.5;
  const hits = raycaster.intersectObjects(getNearbyBlockMeshes(), false);
  return hits.length > 0 ? hits[0] : null;
}

function getCrosshairMobHit() {
  raycaster.setFromCamera(centerNdc, camera);
  raycaster.far = 4.2;
  const mobRoots = mobs.map((m) => m.mesh);
  const hits = raycaster.intersectObjects(mobRoots, true);
  return hits.length > 0 ? hits[0].object.userData.mob : null;
}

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
    const hit = getCrosshairBlockHit();
    if (!hit) return;
    const { x, y, z } = hit.object.userData;
    const n = hit.face.normal;
    const tx = x + n.x, ty = y + n.y, tz = z + n.z;
    if (blockOverlapsPlayer(tx, ty, tz)) return;
    if (addBlock(tx, ty, tz, def.block, { checkGravity: true, withSound: true, broadcast: true })) {
      consumeSelectedSlot(1);
      swingTimer = 0.16;
    }
  }
}

function updateMining(dt) {
  if (!isMining || !isLocked || player.dead) {
    miningKey = null;
    miningProgress = 0;
    mineBarEl.classList.add('hidden');
    return;
  }

  const hit = getCrosshairBlockHit();
  if (!hit) {
    miningKey = null;
    miningProgress = 0;
    mineBarEl.classList.add('hidden');
    return;
  }

  const { x, y, z, type } = hit.object.userData;
  const def = BLOCK_DEFS[type];
  if (!def || !isFinite(def.hardness)) {
    mineBarEl.classList.add('hidden');
    return;
  }

  const k = keyOf(x, y, z);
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
    removeBlock(x, y, z, { withSound: true, broadcast: true });
    if (type === 'leaves' && Math.random() < 0.25) {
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
  getWorldSnapshot: serializeWorld,
  applyWorldSnapshot,
  onRemoteBlockAdd: (x, y, z, blockType) => addBlock(x, y, z, blockType, { checkGravity: true }),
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

document.getElementById('btn-save').addEventListener('click', () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ blocks: serializeWorld(), inventory }));
    showToast('서바이벌 월드 저장 완료!');
  } catch {
    showToast('저장할 수 없는 환경입니다.');
  }
});

document.getElementById('btn-reset').addEventListener('click', () => {
  buildSurvivalWorld();
  resetStarterInventory();
  mp.sendWorldSync();
  showToast('새 서바이벌 월드를 생성했습니다!');
});

// Input listeners
const keys = new Set();

canvas.addEventListener('pointerdown', (e) => {
  ensureAudio();
  if (player.dead) return;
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
  if (e.button === 0) isMining = false;
});

canvas.addEventListener('contextmenu', (e) => e.preventDefault());

window.addEventListener('wheel', (e) => {
  if (isLocked) selectSlot(selectedSlot + (e.deltaY > 0 ? 1 : -1));
});

window.addEventListener('keydown', (e) => {
  if (chatOpen) {
    if (e.code === 'Escape') { closeChat(); pauseOverlay.classList.remove('hidden'); }
    return;
  }
  if (e.code === 'KeyE' && !mpModal.classList.contains('hidden')) return;
  if (e.code === 'KeyE' && !player.dead) {
    e.preventDefault();
    if (craftModal.classList.contains('hidden')) openCraftModal();
    else { closeCraftModal(); lockPointer(); }
    return;
  }
  if (isAnyModalOpen()) {
    if (e.code === 'Escape') { closeCraftModal(); closeMpModal(); }
    return;
  }
  if (e.code === 'KeyT' && isLocked) {
    e.preventDefault();
    openChat();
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
  if (isLocked) {
    if (keys.has('KeyW')) { moveX += forwardX; moveZ += forwardZ; }
    if (keys.has('KeyS')) { moveX -= forwardX; moveZ -= forwardZ; }
    if (keys.has('KeyD')) { moveX += rightX; moveZ += rightZ; }
    if (keys.has('KeyA')) { moveX -= rightX; moveZ -= rightZ; }
  }

  const moveLen = Math.hypot(moveX, moveZ);
  const sneaking = keys.has('ShiftLeft') || keys.has('ShiftRight');
  const speed = sneaking ? 2.8 : 5.6;
  if (moveLen > 0) {
    moveX = (moveX / moveLen) * speed;
    moveZ = (moveZ / moveLen) * speed;
  }

  if (isLocked && keys.has('Space') && player.grounded) {
    player.vel.y = 8.6;
    player.grounded = false;
    player.fallStartY = player.pos.y;
    playSfx('jump');
  }

  player.vel.y = Math.max(-28, player.vel.y - 24 * dt);

  const nextX = player.pos.x + moveX * dt;
  if (!boxOverlapsWorld(nextX, player.pos.y, player.pos.z)) player.pos.x = nextX;

  const nextZ = player.pos.z + moveZ * dt;
  if (!boxOverlapsWorld(player.pos.x, player.pos.y, nextZ)) player.pos.z = nextZ;

  const nextY = player.pos.y + player.vel.y * dt;
  if (nextY < -10) {
    hurtPlayer(20, '공허로 떨어졌습니다.');
    return;
  }

  if (boxOverlapsWorld(player.pos.x, nextY, player.pos.z)) {
    if (player.vel.y < 0) {
      if (!player.grounded) {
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

  if (isLocked) {
    const hit = getCrosshairBlockHit();
    if (hit) {
      highlightMesh.visible = true;
      const { x, y, z } = hit.object.userData;
      highlightMesh.position.set(x, y, z);
    } else {
      highlightMesh.visible = false;
    }
  } else {
    highlightMesh.visible = false;
  }

  mp.sendLocalPlayerState(player.pos, yaw, pitch, performance.now());
}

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

  for (let i = fallingBlocks.length - 1; i >= 0; i--) {
    const fb = fallingBlocks[i];
    fb.vy += 24 * dt;
    fb.mesh.position.y -= fb.vy * dt;
    if (fb.mesh.position.y <= fb.targetY) {
      fb.mesh.position.y = fb.targetY;
      fb.mesh.userData = { x: fb.x, y: fb.targetY, z: fb.z, type: fb.type };
      blockMap.set(keyOf(fb.x, fb.targetY, fb.z), { x: fb.x, y: fb.targetY, z: fb.z, type: fb.type, mesh: fb.mesh });
      refreshNeighborhoodVisibility(fb.x, fb.targetY, fb.z);
      fallingBlocks.splice(i, 1);
    }
  }

  renderer.render(scene, camera);
}

function init() {
  let loaded = false;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      if (Array.isArray(saved.blocks) && saved.blocks.length > 0) {
        applyWorldSnapshot(saved.blocks);
        if (Array.isArray(saved.inventory)) {
          for (let i = 0; i < 9; i++) inventory[i] = saved.inventory[i] || null;
        } else {
          resetStarterInventory();
        }
        loaded = true;
      }
    }
  } catch {}

  if (!loaded) {
    buildSurvivalWorld();
    resetStarterInventory();
  }

  renderHotbar();
  renderStatusBars();

  const urlRoom = new URLSearchParams(window.location.search).get('room');
  if (urlRoom) {
    mpRoomInput.value = urlRoom;
    openMpModal();
  }

  animate();
}

init();
