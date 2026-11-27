// Web Worker v12: Off-main-thread Terrain Generation + Face-Culled BufferGeometry Meshing with Baked AO
const CHUNK_SIZE = 16;
const MAX_Y = 48;
const SEA_LEVEL = 24;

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
    valueNoise2D(x * 0.014, z * 0.014, seed) * 0.54 +
    valueNoise2D(x * 0.036, z * 0.036, seed + 101) * 0.30 +
    valueNoise2D(x * 0.085, z * 0.085, seed + 211) * 0.16
  );
}

function ridge2D(x, z, seed) {
  const n1 = 1 - Math.abs(valueNoise2D(x * 0.012, z * 0.012, seed + 409) * 2 - 1);
  const n2 = 1 - Math.abs(valueNoise2D(x * 0.032, z * 0.032, seed + 613) * 2 - 1);
  return n1 * n1 * 0.72 + n2 * n2 * 0.28;
}

function smoothstep(e0, e1, x) {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

function isCaveAt(wx, wy, wz, seed) {
  if (wy < 3 || wy > SEA_LEVEL - 3) return false;
  const warpX = wx * 0.065 + valueNoise2D(wx * 0.03, wz * 0.03, seed + 1701) * 2.2;
  const warpZ = wz * 0.065 + valueNoise2D(wx * 0.03, wz * 0.03, seed + 1801) * 2.2;
  const a = valueNoise2D(warpX + wy * 0.09, warpZ - wy * 0.07, seed + 2101) - 0.5;
  const b = valueNoise2D(warpZ * 0.9 - wy * 0.08, warpX * 0.9 + wy * 0.06, seed + 2309) - 0.5;
  return (a * a + b * b) < 0.0135;
}

function getColumnInfo(wx, wz, seed) {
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

  return { h, biome };
}

const MESH_FACES = [
  { dir: [0, 1, 0], shade: 1.0, slot: 0, corners: [{ pos: [-0.5, 0.5, 0.5], uv: [0, 0] }, { pos: [0.5, 0.5, 0.5], uv: [1, 0] }, { pos: [0.5, 0.5, -0.5], uv: [1, 1] }, { pos: [-0.5, 0.5, -0.5], uv: [0, 1] }] },
  { dir: [0, -1, 0], shade: 0.58, slot: 1, corners: [{ pos: [-0.5, -0.5, -0.5], uv: [0, 0] }, { pos: [0.5, -0.5, -0.5], uv: [1, 0] }, { pos: [0.5, -0.5, 0.5], uv: [1, 1] }, { pos: [-0.5, -0.5, 0.5], uv: [0, 1] }] },
  { dir: [1, 0, 0], shade: 0.78, slot: 2, corners: [{ pos: [0.5, -0.5, 0.5], uv: [0, 0] }, { pos: [0.5, -0.5, -0.5], uv: [1, 0] }, { pos: [0.5, 0.5, -0.5], uv: [1, 1] }, { pos: [0.5, 0.5, 0.5], uv: [0, 1] }] },
  { dir: [-1, 0, 0], shade: 0.78, slot: 2, corners: [{ pos: [-0.5, -0.5, -0.5], uv: [0, 0] }, { pos: [-0.5, -0.5, 0.5], uv: [1, 0] }, { pos: [-0.5, 0.5, 0.5], uv: [1, 1] }, { pos: [-0.5, 0.5, -0.5], uv: [0, 1] }] },
  { dir: [0, 0, 1], shade: 0.86, slot: 3, corners: [{ pos: [-0.5, -0.5, 0.5], uv: [0, 0] }, { pos: [0.5, -0.5, 0.5], uv: [1, 0] }, { pos: [0.5, 0.5, 0.5], uv: [1, 1] }, { pos: [-0.5, 0.5, 0.5], uv: [0, 1] }] },
  { dir: [0, 0, -1], shade: 0.86, slot: 2, corners: [{ pos: [0.5, -0.5, -0.5], uv: [0, 0] }, { pos: [-0.5, -0.5, -0.5], uv: [1, 0] }, { pos: [-0.5, 0.5, -0.5], uv: [1, 1] }, { pos: [0.5, 0.5, -0.5], uv: [0, 1] }] },
];

function vertexAO(s1, s2, c) {
  if (s1 && s2) return 0.62;
  const occ = (s1 ? 1 : 0) + (s2 ? 1 : 0) + (c ? 1 : 0);
  return occ === 0 ? 1.0 : occ === 1 ? 0.87 : occ === 2 ? 0.74 : 0.62;
}

const localIdx = (lx, y, lz) => (y << 8) | (lz << 4) | lx;

self.onmessage = (e) => {
  const { cx, cz, seed, blockIds, idToTiles, edits } = e.data;
  const data = new Uint8Array(CHUNK_SIZE * MAX_Y * CHUNK_SIZE);
  const x0 = cx * CHUNK_SIZE;
  const z0 = cz * CHUNK_SIZE;
  const ID = blockIds;

  const heights = new Int16Array(18 * 18);
  const biomes = new Array(16 * 16);
  for (let gx = -1; gx <= 16; gx++) {
    for (let gz = -1; gz <= 16; gz++) {
      const info = getColumnInfo(x0 + gx, z0 + gz, seed);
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

      data[localIdx(lx, 0, lz)] = ID.bedrock;

      for (let y = 1; y < h; y++) {
        if (y < h - 2 && isCaveAt(wx, y, wz, seed)) continue;
        let id = y <= 7 ? ID.deepslate : ID.stone;
        if (!rockySurface && y >= h - 3) {
          id = sandySurface ? ID.sand : ID.dirt;
        } else {
          const oreH = hash2(wx * 31 + y * 17, wz * 23 + y * 11, seed + 555);
          if (y <= 7 && oreH < 0.04) id = ID.diamond;
          else if (y <= 18 && oreH < 0.088) id = ID.iron;
          else if (oreH < 0.145) id = ID.coal;
        }
        data[localIdx(lx, y, lz)] = id;
      }

      let topId = ID.grass;
      if (rockySurface) topId = h >= SEA_LEVEL + 13 ? ID.snow : ID.stone;
      else if (sandySurface) topId = ID.sand;
      else if (biome === 'snow' || h >= SEA_LEVEL + 12) topId = ID.snow;
      data[localIdx(lx, h, lz)] = topId;

      if (h < SEA_LEVEL) {
        for (let wy = h + 1; wy <= SEA_LEVEL; wy++) data[localIdx(lx, wy, lz)] = ID.water;
      }

      if (
        lx >= 2 && lx <= CHUNK_SIZE - 3 &&
        lz >= 2 && lz <= CHUNK_SIZE - 3 &&
        h > SEA_LEVEL + 1 &&
        slope <= 1 &&
        !rockySurface &&
        (Math.abs(wx) > 2 || Math.abs(wz) > 2)
      ) {
        const r = hash2(wx, wz, seed + 999);
        if (biome === 'desert' && topId === ID.sand) {
          if (r < 0.012) {
            const cH = 2 + (r < 0.005 ? 1 : 0);
            for (let dy = 1; dy <= cH && h + dy < MAX_Y; dy++) data[localIdx(lx, h + dy, lz)] = ID.cactus;
          }
        } else if (topId === ID.grass || topId === ID.snow) {
          const treeChance = biome === 'forest' ? 0.034 : (biome === 'snow' ? 0.015 : 0.009);
          if (r < treeChance) {
            const isBirch = biome === 'forest' && hash2(wx + 7, wz - 13, seed + 333) < 0.45;
            const logType = isBirch ? ID.birch_log : ID.log;
            const leafType = topId === ID.snow ? ID.snow_leaves : ID.leaves;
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
          }
        }
      }
    }
  }

  // Apply any player edits belonging to this chunk before meshing
  if (Array.isArray(edits)) {
    for (let i = 0; i < edits.length; i++) {
      const [lx, ey, lz, bid] = edits[i];
      data[localIdx(lx, ey, lz)] = bid;
    }
  }

  // Build face-culled BufferGeometry arrays off the main thread!
  const WATER_ID = ID.water, GLASS_ID = ID.glass, TORCH_ID = ID.torch;
  const sampleId = (wx, wy, wz) => {
    if (wy < 0) return ID.bedrock;
    if (wy >= MAX_Y) return 0;
    const lx = wx - x0, lz = wz - z0;
    if (lx >= 0 && lx < 16 && lz >= 0 && lz < 16) return data[localIdx(lx, wy, lz)];
    // Fast border lookup using precomputed 18x18 heights
    if (lx >= -1 && lx <= 16 && lz >= -1 && lz <= 16) {
      const bh = heights[(lx + 1) * 18 + (lz + 1)];
      if (wy === 0) return ID.bedrock;
      if (wy <= bh) return (wy < bh - 2 && isCaveAt(wx, wy, wz, seed)) ? 0 : ID.stone;
      if (wy <= SEA_LEVEL) return WATER_ID;
      return 0;
    }
    return 0;
  };
  const isOpaqueAt = (wx, wy, wz) => {
    const id = sampleId(wx, wy, wz);
    return id !== 0 && id !== WATER_ID && id !== GLASS_ID;
  };

  const opPos = [], opNor = [], opUv = [], opCol = [], opIdx = [];
  const trPos = [], trNor = [], trUv = [], trCol = [], trIdx = [];
  const eps = 0.001, invCols = 1 / 8, invRows = 1 / 4;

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
        const tiles = idToTiles[id];

        for (let fi = 0; fi < 6; fi++) {
          const f = MESH_FACES[fi];
          const nx = f.dir[0], ny = f.dir[1], nz = f.dir[2];
          if (isWater && fi !== 0) continue;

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

  const opP = new Float32Array(opPos), opN = new Float32Array(opNor), opU = new Float32Array(opUv), opC = new Float32Array(opCol), opI = new Uint32Array(opIdx);
  const trP = new Float32Array(trPos), trN = new Float32Array(trNor), trU = new Float32Array(trUv), trC = new Float32Array(trCol), trI = new Uint32Array(trIdx);

  self.postMessage(
    {
      cx, cz, seed,
      buffer: data.buffer,
      opaque: { pos: opP, nor: opN, uv: opU, col: opC, idx: opI },
      trans: { pos: trP, nor: trN, uv: trU, col: trC, idx: trI },
    },
    [
      data.buffer,
      opP.buffer, opN.buffer, opU.buffer, opC.buffer, opI.buffer,
      trP.buffer, trN.buffer, trU.buffer, trC.buffer, trI.buffer,
    ]
  );
};
