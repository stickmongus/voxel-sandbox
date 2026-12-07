const e="stick-voxel-surv-",t=["#38bdf8","#f472b6","#4ade80","#fb923c","#a78bfa","#facc15","#2dd4bf"],o={
  debug:1,pingInterval:5e3,config:{
    iceCandidatePoolSize:4,iceServers:[{
      urls:"stun:stun.cloudflare.com:3478"
    },{
      urls:"stun:stun.l.google.com:19302"
    },{
      urls:"stun:stun1.l.google.com:19302"
    },{
      urls:"stun:stun2.l.google.com:19302"
    },{
      urls:"stun:stun3.l.google.com:19302"
    },{
      urls:"stun:stun4.l.google.com:19302"
    }]
  }
};
function s(){
  if(void 0!==window.Peer)return Promise.resolve(!0);
  if(window.__peerJsLoadingPromise)return window.__peerJsLoadingPromise;
  const e=["https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js","https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js"];
  return window.__peerJsLoadingPromise=new Promise((t=>{
    let o=0;const s=()=>{
      if(void 0!==window.Peer)return t(!0);if(o>=e.length)return window.__peerJsLoadingPromise=null,t(!1);const n=document.createElement("script");n.src=e[o++],n.async=!0,n.onload=()=>{
        void 0!==window.Peer?t(!0):s()
      },n.onerror=s,document.head.appendChild(n)
    };s()
  })),window.__peerJsLoadingPromise
}const n={
  wood_pick:"#a67c52",stone_pick:"#94a3b8",iron_pick:"#e2e8f0",diamond_pick:"#38bdf8",wood_sword:"#a67c52",stone_sword:"#94a3b8",iron_sword:"#e2e8f0",diamond_sword:"#38bdf8",wood_hoe:"#a67c52",stone_hoe:"#94a3b8",bow:"#92400e",torch:"#facc15",furnace:"#64748b",chest:"#b45309",bed:"#ef4444",plank:"#c4935a",log:"#6b4423",birch_log:"#e2e8f0",stone:"#7c8594",stone_bricks:"#7c8594",bricks:"#b4533c",bookshelf:"#92400e",glowstone:"#fde047",pumpkin:"#ea580c",jack_o_lantern:"#f59e0b",gravel:"#8c8a85",dirt:"#8b5a2b",farmland:"#6b4423",sand:"#e2c779",snow:"#f1f5f9",glass:"#bae6fd",ladder:"#b07d48",door_closed:"#9a6838",wood_slab:"#c4935a",stone_slab:"#8c94a0",wood_stairs:"#c4935a",stone_stairs:"#8c94a0",wheat:"#eab308",bread:"#d97706",wood_axe:"#a67c52",stone_axe:"#94a3b8",iron_axe:"#e2e8f0",diamond_axe:"#38bdf8",wood_shovel:"#a67c52",stone_shovel:"#94a3b8",iron_shovel:"#e2e8f0",diamond_shovel:"#38bdf8",shield:"#cbd5e1",boat:"#a16207",wool:"#f8fafc",obsidian:"#3b2667",emerald:"#10b981",acacia_log:"#6d6359",jungle_log:"#5a4228",sandstone:"#dfd09b",clay:"#9aa7b8",fence:"#c4935a",cactus:"#2f855a",tnt:"#dc2626",leaves:"#2e7d32",flower:"#ef4444",water_bucket:"#3b82f6",bucket:"#cbd5e1",apple:"#ef4444",raw_meat:"#f87171",cooked_meat:"#92400e",iron_armor:"#cbd5e1",diamond_armor:"#38bdf8",crafting_table:"#b07d4b",gold:"#facc15",gold_ingot:"#facc15",golden_apple:"#fde047",lava_bucket:"#f97316",sapling:"#4ea832",lantern:"#fbbf24",cobblestone:"#6b7280",iron_block:"#e2e8f0",gold_block:"#facc15",diamond_block:"#38bdf8",string:"#f8fafc",gold_pick:"#facc15",gold_sword:"#facc15",enchant_table:"#7f1d1d",fence_gate:"#c4935a",rail:"#94a3b8",sign:"#b07d4b",nether_portal:"#9333ea",netherrack:"#7f1d1d",soul_sand:"#4a3728",nether_brick:"#3b1620",quartz_ore:"#f8fafc",redstone_ore:"#ef4444",redstone_lamp:"#f59e0b",piston:"#7c8594",lever:"#64748b",pressure_plate:"#94a3b8",brewing_stand:"#f59e0b",beacon:"#38bdf8",redstone_dust:"#dc2626",quartz:"#f8fafc",blaze_rod:"#facc15",nether_star:"#e0f2fe",minecart:"#94a3b8",fishing_rod:"#b08968",raw_fish:"#38bdf8",cooked_fish:"#d97706",potion_speed:"#38bdf8",potion_strength:"#dc2626",potion_fire:"#f97316",potion_heal:"#f43f5e"
};
function i(e){
  let o=0;
  for(let t=0;t<e.length;t++)o=31*o+e.charCodeAt(t)|0;
  return t[Math.abs(o)%t.length]
}function r(e,t,o){
  const s=document.createElement("canvas");
  s.width=8,s.height=8;
  const n=s.getContext("2d");
  n.fillStyle=e,n.fillRect(0,0,8,8);
  for(let e=0;e<8;e++)for(let s=0;s<8;s++){
    const i=(13*s+29*e)%7;
    0===i||4===i?(n.fillStyle=t,n.fillRect(s,e,1,1)):2===i&&(n.fillStyle=o,n.fillRect(s,e,1,1))
  }const i=new THREE.CanvasTexture(s);
  return i.magFilter=THREE.NearestFilter,i.minFilter=THREE.NearestFilter,i.generateMipmaps=!1,i
}let a=null,h=null,c=null,l=null;
export function createPlayerAvatar(e,t){
  a||(a=r("#f3c69f","#dfae83","#fbd7b6"),h=r("#f1f5f9","#cbd5e1","#ffffff"),c=r("#334155","#1e293b","#475569"),l=r("#4a2e16","#331d0c","#634022"));
  const o=new THREE.Group,s=new THREE.MeshLambertMaterial({
    map:a
  }),n=new THREE.MeshLambertMaterial({
    map:h,color:t
  }),i=new THREE.MeshLambertMaterial({
    map:c
  }),d=new THREE.MeshLambertMaterial({
    map:l
  }),m=new THREE.MeshBasicMaterial({
    color:"#0f172a"
  }),p=new THREE.BoxGeometry(.24,.65,.24);
  p.translate(0,-.325,0);
  const u=new THREE.Mesh(p,i);
  u.position.set(-.14,.65,0);
  const y=new THREE.Mesh(p,i);
  y.position.set(.14,.65,0);
  const b=new THREE.Mesh(new THREE.BoxGeometry(.54,.66,.28),n);
  b.position.set(0,.98,0);
  const _=new THREE.BoxGeometry(.18,.62,.22),f=_.clone();
  f.translate(0,-.26,0);
  const g=new THREE.Mesh(f,n);
  g.position.set(-.37,1.24,0);
  const w=new THREE.Group;
  w.position.set(.37,1.24,0);
  const T=new THREE.Mesh(_,n);
  T.position.set(0,-.26,0),w.add(T);
  const C=new THREE.MeshLambertMaterial({
    color:"#c4935a"
  }),R=new THREE.Mesh(new THREE.BoxGeometry(.22,.22,.22),C);
  R.position.set(0,-.52,-.18),R.visible=!1,w.add(R);
  const x=new THREE.Group;
  x.position.set(0,1.56,0);
  const E=new THREE.Mesh(new THREE.BoxGeometry(.48,.48,.48),s),M=new THREE.Mesh(new THREE.BoxGeometry(.5,.14,.5),d);
  M.position.set(0,.19,0);
  const k=new THREE.Mesh(new THREE.BoxGeometry(.5,.3,.1),d);
  k.position.set(0,.02,.21),x.add(E,M,k);
  const S=new THREE.BoxGeometry(.07,.07,.02),P=new THREE.Mesh(S,m);
  P.position.set(-.1,.04,-.245);
  const H=new THREE.Mesh(S,m);
  H.position.set(.1,.04,-.245),x.add(P,H);
  const v=function(e){
    const t=document.createElement("canvas");
    t.width=256,t.height=64;
    const o=t.getContext("2d");
    o.fillStyle="rgba(15, 23, 42, 0.8)",o.fillRect(12,10,232,44),o.fillStyle="#f8fafc",o.font="bold 24px sans-serif",o.textAlign="center",o.textBaseline="middle",o.fillText(e.slice(0,14),128,33);
    const s=new THREE.CanvasTexture(t),n=new THREE.SpriteMaterial({
      map:s,transparent:!0,depthTest:!1
    }),i=new THREE.Sprite(n);
    return i.scale.set(1.9,.48,1),i.position.set(0,2.2,0),i
  }(e);
  return o.add(u,y,b,g,w,x,v),o.userData={
    headGroup:x,tag:v,rightArmGroup:w,heldItemMesh:R,heldItemMat:C,leftLeg:u,rightLeg:y,leftArm:g,body:b,shirtMat:n
  },o
}export class MultiplayerManager{
  constructor({
    scene:e,getWorldSyncData:t,applyWorldSyncData:o,onRemoteBlockAdd:s,onRemoteBlockRemove:n,onTimeSync:i,onMobsSync:r,onRemoteMobHit:a,onRemoteMobBreed:h,onRemoteChestSync:c,onRemoteSignSync:sg,onRemoteTntIgnite:l,onRemoteItemDrop:d,onRemoteItemPickup:g,onRemotePlayerHit:ph,onRemoteEditsChunk:ec,onAuthResult:ar,onAdminRoster:ad,onAnnouncement:an,onKicked:kk,onChat:m,onStatusChange:p
  }){
    this.scene=e,this.getWorldSyncData=t,this.applyWorldSyncData=o,this.onRemoteBlockAdd=s,this.onRemoteBlockRemove=n,this.onTimeSync=i,this.onMobsSync=r,this.onRemoteMobHit=a,this.onRemoteMobBreed=h,this.onRemoteChestSync=c,this.onRemoteSignSync=sg,this.onRemoteTntIgnite=l,this.onRemoteItemDrop=d,this.onRemoteItemPickup=g,this.onRemotePlayerHit=ph,this.onRemoteEditsChunk=ec,this.onAuthResult=ar,this.onAdminRoster=ad,this.onAnnouncement=an,this.onKicked=kk,this.onChat=m,this.onStatusChange=p,this.peer=null,this.ws=null,this.localId=null,this.role=null,this.connected=!1,this.roomCode=null,this.authToken=null,this.serverRole="player",this.onlineRoster=[],this.nickname=`Steve_${Math.floor(100+900*Math.random())}`,this.connections=new Map,this.remotePlayers=new Map,this.lockedChests=new Map,this.pvpEnabled=!1,this.localDim="overworld",this.lastSendTime=0,this.lastMobSyncTime=0,this.lastTimeSyncTime=0,this._joinTimer=null
  }get isConnected(){
    return Boolean(this.connected&&(this.ws&&1===this.ws.readyState||this.peer&&!this.peer.destroyed)&&this.role)
  }get isHost(){
    return this.isConnected&&"host"===this.role
  }get isP2pGuest(){
    return this.isConnected&&"guest"===this.role
  }get isGuest(){
    return this.isConnected&&("guest"===this.role||"server"===this.role)
  }get isServer(){
    return Boolean(this.connected&&this.ws&&1===this.ws.readyState)
  }get isAdmin(){
    return this.isServer?"admin"===this.serverRole:!this.isGuest
  }get playerCount(){
    return 1+this.remotePlayers.size
  }setNickname(e){
    const t=(e||"").trim().slice(0,16);
    t&&(this.nickname=t)
  }setLocalDimension(d){
    this.localDim="nether"===d?"nether":"overworld";
    for(const p of this.remotePlayers.values())p.mesh.visible=(p.dim||"overworld")===this.localDim
  }setPvpEnabled(v,broadcast=!0){
    this.pvpEnabled=Boolean(v),broadcast&&this.isConnected&&this._broadcast({type:"pvp_toggle",enabled:this.pvpEnabled})
  }connectServer(wsUrl,onErr,token=null){
    const url=(wsUrl||"").trim();
    if(!/^wss?:\/\//i.test(url))return void onErr?.("ws:// 또는 wss:// 형식의 24시간 서버 주소를 입력해 주세요.");
    this.disconnect(),this.role="server",this.connected=!1,this.authToken=token||null,this.serverRole="player",this.onlineRoster=[],this.roomCode=url.includes("voxel.sometester.com")||url.includes("voxel-survival-server")?"공식 24시간 서버":url.replace(/^wss?:\/\//i,"").slice(0,22),this.localId=`ws-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,6)}`;
    this.onStatusChange?.({connected:!1,connecting:!0,role:"server",roomCode:this.roomCode,count:1});
    try{
      const ws=new WebSocket(url);
      this.ws=ws;
      this._joinTimer=setTimeout((()=>{
        this.connected||"server"!==this.role||(onErr?.("24시간 서버 연결 시간이 초과되었습니다. 서버 주소와 실행 상태를 확인해 주세요."),this.disconnect())
      }),12e3);
      ws.onopen=()=>{
        this._joinTimer&&(clearTimeout(this._joinTimer),this._joinTimer=null),this.connected=!0,ws.send(JSON.stringify({
          type:"hello",id:this.localId,name:this.nickname,color:i(this.localId),token:this.authToken||void 0
        })),this.onStatusChange?.({connected:!0,role:"server",roomCode:this.roomCode,count:this.playerCount}),this.onChat?.({system:!0,text:`🌐 24시간 서버(${this.roomCode})에 연결되었습니다!`})
      };
      ws.onmessage=ev=>{
        try{this._handleMessage({peer:"server",send:m=>ws.readyState===1&&ws.send(JSON.stringify(m))},JSON.parse(ev.data))}catch{}
      };
      ws.onerror=()=>{this.connected||onErr?.("24시간 WebSocket 서버 연결에 실패했습니다.")};
      ws.onclose=()=>{
        const was=this.connected;
        this.ws===ws&&(this.ws=null,was&&this.onChat?.({system:!0,text:"24시간 서버와의 연결이 종료되었습니다."}),this.disconnect())
      }
    }catch(err){onErr?.(`서버 연결 오류: ${err.message||err}`),this.disconnect()}
  }async hostRoom(t,n=0){
    if(!await s())return void t?.("PeerJS 라이브러리를 불러오지 못했습니다. 네트워크를 확인해 주세요.");
    this.disconnect();
    const i=String(Math.floor(1e3+9e3*Math.random()));
    this.role="host",this.connected=!1,this.roomCode=i,this.onStatusChange?.({
      connected:!1,connecting:!0,role:"host",roomCode:i,count:1
    }),this.peer=new window.Peer(e+i,o),this._joinTimer=setTimeout((()=>{
      this.connected||"host"!==this.role||(t?.("시그널링 서버 응답이 지연되고 있습니다. 잠시 후 다시 시도해 주세요."),this.disconnect())
    }),15e3),this.peer.on("open",(()=>{
      this._joinTimer&&(clearTimeout(this._joinTimer),this._joinTimer=null),this.connected=!0,this.onStatusChange?.({
        connected:!0,role:"host",roomCode:i,count:this.playerCount
      }),this.onChat?.({
        system:!0,text:`서바이벌 방(${i})을 열었습니다!`
      })
    })),this.peer.on("disconnected",(()=>{
      if(this.peer&&!this.peer.destroyed&&"host"===this.role)try{
        this.peer.reconnect()
      }catch{}
    })),this.peer.on("connection",(e=>this._setupConnection(e,t))),this.peer.on("error",(e=>{
      "unavailable-id"===e?.type&&n<3?this.hostRoom(t,n+1):(t?.(`연결 오류: ${e.type||e.message}`),this.connected||this.disconnect())
    }))
  }async joinRoom(t,n){
    if(!await s())return void n?.("PeerJS 라이브러리를 불러오지 못했습니다. 네트워크를 확인해 주세요.");
    const i=(t||"").trim().replace(/[^0-9A-Za-z]/g,"");
    i?(this.disconnect(),this.role="guest",this.connected=!1,this.roomCode=i,this.onStatusChange?.({
      connected:!1,connecting:!0,role:"guest",roomCode:i,count:1
    }),this.peer=new window.Peer(o),this._joinTimer=setTimeout((()=>{
      this.connected||"guest"!==this.role||(n?.(`방(${i}) 연결 시간이 초과되었습니다. 방 코드와 호스트 실행 여부, 네트워크(방화벽/모바일 데이터)를 확인해 주세요.`),this.disconnect())
    }),15e3),this.peer.on("open",(()=>{
      const t=this.peer.connect(e+i,{
        reliable:!0,serialization:"json"
      });this._setupConnection(t,n)
    })),this.peer.on("error",(e=>{
      const t="peer-unavailable"===e?.type?`방(${i})을 찾을 수 없습니다. 방 코드를 다시 확인해 주세요.`:`방(${i}) 연결 실패: ${e.type||e.message}`;n?.(t),this.disconnect()
    }))):n?.("방 코드를 입력해 주세요.")
  }_setupConnection(e,t){
    let o=!1;
    const s=()=>{
      if(!o&&this.peer&&!this.peer.destroyed)if(o=!0,this._joinTimer&&(clearTimeout(this._joinTimer),this._joinTimer=null),this.connections.set(e.peer,e),"guest"===this.role&&(this.connected=!0),e.send({
        type:"hello",id:this.peer.id,name:this.nickname,color:i(this.peer.id)
      }),"host"===this.role)for(const[t,o]of this.remotePlayers.entries())e.send({
        type:"player_join",id:t,name:o.name,color:o.color,pos:o.targetPos.toArray(),yaw:o.targetYaw,pitch:o.targetPitch,held:o.heldId||null
      });
      else this.onStatusChange?.({
        connected:!0,role:"guest",roomCode:this.roomCode,count:this.playerCount
      }),this.onChat?.({
        system:!0,text:`방(${this.roomCode})에 참가했습니다!`
      })
    };
    e.on("open",s),e.open&&s(),e.on("data",(t=>this._handleMessage(e,t))),e.on("iceStateChanged",(e=>{
      "failed"!==e||this.connected||"guest"!==this.role||(t?.("P2P 직접 연결(WebRTC ICE)이 네트워크 방화벽에 막혔습니다. 같은 Wi-Fi 또는 다른 네트워크에서 시도해 주세요."),this.disconnect())
    })),e.on("close",(()=>{
      const t=this.role;this.connections.delete(e.peer);const o=this.remotePlayers.get(e.peer);this._removeRemotePlayer(e.peer),t&&("host"===t?(this._broadcast({
        type:"player_leave",id:e.peer
      },e.peer),o&&this.onChat?.({
        system:!0,text:`${o.name} 님이 나갔습니다.`
      }),this.onStatusChange?.({
        connected:!0,role:"host",roomCode:this.roomCode,count:this.playerCount
      })):(this.onChat?.({
        system:!0,text:"호스트와의 연결이 종료되었습니다."
      }),this.disconnect()))
    })),e.on("error",(e=>t?.(`통신 오류: ${e.message||e}`)))
  }_handleMessage(e,t){
    if(t&&"object"==typeof t)switch(t.type){
      case"hello":this._upsertRemotePlayer(t.id,t.name,t.color),this.onChat?.({
        system:!0,text:`${t.name} 님이 입장했습니다.`
      }),this.onStatusChange?.({
        connected:!0,role:this.role,roomCode:this.roomCode,count:this.playerCount
      }),"host"===this.role&&(this._sendWorldSyncTo(e),this._broadcast({
        type:"player_join",id:t.id,name:t.name,color:t.color,pos:[0,42,0],yaw:0,pitch:0
      },e.peer));
      break;
      case"player_join":if(t.id===(this.peer?.id||this.localId))return;
      this._upsertRemotePlayer(t.id,t.name,t.color,t.pos,t.yaw,t.pitch,t.held,t.role),this.isServer&&(this.onlineRoster=this.onlineRoster.filter((p=>p.id!==t.id)).concat([{id:t.id,name:t.name||"Player",role:t.role||"player"}]),this.onAdminRoster?.(this.onlineRoster)),this.onStatusChange?.({
        connected:!0,role:this.role,roomCode:this.roomCode,count:this.playerCount
      });
      break;
      case"player_leave":{
        const e=this.remotePlayers.get(t.id);
        for(const[k,v]of this.lockedChests.entries())v.peerId===t.id&&this.lockedChests.delete(k);
        this._removeRemotePlayer(t.id),this.isServer&&(this.onlineRoster=this.onlineRoster.filter((p=>p.id!==t.id)),this.onAdminRoster?.(this.onlineRoster)),e&&this.onChat?.({
          system:!0,text:`${e.name} 님이 나갔습니다.`
        }),this.onStatusChange?.({
          connected:!0,role:this.role,roomCode:this.roomCode,count:this.playerCount
        });
        break
      }case"auth_result":{
        this.serverRole=t.role||"player",t.username&&(this.nickname=t.username),Array.isArray(t.players)&&(this.onlineRoster=t.players),this.onAuthResult?.(t),this.onAdminRoster?.(this.onlineRoster);
        break
      }case"admin_roster":{
        Array.isArray(t.players)&&(this.onlineRoster=t.players,this.onAdminRoster?.(this.onlineRoster));
        break
      }case"announcement":{
        this.onAnnouncement?.(t.text||"",t.from||"관리자");
        break
      }case"kicked":{
        this.onKicked?.(t.reason||"서버에서 연결이 종료되었습니다."),this.disconnect();
        break
      }case"world_sync":t.data&&this.applyWorldSyncData(t.data);
      break;
      case"edits_chunk":Array.isArray(t.edits)&&this.onRemoteEditsChunk?.(t.edits,t.dimension||"overworld");
      break;
      case"pvp_toggle":this.pvpEnabled=Boolean(t.enabled),this.onChat?.({system:!0,text:this.pvpEnabled?"⚔️ PvP 전투가 활성화되었습니다!":"🕊️ PvP 전투가 비활성화되었습니다."}),"host"===this.role&&this._broadcast(t,e.peer);
      break;
      case"player_hit":{
        const myId=this.peer?.id||this.localId;
        if(t.targetId===myId&&this.pvpEnabled)this.onRemotePlayerHit?.(t.dmg||3,t.fromName||"플레이어");
        else if("host"===this.role){
          const dst=this.connections.get(t.targetId);
          dst&&dst.open&&dst.send(t)
        }
        break
      }case"chest_lock":{
        t.locked?this.lockedChests.set(t.key,{peerId:t.peerId,name:t.name||"다른 플레이어"}):this.lockedChests.delete(t.key),"host"===this.role&&this._broadcast(t,e.peer);
        break
      }
      case"block_add":(!t.dim||t.dim===this.localDim)&&this.onRemoteBlockAdd?.(t.x,t.y,t.z,t.blockType,t.dim),"host"===this.role&&this._broadcast(t,e.peer);
      break;
      case"block_remove":(!t.dim||t.dim===this.localDim)&&this.onRemoteBlockRemove?.(t.x,t.y,t.z,t.dim),"host"===this.role&&this._broadcast(t,e.peer);
      break;
      case"time_sync":this.onTimeSync?.(t.worldTime,t.dayCount),"host"===this.role&&this._broadcast(t,e.peer);
      break;
      case"mobs_sync":"guest"===this.role&&this.onMobsSync?.(t.mobs||[]);
      break;
      case"mob_hit":"host"===this.role&&this.onRemoteMobHit?.(t.mobId,t.dmg);
      break;
      case"mob_breed":"host"===this.role&&this.onRemoteMobBreed?.(t.mobId);
      break;
      case"chest_sync":this.onRemoteChestSync?.(t.key,t.slots),"host"===this.role&&this._broadcast(t,e.peer);
      break;
      case"sign_sync":this.onRemoteSignSync?.(t.key,t.text||""),"host"===this.role&&this._broadcast(t,e.peer);
      break;
      case"tnt_ignite":this.onRemoteTntIgnite?.(t.x,t.y,t.z),"host"===this.role&&this._broadcast(t,e.peer);
      break;
      case"item_drop":this.onRemoteItemDrop?.(t.x,t.y,t.z,t.id,t.count,t.dur??null,t.maxDur??null,t.dropId||null),"host"===this.role&&this._broadcast(t,e.peer);
      break;
      case"item_pickup":this.onRemoteItemPickup?.(t.dropId),"host"===this.role&&this._broadcast(t,e.peer);
      break;
      case"player_state":{
        if(t.id===(this.peer?.id||this.localId))return;
        const o=this.remotePlayers.get(t.id);
        o&&(o.targetPos.set(t.x,t.y,t.z),(!o.hasPos||o.mesh.position.distanceTo(o.targetPos)>32)&&(o.mesh.position.copy(o.targetPos),o.hasPos=!0),o.targetYaw=t.yaw,o.targetPitch=t.pitch,o.sneak=Boolean(t.sneak),t.swing&&(o.swingTimer=.22),o.dim=t.dim||"overworld",o.mesh.visible=o.dim===this.localDim,t.held!==o.heldId&&(o.heldId=t.held||null,this._updateRemoteHeld(o))),"host"===this.role&&this._broadcast(t,e.peer);
        break
      }case"chat":this.onChat?.(t.system?{
        system:!0,text:t.text
      }:{
        name:t.name,text:t.text
      }),"host"===this.role&&this._broadcast(t,e.peer)
    }
  }_updateRemoteHeld(e){
    const{
      heldItemMesh:t,heldItemMat:o,rightArmGroup:s
    }=e.mesh.userData;
    if(!t)return;
    if(!e.heldId)return t.visible=!1,void(s&&(s.rotation.x=0));
    t.visible=!0;
    const i=e.heldId.includes("_pick")||e.heldId.includes("_sword")||e.heldId.includes("_hoe")||e.heldId.includes("_axe")||e.heldId.includes("_shovel")||"bow"===e.heldId;
    "shield"===e.heldId?t.scale.set(1.15,1.55,.32):t.scale.set(i?.45:1,i?2.1:1,i?.45:1),o.color.set(n[e.heldId]||"#facc15"),s&&(s.rotation.x=-.45)
  }_upsertRemotePlayer(e,t,o,s=null,n=0,r=0,a=null,role="player"){
    if(this.remotePlayers.has(e))return;
    const d=Array.isArray(s),u=d?s:[0,42,0],label=("admin"===role?"👑 ":"")+(t||"Player"),h=createPlayerAvatar(label,o||i(e));
    h.position.set(u[0],u[1],u[2]),this.scene.add(h);
    const c={
      id:e,name:t||"Player",role:role||"player",color:o||i(e),mesh:h,targetPos:new THREE.Vector3(u[0],u[1],u[2]),targetYaw:n,targetPitch:r,heldId:a||null,hasPos:d,sneak:!1,swingTimer:0,dim:"overworld"
    };
    h.traverse((m=>{m.userData.remotePlayerId=e,m.userData.remotePlayerName=c.name})),this._updateRemoteHeld(c),this.remotePlayers.set(e,c)
  }_removeRemotePlayer(e){
    const t=this.remotePlayers.get(e);
    t&&(this.scene.remove(t.mesh),t.mesh.traverse((e=>{
      e.geometry?.dispose?.(),e.material&&(e.material.map&&e.material.map!==a&&e.material.map!==h&&e.material.map!==c&&e.material.map!==l&&e.material.map.dispose?.(),e.material.dispose?.())
    })),this.remotePlayers.delete(e))
  }_sendWorldSyncTo(conn){
    const data=this.getWorldSyncData(),edits=Array.isArray(data.edits)?data.edits:[];
    if(edits.length<=400)return void conn.send({type:"world_sync",data});
    const base={...data,edits:edits.slice(0,400)};
    conn.send({type:"world_sync",data:base});
    for(let idx=400;idx<edits.length;idx+=400){
      const batch=edits.slice(idx,idx+400);
      setTimeout((()=>{conn.open&&conn.send({type:"edits_chunk",edits:batch,dimension:data.dimension||"overworld"})}),Math.floor(idx/400)*25)
    }
  }_broadcast(e,t=null){
    if(this.ws&&1===this.ws.readyState)try{this.ws.send(JSON.stringify(e))}catch{}
    for(const[o,s]of this.connections.entries())o!==t&&s.open&&s.send(e)
  }sendPlayerHit(targetId,dmg){
    this.isConnected&&this.pvpEnabled&&targetId&&this._broadcast({type:"player_hit",targetId,dmg,fromName:this.nickname})
  }sendChestLock(key,locked){
    if(!this.isConnected||!key)return;
    const pid=this.peer?.id||this.localId||"local";
    locked?this.lockedChests.set(key,{peerId:pid,name:this.nickname}):this.lockedChests.delete(key),this._broadcast({type:"chest_lock",key,locked:Boolean(locked),peerId:pid,name:this.nickname})
  }isChestLockedByOther(key){
    const info=this.lockedChests.get(key),pid=this.peer?.id||this.localId||"local";
    return info&&info.peerId!==pid?info.name:null
  }sendBlockAdd(e,t,o,s){
    this.isConnected&&this._broadcast({
      type:"block_add",x:e,y:t,z:o,blockType:s,dim:this.localDim
    })
  }sendBlockRemove(e,t,o){
    this.isConnected&&this._broadcast({
      type:"block_remove",x:e,y:t,z:o,dim:this.localDim
    })
  }sendPlayerSave(data){
    this.isServer&&data&&this._broadcast({type:"player_save",data})
  }sendAdminCmd(action,args={}){
    this.isServer&&action&&this._broadcast({type:"admin_cmd",action,args})
  }sendWorldSync(){
    this.isHost&&this._broadcast({
      type:"world_sync",data:this.getWorldSyncData()
    })
  }sendTimeSync(e,t,o=performance.now(),s=!1){
    this.isConnected&&(s||this.isHost&&!(o-this.lastTimeSyncTime<2e3))&&(this.lastTimeSyncTime=o,this._broadcast({
      type:"time_sync",worldTime:Number(e.toFixed(4)),dayCount:t
    }))
  }sendMobsSync(e,t){
    if(!this.isHost||0===this.connections.size||t-this.lastMobSyncTime<125)return;
    this.lastMobSyncTime=t;
    const o=e.map((e=>({
      id:e.id,kind:e.kind,x:Number(e.pos.x.toFixed(2)),y:Number(e.pos.y.toFixed(2)),z:Number(e.pos.z.toFixed(2)),yaw:Number((e.mesh?.rotation.y||0).toFixed(2)),hp:e.hp,maxHp:e.maxHp||14,baby:Boolean(e.isBaby)
    })));
    this._broadcast({
      type:"mobs_sync",mobs:o
    })
  }sendMobHit(e,t){
    this.isGuest&&this._broadcast({
      type:"mob_hit",mobId:e,dmg:t
    })
  }sendMobBreed(e){
    this.isGuest&&this._broadcast({
      type:"mob_breed",mobId:e
    })
  }sendChestSync(e,t){
    this.isConnected&&this._broadcast({
      type:"chest_sync",key:e,slots:t
    })
  }sendSignSync(e,t){
    this.isConnected&&e&&this._broadcast({
      type:"sign_sync",key:e,text:String(t||"").slice(0,48)
    })
  }sendTntIgnite(e,t,o){
    this.isConnected&&this._broadcast({
      type:"tnt_ignite",x:e,y:t,z:o
    })
  }sendItemDrop(e,t,o,s,n,i=null,r=null,d=null){
    if(!this.isConnected)return;
    const a={
      type:"item_drop",x:e,y:t,z:o,id:s,count:n
    };
    "number"==typeof i&&(a.dur=i,r&&(a.maxDur=r)),d&&(a.dropId=d),this._broadcast(a)
  }sendItemPickup(e){
    this.isConnected&&e&&this._broadcast({
      type:"item_pickup",dropId:e
    })
  }sendChat(e){
    const t=(e||"").trim().slice(0,120),label=this.isServer&&"admin"===this.serverRole?`👑 ${this.nickname}`:this.nickname;
    t&&(this.onChat?.({
      name:label,text:t
    }),this.isConnected&&this._broadcast({
      type:"chat",name:this.nickname,text:t
    }))
  }sendLocalPlayerState(e,t,o,s,n,sneak=!1,swing=!1,dim="overworld"){
    const myId=this.peer?.id||this.localId;
    if(!this.isConnected||!myId)return;
    const x=Number(e.x.toFixed(2)),y=Number(e.y.toFixed(2)),z=Number(e.z.toFixed(2)),yw=Number(t.toFixed(3)),pt=Number(o.toFixed(3)),h=s||null,sn=Boolean(sneak),sw=Boolean(swing),dm=dim||"overworld";
    const key=`${x}|${y}|${z}|${yw}|${pt}|${h}|${sn}|${dm}`;
    const changed=sw||key!==this._lastStateKey,minInt=this.isServer?(changed?100:2e3):(changed?60:1500);
    if(n-this.lastSendTime<minInt)return;
    this.lastSendTime=n,this._lastStateKey=key,this._broadcast({
      type:"player_state",id:myId,x,y,z,yaw:yw,pitch:pt,held:h,sneak:sn,swing:sw,dim:dm
    })
  }updateAvatars(e){
    const t=Math.min(1,14*e);
    for(const o of this.remotePlayers.values()){
      const s=o.mesh.position.x,n=o.mesh.position.z;
      o.mesh.position.lerp(o.targetPos,t),o.mesh.rotation.y=o.targetYaw;
      const{
        headGroup:hg,body:bd,leftLeg:r,rightLeg:a,leftArm:h,rightArmGroup:c
      }=o.mesh.userData;
      hg&&(hg.rotation.x=o.targetPitch,hg.position.y=o.sneak?1.38:1.56),bd&&(bd.rotation.x=o.sneak?.28:0);
      const i=Math.hypot(o.mesh.position.x-s,o.mesh.position.z-n)/Math.max(.016,e);
      if(o.swingTimer>0)o.swingTimer=Math.max(0,o.swingTimer-e);
      const sw=o.swingTimer>0?-1.4*Math.sin(o.swingTimer/.22*Math.PI):0;
      if(i>.35){
        o.walkPhase=(o.walkPhase||0)+e*Math.min(14,6+1.1*i);
        const t=.65*Math.sin(o.walkPhase);
        r&&(r.rotation.x=t),a&&(a.rotation.x=-t),h&&(h.rotation.x=.7*-t),c&&(c.rotation.x=(o.heldId?-.45:0)+.5*t+sw)
      }else{
        const t=Math.min(1,10*e);
        r&&(r.rotation.x*=1-t),a&&(a.rotation.x*=1-t),h&&(h.rotation.x*=1-t),c&&(c.rotation.x+=((o.heldId?-.45:0)+sw-c.rotation.x)*t)
      }
    }
  }disconnect(){
    this._joinTimer&&(clearTimeout(this._joinTimer),this._joinTimer=null),this.role=null,this.connected=!1,this.roomCode=null,this.serverRole="player",this.onlineRoster=[],this.lockedChests.clear();
    if(this.ws){
      try{1===this.ws.readyState&&this.ws.send(JSON.stringify({type:"bye"}))}catch{}
      try{this.ws.close(1000,"bye")}catch{}
      this.ws=null
    }
    const e=Array.from(this.connections.values());
    this.connections.clear();
    for(const t of e)try{
      t.close()
    }catch{}for(const e of Array.from(this.remotePlayers.keys()))this._removeRemotePlayer(e);
    if(this.peer){
      try{
        this.peer.destroy()
      }catch{}this.peer=null
    }this.onStatusChange?.({
      connected:!1,role:null,roomCode:null,count:1
    })
  }
}
