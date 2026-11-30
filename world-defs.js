export const CHUNK_SIZE = 16;
export const MAX_Y = 64;
export const SEA_LEVEL = 24;

// --- Block & Item Definitions (v13: Vegetation, Armor, Gunpowder) ---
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
  tall_grass:  { name: '키 큰 풀', base: '#4ea832', accent: '#3c8924', hardness: 0.08, drop: null, solid: false, cross: true, mat: 'dirt', tiles: [30, 30, 30, 30] },
  flower:      { name: '붉은 꽃', base: '#ef4444', accent: '#fde047', hardness: 0.08, drop: 'flower', solid: false, cross: true, mat: 'dirt', tiles: [31, 31, 31, 31] },
  tnt:           { name: 'TNT', base: '#dc2626', accent: '#f8fafc', hardness: 0.35, drop: 'tnt', solid: true, mat: 'wood', tiles: [33, 33, 32, 32] },
  savanna_grass: { name: '사바나 잔디', base: '#9ea832', accent: '#858f24', hardness: 0.45, drop: 'dirt', solid: true, mat: 'dirt', tiles: [34, 2, 35, 35] },
  jungle_grass:  { name: '정글 잔디', base: '#2db838', accent: '#1e9128', hardness: 0.45, drop: 'dirt', solid: true, mat: 'dirt', tiles: [36, 2, 37, 37] },
  acacia_log:    { name: '아카시아 원목', base: '#6d6359', accent: '#b85d38', hardness: 0.9, drop: 'acacia_log', solid: true, mat: 'wood', tiles: [39, 39, 38, 38] },
  acacia_leaves: { name: '아카시아 잎', base: '#6b8e23', accent: '#556b2f', hardness: 0.25, drop: 'leaves', solid: true, mat: 'dirt', tiles: [40, 40, 40, 40] },
  jungle_log:    { name: '정글 원목', base: '#5a4228', accent: '#3a7a28', hardness: 0.95, drop: 'jungle_log', solid: true, mat: 'wood', tiles: [9, 9, 41, 41] },
  jungle_leaves: { name: '정글 잎', base: '#1f9d36', accent: '#146b24', hardness: 0.25, drop: 'leaves', solid: true, mat: 'dirt', tiles: [42, 42, 42, 42] },
  sandstone:     { name: '사암', base: '#dfd09b', accent: '#c5b274', hardness: 1.3, pickaxe: true, drop: 'sandstone', solid: true, mat: 'stone', tiles: [43, 43, 43, 43] },
  stone_bricks:  { name: '석재 벽돌', base: '#7a8392', accent: '#565f6d', hardness: 1.6, pickaxe: true, drop: 'stone_bricks', solid: true, mat: 'stone', tiles: [44, 44, 44, 44] },
  clay:          { name: '점토', base: '#9aa7b8', accent: '#7c8a9e', hardness: 0.55, drop: 'clay', solid: true, mat: 'dirt', tiles: [45, 45, 45, 45] },
  bricks:        { name: '붉은 벽돌', base: '#a84c3a', accent: '#cbd5e1', hardness: 1.6, pickaxe: true, drop: 'bricks', solid: true, mat: 'stone', tiles: [46, 46, 46, 46] },
  bookshelf:     { name: '책장', base: '#b07d4b', accent: '#3b82f6', hardness: 0.8, drop: 'bookshelf', solid: true, mat: 'wood', tiles: [14, 14, 47, 47] },
  glowstone:     { name: '발광석', base: '#fbbf24', accent: '#fef08a', emissive: '#fbbf24', hardness: 0.35, drop: 'glowstone', solid: true, mat: 'glass', tiles: [48, 48, 48, 48] },
  pumpkin:       { name: '호박', base: '#ea580c', accent: '#c2410c', hardness: 0.55, drop: 'pumpkin', solid: true, mat: 'wood', tiles: [50, 50, 49, 49] },
  jack_o_lantern:{ name: '잭오랜턴', base: '#f97316', accent: '#fef08a', emissive: '#f97316', hardness: 0.55, drop: 'jack_o_lantern', solid: true, mat: 'wood', tiles: [50, 50, 49, 51] },
  ladder:        { name: '사다리', base: '#b4834b', accent: '#784c24', hardness: 0.35, drop: 'ladder', solid: false, mat: 'wood', tiles: [52, 52, 52, 52] },
  fence:         { name: '울타리', base: '#c4935a', accent: '#8c5f30', hardness: 0.75, drop: 'fence', solid: true, mat: 'wood', tiles: [14, 14, 14, 14] },
  door_closed:   { name: '나무 문', base: '#a87542', accent: '#6b4423', hardness: 0.8, drop: 'door_closed', solid: true, mat: 'wood', tiles: [53, 53, 53, 53] },
  door_open:     { name: '열린 나무 문', base: '#a87542', accent: '#6b4423', hardness: 0.8, drop: 'door_closed', solid: false, mat: 'wood', tiles: [53, 53, 53, 53] },
  gravel:        { name: '자갈', base: '#8a8680', accent: '#6b6762', hardness: 0.45, gravity: true, drop: 'gravel', solid: true, mat: 'dirt', tiles: [59, 59, 59, 59] },
  farmland:      { name: '경작지', base: '#5a381b', accent: '#422710', hardness: 0.45, drop: 'dirt', solid: true, mat: 'dirt', tiles: [54, 2, 55, 55] },
  wheat_0:       { name: '밀 새싹', base: '#65a30d', accent: '#4d7c0f', hardness: 0.08, drop: 'wheat_seeds', solid: false, cross: true, mat: 'dirt', tiles: [56, 56, 56, 56] },
  wheat_1:       { name: '자라는 밀', base: '#a3a826', accent: '#848a1c', hardness: 0.08, drop: 'wheat_seeds', solid: false, cross: true, mat: 'dirt', tiles: [57, 57, 57, 57] },
  wheat_2:       { name: '익은 밀', base: '#eab308', accent: '#ca8a04', hardness: 0.08, drop: 'wheat', solid: false, cross: true, mat: 'dirt', tiles: [58, 58, 58, 58] },
  wood_slab:     { name: '나무 반블럭', base: '#c4935a', accent: '#9e703c', hardness: 0.65, drop: 'wood_slab', solid: true, slab: true, mat: 'wood', tiles: [14, 14, 14, 14] },
  stone_slab:    { name: '석재 반블럭', base: '#7a8392', accent: '#565f6d', hardness: 1.4, pickaxe: true, drop: 'stone_slab', solid: true, slab: true, mat: 'stone', tiles: [44, 44, 44, 44] },
  wood_stairs:   { name: '나무 계단', base: '#c4935a', accent: '#9e703c', hardness: 0.7, drop: 'wood_stairs', solid: true, stairs: true, mat: 'wood', tiles: [14, 14, 14, 14] },
  stone_stairs:  { name: '석재 계단', base: '#7a8392', accent: '#565f6d', hardness: 1.5, pickaxe: true, drop: 'stone_stairs', solid: true, stairs: true, mat: 'stone', tiles: [44, 44, 44, 44] },
  door_top_closed:{ name: '나무 문', base: '#a87542', accent: '#6b4423', hardness: 0.8, drop: 'door_closed', solid: true, mat: 'wood', tiles: [53, 53, 53, 53] },
  door_top_open: { name: '열린 나무 문', base: '#a87542', accent: '#6b4423', hardness: 0.8, drop: 'door_closed', solid: false, mat: 'wood', tiles: [53, 53, 53, 53] },
  bed_head:      { name: '침대', base: '#f8fafc', accent: '#dc2626', hardness: 0.45, drop: 'bed', solid: true, mat: 'wood', tiles: [24, 25, 25, 25] },
  wool:          { name: '양털', base: '#f8fafc', accent: '#e2e8f0', hardness: 0.45, drop: 'wool', solid: true, mat: 'dirt', tiles: [64, 64, 64, 64] },
  obsidian:      { name: '흑요석', base: '#1e1b2e', accent: '#581c87', hardness: 6.5, pickaxe: true, drop: 'obsidian', solid: true, mat: 'stone', tiles: [65, 65, 65, 65] },
  lava:          { name: '용암', base: '#ea580c', accent: '#fde047', hardness: 99, drop: null, solid: false, mat: 'water', tiles: [66, 66, 66, 66] },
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
export const BED_ID = BLOCK_ID.bed;
export const CHEST_ID = BLOCK_ID.chest;
export const TNT_ID = BLOCK_ID.tnt;
export const TALL_GRASS_ID = BLOCK_ID.tall_grass;
export const FLOWER_ID = BLOCK_ID.flower;
export const LADDER_ID = BLOCK_ID.ladder;
export const FENCE_ID = BLOCK_ID.fence;
export const DOOR_CLOSED_ID = BLOCK_ID.door_closed;
export const DOOR_OPEN_ID = BLOCK_ID.door_open;
export const GLOWSTONE_ID = BLOCK_ID.glowstone;
export const JACK_ID = BLOCK_ID.jack_o_lantern;
export const GRAVEL_ID = BLOCK_ID.gravel;
export const FARMLAND_ID = BLOCK_ID.farmland;
export const WHEAT0_ID = BLOCK_ID.wheat_0;
export const WHEAT1_ID = BLOCK_ID.wheat_1;
export const WHEAT2_ID = BLOCK_ID.wheat_2;
export const WOOD_SLAB_ID = BLOCK_ID.wood_slab;
export const STONE_SLAB_ID = BLOCK_ID.stone_slab;
export const WOOD_STAIRS_ID = BLOCK_ID.wood_stairs;
export const STONE_STAIRS_ID = BLOCK_ID.stone_stairs;
export const DOOR_TOP_CLOSED_ID = BLOCK_ID.door_top_closed;
export const DOOR_TOP_OPEN_ID = BLOCK_ID.door_top_open;
export const BED_HEAD_ID = BLOCK_ID.bed_head;
export const WOOL_ID = BLOCK_ID.wool;
export const OBSIDIAN_ID = BLOCK_ID.obsidian;
export const LAVA_ID = BLOCK_ID.lava;

export const ITEM_DEFS = {
  dirt:        { name: '흙', kind: 'block', block: 'dirt' },
  stone:       { name: '돌', kind: 'block', block: 'stone' },
  log:         { name: '참나무 원목', kind: 'block', block: 'log' },
  birch_log:   { name: '자작나무 원목', kind: 'block', block: 'birch_log' },
  acacia_log:  { name: '아카시아 원목', kind: 'block', block: 'acacia_log' },
  jungle_log:  { name: '정글 원목', kind: 'block', block: 'jungle_log' },
  sandstone:      { name: '사암', kind: 'block', block: 'sandstone' },
  stone_bricks:   { name: '석재 벽돌', kind: 'block', block: 'stone_bricks' },
  clay:           { name: '점토', kind: 'block', block: 'clay' },
  bricks:         { name: '붉은 벽돌', kind: 'block', block: 'bricks' },
  bookshelf:      { name: '책장', kind: 'block', block: 'bookshelf' },
  glowstone:      { name: '발광석', kind: 'block', block: 'glowstone' },
  pumpkin:        { name: '호박', kind: 'block', block: 'pumpkin' },
  jack_o_lantern: { name: '잭오랜턴', kind: 'block', block: 'jack_o_lantern' },
  ladder:         { name: '사다리', kind: 'block', block: 'ladder' },
  fence:          { name: '울타리', kind: 'block', block: 'fence' },
  door_closed:    { name: '나무 문', kind: 'block', block: 'door_closed' },
  gravel:         { name: '자갈', kind: 'block', block: 'gravel' },
  wood_slab:      { name: '나무 반블럭', kind: 'block', block: 'wood_slab' },
  stone_slab:     { name: '석재 반블럭', kind: 'block', block: 'stone_slab' },
  wood_stairs:    { name: '나무 계단', kind: 'block', block: 'wood_stairs' },
  stone_stairs:   { name: '석재 계단', kind: 'block', block: 'stone_stairs' },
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
  flower:      { name: '붉은 꽃', kind: 'block', block: 'flower' },
  tnt:         { name: 'TNT', kind: 'block', block: 'tnt' },
  coal:        { name: '석탄', kind: 'mat', emoji: '🪨' },
  iron:        { name: '철 원석', kind: 'mat', emoji: '⚙️' },
  iron_ingot:  { name: '철 주괴', kind: 'mat', emoji: '🔩' },
  diamond:     { name: '다이아몬드', kind: 'mat', emoji: '💎' },
  stick:       { name: '막대기', kind: 'mat', emoji: '🥢' },
  bone:        { name: '뼈', kind: 'mat', emoji: '🦴' },
  gunpowder:   { name: '화약', kind: 'mat', emoji: '💥' },
  bonemeal:    { name: '뼛가루', kind: 'mat', emoji: '✨' },
  arrow:       { name: '화살', kind: 'mat', emoji: '🏹' },
  wood_pick:    { name: '나무 곡괭이', kind: 'tool', toolType: 'pick', tierColor: '#b08968', emoji: '⛏️', mineSpeed: 2.6, damage: 3, maxDur: 60 },
  stone_pick:   { name: '돌 곡괭이', kind: 'tool', toolType: 'pick', tierColor: '#94a3b8', emoji: '⛏️', mineSpeed: 4.2, damage: 4, maxDur: 130 },
  iron_pick:    { name: '철 곡괭이', kind: 'tool', toolType: 'pick', tierColor: '#e2e8f0', emoji: '⚒️', mineSpeed: 5.4, damage: 5, maxDur: 250 },
  diamond_pick: { name: '다이아 곡괭이', kind: 'tool', toolType: 'pick', tierColor: '#38bdf8', emoji: '💎', mineSpeed: 6.5, damage: 6, maxDur: 600 },
  wood_sword:   { name: '나무 검', kind: 'tool', toolType: 'sword', tierColor: '#b08968', emoji: '🗡️', mineSpeed: 1.2, damage: 6, maxDur: 60 },
  stone_sword:  { name: '돌 검', kind: 'tool', toolType: 'sword', tierColor: '#94a3b8', emoji: '⚔️', mineSpeed: 1.2, damage: 9, maxDur: 130 },
  iron_sword:   { name: '철 검', kind: 'tool', toolType: 'sword', tierColor: '#e2e8f0', emoji: '🗡️', mineSpeed: 1.3, damage: 11, maxDur: 250 },
  diamond_sword:{ name: '다이아 검', kind: 'tool', toolType: 'sword', tierColor: '#38bdf8', emoji: '⚔️', mineSpeed: 1.5, damage: 14, maxDur: 600 },
  bow:          { name: '활', kind: 'tool', toolType: 'bow', tierColor: '#b08968', emoji: '🏹', mineSpeed: 1.0, damage: 9, maxDur: 180 },
  bucket:       { name: '빈 양동이', kind: 'tool', toolType: 'bucket', tierColor: '#e2e8f0', emoji: '🪣', mineSpeed: 1.0, damage: 2 },
  water_bucket: { name: '물 양동이', kind: 'tool', toolType: 'water_bucket', tierColor: '#38bdf8', emoji: '💧', mineSpeed: 1.0, damage: 2 },
  iron_armor:   { name: '철 갑옷', kind: 'armor', defense: 0.40, tier: 'iron', emoji: '🛡️' },
  diamond_armor:{ name: '다이아 갑옷', kind: 'armor', defense: 0.65, tier: 'diamond', emoji: '💠' },
  apple:       { name: '사과', kind: 'food', emoji: '🍎', hunger: 4, heal: 2 },
  raw_meat:    { name: '생고기', kind: 'food', emoji: '🥩', hunger: 3, heal: 1 },
  cooked_meat: { name: '구운 고기', kind: 'food', emoji: '🍖', hunger: 8, heal: 6 },
  meat:        { name: '고기', kind: 'food', emoji: '🍖', hunger: 6, heal: 4 },
  wheat_seeds: { name: '밀 씨앗', kind: 'mat', emoji: '🌱' },
  wheat:       { name: '밀', kind: 'mat', emoji: '🌾' },
  bread:       { name: '빵', kind: 'food', emoji: '🍞', hunger: 6, heal: 4 },
  wood_hoe:    { name: '나무 호미', kind: 'tool', toolType: 'hoe', tierColor: '#b08968', emoji: '🪓', mineSpeed: 1.4, damage: 3, maxDur: 60 },
  stone_hoe:   { name: '돌 호미', kind: 'tool', toolType: 'hoe', tierColor: '#94a3b8', emoji: '🪓', mineSpeed: 1.8, damage: 4, maxDur: 130 },
  wool:         { name: '양털', kind: 'block', block: 'wool' },
  obsidian:     { name: '흑요석', kind: 'block', block: 'obsidian' },
  emerald:      { name: '에메랄드', kind: 'mat', emoji: '💚' },
  wood_axe:     { name: '나무 도끼', kind: 'tool', toolType: 'axe', tierColor: '#b08968', emoji: '🪓', mineSpeed: 2.8, damage: 5, maxDur: 60 },
  stone_axe:    { name: '돌 도끼', kind: 'tool', toolType: 'axe', tierColor: '#94a3b8', emoji: '🪓', mineSpeed: 4.2, damage: 7, maxDur: 130 },
  iron_axe:     { name: '철 도끼', kind: 'tool', toolType: 'axe', tierColor: '#e2e8f0', emoji: '🪓', mineSpeed: 5.5, damage: 9, maxDur: 250 },
  diamond_axe:  { name: '다이아 도끼', kind: 'tool', toolType: 'axe', tierColor: '#38bdf8', emoji: '🪓', mineSpeed: 7.0, damage: 11, maxDur: 600 },
  wood_shovel:    { name: '나무 삽', kind: 'tool', toolType: 'shovel', tierColor: '#b08968', emoji: '⛏️', mineSpeed: 2.8, damage: 3, maxDur: 60 },
  stone_shovel:   { name: '돌 삽', kind: 'tool', toolType: 'shovel', tierColor: '#94a3b8', emoji: '⛏️', mineSpeed: 4.4, damage: 4, maxDur: 130 },
  iron_shovel:    { name: '철 삽', kind: 'tool', toolType: 'shovel', tierColor: '#e2e8f0', emoji: '⛏️', mineSpeed: 5.8, damage: 5, maxDur: 250 },
  diamond_shovel: { name: '다이아 삽', kind: 'tool', toolType: 'shovel', tierColor: '#38bdf8', emoji: '⛏️', mineSpeed: 7.2, damage: 6, maxDur: 600 },
  shield:       { name: '방패', kind: 'tool', toolType: 'shield', tierColor: '#cbd5e1', emoji: '🛡️', mineSpeed: 1.0, damage: 3, maxDur: 180 },
  boat:         { name: '나무 보트', kind: 'tool', toolType: 'boat', tierColor: '#b08968', emoji: '⛵', mineSpeed: 1.0, damage: 2 },
};

export const RECIPES = [
  { out: 'plank', count: 4, cost: { log: 1 }, note: '참나무 → 판자' },
  { out: 'plank', count: 4, cost: { birch_log: 1 }, note: '자작나무 → 판자' },
  { out: 'plank', count: 4, cost: { acacia_log: 1 }, note: '아카시아 → 판자' },
  { out: 'plank', count: 4, cost: { jungle_log: 1 }, note: '정글 원목 → 판자' },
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
  { out: 'iron_armor', count: 1, cost: { iron_ingot: 5 }, note: '받는 피해 40% 감소 (우클릭 장착)' },
  { out: 'diamond_armor', count: 1, cost: { diamond: 5 }, note: '받는 피해 65% 감소 (우클릭 장착)' },
  { out: 'tnt', count: 1, cost: { gunpowder: 3, sand: 4 }, note: '설치 후 우클릭/탭으로 점화 폭발' },
  { out: 'bonemeal', count: 3, cost: { bone: 1 }, note: '잔디에 우클릭 시 꽃·풀·나무 즉시 성장' },
  { out: 'bow', count: 1, cost: { stick: 3, leaves: 3 }, note: '우클릭으로 화살 발사 (원거리 공격력 9)' },
  { out: 'arrow', count: 6, cost: { stick: 2, stone: 1 }, note: '활 탄약 6발' },
  { out: 'bucket', count: 1, cost: { iron_ingot: 3 }, note: '물 퍼담기 · 설치 (낙하 데미지 방어)' },
  { out: 'stone_bricks', count: 4, cost: { stone: 4 }, note: '성벽·바닥용 석재 벽돌' },
  { out: 'bookshelf', count: 1, cost: { plank: 6, stick: 2 }, note: '실내 인테리어 책장' },
  { out: 'glowstone', count: 2, cost: { glass: 1, torch: 4 }, note: '깔끔한 정육면체 광원 블록' },
  { out: 'jack_o_lantern', count: 1, cost: { pumpkin: 1, torch: 1 }, note: '빛나는 호박 조명 블록' },
  { out: 'ladder', count: 4, cost: { stick: 6 }, note: '광산·절벽 수직 오르내리기' },
  { out: 'fence', count: 4, cost: { plank: 4, stick: 2 }, note: '동물 농장 · 몹 진입 차단' },
  { out: 'door_closed', count: 2, cost: { plank: 6 }, note: '우클릭으로 여닫는 나무 문' },
  { out: 'wood_slab', count: 6, cost: { plank: 3 }, note: '반 높이 지붕·바닥용 나무 반블럭' },
  { out: 'stone_slab', count: 6, cost: { stone_bricks: 3 }, note: '반 높이 석재 반블럭' },
  { out: 'wood_stairs', count: 4, cost: { plank: 6 }, note: '점프 없이 오르는 나무 계단' },
  { out: 'stone_stairs', count: 4, cost: { stone_bricks: 6 }, note: '점프 없이 오르는 석재 계단' },
  { out: 'wood_hoe', count: 1, cost: { plank: 2, stick: 2 }, note: '잔디·흙에 우클릭해 경작지 만들기' },
  { out: 'stone_hoe', count: 1, cost: { stone: 2, stick: 2 }, note: '내구도 높은 돌 호미' },
  { out: 'bread', count: 1, cost: { wheat: 3 }, note: '허기 +6 · 체력 +4 회복' },
  { out: 'bed', count: 1, cost: { plank: 3, wool: 3 }, note: '양털로 만드는 포근한 침대' },
  { out: 'wood_axe', count: 1, cost: { plank: 3, stick: 2 }, note: '나무 벌목 2.8배' },
  { out: 'stone_axe', count: 1, cost: { stone: 3, stick: 2 }, note: '나무 벌목 4.2배' },
  { out: 'iron_axe', count: 1, cost: { iron_ingot: 3, stick: 2 }, note: '나무 벌목 5.5배' },
  { out: 'diamond_axe', count: 1, cost: { diamond: 3, stick: 2 }, note: '초고속 벌목 7.0배' },
  { out: 'wood_shovel', count: 1, cost: { plank: 1, stick: 2 }, note: '흙·모래 굴착 2.8배' },
  { out: 'stone_shovel', count: 1, cost: { stone: 1, stick: 2 }, note: '흙·모래 굴착 4.4배' },
  { out: 'iron_shovel', count: 1, cost: { iron_ingot: 1, stick: 2 }, note: '흙·모래 굴착 5.8배' },
  { out: 'diamond_shovel', count: 1, cost: { diamond: 1, stick: 2 }, note: '초고속 굴착 7.2배' },
  { out: 'shield', count: 1, cost: { plank: 6, iron_ingot: 1 }, note: '들고 있으면 피해 60% 방어' },
  { out: 'boat', count: 1, cost: { plank: 5 }, note: '물에 우클릭해 고속 항해 (Shift 하차)' },
];

export const SMELT_RECIPES = [
  { inId: 'iron', inCount: 1, outId: 'iron_ingot', outCount: 1, note: '철 도구·갑옷 제작 재료' },
  { inId: 'raw_meat', inCount: 1, outId: 'cooked_meat', outCount: 1, note: '허기 +8 · 체력 +6' },
  { inId: 'sand', inCount: 1, outId: 'glass', outCount: 1, note: '투명 유리 블록' },
  { inId: 'clay', inCount: 1, outId: 'bricks', outCount: 2, note: '건축용 붉은 벽돌 2개' },
];

export const BIOME_LABELS = {
  plains: '🌿 초원',
  forest: '🌲 숲',
  savanna: '🦒 사바나',
  jungle: '🌴 정글',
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

export function mixSeed(seed, salt) {
  let z = ((seed | 0) + Math.imul(salt | 0, 0x9e3779b9)) | 0;
  z = Math.imul(z ^ (z >>> 16), 0x85ebca6b);
  z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35);
  return ((z ^ (z >>> 16)) >>> 0) % 2147483647 || 1337;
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
    valueNoise2D(x * 0.014, z * 0.014, mixSeed(seed, 11)) * 0.54 +
    valueNoise2D(x * 0.036, z * 0.036, mixSeed(seed, 101)) * 0.30 +
    valueNoise2D(x * 0.085, z * 0.085, mixSeed(seed, 211)) * 0.16
  );
}

export function ridge2D(x, z, seed) {
  const n1 = 1 - Math.abs(valueNoise2D(x * 0.012, z * 0.012, mixSeed(seed, 409)) * 2 - 1);
  const n2 = 1 - Math.abs(valueNoise2D(x * 0.032, z * 0.032, mixSeed(seed, 613)) * 2 - 1);
  return n1 * n1 * 0.72 + n2 * n2 * 0.28;
}

export function smoothstep(e0, e1, x) {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

export function isCaveAt(wx, wy, wz, seed, surfaceH = 0) {
  if (wy < 3) return false;
  const isUpper = wy > SEA_LEVEL - 3;
  if (isUpper) {
    if (surfaceH < SEA_LEVEL + 2 || wy > surfaceH) return false;
    const mouth = valueNoise2D(wx * 0.013, wz * 0.013, mixSeed(seed, 2501));
    if (mouth < 0.76) return false;
  }
  const warpX = wx * 0.065 + valueNoise2D(wx * 0.03, wz * 0.03, mixSeed(seed, 1701)) * 2.2;
  const warpZ = wz * 0.065 + valueNoise2D(wx * 0.03, wz * 0.03, mixSeed(seed, 1801)) * 2.2;
  const a = valueNoise2D(warpX + wy * 0.09, warpZ - wy * 0.07, mixSeed(seed, 2101)) - 0.5;
  const b = valueNoise2D(warpZ * 0.9 - wy * 0.08, warpX * 0.9 + wy * 0.06, mixSeed(seed, 2309)) - 0.5;
  return (a * a + b * b) < (isUpper ? 0.018 : 0.0135);
}

export function getColumnInfo(wx, wz, seed) {
  const temp = valueNoise2D(wx * 0.0055, wz * 0.0055, mixSeed(seed, 777));
  const moist = valueNoise2D(wx * 0.0062, wz * 0.0062, mixSeed(seed, 1999));
  const cont = valueNoise2D(wx * 0.0075, wz * 0.0075, mixSeed(seed, 303));
  const detail = fbm2D(wx, wz, seed);
  const ridge = ridge2D(wx, wz, seed);

  const desertW = smoothstep(0.60, 0.74, temp) * (1 - smoothstep(0.46, 0.62, moist));
  const snowW = 1 - smoothstep(0.24, 0.38, temp);
  const mtnMask = smoothstep(0.48, 0.72, cont) * smoothstep(0.40, 0.76, ridge) * (1 - desertW * 0.75);
  const oceanW = 1 - smoothstep(0.20, 0.38, cont);

  const riverField = Math.abs(valueNoise2D(wx * 0.0085, wz * 0.0085, mixSeed(seed, 1313)) - 0.5);
  const riverW = (1 - smoothstep(0.016, 0.052, riverField)) * (1 - mtnMask * 0.85) * (1 - oceanW);

  const baseLand = SEA_LEVEL + 1.5 + (cont - 0.35) * 7.2 + (detail - 0.45) * 6.5;
  const desertFlat = SEA_LEVEL + 1.2 + (detail - 0.45) * 3.8;
  let hFloat = baseLand * (1 - desertW) + desertFlat * desertW;

  hFloat += mtnMask * (11.5 + ridge * 17.5);
  hFloat = hFloat * (1 - oceanW) + (SEA_LEVEL - 4.5 + detail * 2.5) * oceanW;
  hFloat -= riverW * 4.6;

  const h = Math.max(8, Math.min(MAX_Y - 7, Math.round(hFloat)));

  let biome = 'plains';
  if (snowW > 0.5) biome = 'snow';
  else if (desertW > 0.5) biome = 'desert';
  else if (mtnMask > 0.38 || h >= SEA_LEVEL + 12) biome = 'mountain';
  else if (temp > 0.58 && moist >= 0.56) biome = 'jungle';
  else if (temp > 0.54 && moist >= 0.30 && moist < 0.56) biome = 'savanna';
  else if (moist > 0.50) biome = 'forest';

  return { h, biome, mtnMask, riverW };
}

export function findSafeSpawn(seed) {
  const c0 = getColumnInfo(0, 0, seed);
  if (c0.h >= SEA_LEVEL + 1 && c0.h <= SEA_LEVEL + 16 && !isCaveAt(0, c0.h, 0, seed, c0.h)) {
    return { x: 0, z: 0, h: c0.h, biome: c0.biome };
  }
  for (let r = 4; r <= 160; r += 4) {
    for (let dx = -r; dx <= r; dx += 4) {
      for (let dz = -r; dz <= r; dz += 4) {
        if (Math.abs(dx) !== r && Math.abs(dz) !== r) continue;
        const info = getColumnInfo(dx, dz, seed);
        if (info.h >= SEA_LEVEL + 1 && info.h <= SEA_LEVEL + 16 && !isCaveAt(dx, info.h, dz, seed, info.h)) {
          return { x: dx, z: dz, h: info.h, biome: info.biome };
        }
      }
    }
  }
  return { x: 0, z: 0, h: Math.max(SEA_LEVEL + 1, c0.h), biome: c0.biome };
}

// --- True 2D-Slice Greedy Mesher + Baked AO + Cross-Quad Vegetation (v13) ---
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
  const isCrossId = (id) => id === TALL_GRASS_ID || id === FLOWER_ID || id === WHEAT0_ID || id === WHEAT1_ID || id === WHEAT2_ID;
  const isSpecialId = (id) => id === TORCH_ID || id === BED_ID || id === BED_HEAD_ID || id === CHEST_ID || id === LADDER_ID || id === FENCE_ID || id === DOOR_CLOSED_ID || id === DOOR_OPEN_ID || id === DOOR_TOP_CLOSED_ID || id === DOOR_TOP_OPEN_ID || id === WOOD_SLAB_ID || id === STONE_SLAB_ID || id === WOOD_STAIRS_ID || id === STONE_STAIRS_ID;
  const isLeafId = (id) => id === BLOCK_ID.leaves || id === BLOCK_ID.snow_leaves || id === BLOCK_ID.acacia_leaves || id === BLOCK_ID.jungle_leaves;
  const isOpaqueId = (id) => id !== 0 && id !== WATER_ID && id !== LAVA_ID && id !== GLASS_ID && !isCrossId(id) && !isSpecialId(id);
  const isOpaqueAt = (wx, wy, wz) => isOpaqueId(sampleId(wx, wy, wz));

  // --- v20.0 Fast Voxel Skylight + Blocklight BFS Propagation ---
  const skyLight = new Uint8Array(16 * MAX_Y * 16);
  const blkLight = new Uint8Array(16 * MAX_Y * 16);
  const q = new Int32Array(16 * MAX_Y * 16);
  let qHead = 0, qTail = 0;

  let maxSolidY = 0;
  for (let lz = 0; lz < 16; lz++) {
    for (let lx = 0; lx < 16; lx++) {
      let s = 15;
      for (let y = MAX_Y - 1; y >= 0; y--) {
        const idx = localIdx(lx, y, lz);
        const id = data[idx];
        if (isOpaqueId(id)) {
          if (y > maxSolidY) maxSolidY = y;
          if (isLeafId(id)) { s = s > 3 ? s - 3 : 0; skyLight[idx] = s; }
          else s = 0;
        } else if (id === WATER_ID) {
          if (y > maxSolidY) maxSolidY = y;
          s = s > 2 ? s - 2 : 0;
          skyLight[idx] = s;
        } else {
          skyLight[idx] = s;
        }
      }
    }
  }
  // Enqueue only frontier cells (below maxSolidY) that actually border a darker non-opaque cell
  const topScan = Math.min(MAX_Y - 1, maxSolidY + 1);
  for (let y = 0; y <= topScan; y++) {
    for (let lz = 0; lz < 16; lz++) {
      for (let lx = 0; lx < 16; lx++) {
        const idx = localIdx(lx, y, lz);
        const curL = skyLight[idx];
        if (curL <= 1) continue;
        const need = curL - 1;
        if (
          (lx > 0 && skyLight[idx - 1] < need && !isOpaqueId(data[idx - 1])) ||
          (lx < 15 && skyLight[idx + 1] < need && !isOpaqueId(data[idx + 1])) ||
          (lz > 0 && skyLight[idx - 16] < need && !isOpaqueId(data[idx - 16])) ||
          (lz < 15 && skyLight[idx + 16] < need && !isOpaqueId(data[idx + 16])) ||
          (y > 0 && skyLight[idx - 256] < need && !isOpaqueId(data[idx - 256]))
        ) {
          q[qTail++] = idx;
        }
      }
    }
  }
  const NDIRS = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
  while (qHead < qTail) {
    const curIdx = q[qHead++];
    const curL = skyLight[curIdx];
    if (curL <= 1) continue;
    const lx = curIdx & 15, lz = (curIdx >> 4) & 15, y = curIdx >> 8;
    const nextL = curL - 1;
    for (let d = 0; d < 6; d++) {
      const nx = lx + NDIRS[d][0], ny = y + NDIRS[d][1], nz = lz + NDIRS[d][2];
      if (nx < 0 || nx > 15 || nz < 0 || nz > 15 || ny < 0 || ny >= MAX_Y) continue;
      const nIdx = localIdx(nx, ny, nz);
      if (skyLight[nIdx] < nextL && !isOpaqueId(data[nIdx])) {
        skyLight[nIdx] = nextL;
        q[qTail++] = nIdx;
      }
    }
  }

  qHead = 0; qTail = 0;
  for (let y = 0; y < MAX_Y; y++) {
    for (let lz = 0; lz < 16; lz++) {
      for (let lx = 0; lx < 16; lx++) {
        const idx = localIdx(lx, y, lz);
        const id = data[idx];
        if (id === TORCH_ID || id === GLOWSTONE_ID || id === JACK_ID || id === LAVA_ID) {
          blkLight[idx] = 15;
          q[qTail++] = idx;
        }
      }
    }
  }
  while (qHead < qTail) {
    const curIdx = q[qHead++];
    const curL = blkLight[curIdx];
    if (curL <= 1) continue;
    const lx = curIdx & 15, lz = (curIdx >> 4) & 15, y = curIdx >> 8;
    const nextL = curL - 1;
    for (let d = 0; d < 6; d++) {
      const nx = lx + NDIRS[d][0], ny = y + NDIRS[d][1], nz = lz + NDIRS[d][2];
      if (nx < 0 || nx > 15 || nz < 0 || nz > 15 || ny < 0 || ny >= MAX_Y) continue;
      const nIdx = localIdx(nx, ny, nz);
      if (blkLight[nIdx] < nextL && !isOpaqueId(data[nIdx])) {
        blkLight[nIdx] = nextL;
        q[qTail++] = nIdx;
      }
    }
  }

  const sampleLight = (wx, wy, wz) => {
    if (wy >= MAX_Y) return [15, 0];
    if (wy < 0) return [0, 0];
    let lx = wx - x0, lz = wz - z0;
    if (lx < 0) lx = 0; else if (lx > 15) lx = 15;
    if (lz < 0) lz = 0; else if (lz > 15) lz = 15;
    const idx = localIdx(lx, wy, lz);
    return [skyLight[idx], blkLight[idx]];
  };

  const computeLightRGB = (sky, blk, shade, ao, isEmissive) => {
    if (isEmissive) return [1.16, 1.10, 0.96];
    const skyF = 0.24 + 0.76 * (sky / 15);
    const blkF = blk / 15;
    const r = Math.min(1.14, Math.max(skyF, blkF * 1.12)) * shade * ao;
    const g = Math.min(1.08, Math.max(skyF, blkF * 0.96)) * shade * ao;
    const b = Math.min(1.02, Math.max(skyF, blkF * 0.72)) * shade * ao;
    return [r, g, b];
  };

  const opPos = [], opNor = [], opUv = [], opTile = [], opCol = [], opIdx = [];
  const trPos = [], trNor = [], trUv = [], trCol = [], trIdx = [];
  const crPos = [], crNor = [], crUv = [], crCol = [], crIdx = [];

  const eps = 0.0012;
  const invCols = 1 / 8;
  const invRows = 1 / 16;
  const tileDu = invCols - eps * 2;
  const tileDv = invRows - eps * 2;

  const pushGreedyQuad = (p0, p1, p2, p3, nx, ny, nz, rw, rh, tile, aos, shade, isTorch, sky = 15, blk = 0) => {
    const col = tile & 7;
    const row = tile >> 3;
    const u0 = col * invCols + eps;
    const vBot = 1 - (row + 1) * invRows + eps;
    const baseV = opPos.length / 3;
    const pts = [p0, p1, p2, p3];
    const uvs = [[0, 0], [rw, 0], [rw, rh], [0, rh]];
    for (let i = 0; i < 4; i++) {
      opPos.push(pts[i][0], pts[i][1], pts[i][2]);
      opNor.push(nx, ny, nz);
      opUv.push(uvs[i][0], uvs[i][1]);
      opTile.push(u0, vBot, tileDu, tileDv);
      const rgb = computeLightRGB(sky, blk, shade, aos[i], isTorch);
      opCol.push(rgb[0], rgb[1], rgb[2]);
    }
    if (aos[0] + aos[2] > aos[1] + aos[3]) {
      opIdx.push(baseV, baseV + 1, baseV + 2, baseV, baseV + 2, baseV + 3);
    } else {
      opIdx.push(baseV + 1, baseV + 2, baseV + 3, baseV + 1, baseV + 3, baseV);
    }
  };

  // Sweep 6 directions with Greedy Merging for uniform-AO opaque faces
  const sweepSpecs = [
    { fi: 0, dir: [0, 1, 0], shade: 1.0, slot: 0, slices: MAX_Y, w: 16, h: 16 },
    { fi: 1, dir: [0, -1, 0], shade: 0.58, slot: 1, slices: MAX_Y, w: 16, h: 16 },
    { fi: 2, dir: [1, 0, 0], shade: 0.78, slot: 2, slices: 16, w: 16, h: MAX_Y },
    { fi: 3, dir: [-1, 0, 0], shade: 0.78, slot: 2, slices: 16, w: 16, h: MAX_Y },
    { fi: 4, dir: [0, 0, 1], shade: 0.86, slot: 3, slices: 16, w: 16, h: MAX_Y },
    { fi: 5, dir: [0, 0, -1], shade: 0.86, slot: 2, slices: 16, w: 16, h: MAX_Y },
  ];

  for (const sp of sweepSpecs) {
    const [nx, ny, nz] = sp.dir;
    const maskKey = new Array(sp.w * sp.h);
    const maskAos = new Array(sp.w * sp.h);
    const maskId = new Uint8Array(sp.w * sp.h);
    const maskSky = new Uint8Array(sp.w * sp.h);
    const maskBlk = new Uint8Array(sp.w * sp.h);

    for (let s = 0; s < sp.slices; s++) {
      maskKey.fill(null);
      for (let j = 0; j < sp.h; j++) {
        for (let i = 0; i < sp.w; i++) {
          let lx, y, lz;
          if (ny !== 0) { lx = i; y = s; lz = j; }
          else if (nx !== 0) { lx = s; y = j; lz = i; }
          else { lx = i; y = j; lz = s; }

          const id = data[localIdx(lx, y, lz)];
          if (!isOpaqueId(id)) continue;
          const wx = x0 + lx, wz = z0 + lz;
          const nid = sampleId(wx + nx, y + ny, wz + nz);
          if (isOpaqueId(nid)) continue;

          const idx2 = j * sp.w + i;
          maskId[idx2] = id;
          let a0 = 1, a1 = 1, a2 = 1, a3 = 1;
          if (id !== TORCH_ID) {
            if (ny > 0) {
              a0 = vertexAO(isOpaqueAt(wx - 1, y + 1, wz), isOpaqueAt(wx, y + 1, wz + 1), isOpaqueAt(wx - 1, y + 1, wz + 1));
              a1 = vertexAO(isOpaqueAt(wx + 1, y + 1, wz), isOpaqueAt(wx, y + 1, wz + 1), isOpaqueAt(wx + 1, y + 1, wz + 1));
              a2 = vertexAO(isOpaqueAt(wx + 1, y + 1, wz), isOpaqueAt(wx, y + 1, wz - 1), isOpaqueAt(wx + 1, y + 1, wz - 1));
              a3 = vertexAO(isOpaqueAt(wx - 1, y + 1, wz), isOpaqueAt(wx, y + 1, wz - 1), isOpaqueAt(wx - 1, y + 1, wz - 1));
            } else if (ny < 0) {
              a0 = vertexAO(isOpaqueAt(wx - 1, y - 1, wz), isOpaqueAt(wx, y - 1, wz - 1), isOpaqueAt(wx - 1, y - 1, wz - 1));
              a1 = vertexAO(isOpaqueAt(wx + 1, y - 1, wz), isOpaqueAt(wx, y - 1, wz - 1), isOpaqueAt(wx + 1, y - 1, wz - 1));
              a2 = vertexAO(isOpaqueAt(wx + 1, y - 1, wz), isOpaqueAt(wx, y - 1, wz + 1), isOpaqueAt(wx + 1, y - 1, wz + 1));
              a3 = vertexAO(isOpaqueAt(wx - 1, y - 1, wz), isOpaqueAt(wx, y - 1, wz + 1), isOpaqueAt(wx - 1, y - 1, wz + 1));
            } else if (nx > 0) {
              a0 = vertexAO(isOpaqueAt(wx + 1, y - 1, wz), isOpaqueAt(wx + 1, y, wz + 1), isOpaqueAt(wx + 1, y - 1, wz + 1));
              a1 = vertexAO(isOpaqueAt(wx + 1, y - 1, wz), isOpaqueAt(wx + 1, y, wz - 1), isOpaqueAt(wx + 1, y - 1, wz - 1));
              a2 = vertexAO(isOpaqueAt(wx + 1, y + 1, wz), isOpaqueAt(wx + 1, y, wz - 1), isOpaqueAt(wx + 1, y + 1, wz - 1));
              a3 = vertexAO(isOpaqueAt(wx + 1, y + 1, wz), isOpaqueAt(wx + 1, y, wz + 1), isOpaqueAt(wx + 1, y + 1, wz + 1));
            } else if (nx < 0) {
              a0 = vertexAO(isOpaqueAt(wx - 1, y - 1, wz), isOpaqueAt(wx - 1, y, wz - 1), isOpaqueAt(wx - 1, y - 1, wz - 1));
              a1 = vertexAO(isOpaqueAt(wx - 1, y - 1, wz), isOpaqueAt(wx - 1, y, wz + 1), isOpaqueAt(wx - 1, y - 1, wz + 1));
              a2 = vertexAO(isOpaqueAt(wx - 1, y + 1, wz), isOpaqueAt(wx - 1, y, wz + 1), isOpaqueAt(wx - 1, y + 1, wz + 1));
              a3 = vertexAO(isOpaqueAt(wx - 1, y + 1, wz), isOpaqueAt(wx - 1, y, wz - 1), isOpaqueAt(wx - 1, y + 1, wz - 1));
            } else if (nz > 0) {
              a0 = vertexAO(isOpaqueAt(wx - 1, y, wz + 1), isOpaqueAt(wx, y - 1, wz + 1), isOpaqueAt(wx - 1, y - 1, wz + 1));
              a1 = vertexAO(isOpaqueAt(wx + 1, y, wz + 1), isOpaqueAt(wx, y - 1, wz + 1), isOpaqueAt(wx + 1, y - 1, wz + 1));
              a2 = vertexAO(isOpaqueAt(wx + 1, y, wz + 1), isOpaqueAt(wx, y + 1, wz + 1), isOpaqueAt(wx + 1, y + 1, wz + 1));
              a3 = vertexAO(isOpaqueAt(wx - 1, y, wz + 1), isOpaqueAt(wx, y + 1, wz + 1), isOpaqueAt(wx - 1, y + 1, wz + 1));
            } else {
              a0 = vertexAO(isOpaqueAt(wx + 1, y, wz - 1), isOpaqueAt(wx, y - 1, wz - 1), isOpaqueAt(wx + 1, y - 1, wz - 1));
              a1 = vertexAO(isOpaqueAt(wx - 1, y, wz - 1), isOpaqueAt(wx, y - 1, wz - 1), isOpaqueAt(wx - 1, y - 1, wz - 1));
              a2 = vertexAO(isOpaqueAt(wx - 1, y, wz - 1), isOpaqueAt(wx, y + 1, wz - 1), isOpaqueAt(wx - 1, y + 1, wz - 1));
              a3 = vertexAO(isOpaqueAt(wx + 1, y, wz - 1), isOpaqueAt(wx, y + 1, wz - 1), isOpaqueAt(wx + 1, y + 1, wz - 1));
            }
          }
          const [fSky, fBlk] = sampleLight(wx + nx, y + ny, wz + nz);
          maskSky[idx2] = fSky;
          maskBlk[idx2] = fBlk;
          const uniformAO = a0 === a1 && a0 === a2 && a0 === a3;
          maskAos[idx2] = [a0, a1, a2, a3];
          const lightBucket = ((fSky >> 1) << 3) | (fBlk >> 1);
          maskKey[idx2] = uniformAO ? (id * 10000 + lightBucket * 100 + Math.round(a0 * 100)) : -(idx2 + 1);
        }
      }

      const used = new Uint8Array(sp.w * sp.h);
      for (let j = 0; j < sp.h; j++) {
        for (let i = 0; i < sp.w; i++) {
          const idx2 = j * sp.w + i;
          const k = maskKey[idx2];
          if (k === null || used[idx2]) continue;
          let rw = 1, rh = 1;
          if (k > 0) {
            while (i + rw < sp.w && !used[j * sp.w + i + rw] && maskKey[j * sp.w + i + rw] === k) rw++;
            outer: while (j + rh < sp.h) {
              for (let m = 0; m < rw; m++) {
                if (used[(j + rh) * sp.w + i + m] || maskKey[(j + rh) * sp.w + i + m] !== k) break outer;
              }
              rh++;
            }
          }
          for (let dj = 0; dj < rh; dj++) {
            for (let di = 0; di < rw; di++) used[(j + dj) * sp.w + i + di] = 1;
          }

          const id = maskId[idx2];
          const tile = ID_TO_TILES[id][sp.slot];
          const aos = maskAos[idx2];
          const isTorch = id === TORCH_ID || id === GLOWSTONE_ID || id === JACK_ID;
          const qSky = maskSky[idx2], qBlk = maskBlk[idx2];

          if (ny > 0) {
            const wx = x0 + i, wz = z0 + j, py = s + 0.5;
            pushGreedyQuad([wx - 0.5, py, wz + rh - 0.5], [wx + rw - 0.5, py, wz + rh - 0.5], [wx + rw - 0.5, py, wz - 0.5], [wx - 0.5, py, wz - 0.5], 0, 1, 0, rw, rh, tile, aos, sp.shade, isTorch, qSky, qBlk);
          } else if (ny < 0) {
            const wx = x0 + i, wz = z0 + j, py = s - 0.5;
            pushGreedyQuad([wx - 0.5, py, wz - 0.5], [wx + rw - 0.5, py, wz - 0.5], [wx + rw - 0.5, py, wz + rh - 0.5], [wx - 0.5, py, wz + rh - 0.5], 0, -1, 0, rw, rh, tile, aos, sp.shade, isTorch, qSky, qBlk);
          } else if (nx > 0) {
            const px = x0 + s + 0.5, wz = z0 + i, py = j;
            pushGreedyQuad([px, py - 0.5, wz + rw - 0.5], [px, py - 0.5, wz - 0.5], [px, py + rh - 0.5, wz - 0.5], [px, py + rh - 0.5, wz + rw - 0.5], 1, 0, 0, rw, rh, tile, aos, sp.shade, isTorch, qSky, qBlk);
          } else if (nx < 0) {
            const px = x0 + s - 0.5, wz = z0 + i, py = j;
            pushGreedyQuad([px, py - 0.5, wz - 0.5], [px, py - 0.5, wz + rw - 0.5], [px, py + rh - 0.5, wz + rw - 0.5], [px, py + rh - 0.5, wz - 0.5], -1, 0, 0, rw, rh, tile, aos, sp.shade, isTorch, qSky, qBlk);
          } else if (nz > 0) {
            const wx = x0 + i, py = j, pz = z0 + s + 0.5;
            pushGreedyQuad([wx - 0.5, py - 0.5, pz], [wx + rw - 0.5, py - 0.5, pz], [wx + rw - 0.5, py + rh - 0.5, pz], [wx - 0.5, py + rh - 0.5, pz], 0, 0, 1, rw, rh, tile, aos, sp.shade, isTorch, qSky, qBlk);
          } else {
            const wx = x0 + i, py = j, pz = z0 + s - 0.5;
            pushGreedyQuad([wx + rw - 0.5, py - 0.5, pz], [wx - 0.5, py - 0.5, pz], [wx - 0.5, py + rh - 0.5, pz], [wx + rw - 0.5, py + rh - 0.5, pz], 0, 0, -1, rw, rh, tile, aos, sp.shade, isTorch, qSky, qBlk);
          }
        }
      }
    }
  }

  // Emit water, glass, and cross-quad vegetation (tall_grass, flower)
  const pushSimpleQuad = (arrs, p0, p1, p2, p3, nx, ny, nz, tile, light) => {
    const [posA, norA, uvA, colA, idxA] = arrs;
    const col = tile & 7, row = tile >> 3;
    const u0 = col * invCols + eps, u1 = (col + 1) * invCols - eps;
    const vTop = 1 - row * invRows - eps, vBot = 1 - (row + 1) * invRows + eps;
    const bv = posA.length / 3;
    const pts = [p0, p1, p2, p3];
    const uvs = [[u0, vBot], [u1, vBot], [u1, vTop], [u0, vTop]];
    for (let i = 0; i < 4; i++) {
      posA.push(pts[i][0], pts[i][1], pts[i][2]);
      norA.push(nx, ny, nz);
      uvA.push(uvs[i][0], uvs[i][1]);
      colA.push(light, light, light);
    }
    idxA.push(bv, bv + 1, bv + 2, bv, bv + 2, bv + 3);
  };

  const trArrs = [trPos, trNor, trUv, trCol, trIdx];
  const crArrs = [crPos, crNor, crUv, crCol, crIdx];

  for (let y = 0; y < MAX_Y; y++) {
    for (let lz = 0; lz < CHUNK_SIZE; lz++) {
      const wz = z0 + lz;
      for (let lx = 0; lx < CHUNK_SIZE; lx++) {
        const id = data[localIdx(lx, y, lz)];
        if (id === 0 || isOpaqueId(id)) continue;
        const wx = x0 + lx;
        const tile = ID_TO_TILES[id][0];

        const cSky = skyLight[localIdx(lx, y, lz)], cBlk = blkLight[localIdx(lx, y, lz)];
        const pushSubBox = (bx0, by0, bz0, bx1, by1, bz1, tTop, tBot, tSide, tFront, boost = 1.0) => {
          const faces = [
            { pts: [[bx0, by1, bz1], [bx1, by1, bz1], [bx1, by1, bz0], [bx0, by1, bz0]], n: [0, 1, 0], t: tTop, s: 1.0 },
            { pts: [[bx0, by0, bz0], [bx1, by0, bz0], [bx1, by0, bz1], [bx0, by0, bz1]], n: [0, -1, 0], t: tBot, s: 0.65 },
            { pts: [[bx1, by0, bz1], [bx1, by0, bz0], [bx1, by1, bz0], [bx1, by1, bz1]], n: [1, 0, 0], t: tSide, s: 0.82 },
            { pts: [[bx0, by0, bz0], [bx0, by0, bz1], [bx0, by1, bz1], [bx0, by1, bz0]], n: [-1, 0, 0], t: tSide, s: 0.82 },
            { pts: [[bx0, by0, bz1], [bx1, by0, bz1], [bx1, by1, bz1], [bx0, by1, bz1]], n: [0, 0, 1], t: tFront, s: 0.90 },
            { pts: [[bx1, by0, bz0], [bx0, by0, bz0], [bx0, by1, bz0], [bx1, by1, bz0]], n: [0, 0, -1], t: tSide, s: 0.86 },
          ];
          for (const f of faces) {
            pushGreedyQuad(f.pts[0], f.pts[1], f.pts[2], f.pts[3], f.n[0], f.n[1], f.n[2], 1, 1, f.t, [1, 1, 1, 1], f.s * boost, boost > 1.05, cSky, cBlk);
          }
        };

        if (id === TORCH_ID) {
          const onFloor = isOpaqueAt(wx, y - 1, wz);
          const wallN = !onFloor && isOpaqueAt(wx, y, wz - 1);
          const wallS = !onFloor && !wallN && isOpaqueAt(wx, y, wz + 1);
          const wallW = !onFloor && !wallN && !wallS && isOpaqueAt(wx - 1, y, wz);
          const wallE = !onFloor && !wallN && !wallS && !wallW && isOpaqueAt(wx + 1, y, wz);
          if (wallN) {
            pushSubBox(wx - 0.07, y - 0.22, wz - 0.48, wx + 0.07, y + 0.04, wz - 0.30, 9, 9, 8, 8, 1.0);
            pushSubBox(wx - 0.07, y + 0.02, wz - 0.36, wx + 0.07, y + 0.24, wz - 0.18, 9, 9, 8, 8, 1.0);
            pushSubBox(wx - 0.10, y + 0.22, wz - 0.26, wx + 0.10, y + 0.42, wz - 0.06, 19, 19, 19, 19, 1.25);
          } else if (wallS) {
            pushSubBox(wx - 0.07, y - 0.22, wz + 0.30, wx + 0.07, y + 0.04, wz + 0.48, 9, 9, 8, 8, 1.0);
            pushSubBox(wx - 0.07, y + 0.02, wz + 0.18, wx + 0.07, y + 0.24, wz + 0.36, 9, 9, 8, 8, 1.0);
            pushSubBox(wx - 0.10, y + 0.22, wz + 0.06, wx + 0.10, y + 0.42, wz + 0.26, 19, 19, 19, 19, 1.25);
          } else if (wallW) {
            pushSubBox(wx - 0.48, y - 0.22, wz - 0.07, wx - 0.30, y + 0.04, wz + 0.07, 9, 9, 8, 8, 1.0);
            pushSubBox(wx - 0.36, y + 0.02, wz - 0.07, wx - 0.18, y + 0.24, wz + 0.07, 9, 9, 8, 8, 1.0);
            pushSubBox(wx - 0.26, y + 0.22, wz - 0.10, wx - 0.06, y + 0.42, wz + 0.10, 19, 19, 19, 19, 1.25);
          } else if (wallE) {
            pushSubBox(wx + 0.30, y - 0.22, wz - 0.07, wx + 0.48, y + 0.04, wz + 0.07, 9, 9, 8, 8, 1.0);
            pushSubBox(wx + 0.18, y + 0.02, wz - 0.07, wx + 0.36, y + 0.24, wz + 0.07, 9, 9, 8, 8, 1.0);
            pushSubBox(wx + 0.06, y + 0.22, wz - 0.10, wx + 0.26, y + 0.42, wz + 0.10, 19, 19, 19, 19, 1.25);
          } else {
            pushSubBox(wx - 0.08, y - 0.5, wz - 0.08, wx + 0.08, y + 0.14, wz + 0.08, 9, 9, 8, 8, 1.0);
            pushSubBox(wx - 0.11, y + 0.14, wz - 0.11, wx + 0.11, y + 0.34, wz + 0.11, 19, 19, 19, 19, 1.25);
          }
        } else if (id === BED_ID || id === BED_HEAD_ID) {
          const isHead = id === BED_HEAD_ID;
          const partnerId = isHead ? BED_ID : BED_HEAD_ID;
          let hx = 0, hz = 0, paired = false;
          if (sampleId(wx + 1, y, wz) === partnerId) { hx = isHead ? -1 : 1; paired = true; }
          else if (sampleId(wx - 1, y, wz) === partnerId) { hx = isHead ? 1 : -1; paired = true; }
          else if (sampleId(wx, y, wz + 1) === partnerId) { hz = isHead ? -1 : 1; paired = true; }
          else if (sampleId(wx, y, wz - 1) === partnerId) { hz = isHead ? 1 : -1; paired = true; }

          if (!paired) {
            // Legacy 1-block bed fallback (upgraded with 4 legs + headboard + pillow)
            for (const lx0 of [-0.46, 0.32]) {
              for (const lz0 of [-0.46, 0.32]) {
                pushSubBox(wx + lx0, y - 0.5, wz + lz0, wx + lx0 + 0.14, y - 0.28, wz + lz0 + 0.14, 8, 8, 8, 8, 0.92);
              }
            }
            pushSubBox(wx - 0.46, y - 0.28, wz - 0.46, wx + 0.46, y - 0.14, wz + 0.46, 14, 14, 14, 14, 0.96);
            pushSubBox(wx - 0.46, y - 0.14, wz - 0.46, wx + 0.46, y + 0.30, wz - 0.36, 8, 8, 8, 8, 0.95);
            pushSubBox(wx - 0.45, y - 0.14, wz - 0.36, wx + 0.45, y + 0.08, wz + 0.45, 24, 25, 25, 25, 1.0);
            pushSubBox(wx - 0.36, y + 0.08, wz - 0.34, wx + 0.36, y + 0.20, wz - 0.06, 16, 16, 16, 16, 1.0);
          } else {
            // True 2-block bed oriented along (hx, hz) from foot -> head
            const fx0 = hx === 1 ? (isHead ? -0.50 : -0.46) : (hx === -1 ? (isHead ? -0.46 : -0.50) : -0.46);
            const fx1 = hx === 1 ? (isHead ? 0.46 : 0.50) : (hx === -1 ? (isHead ? 0.50 : 0.46) : 0.46);
            const fz0 = hz === 1 ? (isHead ? -0.50 : -0.46) : (hz === -1 ? (isHead ? -0.46 : -0.50) : -0.46);
            const fz1 = hz === 1 ? (isHead ? 0.46 : 0.50) : (hz === -1 ? (isHead ? 0.50 : 0.46) : 0.46);

            // Wooden bed frame
            pushSubBox(wx + fx0, y - 0.28, wz + fz0, wx + fx1, y - 0.14, wz + fz1, 14, 14, 14, 14, 0.96);

            if (!isHead) {
              // Foot end: 2 sturdy corner legs + low footboard + plush red quilt
              if (hx === 1) {
                pushSubBox(wx - 0.46, y - 0.5, wz - 0.46, wx - 0.32, y - 0.28, wz - 0.32, 8, 8, 8, 8, 0.92);
                pushSubBox(wx - 0.46, y - 0.5, wz + 0.32, wx - 0.32, y - 0.28, wz + 0.46, 8, 8, 8, 8, 0.92);
                pushSubBox(wx - 0.46, y - 0.14, wz - 0.46, wx - 0.36, y + 0.14, wz + 0.46, 8, 8, 8, 8, 0.95);
                pushSubBox(wx - 0.36, y - 0.14, wz - 0.45, wx + 0.50, y + 0.08, wz + 0.45, 24, 25, 25, 25, 1.0);
              } else if (hx === -1) {
                pushSubBox(wx + 0.32, y - 0.5, wz - 0.46, wx + 0.46, y - 0.28, wz - 0.32, 8, 8, 8, 8, 0.92);
                pushSubBox(wx + 0.32, y - 0.5, wz + 0.32, wx + 0.46, y - 0.28, wz + 0.46, 8, 8, 8, 8, 0.92);
                pushSubBox(wx + 0.36, y - 0.14, wz - 0.46, wx + 0.46, y + 0.14, wz + 0.46, 8, 8, 8, 8, 0.95);
                pushSubBox(wx - 0.50, y - 0.14, wz - 0.45, wx + 0.36, y + 0.08, wz + 0.45, 24, 25, 25, 25, 1.0);
              } else if (hz === 1) {
                pushSubBox(wx - 0.46, y - 0.5, wz - 0.46, wx - 0.32, y - 0.28, wz - 0.32, 8, 8, 8, 8, 0.92);
                pushSubBox(wx + 0.32, y - 0.5, wz - 0.46, wx + 0.46, y - 0.28, wz - 0.32, 8, 8, 8, 8, 0.92);
                pushSubBox(wx - 0.46, y - 0.14, wz - 0.46, wx + 0.46, y + 0.14, wz - 0.36, 8, 8, 8, 8, 0.95);
                pushSubBox(wx - 0.45, y - 0.14, wz - 0.36, wx + 0.45, y + 0.08, wz + 0.50, 24, 25, 25, 25, 1.0);
              } else {
                pushSubBox(wx - 0.46, y - 0.5, wz + 0.32, wx - 0.32, y - 0.28, wz + 0.46, 8, 8, 8, 8, 0.92);
                pushSubBox(wx + 0.32, y - 0.5, wz + 0.32, wx + 0.46, y - 0.28, wz + 0.46, 8, 8, 8, 8, 0.92);
                pushSubBox(wx - 0.46, y - 0.14, wz + 0.36, wx + 0.46, y + 0.14, wz + 0.46, 8, 8, 8, 8, 0.95);
                pushSubBox(wx - 0.45, y - 0.14, wz - 0.50, wx + 0.45, y + 0.08, wz + 0.36, 24, 25, 25, 25, 1.0);
              }
            } else {
              // Head end: 2 sturdy legs + tall oak headboard + folded white sheet + plump 3D pillow
              if (hx === 1) {
                pushSubBox(wx + 0.32, y - 0.5, wz - 0.46, wx + 0.46, y - 0.28, wz - 0.32, 8, 8, 8, 8, 0.92);
                pushSubBox(wx + 0.32, y - 0.5, wz + 0.32, wx + 0.46, y - 0.28, wz + 0.46, 8, 8, 8, 8, 0.92);
                pushSubBox(wx + 0.36, y - 0.14, wz - 0.46, wx + 0.46, y + 0.36, wz + 0.46, 8, 8, 8, 8, 0.95);
                pushSubBox(wx - 0.50, y - 0.14, wz - 0.45, wx - 0.08, y + 0.08, wz + 0.45, 24, 25, 25, 25, 1.0);
                pushSubBox(wx - 0.08, y - 0.14, wz - 0.45, wx + 0.36, y + 0.08, wz + 0.45, 16, 16, 16, 16, 0.98);
                pushSubBox(wx + 0.02, y + 0.08, wz - 0.36, wx + 0.34, y + 0.21, wz + 0.36, 16, 16, 16, 16, 1.0);
              } else if (hx === -1) {
                pushSubBox(wx - 0.46, y - 0.5, wz - 0.46, wx - 0.32, y - 0.28, wz - 0.32, 8, 8, 8, 8, 0.92);
                pushSubBox(wx - 0.46, y - 0.5, wz + 0.32, wx - 0.32, y - 0.28, wz + 0.46, 8, 8, 8, 8, 0.92);
                pushSubBox(wx - 0.46, y - 0.14, wz - 0.46, wx - 0.36, y + 0.36, wz + 0.46, 8, 8, 8, 8, 0.95);
                pushSubBox(wx + 0.08, y - 0.14, wz - 0.45, wx + 0.50, y + 0.08, wz + 0.45, 24, 25, 25, 25, 1.0);
                pushSubBox(wx - 0.36, y - 0.14, wz - 0.45, wx + 0.08, y + 0.08, wz + 0.45, 16, 16, 16, 16, 0.98);
                pushSubBox(wx - 0.34, y + 0.08, wz - 0.36, wx - 0.02, y + 0.21, wz + 0.36, 16, 16, 16, 16, 1.0);
              } else if (hz === 1) {
                pushSubBox(wx - 0.46, y - 0.5, wz + 0.32, wx - 0.32, y - 0.28, wz + 0.46, 8, 8, 8, 8, 0.92);
                pushSubBox(wx + 0.32, y - 0.5, wz + 0.32, wx + 0.46, y - 0.28, wz + 0.46, 8, 8, 8, 8, 0.92);
                pushSubBox(wx - 0.46, y - 0.14, wz + 0.36, wx + 0.46, y + 0.36, wz + 0.46, 8, 8, 8, 8, 0.95);
                pushSubBox(wx - 0.45, y - 0.14, wz - 0.50, wx + 0.45, y + 0.08, wz - 0.08, 24, 25, 25, 25, 1.0);
                pushSubBox(wx - 0.45, y - 0.14, wz - 0.08, wx + 0.45, y + 0.08, wz + 0.36, 16, 16, 16, 16, 0.98);
                pushSubBox(wx - 0.36, y + 0.08, wz + 0.02, wx + 0.36, y + 0.21, wz + 0.34, 16, 16, 16, 16, 1.0);
              } else {
                pushSubBox(wx - 0.46, y - 0.5, wz - 0.46, wx - 0.32, y - 0.28, wz - 0.32, 8, 8, 8, 8, 0.92);
                pushSubBox(wx + 0.32, y - 0.5, wz - 0.46, wx + 0.46, y - 0.28, wz - 0.32, 8, 8, 8, 8, 0.92);
                pushSubBox(wx - 0.46, y - 0.14, wz - 0.46, wx + 0.46, y + 0.36, wz - 0.36, 8, 8, 8, 8, 0.95);
                pushSubBox(wx - 0.45, y - 0.14, wz + 0.08, wx + 0.45, y + 0.08, wz + 0.50, 24, 25, 25, 25, 1.0);
                pushSubBox(wx - 0.45, y - 0.14, wz - 0.36, wx + 0.45, y + 0.08, wz + 0.08, 16, 16, 16, 16, 0.98);
                pushSubBox(wx - 0.36, y + 0.08, wz - 0.34, wx + 0.36, y + 0.21, wz - 0.02, 16, 16, 16, 16, 1.0);
              }
            }
          }
        } else if (id === CHEST_ID) {
          pushSubBox(wx - 0.44, y - 0.5, wz - 0.44, wx + 0.44, y + 0.38, wz + 0.44, 23, 23, 23, 22, 1.0);
          pushSubBox(wx - 0.08, y - 0.02, wz + 0.44, wx + 0.08, y + 0.14, wz + 0.50, 19, 19, 19, 19, 0.95);
        } else if (id === LADDER_ID) {
          // Auto-orient flush against adjacent solid wall (-Z, +Z, -X, +X)
          const wallN = isOpaqueAt(wx, y, wz - 1);
          const wallS = isOpaqueAt(wx, y, wz + 1);
          const wallW = isOpaqueAt(wx - 1, y, wz);
          const wallE = isOpaqueAt(wx + 1, y, wz);
          if (wallN || wallS) {
            const z0l = wallN ? wz - 0.49 : wz + 0.35;
            const z1l = wallN ? wz - 0.35 : wz + 0.49;
            pushSubBox(wx - 0.42, y - 0.5, z0l, wx - 0.30, y + 0.5, z1l, 14, 14, 14, 14, 0.95);
            pushSubBox(wx + 0.30, y - 0.5, z0l, wx + 0.42, y + 0.5, z1l, 14, 14, 14, 14, 0.95);
            for (const ry of [-0.34, -0.06, 0.22, 0.40]) {
              pushSubBox(wx - 0.30, y + ry, z0l + 0.02, wx + 0.30, y + ry + 0.08, z1l - 0.02, 14, 14, 14, 14, 1.0);
            }
          } else if (wallW || wallE) {
            const x0l = wallW ? wx - 0.49 : wx + 0.35;
            const x1l = wallW ? wx - 0.35 : wx + 0.49;
            pushSubBox(x0l, y - 0.5, wz - 0.42, x1l, y + 0.5, wz - 0.30, 14, 14, 14, 14, 0.95);
            pushSubBox(x0l, y - 0.5, wz + 0.30, x1l, y + 0.5, wz + 0.42, 14, 14, 14, 14, 0.95);
            for (const ry of [-0.34, -0.06, 0.22, 0.40]) {
              pushSubBox(x0l + 0.02, y + ry, wz - 0.30, x1l - 0.02, y + ry + 0.08, wz + 0.30, 14, 14, 14, 14, 1.0);
            }
          } else {
            pushSubBox(wx - 0.42, y - 0.5, wz - 0.08, wx - 0.30, y + 0.5, wz + 0.08, 14, 14, 14, 14, 0.95);
            pushSubBox(wx + 0.30, y - 0.5, wz - 0.08, wx + 0.42, y + 0.5, wz + 0.08, 14, 14, 14, 14, 0.95);
            for (const ry of [-0.34, -0.06, 0.22, 0.40]) {
              pushSubBox(wx - 0.30, y + ry, wz - 0.05, wx + 0.30, y + ry + 0.08, wz + 0.05, 14, 14, 14, 14, 1.0);
            }
          }
        } else if (id === FENCE_ID) {
          pushSubBox(wx - 0.14, y - 0.5, wz - 0.14, wx + 0.14, y + 0.5, wz + 0.14, 14, 14, 14, 14, 1.0);
          const conn = (dx, dz) => {
            const n = sampleId(wx + dx, y, wz + dz);
            return n === FENCE_ID || isOpaqueId(n);
          };
          if (conn(1, 0)) {
            pushSubBox(wx + 0.14, y - 0.18, wz - 0.06, wx + 0.5, y - 0.04, wz + 0.06, 14, 14, 14, 14, 0.95);
            pushSubBox(wx + 0.14, y + 0.16, wz - 0.06, wx + 0.5, y + 0.30, wz + 0.06, 14, 14, 14, 14, 0.95);
          }
          if (conn(-1, 0)) {
            pushSubBox(wx - 0.5, y - 0.18, wz - 0.06, wx - 0.14, y - 0.04, wz + 0.06, 14, 14, 14, 14, 0.95);
            pushSubBox(wx - 0.5, y + 0.16, wz - 0.06, wx - 0.14, y + 0.30, wz + 0.06, 14, 14, 14, 14, 0.95);
          }
          if (conn(0, 1)) {
            pushSubBox(wx - 0.06, y - 0.18, wz + 0.14, wx + 0.06, y - 0.04, wz + 0.5, 14, 14, 14, 14, 0.95);
            pushSubBox(wx - 0.06, y + 0.16, wz + 0.14, wx + 0.06, y + 0.30, wz + 0.5, 14, 14, 14, 14, 0.95);
          }
          if (conn(0, -1)) {
            pushSubBox(wx - 0.06, y - 0.18, wz - 0.5, wx + 0.06, y - 0.04, wz - 0.14, 14, 14, 14, 14, 0.95);
            pushSubBox(wx - 0.06, y + 0.16, wz - 0.5, wx + 0.06, y + 0.30, wz - 0.14, 14, 14, 14, 14, 0.95);
          }
        } else if (id === DOOR_CLOSED_ID || id === DOOR_OPEN_ID || id === DOOR_TOP_CLOSED_ID || id === DOOR_TOP_OPEN_ID) {
          const isTop = id === DOOR_TOP_CLOSED_ID || id === DOOR_TOP_OPEN_ID;
          const isClosed = id === DOOR_CLOSED_ID || id === DOOR_TOP_CLOSED_ID;
          const pairY = isTop ? y - 1 : y + 1;
          const hasZWall = isOpaqueAt(wx, y, wz - 1) || isOpaqueAt(wx, y, wz + 1) || isOpaqueAt(wx, pairY, wz - 1) || isOpaqueAt(wx, pairY, wz + 1);
          const hasBothXWall = (isOpaqueAt(wx - 1, y, wz) || isOpaqueAt(wx - 1, pairY, wz)) && (isOpaqueAt(wx + 1, y, wz) || isOpaqueAt(wx + 1, pairY, wz));
          const zJambs = hasZWall && !hasBothXWall;
          // Oriented along Z if (closed && zJambs) or (!closed && !zJambs)
          const alongZ = isClosed ? zJambs : !zJambs;
          if (alongZ) {
            const cx0 = isClosed ? wx - 0.09 : wx - 0.49;
            const cx1 = isClosed ? wx + 0.09 : wx - 0.31;
            if (!isTop) {
              pushSubBox(cx0, y - 0.5, wz - 0.49, cx1, y + 0.5, wz + 0.49, 14, 14, 53, 53, 1.0);
              // 3D brass doorknob on both faces
              pushSubBox(cx0 - 0.04, y + 0.28, wz + 0.24, cx1 + 0.04, y + 0.42, wz + 0.38, 19, 19, 19, 19, 1.05);
            } else {
              // Top half: oak door frame + window mullions + recessed glass pane
              pushSubBox(cx0, y - 0.5, wz - 0.49, cx1, y - 0.34, wz + 0.49, 14, 14, 14, 14, 0.98);
              pushSubBox(cx0, y + 0.34, wz - 0.49, cx1, y + 0.5, wz + 0.49, 14, 14, 14, 14, 0.98);
              pushSubBox(cx0, y - 0.34, wz - 0.49, cx1, y + 0.34, wz - 0.33, 14, 14, 14, 14, 0.96);
              pushSubBox(cx0, y - 0.34, wz + 0.33, cx1, y + 0.34, wz + 0.49, 14, 14, 14, 14, 0.96);
              pushSubBox(cx0 + 0.02, y - 0.04, wz - 0.33, cx1 - 0.02, y + 0.04, wz + 0.33, 8, 8, 8, 8, 0.94);
              pushSubBox(cx0 + 0.02, y - 0.34, wz - 0.04, cx1 - 0.02, y + 0.34, wz + 0.04, 8, 8, 8, 8, 0.94);
              pushSubBox(cx0 + 0.05, y - 0.33, wz - 0.33, cx1 - 0.05, y + 0.33, wz + 0.33, 26, 26, 26, 26, 0.92);
            }
          } else {
            const cz0 = isClosed ? wz - 0.09 : wz - 0.49;
            const cz1 = isClosed ? wz + 0.09 : wz - 0.31;
            if (!isTop) {
              pushSubBox(wx - 0.49, y - 0.5, cz0, wx + 0.49, y + 0.5, cz1, 14, 14, 53, 53, 1.0);
              pushSubBox(wx + 0.24, y + 0.28, cz0 - 0.04, wx + 0.38, y + 0.42, cz1 + 0.04, 19, 19, 19, 19, 1.05);
            } else {
              pushSubBox(wx - 0.49, y - 0.5, cz0, wx + 0.49, y - 0.34, cz1, 14, 14, 14, 14, 0.98);
              pushSubBox(wx - 0.49, y + 0.34, cz0, wx + 0.49, y + 0.5, cz1, 14, 14, 14, 14, 0.98);
              pushSubBox(wx - 0.49, y - 0.34, cz0, wx - 0.33, y + 0.34, cz1, 14, 14, 14, 14, 0.96);
              pushSubBox(wx + 0.33, y - 0.34, cz0, wx + 0.49, y + 0.34, cz1, 14, 14, 14, 14, 0.96);
              pushSubBox(wx - 0.33, y - 0.04, cz0 + 0.02, wx + 0.33, y + 0.04, cz1 - 0.02, 8, 8, 8, 8, 0.94);
              pushSubBox(wx - 0.04, y - 0.34, cz0 + 0.02, wx + 0.04, y + 0.34, cz1 - 0.02, 8, 8, 8, 8, 0.94);
              pushSubBox(wx - 0.33, y - 0.33, cz0 + 0.05, wx + 0.33, y + 0.33, cz1 - 0.05, 26, 26, 26, 26, 0.92);
            }
          }
        } else if (id === WOOD_SLAB_ID || id === STONE_SLAB_ID) {
          const st = id === WOOD_SLAB_ID ? 14 : 44;
          pushSubBox(wx - 0.5, y - 0.5, wz - 0.5, wx + 0.5, y, wz + 0.5, st, st, st, st, 1.0);
        } else if (id === WOOD_STAIRS_ID || id === STONE_STAIRS_ID) {
          const st = id === WOOD_STAIRS_ID ? 14 : 44;
          pushSubBox(wx - 0.5, y - 0.5, wz - 0.5, wx + 0.5, y, wz + 0.5, st, st, st, st, 1.0);
          const backN = isOpaqueAt(wx, y, wz - 1) || isOpaqueAt(wx, y + 1, wz - 1);
          const backS = isOpaqueAt(wx, y, wz + 1) || isOpaqueAt(wx, y + 1, wz + 1);
          const backW = isOpaqueAt(wx - 1, y, wz) || isOpaqueAt(wx - 1, y + 1, wz);
          const backE = isOpaqueAt(wx + 1, y, wz) || isOpaqueAt(wx + 1, y + 1, wz);
          if (backS && !backN) pushSubBox(wx - 0.5, y, wz, wx + 0.5, y + 0.5, wz + 0.5, st, st, st, st, 1.0);
          else if (backW && !backE) pushSubBox(wx - 0.5, y, wz - 0.5, wx, y + 0.5, wz + 0.5, st, st, st, st, 1.0);
          else if (backE && !backW) pushSubBox(wx, y, wz - 0.5, wx + 0.5, y + 0.5, wz + 0.5, st, st, st, st, 1.0);
          else pushSubBox(wx - 0.5, y, wz - 0.5, wx + 0.5, y + 0.5, wz, st, st, st, st, 1.0);
        } else if (id === LAVA_ID) {
          const ly = sampleId(wx, y + 1, wz) === LAVA_ID ? y + 0.5 : y + 0.38;
          if (sampleId(wx, y + 1, wz) !== LAVA_ID && !isOpaqueAt(wx, y + 1, wz)) {
            pushGreedyQuad([wx - 0.5, ly, wz + 0.5], [wx + 0.5, ly, wz + 0.5], [wx + 0.5, ly, wz - 0.5], [wx - 0.5, ly, wz - 0.5], 0, 1, 0, 1, 1, 66, [1, 1, 1, 1], 1.0, true, 15, 15);
          }
          const lOpen = (dx, dz) => { const n = sampleId(wx + dx, y, wz + dz); return n !== LAVA_ID && !isOpaqueId(n); };
          if (lOpen(1, 0)) pushGreedyQuad([wx + 0.5, y - 0.5, wz + 0.5], [wx + 0.5, y - 0.5, wz - 0.5], [wx + 0.5, ly, wz - 0.5], [wx + 0.5, ly, wz + 0.5], 1, 0, 0, 1, 1, 66, [1, 1, 1, 1], 0.92, true, 15, 15);
          if (lOpen(-1, 0)) pushGreedyQuad([wx - 0.5, y - 0.5, wz - 0.5], [wx - 0.5, y - 0.5, wz + 0.5], [wx - 0.5, ly, wz + 0.5], [wx - 0.5, ly, wz - 0.5], -1, 0, 0, 1, 1, 66, [1, 1, 1, 1], 0.92, true, 15, 15);
          if (lOpen(0, 1)) pushGreedyQuad([wx - 0.5, y - 0.5, wz + 0.5], [wx + 0.5, y - 0.5, wz + 0.5], [wx + 0.5, ly, wz + 0.5], [wx - 0.5, ly, wz + 0.5], 0, 0, 1, 1, 1, 66, [1, 1, 1, 1], 0.95, true, 15, 15);
          if (lOpen(0, -1)) pushGreedyQuad([wx + 0.5, y - 0.5, wz - 0.5], [wx - 0.5, y - 0.5, wz - 0.5], [wx - 0.5, ly, wz - 0.5], [wx + 0.5, ly, wz - 0.5], 0, 0, -1, 1, 1, 66, [1, 1, 1, 1], 0.95, true, 15, 15);
        } else if (id === WATER_ID) {
          const wy = sampleId(wx, y + 1, wz) === WATER_ID ? y + 0.5 : y + 0.38;
          if (sampleId(wx, y + 1, wz) === 0 || isCrossId(sampleId(wx, y + 1, wz))) {
            pushSimpleQuad(trArrs, [wx - 0.5, wy, wz + 0.5], [wx + 0.5, wy, wz + 0.5], [wx + 0.5, wy, wz - 0.5], [wx - 0.5, wy, wz - 0.5], 0, 1, 0, tile, 0.98);
          }
          const wOpen = (dx, dz) => { const n = sampleId(wx + dx, y, wz + dz); return n === 0 || n === GLASS_ID || isCrossId(n) || isSpecialId(n); };
          if (wOpen(1, 0)) pushSimpleQuad(trArrs, [wx + 0.5, y - 0.5, wz + 0.5], [wx + 0.5, y - 0.5, wz - 0.5], [wx + 0.5, wy, wz - 0.5], [wx + 0.5, wy, wz + 0.5], 1, 0, 0, tile, 0.85);
          if (wOpen(-1, 0)) pushSimpleQuad(trArrs, [wx - 0.5, y - 0.5, wz - 0.5], [wx - 0.5, y - 0.5, wz + 0.5], [wx - 0.5, wy, wz + 0.5], [wx - 0.5, wy, wz - 0.5], -1, 0, 0, tile, 0.85);
          if (wOpen(0, 1)) pushSimpleQuad(trArrs, [wx - 0.5, y - 0.5, wz + 0.5], [wx + 0.5, y - 0.5, wz + 0.5], [wx + 0.5, wy, wz + 0.5], [wx - 0.5, wy, wz + 0.5], 0, 0, 1, tile, 0.90);
          if (wOpen(0, -1)) pushSimpleQuad(trArrs, [wx + 0.5, y - 0.5, wz - 0.5], [wx - 0.5, y - 0.5, wz - 0.5], [wx - 0.5, wy, wz - 0.5], [wx + 0.5, wy, wz - 0.5], 0, 0, -1, tile, 0.90);
        } else if (id === GLASS_ID) {
          const check = (dx, dy, dz) => { const n = sampleId(wx + dx, y + dy, wz + dz); return n === 0 || n === WATER_ID || isCrossId(n); };
          if (check(0, 1, 0)) pushSimpleQuad(trArrs, [wx - 0.5, y + 0.5, wz + 0.5], [wx + 0.5, y + 0.5, wz + 0.5], [wx + 0.5, y + 0.5, wz - 0.5], [wx - 0.5, y + 0.5, wz - 0.5], 0, 1, 0, tile, 1.0);
          if (check(0, -1, 0)) pushSimpleQuad(trArrs, [wx - 0.5, y - 0.5, wz - 0.5], [wx + 0.5, y - 0.5, wz - 0.5], [wx + 0.5, y - 0.5, wz + 0.5], [wx - 0.5, y - 0.5, wz + 0.5], 0, -1, 0, tile, 0.7);
          if (check(1, 0, 0)) pushSimpleQuad(trArrs, [wx + 0.5, y - 0.5, wz + 0.5], [wx + 0.5, y - 0.5, wz - 0.5], [wx + 0.5, y + 0.5, wz - 0.5], [wx + 0.5, y + 0.5, wz + 0.5], 1, 0, 0, tile, 0.85);
          if (check(-1, 0, 0)) pushSimpleQuad(trArrs, [wx - 0.5, y - 0.5, wz - 0.5], [wx - 0.5, y - 0.5, wz + 0.5], [wx - 0.5, y + 0.5, wz + 0.5], [wx - 0.5, y + 0.5, wz - 0.5], -1, 0, 0, tile, 0.85);
          if (check(0, 0, 1)) pushSimpleQuad(trArrs, [wx - 0.5, y - 0.5, wz + 0.5], [wx + 0.5, y - 0.5, wz + 0.5], [wx + 0.5, y + 0.5, wz + 0.5], [wx - 0.5, y + 0.5, wz + 0.5], 0, 0, 1, tile, 0.9);
          if (check(0, 0, -1)) pushSimpleQuad(trArrs, [wx + 0.5, y - 0.5, wz - 0.5], [wx - 0.5, y - 0.5, wz - 0.5], [wx - 0.5, y + 0.5, wz - 0.5], [wx + 0.5, y + 0.5, wz - 0.5], 0, 0, -1, tile, 0.9);
        } else if (isCrossId(id)) {
          const d = 0.36;
          pushSimpleQuad(crArrs, [wx - d, y - 0.5, wz - d], [wx + d, y - 0.5, wz + d], [wx + d, y + 0.45, wz + d], [wx - d, y + 0.45, wz - d], 0, 1, 0, tile, 0.96);
          pushSimpleQuad(crArrs, [wx + d, y - 0.5, wz + d], [wx - d, y - 0.5, wz - d], [wx - d, y + 0.45, wz - d], [wx + d, y + 0.45, wz + d], 0, 1, 0, tile, 0.96);
          pushSimpleQuad(crArrs, [wx - d, y - 0.5, wz + d], [wx + d, y - 0.5, wz - d], [wx + d, y + 0.45, wz - d], [wx - d, y + 0.45, wz + d], 0, 1, 0, tile, 0.96);
          pushSimpleQuad(crArrs, [wx + d, y - 0.5, wz - d], [wx - d, y - 0.5, wz + d], [wx - d, y + 0.45, wz + d], [wx + d, y + 0.45, wz - d], 0, 1, 0, tile, 0.96);
        }
      }
    }
  }

  return {
    opaque: {
      pos: new Float32Array(opPos), nor: new Float32Array(opNor), uv: new Float32Array(opUv),
      tile: new Float32Array(opTile), col: new Float32Array(opCol), idx: new Uint32Array(opIdx),
    },
    trans: {
      pos: new Float32Array(trPos), nor: new Float32Array(trNor), uv: new Float32Array(trUv),
      col: new Float32Array(trCol), idx: new Uint32Array(trIdx),
    },
    cross: {
      pos: new Float32Array(crPos), nor: new Float32Array(crNor), uv: new Float32Array(crUv),
      col: new Float32Array(crCol), idx: new Uint32Array(crIdx),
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
  } else if (kind === 'pickup') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(580 * jitter, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.07);
    gain.gain.setValueAtTime(0.065, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.start(now); osc.stop(now + 0.08);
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
  } else if (kind === 'fuse') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(680, now);
    osc.frequency.exponentialRampToValueAtTime(1150, now + 0.35);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.start(now); osc.stop(now + 0.38);
  } else if (kind === 'explode') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(26, now + 0.42);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    osc.start(now); osc.stop(now + 0.45);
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
  } else if (kind === 'levelup') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(523, now);
    osc.frequency.setValueAtTime(659, now + 0.08);
    osc.frequency.setValueAtTime(784, now + 0.16);
    osc.frequency.setValueAtTime(1046, now + 0.24);
    gain.gain.setValueAtTime(0.10, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.40);
    osc.start(now); osc.stop(now + 0.40);
  } else if (kind === 'shield') {
    osc.type = 'square';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.09);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.10);
    osc.start(now); osc.stop(now + 0.10);
  } else if (kind === 'fizz') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(980, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.22);
    gain.gain.setValueAtTime(0.075, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.start(now); osc.stop(now + 0.24);
  }
}

export function getSoundEnabled() { return soundEnabled; }
export function toggleSoundEnabled() { soundEnabled = !soundEnabled; return soundEnabled; }
