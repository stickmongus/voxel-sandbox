export const CHUNK_SIZE = 16;
export const MAX_Y = 48;
export const SEA_LEVEL = 24;

// --- Block & Item Definitions ---
export const BLOCK_DEFS = {
  grass:       { name: '잔디', base: '#4ea832', accent: '#3c8924', hardness: 0.45, drop: 'dirt', solid: true, mat: 'dirt', tiles: [0, 2, 1, 1] },
  dirt:        { name: '흙', base: '#8b5a2b', accent: '#6e4520', hardness: 0.4, drop: 'dirt', solid: true, mat: 'dirt', tiles: [2, 2, 2, 2] },
  stone:       { name: '돌', base: '#7c8594', accent: '#606978', hardness: 1.5, pickaxe: true, drop: 'stone', solid: true, mat: 'stone', tiles: [3, 3, 3, 3] },
  deepslate:   { name: '심층암', base: '#475569', accent: '#334155', hardness: 2.2, pickaxe: true, drop: 'stone', solid: true, mat: 'stone', tiles: [4, 4, 4, 4] },
  coal:        { name: '석탄 광석', base: '#7c8594', accent: '#1e293b', ore: true, hardness: 1.8, pickaxe: true, drop: 'coal', solid: true, mat: 'stone', tiles: [5, 5, 5, 5] },
  iron:        { name: '철 광석', base: '#7c8594', accent: '#e2a378', ore: true, hardness: 2.1, pickaxe: true, drop: 'iron', solid: true, mat: 'stone', tiles: [6, 6, 6, 6] },
  diamond:     { name: '다이아몬드 광석', base: '#475569', accent: '#38bdf8', ore: true, hardness: 2.8, pickaxe: true, drop: 'diamond', solid: true, mat: 'stone', tiles: [7, 7, 7, 7] },
  log:         { name: '참나무 원목', base: '#6b4423', accent: '#4a2e16', hardness: 0.9, drop: 'log', solid: true, mat: 'wood', tiles: [9, 9, 8, 8] },
  birch_log:   { name: '자작나무 원목', base: '#e2e8f0', accent: '#334155', hardness: 0.9, drop: 'birch_log', solid: true, mat: 'wood', tiles: [11, 11, 10, 10] },
  leaves:      { name: '나뭇잎', base: '#2e7d32', accent: '#1b5e20', hardness: 0.25, drop: 'leaves', solid: true, mat: 'dirt', tiles: [12, 12, 12, 12] },
  snow_leaves: { name: '눈 덮인 잎', base: '#94c5b8', accent: '#e2e8f0', hardness: 0.25, drop: 'leaves', solid: true, mat: 'dirt', tiles: [13, 12, 13, 13] },
  plank:       { name: '판자', base: '#c4935a', accent: '#9e703c', hardness: 0.7, drop: 'plank', solid: true, mat: 'wood', tiles: [14, 14, 14, 14] },
  sand:        { name: '모래', base: '#e2c779', accent: '#c9ae60', hardness: 0.4, gravity: true, drop: 'sand', solid: true, mat: 'dirt', tiles: [15, 15, 15, 15] },
  snow:        { name: '눈', base: '#f1f5f9', accent: '#cbd5e1', hardness: 0.35, drop: 'snow', solid: true, mat: 'dirt', tiles: [16, 2, 29, 29] },
  cactus:      { name: '선인장', base: '#2f855a', accent: '#1c4532', hardness: 0.4, drop: 'cactus', solid: true, mat: 'dirt', tiles: [18, 18, 17, 17] },
  torch:       { name: '횃불 블록', base: '#fde047', accent: '#f59e0b', emissive: '#f59e0b', hardness: 0.2, drop: 'torch', solid: true, mat: 'wood', tiles: [19, 19, 19, 19] },
  furnace:     { name: '화로', base: '#64748b', accent: '#f97316', hardness: 1.8, pickaxe: true, drop: 'furnace', solid: true, mat: 'stone', tiles: [21, 21, 21, 20] },
  chest:       { name: '상자', base: '#b45309', accent: '#facc15', hardness: 0.85, drop: 'chest', solid: true, mat: 'wood', tiles: [23, 23, 23, 22] },
  bed:         { name: '침대', base: '#dc2626', accent: '#f8fafc', hardness: 0.45, drop: 'bed', solid: true, mat: 'wood', tiles: [24, 25, 25, 25] },
  glass:       { name: '유리', base: '#bae6fd', accent: '#ffffff', transparent: true, opacity: 0.48, hardness: 0.3, drop: 'glass', solid: true, mat: 'glass', tiles: [26, 26, 26, 26] },
  water:       { name: '물', base: '#2563eb', accent: '#3b82f6', transparent: true, opacity: 0.62, hardness: Infinity, drop: null, solid: false, mat: 'dirt', tiles: [27, 27, 27, 27] },
  bedrock:     { name: '기반암', base: '#1e293b', accent: '#090d16', hardness: Infinity, drop: null, solid: true, mat: 'stone', tiles: [28, 28, 28, 28] },
};

export const BLOCK_KEYS = Object.keys(BLOCK_DEFS);
export const BLOCK_ID = {};
export const ID_TO_BLOCK = [null];
export const ID_TO_TILES = [null];
BLOCK_KEYS.forEach((k, idx) => {
  BLOCK_ID[k] = idx + 1;
  ID_TO_BLOCK[idx + 1] = k;
  ID_TO_TILES[idx + 1] = BLOCK_DEFS[k].tiles;
});
export const WATER_ID = BLOCK_ID.water;
export const GLASS_ID = BLOCK_ID.glass;
export const TORCH_ID = BLOCK_ID.torch;

export const ITEM_DEFS = {
  dirt:        { name: '흙', kind: 'block', block: 'dirt' },
  stone:       { name: '돌', kind: 'block', block: 'stone' },
  log:         { name: '참나무 원목', kind: 'block', block: 'log' },
  birch_log:   { name: '자작나무 원목', kind: 'block', block: 'birch_log' },
  plank:       { name: '판자', kind: 'block', block: 'plank' },
  sand:        { name: '모래', kind: 'block', block: 'sand' },
  snow:        { name: '눈', kind: 'block', block: 'snow' },
  cactus:      { name: '선인장', kind: 'block', block: 'cactus' },
  torch:       { name: '횃불 블록', kind: 'block', block: 'torch' },
  leaves:      { name: '나뭇잎', kind: 'block', block: 'leaves' },
  furnace:     { name: '화로', kind: 'block', block: 'furnace' },
  chest:       { name: '상자', kind: 'block', block: 'chest' },
  bed:         { name: '침대', kind: 'block', block: 'bed' },
  glass:       { name: '유리', kind: 'block', block: 'glass' },
  coal:        { name: '석탄', kind: 'mat', emoji: '🪨' },
  iron:        { name: '철 원석', kind: 'mat', emoji: '⚙️' },
  iron_ingot:  { name: '철 주괴', kind: 'mat', emoji: '🔩' },
  diamond:     { name: '다이아몬드', kind: 'mat', emoji: '💎' },
  stick:       { name: '막대기', kind: 'mat', emoji: '🥢' },
  bone:        { name: '뼈', kind: 'mat', emoji: '🦴' },
  wood_pick:    { name: '나무 곡괭이', kind: 'tool', toolType: 'pick', tierColor: '#b08968', emoji: '⛏️', mineSpeed: 2.6, damage: 3 },
  stone_pick:   { name: '돌 곡괭이', kind: 'tool', toolType: 'pick', tierColor: '#94a3b8', emoji: '⛏️', mineSpeed: 4.2, damage: 4 },
  iron_pick:    { name: '철 곡괭이', kind: 'tool', toolType: 'pick', tierColor: '#e2e8f0', emoji: '⚒️', mineSpeed: 5.4, damage: 5 },
  diamond_pick: { name: '다이아 곡괭이', kind: 'tool', toolType: 'pick', tierColor: '#38bdf8', emoji: '💎', mineSpeed: 6.5, damage: 6 },
  wood_sword:   { name: '나무 검', kind: 'tool', toolType: 'sword', tierColor: '#b08968', emoji: '🗡️', mineSpeed: 1.2, damage: 6 },
  stone_sword:  { name: '돌 검', kind: 'tool', toolType: 'sword', tierColor: '#94a3b8', emoji: '⚔️', mineSpeed: 1.2, damage: 9 },
  iron_sword:   { name: '철 검', kind: 'tool', toolType: 'sword', tierColor: '#e2e8f0', emoji: '🗡️', mineSpeed: 1.3, damage: 11 },
  diamond_sword:{ name: '다이아 검', kind: 'tool', toolType: 'sword', tierColor: '#38bdf8', emoji: '⚔️', mineSpeed: 1.5, damage: 14 },
  apple:       { name: '사과', kind: 'food', emoji: '🍎', hunger: 4, heal: 2 },
  raw_meat:    { name: '생고기', kind: 'food', emoji: '🥩', hunger: 3, heal: 1 },
  cooked_meat: { name: '구운 고기', kind: 'food', emoji: '🍖', hunger: 8, heal: 6 },
  meat:        { name: '고기', kind: 'food', emoji: '🍖', hunger: 6, heal: 4 },
};

export const RECIPES = [
  { out: 'plank', count: 4, cost: { log: 1 }, note: '참나무 → 판자' },
  { out: 'plank', count: 4, cost: { birch_log: 1 }, note: '자작나무 → 판자' },
  { out: 'stick', count: 4, cost: { plank: 2 }, note: '도구·횃불 재료' },
  { out: 'torch', count: 4, cost: { coal: 1, stick: 1 }, note: '동적 광원 조명' },
  { out: 'furnace', count: 1, cost: { stone: 8 }, note: '우클릭/탭으로 제련' },
  { out: 'chest', count: 1, cost: { plank: 8 }, note: '18칸 아이템 보관함' },
  { out: 'bed', count: 1, cost: { plank: 4, leaves: 4 }, note: '밤 스킵 · 리스폰 지정' },
  { out: 'wood_pick', count: 1, cost: { plank: 3, stick: 2 }, note: '돌 채굴 2.6배' },
  { out: 'stone_pick', count: 1, cost: { stone: 3, stick: 2 }, note: '광석 채굴 4.2배' },
  { out: 'iron_pick', count: 1, cost: { iron_ingot: 3, stick: 2 }, note: '고속 채굴 5.4배' },
  { out: 'diamond_pick', count: 1, cost: { diamond: 3, stick: 2 }, note: '초고속 채굴 6.5배' },
  { out: 'wood_sword', count: 1, cost: { plank: 2, stick: 1 }, note: '공격력 6' },
  { out: 'stone_sword', count: 1, cost: { stone: 2, stick: 1 }, note: '공격력 9' },
  { out: 'iron_sword', count: 1, cost: { iron_ingot: 2, stick: 1 }, note: '공격력 11' },
  { out: 'diamond_sword', count: 1, cost: { diamond: 2, stick: 1 }, note: '공격력 14' },
];

export const SMELT_RECIPES = [
  { inId: 'iron', inCount: 1, outId: 'iron_ingot', outCount: 1, note: '철 도구 제작 재료' },
  { inId: 'raw_meat', inCount: 1, outId: 'cooked_meat', outCount: 1, note: '허기 +8 · 체력 +6' },
  { inId: 'sand', inCount: 1, outId: 'glass', outCount: 1, note: '투명 유리 블록' },
];

export const BIOME_LABELS = {
  plains: '🌿 초원',
  forest: '🌲 숲',
  desert: '🏜️ 사막',
  snow: '❄️ 설원',
  mountain: '⛰️ 고산',
};

// --- Continuous Multi-Noise Terrain Engine ---
export function parseSeedInput(raw) {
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

export function hash2(ix, iz, seed) {
  let n = Math.imul(ix, 374761393) + Math.imul(iz, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

export function valueNoise2D(x, z, seed) {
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

export function fbm2D(x, z, seed) {
  return (
    valueNoise2D(x * 0.014, z * 0.014, seed) * 0.54 +
    valueNoise2D(x * 0.036, z * 0.036, seed + 101) * 0.30 +
    valueNoise2D(x * 0.085, z * 0.085, seed + 211) * 0.16
  );
}

export function ridge2D(x, z, seed) {
  const n1 = 1 - Math.abs(valueNoise2D(x * 0.012, z * 0.012, seed + 409) * 2 - 1);
  const n2 = 1 - Math.abs(valueNoise2D(x * 0.032, z * 0.032, seed + 613) * 2 - 1);
  return n1 * n1 * 0.72 + n2 * n2 * 0.28;
}

export function smoothstep(e0, e1, x) {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

export function isCaveAt(wx, wy, wz, seed) {
  if (wy < 3 || wy > SEA_LEVEL - 3) return false;
  const warpX = wx * 0.065 + valueNoise2D(wx * 0.03, wz * 0.03, seed + 1701) * 2.2;
  const warpZ = wz * 0.065 + valueNoise2D(wx * 0.03, wz * 0.03, seed + 1801) * 2.2;
  const a = valueNoise2D(warpX + wy * 0.09, warpZ - wy * 0.07, seed + 2101) - 0.5;
  const b = valueNoise2D(warpZ * 0.9 - wy * 0.08, warpX * 0.9 + wy * 0.06, seed + 2309) - 0.5;
  return (a * a + b * b) < 0.0135;
}

export function getColumnInfo(wx, wz, seed) {
  const temp = valueNoise2D(wx * 0.0055, wz * 0.0055, seed + 777);
  const moist = valueNoise2D(wx * 0.0062, wz * 0.0062, seed + 1999);
  const cont = valueNoise2D(wx * 0.0075, wz * 0.0075, seed + 303);
  const detail = fbm2D(wx, wz, seed);
  const ridge = ridge2D(wx, wz, seed);

  const desertW = smoothstep(0.60, 0.74, temp) * (1 - smoothstep(0.46, 0.62, moist));
  const snowW = 1 - smoothstep(0.24, 0.38, temp);
  const mtnMask = smoothstep(0.48, 0.72, cont) * smoothstep(0.40, 0.76, ridge) * (1 - desertW * 0.75);
  const oceanW = 1 - smoothstep(0.20, 0.38, cont);

  const riverField = Math.abs(valueNoise2D(wx * 0.0085, wz * 0.0085, seed + 1313) - 0.5);
  const riverW = (1 - smoothstep(0.016, 0.052, riverField)) * (1 - mtnMask * 0.85) * (1 - oceanW);

  const baseLand = SEA_LEVEL + 1.5 + (cont - 0.35) * 6.5 + (detail - 0.45) * 6.0;
  const desertFlat = SEA_LEVEL + 1.2 + (detail - 0.45) * 3.8;
  let hFloat = baseLand * (1 - desertW) + desertFlat * desertW;

  hFloat += mtnMask * (7.5 + ridge * 9.5);
  hFloat = hFloat * (1 - oceanW) + (SEA_LEVEL - 4.5 + detail * 2.5) * oceanW;
  hFloat -= riverW * 4.6;

  const h = Math.max(8, Math.min(MAX_Y - 7, Math.round(hFloat)));

  let biome = 'plains';
  if (snowW > 0.5) biome = 'snow';
  else if (desertW > 0.5) biome = 'desert';
  else if (mtnMask > 0.38 || h >= SEA_LEVEL + 10) biome = 'mountain';
  else if (moist > 0.50) biome = 'forest';

  return { h, biome, mtnMask, riverW };
}

// --- Face-Culled Chunk Mesher with Baked Vertex AO & Directional Shading (v12) ---
const MESH_FACES = [
  { // +Y (top)
    dir: [0, 1, 0], shade: 1.0, slot: 0,
    corners: [
      { pos: [-0.5,  0.5,  0.5], uv: [0, 0] },
      { pos: [ 0.5,  0.5,  0.5], uv: [1, 0] },
      { pos: [ 0.5,  0.5, -0.5], uv: [1, 1] },
      { pos: [-0.5,  0.5, -0.5], uv: [0, 1] },
    ],
  },
  { // -Y (bottom)
    dir: [0, -1, 0], shade: 0.58, slot: 1,
    corners: [
      { pos: [-0.5, -0.5, -0.5], uv: [0, 0] },
      { pos: [ 0.5, -0.5, -0.5], uv: [1, 0] },
      { pos: [ 0.5, -0.5,  0.5], uv: [1, 1] },
      { pos: [-0.5, -0.5,  0.5], uv: [0, 1] },
    ],
  },
  { // +X (east)
    dir: [1, 0, 0], shade: 0.78, slot: 2,
    corners: [
      { pos: [ 0.5, -0.5,  0.5], uv: [0, 0] },
      { pos: [ 0.5, -0.5, -0.5], uv: [1, 0] },
      { pos: [ 0.5,  0.5, -0.5], uv: [1, 1] },
      { pos: [ 0.5,  0.5,  0.5], uv: [0, 1] },
    ],
  },
  { // -X (west)
    dir: [-1, 0, 0], shade: 0.78, slot: 2,
    corners: [
      { pos: [-0.5, -0.5, -0.5], uv: [0, 0] },
      { pos: [-0.5, -0.5,  0.5], uv: [1, 0] },
      { pos: [-0.5,  0.5,  0.5], uv: [1, 1] },
      { pos: [-0.5,  0.5, -0.5], uv: [0, 1] },
    ],
  },
  { // +Z (south / front)
    dir: [0, 0, 1], shade: 0.86, slot: 3,
    corners: [
      { pos: [-0.5, -0.5,  0.5], uv: [0, 0] },
      { pos: [ 0.5, -0.5,  0.5], uv: [1, 0] },
      { pos: [ 0.5,  0.5,  0.5], uv: [1, 1] },
      { pos: [-0.5,  0.5,  0.5], uv: [0, 1] },
    ],
  },
  { // -Z (north)
    dir: [0, 0, -1], shade: 0.86, slot: 2,
    corners: [
      { pos: [ 0.5, -0.5, -0.5], uv: [0, 0] },
      { pos: [-0.5, -0.5, -0.5], uv: [1, 0] },
      { pos: [-0.5,  0.5, -0.5], uv: [1, 1] },
      { pos: [ 0.5,  0.5, -0.5], uv: [0, 1] },
    ],
  },
];

function vertexAO(s1, s2, c) {
  if (s1 && s2) return 0.62;
  const occ = (s1 ? 1 : 0) + (s2 ? 1 : 0) + (c ? 1 : 0);
  return occ === 0 ? 1.0 : occ === 1 ? 0.87 : occ === 2 ? 0.74 : 0.62;
}

export function buildChunkGeometryArrays(data, cx, cz, getWorldIdAt) {
  const x0 = cx * CHUNK_SIZE;
  const z0 = cz * CHUNK_SIZE;
  const localIdx = (lx, y, lz) => (y << 8) | (lz << 4) | lx;

  const sampleId = (wx, wy, wz) => {
    if (wy < 0) return BLOCK_ID.bedrock;
    if (wy >= MAX_Y) return 0;
    const lx = wx - x0, lz = wz - z0;
    if (lx >= 0 && lx < 16 && lz >= 0 && lz < 16) return data[localIdx(lx, wy, lz)];
    return getWorldIdAt(wx, wy, wz);
  };
  const isOpaqueAt = (wx, wy, wz) => {
    const id = sampleId(wx, wy, wz);
    return id !== 0 && id !== WATER_ID && id !== GLASS_ID;
  };

  const opPos = [], opNor = [], opUv = [], opCol = [], opIdx = [];
  const trPos = [], trNor = [], trUv = [], trCol = [], trIdx = [];

  const eps = 0.001;
  const invCols = 1 / 8;
  const invRows = 1 / 4;

  for (let y = 0; y < MAX_Y; y++) {
    for (let lz = 0; lz < CHUNK_SIZE; lz++) {
      const wz = z0 + lz;
      for (let lx = 0; lx < CHUNK_SIZE; lx++) {
        const id = data[localIdx(lx, y, lz)];
        if (id === 0) continue;
        const wx = x0 + lx;
        const isWater = id === WATER_ID;
        const isGlass = id === GLASS_ID;
        const isTrans = isWater || isGlass;
        const isTorch = id === TORCH_ID;
        const tiles = ID_TO_TILES[id];

        for (let fi = 0; fi < 6; fi++) {
          const f = MESH_FACES[fi];
          const nx = f.dir[0], ny = f.dir[1], nz = f.dir[2];
          if (isWater && fi !== 0) continue; // Water renders top surface only for crisp look & speed

          const nid = sampleId(wx + nx, y + ny, wz + nz);
          if (isWater) {
            if (nid !== 0) continue;
          } else if (isGlass) {
            if (nid !== 0 && nid !== WATER_ID) continue;
          } else {
            if (nid !== 0 && nid !== WATER_ID && nid !== GLASS_ID) continue;
          }

          const tile = tiles[f.slot];
          const col = tile & 7;
          const row = tile >> 3;
          const u0 = col * invCols + eps;
          const u1 = (col + 1) * invCols - eps;
          const vTop = 1 - row * invRows - eps;
          const vBot = 1 - (row + 1) * invRows + eps;

          const posArr = isTrans ? trPos : opPos;
          const norArr = isTrans ? trNor : opNor;
          const uvArr = isTrans ? trUv : opUv;
          const colArr = isTrans ? trCol : opCol;
          const idxArr = isTrans ? trIdx : opIdx;
          const baseV = posArr.length / 3;
          const aos = [1, 1, 1, 1];

          for (let ci = 0; ci < 4; ci++) {
            const c = f.corners[ci];
            const cy = isWater ? (c.pos[1] - 0.12) : c.pos[1];
            posArr.push(wx + c.pos[0], y + cy, wz + c.pos[2]);
            norArr.push(nx, ny, nz);
            uvArr.push(c.uv[0] ? u1 : u0, c.uv[1] ? vTop : vBot);

            let light = f.shade;
            if (!isTrans && !isTorch) {
              const sx = c.pos[0] > 0 ? 1 : -1;
              const sy = c.pos[1] > 0 ? 1 : -1;
              const sz = c.pos[2] > 0 ? 1 : -1;
              let s1, s2, cr;
              if (ny !== 0) {
                s1 = isOpaqueAt(wx + sx, y + ny, wz);
                s2 = isOpaqueAt(wx, y + ny, wz + sz);
                cr = isOpaqueAt(wx + sx, y + ny, wz + sz);
              } else if (nx !== 0) {
                s1 = isOpaqueAt(wx + nx, y + sy, wz);
                s2 = isOpaqueAt(wx + nx, y, wz + sz);
                cr = isOpaqueAt(wx + nx, y + sy, wz + sz);
              } else {
                s1 = isOpaqueAt(wx + sx, y, wz + nz);
                s2 = isOpaqueAt(wx, y + sy, wz + nz);
                cr = isOpaqueAt(wx + sx, y + sy, wz + nz);
              }
              const ao = vertexAO(s1, s2, cr);
              aos[ci] = ao;
              light *= ao;
            } else if (isTorch) {
              light = 1.15;
            }
            colArr.push(light, light, light);
          }

          if (aos[0] + aos[2] > aos[1] + aos[3]) {
            idxArr.push(baseV, baseV + 1, baseV + 2, baseV, baseV + 2, baseV + 3);
          } else {
            idxArr.push(baseV + 1, baseV + 2, baseV + 3, baseV + 1, baseV + 3, baseV);
          }
        }
      }
    }
  }

  return {
    opaque: {
      pos: new Float32Array(opPos),
      nor: new Float32Array(opNor),
      uv: new Float32Array(opUv),
      col: new Float32Array(opCol),
      idx: new Uint32Array(opIdx),
    },
    trans: {
      pos: new Float32Array(trPos),
      nor: new Float32Array(trNor),
      uv: new Float32Array(trUv),
      col: new Float32Array(trCol),
      idx: new Uint32Array(trIdx),
    },
  };
}

// --- Material-Aware Web Audio API SFX ---
let audioCtx = null;
let soundEnabled = true;

export function ensureAudio() {
  if (!soundEnabled) return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  return audioCtx;
}

export function playSfx(kind, mat = 'dirt') {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);

  const jitter = 0.92 + Math.random() * 0.16;

  if (kind === 'place') {
    const f = mat === 'stone' ? 420 : mat === 'wood' ? 260 : mat === 'glass' ? 780 : 310;
    osc.type = mat === 'stone' ? 'square' : mat === 'glass' ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(f * jitter, now);
    osc.frequency.exponentialRampToValueAtTime(f * 1.45 * jitter, now + 0.06);
    gain.gain.setValueAtTime(0.095, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.start(now); osc.stop(now + 0.08);
  } else if (kind === 'break') {
    const f = mat === 'stone' ? 280 : mat === 'wood' ? 210 : mat === 'glass' ? 920 : 165;
    osc.type = mat === 'glass' ? 'triangle' : 'sawtooth';
    osc.frequency.setValueAtTime(f * jitter, now);
    osc.frequency.exponentialRampToValueAtTime(f * 0.38, now + 0.11);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.start(now); osc.stop(now + 0.12);
  } else if (kind === 'step') {
    const f = mat === 'stone' ? 240 : mat === 'wood' ? 165 : mat === 'glass' ? 520 : 120;
    osc.type = mat === 'stone' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(f * jitter, now);
    osc.frequency.exponentialRampToValueAtTime(f * 0.55, now + 0.055);
    gain.gain.setValueAtTime(0.038, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.start(now); osc.stop(now + 0.06);
  } else if (kind === 'hit') {
    osc.type = 'square';
    osc.frequency.setValueAtTime(260 * jitter, now);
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
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.start(now); osc.stop(now + 0.08);
  } else if (kind === 'bow') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(560, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.12);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.start(now); osc.stop(now + 0.13);
  } else if (kind === 'smelt') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(360, now);
    osc.frequency.exponentialRampToValueAtTime(720, now + 0.14);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.start(now); osc.stop(now + 0.15);
  } else if (kind === 'chest') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.09);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.start(now); osc.stop(now + 0.1);
  } else if (kind === 'sleep') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(330, now);
    osc.frequency.exponentialRampToValueAtTime(523, now + 0.28);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    osc.start(now); osc.stop(now + 0.32);
  }
}

export function getSoundEnabled() { return soundEnabled; }
export function toggleSoundEnabled() { soundEnabled = !soundEnabled; return soundEnabled; }
