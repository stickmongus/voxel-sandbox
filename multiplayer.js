import * as THREE from 'three';

const ROOM_PREFIX = 'stick-voxel-room-';
const AVATAR_COLORS = ['#38bdf8', '#f472b6', '#4ade80', '#fb923c', '#a78bfa', '#facc15', '#2dd4bf'];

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

  ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
  ctx.beginPath();
  ctx.roundRect(12, 10, 232, 44, 12);
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(name.slice(0, 14), 128, 33);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.9, 0.48, 1);
  sprite.position.set(0, 2.2, 0);
  return sprite;
}

function createPlayerAvatar(name, colorHex) {
  const root = new THREE.Group();

  const skinMat = new THREE.MeshLambertMaterial({ color: '#f3c69f' });
  const shirtMat = new THREE.MeshLambertMaterial({ color: colorHex });
  const pantsMat = new THREE.MeshLambertMaterial({ color: '#334155' });
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#0f172a' });

  // Legs
  const legGeo = new THREE.BoxGeometry(0.24, 0.65, 0.24);
  const leftLeg = new THREE.Mesh(legGeo, pantsMat);
  leftLeg.position.set(-0.14, 0.325, 0);
  const rightLeg = new THREE.Mesh(legGeo, pantsMat);
  rightLeg.position.set(0.14, 0.325, 0);

  // Body
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.66, 0.28), shirtMat);
  body.position.set(0, 0.98, 0);

  // Arms
  const armGeo = new THREE.BoxGeometry(0.18, 0.62, 0.22);
  const leftArm = new THREE.Mesh(armGeo, shirtMat);
  leftArm.position.set(-0.37, 0.98, 0);
  const rightArm = new THREE.Mesh(armGeo, shirtMat);
  rightArm.position.set(0.37, 0.98, 0);

  // Head group (rotates with pitch)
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

  root.add(leftLeg, rightLeg, body, leftArm, rightArm, headGroup, tag);
  root.userData = { headGroup, tag };
  return root;
}

export class MultiplayerManager {
  constructor({ scene, getWorldSnapshot, applyWorldSnapshot, onRemoteBlockAdd, onRemoteBlockRemove, onChat, onStatusChange }) {
    this.scene = scene;
    this.getWorldSnapshot = getWorldSnapshot;
    this.applyWorldSnapshot = applyWorldSnapshot;
    this.onRemoteBlockAdd = onRemoteBlockAdd;
    this.onRemoteBlockRemove = onRemoteBlockRemove;
    this.onChat = onChat;
    this.onStatusChange = onStatusChange;

    this.peer = null;
    this.role = null; // 'host' | 'guest'
    this.roomCode = null;
    this.nickname = `Player_${Math.floor(100 + Math.random() * 900)}`;
    this.connections = new Map(); // peerId -> DataConnection
    this.remotePlayers = new Map(); // peerId -> { name, color, mesh, targetPos, targetYaw, targetPitch }
    this.lastSendTime = 0;
  }

  get isConnected() {
    return Boolean(this.peer && !this.peer.destroyed && this.role);
  }

  get playerCount() {
    return 1 + this.remotePlayers.size;
  }

  setNickname(name) {
    const clean = (name || '').trim().slice(0, 16);
    if (clean) this.nickname = clean;
  }

  hostRoom(onError) {
    if (typeof window.Peer === 'undefined') {
      onError?.('PeerJS 라이브러리를 불러오지 못했습니다.');
      return;
    }
    this.disconnect();
    const code = String(Math.floor(1000 + Math.random() * 9000));
    const fullId = ROOM_PREFIX + code;

    this.role = 'host';
    this.roomCode = code;
    this.peer = new window.Peer(fullId);

    this.peer.on('open', () => {
      this.onStatusChange?.({ connected: true, role: 'host', roomCode: code, count: this.playerCount });
      this.onChat?.({ system: true, text: `방(${code})을 열었습니다. 초대 링크를 공유해 보세요!` });
    });

    this.peer.on('connection', (conn) => {
      this._setupConnection(conn);
    });

    this.peer.on('error', (err) => {
      onError?.(`연결 오류: ${err.type || err.message}`);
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
    this.roomCode = code;
    this.peer = new window.Peer();

    this.peer.on('open', () => {
      const conn = this.peer.connect(ROOM_PREFIX + code, { reliable: true });
      this._setupConnection(conn, onError);
    });

    this.peer.on('error', (err) => {
      onError?.(`방(${code}) 연결 실패: ${err.type || err.message}`);
      this.disconnect();
    });
  }

  _setupConnection(conn, onError) {
    conn.on('open', () => {
      this.connections.set(conn.peer, conn);
      conn.send({
        type: 'hello',
        id: this.peer.id,
        name: this.nickname,
        color: pickColor(this.peer.id),
      });

      if (this.role === 'host') {
        conn.send({
          type: 'world_sync',
          blocks: this.getWorldSnapshot(),
        });
        // Send existing players list to new guest
        for (const [id, rp] of this.remotePlayers.entries()) {
          conn.send({
            type: 'player_join',
            id,
            name: rp.name,
            color: rp.color,
            pos: rp.targetPos.toArray(),
            yaw: rp.targetYaw,
            pitch: rp.targetPitch,
          });
        }
      } else {
        this.onStatusChange?.({ connected: true, role: 'guest', roomCode: this.roomCode, count: this.playerCount });
        this.onChat?.({ system: true, text: `방(${this.roomCode})에 참가했습니다!` });
      }
    });

    conn.on('data', (msg) => this._handleMessage(conn, msg));

    conn.on('close', () => {
      this.connections.delete(conn.peer);
      const left = this.remotePlayers.get(conn.peer);
      this._removeRemotePlayer(conn.peer);

      if (this.role === 'host') {
        this._broadcast({ type: 'player_leave', id: conn.peer }, conn.peer);
        if (left) this.onChat?.({ system: true, text: `${left.name} 님이 나갔습니다.` });
        this.onStatusChange?.({ connected: true, role: 'host', roomCode: this.roomCode, count: this.playerCount });
      } else {
        this.onChat?.({ system: true, text: '호스트와의 연결이 종료되었습니다.' });
        this.disconnect();
      }
    });

    conn.on('error', (err) => {
      onError?.(`통신 오류: ${err.message || err}`);
    });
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
            { type: 'player_join', id: msg.id, name: msg.name, color: msg.color, pos: [0, 3, 6], yaw: 0, pitch: 0 },
            conn.peer
          );
        }
        break;
      }

      case 'player_join': {
        if (msg.id === this.peer?.id) return;
        this._upsertRemotePlayer(msg.id, msg.name, msg.color, msg.pos, msg.yaw, msg.pitch);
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

      case 'world_sync': {
        this.applyWorldSnapshot(msg.blocks || []);
        break;
      }

      case 'block_add': {
        this.onRemoteBlockAdd?.(msg.x, msg.y, msg.z, msg.blockType);
        if (this.role === 'host') this._broadcast(msg, conn.peer);
        break;
      }

      case 'block_remove': {
        this.onRemoteBlockRemove?.(msg.x, msg.y, msg.z);
        if (this.role === 'host') this._broadcast(msg, conn.peer);
        break;
      }

      case 'player_state': {
        if (msg.id === this.peer?.id) return;
        const rp = this.remotePlayers.get(msg.id);
        if (rp) {
          rp.targetPos.set(msg.x, msg.y, msg.z);
          rp.targetYaw = msg.yaw;
          rp.targetPitch = msg.pitch;
        }
        if (this.role === 'host') this._broadcast(msg, conn.peer);
        break;
      }

      case 'chat': {
        this.onChat?.({ name: msg.name, text: msg.text });
        if (this.role === 'host') this._broadcast(msg, conn.peer);
        break;
      }
    }
  }

  _upsertRemotePlayer(id, name, color, pos = [0, 3, 6], yaw = 0, pitch = 0) {
    if (this.remotePlayers.has(id)) return;
    const mesh = createPlayerAvatar(name || 'Player', color || pickColor(id));
    mesh.position.set(pos[0], pos[1], pos[2]);
    this.scene.add(mesh);
    this.remotePlayers.set(id, {
      name: name || 'Player',
      color: color || pickColor(id),
      mesh,
      targetPos: new THREE.Vector3(pos[0], pos[1], pos[2]),
      targetYaw: yaw,
      targetPitch: pitch,
    });
  }

  _removeRemotePlayer(id) {
    const rp = this.remotePlayers.get(id);
    if (!rp) return;
    this.scene.remove(rp.mesh);
    this.remotePlayers.delete(id);
  }

  _broadcast(payload, excludePeerId = null) {
    for (const [peerId, conn] of this.connections.entries()) {
      if (peerId !== excludePeerId && conn.open) {
        conn.send(payload);
      }
    }
  }

  sendBlockAdd(x, y, z, blockType) {
    if (!this.isConnected) return;
    this._broadcast({ type: 'block_add', x, y, z, blockType });
  }

  sendBlockRemove(x, y, z) {
    if (!this.isConnected) return;
    this._broadcast({ type: 'block_remove', x, y, z });
  }

  sendWorldSync() {
    if (!this.isConnected || this.role !== 'host') return;
    this._broadcast({ type: 'world_sync', blocks: this.getWorldSnapshot() });
  }

  sendChat(text) {
    const clean = (text || '').trim().slice(0, 120);
    if (!clean) return;
    this.onChat?.({ name: this.nickname, text: clean });
    if (this.isConnected) {
      this._broadcast({ type: 'chat', name: this.nickname, text: clean });
    }
  }

  sendLocalPlayerState(pos, yaw, pitch, nowMs) {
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
    });
  }

  updateAvatars(dt) {
    const alpha = Math.min(1, dt * 14);
    for (const rp of this.remotePlayers.values()) {
      rp.mesh.position.lerp(rp.targetPos, alpha);
      rp.mesh.rotation.y = rp.targetYaw;
      if (rp.mesh.userData.headGroup) {
        rp.mesh.userData.headGroup.rotation.x = rp.targetPitch;
      }
    }
  }

  disconnect() {
    for (const conn of this.connections.values()) {
      try { conn.close(); } catch {}
    }
    this.connections.clear();

    for (const id of Array.from(this.remotePlayers.keys())) {
      this._removeRemotePlayer(id);
    }

    if (this.peer) {
      try { this.peer.destroy(); } catch {}
      this.peer = null;
    }

    this.role = null;
    this.roomCode = null;
    this.onStatusChange?.({ connected: false, role: null, roomCode: null, count: 1 });
  }
}
