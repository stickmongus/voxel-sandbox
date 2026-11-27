// --- Procedural 16x16 Pixel Art Textures ---
export function createBlockTexture(id, def) {
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 16;
  const ctx = c.getContext('2d');
  ctx.fillStyle = def.base;
  ctx.fillRect(0, 0, 16, 16);

  if (id === 'furnace') {
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, 0, 16, 2); ctx.fillRect(0, 14, 16, 2);
    ctx.fillRect(0, 0, 2, 16); ctx.fillRect(14, 0, 2, 16);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(3, 3, 10, 4);
    ctx.fillRect(4, 9, 8, 5);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(5, 10, 6, 3);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(6, 11, 4, 2);
  } else if (id === 'chest') {
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, 0, 16, 2); ctx.fillRect(0, 14, 16, 2);
    ctx.fillRect(0, 0, 2, 16); ctx.fillRect(14, 0, 2, 16);
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 6, 16, 2);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(6, 5, 4, 4);
  } else if (id === 'bed') {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 16, 5);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(1, 4, 14, 1);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(0, 5, 16, 9);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(0, 12, 16, 2);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, 14, 16, 2);
  } else if (id === 'glass') {
    ctx.clearRect(0, 0, 16, 16);
    ctx.fillStyle = 'rgba(186, 230, 253, 0.35)';
    ctx.fillRect(1, 1, 14, 14);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(0, 0, 16, 1); ctx.fillRect(0, 15, 16, 1);
    ctx.fillRect(0, 0, 1, 16); ctx.fillRect(15, 0, 1, 16);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(3, 3, 3, 1); ctx.fillRect(3, 4, 1, 2);
    ctx.fillRect(10, 10, 3, 1); ctx.fillRect(12, 8, 1, 2);
  } else if (id === 'torch') {
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, 0, 16, 2); ctx.fillRect(0, 14, 16, 2);
    ctx.fillRect(0, 0, 2, 16); ctx.fillRect(14, 0, 2, 16);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(2, 2, 12, 12);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(4, 4, 8, 8);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(6, 6, 4, 4);
  } else if (id === 'birch_log') {
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        if ((y % 4 === 1 && x > 1 && x < 7) || (y % 5 === 3 && x > 8 && x < 14)) {
          ctx.fillStyle = def.accent;
          ctx.fillRect(x, y, 2, 1);
        }
      }
    }
  } else if (id === 'cactus') {
    for (let x = 0; x < 16; x += 4) {
      ctx.fillStyle = def.accent;
      ctx.fillRect(x, 0, 1, 16);
    }
    ctx.fillStyle = '#0f291e';
    for (let y = 2; y < 15; y += 4) {
      ctx.fillRect(2, y, 1, 1);
      ctx.fillRect(10, y + 1, 1, 1);
    }
  } else {
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        if (def.ore) {
          const spot = ((x * 19 + y * 31) ^ (x * 7)) % 11;
          if (spot === 0 || (spot === 1 && x > 2 && x < 13 && y > 2 && y < 13)) {
            ctx.fillStyle = def.accent;
            ctx.fillRect(x, y, 2, 2);
          }
        } else if (id === 'plank') {
          if (y % 4 === 0 || (x === 8 && y % 8 < 4) || (x === 3 && y % 8 >= 4)) {
            ctx.fillStyle = def.accent;
            ctx.fillRect(x, y, 1, 1);
          }
        } else if (id === 'log') {
          if (x % 3 === 0 || (x % 5 === 1 && y % 4 === 0)) {
            ctx.fillStyle = def.accent;
            ctx.fillRect(x, y, 1, 1);
          }
        } else if (id === 'water') {
          if ((x + y * 2) % 6 === 0) {
            ctx.fillStyle = def.accent;
            ctx.fillRect(x, y, 2, 1);
          }
        } else {
          const n = ((x * 37 + y * 17) ^ (x * 13)) % 7;
          if (n === 0 || n === 3) {
            ctx.fillStyle = def.accent;
            ctx.fillRect(x, y, 1, 1);
          }
        }
      }
    }
    if (id === 'grass') {
      ctx.fillStyle = '#65c445';
      for (let x = 0; x < 16; x += 3) ctx.fillRect(x, (x * 5) % 14, 1, 2);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  return { texture: tex, dataUrl: c.toDataURL() };
}

export function createMobMesh(kind) {
  const g = new THREE.Group();
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#0f172a' });

  if (kind === 'zombie') {
    const skin = new THREE.MeshLambertMaterial({ color: '#4d8b31' });
    const shirt = new THREE.MeshLambertMaterial({ color: '#0284c7' });
    const pants = new THREE.MeshLambertMaterial({ color: '#3b2f63' });
    const legGeo = new THREE.BoxGeometry(0.24, 0.65, 0.24);
    const lLeg = new THREE.Mesh(legGeo, pants); lLeg.position.set(-0.14, 0.325, 0);
    const rLeg = new THREE.Mesh(legGeo, pants); rLeg.position.set(0.14, 0.325, 0);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.66, 0.28), shirt); body.position.set(0, 0.98, 0);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 0.48), skin); head.position.set(0, 1.56, 0);
    const lEye = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.02), eyeMat); lEye.position.set(-0.1, 1.58, -0.25);
    const rEye = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.02), eyeMat); rEye.position.set(0.1, 1.58, -0.25);
    const armGeo = new THREE.BoxGeometry(0.18, 0.2, 0.62);
    const lArm = new THREE.Mesh(armGeo, skin); lArm.position.set(-0.37, 1.15, -0.25);
    const rArm = new THREE.Mesh(armGeo, skin); rArm.position.set(0.37, 1.15, -0.25);
    g.add(lLeg, rLeg, body, head, lEye, rEye, lArm, rArm);
  } else if (kind === 'skeleton') {
    const bone = new THREE.MeshLambertMaterial({ color: '#e2e8f0' });
    const bowMat = new THREE.MeshLambertMaterial({ color: '#78350f' });
    const legGeo = new THREE.BoxGeometry(0.14, 0.7, 0.14);
    const lLeg = new THREE.Mesh(legGeo, bone); lLeg.position.set(-0.13, 0.35, 0);
    const rLeg = new THREE.Mesh(legGeo, bone); rLeg.position.set(0.13, 0.35, 0);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.64, 0.22), bone); body.position.set(0, 1.0, 0);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.46), bone); head.position.set(0, 1.58, 0);
    const lEye = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.08, 0.02), eyeMat); lEye.position.set(-0.1, 1.58, -0.24);
    const rEye = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.08, 0.02), eyeMat); rEye.position.set(0.1, 1.58, -0.24);
    const armGeo = new THREE.BoxGeometry(0.12, 0.14, 0.56);
    const lArm = new THREE.Mesh(armGeo, bone); lArm.position.set(-0.32, 1.15, -0.22);
    const rArm = new THREE.Mesh(armGeo, bone); rArm.position.set(0.32, 1.15, -0.22);
    const bow = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.62, 0.08), bowMat); bow.position.set(0.34, 1.18, -0.52);
    g.add(lLeg, rLeg, body, head, lEye, rEye, lArm, rArm, bow);
  } else if (kind === 'pig') {
    const pink = new THREE.MeshLambertMaterial({ color: '#f9a8d4' });
    const snoutMat = new THREE.MeshLambertMaterial({ color: '#f472b6' });
    const legGeo = new THREE.BoxGeometry(0.18, 0.32, 0.18);
    for (const [lx, lz] of [[-0.2, -0.28], [0.2, -0.28], [-0.2, 0.28], [0.2, 0.28]]) {
      const leg = new THREE.Mesh(legGeo, pink); leg.position.set(lx, 0.16, lz); g.add(leg);
    }
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.5, 0.9), pink); body.position.set(0, 0.52, 0);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.42, 0.42), pink); head.position.set(0, 0.65, -0.56);
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.12), snoutMat); snout.position.set(0, 0.58, -0.8);
    const lEye = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.02), eyeMat); lEye.position.set(-0.12, 0.72, -0.78);
    const rEye = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.02), eyeMat); rEye.position.set(0.12, 0.72, -0.78);
    g.add(body, head, snout, lEye, rEye);
  } else {
    const brown = new THREE.MeshLambertMaterial({ color: '#6b4423' });
    const spot = new THREE.MeshLambertMaterial({ color: '#e2e8f0' });
    const legGeo = new THREE.BoxGeometry(0.2, 0.45, 0.2);
    for (const [lx, lz] of [[-0.24, -0.36], [0.24, -0.36], [-0.24, 0.36], [0.24, 0.36]]) {
      const leg = new THREE.Mesh(legGeo, brown); leg.position.set(lx, 0.225, lz); g.add(leg);
    }
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.62, 1.12), brown); body.position.set(0, 0.74, 0);
    const patch = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.3, 0.42), spot); patch.position.set(0, 0.8, 0.12);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.46), brown); head.position.set(0, 0.94, -0.68);
    const lEye = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.02), eyeMat); lEye.position.set(-0.14, 1.0, -0.92);
    const rEye = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.02), eyeMat); rEye.position.set(0.14, 1.0, -0.92);
    g.add(body, patch, head, lEye, rEye);
  }
  return g;
}
