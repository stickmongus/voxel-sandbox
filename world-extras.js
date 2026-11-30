// --- v13.2 Extras: Voxel Sky, 3D Dropped Items (cached materials + cave floor), Cached Minimap/Compass, Multi-World Store ---

export function createSkySystem(scene) {
  const skyGroup = new THREE.Group();
  scene.add(skyGroup);

  // Smooth Horizon-to-Zenith Gradient Sky Dome (v14)
  const skyUniforms = {
    topColor: { value: new THREE.Color('#2563eb') },
    bottomColor: { value: new THREE.Color('#bae6fd') },
  };
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(620, 16, 12),
    new THREE.ShaderMaterial({
      uniforms: skyUniforms,
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = position;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 bottomColor;
        varying vec3 vWorldPos;
        void main() {
          float h = clamp(normalize(vWorldPos).y * 1.45, 0.0, 1.0);
          gl_FragColor = vec4(mix(bottomColor, topColor, pow(h, 0.65)), 1.0);
        }
      `,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    })
  );
  skyGroup.add(skyDome);

  const dayTop = new THREE.Color('#2563eb');
  const dayBot = new THREE.Color('#bae6fd');
  const sunsetTop = new THREE.Color('#312e81');
  const sunsetBot = new THREE.Color('#fb923c');
  const nightTop = new THREE.Color('#020617');
  const nightBot = new THREE.Color('#0f172a');

  const sunMesh = new THREE.Mesh(
    new THREE.BoxGeometry(30, 30, 30),
    new THREE.MeshBasicMaterial({ color: '#fef08a', fog: false })
  );
  const moonMesh = new THREE.Mesh(
    new THREE.BoxGeometry(22, 22, 22),
    new THREE.MeshBasicMaterial({ color: '#e2e8f0', fog: false })
  );
  skyGroup.add(sunMesh, moonMesh);

  const starCount = 220;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.48;
    const r = 585;
    starPos[i * 3] = Math.cos(theta) * Math.sin(phi) * r;
    starPos[i * 3 + 1] = Math.cos(phi) * r + 10;
    starPos[i * 3 + 2] = Math.sin(theta) * Math.sin(phi) * r;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({ color: '#ffffff', size: 3.2, transparent: true, opacity: 0, fog: false });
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
    const oy = 64 + Math.random() * 6;
    mesh.position.set(ox, oy, oz);
    cloudGroup.add(mesh);
    clouds.push({ mesh, ox, oy, oz, speed: 1.1 + Math.random() * 0.7 });
  }
  scene.add(cloudGroup);

  // --- v20.0 Dynamic Biome Weather (Rain & Snow Particles) ---
  const weatherCount = 340;
  const wPos = new Float32Array(weatherCount * 3);
  const wVel = new Float32Array(weatherCount);
  for (let i = 0; i < weatherCount; i++) {
    wPos[i * 3] = (Math.random() - 0.5) * 34;
    wPos[i * 3 + 1] = Math.random() * 22;
    wPos[i * 3 + 2] = (Math.random() - 0.5) * 34;
    wVel[i] = 0.8 + Math.random() * 0.4;
  }
  const weatherGeo = new THREE.BufferGeometry();
  weatherGeo.setAttribute('position', new THREE.BufferAttribute(wPos, 3));
  const weatherMat = new THREE.PointsMaterial({ color: '#93c5fd', size: 0.22, transparent: true, opacity: 0.72, depthWrite: false });
  const weatherPoints = new THREE.Points(weatherGeo, weatherMat);
  weatherPoints.visible = false;
  scene.add(weatherPoints);

  const overcastTop = new THREE.Color('#475569');
  const overcastBot = new THREE.Color('#94a3b8');
  let weatherActive = false;
  let weatherTimer = 95 + Math.random() * 75;
  let weatherStrength = 0;

  return {
    update(dt, worldTime, px, pz, py = 28, biome = 'plains') {
      skyGroup.position.set(px, 24, pz);
      const ang = (worldTime - 0.05) * Math.PI * 2;
      const dist = 560;
      sunMesh.position.set(Math.cos(ang) * dist, Math.sin(ang) * dist, -28);
      moonMesh.position.set(-Math.cos(ang) * dist, -Math.sin(ang) * dist, 28);

      const nightAlpha = worldTime >= 0.52 && worldTime <= 0.94
        ? Math.min(1, Math.min((worldTime - 0.52) / 0.08, (0.94 - worldTime) / 0.08))
        : 0;
      if (worldTime < 0.45) {
        skyUniforms.topColor.value.copy(dayTop);
        skyUniforms.bottomColor.value.copy(dayBot);
      } else if (worldTime < 0.55) {
        const t = (worldTime - 0.45) / 0.1;
        skyUniforms.topColor.value.copy(dayTop).lerp(sunsetTop, t);
        skyUniforms.bottomColor.value.copy(dayBot).lerp(sunsetBot, t);
      } else if (worldTime < 0.92) {
        skyUniforms.topColor.value.copy(nightTop);
        skyUniforms.bottomColor.value.copy(nightBot);
      } else {
        const t = (worldTime - 0.92) / 0.08;
        skyUniforms.topColor.value.copy(nightTop).lerp(dayTop, t);
        skyUniforms.bottomColor.value.copy(nightBot).lerp(dayBot, t);
      }

      starMat.opacity = nightAlpha * 0.92;
      cloudMat.color.set(nightAlpha > 0.5 ? '#475569' : '#ffffff');
      cloudMat.opacity = nightAlpha > 0.5 ? 0.32 : 0.82;

      // Weather cycle & biome-aware precipitation
      weatherTimer -= dt;
      if (weatherTimer <= 0) {
        weatherActive = !weatherActive;
        weatherTimer = weatherActive ? (45 + Math.random() * 35) : (120 + Math.random() * 80);
      }
      const isDry = biome === 'desert';
      const isSnow = biome === 'snow' || biome === 'taiga';
      const targetW = (weatherActive && !isDry) ? 1 : 0;
      weatherStrength += (targetW - weatherStrength) * Math.min(1, dt * 0.8);

      if (weatherStrength > 0.04) {
        skyUniforms.topColor.value.lerp(overcastTop, weatherStrength * 0.45);
        skyUniforms.bottomColor.value.lerp(overcastBot, weatherStrength * 0.45);
        weatherPoints.visible = true;
        weatherPoints.position.set(px, py - 4, pz);
        weatherMat.color.set(isSnow ? '#f8fafc' : '#93c5fd');
        weatherMat.size = isSnow ? 0.34 : 0.22;
        weatherMat.opacity = weatherStrength * (isSnow ? 0.85 : 0.65);
        const fallSpeed = isSnow ? 3.2 : 16.5;
        const drift = isSnow ? 1.1 : 0.4;
        const posAttr = weatherGeo.attributes.position;
        for (let i = 0; i < weatherCount; i++) {
          let y = posAttr.array[i * 3 + 1] - fallSpeed * wVel[i] * dt;
          let x = posAttr.array[i * 3] + Math.sin(worldTime * 80 + i) * drift * dt;
          if (y < 0) {
            y = 20 + Math.random() * 4;
            x = (Math.random() - 0.5) * 34;
            posAttr.array[i * 3 + 2] = (Math.random() - 0.5) * 34;
          }
          posAttr.array[i * 3] = x;
          posAttr.array[i * 3 + 1] = y;
        }
        posAttr.needsUpdate = true;
      } else {
        weatherPoints.visible = false;
      }

      if (cloudGroup.visible) {
        for (const c of clouds) {
          c.ox += c.speed * dt;
          if (c.ox > 110) c.ox -= 220;
          c.mesh.position.set(px + c.ox, c.oy, pz + c.oz);
        }
      }
    },
    setCloudsVisible(v) {
      cloudGroup.visible = Boolean(v);
    },
    getWeather() {
      return weatherActive ? 'precip' : 'clear';
    },
  };
}

export function createDropSystem(scene) {
  const drops = [];
  const dropBlockGeo = new THREE.BoxGeometry(0.32, 0.32, 0.32);
  const dropFlatGeo = new THREE.PlaneGeometry(0.38, 0.38);
  const cachedMats = new Map();

  function getDropMat(id, def, blockMaterials, itemTextures) {
    if (def.kind === 'block' && blockMaterials.get(def.block)) return blockMaterials.get(def.block);
    if (!cachedMats.has(id)) {
      const tex = itemTextures?.get(id);
      if (tex) {
        cachedMats.set(id, new THREE.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }));
      } else {
        cachedMats.set(id, new THREE.MeshLambertMaterial({ color: '#facc15' }));
      }
    }
    return cachedMats.get(id);
  }

  return {
    spawn(x, y, z, id, count, blockMaterials, itemDefs, itemTextures) {
      if (!itemDefs[id] || count <= 0) return;
      const def = itemDefs[id];
      const mat = getDropMat(id, def, blockMaterials, itemTextures);
      const mesh = new THREE.Mesh(def.kind === 'block' ? dropBlockGeo : dropFlatGeo, mat);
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
    update(dt, playerPos, floorHeightBelow, isSolidBlock, onPickup) {
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.age += dt;
        if (d.age > 90) {
          scene.remove(d.mesh);
          drops.splice(i, 1);
          continue;
        }

        d.vy -= 14 * dt;
        const nx = d.pos.x + d.vx * dt;
        const nz = d.pos.z + d.vz * dt;
        const curY = Math.round(d.pos.y);
        if (!isSolidBlock(Math.round(nx), curY, Math.round(d.pos.z))) d.pos.x = nx;
        else d.vx = 0;
        if (!isSolidBlock(Math.round(d.pos.x), curY, Math.round(nz))) d.pos.z = nz;
        else d.vz = 0;

        // Check floor strictly below the drop center so it never snaps up onto adjacent/overhead blocks
        const floorY = floorHeightBelow(Math.round(d.pos.x), d.pos.y - 1.05, Math.round(d.pos.z)) - 0.28;
        const nextY = d.pos.y + d.vy * dt;
        if (d.vy > 0 && isSolidBlock(Math.round(d.pos.x), Math.round(nextY + 0.16), Math.round(d.pos.z))) {
          d.vy = 0;
        } else {
          d.pos.y = nextY;
        }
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
    update(dt, px, pz, yaw, worldSeed, bedSpawn, mobs, waypoints = [], deathPos = null) {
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
        const hGrid = new Int16Array(cells * cells);
        const bGrid = new Array(cells * cells);
        for (let gy = 0; gy < cells; gy++) {
          for (let gx = 0; gx < cells; gx++) {
            const wx = Math.round(px + (gx - cells / 2 + 0.5) * cellPx * blockPerPx);
            const wz = Math.round(pz + (gy - cells / 2 + 0.5) * cellPx * blockPerPx);
            const info = getColumnInfo(wx, wz, worldSeed);
            hGrid[gy * cells + gx] = info.h;
            bGrid[gy * cells + gx] = info.biome;
          }
        }
        for (let gy = 0; gy < cells; gy++) {
          for (let gx = 0; gx < cells; gx++) {
            const idx = gy * cells + gx;
            const h = hGrid[idx];
            if (h < seaLevel) {
              const depth = Math.min(1, (seaLevel - h) / 6);
              tCtx.fillStyle = depth > 0.5 ? '#1d4ed8' : '#3b82f6';
            } else {
              const hNW = (gx > 0 && gy > 0) ? hGrid[(gy - 1) * cells + (gx - 1)] : h;
              const dh = Math.max(-2, Math.min(2, h - hNW));
              const hex = BIOME_MAP_COLORS[bGrid[idx]] || '#4ea832';
              const r = parseInt(hex.slice(1, 3), 16);
              const g = parseInt(hex.slice(3, 5), 16);
              const b = parseInt(hex.slice(5, 7), 16);
              const mul = 1 + dh * 0.11;
              tCtx.fillStyle = `rgb(${Math.min(255, Math.max(0, Math.round(r * mul)))},${Math.min(255, Math.max(0, Math.round(g * mul)))},${Math.min(255, Math.max(0, Math.round(b * mul)))})`;
            }
            tCtx.fillRect(gx * cellPx, gy * cellPx, cellPx, cellPx);
          }
        }
      }
      ctx.drawImage(terrainCanvas, 0, 0);

      for (const m of mobs) {
        const mx = half + (m.pos.x - lastPx) / blockPerPx;
        const mz = half + (m.pos.z - lastPz) / blockPerPx;
        if (mx < 3 || mx > size - 3 || mz < 3 || mz > size - 3) continue;
        ctx.fillStyle = m.kind === 'villager' ? '#10b981' : m.kind === 'sheep' ? '#f8fafc' : (m.kind === 'pig' || m.kind === 'cow') ? '#f9a8d4' : '#ef4444';
        ctx.fillRect(mx - 1.5, mz - 1.5, 3, 3);
      }

      if (Array.isArray(waypoints)) {
        for (const wp of waypoints) {
          let wxp = (wp.x - lastPx) / blockPerPx;
          let wzp = (wp.z - lastPz) / blockPerPx;
          const wd = Math.hypot(wxp, wzp);
          if (wd > half - 7) { wxp = (wxp / wd) * (half - 7); wzp = (wzp / wd) * (half - 7); }
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.moveTo(half + wxp, half + wzp - 4.5);
          ctx.lineTo(half + wxp + 4, half + wzp);
          ctx.lineTo(half + wxp, half + wzp + 4.5);
          ctx.lineTo(half + wxp - 4, half + wzp);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      }
      if (deathPos) {
        let dxp = (deathPos[0] - lastPx) / blockPerPx;
        let dzp = (deathPos[2] - lastPz) / blockPerPx;
        const dd = Math.hypot(dxp, dzp);
        if (dd > half - 7) { dxp = (dxp / dd) * (half - 7); dzp = (dzp / dd) * (half - 7); }
        const cxm = half + dxp, czm = half + dzp;
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cxm - 3.5, czm - 3.5); ctx.lineTo(cxm + 3.5, czm + 3.5);
        ctx.moveTo(cxm + 3.5, czm - 3.5); ctx.lineTo(cxm - 3.5, czm + 3.5);
        ctx.stroke();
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
