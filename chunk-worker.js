// Web Worker for background 16x48x16 voxel chunk generation (5 biomes, caves, ores, trees, cacti)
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
    valueNoise2D(x * 0.026, z * 0.026, seed) * 0.56 +
    valueNoise2D(x * 0.072, z * 0.072, seed + 101) * 0.29 +
    valueNoise2D(x * 0.165, z * 0.165, seed + 211) * 0.15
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

const localIdx = (lx, y, lz) => (y << 8) | (lz << 4) | lx;

self.onmessage = (e) => {
  const { cx, cz, seed, blockIds } = e.data;
  const data = new Uint8Array(CHUNK_SIZE * MAX_Y * CHUNK_SIZE);
  const x0 = cx * CHUNK_SIZE;
  const z0 = cz * CHUNK_SIZE;
  const ID = blockIds;

  for (let lx = 0; lx < CHUNK_SIZE; lx++) {
    const wx = x0 + lx;
    for (let lz = 0; lz < CHUNK_SIZE; lz++) {
      const wz = z0 + lz;
      const { h, biome } = getColumnInfo(wx, wz, seed);

      data[localIdx(lx, 0, lz)] = ID.bedrock;

      for (let y = 1; y < h; y++) {
        if (isCaveAt(wx, y, wz, seed)) continue;
        let id = y <= 7 ? ID.deepslate : ID.stone;
        if (y >= h - 3 && h > SEA_LEVEL) {
          id = biome === 'desert' ? ID.sand : ID.dirt;
        } else {
          const oreH = hash2(wx * 31 + y * 17, wz * 23 + y * 11, seed + 555);
          if (y <= 7 && oreH < 0.04) id = ID.diamond;
          else if (y <= 18 && oreH < 0.088) id = ID.iron;
          else if (oreH < 0.15) id = ID.coal;
        }
        data[localIdx(lx, y, lz)] = id;
      }

      let topId = ID.grass;
      if (h <= SEA_LEVEL + 1 || biome === 'desert') topId = ID.sand;
      else if (biome === 'snow' || h >= SEA_LEVEL + 11) topId = ID.snow;
      else if (biome === 'mountain' && h >= SEA_LEVEL + 8) topId = ID.stone;
      data[localIdx(lx, h, lz)] = topId;

      if (h < SEA_LEVEL) {
        for (let wy = h + 1; wy <= SEA_LEVEL; wy++) {
          data[localIdx(lx, wy, lz)] = ID.water;
        }
      }

      // Surface structures: Desert cacti & Biome trees (oak, birch, snowy pine)
      if (
        lx >= 2 && lx <= CHUNK_SIZE - 3 &&
        lz >= 2 && lz <= CHUNK_SIZE - 3 &&
        h > SEA_LEVEL + 1 &&
        (Math.abs(wx) > 2 || Math.abs(wz) > 2)
      ) {
        const r = hash2(wx, wz, seed + 999);
        if (biome === 'desert') {
          if (r < 0.014) {
            const cH = 2 + (r < 0.006 ? 1 : 0);
            for (let dy = 1; dy <= cH && h + dy < MAX_Y; dy++) {
              data[localIdx(lx, h + dy, lz)] = ID.cactus;
            }
          }
        } else if (biome !== 'mountain' && h < SEA_LEVEL + 11) {
          const treeChance = biome === 'forest' ? 0.036 : (biome === 'snow' ? 0.016 : 0.011);
          if (r < treeChance) {
            const isBirch = biome === 'forest' && hash2(wx + 7, wz - 13, seed + 333) < 0.45;
            const logType = isBirch ? ID.birch_log : ID.log;
            const leafType = biome === 'snow' ? ID.snow_leaves : ID.leaves;
            const trunkH = 4 + (r < treeChance * 0.35 ? 1 : 0);

            for (let dy = 1; dy <= trunkH && h + dy < MAX_Y; dy++) {
              data[localIdx(lx, h + dy, lz)] = logType;
            }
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

  self.postMessage({ cx, cz, seed, buffer: data.buffer }, [data.buffer]);
};
