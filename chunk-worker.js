// Web Worker v11: Continuous Multi-Noise Terrain (smooth biome transitions, rivers, ridge mountains, proper cliff strata)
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

  return { h, biome, mtnMask, riverW };
}

const localIdx = (lx, y, lz) => (y << 8) | (lz << 4) | lx;

self.onmessage = (e) => {
  const { cx, cz, seed, blockIds } = e.data;
  const data = new Uint8Array(CHUNK_SIZE * MAX_Y * CHUNK_SIZE);
  const x0 = cx * CHUNK_SIZE;
  const z0 = cz * CHUNK_SIZE;
  const ID = blockIds;

  // Precompute heights including 1-block border to detect steep rocky slopes cleanly
  const heights = new Int16Array(18 * 18);
  const biomes = new Array(16 * 16);
  for (let gx = -1; gx <= 16; gx++) {
    for (let gz = -1; gz <= 16; gz++) {
      const info = getColumnInfo(x0 + gx, z0 + gz, seed);
      heights[(gx + 1) * 18 + (gz + 1)] = info.h;
      if (gx >= 0 && gx < 16 && gz >= 0 && gz < 16) {
        biomes[gx * 16 + gz] = info.biome;
      }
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
      if (rockySurface) {
        topId = h >= SEA_LEVEL + 13 ? ID.snow : ID.stone;
      } else if (sandySurface) {
        topId = ID.sand;
      } else if (biome === 'snow' || h >= SEA_LEVEL + 12) {
        topId = ID.snow;
      }
      data[localIdx(lx, h, lz)] = topId;

      if (h < SEA_LEVEL) {
        for (let wy = h + 1; wy <= SEA_LEVEL; wy++) {
          data[localIdx(lx, wy, lz)] = ID.water;
        }
      }

      // Natural trees & desert cacti (only on flat, non-rocky land above water)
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
            for (let dy = 1; dy <= cH && h + dy < MAX_Y; dy++) {
              data[localIdx(lx, h + dy, lz)] = ID.cactus;
            }
          }
        } else if (topId === ID.grass || topId === ID.snow) {
          const treeChance = biome === 'forest' ? 0.034 : (biome === 'snow' ? 0.015 : 0.009);
          if (r < treeChance) {
            const isBirch = biome === 'forest' && hash2(wx + 7, wz - 13, seed + 333) < 0.45;
            const logType = isBirch ? ID.birch_log : ID.log;
            const leafType = topId === ID.snow ? ID.snow_leaves : ID.leaves;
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
