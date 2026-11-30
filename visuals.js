// --- Procedural 16x16 Pixel Art Texture Atlas (v13: Multi-face + Vegetation + Creeper) ---
export const ATLAS_COLS = 8;
export const ATLAS_ROWS = 16;

// 32 tiles (128x64 power-of-two atlas)
export const TILE_NAMES = [
  'grass_top', 'grass_side', 'dirt', 'stone', 'deepslate', 'coal', 'iron', 'diamond',
  'log_side', 'log_top', 'birch_side', 'birch_top', 'leaves', 'snow_leaves', 'plank', 'sand',
  'snow', 'cactus_side', 'cactus_top', 'torch', 'furnace_front', 'furnace_side', 'chest_front', 'chest_side',
  'bed_top', 'bed_side', 'glass', 'water', 'bedrock', 'snow_side', 'tall_grass', 'flower',
  'tnt_side', 'tnt_top',
  'savanna_grass_top', 'savanna_grass_side', 'jungle_grass_top', 'jungle_grass_side',
  'acacia_log_side', 'acacia_log_top', 'acacia_leaves', 'jungle_log_side', 'jungle_leaves', 'sandstone',
  'stone_bricks', 'clay', 'bricks', 'bookshelf', 'glowstone',
  'pumpkin_side', 'pumpkin_top', 'jack_front', 'ladder', 'door',
  'farmland_top', 'farmland_side', 'wheat_0', 'wheat_1', 'wheat_2', 'gravel',
  'wood_slab_icon', 'stone_slab_icon', 'wood_stairs_icon', 'stone_stairs_icon',
  'wool', 'obsidian', 'lava',
];

function drawTile16(ctx, ox, oy, tileName) {
  const px = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(ox + x, oy + y, w, h);
  };
  const noiseDots = (base, dark, light, mod = 7) => {
    px(0, 0, 16, 16, base);
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const n = ((x * 37 + y * 17) ^ (x * 13 + y * 7)) % mod;
        if (n === 0 || n === 3) px(x, y, 1, 1, dark);
        else if (n === 5) px(x, y, 1, 1, light);
      }
    }
  };

  switch (tileName) {
    case 'grass_top':
      noiseDots('#54b236', '#3d8e25', '#6bc949', 7);
      break;
    case 'grass_side':
      noiseDots('#8b5a2b', '#6e4520', '#9e6b3b', 7);
      px(0, 0, 16, 3, '#4ea832');
      for (let x = 0; x < 16; x++) {
        const drop = ((x * 13 + 5) % 4 === 0) ? 2 : ((x * 7) % 3 === 0 ? 1 : 0);
        if (drop > 0) px(x, 3, 1, drop, '#3c8924');
        if (x % 3 === 0) px(x, 1, 1, 1, '#65c445');
      }
      break;
    case 'snow_side':
      noiseDots('#8b5a2b', '#6e4520', '#9e6b3b', 7);
      px(0, 0, 16, 4, '#f1f5f9');
      for (let x = 0; x < 16; x++) {
        if (x % 3 === 0) px(x, 4, 1, 2, '#e2e8f0');
      }
      break;
    case 'dirt':
      noiseDots('#8b5a2b', '#6e4520', '#9f6d3d', 7);
      break;
    case 'stone':
      noiseDots('#7c8594', '#636c7a', '#929ba8', 8);
      for (let y = 3; y < 16; y += 5) px((y * 3) % 10, y, 5, 1, '#5d6673');
      break;
    case 'deepslate':
      noiseDots('#475569', '#334155', '#58677c', 7);
      for (let y = 2; y < 16; y += 4) px(0, y, 16, 1, '#334155');
      break;
    case 'coal':
    case 'iron':
    case 'diamond': {
      const isDeep = tileName === 'diamond';
      noiseDots(isDeep ? '#475569' : '#7c8594', isDeep ? '#334155' : '#636c7a', isDeep ? '#58677c' : '#929ba8', 8);
      const oreCol = tileName === 'coal' ? '#1e293b' : tileName === 'iron' ? '#e2a378' : '#38bdf8';
      const oreHi = tileName === 'coal' ? '#334155' : tileName === 'iron' ? '#f5cba7' : '#bae6fd';
      for (const [cx, cy] of [[3, 3], [10, 4], [6, 9], [11, 11], [2, 11]]) {
        px(cx, cy, 2, 2, oreCol);
        px(cx, cy, 1, 1, oreHi);
      }
      break;
    }
    case 'log_side':
      px(0, 0, 16, 16, '#6b4423');
      for (let x = 0; x < 16; x++) {
        if (x % 3 === 0) px(x, 0, 1, 16, '#4a2e16');
        else if (x % 5 === 1) px(x, 2, 1, 12, '#7d522d');
      }
      break;
    case 'log_top':
      px(0, 0, 16, 16, '#4a2e16');
      px(2, 2, 12, 12, '#c4935a');
      px(4, 4, 8, 8, '#a67642');
      px(6, 6, 4, 4, '#c4935a');
      px(7, 7, 2, 2, '#784c24');
      break;
    case 'birch_side':
      px(0, 0, 16, 16, '#e8edf2');
      for (const [bx, by, bw] of [[2, 2, 4], [9, 4, 5], [1, 8, 3], [7, 10, 6], [3, 13, 4]]) {
        px(bx, by, bw, 1, '#334155');
        px(bx + 1, by + 1, Math.max(1, bw - 2), 1, '#64748b');
      }
      break;
    case 'birch_top':
      px(0, 0, 16, 16, '#cbd5e1');
      px(2, 2, 12, 12, '#e2c799');
      px(4, 4, 8, 8, '#cbb082');
      px(6, 6, 4, 4, '#e2c799');
      break;
    case 'leaves':
      noiseDots('#2e7d32', '#1b5e20', '#43a047', 6);
      break;
    case 'snow_leaves':
      noiseDots('#94c5b8', '#6da89a', '#f1f5f9', 5);
      px(0, 0, 16, 3, '#f1f5f9');
      break;
    case 'plank':
      noiseDots('#c4935a', '#b38047', '#d1a36b', 9);
      for (let y = 0; y < 16; y += 4) px(0, y, 16, 1, '#8c5f30');
      px(8, 0, 1, 4, '#8c5f30'); px(3, 4, 1, 4, '#8c5f30');
      px(11, 8, 1, 4, '#8c5f30'); px(6, 12, 1, 4, '#8c5f30');
      break;
    case 'sand':
      noiseDots('#d8bc70', '#c0a256', '#e6cd86', 7);
      break;
    case 'snow':
      noiseDots('#f1f5f9', '#dbe4ee', '#ffffff', 7);
      break;
    case 'cactus_side':
      px(0, 0, 16, 16, '#2f855a');
      for (let x = 0; x < 16; x += 4) px(x, 0, 1, 16, '#1c4532');
      for (let y = 2; y < 15; y += 4) {
        px(2, y, 1, 1, '#0f291e');
        px(10, y + 1, 1, 1, '#0f291e');
      }
      break;
    case 'cactus_top':
      px(0, 0, 16, 16, '#2f855a');
      px(2, 2, 12, 12, '#38a169');
      px(5, 5, 6, 6, '#276749');
      break;
    case 'torch':
      px(0, 0, 16, 16, '#78350f');
      px(2, 2, 12, 12, '#f59e0b');
      px(4, 4, 8, 8, '#fef08a');
      px(6, 6, 4, 4, '#ffffff');
      break;
    case 'furnace_front':
      noiseDots('#64748b', '#475569', '#7b8ba1', 8);
      px(0, 0, 16, 2, '#475569'); px(0, 14, 16, 2, '#475569');
      px(3, 3, 10, 4, '#1e293b');
      px(4, 9, 8, 5, '#1e293b');
      px(5, 10, 6, 3, '#f97316');
      px(6, 11, 4, 2, '#fde047');
      break;
    case 'furnace_side':
      noiseDots('#64748b', '#475569', '#7b8ba1', 8);
      px(0, 0, 16, 2, '#475569'); px(0, 8, 16, 1, '#475569'); px(0, 14, 16, 2, '#475569');
      break;
    case 'chest_front':
      px(0, 0, 16, 16, '#b45309');
      px(0, 0, 16, 2, '#78350f'); px(0, 14, 16, 2, '#78350f');
      px(0, 0, 2, 16, '#78350f'); px(14, 0, 2, 16, '#78350f');
      px(0, 6, 16, 2, '#334155');
      px(6, 5, 4, 4, '#facc15');
      break;
    case 'chest_side':
      px(0, 0, 16, 16, '#b45309');
      px(0, 0, 16, 2, '#78350f'); px(0, 14, 16, 2, '#78350f');
      px(0, 0, 2, 16, '#78350f'); px(14, 0, 2, 16, '#78350f');
      px(0, 6, 16, 2, '#334155');
      break;
    case 'bed_top':
      px(0, 0, 16, 5, '#f8fafc');
      px(1, 4, 14, 1, '#cbd5e1');
      px(0, 5, 16, 9, '#dc2626');
      px(0, 12, 16, 2, '#991b1b');
      px(0, 14, 16, 2, '#78350f');
      break;
    case 'bed_side':
      px(0, 0, 16, 6, '#dc2626');
      px(0, 6, 16, 4, '#991b1b');
      px(0, 10, 16, 6, '#78350f');
      break;
    case 'glass':
      ctx.clearRect(ox, oy, 16, 16);
      px(1, 1, 14, 14, 'rgba(186, 230, 253, 0.34)');
      px(0, 0, 16, 1, '#e0f2fe'); px(0, 15, 16, 1, '#e0f2fe');
      px(0, 0, 1, 16, '#e0f2fe'); px(15, 0, 1, 16, '#e0f2fe');
      px(3, 3, 3, 1, '#ffffff'); px(3, 4, 1, 2, '#ffffff');
      px(10, 10, 3, 1, '#ffffff'); px(12, 8, 1, 2, '#ffffff');
      break;
    case 'water':
      px(0, 0, 16, 16, 'rgba(24, 128, 224, 0.84)');
      for (let y = 0; y < 16; y += 3) px((y * 2 + 1) % 11, y, 5, 1, 'rgba(125, 211, 252, 0.78)');
      for (let y = 1; y < 16; y += 4) px((y * 3 + 5) % 12, y, 3, 1, 'rgba(224, 242, 254, 0.55)');
      break;
    case 'tnt_side':
      px(0, 0, 16, 16, '#dc2626');
      for (let x = 0; x < 16; x += 2) px(x, 0, 1, 16, '#b91c1c');
      px(0, 5, 16, 6, '#f8fafc');
      px(0, 5, 16, 1, '#cbd5e1'); px(0, 10, 16, 1, '#cbd5e1');
      // Pixel 'T N T'
      px(1, 6, 3, 1, '#0f172a'); px(2, 7, 1, 3, '#0f172a');
      px(6, 6, 1, 4, '#0f172a'); px(7, 7, 1, 1, '#0f172a'); px(8, 8, 1, 1, '#0f172a'); px(9, 6, 1, 4, '#0f172a');
      px(12, 6, 3, 1, '#0f172a'); px(13, 7, 1, 3, '#0f172a');
      break;
    case 'tnt_top':
      px(0, 0, 16, 16, '#b91c1c');
      px(1, 1, 14, 14, '#dc2626');
      px(4, 4, 8, 8, '#334155');
      px(6, 6, 4, 4, '#0f172a');
      px(7, 7, 2, 2, '#f8fafc');
      break;
    case 'bedrock':
      noiseDots('#1e293b', '#090d16', '#334155', 5);
      break;
    case 'tall_grass':
      ctx.clearRect(ox, oy, 16, 16);
      for (const [bx, h, col] of [[2, 9, '#3c8924'], [5, 12, '#4ea832'], [8, 10, '#65c445'], [11, 11, '#3c8924'], [13, 8, '#4ea832']]) {
        px(bx, 16 - h, 2, h, col);
      }
      break;
    case 'savanna_grass_top':
      noiseDots('#9ea832', '#858f24', '#b5bf45', 6);
      break;
    case 'savanna_grass_side':
      noiseDots('#8b5a2b', '#6e4520', '#9f6a38', 7);
      px(0, 0, 16, 4, '#9ea832');
      for (let x = 0; x < 16; x++) {
        const drop = 4 + ((x * 7 + 3) % 3);
        px(x, 3, 1, drop - 2, x % 2 === 0 ? '#858f24' : '#9ea832');
      }
      break;
    case 'jungle_grass_top':
      noiseDots('#2db838', '#1e9128', '#4ade58', 6);
      break;
    case 'jungle_grass_side':
      noiseDots('#7a4e26', '#5e3a1a', '#8f5e32', 7);
      px(0, 0, 16, 4, '#2db838');
      for (let x = 0; x < 16; x++) {
        const drop = 4 + ((x * 5 + 2) % 4);
        px(x, 3, 1, drop - 2, x % 2 === 0 ? '#1e9128' : '#2db838');
      }
      break;
    case 'acacia_log_side':
      px(0, 0, 16, 16, '#6d6359');
      for (let x = 0; x < 16; x += 2) px(x, 0, 1, 16, x % 4 === 0 ? '#4e463e' : '#7d7267');
      for (let y = 0; y < 16; y += 5) px((y * 3) % 14, y, 2, 2, '#4e463e');
      break;
    case 'acacia_log_top':
      px(0, 0, 16, 16, '#5a5149');
      px(2, 2, 12, 12, '#b85d38');
      px(4, 4, 8, 8, '#d4744a');
      px(6, 6, 4, 4, '#9e4726');
      break;
    case 'acacia_leaves':
      noiseDots('#6b8e23', '#4f6b18', '#86ab33', 5);
      break;
    case 'jungle_log_side':
      px(0, 0, 16, 16, '#5a4228');
      for (let x = 0; x < 16; x += 2) px(x, 0, 1, 16, x % 4 === 0 ? '#422f1b' : '#6c5134');
      for (let y = 1; y < 15; y += 4) px((y * 5) % 12, y, 3, 1, '#3a7a28');
      break;
    case 'jungle_leaves':
      noiseDots('#1f9d36', '#146b24', '#38c450', 5);
      break;
    case 'sandstone':
      noiseDots('#dfd09b', '#c5b274', '#efe4b8', 7);
      px(0, 0, 16, 2, '#efe4b8');
      px(0, 8, 16, 1, '#b5a062');
      px(0, 15, 16, 1, '#b5a062');
      break;
    case 'stone_bricks':
      noiseDots('#7a8392', '#646d7b', '#919aa8', 8);
      for (const y of [0, 8]) px(0, y, 16, 1, '#475569');
      px(7, 0, 1, 8, '#475569'); px(15, 0, 1, 8, '#475569');
      px(3, 8, 1, 8, '#475569'); px(11, 8, 1, 8, '#475569');
      break;
    case 'clay':
      noiseDots('#9aa7b8', '#8391a3', '#b0bccb', 6);
      break;
    case 'bricks':
      px(0, 0, 16, 16, '#cbd5e1');
      for (let row = 0; row < 4; row++) {
        const y = row * 4;
        const off = (row % 2) * 4;
        for (let bx = -4; bx < 16; bx += 8) {
          const x0 = Math.max(0, bx + off);
          const w = Math.min(16, bx + off + 7) - x0;
          if (w > 0) {
            px(x0, y, w, 3, row % 2 === 0 ? '#a84c3a' : '#993f2e');
            px(x0, y, w, 1, '#c0614e');
          }
        }
      }
      break;
    case 'bookshelf':
      px(0, 0, 16, 16, '#a67642');
      px(0, 0, 16, 2, '#c4935a'); px(0, 7, 16, 2, '#8c5f30'); px(0, 14, 16, 2, '#c4935a');
      const cols = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#06b6d4', '#e11d48'];
      for (let i = 0; i < 7; i++) {
        px(1 + i * 2, 2, 2, 5, cols[i]);
        px(1 + i * 2, 9, 2, 5, cols[(i + 3) % cols.length]);
      }
      break;
    case 'glowstone':
      noiseDots('#f59e0b', '#b45309', '#fef08a', 4);
      px(3, 3, 4, 4, '#fef9c3'); px(9, 8, 4, 4, '#fef9c3');
      px(5, 10, 3, 3, '#fde047'); px(10, 2, 3, 3, '#fde047');
      break;
    case 'pumpkin_side':
      px(0, 0, 16, 16, '#ea580c');
      for (let x = 0; x < 16; x += 4) px(x, 0, 1, 16, '#c2410c');
      for (let x = 2; x < 16; x += 4) px(x, 1, 1, 14, '#f97316');
      break;
    case 'pumpkin_top':
      px(0, 0, 16, 16, '#ea580c');
      px(2, 2, 12, 12, '#f97316');
      px(6, 6, 4, 4, '#3f6212');
      px(7, 7, 2, 2, '#65a30d');
      break;
    case 'jack_front':
      px(0, 0, 16, 16, '#ea580c');
      for (let x = 0; x < 16; x += 4) px(x, 0, 1, 16, '#c2410c');
      px(3, 4, 3, 3, '#fef08a'); px(10, 4, 3, 3, '#fef08a');
      px(7, 7, 2, 2, '#fde047');
      px(3, 11, 10, 2, '#fef08a');
      px(5, 10, 2, 1, '#fef08a'); px(9, 10, 2, 1, '#fef08a');
      break;
    case 'ladder':
      ctx.clearRect(ox, oy, 16, 16);
      px(2, 0, 2, 16, '#8c5f30'); px(12, 0, 2, 16, '#8c5f30');
      for (const y of [2, 6, 10, 14]) px(2, y, 12, 2, '#c4935a');
      break;
    case 'door':
      px(0, 0, 16, 16, '#a87542');
      px(0, 0, 16, 1, '#6b4423'); px(0, 15, 16, 1, '#6b4423');
      px(0, 0, 1, 16, '#6b4423'); px(15, 0, 1, 16, '#6b4423');
      px(3, 2, 4, 4, '#334155'); px(9, 2, 4, 4, '#334155');
      px(3, 9, 10, 5, '#8c5f30');
      px(12, 8, 2, 2, '#facc15');
      break;
    case 'farmland_top':
      noiseDots('#5a381b', '#422710', '#6e4520', 6);
      for (let y = 2; y < 16; y += 4) {
        px(0, y, 16, 1, '#3b220d');
        px(0, y + 1, 16, 1, '#704724');
      }
      break;
    case 'farmland_side':
      noiseDots('#8b5a2b', '#6e4520', '#9e6b3b', 7);
      px(0, 0, 16, 3, '#5a381b');
      px(0, 3, 16, 1, '#3b220d');
      break;
    case 'wheat_0':
      ctx.clearRect(ox, oy, 16, 16);
      for (const x of [3, 7, 11, 14]) {
        px(x, 12, 1, 4, '#65a30d');
        px(x - 1, 13, 1, 2, '#4d7c0f');
      }
      break;
    case 'wheat_1':
      ctx.clearRect(ox, oy, 16, 16);
      for (const x of [2, 6, 10, 13]) {
        px(x, 7, 2, 9, '#84cc16');
        px(x, 6, 2, 2, '#eab308');
        px(x + 1, 9, 1, 7, '#65a30d');
      }
      break;
    case 'wheat_2':
      ctx.clearRect(ox, oy, 16, 16);
      for (const x of [2, 6, 10, 13]) {
        px(x, 3, 2, 13, '#eab308');
        px(x, 2, 2, 4, '#fef08a');
        px(x + 1, 5, 1, 11, '#ca8a04');
      }
      break;
    case 'gravel':
      noiseDots('#8a8680', '#64605b', '#b0aba4', 5);
      for (const [gx, gy, c] of [[2,3,'#57534e'],[7,2,'#a8a29e'],[11,5,'#57534e'],[4,9,'#d6d3d1'],[9,11,'#57534e'],[13,12,'#a8a29e']]) {
        px(gx, gy, 2, 2, c);
      }
      break;
    case 'wood_slab_icon':
      ctx.clearRect(ox, oy, 16, 16);
      px(0, 8, 16, 8, '#c4935a');
      px(0, 8, 16, 1, '#d8ab74');
      px(0, 12, 16, 1, '#9e703c');
      px(0, 15, 16, 1, '#784c24');
      break;
    case 'stone_slab_icon':
      ctx.clearRect(ox, oy, 16, 16);
      px(0, 8, 16, 8, '#7a8392');
      px(0, 8, 16, 1, '#94a3b8');
      px(0, 12, 16, 1, '#475569');
      px(7, 8, 1, 4, '#475569');
      px(3, 12, 1, 4, '#475569');
      break;
    case 'wood_stairs_icon':
      ctx.clearRect(ox, oy, 16, 16);
      px(0, 8, 16, 8, '#c4935a');
      px(8, 0, 8, 8, '#c4935a');
      px(8, 0, 8, 1, '#d8ab74');
      px(0, 8, 8, 1, '#d8ab74');
      px(0, 12, 16, 1, '#9e703c');
      px(8, 4, 8, 1, '#9e703c');
      break;
    case 'stone_stairs_icon':
      ctx.clearRect(ox, oy, 16, 16);
      px(0, 8, 16, 8, '#7a8392');
      px(8, 0, 8, 8, '#7a8392');
      px(8, 0, 8, 1, '#94a3b8');
      px(0, 8, 8, 1, '#94a3b8');
      px(0, 12, 16, 1, '#475569');
      px(8, 4, 8, 1, '#475569');
      break;
    case 'flower':
      ctx.clearRect(ox, oy, 16, 16);
      px(7, 8, 2, 8, '#2e7d32');
      px(5, 11, 2, 2, '#4ea832');
      px(9, 10, 2, 2, '#4ea832');
      px(5, 3, 6, 5, '#ef4444');
      px(6, 2, 4, 7, '#f87171');
      px(7, 4, 2, 2, '#fde047');
      break;
    case 'wool':
      noiseDots('#f8fafc', '#e2e8f0', '#ffffff', 6);
      for (let y = 2; y < 16; y += 4) px(0, y, 16, 1, '#e2e8f0');
      break;
    case 'obsidian':
      noiseDots('#1e1b2e', '#0f0d1a', '#3b2667', 7);
      for (const [ox2, oy2] of [[2,3],[10,2],[6,8],[12,11],[3,13],[9,6]]) {
        px(ox2, oy2, 2, 2, '#581c87');
        px(ox2, oy2, 1, 1, '#7e22ce');
      }
      break;
    case 'lava':
      noiseDots('#ea580c', '#c2410c', '#f97316', 6);
      for (const [lx2, ly2, lw, lh] of [[1,2,5,3],[9,1,6,3],[3,7,6,4],[11,8,4,3],[2,13,7,2],[10,12,5,3]]) {
        px(lx2, ly2, lw, lh, '#fb923c');
        px(lx2 + 1, ly2 + 1, Math.max(1, lw - 2), Math.max(1, lh - 2), '#fde047');
      }
      break;
    default:
      noiseDots('#94a3b8', '#64748b', '#cbd5e1', 7);
  }
}

export function createTextureAtlas() {
  const c = document.createElement('canvas');
  c.width = ATLAS_COLS * 16;
  c.height = ATLAS_ROWS * 16;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);

  for (let i = 0; i < TILE_NAMES.length; i++) {
    const col = i % ATLAS_COLS;
    const row = Math.floor(i / ATLAS_COLS);
    drawTile16(ctx, col * 16, row * 16, TILE_NAMES[i]);
  }

  const texture = new THREE.CanvasTexture(c);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  return texture;
}

const SWATCH_TILE_MAP = {
  grass: 'grass_side', dirt: 'dirt', stone: 'stone', deepslate: 'deepslate',
  coal: 'coal', iron: 'iron', diamond: 'diamond', log: 'log_side',
  birch_log: 'birch_side', leaves: 'leaves', snow_leaves: 'snow_leaves',
  plank: 'plank', sand: 'sand', snow: 'snow', cactus: 'cactus_side',
  torch: 'torch', furnace: 'furnace_front', chest: 'chest_front',
  bed: 'bed_top', glass: 'glass', water: 'water', bedrock: 'bedrock',
  tall_grass: 'tall_grass', flower: 'flower', tnt: 'tnt_side',
  savanna_grass: 'savanna_grass_side', jungle_grass: 'jungle_grass_side',
  acacia_log: 'acacia_log_side', acacia_leaves: 'acacia_leaves',
  jungle_log: 'jungle_log_side', jungle_leaves: 'jungle_leaves', sandstone: 'sandstone',
  stone_bricks: 'stone_bricks', clay: 'clay', bricks: 'bricks',
  bookshelf: 'bookshelf', glowstone: 'glowstone', pumpkin: 'pumpkin_side',
  jack_o_lantern: 'jack_front', ladder: 'ladder', fence: 'plank',
  door_closed: 'door', door_open: 'door',
  gravel: 'gravel', farmland: 'farmland_side',
  wheat_0: 'wheat_0', wheat_1: 'wheat_1', wheat_2: 'wheat_2',
  wood_slab: 'wood_slab_icon', stone_slab: 'stone_slab_icon',
  wood_stairs: 'wood_stairs_icon', stone_stairs: 'stone_stairs_icon',
  wool: 'wool', obsidian: 'obsidian', lava: 'lava',
};

export function createBlockTexture(id) {
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 16;
  const ctx = c.getContext('2d');
  drawTile16(ctx, 0, 0, SWATCH_TILE_MAP[id] || id);
  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  return { texture: tex, dataUrl: c.toDataURL() };
}

export function createMobMesh(kind) {
  const g = new THREE.Group();
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#0f172a' });
  const legs = [];
  const arms = [];

  if (kind === 'zombie') {
    const skin = new THREE.MeshLambertMaterial({ color: '#4d8b31' });
    const shirt = new THREE.MeshLambertMaterial({ color: '#0284c7' });
    const pants = new THREE.MeshLambertMaterial({ color: '#3b2f63' });
    const legGeo = new THREE.BoxGeometry(0.24, 0.65, 0.24);
    const lLeg = new THREE.Mesh(legGeo, pants); lLeg.position.set(-0.14, 0.325, 0);
    const rLeg = new THREE.Mesh(legGeo, pants); rLeg.position.set(0.14, 0.325, 0);
    legs.push(lLeg, rLeg);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.66, 0.28), shirt); body.position.set(0, 0.98, 0);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 0.48), skin); head.position.set(0, 1.56, 0);
    const lEye = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.02), eyeMat); lEye.position.set(-0.1, 1.58, -0.25);
    const rEye = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.02), eyeMat); rEye.position.set(0.1, 1.58, -0.25);
    const armGeo = new THREE.BoxGeometry(0.18, 0.2, 0.62);
    const lArm = new THREE.Mesh(armGeo, skin); lArm.position.set(-0.37, 1.15, -0.25);
    const rArm = new THREE.Mesh(armGeo, skin); rArm.position.set(0.37, 1.15, -0.25);
    arms.push(lArm, rArm);
    g.add(lLeg, rLeg, body, head, lEye, rEye, lArm, rArm);
  } else if (kind === 'skeleton') {
    const bone = new THREE.MeshLambertMaterial({ color: '#e2e8f0' });
    const bowMat = new THREE.MeshLambertMaterial({ color: '#78350f' });
    const legGeo = new THREE.BoxGeometry(0.14, 0.7, 0.14);
    const lLeg = new THREE.Mesh(legGeo, bone); lLeg.position.set(-0.13, 0.35, 0);
    const rLeg = new THREE.Mesh(legGeo, bone); rLeg.position.set(0.13, 0.35, 0);
    legs.push(lLeg, rLeg);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.64, 0.22), bone); body.position.set(0, 1.0, 0);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.46), bone); head.position.set(0, 1.58, 0);
    const lEye = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.08, 0.02), eyeMat); lEye.position.set(-0.1, 1.58, -0.24);
    const rEye = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.08, 0.02), eyeMat); rEye.position.set(0.1, 1.58, -0.24);
    const armGeo = new THREE.BoxGeometry(0.12, 0.14, 0.56);
    const lArm = new THREE.Mesh(armGeo, bone); lArm.position.set(-0.32, 1.15, -0.22);
    const rArm = new THREE.Mesh(armGeo, bone); rArm.position.set(0.32, 1.15, -0.22);
    arms.push(lArm, rArm);
    const bow = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.62, 0.08), bowMat); bow.position.set(0.34, 1.18, -0.52);
    g.add(lLeg, rLeg, body, head, lEye, rEye, lArm, rArm, bow);
  } else if (kind === 'creeper') {
    const green = new THREE.MeshLambertMaterial({ color: '#22c55e' });
    const legGeo = new THREE.BoxGeometry(0.22, 0.42, 0.22);
    for (const [lx, lz] of [[-0.14, -0.16], [0.14, -0.16], [-0.14, 0.16], [0.14, 0.16]]) {
      const leg = new THREE.Mesh(legGeo, green); leg.position.set(lx, 0.21, lz); g.add(leg);
      legs.push(leg);
    }
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.78, 0.28), green); body.position.set(0, 0.81, 0);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), green); head.position.set(0, 1.45, 0);
    const lEye = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.02), eyeMat); lEye.position.set(-0.12, 1.5, -0.26);
    const rEye = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.02), eyeMat); rEye.position.set(0.12, 1.5, -0.26);
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.02), eyeMat); mouth.position.set(0, 1.34, -0.26);
    g.add(body, head, lEye, rEye, mouth);
    g.userData.creeperMat = green;
  } else if (kind === 'pig') {
    const pink = new THREE.MeshLambertMaterial({ color: '#f9a8d4' });
    const snoutMat = new THREE.MeshLambertMaterial({ color: '#f472b6' });
    const legGeo = new THREE.BoxGeometry(0.18, 0.32, 0.18);
    for (const [lx, lz] of [[-0.2, -0.28], [0.2, -0.28], [-0.2, 0.28], [0.2, 0.28]]) {
      const leg = new THREE.Mesh(legGeo, pink); leg.position.set(lx, 0.16, lz); g.add(leg);
      legs.push(leg);
    }
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.5, 0.9), pink); body.position.set(0, 0.52, 0);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.42, 0.42), pink); head.position.set(0, 0.65, -0.56);
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.12), snoutMat); snout.position.set(0, 0.58, -0.8);
    const lEye = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.02), eyeMat); lEye.position.set(-0.12, 0.72, -0.78);
    const rEye = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.02), eyeMat); rEye.position.set(0.12, 0.72, -0.78);
    g.add(body, head, snout, lEye, rEye);
  } else if (kind === 'sheep') {
    const woolMat = new THREE.MeshLambertMaterial({ color: '#f8fafc' });
    const faceMat = new THREE.MeshLambertMaterial({ color: '#d6b89c' });
    const legGeo = new THREE.BoxGeometry(0.18, 0.38, 0.18);
    for (const [lx, lz] of [[-0.22, -0.32], [0.22, -0.32], [-0.22, 0.32], [0.22, 0.32]]) {
      const leg = new THREE.Mesh(legGeo, faceMat); leg.position.set(lx, 0.19, lz); g.add(leg);
      legs.push(leg);
    }
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.62, 1.04), woolMat); body.position.set(0, 0.66, 0);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.48), faceMat); head.position.set(0, 0.84, -0.66);
    const crown = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.44), woolMat); crown.position.set(0, 1.06, -0.62);
    const lEye = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.02), eyeMat); lEye.position.set(-0.12, 0.88, -0.91);
    const rEye = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.02), eyeMat); rEye.position.set(0.12, 0.88, -0.91);
    g.add(body, head, crown, lEye, rEye);
  } else if (kind === 'villager') {
    const skin = new THREE.MeshLambertMaterial({ color: '#e5b892' });
    const robe = new THREE.MeshLambertMaterial({ color: '#7c2d12' });
    const apron = new THREE.MeshLambertMaterial({ color: '#15803d' });
    const legGeo = new THREE.BoxGeometry(0.22, 0.66, 0.22);
    const lLeg = new THREE.Mesh(legGeo, robe); lLeg.position.set(-0.13, 0.33, 0);
    const rLeg = new THREE.Mesh(legGeo, robe); rLeg.position.set(0.13, 0.33, 0);
    legs.push(lLeg, rLeg);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.72, 0.32), robe); body.position.set(0, 0.98, 0);
    const sash = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.44, 0.34), apron); sash.position.set(0, 0.88, 0);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 0.46), skin); head.position.set(0, 1.62, 0);
    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.2, 0.14), skin); nose.position.set(0, 1.52, -0.28);
    const lEye = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 0.02), new THREE.MeshBasicMaterial({ color: '#10b981' })); lEye.position.set(-0.11, 1.66, -0.24);
    const rEye = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 0.02), new THREE.MeshBasicMaterial({ color: '#10b981' })); rEye.position.set(0.11, 1.66, -0.24);
    const foldedArms = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.22, 0.22), robe); foldedArms.position.set(0, 1.04, -0.2);
    g.add(lLeg, rLeg, body, sash, head, nose, lEye, rEye, foldedArms);
  } else {
    const brown = new THREE.MeshLambertMaterial({ color: '#6b4423' });
    const spot = new THREE.MeshLambertMaterial({ color: '#e2e8f0' });
    const legGeo = new THREE.BoxGeometry(0.2, 0.45, 0.2);
    for (const [lx, lz] of [[-0.24, -0.36], [0.24, -0.36], [-0.24, 0.36], [0.24, 0.36]]) {
      const leg = new THREE.Mesh(legGeo, brown); leg.position.set(lx, 0.225, lz); g.add(leg);
      legs.push(leg);
    }
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.62, 1.12), brown); body.position.set(0, 0.74, 0);
    const patch = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.3, 0.42), spot); patch.position.set(0, 0.8, 0.12);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.46), brown); head.position.set(0, 0.94, -0.68);
    const lEye = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.02), eyeMat); lEye.position.set(-0.14, 1.0, -0.92);
    const rEye = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.02), eyeMat); rEye.position.set(0.14, 1.0, -0.92);
    g.add(body, patch, head, lEye, rEye);
  }
  // Enable shadow casting & attach overhead 3D HP bar (v15)
  g.traverse((ch) => {
    if (ch.isMesh) { ch.castShadow = true; ch.receiveShadow = true; }
  });
  const hpBg = new THREE.Mesh(
    new THREE.PlaneGeometry(0.92, 0.13),
    new THREE.MeshBasicMaterial({ color: '#0f172a', side: THREE.DoubleSide })
  );
  const hpFillMat = new THREE.MeshBasicMaterial({ color: '#22c55e', side: THREE.DoubleSide });
  const hpFill = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.08), hpFillMat);
  hpFill.position.z = 0.005;
  const hpBar = new THREE.Group();
  hpBar.add(hpBg, hpFill);
  hpBar.position.set(0, kind === 'pig' ? 1.15 : (kind === 'cow' || kind === 'sheep') ? 1.48 : 2.12, 0);
  hpBar.visible = false;
  g.add(hpBar);
  g.userData.hpBar = hpBar;
  g.userData.hpFill = hpFill;
  g.userData.hpFillMat = hpFillMat;
  g.userData.legs = legs;
  g.userData.arms = arms;
  return g;
}


// --- 16x16 Pixel-Art Item Icons (Replaces Emojis Everywhere in v14) ---
export function createItemIcon(id, def = {}) {
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 16;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 16, 16);

  const px = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  const dot = (x, y, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, 1, 1);
  };

  const tierPalettes = {
    wood:    { hi: '#d4a373', mid: '#b08968', lo: '#7f5539', out: '#4a2e16' },
    stone:   { hi: '#cbd5e1', mid: '#94a3b8', lo: '#64748b', out: '#334155' },
    iron:    { hi: '#ffffff', mid: '#e2e8f0', lo: '#94a3b8', out: '#475569' },
    diamond: { hi: '#a5f3fc', mid: '#38bdf8', lo: '#0284c7', out: '#0c4a6e' },
  };
  const tierKey = id.startsWith('diamond') ? 'diamond' : id.startsWith('iron') ? 'iron' : id.startsWith('stone') ? 'stone' : 'wood';
  const pal = tierPalettes[tierKey];

  if (def.toolType === 'pick') {
    // Diagonal wooden handle
    for (let i = 0; i < 9; i++) {
      dot(2 + i, 13 - i, '#7c4d25');
      dot(3 + i, 13 - i, '#a16207');
    }
    // Curved pickaxe head
    const head = [
      [5, 2], [6, 2], [7, 2], [8, 2], [9, 2], [10, 2],
      [4, 3], [5, 3], [6, 3], [7, 3], [8, 3], [9, 3], [10, 3], [11, 3],
      [10, 4], [11, 4], [12, 4],
      [11, 5], [12, 5], [13, 5],
      [12, 6], [13, 6],
      [12, 7], [13, 7],
      [13, 8], [13, 9],
    ];
    for (const [x, y] of head) dot(x, y, pal.mid);
    for (const [x, y] of [[5,2],[6,2],[7,2],[8,2],[9,2],[10,2],[11,3],[12,4],[13,5],[13,6]]) dot(x, y, pal.hi);
    for (const [x, y] of [[4,3],[10,4],[11,5],[12,7],[13,9]]) dot(x, y, pal.out);
  } else if (def.toolType === 'sword') {
    // Handle & pommel
    px(2, 12, 2, 2, '#5c3a1d');
    dot(4, 11, '#854d0e'); dot(5, 10, '#854d0e');
    // Crossguard
    dot(3, 8, '#78350f'); dot(4, 9, '#a16207'); dot(5, 9, '#d97706'); dot(6, 10, '#a16207'); dot(7, 11, '#78350f');
    // Diagonal blade
    for (let i = 0; i < 8; i++) {
      dot(6 + i, 9 - i, pal.lo);
      dot(6 + i, 8 - i, pal.mid);
      dot(7 + i, 8 - i, pal.hi);
    }
    dot(13, 2, pal.hi); dot(14, 1, pal.hi); dot(14, 2, pal.mid);
  } else if (def.toolType === 'bow') {
    for (const [x, y] of [[5,2],[6,2],[7,3],[8,4],[9,5],[10,6],[10,7],[10,8],[10,9],[9,10],[8,11],[7,12],[6,13],[5,13]]) {
      dot(x, y, '#92400e');
    }
    for (const [x, y] of [[6,3],[7,4],[8,5],[9,6],[9,7],[9,8],[9,9],[8,10],[7,11],[6,12]]) {
      dot(x, y, '#d97706');
    }
    for (let y = 3; y <= 12; y++) dot(5, y, '#e2e8f0');
  } else if (id === 'arrow') {
    for (let i = 0; i < 9; i++) dot(3 + i, 12 - i, '#a16207');
    px(11, 2, 3, 2, '#cbd5e1'); dot(13, 4, '#94a3b8');
    px(2, 11, 2, 2, '#f8fafc'); dot(4, 13, '#ef4444');
  } else if (id === 'bucket' || id === 'water_bucket') {
    px(4, 5, 8, 8, '#94a3b8');
    px(5, 6, 6, 6, '#cbd5e1');
    px(3, 5, 10, 2, '#e2e8f0');
    px(5, 13, 6, 1, '#64748b');
    if (id === 'water_bucket') {
      px(4, 5, 8, 3, '#3b82f6');
      px(5, 6, 6, 1, '#93c5fd');
    } else {
      px(5, 5, 6, 2, '#475569');
    }
  } else if (def.kind === 'armor') {
    // Chestplate silhouette
    px(3, 2, 3, 3, pal.mid); px(10, 2, 3, 3, pal.mid);
    px(2, 3, 12, 4, pal.mid);
    px(4, 5, 8, 9, pal.mid);
    // Highlights & shading
    px(3, 2, 3, 1, pal.hi); px(10, 2, 3, 1, pal.hi);
    px(5, 5, 6, 2, pal.hi);
    px(4, 12, 8, 2, pal.lo);
    px(6, 3, 4, 2, 'rgba(0,0,0,0)'); // neck cutout
    ctx.clearRect(6, 2, 4, 3);
    px(7, 7, 2, 4, pal.out);
    px(4, 5, 1, 9, pal.out); px(11, 5, 1, 9, pal.out);
  } else if (id === 'apple') {
    px(7, 2, 2, 2, '#78350f');
    px(9, 2, 3, 2, '#22c55e');
    px(4, 4, 8, 9, '#dc2626');
    px(3, 5, 10, 7, '#ef4444');
    px(5, 13, 6, 1, '#991b1b');
    px(5, 6, 2, 3, '#fca5a5');
    px(10, 8, 2, 3, '#b91c1c');
  } else if (id === 'raw_meat') {
    px(3, 5, 10, 7, '#f87171');
    px(4, 4, 8, 9, '#ef4444');
    px(5, 6, 6, 4, '#fecaca');
    px(6, 7, 4, 2, '#dc2626');
    px(11, 6, 2, 2, '#fef2f2');
  } else if (id === 'cooked_meat' || id === 'meat') {
    px(3, 5, 10, 7, '#92400e');
    px(4, 4, 8, 9, '#78350f');
    px(5, 6, 6, 4, '#b45309');
    px(6, 7, 3, 2, '#d97706');
    px(11, 6, 2, 2, '#fde68a');
  } else if (id === 'coal') {
    px(4, 4, 8, 8, '#1e293b');
    px(3, 6, 10, 5, '#0f172a');
    px(5, 3, 6, 10, '#1e293b');
    px(5, 5, 3, 2, '#475569');
    px(9, 8, 2, 2, '#020617');
  } else if (id === 'iron') {
    px(4, 4, 8, 8, '#94a3b8');
    px(3, 6, 10, 5, '#64748b');
    px(5, 5, 3, 3, '#e2a378');
    px(9, 7, 3, 3, '#f5c7a3');
    px(6, 9, 3, 2, '#c9885c');
  } else if (id === 'iron_ingot') {
    px(3, 6, 10, 5, '#cbd5e1');
    px(4, 5, 8, 2, '#f8fafc');
    px(2, 8, 12, 3, '#94a3b8');
    px(4, 7, 6, 1, '#ffffff');
    px(3, 11, 10, 1, '#475569');
  } else if (id === 'diamond') {
    px(6, 2, 4, 12, '#38bdf8');
    px(4, 4, 8, 8, '#0ea5e9');
    px(3, 6, 10, 4, '#38bdf8');
    px(6, 4, 3, 3, '#e0f2fe');
    px(5, 7, 2, 2, '#7dd3fc');
    px(9, 8, 2, 3, '#0369a1');
  } else if (id === 'stick') {
    for (let i = 0; i < 10; i++) {
      dot(3 + i, 12 - i, '#78350f');
      dot(3 + i, 11 - i, '#b45309');
      dot(4 + i, 12 - i, '#92400e');
    }
  } else if (id === 'bone') {
    px(3, 10, 3, 3, '#f1f5f9'); px(10, 3, 3, 3, '#f1f5f9');
    px(2, 11, 2, 2, '#cbd5e1'); px(12, 3, 2, 2, '#cbd5e1');
    for (let i = 0; i < 7; i++) {
      dot(5 + i, 10 - i, '#f8fafc');
      dot(5 + i, 9 - i, '#e2e8f0');
      dot(6 + i, 10 - i, '#cbd5e1');
    }
  } else if (id === 'gunpowder') {
    px(4, 6, 8, 6, '#475569');
    px(5, 4, 6, 8, '#64748b');
    px(3, 8, 10, 4, '#334155');
    for (const [x, y, col] of [[5,5,'#94a3b8'],[8,6,'#cbd5e1'],[6,8,'#1e293b'],[10,9,'#94a3b8'],[7,10,'#0f172a']]) dot(x, y, col);
  } else if (def.toolType === 'hoe') {
    for (let i = 0; i < 9; i++) {
      dot(2 + i, 13 - i, '#7c4d25');
      dot(3 + i, 13 - i, '#a16207');
    }
    for (const [x, y] of [[6,2],[7,2],[8,2],[9,2],[10,2],[11,2],[5,3],[6,3],[7,3],[8,3],[9,3],[10,3],[11,3],[12,3],[11,4],[12,4]]) dot(x, y, pal.mid);
    for (const [x, y] of [[6,2],[7,2],[8,2],[9,2],[10,2],[11,2]]) dot(x, y, pal.hi);
    for (const [x, y] of [[5,3],[12,4]]) dot(x, y, pal.out);
  } else if (id === 'wheat_seeds') {
    for (const [x, y, c] of [[4,9,'#65a30d'],[5,8,'#84cc16'],[8,10,'#4d7c0f'],[9,9,'#84cc16'],[11,7,'#65a30d'],[7,6,'#a3e635'],[6,11,'#4d7c0f'],[10,11,'#65a30d']]) {
      px(x, y, 2, 2, c);
    }
  } else if (id === 'wheat') {
    for (let i = 0; i < 9; i++) {
      dot(3 + i, 12 - i, '#ca8a04');
      dot(4 + i, 12 - i, '#eab308');
      dot(3 + i, 11 - i, '#fef08a');
    }
    px(9, 2, 4, 4, '#facc15');
    px(10, 3, 2, 2, '#fef08a');
    px(5, 9, 3, 2, '#a16207');
  } else if (id === 'bread') {
    px(3, 6, 10, 6, '#b45309');
    px(4, 5, 8, 6, '#d97706');
    px(5, 6, 6, 3, '#f59e0b');
    px(5, 6, 2, 1, '#fef08a');
    px(9, 7, 2, 1, '#fef08a');
    px(3, 11, 10, 1, '#78350f');
  } else if (def.toolType === 'axe') {
    for (let i = 0; i < 9; i++) {
      dot(2 + i, 13 - i, '#7c4d25');
      dot(3 + i, 13 - i, '#a16207');
    }
    px(7, 2, 5, 4, pal.mid);
    px(6, 3, 2, 4, pal.hi);
    px(10, 5, 3, 3, pal.mid);
    px(12, 6, 1, 2, pal.out);
    px(7, 2, 4, 1, pal.hi);
  } else if (def.toolType === 'shovel') {
    for (let i = 0; i < 8; i++) {
      dot(2 + i, 13 - i, '#7c4d25');
      dot(3 + i, 13 - i, '#a16207');
    }
    px(9, 2, 5, 5, pal.mid);
    px(10, 2, 3, 2, pal.hi);
    px(13, 5, 1, 2, pal.out);
    px(9, 6, 2, 1, pal.lo);
  } else if (id === 'shield') {
    px(3, 2, 10, 9, '#94a3b8');
    px(4, 11, 8, 2, '#94a3b8');
    px(6, 13, 4, 2, '#64748b');
    px(4, 3, 8, 7, '#a16207');
    px(5, 4, 6, 5, '#c4935a');
    px(7, 3, 2, 8, '#cbd5e1');
    px(4, 6, 8, 2, '#cbd5e1');
  } else if (id === 'boat') {
    px(2, 8, 12, 4, '#7c4d25');
    px(3, 7, 10, 4, '#a16207');
    px(4, 8, 8, 2, '#d4a373');
    px(1, 9, 2, 2, '#5c3818');
    px(13, 9, 2, 2, '#5c3818');
    px(3, 12, 10, 1, '#38bdf8');
  } else if (id === 'emerald') {
    px(5, 2, 6, 12, '#047857');
    px(4, 4, 8, 8, '#10b981');
    px(5, 3, 6, 10, '#34d399');
    px(6, 4, 3, 4, '#a7f3d0');
    px(9, 9, 2, 3, '#059669');
  } else if (id === 'bonemeal') {
    px(4, 6, 8, 6, '#e2e8f0');
    px(5, 4, 6, 8, '#f8fafc');
    px(3, 8, 10, 4, '#cbd5e1');
    for (const [x, y, col] of [[5,5,'#ffffff'],[8,6,'#ffffff'],[6,8,'#94a3b8'],[10,9,'#ffffff'],[7,10,'#cbd5e1']]) dot(x, y, col);
  } else {
    px(4, 4, 8, 8, '#facc15');
    px(5, 5, 6, 6, '#fde047');
  }

  const texture = new THREE.CanvasTexture(c);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  return { texture, dataUrl: c.toDataURL() };
}


// --- 16x16 Pixel-Art HUD Status Icons (Replaces Heart/Hunger/Armor/Oxygen/Time Emojis in v15) ---
export function createHudIcons() {
  const make = (drawFn) => {
    const c = document.createElement('canvas');
    c.width = 16; c.height = 16;
    const ctx = c.getContext('2d');
    const px = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
    drawFn(px);
    return c.toDataURL();
  };

  const drawHeart = (px, fill, hi, out) => {
    px(2, 3, 4, 4, out); px(10, 3, 4, 4, out);
    px(1, 4, 14, 5, out); px(2, 9, 12, 2, out);
    px(4, 11, 8, 2, out); px(6, 13, 4, 1, out); px(7, 14, 2, 1, out);
    px(3, 4, 3, 3, fill); px(10, 4, 3, 3, fill);
    px(2, 5, 12, 4, fill); px(3, 9, 10, 2, fill);
    px(5, 11, 6, 2, fill); px(7, 13, 2, 1, fill);
    px(4, 5, 2, 2, hi);
  };

  const drawHunger = (px, meat, bone, out) => {
    px(3, 3, 8, 7, out); px(2, 4, 10, 5, out);
    px(4, 4, 6, 5, meat); px(3, 5, 8, 3, meat);
    px(5, 5, 2, 2, '#f59e0b');
    px(10, 9, 3, 3, out); px(11, 10, 3, 3, bone); px(12, 11, 2, 2, '#ffffff');
  };

  const drawArmor = (px, fill, hi, out) => {
    px(2, 2, 4, 4, out); px(10, 2, 4, 4, out);
    px(2, 4, 12, 5, out); px(4, 6, 8, 8, out);
    px(3, 3, 2, 3, fill); px(11, 3, 2, 3, fill);
    px(3, 5, 10, 3, fill); px(5, 6, 6, 7, fill);
    px(5, 6, 6, 2, hi);
  };

  const drawBubble = (px, fill, hi, out) => {
    px(4, 2, 8, 12, out); px(2, 4, 12, 8, out);
    px(5, 3, 6, 10, fill); px(3, 5, 10, 6, fill);
    px(5, 4, 3, 3, hi);
  };

  return {
    heartFull:   make((px) => drawHeart(px, '#ef4444', '#fca5a5', '#450a0a')),
    heartEmpty:  make((px) => drawHeart(px, '#334155', '#475569', '#0f172a')),
    hungerFull:  make((px) => drawHunger(px, '#b45309', '#f1f5f9', '#451a03')),
    hungerEmpty: make((px) => drawHunger(px, '#334155', '#64748b', '#0f172a')),
    armorFull:   make((px) => drawArmor(px, '#cbd5e1', '#ffffff', '#334155')),
    armorEmpty:  make((px) => drawArmor(px, '#334155', '#475569', '#0f172a')),
    bubbleFull:  make((px) => drawBubble(px, '#38bdf8', '#e0f2fe', '#0369a1')),
    bubbleEmpty: make((px) => drawBubble(px, '#1e293b', '#334155', '#0f172a')),
    sun: make((px) => {
      px(4, 4, 8, 8, '#facc15'); px(5, 5, 6, 6, '#fef08a');
      px(7, 1, 2, 2, '#facc15'); px(7, 13, 2, 2, '#facc15');
      px(1, 7, 2, 2, '#facc15'); px(13, 7, 2, 2, '#facc15');
    }),
    moon: make((px) => {
      px(4, 3, 8, 10, '#e2e8f0'); px(3, 5, 10, 6, '#e2e8f0');
      px(8, 4, 5, 7, '#0f172a');
    }),
  };
}
