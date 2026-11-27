export const CHUNK_SIZE = 16;
export const MAX_Y = 48;
export const SEA_LEVEL = 24;

// --- Block & Item Definitions ---
export const BLOCK_DEFS = {
  grass:       { name: '잔디', base: '#4ea832', accent: '#3c8924', hardness: 0.45, drop: 'dirt', solid: true, mat: 'dirt' },
  dirt:        { name: '흙', base: '#8b5a2b', accent: '#6e4520', hardness: 0.4, drop: 'dirt', solid: true, mat: 'dirt' },
  stone:       { name: '돌', base: '#7c8594', accent: '#606978', hardness: 1.5, pickaxe: true, drop: 'stone', solid: true, mat: 'stone' },
  deepslate:   { name: '심층암', base: '#475569', accent: '#334155', hardness: 2.2, pickaxe: true, drop: 'stone', solid: true, mat: 'stone' },
  coal:        { name: '석탄 광석', base: '#7c8594', accent: '#1e293b', ore: true, hardness: 1.8, pickaxe: true, drop: 'coal', solid: true, mat: 'stone' },
  iron:        { name: '철 광석', base: '#7c8594', accent: '#e2a378', ore: true, hardness: 2.1, pickaxe: true, drop: 'iron', solid: true, mat: 'stone' },
  diamond:     { name: '다이아몬드 광석', base: '#475569', accent: '#38bdf8', ore: true, hardness: 2.8, pickaxe: true, drop: 'diamond', solid: true, mat: 'stone' },
  log:         { name: '참나무 원목', base: '#6b4423', accent: '#4a2e16', hardness: 0.9, drop: 'log', solid: true, mat: 'wood' },
  birch_log:   { name: '자작나무 원목', base: '#e2e8f0', accent: '#334155', hardness: 0.9, drop: 'birch_log', solid: true, mat: 'wood' },
  leaves:      { name: '나뭇잎', base: '#2e7d32', accent: '#1b5e20', hardness: 0.25, drop: 'leaves', solid: true, mat: 'dirt' },
  snow_leaves: { name: '눈 덮인 잎', base: '#94c5b8', accent: '#e2e8f0', hardness: 0.25, drop: 'leaves', solid: true, mat: 'dirt' },
  plank:       { name: '판자', base: '#c4935a', accent: '#9e703c', hardness: 0.7, drop: 'plank', solid: true, mat: 'wood' },
  sand:        { name: '모래', base: '#e2c779', accent: '#c9ae60', hardness: 0.4, gravity: true, drop: 'sand', solid: true, mat: 'dirt' },
  snow:        { name: '눈', base: '#f1f5f9', accent: '#cbd5e1', hardness: 0.35, drop: 'snow', solid: true, mat: 'dirt' },
  cactus:      { name: '선인장', base: '#2f855a', accent: '#1c4532', hardness: 0.4, drop: 'cactus', solid: true, mat: 'dirt' },
  torch:       { name: '횃불 블록', base: '#fde047', accent: '#f59e0b', emissive: '#f59e0b', hardness: 0.2, drop: 'torch', solid: true, mat: 'wood' },
  furnace:     { name: '화로', base: '#64748b', accent: '#f97316', hardness: 1.8, pickaxe: true, drop: 'furnace', solid: true, mat: 'stone' },
  chest:       { name: '상자', base: '#b45309', accent: '#facc15', hardness: 0.85, drop: 'chest', solid: true, mat: 'wood' },
  bed:         { name: '침대', base: '#dc2626', accent: '#f8fafc', hardness: 0.45, drop: 'bed', solid: true, mat: 'wood' },
  glass:       { name: '유리', base: '#bae6fd', accent: '#ffffff', transparent: true, opacity: 0.48, hardness: 0.3, drop: 'glass', solid: true, mat: 'glass' },
  water:       { name: '물', base: '#2563eb', accent: '#3b82f6', transparent: true, opacity: 0.62, hardness: Infinity, drop: null, solid: false, mat: 'dirt' },
  bedrock:     { name: '기반암', base: '#1e293b', accent: '#090d16', hardness: Infinity, drop: null, solid: true, mat: 'stone' },
};

export const BLOCK_KEYS = Object.keys(BLOCK_DEFS);
export const BLOCK_ID = {};
export const ID_TO_BLOCK = [null];
BLOCK_KEYS.forEach((k, idx) => {
  BLOCK_ID[k] = idx + 1;
  ID_TO_BLOCK[idx + 1] = k;
});
export const WATER_ID = BLOCK_ID.water;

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

// --- Seed Parsing & Infinite Procedural Noise (matches chunk-worker.js) ---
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
    valueNoise2D(x * 0.026, z * 0.026, seed) * 0.56 +
    valueNoise2D(x * 0.072, z * 0.072, seed + 101) * 0.29 +
    valueNoise2D(x * 0.165, z * 0.165, seed + 211) * 0.15
  );
}

export function isCaveAt(wx, wy, wz, seed) {
  if (wy < 3 || wy > SEA_LEVEL - 3) return false;
  const s = (seed & 1023) * 0.013;
  const v =
    Math.sin(wx * 0.14 + s) * Math.cos(wz * 0.14 - s) +
    Math.sin(wy * 0.22 + wx * 0.08) * Math.cos(wz * 0.11 + wy * 0.15);
  return v > 1.28;
}

export function getColumnInfo(wx, wz, seed) {
  const temp = valueNoise2D(wx * 0.009, wz * 0.009, seed + 777);
  const moist = valueNoise2D(wx * 0.011, wz * 0.011, seed + 1999);
  const n = fbm2D(wx, wz, seed);
  let biome = 'plains';
  let h;

  if (temp < 0.27) {
    biome = 'snow';
    h = Math.max(SEA_LEVEL - 1, Math.round(SEA_LEVEL + n * 9));
  } else if (temp > 0.72 && moist < 0.56) {
    biome = 'desert';
    h = Math.max(SEA_LEVEL - 1, Math.round(SEA_LEVEL - 1 + n * 5));
  } else if (n > 0.68 && temp > 0.32 && temp < 0.72) {
    biome = 'mountain';
    h = Math.max(SEA_LEVEL + 2, Math.round(SEA_LEVEL + Math.pow(n, 1.35) * 16));
  } else if (moist > 0.52) {
    biome = 'forest';
    h = Math.max(SEA_LEVEL - 3, Math.round(SEA_LEVEL - 2 + n * 9));
  } else {
    biome = 'plains';
    h = Math.max(SEA_LEVEL - 3, Math.round(SEA_LEVEL - 3 + n * 8));
  }
  return { h: Math.min(MAX_Y - 8, h), biome };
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
