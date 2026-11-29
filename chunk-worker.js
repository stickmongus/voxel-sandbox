// Web Worker v13.1: Greedy Meshing + Vegetation + Cabin/Ruin Structures (with treasure chests & glowing torches)
const CHUNK_SIZE = 16;
const MAX_Y = 64;
const SEA_LEVEL = 24;

function mixSeed(seed, salt) {
  let z = ((seed | 0) + Math.imul(salt | 0, 0x9e3779b9)) | 0;
  z = Math.imul(z ^ (z >>> 16), 0x85ebca6b);
  z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35);
  return ((z ^ (z >>> 16)) >>> 0) % 2147483647 || 1337;
}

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
    valueNoise2D(x * 0.014, z * 0.014, mixSeed(seed, 11)) * 0.54 +
    valueNoise2D(x * 0.036, z * 0.036, mixSeed(seed, 101)) * 0.30 +
    valueNoise2D(x * 0.085, z * 0.085, mixSeed(seed, 211)) * 0.16
  );
}

function ridge2D(x, z, seed) {
  const n1 = 1 - Math.abs(valueNoise2D(x * 0.012, z * 0.012, mixSeed(seed, 409)) * 2 - 1);
  const n2 = 1 - Math.abs(valueNoise2D(x * 0.032, z * 0.032, mixSeed(seed, 613)) * 2 - 1);
  return n1 * n1 * 0.72 + n2 * n2 * 0.28;
}

function smoothstep(e0, e1, x) {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

function isCaveAt(wx, wy, wz, seed, surfaceH = 0) {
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

function getColumnInfo(wx, wz, seed) {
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

  return { h, biome };
}

function vertexAO(s1, s2, c) {
  if (s1 && s2) return 0.62;
  const occ = (s1 ? 1 : 0) + (s2 ? 1 : 0) + (c ? 1 : 0);
  return occ === 0 ? 1.0 : occ === 1 ? 0.87 : occ === 2 ? 0.74 : 0.62;
}

const localIdx = (lx, y, lz) => (y << 8) | (lz << 4) | lx;

self.onmessage = (e) => {
  const { cx, cz, seed, blockIds, idToTiles, edits, isDistant } = e.data;
  const data = new Uint8Array(CHUNK_SIZE * MAX_Y * CHUNK_SIZE);
  const x0 = cx * CHUNK_SIZE;
  const z0 = cz * CHUNK_SIZE;
  const ID = blockIds;
  const structureChests = [];
  const structureTorches = [];

  const heights = new Int16Array(18 * 18);
  const biomes = new Array(16 * 16);
  for (let gx = -1; gx <= 16; gx++) {
    for (let gz = -1; gz <= 16; gz++) {
      const info = getColumnInfo(x0 + gx, z0 + gz, seed);
      heights[(gx + 1) * 18 + (gz + 1)] = info.h;
      if (gx >= 0 && gx < 16 && gz >= 0 && gz < 16) biomes[gx * 16 + gz] = info.biome;
    }
  }

  // Pre-plan surface structures & footprint flatness BEFORE vegetation so trees/cliffs never overlap structures (v19.4)
  const scx = 8, scz = 8;
  const centerH = heights[(scx + 1) * 18 + (scz + 1)];
  const centerBiome = biomes[scx * 16 + scz];
  const footprintRange = (rx, rz) => {
    let minH = 999, maxH = -999;
    for (let dx = -rx; dx <= rx; dx++) {
      for (let dz = -rz; dz <= rz; dz++) {
        const hh = heights[(scx + dx + 1) * 18 + (scz + dz + 1)];
        if (hh < minH) minH = hh;
        if (hh > maxH) maxH = hh;
      }
    }
    return { minH, maxH };
  };

  let plannedStruct = null; // 'cabin' | 'pyramid' | 'shipwreck'
  let structPad = 0;
  const structRoll = hash2(cx, cz, seed + 4444);
  if ((Math.abs(cx) > 0 || Math.abs(cz) > 0) && structRoll < 0.085 && centerH > SEA_LEVEL + 1 && centerH < MAX_Y - 12) {
    if (centerBiome === 'plains' || centerBiome === 'forest') {
      const { minH, maxH } = footprintRange(3, 3);
      if (minH >= SEA_LEVEL + 1 && maxH - minH <= 4) {
        plannedStruct = 'cabin';
        structPad = 5;
      }
    } else if (centerBiome === 'desert') {
      const { minH, maxH } = footprintRange(5, 5);
      if (minH >= SEA_LEVEL + 1 && maxH - minH <= 5) {
        plannedStruct = 'pyramid';
        structPad = 6;
      }
    }
  }
  const shipRoll = hash2(cx + 71, cz - 53, seed + 6666);
  if (!plannedStruct && (Math.abs(cx) > 0 || Math.abs(cz) > 0) && shipRoll < 0.065) {
    if (centerH >= SEA_LEVEL - 4 && centerH <= SEA_LEVEL + 1) {
      const { maxH } = footprintRange(4, 3);
      if (maxH <= SEA_LEVEL + 2) {
        plannedStruct = 'shipwreck';
        structPad = 5;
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

      const oreSeed = mixSeed(seed, 555);
      for (let y = 1; y < h; y++) {
        if (!isDistant && isCaveAt(wx, y, wz, seed, h)) continue;
        let id = y <= 7 ? ID.deepslate : ID.stone;
        if (!rockySurface && y >= h - 3) {
          id = sandySurface ? ID.sand : ID.dirt;
        } else if (!isDistant) {
          const oreH = hash2(wx * 31 + y * 17, wz * 23 + y * 11, oreSeed);
          if (y <= 7 && oreH < 0.04) id = ID.diamond;
          else if (y <= 18 && oreH < 0.088) id = ID.iron;
          else if (oreH < 0.145) id = ID.coal;
        }
        data[localIdx(lx, y, lz)] = id;
      }

      let topId = ID.grass;
      if (rockySurface) topId = h >= SEA_LEVEL + 16 ? ID.snow : ID.stone;
      else if (sandySurface) topId = ID.sand;
      else if (biome === 'snow' || h >= SEA_LEVEL + 16) topId = ID.snow;
      else if (biome === 'savanna') topId = ID.savanna_grass;
      else if (biome === 'jungle') topId = ID.jungle_grass;
      const openCaveTop = !isDistant && h >= SEA_LEVEL + 2 && isCaveAt(wx, h, wz, seed, h);
      if (!openCaveTop) data[localIdx(lx, h, lz)] = topId;

      if (!openCaveTop && h <= SEA_LEVEL + 1 && h >= SEA_LEVEL - 3 && !rockySurface) {
        const clayN = valueNoise2D(wx * 0.08, wz * 0.08, mixSeed(seed, 3137));
        if (clayN > 0.62) data[localIdx(lx, h, lz)] = ID.clay;
      }
      if (h < SEA_LEVEL) {
        for (let wy = h + 1; wy <= SEA_LEVEL; wy++) data[localIdx(lx, wy, lz)] = ID.water;
      }

      const nearStruct = plannedStruct && Math.abs(lx - scx) <= structPad && Math.abs(lz - scz) <= structPad;
      if (!nearStruct && !openCaveTop && data[localIdx(lx, h, lz)] !== 0 && h > SEA_LEVEL + 1 && !rockySurface && h + 1 < MAX_Y) {
        const r = hash2(wx, wz, seed + 999);
        let placedTree = false;
        if (lx >= 2 && lx <= CHUNK_SIZE - 3 && lz >= 2 && lz <= CHUNK_SIZE - 3 && slope <= 1 && (Math.abs(wx) > 3 || Math.abs(wz) > 3)) {
          if (biome === 'desert' && topId === ID.sand && r < 0.012) {
            const cH = 2 + (r < 0.005 ? 1 : 0);
            for (let dy = 1; dy <= cH && h + dy < MAX_Y; dy++) data[localIdx(lx, h + dy, lz)] = ID.cactus;
            placedTree = true;
          } else if (biome === 'savanna' && topId === ID.savanna_grass && r < 0.011 && lx >= 3 && lx <= CHUNK_SIZE - 4 && lz >= 3 && lz <= CHUNK_SIZE - 4) {
            const leanX = hash2(wx + 19, wz - 5, seed + 411) < 0.5 ? 1 : -1;
            for (let dy = 1; dy <= 3 && h + dy < MAX_Y; dy++) data[localIdx(lx, h + dy, lz)] = ID.acacia_log;
            const cx2 = lx + leanX;
            for (let dy = 4; dy <= 5 && h + dy < MAX_Y; dy++) data[localIdx(cx2, h + dy, lz)] = ID.acacia_log;
            for (let dx = -2; dx <= 2; dx++) {
              for (let dz = -2; dz <= 2; dz++) {
                if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
                const nx = cx2 + dx, nz = lz + dz, ty = h + 5;
                if (nx >= 0 && nx < CHUNK_SIZE && nz >= 0 && nz < CHUNK_SIZE && ty < MAX_Y && data[localIdx(nx, ty, nz)] === 0) {
                  data[localIdx(nx, ty, nz)] = ID.acacia_leaves;
                }
              }
            }
            if (h + 6 < MAX_Y) {
              for (let dx = -1; dx <= 1; dx++) {
                for (let dz = -1; dz <= 1; dz++) {
                  const nx = cx2 + dx, nz = lz + dz;
                  if (nx >= 0 && nx < CHUNK_SIZE && nz >= 0 && nz < CHUNK_SIZE && data[localIdx(nx, h + 6, nz)] === 0) {
                    data[localIdx(nx, h + 6, nz)] = ID.acacia_leaves;
                  }
                }
              }
            }
            placedTree = true;
          } else if (biome === 'jungle' && topId === ID.jungle_grass && r < 0.044) {
            const trunkH = 7 + (r < 0.018 ? 3 : r < 0.032 ? 2 : 0);
            for (let dy = 1; dy <= trunkH && h + dy < MAX_Y; dy++) data[localIdx(lx, h + dy, lz)] = ID.jungle_log;
            for (let dx = -2; dx <= 2; dx++) {
              for (let dz = -2; dz <= 2; dz++) {
                for (let ly = trunkH - 1; ly <= trunkH + 1; ly++) {
                  if (Math.abs(dx) === 2 && Math.abs(dz) === 2 && ly !== trunkH) continue;
                  if (dx === 0 && dz === 0 && ly <= trunkH) continue;
                  const ty = h + ly;
                  if (ty < MAX_Y) {
                    const idx = localIdx(lx + dx, ty, lz + dz);
                    if (data[idx] === 0) data[idx] = ID.jungle_leaves;
                  }
                }
              }
            }
            const topY = h + trunkH + 2;
            if (topY < MAX_Y) {
              for (let dx = -1; dx <= 1; dx++) {
                for (let dz = -1; dz <= 1; dz++) {
                  const idx = localIdx(lx + dx, topY, lz + dz);
                  if (data[idx] === 0) data[idx] = ID.jungle_leaves;
                }
              }
            }
            placedTree = true;
          } else if (topId === ID.grass || topId === ID.snow) {
            const treeChance = biome === 'forest' ? 0.032 : (biome === 'snow' ? 0.015 : 0.008);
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
              placedTree = true;
            }
          }
        }
        if (!isDistant && !openCaveTop && !placedTree && (topId === ID.grass || topId === ID.savanna_grass || topId === ID.jungle_grass) && data[localIdx(lx, h + 1, lz)] === 0) {
          const v = hash2(wx * 5 + 3, wz * 7 - 11, seed + 2222);
          const grassLimit = biome === 'jungle' ? 0.28 : (biome === 'savanna' ? 0.22 : 0.14);
          const flowerLimit = biome === 'jungle' ? 0.055 : 0.025;
          if (biome === 'jungle' && lx >= 1 && lx <= CHUNK_SIZE - 2 && lz >= 1 && lz <= CHUNK_SIZE - 2 && slope <= 1 && v < 0.018 && h + 2 < MAX_Y) {
            data[localIdx(lx, h + 1, lz)] = ID.jungle_log;
            for (const [bx, by, bz] of [[0, 2, 0], [1, 1, 0], [-1, 1, 0], [0, 1, 1], [0, 1, -1]]) {
              const bIdx = localIdx(lx + bx, h + by, lz + bz);
              if (data[bIdx] === 0) data[bIdx] = ID.jungle_leaves;
            }
          } else if ((biome === 'plains' || biome === 'forest') && v < 0.012) data[localIdx(lx, h + 1, lz)] = ID.pumpkin;
          else if (v < flowerLimit) data[localIdx(lx, h + 1, lz)] = ID.flower;
          else if (v < grassLimit) data[localIdx(lx, h + 1, lz)] = ID.tall_grass;
        }
      }
    }
  }

  if (plannedStruct === 'cabin') {
    const baseH = centerH;
    // Grade 1-block apron around cabin & clear any hill/overhang above
    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = -3; dz <= 3; dz++) {
        const lx = scx + dx, lz = scz + dz;
        const isApron = Math.abs(dx) === 3 || Math.abs(dz) === 3;
        for (let cy = baseH + 1; cy < MAX_Y; cy++) data[localIdx(lx, cy, lz)] = 0;
        if (isApron) {
          for (let y = Math.max(1, baseH - 4); y < baseH; y++) {
            if (data[localIdx(lx, y, lz)] === 0 || data[localIdx(lx, y, lz)] === ID.water) data[localIdx(lx, y, lz)] = ID.dirt;
          }
          data[localIdx(lx, baseH, lz)] = ID.grass;
        }
      }
    }
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        const lx = scx + dx, lz = scz + dz;
        for (let y = Math.max(1, baseH - 6); y < baseH; y++) {
          if (data[localIdx(lx, y, lz)] === 0 || data[localIdx(lx, y, lz)] === ID.water) data[localIdx(lx, y, lz)] = ID.cobble;
        }
        data[localIdx(lx, baseH, lz)] = ID.plank;
        for (let dy = 1; dy <= 3; dy++) {
          const isEdge = Math.abs(dx) === 2 || Math.abs(dz) === 2;
          const isCorner = Math.abs(dx) === 2 && Math.abs(dz) === 2;
          const isDoor = dz === 2 && dx === 0 && dy <= 2;
          const isWindow = dy === 2 && ((Math.abs(dx) === 2 && dz === 0) || (dz === -2 && dx === 0));
          let bid = 0;
          if (isDoor) bid = dy === 1 ? ID.door_closed : 0;
          else if (isWindow) bid = ID.glass;
          else if (isCorner) bid = ID.log;
          else if (isEdge) bid = ID.plank;
          data[localIdx(lx, baseH + dy, lz)] = bid;
        }
        data[localIdx(lx, baseH + 4, lz)] = ID.log;
      }
    }
    data[localIdx(scx, baseH + 1, scz - 1)] = ID.chest;
    data[localIdx(scx + 1, baseH + 1, scz - 1)] = ID.furnace;
    data[localIdx(scx - 1, baseH + 2, scz - 1)] = ID.torch;
    structureTorches.push(`${x0 + scx - 1},${baseH + 2},${z0 + scz - 1}`);
    structureChests.push({
      key: `${x0 + scx},${baseH + 1},${z0 + scz - 1}`,
      loot: [
        { id: 'apple', count: 4 },
        { id: 'iron_ingot', count: 3 },
        { id: 'coal', count: 6 },
        { id: 'torch', count: 8 },
      ],
    });
  } else if (plannedStruct === 'pyramid') {
    const baseH = centerH;
    // Grade 1-block sand apron & clear all terrain above pyramid footprint
    for (let dx = -5; dx <= 5; dx++) {
      for (let dz = -5; dz <= 5; dz++) {
        const lx = scx + dx, lz = scz + dz;
        const isApron = Math.abs(dx) === 5 || Math.abs(dz) === 5;
        for (let cy = baseH + 1; cy < MAX_Y; cy++) data[localIdx(lx, cy, lz)] = 0;
        if (isApron) {
          for (let y = Math.max(1, baseH - 4); y < baseH; y++) {
            if (data[localIdx(lx, y, lz)] === 0 || data[localIdx(lx, y, lz)] === ID.water) data[localIdx(lx, y, lz)] = ID.sandstone;
          }
          data[localIdx(lx, baseH, lz)] = ID.sand;
        }
      }
    }
    // Expanded 9x9 Sandstone Desert Pyramid with inner chamber, torches & hidden TNT trap
    for (let dx = -4; dx <= 4; dx++) {
      for (let dz = -4; dz <= 4; dz++) {
        const lx = scx + dx, lz = scz + dz;
        for (let y = Math.max(1, baseH - 6); y <= baseH; y++) {
          if (y >= baseH - 2 || data[localIdx(lx, y, lz)] === 0 || data[localIdx(lx, y, lz)] === ID.water) {
            data[localIdx(lx, y, lz)] = ID.sandstone;
          }
        }
        const ring = Math.max(Math.abs(dx), Math.abs(dz));
        for (let dy = 1; dy <= 5; dy++) {
          let bid = 0;
          const isEntrance = dz >= 2 && Math.abs(dx) === 0 && dy <= 2;
          if (!isEntrance) {
            if (dy === 1 && ring === 4) bid = ID.sandstone;
            else if (dy === 2 && ring === 3) bid = ID.sandstone;
            else if (dy === 3 && ring === 2) bid = ID.sandstone;
            else if (dy === 4 && ring === 1) bid = ID.sandstone;
            else if (dy === 5 && ring === 0) bid = ID.torch;
          }
          data[localIdx(lx, baseH + dy, lz)] = bid;
        }
      }
    }
    for (const [px, pz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
      data[localIdx(scx + px, baseH + 1, scz + pz)] = ID.sandstone;
      data[localIdx(scx + px, baseH + 2, scz + pz)] = ID.torch;
      structureTorches.push(`${x0 + scx + px},${baseH + 2},${z0 + scz + pz}`);
    }
    if (baseH >= 4) {
      data[localIdx(scx, baseH - 1, scz)] = ID.tnt;
      data[localIdx(scx + 1, baseH - 1, scz)] = ID.tnt;
    }
    data[localIdx(scx, baseH + 1, scz)] = ID.chest;
    structureTorches.push(`${x0 + scx},${baseH + 5},${z0 + scz}`);
    structureChests.push({
      key: `${x0 + scx},${baseH + 1},${z0 + scz}`,
      loot: [
        { id: 'diamond', count: 2 },
        { id: 'iron_ingot', count: 5 },
        { id: 'arrow', count: 12 },
        { id: 'cooked_meat', count: 3 },
      ],
    });
  } else if (plannedStruct === 'shipwreck') {
    const baseH = centerH;
    const deckY = Math.max(baseH + 1, SEA_LEVEL - 1);
    for (let dx = -4; dx <= 4; dx++) {
      const halfW = Math.abs(dx) >= 4 ? 0 : Math.abs(dx) >= 3 ? 1 : 2;
      for (let dz = -halfW; dz <= halfW; dz++) {
        const lx = scx + dx, lz = scz + dz;
        for (let cy = deckY + 1; cy <= Math.min(MAX_Y - 1, deckY + 8); cy++) data[localIdx(lx, cy, lz)] = 0;
        const isRim = Math.abs(dz) === halfW || Math.abs(dx) === 4;
        data[localIdx(lx, deckY - 1, lz)] = ID.log;
        data[localIdx(lx, deckY, lz)] = isRim ? ID.log : ID.plank;
        data[localIdx(lx, deckY + 1, lz)] = isRim ? ID.plank : 0;
      }
    }
    for (let dy = 1; dy <= 6 && deckY + dy < MAX_Y; dy++) {
      data[localIdx(scx, deckY + dy, scz)] = ID.log;
    }
    if (deckY + 5 < MAX_Y) {
      data[localIdx(scx, deckY + 4, scz - 1)] = ID.snow;
      data[localIdx(scx, deckY + 4, scz + 1)] = ID.snow;
      data[localIdx(scx, deckY + 5, scz - 1)] = ID.snow;
    }
    data[localIdx(scx - 2, deckY + 1, scz)] = ID.chest;
    data[localIdx(scx + 2, deckY + 2, scz)] = ID.torch;
    structureTorches.push(`${x0 + scx + 2},${deckY + 2},${z0 + scz}`);
    structureChests.push({
      key: `${x0 + scx - 2},${deckY + 1},${z0 + scz}`,
      loot: [
        { id: 'iron_ingot', count: 4 },
        { id: 'diamond', count: 1 },
        { id: 'bucket', count: 1 },
        { id: 'arrow', count: 8 },
        { id: 'apple', count: 4 },
      ],
    });
  }

  // Underground Mineshaft (v19.4: only spawns safely beneath solid ground, never breaching ocean floor)
  const mineRoll = hash2(cx - 37, cz + 91, seed + 7777);
  if (!isDistant && (Math.abs(cx) > 0 || Math.abs(cz) > 0) && mineRoll < 0.085) {
    const my = 11;
    const { minH: mineMinH } = footprintRange(6, 6);
    if (mineMinH >= my + 5) {
      for (let lx = 1; lx <= 14; lx++) {
        for (let dz = -1; dz <= 1; dz++) {
          const lz = 7 + dz;
          if (data[localIdx(lx, my - 1, lz)] === 0) data[localIdx(lx, my - 1, lz)] = ID.plank;
          for (let dy = 0; dy <= 2; dy++) data[localIdx(lx, my + dy, lz)] = 0;
        }
        if (lx === 3 || lx === 8 || lx === 13) {
          data[localIdx(lx, my, 6)] = ID.log;
          data[localIdx(lx, my + 1, 6)] = ID.log;
          data[localIdx(lx, my, 8)] = ID.log;
          data[localIdx(lx, my + 1, 8)] = ID.log;
          data[localIdx(lx, my + 2, 6)] = ID.plank;
          data[localIdx(lx, my + 2, 7)] = ID.plank;
          data[localIdx(lx, my + 2, 8)] = ID.plank;
          if (lx === 8) {
            data[localIdx(lx, my + 1, 7)] = ID.torch;
            structureTorches.push(`${x0 + lx},${my + 1},${z0 + 7}`);
          }
        }
      }
      for (let lz = 2; lz <= 13; lz++) {
        for (let dx = -1; dx <= 1; dx++) {
          const lx = 7 + dx;
          if (data[localIdx(lx, my - 1, lz)] === 0) data[localIdx(lx, my - 1, lz)] = ID.plank;
          for (let dy = 0; dy <= 2; dy++) data[localIdx(lx, my + dy, lz)] = 0;
        }
      }
      data[localIdx(7, my, 3)] = ID.chest;
      structureChests.push({
        key: `${x0 + 7},${my},${z0 + 3}`,
        loot: [
          { id: 'iron_ingot', count: 3 },
          { id: 'coal', count: 8 },
          { id: 'torch', count: 8 },
          { id: 'arrow', count: 8 },
          { id: 'diamond', count: 1 },
        ],
      });
    }
  }

  if (Array.isArray(edits)) {
    for (let i = 0; i < edits.length; i++) {
      const [lx, ey, lz, bid] = edits[i];
      data[localIdx(lx, ey, lz)] = bid;
    }
  }

  const WATER_ID = ID.water, GLASS_ID = ID.glass, TORCH_ID = ID.torch;
  const BED_ID = ID.bed, CHEST_ID = ID.chest;
  const TALL_GRASS_ID = ID.tall_grass, FLOWER_ID = ID.flower;
  const LADDER_ID = ID.ladder, FENCE_ID = ID.fence;
  const DOOR_CLOSED_ID = ID.door_closed, DOOR_OPEN_ID = ID.door_open;
  const GLOWSTONE_ID = ID.glowstone, JACK_ID = ID.jack_o_lantern;
  const isCrossId = (id) => id === TALL_GRASS_ID || id === FLOWER_ID;
  const isSpecialId = (id) => id === TORCH_ID || id === BED_ID || id === CHEST_ID || id === LADDER_ID || id === FENCE_ID || id === DOOR_CLOSED_ID || id === DOOR_OPEN_ID;
  const isOpaqueId = (id) => id !== 0 && id !== WATER_ID && id !== GLASS_ID && !isCrossId(id) && !isSpecialId(id);

  const sampleId = (wx, wy, wz) => {
    if (wy < 0) return ID.bedrock;
    if (wy >= MAX_Y) return 0;
    const lx = wx - x0, lz = wz - z0;
    if (lx >= 0 && lx < 16 && lz >= 0 && lz < 16) return data[localIdx(lx, wy, lz)];
    if (lx >= -1 && lx <= 16 && lz >= -1 && lz <= 16) {
      const bh = heights[(lx + 1) * 18 + (lz + 1)];
      if (wy === 0) return ID.bedrock;
      if (wy < bh) return (!isDistant && isCaveAt(wx, wy, wz, seed, bh)) ? 0 : ID.stone;
      if (wy === bh) return (!isDistant && bh >= SEA_LEVEL + 2 && isCaveAt(wx, wy, wz, seed, bh)) ? 0 : ID.stone;
      if (wy <= SEA_LEVEL) return WATER_ID;
      return 0;
    }
    return 0;
  };
  const isOpaqueAt = (wx, wy, wz) => isOpaqueId(sampleId(wx, wy, wz));

  const opPos = [], opNor = [], opUv = [], opTile = [], opCol = [], opIdx = [];
  const trPos = [], trNor = [], trUv = [], trCol = [], trIdx = [];
  const crPos = [], crNor = [], crUv = [], crCol = [], crIdx = [];

  const eps = 0.0012, invCols = 1 / 8, invRows = 1 / 8;
  const tileDu = invCols - eps * 2, tileDv = invRows - eps * 2;

  const pushGreedyQuad = (p0, p1, p2, p3, nx, ny, nz, rw, rh, tile, aos, shade, isTorch) => {
    const col = tile & 7, row = tile >> 3;
    const u0 = col * invCols + eps, vBot = 1 - (row + 1) * invRows + eps;
    const baseV = opPos.length / 3;
    const pts = [p0, p1, p2, p3];
    const uvs = [[0, 0], [rw, 0], [rw, rh], [0, rh]];
    for (let i = 0; i < 4; i++) {
      opPos.push(pts[i][0], pts[i][1], pts[i][2]);
      opNor.push(nx, ny, nz);
      opUv.push(uvs[i][0], uvs[i][1]);
      opTile.push(u0, vBot, tileDu, tileDv);
      const l = isTorch ? 1.15 : shade * aos[i];
      opCol.push(l, l, l);
    }
    if (aos[0] + aos[2] > aos[1] + aos[3]) {
      opIdx.push(baseV, baseV + 1, baseV + 2, baseV, baseV + 2, baseV + 3);
    } else {
      opIdx.push(baseV + 1, baseV + 2, baseV + 3, baseV + 1, baseV + 3, baseV);
    }
  };

  const sweepSpecs = [
    { dir: [0, 1, 0], shade: 1.0, slot: 0, slices: MAX_Y, w: 16, h: 16 },
    { dir: [0, -1, 0], shade: 0.58, slot: 1, slices: MAX_Y, w: 16, h: 16 },
    { dir: [1, 0, 0], shade: 0.78, slot: 2, slices: 16, w: 16, h: MAX_Y },
    { dir: [-1, 0, 0], shade: 0.78, slot: 2, slices: 16, w: 16, h: MAX_Y },
    { dir: [0, 0, 1], shade: 0.86, slot: 3, slices: 16, w: 16, h: MAX_Y },
    { dir: [0, 0, -1], shade: 0.86, slot: 2, slices: 16, w: 16, h: MAX_Y },
  ];

  for (const sp of sweepSpecs) {
    const [nx, ny, nz] = sp.dir;
    const maskKey = new Array(sp.w * sp.h);
    const maskAos = new Array(sp.w * sp.h);
    const maskId = new Uint8Array(sp.w * sp.h);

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
          const uniformAO = a0 === a1 && a0 === a2 && a0 === a3;
          maskAos[idx2] = [a0, a1, a2, a3];
          maskKey[idx2] = uniformAO ? (id * 100 + Math.round(a0 * 100)) : -(idx2 + 1);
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
          const tile = idToTiles[id][sp.slot];
          const aos = maskAos[idx2];
          const isTorch = id === TORCH_ID || id === GLOWSTONE_ID || id === JACK_ID;

          if (ny > 0) {
            const wx = x0 + i, wz = z0 + j, py = s + 0.5;
            pushGreedyQuad([wx - 0.5, py, wz + rh - 0.5], [wx + rw - 0.5, py, wz + rh - 0.5], [wx + rw - 0.5, py, wz - 0.5], [wx - 0.5, py, wz - 0.5], 0, 1, 0, rw, rh, tile, aos, sp.shade, isTorch);
          } else if (ny < 0) {
            const wx = x0 + i, wz = z0 + j, py = s - 0.5;
            pushGreedyQuad([wx - 0.5, py, wz - 0.5], [wx + rw - 0.5, py, wz - 0.5], [wx + rw - 0.5, py, wz + rh - 0.5], [wx - 0.5, py, wz + rh - 0.5], 0, -1, 0, rw, rh, tile, aos, sp.shade, isTorch);
          } else if (nx > 0) {
            const px = x0 + s + 0.5, wz = z0 + i, py = j;
            pushGreedyQuad([px, py - 0.5, wz + rw - 0.5], [px, py - 0.5, wz - 0.5], [px, py + rh - 0.5, wz - 0.5], [px, py + rh - 0.5, wz + rw - 0.5], 1, 0, 0, rw, rh, tile, aos, sp.shade, isTorch);
          } else if (nx < 0) {
            const px = x0 + s - 0.5, wz = z0 + i, py = j;
            pushGreedyQuad([px, py - 0.5, wz - 0.5], [px, py - 0.5, wz + rw - 0.5], [px, py + rh - 0.5, wz + rw - 0.5], [px, py + rh - 0.5, wz - 0.5], -1, 0, 0, rw, rh, tile, aos, sp.shade, isTorch);
          } else if (nz > 0) {
            const wx = x0 + i, py = j, pz = z0 + s + 0.5;
            pushGreedyQuad([wx - 0.5, py - 0.5, pz], [wx + rw - 0.5, py - 0.5, pz], [wx + rw - 0.5, py + rh - 0.5, pz], [wx - 0.5, py + rh - 0.5, pz], 0, 0, 1, rw, rh, tile, aos, sp.shade, isTorch);
          } else {
            const wx = x0 + i, py = j, pz = z0 + s - 0.5;
            pushGreedyQuad([wx + rw - 0.5, py - 0.5, pz], [wx - 0.5, py - 0.5, pz], [wx - 0.5, py + rh - 0.5, pz], [wx + rw - 0.5, py + rh - 0.5, pz], 0, 0, -1, rw, rh, tile, aos, sp.shade, isTorch);
          }
        }
      }
    }
  }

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
        const tile = idToTiles[id][0];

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
            pushGreedyQuad(f.pts[0], f.pts[1], f.pts[2], f.pts[3], f.n[0], f.n[1], f.n[2], 1, 1, f.t, [1, 1, 1, 1], f.s * boost, boost > 1.05);
          }
        };

        if (id === TORCH_ID) {
          pushSubBox(wx - 0.08, y - 0.5, wz - 0.08, wx + 0.08, y + 0.14, wz + 0.08, 9, 9, 8, 8, 1.0);
          pushSubBox(wx - 0.11, y + 0.14, wz - 0.11, wx + 0.11, y + 0.34, wz + 0.11, 19, 19, 19, 19, 1.25);
        } else if (id === BED_ID) {
          pushSubBox(wx - 0.48, y - 0.5, wz - 0.48, wx + 0.48, y - 0.34, wz + 0.48, 14, 14, 14, 14, 0.95);
          pushSubBox(wx - 0.47, y - 0.34, wz - 0.47, wx + 0.47, y + 0.02, wz + 0.47, 24, 25, 25, 25, 1.0);
          pushSubBox(wx - 0.40, y + 0.02, wz - 0.44, wx + 0.40, y + 0.14, wz - 0.16, 16, 16, 16, 16, 1.0);
        } else if (id === CHEST_ID) {
          pushSubBox(wx - 0.44, y - 0.5, wz - 0.44, wx + 0.44, y + 0.38, wz + 0.44, 23, 23, 23, 22, 1.0);
          pushSubBox(wx - 0.08, y - 0.02, wz + 0.44, wx + 0.08, y + 0.14, wz + 0.50, 19, 19, 19, 19, 0.95);
        } else if (id === LADDER_ID) {
          pushSubBox(wx - 0.42, y - 0.5, wz - 0.10, wx - 0.30, y + 0.5, wz + 0.10, 14, 14, 14, 14, 0.95);
          pushSubBox(wx + 0.30, y - 0.5, wz - 0.10, wx + 0.42, y + 0.5, wz + 0.10, 14, 14, 14, 14, 0.95);
          for (const ry of [-0.34, -0.06, 0.22, 0.40]) {
            pushSubBox(wx - 0.30, y + ry, wz - 0.06, wx + 0.30, y + ry + 0.08, wz + 0.06, 14, 14, 14, 14, 1.0);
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
        } else if (id === DOOR_CLOSED_ID) {
          pushSubBox(wx - 0.48, y - 0.5, wz - 0.10, wx + 0.48, y + 0.5, wz + 0.10, 14, 14, 53, 53, 1.0);
        } else if (id === DOOR_OPEN_ID) {
          pushSubBox(wx - 0.48, y - 0.5, wz - 0.48, wx - 0.28, y + 0.5, wz + 0.48, 14, 14, 53, 53, 0.96);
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

  const opP = new Float32Array(opPos), opN = new Float32Array(opNor), opU = new Float32Array(opUv), opT = new Float32Array(opTile), opC = new Float32Array(opCol), opI = new Uint32Array(opIdx);
  const trP = new Float32Array(trPos), trN = new Float32Array(trNor), trU = new Float32Array(trUv), trC = new Float32Array(trCol), trI = new Uint32Array(trIdx);
  const crP = new Float32Array(crPos), crN = new Float32Array(crNor), crU = new Float32Array(crUv), crC = new Float32Array(crCol), crI = new Uint32Array(crIdx);

  self.postMessage(
    {
      cx, cz, seed, isDistant: Boolean(isDistant), structureChests, structureTorches,
      buffer: data.buffer,
      opaque: { pos: opP, nor: opN, uv: opU, tile: opT, col: opC, idx: opI },
      trans: { pos: trP, nor: trN, uv: trU, col: trC, idx: trI },
      cross: { pos: crP, nor: crN, uv: crU, col: crC, idx: crI },
    },
    [
      data.buffer,
      opP.buffer, opN.buffer, opU.buffer, opT.buffer, opC.buffer, opI.buffer,
      trP.buffer, trN.buffer, trU.buffer, trC.buffer, trI.buffer,
      crP.buffer, crN.buffer, crU.buffer, crC.buffer, crI.buffer,
    ]
  );
};
