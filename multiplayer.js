// PeerJS P2P Multiplayer Manager (v5: Seed + Edits + Time + Mobs + Held Tool + Chest sync)
const ROOM_PREFIX = 'stick-voxel-surv-';
const AVATAR_COLORS = ['#38bdf8', '#f472b6', '#4ade80', '#fb923c', '#a78bfa', '#facc15', '#2dd4bf'];
const PEER_OPTIONS = {
  config: {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:stun2.l.google.com:19302' },
    ],
  },
};

const HELD_COLORS = {
  wood_pick: '#a67c52',
  stone_pick: '#94a3b8',
  iron_pick: '#e2e8f0',
  diamond_pick: '#38bdf8',
  wood_sword: '#a67c52',
  stone_sword: '#94a3b8',
  iron_sword: '#e2e8f0',
  diamond_sword: '#38bdf8',
  wood_hoe: '#a67c52',
  stone_hoe: '#94a3b8',
  bow: '#92400e',
  torch: '#facc15',
  furnace: '#64748b',
  chest: '#b45309',
  bed: '#ef4444',
  plank: '#c4935a',
  log: '#6b4423',
  birch_log: '#e2e8f0',
  stone: '#7c8594',
  stone_bricks: '#7c8594',
  bricks: '#b4533c',
  bookshelf: '#92400e',
  glowstone: '#fde047',
  pumpkin: '#ea580c',
  jack_o_lantern: '#f59e0b',
  gravel: '#8c8a85',
  dirt: '#8b5a2b',
  farmland: '#6b4423',
  sand: '#e2c779',
  snow: '#f1f5f9',
  glass: '#bae6fd',
  ladder: '#b07d48',
  door_closed: '#9a6838',
  wood_slab: '#c4935a',
  stone_slab: '#8c94a0',
  wood_stairs: '#c4935a',
  stone_stairs: '#8c94a0',
  wheat: '#eab308',
  bread: '#d97706',
  wood_axe: '#a67c52',
  stone_axe: '#94a3b8',
  iron_axe: '#e2e8f0',
  diamond_axe: '#38bdf8',
  wood_shovel: '#a67c52',
  stone_shovel: '#94a3b8',
  iron_shovel: '#e2e8f0',
  diamond_shovel: '#38bdf8',
  shield: '#cbd5e1',
  boat: '#a16207',
  wool: '#f8fafc',
  obsidian: '#3b2667',
  emerald: '#10b981',
};

function pickColor(seed) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function createNameTagSprite(name) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
  ctx.fillRect(12, 10, 232, 44);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(name.slice(0, 14), 128, 33);

  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.9, 0.48, 1);
  sprite.position.set(0, 2.2, 0);
  return sprite;
}

export function createPlayerAvatar(name, colorHex) {
  const root = new THREE.Group();
  const skinMat = new THREE.MeshLambertMaterial({ color: '#f3c69f' });
  const shirtMat = new THREE.MeshLambertMaterial({ color: colorHex });
  const pantsMat = new THREE.MeshLambertMaterial({ color: '#334155' });
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#0f172a' });

  const legGeo = new THREE.BoxGeometry(0.24, 0.65, 0.24);
  const leftLeg = new THREE.Mesh(legGeo, pantsMat);
  leftLeg.position.set(-0.14, 0.325, 0);
  const rightLeg = new THREE.Mesh(legGeo, pantsMat);
  rightLeg.position.set(0.14, 0.325, 0);

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.66, 0.28), shirtMat);
  body.position.set(0, 0.98, 0);

  const armGeo = new THREE.BoxGeometry(0.18, 0.62, 0.22);
  const leftArm = new THREE.Mesh(armGeo, shirtMat);
  leftArm.position.set(-0.37, 0.98, 0);

  const rightArmGroup = new THREE.Group();
  rightArmGroup.position.set(0.37, 1.24, 0);
  const rightArm = new THREE.Mesh(armGeo, shirtMat);
  rightArm.position.set(0, -0.26, 0);
  rightArmGroup.add(rightArm);

  const heldItemMat = new THREE.MeshLambertMaterial({ color: '#c4935a' });
  const heldItemMesh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.22), heldItemMat);
  heldItemMesh.position.set(0, -0.52, -0.18);
  heldItemMesh.visible = false;
  rightArmGroup.add(heldItemMesh);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.56, 0);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 0.48), skinMat);
  headGroup.add(head);

  const eyeGeo = new THREE.BoxGeometry(0.07, 0.07, 0.02);
  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.position.set(-0.1, 0.04, -0.245);
  const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
  rightEye.position.set(0.1, 0.04, -0.245);
  headGroup.add(leftEye, rightEye);

  const tag = createNameTagSprite(name);
  root.add(leftLeg, rightLeg, body, leftArm, rightArmGroup, headGroup, tag);
  root.userData = { headGroup, tag, rightArmGroup, heldItemMesh, heldItemMat, leftLeg, rightLeg, leftArm, body, shirtMat };
  return root;
}

export class MultiplayerManager {
  constructor({
    scene,
    getWorldSyncData,
    applyWorldSyncData,
    onRemoteBlockAdd,
    onRemoteBlockRemove,
    onTimeSync,
    onMobsSync,
    onRemoteMobHit,
    onRemoteChestSync,
    onRemoteTntIgnite,
    onRemoteItemDrop,
    onChat,
    onStatusChange,
  }) {
    this.scene = scene;
    this.getWorldSyncData = getWorldSyncData;
    this.applyWorldSyncData = applyWorldSyncData;
    this.onRemoteBlockAdd = onRemoteBlockAdd;
    this.onRemoteBlockRemove = onRemoteBlockRemove;
    this.onTimeSync = onTimeSync;
    this.onMobsSync = onMobsSync;
    this.onRemoteMobHit = onRemoteMobHit;
    this.onRemoteChestSync = onRemoteChestSync;
    this.onRemoteTntIgnite = onRemoteTntIgnite;
    this.onRemoteItemDrop = onRemoteItemDrop;
    this.onChat = onChat;
    this.onStatusChange = onStatusChange;

    this.peer = null;
    this.role = null;
    this.connected = false;
    this.roomCode = null;
    this.nickname = `Steve_${Math.floor(100 + Math.random() * 900)}`;
    this.connections = new Map();
    this.remotePlayers = new Map();
    this.lastSendTime = 0;
    this.lastMobSyncTime = 0;
    this.lastTimeSyncTime = 0;
    this._joinTimer = null;
  }

  get isConnected() {
    return Boolean(this.connected && this.peer && !this.peer.destroyed && this.role);
  }

  get isHost() {
    return this.isConnected && this.role === 'host';
  }

  get isGuest() {
    return this.isConnected && this.role === 'guest';
  }

  get playerCount() {
    return 1 + this.remotePlayers.size;
  }

  setNickname(name) {
    const clean = (name || '').trim().slice(0, 16);
    if (clean) this.nickname = clean;
  }

  hostRoom(onError, retryCount = 0) {
    if (typeof window.Peer === 'undefined') {
      onError?.('PeerJS 라이브러리를 불러오지 못했습니다.');
      return;
    }
    this.disconnect();
    const code = String(Math.floor(1000 + Math.random() * 9000));
    this.role = 'host';
    this.connected = false;
    this.roomCode = code;
    this.peer = new window.Peer(ROOM_PREFIX + code, PEER_OPTIONS);

    this.peer.on('open', () => {
      this.connected = true;
      this.onStatusChange?.({ connected: true, role: 'host', roomCode: code, count: this.playerCount });
      this.onChat?.({ system: true, text: `서바이벌 방(${code})을 열었습니다!` });
    });

    this.peer.on('connection', (conn) => this._setupConnection(conn, onError));
    this.peer.on('error', (err) => {
      if (err?.type === 'unavailable-id' && retryCount < 3) {
        this.hostRoom(onError, retryCount + 1);
        return;
      }
      onError?.(`연결 오류: ${err.type || err.message}`);
      if (!this.connected) this.disconnect();
    });
  }

  joinRoom(codeInput, onError) {
    if (typeof window.Peer === 'undefined') {
      onError?.('PeerJS 라이브러리를 불러오지 못했습니다.');
      return;
    }
    const code = (codeInput || '').trim().replace(/[^0-9A-Za-z]/g, '');
    if (!code) {
      onError?.('방 코드를 입력해 주세요.');
      return;
    }

    this.disconnect();
    this.role = 'guest';
    this.connected = false;
    this.roomCode = code;
    this.peer = new window.Peer(PEER_OPTIONS);

    this._joinTimer = setTimeout(() => {
      if (!this.connected && this.role === 'guest') {
        onError?.(`방(${code}) 연결 시간이 초과되었습니다. 방 코드와 호스트 상태를 확인해 주세요.`);
        this.disconnect();
      }
    }, 12000);

    this.peer.on('open', () => {
      const conn = this.peer.connect(ROOM_PREFIX + code, { reliable: true });
      this._setupConnection(conn, onError);
    });

    this.peer.on('error', (err) => {
      const msg = err?.type === 'peer-unavailable'
        ? `방(${code})을 찾을 수 없습니다. 방 코드를 다시 확인해 주세요.`
        : `방(${code}) 연결 실패: ${err.type || err.message}`;
      onError?.(msg);
      this.disconnect();
    });
  }

  _setupConnection(conn, onError) {
    conn.on('open', () => {
      if (this._joinTimer) {
        clearTimeout(this._joinTimer);
        this._joinTimer = null;
      }
      this.connections.set(conn.peer, conn);
      if (this.role === 'guest') this.connected = true;
      conn.send({
        type: 'hello',
        id: this.peer.id,
        name: this.nickname,
        color: pickColor(this.peer.id),
      });

      if (this.role === 'host') {
        conn.send({ type: 'world_sync', data: this.getWorldSyncData() });
        for (const [id, rp] of this.remotePlayers.entries()) {
          conn.send({
            type: 'player_join',
            id,
            name: rp.name,
            color: rp.color,
            pos: rp.targetPos.toArray(),
            yaw: rp.targetYaw,
            pitch: rp.targetPitch,
            held: rp.heldId || null,
          });
        }
      } else {
        this.onStatusChange?.({ connected: true, role: 'guest', roomCode: this.roomCode, count: this.playerCount });
        this.onChat?.({ system: true, text: `방(${this.roomCode})에 참가했습니다!` });
      }
    });

    conn.on('data', (msg) => this._handleMessage(conn, msg));

    conn.on('close', () => {
      const currentRole = this.role;
      this.connections.delete(conn.peer);
      const left = this.remotePlayers.get(conn.peer);
      this._removeRemotePlayer(conn.peer);
      if (!currentRole) return;

      if (currentRole === 'host') {
        this._broadcast({ type: 'player_leave', id: conn.peer }, conn.peer);
        if (left) this.onChat?.({ system: true, text: `${left.name} 님이 나갔습니다.` });
        this.onStatusChange?.({ connected: true, role: 'host', roomCode: this.roomCode, count: this.playerCount });
      } else {
        this.onChat?.({ system: true, text: '호스트와의 연결이 종료되었습니다.' });
        this.disconnect();
      }
    });

    conn.on('error', (err) => onError?.(`통신 오류: ${err.message || err}`));
  }

  _handleMessage(conn, msg) {
    if (!msg || typeof msg !== 'object') return;
    switch (msg.type) {
      case 'hello': {
        this._upsertRemotePlayer(msg.id, msg.name, msg.color);
        this.onChat?.({ system: true, text: `${msg.name} 님이 입장했습니다.` });
        this.onStatusChange?.({ connected: true, role: this.role, roomCode: this.roomCode, count: this.playerCount });
        if (this.role === 'host') {
          this._broadcast(
            { type: 'player_join', id: msg.id, name: msg.name, color: msg.color, pos: [0, 26, 0], yaw: 0, pitch: 0 },
            conn.peer
          );
        }
        break;
      }
      case 'player_join': {
        if (msg.id === this.peer?.id) return;
        this._upsertRemotePlayer(msg.id, msg.name, msg.color, msg.pos, msg.yaw, msg.pitch, msg.held);
        this.onStatusChange?.({ connected: true, role: this.role, roomCode: this.roomCode, count: this.playerCount });
        break;
      }
      case 'player_leave': {
        const left = this.remotePlayers.get(msg.id);
        this._removeRemotePlayer(msg.id);
        if (left) this.onChat?.({ system: true, text: `${left.name} 님이 나갔습니다.` });
        this.onStatusChange?.({ connected: true, role: this.role, roomCode: this.roomCode, count: this.playerCount });
        break;
      }
      case 'world_sync':
        if (msg.data) this.applyWorldSyncData(msg.data);
        break;
      case 'block_add':
        this.onRemoteBlockAdd?.(msg.x, msg.y, msg.z, msg.blockType);
        if (this.role === 'host') this._broadcast(msg, conn.peer);
        break;
      case 'block_remove':
        this.onRemoteBlockRemove?.(msg.x, msg.y, msg.z);
        if (this.role === 'host') this._broadcast(msg, conn.peer);
        break;
      case 'time_sync':
        this.onTimeSync?.(msg.worldTime, msg.dayCount);
        if (this.role === 'host') this._broadcast(msg, conn.peer);
        break;
      case 'mobs_sync':
        if (this.role === 'guest') this.onMobsSync?.(msg.mobs || []);
        break;
      case 'mob_hit':
        if (this.role === 'host') this.onRemoteMobHit?.(msg.mobId, msg.dmg);
        break;
      case 'chest_sync':
        this.onRemoteChestSync?.(msg.key, msg.slots);
        if (this.role === 'host') this._broadcast(msg, conn.peer);
        break;
      case 'tnt_ignite':
        this.onRemoteTntIgnite?.(msg.x, msg.y, msg.z);
        if (this.role === 'host') this._broadcast(msg, conn.peer);
        break;
      case 'item_drop':
        this.onRemoteItemDrop?.(msg.x, msg.y, msg.z, msg.id, msg.count);
        if (this.role === 'host') this._broadcast(msg, conn.peer);
        break;
      case 'player_state': {
        if (msg.id === this.peer?.id) return;
        const rp = this.remotePlayers.get(msg.id);
        if (rp) {
          rp.targetPos.set(msg.x, msg.y, msg.z);
          rp.targetYaw = msg.yaw;
          rp.targetPitch = msg.pitch;
          if (msg.held !== rp.heldId) {
            rp.heldId = msg.held || null;
            this._updateRemoteHeld(rp);
          }
        }
        if (this.role === 'host') this._broadcast(msg, conn.peer);
        break;
      }
      case 'chat':
        this.onChat?.({ name: msg.name, text: msg.text });
        if (this.role === 'host') this._broadcast(msg, conn.peer);
        break;
    }
  }

  _updateRemoteHeld(rp) {
    const { heldItemMesh, heldItemMat, rightArmGroup } = rp.mesh.userData;
    if (!heldItemMesh) return;
    if (!rp.heldId) {
      heldItemMesh.visible = false;
      if (rightArmGroup) rightArmGroup.rotation.x = 0;
      return;
    }
    heldItemMesh.visible = true;
    const isTool = rp.heldId.includes('_pick') || rp.heldId.includes('_sword') || rp.heldId.includes('_hoe') || rp.heldId.includes('_axe') || rp.heldId.includes('_shovel') || rp.heldId === 'bow';
    if (rp.heldId === 'shield') {
      heldItemMesh.scale.set(1.15, 1.55, 0.32);
    } else {
      heldItemMesh.scale.set(isTool ? 0.45 : 1, isTool ? 2.1 : 1, isTool ? 0.45 : 1);
    }
    heldItemMat.color.set(HELD_COLORS[rp.heldId] || '#facc15');
    if (rightArmGroup) rightArmGroup.rotation.x = -0.45;
  }

  _upsertRemotePlayer(id, name, color, pos = [0, 26, 0], yaw = 0, pitch = 0, held = null) {
    if (this.remotePlayers.has(id)) return;
    const mesh = createPlayerAvatar(name || 'Player', color || pickColor(id));
    mesh.position.set(pos[0], pos[1], pos[2]);
    this.scene.add(mesh);
    const rp = {
      name: name || 'Player',
      color: color || pickColor(id),
      mesh,
      targetPos: new THREE.Vector3(pos[0], pos[1], pos[2]),
      targetYaw: yaw,
      targetPitch: pitch,
      heldId: held || null,
    };
    this._updateRemoteHeld(rp);
    this.remotePlayers.set(id, rp);
  }

  _removeRemotePlayer(id) {
    const rp = this.remotePlayers.get(id);
    if (!rp) return;
    this.scene.remove(rp.mesh);
    this.remotePlayers.delete(id);
  }

  _broadcast(payload, excludePeerId = null) {
    for (const [peerId, conn] of this.connections.entries()) {
      if (peerId !== excludePeerId && conn.open) conn.send(payload);
    }
  }

  sendBlockAdd(x, y, z, blockType) {
    if (this.isConnected) this._broadcast({ type: 'block_add', x, y, z, blockType });
  }

  sendBlockRemove(x, y, z) {
    if (this.isConnected) this._broadcast({ type: 'block_remove', x, y, z });
  }

  sendWorldSync() {
    if (this.isHost) {
      this._broadcast({ type: 'world_sync', data: this.getWorldSyncData() });
    }
  }

  sendTimeSync(worldTime, dayCount, nowMs = performance.now(), force = false) {
    if (!this.isConnected) return;
    if (!force && (!this.isHost || nowMs - this.lastTimeSyncTime < 2000)) return;
    this.lastTimeSyncTime = nowMs;
    this._broadcast({
      type: 'time_sync',
      worldTime: Number(worldTime.toFixed(4)),
      dayCount,
    });
  }

  sendMobsSync(mobsList, nowMs) {
    if (!this.isHost || this.connections.size === 0 || nowMs - this.lastMobSyncTime < 125) return;
    this.lastMobSyncTime = nowMs;
    const compact = mobsList.map((m) => ({
      id: m.id,
      kind: m.kind,
      x: Number(m.pos.x.toFixed(2)),
      y: Number(m.pos.y.toFixed(2)),
      z: Number(m.pos.z.toFixed(2)),
      yaw: Number((m.mesh?.rotation.y || 0).toFixed(2)),
      hp: m.hp,
    }));
    this._broadcast({ type: 'mobs_sync', mobs: compact });
  }

  sendMobHit(mobId, dmg) {
    if (this.isGuest) {
      this._broadcast({ type: 'mob_hit', mobId, dmg });
    }
  }

  sendChestSync(key, slots) {
    if (this.isConnected) {
      this._broadcast({ type: 'chest_sync', key, slots });
    }
  }

  sendTntIgnite(x, y, z) {
    if (this.isConnected) this._broadcast({ type: 'tnt_ignite', x, y, z });
  }

  sendItemDrop(x, y, z, id, count) {
    if (this.isConnected) this._broadcast({ type: 'item_drop', x, y, z, id, count });
  }

  sendChat(text) {
    const clean = (text || '').trim().slice(0, 120);
    if (!clean) return;
    this.onChat?.({ name: this.nickname, text: clean });
    if (this.isConnected) this._broadcast({ type: 'chat', name: this.nickname, text: clean });
  }

  sendLocalPlayerState(pos, yaw, pitch, heldId, nowMs) {
    if (!this.isConnected || nowMs - this.lastSendTime < 50) return;
    this.lastSendTime = nowMs;
    this._broadcast({
      type: 'player_state',
      id: this.peer.id,
      x: Number(pos.x.toFixed(2)),
      y: Number(pos.y.toFixed(2)),
      z: Number(pos.z.toFixed(2)),
      yaw: Number(yaw.toFixed(3)),
      pitch: Number(pitch.toFixed(3)),
      held: heldId || null,
    });
  }

  updateAvatars(dt) {
    const alpha = Math.min(1, dt * 14);
    for (const rp of this.remotePlayers.values()) {
      const prevX = rp.mesh.position.x;
      const prevZ = rp.mesh.position.z;
      rp.mesh.position.lerp(rp.targetPos, alpha);
      rp.mesh.rotation.y = rp.targetYaw;
      if (rp.mesh.userData.headGroup) {
        rp.mesh.userData.headGroup.rotation.x = rp.targetPitch;
      }
      const speed = Math.hypot(rp.mesh.position.x - prevX, rp.mesh.position.z - prevZ) / Math.max(0.016, dt);
      const { leftLeg, rightLeg, leftArm, rightArmGroup } = rp.mesh.userData;
      if (speed > 0.35) {
        rp.walkPhase = (rp.walkPhase || 0) + dt * Math.min(14, 6 + speed * 1.1);
        const swing = Math.sin(rp.walkPhase) * 0.65;
        if (leftLeg) leftLeg.rotation.x = swing;
        if (rightLeg) rightLeg.rotation.x = -swing;
        if (leftArm) leftArm.rotation.x = -swing * 0.7;
        if (rightArmGroup) rightArmGroup.rotation.x = (rp.heldId ? -0.45 : 0) + swing * 0.5;
      } else {
        const damp = Math.min(1, dt * 10);
        if (leftLeg) leftLeg.rotation.x *= (1 - damp);
        if (rightLeg) rightLeg.rotation.x *= (1 - damp);
        if (leftArm) leftArm.rotation.x *= (1 - damp);
        if (rightArmGroup) rightArmGroup.rotation.x += ((rp.heldId ? -0.45 : 0) - rightArmGroup.rotation.x) * damp;
      }
    }
  }

  disconnect() {
    if (this._joinTimer) {
      clearTimeout(this._joinTimer);
      this._joinTimer = null;
    }
    this.role = null;
    this.connected = false;
    this.roomCode = null;
    const conns = Array.from(this.connections.values());
    this.connections.clear();
    for (const conn of conns) {
      try { conn.close(); } catch {}
    }
    for (const id of Array.from(this.remotePlayers.keys())) this._removeRemotePlayer(id);
    if (this.peer) {
      try { this.peer.destroy(); } catch {}
      this.peer = null;
    }
    this.onStatusChange?.({ connected: false, role: null, roomCode: null, count: 1 });
  }
}
