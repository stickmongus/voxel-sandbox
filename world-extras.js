// --- v13.2 Extras: Voxel Sky, 3D Dropped Items (cached materials + cave floor), Cached Minimap/Compass, Multi-World Store ---

export function createSkySystem(scene) {
  const skyGroup = new THREE.Group();
  scene.add(skyGroup);

  const sunMesh = new THREE.Mesh(
    new THREE.BoxGeometry(7, 7, 7),
    new THREE.MeshBasicMaterial({ color: '#fde047', fog: false })
  );
  const moonMesh = new THREE.Mesh(
    new THREE.BoxGeometry(5.5, 5.5, 5.5),
    new THREE.MeshBasicMaterial({ color: '#e2e8f0', fog: false })
  );
  skyGroup.add(sunMesh, moonMesh);

  const starCount = 220;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.48;
    const r = 115;
    starPos[i * 3] = Math.cos(theta) * Math.sin(phi) * r;
    starPos[i * 3 + 1] = Math.cos(phi) * r + 10;
    starPos[i * 3 + 2] = Math.sin(theta) * Math.sin(phi) * r;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({ color: '#ffffff', size: 1.4, transparent: true, opacity: 0, fog: false });
  const stars = new THREE.Points(starGeo, starMat);
  skyGroup.add(stars);

  const cloudGroup = new THREE.Group();
  const cloudMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.78, fog: true });
  const clouds = [];
  for (let i = 0; i < 24; i++) {
    const cw = 6 + Math.floor(Math.random() * 10);
    const cd = 4 + Math.floor(Math.random() * 7);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(cw, 1.3, cd), cloudMat);
    const ox = (Math.random() - 0.5) * 200;
    const oz = (Math.random() - 0.5) * 200;
    const oy = 52 + Math.random() * 6;
    mesh.position.set(ox, oy, oz);
    cloudGroup.add(mesh);
    clouds.push({ mesh, ox, oy, oz, speed: 1.1 + Math.random() * 0.7 });
  }
  scene.add(cloudGroup);

  return {
    update(dt, worldTime, px, pz) {
      skyGroup.position.set(px, 24, pz);
      const ang = (worldTime - 0.05) * Math.PI * 2;
      const dist = 105;
      sunMesh.position.set(Math.cos(ang) * dist, Math.sin(ang) * dist, -28);
      moonMesh.position.set(-Math.cos(ang) * dist, -Math.sin(ang) * dist, 28);

      const nightAlpha = worldTime >= 0.52 && worldTime <= 0.94
        ? Math.min(1, Math.min((worldTime - 0.52) / 0.08, (0.94 - worldTime) / 0.08))
        : 0;
      starMat.opacity = nightAlpha * 0.9;
      cloudMat.color.set(nightAlpha > 0.5 ? '#64748b' : '#ffffff');
      cloudMat.opacity = nightAlpha > 0.5 ? 0.35 : 0.78;

      for (const c of clouds) {
        c.ox += c.speed * dt;
        if (c.ox > 110) c.ox -= 220;
        c.mesh.position.set(px + c.ox, c.oy, pz + c.oz);
      }
    },
  };
}

export function createDropSystem(scene) {
  const drops = [];
  const dropGeo = new THREE.BoxGeometry(0.32, 0.32, 0.32);
  const cachedMats = new Map();
  const itemColorMap = {
    apple: '#ef4444', raw_meat: '#f87171', cooked_meat: '#92400e', meat: '#b45309',
    coal: '#1e293b', iron: '#e2a378', iron_ingot: '#cbd5e1', diamond: '#38bdf8',
    stick: '#a16207', bone: '#f1f5f9', gunpowder: '#475569',
    iron_armor: '#cbd5e1', diamond_armor: '#38bdf8',
  };

  function getDropMat(id, def, blockMaterials) {
    if (def.kind === 'block' && blockMaterials.get(def.block)) return blockMaterials.get(def.block);
    if (!cachedMats.has(id)) {
      cachedMats.set(id, new THREE.MeshLambertMaterial({ color: itemColorMap[id] || '#facc15' }));
    }
    return cachedMats.get(id);
  }

  return {
    spawn(x, y, z, id, count, blockMaterials, itemDefs) {
      if (!itemDefs[id] || count <= 0) return;
      const def = itemDefs[id];
      const mat = getDropMat(id, def, blockMaterials);
      const mesh = new THREE.Mesh(dropGeo, mat);
      mesh.position.set(x, y + 0.35, z);
      scene.add(mesh);
      drops.push({
        id, count, mesh,
        pos: new THREE.Vector3(x, y + 0.35, z),
        vx: (Math.random() - 0.5) * 2.4,
        vy: 3.2 + Math.random() * 1.4,
        vz: (Math.random() - 0.5) * 2.4,
        age: 0,
      });
    },
    clear() {
      for (const d of drops) scene.remove(d.mesh);
      drops.length = 0;
    },
    update(dt, playerPos, floorHeightBelow, onPickup) {
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.age += dt;
        if (d.age > 90) {
          scene.remove(d.mesh);
          drops.splice(i, 1);
          continue;
        }

        const floorY = floorHeightBelow(Math.round(d.pos.x), d.pos.y, Math.round(d.pos.z)) - 0.3;
        d.vy -= 14 * dt;
        d.pos.x += d.vx * dt;
        d.pos.y += d.vy * dt;
        d.pos.z += d.vz * dt;
        d.vx *= 0.9;
        d.vz *= 0.9;
        if (d.pos.y < floorY) {
          d.pos.y = floorY;
          d.vy = 0;
        }

        const dx = playerPos.x - d.pos.x;
        const dy = (playerPos.y + 0.8) - d.pos.y;
        const dz = playerPos.z - d.pos.z;
        const dist = Math.hypot(dx, dy, dz);
        if (d.age > 0.25 && dist < 2.6) {
          const pull = Math.min(1, dt * 8.5);
          d.pos.x += dx * pull;
          d.pos.y += dy * pull;
          d.pos.z += dz * pull;
        }
        if (d.age > 0.25 && dist < 0.95) {
          if (onPickup(d.id, d.count)) {
            scene.remove(d.mesh);
            drops.splice(i, 1);
            continue;
          }
        }

        d.mesh.position.set(d.pos.x, d.pos.y + Math.sin(d.age * 4) * 0.08, d.pos.z);
        d.mesh.rotation.y += dt * 2.2;
      }
    },
  };
}

const BIOME_MAP_COLORS = {
  plains: '#4ea832',
  forest: '#256b2a',
  desert: '#e2c779',
  snow: '#e2e8f0',
  mountain: '#64748b',
};

export function createMinimap(canvasEl, getColumnInfo, seaLevel) {
  if (!canvasEl) return { update() {} };
  const ctx = canvasEl.getContext('2d');
  const size = canvasEl.width;
  const half = size / 2;
  const terrainCanvas = document.createElement('canvas');
  terrainCanvas.width = size;
  terrainCanvas.height = size;
  const tCtx = terrainCanvas.getContext('2d');
  let timer = 0;
  let lastPx = Infinity;
  let lastPz = Infinity;
  let lastSeed = null;

  return {
    update(dt, px, pz, yaw, worldSeed, bedSpawn, mobs) {
      timer += dt;
      if (timer < 0.22) return;
      timer = 0;

      const blockPerPx = 1;
      const cellPx = 4;
      const cells = size / cellPx;
      if (worldSeed !== lastSeed || Math.hypot(px - lastPx, pz - lastPz) >= 2) {
        lastPx = px;
        lastPz = pz;
        lastSeed = worldSeed;
        for (let gy = 0; gy < cells; gy++) {
          for (let gx = 0; gx < cells; gx++) {
            const wx = Math.round(px + (gx - cells / 2 + 0.5) * cellPx * blockPerPx);
            const wz = Math.round(pz + (gy - cells / 2 + 0.5) * cellPx * blockPerPx);
            const info = getColumnInfo(wx, wz, worldSeed);
            tCtx.fillStyle = info.h < seaLevel ? '#2563eb' : (BIOME_MAP_COLORS[info.biome] || '#4ea832');
            tCtx.fillRect(gx * cellPx, gy * cellPx, cellPx, cellPx);
          }
        }
      }
      ctx.drawImage(terrainCanvas, 0, 0);

      for (const m of mobs) {
        const mx = half + (m.pos.x - lastPx) / blockPerPx;
        const mz = half + (m.pos.z - lastPz) / blockPerPx;
        if (mx < 3 || mx > size - 3 || mz < 3 || mz > size - 3) continue;
        ctx.fillStyle = (m.kind === 'pig' || m.kind === 'cow') ? '#f9a8d4' : '#ef4444';
        ctx.fillRect(mx - 1.5, mz - 1.5, 3, 3);
      }

      if (bedSpawn) {
        let bx = (bedSpawn[0] - lastPx) / blockPerPx;
        let bz = (bedSpawn[2] - lastPz) / blockPerPx;
        const d = Math.hypot(bx, bz);
        if (d > half - 7) {
          bx = (bx / d) * (half - 7);
          bz = (bz / d) * (half - 7);
        }
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(half + bx, half + bz, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      ctx.save();
      ctx.translate(half, half);
      ctx.rotate(-yaw);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(4.5, 5);
      ctx.lineTo(0, 2.5);
      ctx.lineTo(-4.5, 5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
      ctx.fillRect(half - 7, 2, 14, 12);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('N', half, 11);
    },
  };
}

const WORLDS_KEY = 'voxel-survival-worlds-v13';
const LEGACY_KEY = 'voxel-survival-inf-v7';

export const WorldStore = {
  list() {
    let list = [];
    try {
      const raw = localStorage.getItem(WORLDS_KEY);
      if (raw) list = JSON.parse(raw);
    } catch {}
    if (!Array.isArray(list)) list = [];

    try {
      const legacyRaw = localStorage.getItem(LEGACY_KEY);
      if (legacyRaw && !list.some((w) => w.id === 'legacy-v7')) {
        const legacy = JSON.parse(legacyRaw);
        if (legacy?.sync?.seed) {
          list.unshift({
            id: 'legacy-v7',
            name: `기존 월드 (${legacy.sync.seed})`,
            seed: legacy.sync.seed,
            updatedAt: Date.now(),
            data: legacy,
          });
          localStorage.setItem(WORLDS_KEY, JSON.stringify(list));
          localStorage.removeItem(LEGACY_KEY);
        }
      }
    } catch {}
    return list.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  },
  save(worldId, name, payload) {
    const list = this.list();
    const id = worldId || `w-${Date.now()}`;
    const entry = {
      id,
      name: (name || `월드 #${payload.sync.seed}`).slice(0, 24),
      seed: payload.sync.seed,
      updatedAt: Date.now(),
      data: payload,
    };
    const idx = list.findIndex((w) => w.id === id);
    if (idx >= 0) list[idx] = entry;
    else list.unshift(entry);
    try {
      localStorage.setItem(WORLDS_KEY, JSON.stringify(list.slice(0, 8)));
      return id;
    } catch {
      return null;
    }
  },
  get(worldId) {
    return this.list().find((w) => w.id === worldId) || null;
  },
  remove(worldId) {
    const list = this.list().filter((w) => w.id !== worldId);
    try {
      localStorage.setItem(WORLDS_KEY, JSON.stringify(list));
      if (worldId === 'legacy-v7') localStorage.removeItem(LEGACY_KEY);
    } catch {}
  },
};
