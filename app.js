import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import { MultiplayerManager } from './multiplayer.js';

const STORAGE_KEY = 'voxel-sandbox-world-v2';

const BLOCK_TYPES = [
  { id: 'grass', name: '잔디', base: '#4ea832', accent: '#3d8b26', gravity: false },
  { id: 'dirt', name: '흙', base: '#8b5a2b', accent: '#6e4520', gravity: false },
  { id: 'stone', name: '돌', base: '#7c8594', accent: '#626b78', gravity: false },
  { id: 'wood', name: '목재', base: '#b07d4b', accent: '#8c5e34', gravity: false },
  { id: 'brick', name: '벽돌', base: '#b54a3a', accent: '#8c3427', gravity: false },
  { id: 'glass', name: '유리', base: '#93c5fd', accent: '#dbeafe', transparent: true, opacity: 0.55, gravity: false },
  { id: 'sand', name: '모래', base: '#e2c779', accent: '#cbb062', gravity: true },
  { id: 'glow', name: '발광석', base: '#fde047', accent: '#f59e0b', emissive: '#f59e0b', gravity: false },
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
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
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
    osc.start(now);
    osc.stop(now + 0.08);
  } else if (kind === 'remove') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(195, now);
    osc.frequency.exponentialRampToValueAtTime(80, now + 0.09);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.start(now);
    osc.stop(now + 0.1);
  } else if (kind === 'jump') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(310, now + 0.08);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.start(now);
    osc.stop(now + 0.09);
  } else if (kind === 'land') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(130, now);
    osc.frequency.exponentialRampToValueAtTime(65, now + 0.06);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.start(now);
    osc.stop(now + 0.07);
  }
}

// --- Renderer & Scene ---
const canvas = document.getElementById('viewport');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#87ceeb');
scene.fog = new THREE.Fog('#87ceeb', 36, 110);

const camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.08, 160);
scene.add(camera);

// Lights
scene.add(new THREE.HemisphereLight('#e0f2fe', '#475569', 0.85));

const dirLight = new THREE.DirectionalLight('#ffffff', 1.1);
dirLight.position.set(20, 36, 18);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(2048, 2048);
dirLight.shadow.camera.near = 1;
dirLight.shadow.camera.far = 100;
const shadowExtent = 26;
dirLight.shadow.camera.left = -shadowExtent;
dirLight.shadow.camera.right = shadowExtent;
dirLight.shadow.camera.top = shadowExtent;
dirLight.shadow.camera.bottom = -shadowExtent;
scene.add(dirLight);

// --- Controls ---
const orbitControls = new OrbitControls(camera, renderer.domElement);
orbitControls.enableDamping = true;
orbitControls.dampingFactor = 0.08;
orbitControls.target.set(0, 1.5, 0);
orbitControls.enabled = false;

const fpsControls = new PointerLockControls(camera, renderer.domElement);

// Default mode: Minecraft-style 1st-person
let cameraMode = 'fps'; // 'fps' | 'orbit'
const keys = new Set();

// Player physics (Minecraft-like AABB)
const player = {
  pos: new THREE.Vector3(0, 1.0, 5), // feet position
  vel: new THREE.Vector3(0, 0, 0),
  halfW: 0.3,
  height: 1.75,
  eyeHeight: 1.56,
  grounded: false,
  flying: false,
  walkPhase: 0,
};

// --- Procedural Block Textures ---
function createBlockTexture(def) {
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 16;
  const ctx = c.getContext('2d');
  ctx.fillStyle = def.base;
  ctx.fillRect(0, 0, 16, 16);

  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      if (def.id === 'brick') {
        if (y % 4 === 0 || (x + (Math.floor(y / 4) % 2) * 4) % 8 === 0) {
          ctx.fillStyle = '#d6d3d1';
          ctx.fillRect(x, y, 1, 1);
        } else if ((x * 7 + y * 13) % 5 === 0) {
          ctx.fillStyle = def.accent;
          ctx.fillRect(x, y, 1, 1);
        }
      } else if (def.id === 'glass') {
        if (x === 0 || y === 0 || x === 15 || y === 15 || x + y === 6 || x + y === 7) {
          ctx.fillStyle = def.accent;
          ctx.fillRect(x, y, 1, 1);
        }
      } else if (def.id === 'wood') {
        if (y % 4 === 0) {
          ctx.fillStyle = def.accent;
          ctx.fillRect(x, y, 1, 1);
        }
      } else {
        const noise = ((x * 37 + y * 17) ^ (x * 13)) % 7;
        if (noise === 0 || noise === 3) {
          ctx.fillStyle = def.accent;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return { texture: tex, dataUrl: c.toDataURL() };
}

const blockMaterials = new Map();
const blockSwatches = new Map();
for (const def of BLOCK_TYPES) {
  const { texture, dataUrl } = createBlockTexture(def);
  blockSwatches.set(def.id, dataUrl);
  blockMaterials.set(
    def.id,
    new THREE.MeshLambertMaterial({
      map: texture,
      transparent: Boolean(def.transparent),
      opacity: def.opacity ?? 1,
      emissive: def.emissive ? new THREE.Color(def.emissive) : new THREE.Color('#000000'),
      emissiveIntensity: def.emissive ? 0.45 : 0,
    })
  );
}

// 1st-person held block viewmodel
const heldBlock = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.28), blockMaterials.get(BLOCK_TYPES[0].id));
heldBlock.position.set(0.46, -0.38, -0.68);
heldBlock.rotation.set(0.25, 0.55, 0.08);
camera.add(heldBlock);
let swingTimer = 0;

// --- World Data ---
const blockGeo = new THREE.BoxGeometry(1, 1, 1);
const blockMap = new Map();
const blockMeshes = [];
const fallingBlocks = [];

const gridHelper = new THREE.GridHelper(28, 28, '#64748b', '#94a3b8');
gridHelper.position.y = -0.49;
scene.add(gridHelper);

const groundPlane = new THREE.Mesh(
  new THREE.PlaneGeometry(140, 140),
  new THREE.MeshBasicMaterial({ visible: false })
);
groundPlane.rotation.x = -Math.PI / 2;
groundPlane.position.y = -0.5;
scene.add(groundPlane);

const highlightMesh = new THREE.Mesh(
  new THREE.BoxGeometry(1.02, 1.02, 1.02),
  new THREE.MeshBasicMaterial({ color: '#ffffff', wireframe: true, transparent: true, opacity: 0.78 })
);
highlightMesh.visible = false;
scene.add(highlightMesh);

const keyOf = (x, y, z) => `${x},${y},${z}`;
const blockCountEl = document.getElementById('block-count');
const updateBlockCount = () => {
  blockCountEl.textContent = `${blockMap.size} blocks`;
};

function hasSolidBlock(x, y, z) {
  return blockMap.has(keyOf(x, y, z));
}

function startFalling(mesh, x, y, z, type) {
  let landingY = y;
  while (landingY > 0 && !blockMap.has(keyOf(x, landingY - 1, z))) {
    landingY--;
  }
  for (const fb of fallingBlocks) {
    if (fb.x === x && fb.z === z && fb.targetY >= landingY) {
      landingY = fb.targetY + 1;
    }
  }
  fallingBlocks.push({ mesh, type, x, z, targetY: landingY, vy: 0 });
}

function addBlock(x, y, z, type, { checkGravity = true, withSound = false, broadcast = false } = {}) {
  x = Math.round(x);
  y = Math.max(0, Math.round(y));
  z = Math.round(z);
  const k = keyOf(x, y, z);
  if (blockMap.has(k)) return false;

  const def = BLOCK_TYPES.find((b) => b.id === type) ?? BLOCK_TYPES[0];
  const mesh = new THREE.Mesh(blockGeo, blockMaterials.get(def.id));
  mesh.position.set(x, y, z);
  mesh.castShadow = !def.transparent;
  mesh.receiveShadow = true;
  mesh.userData = { x, y, z, type: def.id };
  scene.add(mesh);

  if (withSound) playSfx('place');
  if (broadcast) mp.sendBlockAdd(x, y, z, def.id);

  if (checkGravity && def.gravity && y > 0 && !blockMap.has(keyOf(x, y - 1, z))) {
    startFalling(mesh, x, y, z, def.id);
    return true;
  }

  blockMap.set(k, { x, y, z, type: def.id, mesh });
  blockMeshes.push(mesh);
  updateBlockCount();
  return true;
}

function triggerColumnGravity(x, startY, z) {
  let y = startY;
  while (blockMap.has(keyOf(x, y, z))) {
    const entry = blockMap.get(keyOf(x, y, z));
    const def = BLOCK_TYPES.find((b) => b.id === entry.type);
    if (!def?.gravity) break;

    const idx = blockMeshes.indexOf(entry.mesh);
    if (idx !== -1) blockMeshes.splice(idx, 1);
    blockMap.delete(keyOf(x, y, z));
    startFalling(entry.mesh, x, y, z, entry.type);
    y++;
  }
  updateBlockCount();
}

function removeBlock(x, y, z, { withSound = false, broadcast = false } = {}) {
  const k = keyOf(x, y, z);
  const entry = blockMap.get(k);
  if (!entry) return false;

  scene.remove(entry.mesh);
  const idx = blockMeshes.indexOf(entry.mesh);
  if (idx !== -1) blockMeshes.splice(idx, 1);
  blockMap.delete(k);
  updateBlockCount();

  if (withSound) playSfx('remove');
  if (broadcast) mp.sendBlockRemove(x, y, z);

  triggerColumnGravity(x, y + 1, z);
  return true;
}

function clearWorld() {
  for (const entry of blockMap.values()) scene.remove(entry.mesh);
  for (const fb of fallingBlocks) scene.remove(fb.mesh);
  blockMap.clear();
  blockMeshes.length = 0;
  fallingBlocks.length = 0;
  updateBlockCount();
}

function buildStarterWorld() {
  clearWorld();
  for (let x = -8; x <= 8; x++) {
    for (let z = -8; z <= 8; z++) {
      addBlock(x, 0, z, 'grass', { checkGravity: false });
    }
  }
  // Starter stone gate + lantern
  for (let y = 1; y <= 3; y++) {
    addBlock(-2, y, -3, 'stone', { checkGravity: false });
    addBlock(2, y, -3, 'stone', { checkGravity: false });
  }
  for (let x = -2; x <= 2; x++) {
    addBlock(x, 4, -3, 'wood', { checkGravity: false });
  }
  addBlock(0, 5, -3, 'glow', { checkGravity: false });

  // Small stepped stairs to test Minecraft jump
  addBlock(4, 1, 0, 'dirt', { checkGravity: false });
  addBlock(5, 1, 0, 'dirt', { checkGravity: false });
  addBlock(5, 2, 0, 'grass', { checkGravity: false });

  player.pos.set(0, 1.0, 5);
  player.vel.set(0, 0, 0);
}

function serializeWorld() {
  return Array.from(blockMap.values()).map(({ x, y, z, type }) => [x, y, z, type]);
}

function applyWorldSnapshot(blocks) {
  clearWorld();
  for (const [x, y, z, type] of blocks) {
    addBlock(x, y, z, type, { checkGravity: false });
  }
  player.pos.set(0, 2.0, 5);
  player.vel.set(0, 0, 0);
}

// --- AABB Collision Helpers ---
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
  const pMinX = player.pos.x - player.halfW;
  const pMaxX = player.pos.x + player.halfW;
  const pMinY = player.pos.y;
  const pMaxY = player.pos.y + player.height;
  const pMinZ = player.pos.z - player.halfW;
  const pMaxZ = player.pos.z + player.halfW;

  return (
    pMaxX > bx - 0.5 && pMinX < bx + 0.5 &&
    pMaxY > by - 0.5 && pMinY < by + 0.5 &&
    pMaxZ > bz - 0.5 && pMinZ < bz + 0.5
  );
}

// --- UI Elements ---
const pauseOverlay = document.getElementById('pause-overlay');
const crosshairEl = document.getElementById('crosshair');
const moveStateEl = document.getElementById('move-state');
const mpBadgeEl = document.getElementById('mp-badge');
const btnMode = document.getElementById('btn-mode');
const btnSound = document.getElementById('btn-sound');
const hotbarEl = document.getElementById('hotbar');
const toastEl = document.getElementById('toast');

// Chat UI
const chatLogEl = document.getElementById('chat-log');
const chatFormEl = document.getElementById('chat-form');
const chatInputEl = document.getElementById('chat-input');
let chatOpen = false;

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

function openChat() {
  chatOpen = true;
  if (fpsControls.isLocked) fpsControls.unlock();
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
  if (chatInputEl.value.trim()) {
    mp.sendChat(chatInputEl.value);
  }
  closeChat();
  if (cameraMode === 'fps') fpsControls.lock();
});

// Toast
let toastTimer = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2000);
}

// Hotbar
let selectedIndex = 0;
let selectedType = BLOCK_TYPES[0].id;

function renderHotbar() {
  hotbarEl.innerHTML = '';
  BLOCK_TYPES.forEach((def, idx) => {
    const slot = document.createElement('div');
    slot.className = `slot${idx === selectedIndex ? ' active' : ''}`;
    slot.innerHTML = `
      <span class="slot-key">${idx + 1}</span>
      <img class="slot-swatch" src="${blockSwatches.get(def.id)}" alt="${def.name}" />
      <span class="slot-label">${def.name}</span>
    `;
    slot.addEventListener('click', () => selectBlock(idx));
    hotbarEl.appendChild(slot);
  });
}

function selectBlock(idx) {
  const len = BLOCK_TYPES.length;
  selectedIndex = ((idx % len) + len) % len;
  selectedType = BLOCK_TYPES[selectedIndex].id;
  heldBlock.material = blockMaterials.get(selectedType);
  renderHotbar();
}

// --- Multiplayer Setup & Modal ---
const mpModal = document.getElementById('mp-modal');
const mpNicknameInput = document.getElementById('mp-nickname');
const mpRoomInput = document.getElementById('mp-room-input');
const mpLobbyEl = document.getElementById('mp-lobby');
const mpConnectedEl = document.getElementById('mp-connected');
const mpStatusTextEl = document.getElementById('mp-status-text');
const mpRoomCodeEl = document.getElementById('mp-room-code');
const mpPeerCountEl = document.getElementById('mp-peer-count');
const mpErrorEl = document.getElementById('mp-error');

const mp = new MultiplayerManager({
  scene,
  getWorldSnapshot: serializeWorld,
  applyWorldSnapshot,
  onRemoteBlockAdd: (x, y, z, blockType) => addBlock(x, y, z, blockType, { checkGravity: true, withSound: false, broadcast: false }),
  onRemoteBlockRemove: (x, y, z) => removeBlock(x, y, z, { withSound: false, broadcast: false }),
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

function isModalOpen() {
  return !mpModal.classList.contains('hidden');
}

function openMpModal() {
  if (fpsControls.isLocked) fpsControls.unlock();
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
  try {
    await navigator.clipboard.writeText(url);
    showToast('초대 링크를 복사했습니다!');
  } catch {
    showToast(`방 코드: ${mp.roomCode}`);
  }
});

document.getElementById('btn-copy-code').addEventListener('click', async () => {
  if (!mp.roomCode) return;
  try {
    await navigator.clipboard.writeText(mp.roomCode);
    showToast(`방 코드(${mp.roomCode})를 복사했습니다!`);
  } catch {
    showToast(`방 코드: ${mp.roomCode}`);
  }
});

document.getElementById('btn-disconnect').addEventListener('click', () => {
  mp.disconnect();
  showToast('멀티플레이 연결을 종료했습니다.');
});

// --- Pointer Lock & Camera Modes ---
function startFpsPlay() {
  ensureAudio();
  closeMpModal();
  closeChat();
  cameraMode = 'fps';
  orbitControls.enabled = false;
  heldBlock.visible = true;
  btnMode.textContent = '시점: 1인칭';
  fpsControls.lock();
}

document.getElementById('btn-play').addEventListener('click', startFpsPlay);

fpsControls.addEventListener('lock', () => {
  pauseOverlay.classList.add('hidden');
  crosshairEl.classList.remove('hidden');
});

fpsControls.addEventListener('unlock', () => {
  crosshairEl.classList.add('hidden');
  if (cameraMode === 'fps' && !chatOpen && !isModalOpen()) {
    pauseOverlay.classList.remove('hidden');
  }
});

function toggleCameraMode() {
  if (cameraMode === 'fps') {
    cameraMode = 'orbit';
    if (fpsControls.isLocked) fpsControls.unlock();
    pauseOverlay.classList.add('hidden');
    crosshairEl.classList.add('hidden');
    heldBlock.visible = false;
    orbitControls.enabled = true;
    camera.position.set(14, 14, 14);
    orbitControls.target.set(0, 1.5, 0);
    btnMode.textContent = '시점: 오빗';
    showToast('오빗(전체 보기) 모드');
  } else {
    cameraMode = 'fps';
    orbitControls.enabled = false;
    heldBlock.visible = true;
    btnMode.textContent = '시점: 1인칭';
    pauseOverlay.classList.remove('hidden');
    showToast('1인칭 모드 — 클릭해서 플레이');
  }
}

btnMode.addEventListener('click', toggleCameraMode);

btnSound.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  btnSound.textContent = soundEnabled ? '소리: 켜짐' : '소리: 꺼짐';
});

// Save / Load / Export / Reset
function saveWorld() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(serializeWorld()));
    showToast(`월드 저장 완료 (${blockMap.size}개 블록)`);
  } catch {
    showToast('저장할 수 없는 환경입니다.');
  }
}

function loadWorld(silent = false) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      if (!silent) showToast('저장된 월드가 없습니다.');
      return false;
    }
    const data = JSON.parse(raw);
    applyWorldSnapshot(data);
    mp.sendWorldSync();
    if (!silent) showToast(`월드 불러오기 완료 (${blockMap.size}개 블록)`);
    return true;
  } catch {
    if (!silent) showToast('저장 데이터를 읽지 못했습니다.');
    return false;
  }
}

document.getElementById('btn-save').addEventListener('click', saveWorld);
document.getElementById('btn-load').addEventListener('click', () => loadWorld(false));
document.getElementById('btn-export').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify({ version: 2, blocks: serializeWorld() }, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'voxel-world.json';
  a.click();
  URL.revokeObjectURL(url);
  showToast('voxel-world.json 내보내기 완료');
});

document.getElementById('btn-reset').addEventListener('click', () => {
  buildStarterWorld();
  mp.sendWorldSync();
  showToast('월드를 초기화했습니다.');
});

// --- Raycasting & Block Placement/Removal ---
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downPos = { x: 0, y: 0 };

function getHit(ndcX, ndcY, maxDist = 7.5) {
  pointer.set(ndcX, ndcY);
  raycaster.setFromCamera(pointer, camera);
  raycaster.far = cameraMode === 'fps' ? maxDist : 120;
  const hits = raycaster.intersectObjects([...blockMeshes, groundPlane], false);
  return hits.length > 0 ? hits[0] : null;
}

function handleVoxelAction(hit, remove) {
  if (!hit) return;
  swingTimer = 0.16;

  if (remove) {
    if (hit.object === groundPlane) return;
    const { x, y, z } = hit.object.userData;
    removeBlock(x, y, z, { withSound: true, broadcast: true });
  } else {
    let tx, ty, tz;
    if (hit.object === groundPlane) {
      tx = Math.round(hit.point.x);
      ty = 0;
      tz = Math.round(hit.point.z);
    } else {
      const { x, y, z } = hit.object.userData;
      const n = hit.face.normal;
      tx = x + n.x;
      ty = y + n.y;
      tz = z + n.z;
    }
    if (cameraMode === 'fps' && blockOverlapsPlayer(tx, ty, tz)) return;
    addBlock(tx, ty, tz, selectedType, { checkGravity: true, withSound: true, broadcast: true });
  }
}

function updateHighlight(ndcX, ndcY) {
  const hit = getHit(ndcX, ndcY);
  if (!hit) {
    highlightMesh.visible = false;
    return;
  }
  highlightMesh.visible = true;
  if (hit.object === groundPlane) {
    highlightMesh.position.set(Math.round(hit.point.x), 0, Math.round(hit.point.z));
  } else {
    const { x, y, z } = hit.object.userData;
    highlightMesh.position.set(x, y, z);
  }
}

canvas.addEventListener('pointerdown', (e) => {
  ensureAudio();
  downPos = { x: e.clientX, y: e.clientY };

  if (cameraMode === 'fps') {
    if (!fpsControls.isLocked) {
      if (!chatOpen && !isModalOpen()) fpsControls.lock();
      return;
    }
    const hit = getHit(0, 0);
    if (e.button === 0) handleVoxelAction(hit, true);
    if (e.button === 2) handleVoxelAction(hit, false);
  }
});

canvas.addEventListener('pointerup', (e) => {
  if (cameraMode !== 'orbit' || e.button !== 0) return;
  if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 5) return;
  const ndcX = (e.clientX / window.innerWidth) * 2 - 1;
  const ndcY = -(e.clientY / window.innerHeight) * 2 + 1;
  handleVoxelAction(getHit(ndcX, ndcY), e.shiftKey);
});

canvas.addEventListener('pointermove', (e) => {
  if (cameraMode !== 'orbit') return;
  const ndcX = (e.clientX / window.innerWidth) * 2 - 1;
  const ndcY = -(e.clientY / window.innerHeight) * 2 + 1;
  updateHighlight(ndcX, ndcY);
});

canvas.addEventListener('contextmenu', (e) => e.preventDefault());

window.addEventListener('wheel', (e) => {
  if (cameraMode === 'fps' && fpsControls.isLocked) {
    selectBlock(selectedIndex + (e.deltaY > 0 ? 1 : -1));
  }
});

window.addEventListener('keydown', (e) => {
  if (chatOpen) {
    if (e.code === 'Escape') {
      closeChat();
      if (cameraMode === 'fps') pauseOverlay.classList.remove('hidden');
    }
    return;
  }

  if (isModalOpen()) {
    if (e.code === 'Escape') closeMpModal();
    return;
  }

  if (e.code === 'KeyT' && (fpsControls.isLocked || cameraMode === 'orbit')) {
    e.preventDefault();
    openChat();
    return;
  }

  if (e.code === 'Tab') {
    e.preventDefault();
    toggleCameraMode();
    return;
  }

  if (e.code === 'KeyF' && cameraMode === 'fps') {
    player.flying = !player.flying;
    player.vel.y = 0;
    moveStateEl.textContent = player.flying ? '비행' : '걷기';
    showToast(player.flying ? '비행 모드 (Space 상승 / Shift 하강)' : '걷기 모드 (중력 적용)');
    return;
  }

  if (e.key >= '1' && e.key <= String(BLOCK_TYPES.length)) {
    selectBlock(Number(e.key) - 1);
  }

  keys.add(e.code);
});

window.addEventListener('keyup', (e) => keys.delete(e.code));

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- Player Physics Step ---
const forwardVec = new THREE.Vector3();
const rightVec = new THREE.Vector3();
const eulerTmp = new THREE.Euler(0, 0, 0, 'YXZ');

function updateFpsPlayer(dt) {
  camera.getWorldDirection(forwardVec);
  forwardVec.y = 0;
  if (forwardVec.lengthSq() > 0.0001) forwardVec.normalize();
  rightVec.crossVectors(forwardVec, THREE.Object3D.DEFAULT_UP).normalize();

  let moveX = 0;
  let moveZ = 0;
  if (fpsControls.isLocked) {
    if (keys.has('KeyW')) { moveX += forwardVec.x; moveZ += forwardVec.z; }
    if (keys.has('KeyS')) { moveX -= forwardVec.x; moveZ -= forwardVec.z; }
    if (keys.has('KeyD')) { moveX += rightVec.x; moveZ += rightVec.z; }
    if (keys.has('KeyA')) { moveX -= rightVec.x; moveZ -= rightVec.z; }
  }

  const moveLen = Math.hypot(moveX, moveZ);
  const baseSpeed = player.flying ? 10.5 : (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 3.2 : 6.2);
  if (moveLen > 0) {
    moveX = (moveX / moveLen) * baseSpeed;
    moveZ = (moveZ / moveLen) * baseSpeed;
  }

  if (player.flying) {
    let moveY = 0;
    if (fpsControls.isLocked) {
      if (keys.has('Space')) moveY += 8.5;
      if (keys.has('ShiftLeft') || keys.has('ShiftRight')) moveY -= 8.5;
    }
    player.pos.x += moveX * dt;
    player.pos.y = Math.max(-0.4, player.pos.y + moveY * dt);
    player.pos.z += moveZ * dt;
    player.grounded = false;
  } else {
    // Jump
    if (fpsControls.isLocked && keys.has('Space') && player.grounded) {
      player.vel.y = 8.8;
      player.grounded = false;
      playSfx('jump');
    }

    // Gravity
    player.vel.y = Math.max(-28, player.vel.y - 24 * dt);

    // Resolve X
    const nextX = player.pos.x + moveX * dt;
    if (!boxOverlapsWorld(nextX, player.pos.y, player.pos.z)) {
      player.pos.x = nextX;
    }

    // Resolve Z
    const nextZ = player.pos.z + moveZ * dt;
    if (!boxOverlapsWorld(player.pos.x, player.pos.y, nextZ)) {
      player.pos.z = nextZ;
    }

    // Resolve Y
    const nextY = player.pos.y + player.vel.y * dt;
    if (nextY < -0.5) {
      player.pos.y = -0.5;
      player.vel.y = 0;
      player.grounded = true;
    } else if (boxOverlapsWorld(player.pos.x, nextY, player.pos.z)) {
      if (player.vel.y < 0) {
        if (!player.grounded && player.vel.y < -6) playSfx('land');
        player.grounded = true;
      }
      player.vel.y = 0;
    } else {
      player.pos.y = nextY;
      player.grounded = false;
    }
  }

  // Sync camera to eyes
  const bob = !player.flying && player.grounded && moveLen > 0.1 ? Math.sin(player.walkPhase) * 0.045 : 0;
  if (moveLen > 0.1) player.walkPhase += dt * 11;
  camera.position.set(player.pos.x, player.pos.y + player.eyeHeight + bob, player.pos.z);

  // Held block swing animation
  if (swingTimer > 0) {
    swingTimer = Math.max(0, swingTimer - dt);
    const p = Math.sin((swingTimer / 0.16) * Math.PI);
    heldBlock.position.set(0.46 - p * 0.1, -0.38 - p * 0.08, -0.68 - p * 0.12);
    heldBlock.rotation.set(0.25 + p * 0.65, 0.55, 0.08 + p * 0.25);
  } else {
    heldBlock.position.set(0.46, -0.38 + bob * 0.5, -0.68);
    heldBlock.rotation.set(0.25, 0.55, 0.08);
  }

  if (fpsControls.isLocked) {
    updateHighlight(0, 0);
  } else {
    highlightMesh.visible = false;
  }

  // Broadcast player position for multiplayer
  eulerTmp.setFromQuaternion(camera.quaternion, 'YXZ');
  mp.sendLocalPlayerState(player.pos, eulerTmp.y, eulerTmp.x, performance.now());
}

// --- Main Loop ---
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  if (cameraMode === 'orbit') {
    orbitControls.update();
  } else {
    updateFpsPlayer(dt);
  }

  // Update falling gravity blocks (Sand)
  for (let i = fallingBlocks.length - 1; i >= 0; i--) {
    const fb = fallingBlocks[i];
    fb.vy += 26 * dt;
    fb.mesh.position.y -= fb.vy * dt;
    if (fb.mesh.position.y <= fb.targetY) {
      fb.mesh.position.y = fb.targetY;
      fb.mesh.userData = { x: fb.x, y: fb.targetY, z: fb.z, type: fb.type };
      blockMap.set(keyOf(fb.x, fb.targetY, fb.z), {
        x: fb.x,
        y: fb.targetY,
        z: fb.z,
        type: fb.type,
        mesh: fb.mesh,
      });
      blockMeshes.push(fb.mesh);
      fallingBlocks.splice(i, 1);
      updateBlockCount();
      playSfx('land');
    }
  }

  mp.updateAvatars(dt);
  renderer.render(scene, camera);
}

// --- Init ---
renderHotbar();
if (!loadWorld(true)) {
  buildStarterWorld();
}

// Auto-open join modal if ?room=XXXX is in URL
const urlRoom = new URLSearchParams(window.location.search).get('room');
if (urlRoom) {
  mpRoomInput.value = urlRoom;
  openMpModal();
}

animate();
