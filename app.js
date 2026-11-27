import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';

const STORAGE_KEY = 'voxel-sandbox-world-v1';
const WORLD_HALF = 10;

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

// Renderer & Scene
const canvas = document.getElementById('viewport');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#87ceeb');
scene.fog = new THREE.Fog('#87ceeb', 35, 95);

const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 150);
camera.position.set(14, 14, 14);

// Lights
const hemiLight = new THREE.HemisphereLight('#e0f2fe', '#475569', 0.85);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight('#ffffff', 1.1);
dirLight.position.set(18, 32, 16);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(2048, 2048);
dirLight.shadow.camera.near = 1;
dirLight.shadow.camera.far = 90;
const d = 24;
dirLight.shadow.camera.left = -d;
dirLight.shadow.camera.right = d;
dirLight.shadow.camera.top = d;
dirLight.shadow.camera.bottom = -d;
scene.add(dirLight);

// Controls
const orbitControls = new OrbitControls(camera, renderer.domElement);
orbitControls.enableDamping = true;
orbitControls.dampingFactor = 0.08;
orbitControls.target.set(0, 1, 0);

const fpsControls = new PointerLockControls(camera, renderer.domElement);
let mode = 'orbit'; // 'orbit' | 'fps'
const keys = new Set();

// Procedural pixel-art textures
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
        if (x === 0 || y === 0 || x === 15 || y === 15 || (x + y === 6) || (x + y === 7)) {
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

const blockGeo = new THREE.BoxGeometry(1, 1, 1);
const blockMap = new Map(); // "x,y,z" -> { type, mesh, x, y, z }
const fallingBlocks = []; // { mesh, type, x, targetY, z, vy }
const blockMeshes = [];

// Ground helper grid & invisible raycast plane
const gridHelper = new THREE.GridHelper(WORLD_HALF * 2 + 2, WORLD_HALF * 2 + 2, '#64748b', '#94a3b8');
gridHelper.position.y = -0.49;
scene.add(gridHelper);

const groundPlane = new THREE.Mesh(
  new THREE.PlaneGeometry(120, 120),
  new THREE.MeshBasicMaterial({ visible: false })
);
groundPlane.rotation.x = -Math.PI / 2;
groundPlane.position.y = -0.5;
scene.add(groundPlane);

// Highlight wireframe box
const highlightMesh = new THREE.Mesh(
  new THREE.BoxGeometry(1.02, 1.02, 1.02),
  new THREE.MeshBasicMaterial({ color: '#ffffff', wireframe: true, transparent: true, opacity: 0.7 })
);
highlightMesh.visible = false;
scene.add(highlightMesh);

const keyOf = (x, y, z) => `${x},${y},${z}`;
const blockCountEl = document.getElementById('block-count');
const updateBlockCount = () => {
  blockCountEl.textContent = `${blockMap.size} blocks`;
};

function addBlock(x, y, z, type, checkGravity = true) {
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

  if (checkGravity && def.gravity && y > 0 && !blockMap.has(keyOf(x, y - 1, z))) {
    startFalling(mesh, x, y, z, def.id);
    return true;
  }

  blockMap.set(k, { x, y, z, type: def.id, mesh });
  blockMeshes.push(mesh);
  updateBlockCount();
  return true;
}

function removeBlock(x, y, z) {
  const k = keyOf(x, y, z);
  const entry = blockMap.get(k);
  if (!entry) return false;

  scene.remove(entry.mesh);
  const idx = blockMeshes.indexOf(entry.mesh);
  if (idx !== -1) blockMeshes.splice(idx, 1);
  blockMap.delete(k);
  updateBlockCount();

  // Trigger gravity for sand blocks stacked above
  triggerColumnGravity(x, y + 1, z);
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

function startFalling(mesh, x, y, z, type) {
  let landingY = y;
  while (landingY > 0 && !blockMap.has(keyOf(x, landingY - 1, z))) {
    landingY--;
  }
  // Account for other currently falling blocks in the same column
  for (const fb of fallingBlocks) {
    if (fb.x === x && fb.z === z && fb.targetY >= landingY) {
      landingY = fb.targetY + 1;
    }
  }
  fallingBlocks.push({ mesh, type, x, z, targetY: landingY, vy: 0 });
}

function clearWorld() {
  for (const entry of blockMap.values()) {
    scene.remove(entry.mesh);
  }
  for (const fb of fallingBlocks) {
    scene.remove(fb.mesh);
  }
  blockMap.clear();
  blockMeshes.length = 0;
  fallingBlocks.length = 0;
  updateBlockCount();
}

function buildStarterWorld() {
  clearWorld();
  for (let x = -6; x <= 6; x++) {
    for (let z = -6; z <= 6; z++) {
      addBlock(x, 0, z, 'grass', false);
    }
  }
  // Small starter pillar + arch
  for (let y = 1; y <= 3; y++) {
    addBlock(-2, y, -2, 'stone', false);
    addBlock(2, y, -2, 'stone', false);
  }
  for (let x = -2; x <= 2; x++) {
    addBlock(x, 4, -2, 'wood', false);
  }
  addBlock(0, 5, -2, 'glow', false);
}

// Hotbar UI
let selectedType = BLOCK_TYPES[0].id;
const hotbarEl = document.getElementById('hotbar');

function renderHotbar() {
  hotbarEl.innerHTML = '';
  BLOCK_TYPES.forEach((def, idx) => {
    const slot = document.createElement('div');
    slot.className = `slot${def.id === selectedType ? ' active' : ''}`;
    slot.innerHTML = `
      <span class="slot-key">${idx + 1}</span>
      <img class="slot-swatch" src="${blockSwatches.get(def.id)}" alt="${def.name}" />
      <span class="slot-label">${def.name}</span>
    `;
    slot.addEventListener('click', () => selectBlock(idx));
    hotbarEl.appendChild(slot);
  });
}

function selectBlock(index) {
  if (index < 0 || index >= BLOCK_TYPES.length) return;
  selectedType = BLOCK_TYPES[index].id;
  renderHotbar();
}

// Toast helper
const toastEl = document.getElementById('toast');
let toastTimer = null;
function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2000);
}

// Save / Load / Export
function serializeWorld() {
  return Array.from(blockMap.values()).map(({ x, y, z, type }) => [x, y, z, type]);
}

function saveWorld() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(serializeWorld()));
  showToast(`월드 저장 완료 (${blockMap.size}개 블록)`);
}

function loadWorld(silent = false) {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    if (!silent) showToast('저장된 월드가 없습니다.');
    return false;
  }
  try {
    const data = JSON.parse(raw);
    clearWorld();
    for (const [x, y, z, type] of data) {
      addBlock(x, y, z, type, false);
    }
    if (!silent) showToast(`월드 불러오기 완료 (${blockMap.size}개 블록)`);
    return true;
  } catch {
    if (!silent) showToast('저장 데이터를 읽지 못했습니다.');
    return false;
  }
}

function exportWorldJson() {
  const blob = new Blob([JSON.stringify({ version: 1, blocks: serializeWorld() }, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'voxel-world.json';
  a.click();
  URL.revokeObjectURL(url);
  showToast('voxel-world.json 내보내기 완료');
}

// Mode switching
const btnMode = document.getElementById('btn-mode');
const crosshairEl = document.getElementById('crosshair');
const helpOrbitEl = document.getElementById('help-orbit');
const helpFpsEl = document.getElementById('help-fps');

function toggleMode() {
  if (mode === 'orbit') {
    mode = 'fps';
    orbitControls.enabled = false;
    btnMode.textContent = '모드: 1인칭';
    crosshairEl.classList.remove('hidden');
    helpOrbitEl.classList.add('hidden');
    helpFpsEl.classList.remove('hidden');
    showToast('1인칭 모드 — 화면을 클릭해 조작하세요');
  } else {
    mode = 'orbit';
    if (fpsControls.isLocked) fpsControls.unlock();
    orbitControls.enabled = true;
    btnMode.textContent = '모드: 오빗';
    crosshairEl.classList.add('hidden');
    helpOrbitEl.classList.remove('hidden');
    helpFpsEl.classList.add('hidden');
    showToast('오빗 모드로 전환했습니다');
  }
}

btnMode.addEventListener('click', toggleMode);
document.getElementById('btn-save').addEventListener('click', saveWorld);
document.getElementById('btn-load').addEventListener('click', () => loadWorld(false));
document.getElementById('btn-export').addEventListener('click', exportWorldJson);
document.getElementById('btn-reset').addEventListener('click', () => {
  buildStarterWorld();
  showToast('월드를 초기화했습니다');
});

// Raycasting & Interaction
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downPos = { x: 0, y: 0 };

function getHit(ndcX, ndcY) {
  pointer.set(ndcX, ndcY);
  raycaster.setFromCamera(pointer, camera);
  const targets = [...blockMeshes, groundPlane];
  const hits = raycaster.intersectObjects(targets, false);
  return hits.length > 0 ? hits[0] : null;
}

function handleVoxelAction(hit, remove) {
  if (!hit) return;
  if (remove) {
    if (hit.object === groundPlane) return;
    const { x, y, z } = hit.object.userData;
    removeBlock(x, y, z);
  } else {
    if (hit.object === groundPlane) {
      const x = Math.round(hit.point.x);
      const z = Math.round(hit.point.z);
      addBlock(x, 0, z, selectedType, true);
    } else {
      const { x, y, z } = hit.object.userData;
      const n = hit.face.normal;
      addBlock(x + n.x, y + n.y, z + n.z, selectedType, true);
    }
  }
}

canvas.addEventListener('pointerdown', (e) => {
  downPos = { x: e.clientX, y: e.clientY };

  if (mode === 'fps') {
    if (!fpsControls.isLocked) {
      fpsControls.lock();
      return;
    }
    const hit = getHit(0, 0);
    if (e.button === 0) handleVoxelAction(hit, true);
    if (e.button === 2) handleVoxelAction(hit, false);
  }
});

canvas.addEventListener('pointerup', (e) => {
  if (mode !== 'orbit' || e.button !== 0) return;
  const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
  if (dist > 5) return; // Dragged camera

  const ndcX = (e.clientX / window.innerWidth) * 2 - 1;
  const ndcY = -(e.clientY / window.innerHeight) * 2 + 1;
  const hit = getHit(ndcX, ndcY);
  handleVoxelAction(hit, e.shiftKey);
});

canvas.addEventListener('pointermove', (e) => {
  if (mode !== 'orbit') return;
  const ndcX = (e.clientX / window.innerWidth) * 2 - 1;
  const ndcY = -(e.clientY / window.innerHeight) * 2 + 1;
  updateHighlight(ndcX, ndcY);
});

canvas.addEventListener('contextmenu', (e) => e.preventDefault());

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

window.addEventListener('keydown', (e) => {
  if (e.code === 'Tab') {
    e.preventDefault();
    toggleMode();
    return;
  }
  if (e.key >= '1' && e.key <= String(BLOCK_TYPES.length)) {
    selectBlock(Number(e.key) - 1);
  }
  keys.add(e.code);
});

window.addEventListener('keyup', (e) => {
  keys.delete(e.code);
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Animation Loop
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  if (mode === 'orbit') {
    orbitControls.update();
  } else if (fpsControls.isLocked) {
    const speed = 9 * dt;
    if (keys.has('KeyW')) fpsControls.moveForward(speed);
    if (keys.has('KeyS')) fpsControls.moveForward(-speed);
    if (keys.has('KeyD')) fpsControls.moveRight(speed);
    if (keys.has('KeyA')) fpsControls.moveRight(-speed);
    if (keys.has('Space')) camera.position.y += speed;
    if (keys.has('ShiftLeft') || keys.has('ShiftRight')) camera.position.y = Math.max(1, camera.position.y - speed);
    updateHighlight(0, 0);
  }

  // Update falling gravity blocks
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
    }
  }

  renderer.render(scene, camera);
}

// Init
renderHotbar();
if (!loadWorld(true)) {
  buildStarterWorld();
}
animate();
