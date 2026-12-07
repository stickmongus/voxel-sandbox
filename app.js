import{
  MultiplayerManager as e,createPlayerAvatar as t
}from"./multiplayer.js?v=55";
const n="voxel-survival-settings-v7";
import{
  CHUNK_SIZE as o,MAX_Y as s,SEA_LEVEL as a,LEGACY_SEA_LEVEL as _LEGACY_SEA,BLOCK_DEFS as i,BLOCK_KEYS as r,BLOCK_ID as d,ID_TO_BLOCK as c,ID_TO_TILES as l,WATER_ID as u,ITEM_DEFS as m,RECIPES as h,SMELT_RECIPES as p,BREW_RECIPES as _BREW_RECIPES,ADVANCEMENTS as _ADVANCEMENTS,BIOME_LABELS as f,parseSeedInput as y,mixSeed as _mixSeed,hash2 as v,valueNoise2D as _valueNoise2D,isCaveAt as g,getColumnInfo as b,getNetherColumnInfo as _getNetherCol,findSafeSpawn as E,buildChunkGeometryArrays as x,ensureAudio as M,playSfx as w,toggleSoundEnabled as k
}from"./world-defs.js?v=55";
import{
  createTextureAtlas as L,updateAnimatedAtlas as T,createBlockTexture as B,createItemIcon as I,createHudIcons as z,createMobMesh as H,createMinecartMesh as _createMinecartMesh
}from"./visuals.js?v=55";
import{
  createSkySystem as $,createDropSystem as C,createMinimap as S,WorldStore as R
}from"./world-extras.js?v=55";
const _MAX_Y=s,_isLightBlk=e=>"torch"===e||"lantern"===e||"glowstone"===e||"jack_o_lantern"===e||"enchant_table"===e||"nether_portal"===e||"redstone_lamp_on"===e||"beacon"===e,_isHeldLight=e=>"torch"===e||"lantern"===e||"glowstone"===e||"lava_bucket"===e||"jack_o_lantern"===e,_maxLights=()=>"ultra_low"===j?0:"low"===j?2:"medium"===j?4:6,_maxParticles=()=>"ultra_low"===j?16:"low"===j?28:"medium"===j?56:90,_atlasRate=()=>"ultra_low"===j?2:"low"===j?2.5:4.5;
const _DEFAULT_KEYS={forward:"KeyW",back:"KeyS",left:"KeyA",right:"KeyD",jump:"Space",sneak:"ShiftLeft",inv:"KeyE",offhand:"KeyF",drop:"KeyQ",chat:"KeyT"};
let _keybinds={..._DEFAULT_KEYS},_listeningBind=null,_autoLod=!0,_lowFpsStreak=0,_touchScale=1;
const _OFFICIAL_WS_URL="wss://voxel-survival-server.stickmongus.workers.dev",_AUTH_KEY="voxel-survival-auth-v1",_LOCAL_USERS_KEY="voxel-survival-local-users-v1",_WS_URL_KEY="voxel-survival-ws-url-v1";
let _auth=null,_authMode="server",_announceTimer=null,_lastServerSave=0,_pendingServerPlayerData=null,_lastBedHeal=0,_googleClientId="",_googleServerUrl="",_fbConfig=null,_fbAuthMod=null;
let _dimension="overworld",_portalCharge=0,_offhand=null,_armorSlots={head:null,chest:null,legs:null,feet:null},_buffs={speed:0,strength:0,fire:0},_advUnlocked=new Set,_advToastTimer=null,_inMinecart=!1,_minecartMesh=null,_minecartDir={x:1,z:0},_minecartSpeed=0,_fishing=null,_localSwung=!1,_lastPlateKey="";
const _dimEdits={overworld:new Map,nether:new Map},_dimChests={overworld:new Map,nether:new Map},_dimSigns={overworld:new Map,nether:new Map};
let _dropSeq=1,_debugOn=!1,_lastTimeKey="",_lastCoordsKey="",_lastBiomeKey="",_lastFpsVal=60,_torchTimer=0,_debugTimer=0,_eyeSmooth=1.56,_regenLeft=0,_regenTick=0;
const _mkDropId=()=>`${Ia?.peer?.id||Ia?.localId||"local"}-${Date.now().toString(36)}-${_dropSeq++}`,_disposeMob=e=>{
  e&&(K.remove(e),e.traverse((e=>{
    e.geometry?.dispose?.(),e.material&&(Array.isArray(e.material)?e.material.forEach((e=>e.dispose?.())):e.material.dispose?.())
  })))
},_hideModals=()=>{
  Vo&&Ia.sendChestLock(Vo,!1),ho.classList.add("hidden"),No.classList.add("hidden"),qo.classList.add("hidden"),Js.classList.add("hidden"),ds&&ds.classList.add("hidden"),document.getElementById("enchant-modal")?.classList.add("hidden"),document.getElementById("sign-modal")?.classList.add("hidden"),document.getElementById("brew-modal")?.classList.add("hidden"),document.getElementById("auth-modal")?.classList.add("hidden"),document.getElementById("admin-modal")?.classList.add("hidden"),an=null,Vo=null
};
function _getArmorDefense(){
  let def=0;
  for(const k of["head","chest","legs","feet"]){
    const id=_armorSlots[k];
    id&&m[id]?.defense&&(def+=m[id].defense)
  }
  return def>0?Math.min(.85,def+.06*(en.armorEnch||0)):0
}
function _hasAnyArmor(){
  return Boolean(_armorSlots.head||_armorSlots.chest||_armorSlots.legs||_armorSlots.feet)
}
function _normalizeArmor(raw){
  const res={head:null,chest:null,legs:null,feet:null};
  if("string"==typeof raw&&m[raw])res[m[raw].slot||"chest"]=raw;
  else if(raw&&"object"==typeof raw)for(const k of["head","chest","legs","feet"])raw[k]&&m[raw[k]]&&(res[k]=raw[k]);
  return res
}
function _unlockAdv(id){
  if(_advUnlocked.has(id))return;
  const def=_ADVANCEMENTS.find((a=>a.id===id));
  if(!def)return;
  _advUnlocked.add(id),w("advancement"),oo(10);
  const box=document.getElementById("adv-toast"),ic=document.getElementById("adv-toast-icon"),ti=document.getElementById("adv-toast-title");
  box&&(ic&&(ic.textContent=def.icon),ti&&(ti.textContent=def.title),box.classList.remove("hidden"),clearTimeout(_advToastTimer),_advToastTimer=setTimeout((()=>box.classList.add("hidden")),3800)),_renderAdvPanel()
}
function _renderAdvPanel(){
  const list=document.getElementById("adv-list"),sum=document.getElementById("adv-summary");
  if(!list)return;
  sum&&(sum.textContent=`달성한 발전 과제: ${_advUnlocked.size} / ${_ADVANCEMENTS.length}`),list.innerHTML="";
  for(const a of _ADVANCEMENTS){
    const done=_advUnlocked.has(a.id),el=document.createElement("div");
    el.className="adv-card"+(done?" done":"");
    el.innerHTML=`<span class="adv-card-icon">${done?a.icon:"🔒"}</span><div class="adv-card-text"><strong>${a.title}</strong><small>${a.desc}</small></div>`,list.appendChild(el)
  }
}
function _matchKey(code,act){
  if("sneak"===act)return code===_keybinds.sneak||"ShiftLeft"===_keybinds.sneak&&"ShiftRight"===code;
  return code===(_keybinds[act]||_DEFAULT_KEYS[act])
}
function _heldKey(act){
  if("sneak"===act)return Ra.has(_keybinds.sneak)||"ShiftLeft"===_keybinds.sneak&&Ra.has("ShiftRight");
  return Ra.has(_keybinds[act]||_DEFAULT_KEYS[act])
}
function _applyTouchScale(){
  const tc=document.getElementById("touch-controls");
  tc&&tc.style.setProperty("--touch-scale",String(_touchScale));
  const sl=document.getElementById("pause-touch-scale"),vl=document.getElementById("pause-touch-scale-val");
  sl&&(sl.value=String(_touchScale)),vl&&(vl.textContent=`${Math.round(100*_touchScale)}%`)
}
function _migrateLegacySave(data){
  if(!data?.sync)return data;
  if(data.sync.worldVersion>=23)return data;
  const dy=a-_LEGACY_SEA;
  const shiftKey=k=>{
    const p=k.split(",");
    return p.length===3?`${p[0]},${Math.min(_MAX_Y-2,Math.max(1,Number(p[1])+dy))},${p[2]}`:k
  };
  const copy={...data,sync:{...data.sync,worldVersion:23}};
  if(Array.isArray(copy.sync.edits))copy.sync.edits=copy.sync.edits.map(([k,v])=>[shiftKey(k),v]);
  if(copy.sync.chests&&"object"==typeof copy.sync.chests){
    const nc={};for(const[k,v]of Object.entries(copy.sync.chests))nc[shiftKey(k)]=v;copy.sync.chests=nc
  }
  if(copy.sync.signs&&"object"==typeof copy.sync.signs){
    const ns={};for(const[k,v]of Object.entries(copy.sync.signs))ns[shiftKey(k)]=v;copy.sync.signs=ns
  }
  if(Array.isArray(copy.pos)&&copy.pos.length>=3)copy.pos=[copy.pos[0],Math.min(_MAX_Y-2,copy.pos[1]+dy),copy.pos[2]];
  if(Array.isArray(copy.bedSpawn)&&copy.bedSpawn.length>=3)copy.bedSpawn=[copy.bedSpawn[0],Math.min(_MAX_Y-2,copy.bedSpawn[1]+dy),copy.bedSpawn[2]];
  return copy
}
let _=Boolean(window.matchMedia&&window.matchMedia("(pointer: coarse)").matches||/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||"ontouchstart"in window&&navigator.maxTouchPoints>0),D=_?3:5,A=1,P=1,F=72,j=_?"low":"medium",G=!1,N=_;
try{
  const e=JSON.parse(localStorage.getItem(n)||"{}");
  Number.isInteger(e.renderRadius)&&e.renderRadius>=2&&e.renderRadius<=32&&(D=e.renderRadius),"number"==typeof e.touchSensitivity&&e.touchSensitivity>=.5&&e.touchSensitivity<=2.2&&(A=e.touchSensitivity),"number"==typeof e.mouseSensitivity&&e.mouseSensitivity>=.4&&e.mouseSensitivity<=2.5&&(P=e.mouseSensitivity),"number"==typeof e.baseFov&&e.baseFov>=60&&e.baseFov<=100&&(F=e.baseFov),["ultra_low","low","medium","high"].includes(e.graphicsQuality)&&(j=e.graphicsQuality),"boolean"==typeof e.showFps&&(G=e.showFps),"boolean"==typeof e.autoJumpEnabled&&(N=e.autoJumpEnabled),"boolean"==typeof e.autoLod&&(_autoLod=e.autoLod),"number"==typeof e.touchScale&&e.touchScale>=.75&&e.touchScale<=1.35&&(_touchScale=e.touchScale),e.keybinds&&"object"==typeof e.keybinds&&(_keybinds={..._DEFAULT_KEYS,...e.keybinds})
}catch{}function W(){
  try{
    localStorage.setItem(n,JSON.stringify({
      renderRadius:D,touchSensitivity:A,mouseSensitivity:P,baseFov:F,graphicsQuality:j,showFps:G,autoJumpEnabled:N,autoLod:_autoLod,touchScale:_touchScale,keybinds:_keybinds
    }))
  }catch{}
}document.body.classList.toggle("is-mobile",_);
const Y=document.getElementById("viewport"),q=new THREE.WebGLRenderer({
  canvas:Y,antialias:!_,powerPreference:"high-performance"
});
q.setPixelRatio(Math.min(window.devicePixelRatio||1,_?1.5:2)),q.setSize(window.innerWidth,window.innerHeight),q.shadowMap.enabled=!1;
const K=new THREE.Scene;
K.background=new THREE.Color("#87ceeb"),K.fog=new THREE.Fog("#87ceeb",34,96);
const O=new THREE.PerspectiveCamera(72,window.innerWidth/window.innerHeight,.08,720);
O.rotation.order="YXZ",K.add(O);
const V=new THREE.HemisphereLight("#dbeafe","#475569",.58);
K.add(V);
const U=new THREE.DirectionalLight("#fffbeb",.72);
U.position.set(28,64,24),U.shadow.mapSize.set(1024,1024),U.shadow.camera.near=10,U.shadow.camera.far=140;
U.shadow.camera.left=-34,U.shadow.camera.right=34,U.shadow.camera.top=34,U.shadow.camera.bottom=-34,U.shadow.bias=-6e-4,U.shadow.normalBias=.14,K.add(U),K.add(U.target);
const X=$(K),J=C(K),_heldLight=new THREE.PointLight(16760150,1.4,13,1.6);
_heldLight.visible=!1,K.add(_heldLight),_minecartMesh=_createMinecartMesh(),_minecartMesh.visible=!1,K.add(_minecartMesh);
function Q(e){
  D=Math.max(2,Math.min(32,Math.round(e)));
  const t=(D+.6)*o;
  K.fog.near=Math.max(24,.68*t),K.fog.far=1.06*t,O.far=Math.max(720,t+160),O.updateProjectionMatrix(),lt="",W();
  const n=`${D} 청크 (${(2*D+1)*o}m)`;
  En&&(En.value=String(D)),xn&&(xn.textContent=n),Mn&&(Mn.value=String(D)),wn&&(wn.textContent=n)
}let Z=!0,ee=!1,te=!1,ne=0,oe=-.12,se=0,ae=null,ie="";
const re=()=>!Z&&(ee||_&&te);
function de(){
  if(!Z){
    if(_)return te=!0,Vs.classList.add("hidden"),Us.classList.remove("hidden"),void Na.classList.remove("hidden");
    if(Y.requestPointerLock){
      const e=()=>{
        try{
          const e=Y.requestPointerLock();
          e&&"function"==typeof e.catch&&e.catch((()=>{}))
        }catch{}
      };
      try{
        const t=Y.requestPointerLock({
          unadjustedMovement:!0
        });
        t&&"function"==typeof t.catch&&t.catch(e)
      }catch{
        e()
      }
    }
  }
}function ce(){
  if(te=!1,Ws=!1,ti=!1,Ga=!1,ei=!1,Oa=0,Va=0,qa=null,Ua=null,Ra.clear(),clearTimeout(Za),Ya&&(Ya.style.transform="translate(-50%, -50%)"),ai&&ai.classList.remove("active-toggle"),document.pointerLockElement&&document.exitPointerLock)try{
    document.exitPointerLock()
  }catch{}Us.classList.add("hidden"),Na.classList.add("hidden")
}window.addEventListener("blur",(()=>{
  Ra.clear(),Ga=!1,Ws=!1,ei=!1,Oa=0,Va=0,qa=null,Ua=null,Ya&&(Ya.style.transform="translate(-50%, -50%)")
}));
window.addEventListener("touchstart",(function(){
  _||(_=!0,document.body.classList.add("is-mobile"),to(),Z||en.dead||la||wa()||(te=!0,Vs.classList.add("hidden"),Us.classList.remove("hidden"),Na.classList.remove("hidden")))
}),{
  passive:!0,once:!0
});
let le=0;
document.addEventListener("pointerlockchange",(()=>{
  ee=document.pointerLockElement===Y,ee&&(le=performance.now()),Z||(ee?(Vs.classList.add("hidden"),Us.classList.remove("hidden")):_||(Ws=!1,Us.classList.add("hidden"),en.dead||la||wa()||Vs.classList.remove("hidden")))
})),document.addEventListener("mousemove",(e=>{
  if(!ee||Z)return;if(performance.now()-le<70)return;const t=e.movementX||0,n=e.movementY||0;if(Math.abs(t)>220||Math.abs(n)>220)return;const o=Math.max(-140,Math.min(140,t)),s=Math.max(-140,Math.min(140,n)),a=.0022*P;ne-=o*a,oe=Math.max(-1.48,Math.min(1.48,oe-s*a))
}));
const ue=L();
q?.capabilities?.getMaxAnisotropy&&(ue.anisotropy=Math.min(4,q.capabilities.getMaxAnisotropy()));
const me=new THREE.MeshLambertMaterial({
  map:ue,vertexColors:!0
});
me.onBeforeCompile=e=>{
  e.vertexShader="attribute vec4 aTile;\nvarying vec4 vTile;\n"+e.vertexShader.replace("#include <uv_vertex>","#include <uv_vertex>\nvTile = aTile;"),e.fragmentShader="varying vec4 vTile;\n"+e.fragmentShader.replace("#include <map_fragment>","#ifdef USE_MAP\n      vec2 tiledUv = vTile.xy + clamp(fract(vUv), 0.002, 0.998) * vTile.zw;\n      vec4 texelColor = texture2D( map, tiledUv );\n      texelColor = mapTexelToLinear( texelColor );\n      diffuseColor *= texelColor;\n    #endif")
};
const he=new THREE.MeshLambertMaterial({
  map:ue,vertexColors:!0,transparent:!0,opacity:.78,side:THREE.DoubleSide,depthWrite:!1
}),pe=new THREE.MeshLambertMaterial({
  map:ue,vertexColors:!0,alphaTest:.45,side:THREE.FrontSide
}),fe=new Map,ye=new Map;
for(const e of r){
  const t=i[e],{
    texture:n,dataUrl:o
  }=B(e,t);
  ye.set(e,o),fe.set(e,new THREE.MeshLambertMaterial({
    map:n,transparent:Boolean(t.transparent||t.cross),alphaTest:t.cross?.45:0,opacity:t.opacity??1,emissive:t.emissive?new THREE.Color(t.emissive):new THREE.Color("#000000"),emissiveIntensity:t.emissive?.65:0
  }))
}const ve=new Map,ge=new Map;
for(const[e,t]of Object.entries(m))if("block"===t.kind)ve.set(e,ye.get(t.block));
else{
  const{
    texture:n,dataUrl:o
  }=I(e,t);
  ve.set(e,o),ge.set(e,n)
}const be=z();
function Ee(e,t="slot-swatch"){
  const n=m[e],o=ve.get(e);
  return o?`<img class="${t} pixel-icon" src="${o}" alt="${n?.name||e}" />`:`<span class="slot-emoji">${n?.emoji||"?"}</span>`
}const xe=[];
for(let e=0;e<6;e++){
  const t=document.createElement("canvas");
  t.width=16,t.height=16;
  const n=t.getContext("2d");
  n.clearRect(0,0,16,16),n.fillStyle="rgba(10, 14, 23, 0.85)";
  const o=e+2;
  for(let t=0;t<o;t++){
    let o=8,s=8;
    const a=2.15*t+.4*e;
    for(let t=0;t<e+3;t++)o=Math.max(0,Math.min(15,Math.round(o+1.4*Math.cos(a+.35*t)))),s=Math.max(0,Math.min(15,Math.round(s+1.4*Math.sin(a-.35*t)))),n.fillRect(o,s,1,1)
  }const s=new THREE.CanvasTexture(t);
  s.magFilter=THREE.NearestFilter,s.minFilter=THREE.NearestFilter,xe.push(s)
}const Me=new THREE.MeshBasicMaterial({
  map:xe[0],transparent:!0,depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-1
}),we=new THREE.Mesh(new THREE.BoxGeometry(1.018,1.018,1.018),Me);
we.visible=!1,K.add(we);
const ke=[],Le=new THREE.BoxGeometry(.13,.13,.13),Te=new Map;
function Be(e,t,n,o,s=9){
  "ultra_low"===j?s=Math.max(1,Math.floor(.3*s)):"low"===j&&(s=Math.max(2,Math.floor(.45*s)));
  const r=_maxParticles();
  let a=Te.get(o);
  a||(a=new THREE.MeshLambertMaterial({
    color:o
  }),Te.set(o,a));
  for(let o=0;o<s;o++){
    for(;ke.length>=r;){
      const e=ke.shift();
      e&&K.remove(e.mesh)
    }const o=new THREE.Mesh(Le,a);
    o.position.set(e+.7*(Math.random()-.5),t+.7*(Math.random()-.5),n+.7*(Math.random()-.5)),K.add(o),ke.push({
      mesh:o,vx:4.2*(Math.random()-.5),vy:2.2+3.4*Math.random(),vz:4.2*(Math.random()-.5),life:.35+.25*Math.random(),maxLife:.55
    })
  }
}const Ie=new THREE.MeshLambertMaterial({
  color:"#e5b887"
}),ze=new THREE.MeshLambertMaterial({
  color:"#6b4423"
}),He=new THREE.Group;
He.position.set(.44,-.36,-.64),He.rotation.set(.25,.55,.08),He.visible=!1;
const $e=new THREE.Mesh(new THREE.BoxGeometry(.24,.24,.24),Ie);
He.add($e);
const Ce=new THREE.Group,Se=new THREE.Mesh(new THREE.BoxGeometry(.055,.42,.055),ze);
Ce.add(Se);
const Re=new THREE.MeshLambertMaterial({
  color:"#94a3b8"
}),_e=new THREE.Group,De=new THREE.Mesh(new THREE.BoxGeometry(.32,.075,.075),Re);
De.position.set(0,.19,0);
const Ae=new THREE.Mesh(new THREE.BoxGeometry(.07,.08,.07),Re);
Ae.position.set(-.15,.14,0);
const Pe=new THREE.Mesh(new THREE.BoxGeometry(.07,.08,.07),Re);
Pe.position.set(.15,.14,0),_e.add(De,Ae,Pe);
const Fe=new THREE.Group,je=new THREE.Mesh(new THREE.BoxGeometry(.2,.05,.07),ze);
je.position.set(0,.04,0);
const Ge=new THREE.Mesh(new THREE.BoxGeometry(.08,.36,.04),Re);
Ge.position.set(0,.23,0),Fe.add(je,Ge),Ce.add(_e,Fe),Ce.visible=!1,He.add(Ce);
const Ne=new THREE.MeshLambertMaterial({
  transparent:!0,alphaTest:.5,side:THREE.FrontSide,emissive:new THREE.Color("#334155"),emissiveIntensity:.35
}),We=new THREE.PlaneGeometry(.36,.36),Ye=new THREE.PlaneGeometry(.46,.46);
{
  const e=Ye.attributes.uv;
  for(let t=0;t<e.count;t++)e.setX(t,1-e.getX(t));
  e.needsUpdate=!0
}const qe=new THREE.Mesh(We,Ne);
qe.visible=!1,He.add(qe);
let Ke="block";
O.add(He);
let Oe=0;
const Ve=new Set,_torchCoords=new Map,_origVeAdd=Ve.add.bind(Ve),_origVeDel=Ve.delete.bind(Ve),_origVeClr=Ve.clear.bind(Ve);
Ve.add=e=>(_torchCoords.has(e)||_torchCoords.set(e,e.split(",").map(Number)),_origVeAdd(e)),Ve.delete=e=>(_torchCoords.delete(e),_origVeDel(e)),Ve.clear=()=>(_torchCoords.clear(),_origVeClr());
const Ue=[];
for(let e=0;e<6;e++){
  const e=new THREE.PointLight(16757844,1.4,12,1.7);
  e.visible=!1,K.add(e),Ue.push(e)
}const Xe=new THREE.BoxGeometry(1,1,1),Je=new Map,Qe=new Map,_chunkEdits=new Map,_origQeSet=Qe.set.bind(Qe),_origQeClear=Qe.clear.bind(Qe);
Qe.set=(e,t)=>{
  const n=e.split(","),s=Number(n[0]),a=Number(n[1]),i=Number(n[2]),r=Math.floor(s/o),d=Math.floor(i/o),c=`${r},${d}`;
  let l=_chunkEdits.get(c);
  return l||(l=new Map,_chunkEdits.set(c,l)),l.set(e,[s-r*o,a,i-d*o,t]),_origQeSet(e,t)
},Qe.clear=()=>(_chunkEdits.clear(),_origQeClear());
const Ze=new Map,et=new Map;
let tt=0,nt=!1,ot=0;
const st=[],at=[];
let it=1001,rt=0,dt=0,ct=a+2,lt="",ut=null;
const mt=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.008,1.008,1.008)),new THREE.LineBasicMaterial({
  color:"#0f172a",transparent:!0,opacity:.82
}));
mt.visible=!1,K.add(mt);
const ht=new THREE.MeshBasicMaterial({
  color:"#38bdf8",transparent:!0,opacity:.24,depthWrite:!1
}),pt=new THREE.Mesh(new THREE.BoxGeometry(.99,.99,.99),ht);
pt.visible=!1,K.add(pt);
const ft=t("","#38bdf8");
ft.userData.tag&&(ft.userData.tag.visible=!1),ft.visible=!1,K.add(ft);
const yt=new THREE.Group;
{
  const e=new THREE.MeshLambertMaterial({
    color:"#8b5a2b"
  }),t=new THREE.MeshLambertMaterial({
    color:"#5c3818"
  }),n=new THREE.Mesh(new THREE.BoxGeometry(1.25,.14,1.85),e);
  n.position.set(0,.08,0);
  const o=new THREE.Mesh(new THREE.BoxGeometry(.14,.42,1.85),t);
  o.position.set(-.56,.28,0);
  const s=new THREE.Mesh(new THREE.BoxGeometry(.14,.42,1.85),t);
  s.position.set(.56,.28,0);
  const a=new THREE.Mesh(new THREE.BoxGeometry(1.25,.42,.16),t);
  a.position.set(0,.28,-.86);
  const i=new THREE.Mesh(new THREE.BoxGeometry(1.25,.42,.16),t);
  i.position.set(0,.28,.86),yt.add(n,o,s,a,i)
}yt.visible=!1,K.add(yt);
let vt=!1,gt=!1,bt=0,Et=!1,xt=!1,Mt=!1,wt=null,kt=[],Lt=null;
const Tt=new Set(["dirt","grass","savanna_grass","jungle_grass","sand","gravel","snow","clay","farmland"]);
const Bt=(e,t,n)=>`${e},${t},${n}`,It=e=>Math.floor(e/o),zt=(e,t)=>`${e},${t}`,Ht=(e,t,n)=>t<<8|n<<4|e;
function $t(e,t,n=!1){
  if(!e||!e.idx||0===e.idx.length)return null;
  const o=new THREE.BufferGeometry;
  o.setAttribute("position",new THREE.BufferAttribute(e.pos,3)),o.setAttribute("normal",new THREE.BufferAttribute(e.nor,3)),o.setAttribute("uv",new THREE.BufferAttribute(e.uv,2)),n&&e.tile&&o.setAttribute("aTile",new THREE.BufferAttribute(e.tile,4)),o.setAttribute("color",new THREE.BufferAttribute(e.col,3)),o.setIndex(new THREE.BufferAttribute(e.idx,1)),o.computeBoundingSphere();
  const s=new THREE.Mesh(o,t);
  return s.frustumCulled=!0,s
}function Ct(e,t){
  for(const t of e.meshes)K.remove(t),t.geometry.dispose();
  e.meshes.length=0;
  const n=$t(t.opaque,me,!0);
  n&&(n.castShadow=!0,n.receiveShadow=!0,K.add(n),e.meshes.push(n));
  const o=$t(t.trans,he,!1);
  o&&(K.add(o),e.meshes.push(o));
  const s=$t(t.cross,pe,!1);
  s&&(K.add(s),e.meshes.push(s)),e.dirty=!1
}const St=[];
let Rt=0;
const _t=new Set,Dt=_?2:Math.min(4,navigator.hardwareConcurrency||4);
for(let e=0;e<Dt;e++)try{
  const e=new Worker("./chunk-worker.js?v=50");
  e.onmessage=e=>{
    const{
      cx:t,cz:n,seed:s,dimension:_wDim,isDistant:a,structureChests:i,structureTorches:r,buffer:d,opaque:c,trans:l,cross:u
    }=e.data,m=zt(t,n);
    if(_t.delete(m),s!==it||(_wDim||"overworld")!==_dimension)return;
    const h=Je.get(m),p=Boolean(h&&h.isDistant&&!a);
    if(h&&(!h.isDistant||a))return;
    h&&Nt(m);
    const f={
      cx:t,cz:n,data:new Uint8Array(d),meshes:[],dirty:!1,isDistant:Boolean(a)
    };
    if(Ct(f,{
      opaque:c,trans:l,cross:u
    }),p)for(const[e,o]of[[t-1,n],[t+1,n],[t,n-1],[t,n+1]]){
      const t=Je.get(zt(e,o));
      t&&!t.isDistant&&(t.dirty=!0)
    }if(!a&&_chunkEdits.size>0){
      for(const[e,o]of[[t-1,n],[t+1,n],[t,n-1],[t,n+1]])if(_chunkEdits.has(zt(e,o))){
        f.dirty=!0;
        break
      }
    }if(Je.set(m,f),Array.isArray(i))for(const e of i)if(!Ze.has(e.key)&&!Qe.has(e.key)){
      const t=Array(18).fill(null);
      e.loot.forEach(((e,n)=>{
        n<18&&(t[n]={
          ...e
        })
      })),Ze.set(e.key,t)
    }if(Array.isArray(r))for(const e of r){
      const t=Qe.has(e)?Qe.get(e):"torch";
      _isLightBlk(t)&&Ve.add(e)
    }
  },e.onerror=()=>{
    const t=St.indexOf(e);
    -1!==t&&St.splice(t,1),_t.clear()
  },St.push(e)
}catch{
  break
}function At(e,t,n){
  if(t<0)return d.bedrock;
  if(t>=s)return 0;
  const i=It(e),r=It(n),c=Je.get(zt(i,r));
  if(c){
    const s=e-i*o,a=n-r*o;
    return c.data[Ht(s,t,a)]
  }const l=Bt(e,t,n);
  if(Qe.has(l)){
    const e=Qe.get(l);
    return e&&d[e]||0
  }if("nether"===_dimension){
    const{h:nh,ceil:nc}=_getNetherCol(e,n,it);
    return 0===t||t===s-1?d.bedrock:t<=nh?d.netherrack||d.stone:t<=22?d.lava||u:t>=nc?d.netherrack||d.stone:0
  }const{
    h:m
  }=b(e,n,it);
  return 0===t?d.bedrock:t<m?g(e,t,n,it,m)?0:d.stone:t===m?m>=a+2&&g(e,t,n,it,m)?0:d.stone:t<=a?u:0
}function Pt(e,t,n){
  return c[At(e,t,n)]||null
}const Ft=(e,t,n)=>{
  const o=Pt(e,t,n);
  return Boolean(o&&i[o]?.solid)
},jt=(e,t,n)=>At(e,t,n)===u;
function Gt(e,t){
  const n=new Uint8Array(o*s*o),i=e*o,r=t*o;
  if("nether"===_dimension){
    const nr=d.netherrack||d.stone,lv=d.lava||u;
    for(let x0=0;x0<o;x0++)for(let z0=0;z0<o;z0++){
      const{h:nh,ceil:nc}=_getNetherCol(i+x0,r+z0,it);
      n[Ht(x0,0,z0)]=d.bedrock,n[Ht(x0,s-1,z0)]=d.bedrock;
      for(let y0=1;y0<=nh;y0++)n[Ht(x0,y0,z0)]=nr;
      if(nh<22)for(let y0=nh+1;y0<=22;y0++)n[Ht(x0,y0,z0)]=lv;
      for(let y0=nc;y0<s-1;y0++)n[Ht(x0,y0,z0)]=nr
    }
    for(const[lx,ly,lz,bid]of Wt(e,t))lx>=0&&lx<o&&lz>=0&&lz<o&&ly>=0&&ly<s&&(n[Ht(lx,ly,lz)]=bid);
    return{cx:e,cz:t,data:n,meshes:[],dirty:!0,isDistant:!1}
  }
  const c=new Int16Array(324),l=new Array(256);
  for(let e=-1;e<=16;e++)for(let t=-1;t<=16;t++){
    const n=b(i+e,r+t,it);
    c[18*(e+1)+(t+1)]=n.h,e>=0&&e<16&&t>=0&&t<16&&(l[16*e+t]=n.biome)
  }for(let e=0;e<o;e++){
    const t=i+e;
    for(let i=0;i<o;i++){
      const m=r+i,h=c[18*(e+1)+(i+1)],p=l[16*e+i],f=Math.max(Math.abs(c[18*(e+2)+(i+1)]-h),Math.abs(c[18*e+(i+1)]-h),Math.abs(c[18*(e+1)+(i+2)]-h),Math.abs(c[18*(e+1)+i]-h)),y="mountain"===p&&h>=a+9||f>=3,b="desert"===p||h<=a+1;
      n[Ht(e,0,i)]=d.bedrock;
      for(let o=1;o<h;o++){
        if(g(t,o,m,it,h)){
          o<=10&&d.lava&&(n[Ht(e,o,i)]=d.lava);
          continue
        }let s=o<=16?d.deepslate:d.stone;
        if(!y&&o>=h-3)s=b?d.sand:d.dirt;
        else{
          const e=v(31*t+17*o,23*m+11*o,_mixSeed(it,555));
          o<=14&&e<.036?s=d.diamond:o<=18&&d.redstone_ore&&e>=.036&&e<.058?s=d.redstone_ore:o<=24&&d.gold&&e>=.058&&e<.082?s=d.gold:o<=34&&e<.125?s=d.iron:o<=56&&e<.17&&(s=d.coal)
        }n[Ht(e,o,i)]=s
      }let E=d.grass;
      if(y?E=h>=a+16?d.snow:d.stone:b?E=d.sand:"snow"===p||h>=a+16?E=d.snow:"savanna"===p?E=d.savanna_grass:"jungle"===p&&(E=d.jungle_grass),h>=a+2&&g(t,h,m,it,h)||(n[Ht(e,h,i)]=E),h<a)for(let t=h+1;t<=a;t++)n[Ht(e,t,i)]=u;
      if(0!==n[Ht(e,h,i)]&&h<=a+1&&h>=a-3&&!y&&_valueNoise2D(.08*t,.08*m,_mixSeed(it,3137))>.62&&(n[Ht(e,h,i)]=d.clay),0!==n[Ht(e,h,i)]&&h>a+1&&!y&&h+1<s){
        const a=v(t,m,it+999);
        let r=!1;
        if(e>=2&&e<=o-3&&i>=2&&i<=o-3&&f<=1&&(Math.abs(t)>3||Math.abs(m)>3))if("desert"===p&&E===d.sand&&a<.012){
          const t=2+(a<.005?1:0);
          for(let o=1;o<=t&&h+o<s;o++)n[Ht(e,h+o,i)]=d.cactus;
          r=!0
        }else if("savanna"===p&&E===d.savanna_grass&&a<.011&&e>=3&&e<=o-4&&i>=3&&i<=o-4){
          const a=v(t+19,m-5,it+411)<.5?1:-1;
          for(let t=1;t<=3&&h+t<s;t++)n[Ht(e,h+t,i)]=d.acacia_log;
          const c=e+a;
          for(let e=4;e<=5&&h+e<s;e++)n[Ht(c,h+e,i)]=d.acacia_log;
          for(let e=-2;e<=2;e++)for(let t=-2;t<=2;t++){
            if(2===Math.abs(e)&&2===Math.abs(t))continue;
            const a=c+e,r=i+t,l=h+5;
            a>=0&&a<o&&r>=0&&r<o&&l<s&&0===n[Ht(a,l,r)]&&(n[Ht(a,l,r)]=d.acacia_leaves)
          }if(h+6<s)for(let e=-1;e<=1;e++)for(let t=-1;t<=1;t++){
            const s=c+e,a=i+t;
            s>=0&&s<o&&a>=0&&a<o&&0===n[Ht(s,h+6,a)]&&(n[Ht(s,h+6,a)]=d.acacia_leaves)
          }r=!0
        }else if("jungle"===p&&E===d.jungle_grass&&a<.044){
          const t=7+(a<.018?3:a<.032?2:0);
          for(let o=1;o<=t&&h+o<s;o++)n[Ht(e,h+o,i)]=d.jungle_log;
          for(let o=-2;o<=2;o++)for(let a=-2;a<=2;a++)for(let r=t-1;r<=t+1;r++){
            if(2===Math.abs(o)&&2===Math.abs(a)&&r!==t)continue;
            if(0===o&&0===a&&r<=t)continue;
            const c=h+r;
            if(c<s){
              const t=Ht(e+o,c,i+a);
              0===n[t]&&(n[t]=d.jungle_leaves)
            }
          }const o=h+t+2;
          if(o<s)for(let t=-1;t<=1;t++)for(let s=-1;s<=1;s++){
            const a=Ht(e+t,o,i+s);
            0===n[a]&&(n[a]=d.jungle_leaves)
          }r=!0
        }else if(E===d.grass||E===d.snow){
          const o="forest"===p?.032:"snow"===p?.015:.008;
          if(a<o){
            const c="forest"===p&&v(t+7,m-13,it+333)<.45?d.birch_log:d.log,l=E===d.snow?d.snow_leaves:d.leaves,u=4+(a<.35*o?1:0);
            for(let t=1;t<=u&&h+t<s;t++)n[Ht(e,h+t,i)]=c;
            for(let t=-2;t<=2;t++)for(let o=-2;o<=2;o++)for(let a=u;a<=u+1;a++){
              if(2===Math.abs(t)&&2===Math.abs(o))continue;
              if(0===t&&0===o&&a===u)continue;
              const r=h+a;
              if(r<s){
                const s=Ht(e+t,r,i+o);
                0===n[s]&&(n[s]=l)
              }
            }const f=h+u+2;
            if(f<s)for(let t=-1;t<=1;t++)for(let o=-1;o<=1;o++){
              const s=Ht(e+t,f,i+o);
              0===n[s]&&(n[s]=l)
            }r=!0
          }
        }if(!r&&(E===d.grass||E===d.savanna_grass||E===d.jungle_grass)&&0===n[Ht(e,h+1,i)]){
          const o=v(5*t+3,7*m-11,it+2222),s="jungle"===p?.28:"savanna"===p?.22:.14,a="jungle"===p?.055:.025;
          ("plains"===p||"forest"===p)&&o<.012?n[Ht(e,h+1,i)]=d.pumpkin:o<a?n[Ht(e,h+1,i)]=d.flower:o<s&&(n[Ht(e,h+1,i)]=d.tall_grass)
        }
      }
    }
  }for(const[o,a]of Qe.entries()){
    const c=o.split(","),l=Number(c[0]),u=Number(c[1]),m=Number(c[2]);
    u>=0&&u<s&&It(l)===e&&It(m)===t&&(n[Ht(l-i,u,m-r)]=a&&d[a]||0)
  }return{
    cx:e,cz:t,data:n,meshes:[],dirty:!0
  }
}function Nt(e){
  const t=Je.get(e);
  if(t){
    for(const e of t.meshes)K.remove(e),e.geometry.dispose();
    Je.delete(e)
  }
}function Wt(e,t){
  const n=_chunkEdits.get(zt(e,t));
  if(!n||0===n.size)return[];
  const o=[];
  for(const[e,a,i,r]of n.values())a>=0&&a<_MAX_Y&&o.push([e,a,i,r&&d[r]||0]);
  return o
}function Yt(e,t,n=3,o=!1){
  const s=It(Math.round(e)),a=It(Math.round(t)),i=D,r=`${s},${a},${i}`,c=(i+.5)*(i+.5),u=(i+2)*(i+2);
  if(r!==lt){
    lt=r;
    for(const[e,t]of Je.entries()){
      const n=t.cx-s,o=t.cz-a;
      n*n+o*o>u&&Nt(e)
    }
  }let m=0;
  const h=-Math.sin(ne),p=-Math.cos(ne),f=[],y=i>14?64:28,v=_t.size<y;
  for(let e=-i;e<=i;e++)for(let t=-i;t<=i;t++){
    const i=e*e+t*t;
    if(i>c)continue;
    const r=s+e,d=a+t,l=zt(r,d);
    let u=Je.get(l);
    if(!u||u.isDistant&&i<=144){
      if(St.length>0&&(!o||0!==e||0!==t)){
        if(v&&!_t.has(l)){
          const n=Math.sqrt(i)||1,o=(e*h+t*p)/n;
          f.push({
            cx:r,cz:d,k:l,isDistant:i>196,score:n-2.4*o
          })
        }continue
      }if(!u&&m<n)u=Gt(r,d),Je.set(l,u);
      else if(!u)continue
    }u&&u.dirty&&m<n&&(Ct(g=u,x(g.data,g.cx,g.cz,At)),m++)
  }var g;
  if(f.length>0&&_t.size<y){
    f.sort(((e,t)=>e.score-t.score));
    for(const e of f){
      if(_t.size>=y)break;
      _t.add(e.k);
      const t=St[Rt];
      Rt=(Rt+1)%St.length,t.postMessage({
        cx:e.cx,cz:e.cz,seed:it,dimension:_dimension,isDistant:Boolean(e.isDistant),blockIds:d,idToTiles:l,edits:Wt(e.cx,e.cz)
      })
    }
  }
}function qt(e,t,n,o){
  let a=t;
  for(;a>1&&!Ft(e,a-1,n);)a--;
  for(;a<_MAX_Y-1&&st.some((t=>t.x===e&&t.z===n&&t.targetY===a));)a++;
  const i=new THREE.Mesh(Xe,fe.get(o));
  i.position.set(e,t,n),K.add(i),st.push({
    x:e,z:n,targetY:a,type:o,mesh:i,vy:0
  })
}function Kt(e,t,n,a){
  const i=It(e),r=It(n),c=Je.get(zt(i,r));
  c&&t>=0&&t<s&&(c.data[Ht(e-i*o,t,n-r*o)]=a&&d[a]||0),function(e,t){
    const n=It(e),s=It(t),a=Je.get(zt(n,s));
    a&&(a.dirty=!0);
    const i=e-n*o,r=t-s*o;
    if(0===i){
      const e=Je.get(zt(n-1,s));
      e&&(e.dirty=!0)
    }if(i===o-1){
      const e=Je.get(zt(n+1,s));
      e&&(e.dirty=!0)
    }if(0===r){
      const e=Je.get(zt(n,s-1));
      e&&(e.dirty=!0)
    }if(r===o-1){
      const e=Je.get(zt(n,s+1));
      e&&(e.dirty=!0)
    }
  }(e,n)
}function Ot(e,t,n,o,{
  checkGravity:a=!0,withSound:r=!1,broadcast:d=!1,recordEdit:c=!0,allowReplace:l=!1
}={}){
  if(e=Math.round(e),t=Math.round(t),n=Math.round(n),t<1||t>=_MAX_Y||!i[o])return!1;
  const u=Pt(e,t,n),m="door_closed"===u&&"door_open"===o||"door_open"===u&&"door_closed"===o||"door_top_closed"===u&&"door_top_open"===o||"door_top_open"===u&&"door_top_closed"===o;
  if(!l&&u&&"water"!==u&&"lava"!==u&&!i[u]?.cross&&!m)return!1;
  if(r&&w("place",i[o]?.mat||"dirt"),d&&Ia.sendBlockAdd(e,t,n,o),a&&i[o].gravity&&t>1&&!Ft(e,t-1,n))return qt(e,t,n,o),!0;
  const h=Bt(e,t,n);
  return c&&Qe.set(h,o),_isLightBlk(o)?Ve.add(h):_isLightBlk(u)&&Ve.delete(h),Kt(e,t,n,o),!0
}function Vt(e,t,n,{
  withSound:o=!1,broadcast:a=!1,recordEdit:r=!0,allowWater:d=!1,skipPair:c=!1,dropChest:y=!1
}={}){
  const l=Pt(e,t,n);
  if(!l||"bedrock"===l||("water"===l||"lava"===l)&&!d)return!1;
  const u=Bt(e,t,n);
  if(r&&Qe.set(u,null),_isLightBlk(l)&&Ve.delete(u),"sign"===l&&et.delete(u),"chest"===l){
    const o=Ze.get(u),s=a||!Ia.isConnected||y&&Ia.isHost;
    if(Array.isArray(o)&&s)for(const s of o)if(s&&s.id&&s.count>0){
      const o="number"==typeof s.dur?s.dur:null,i=s.maxDur||null,r=_mkDropId();
      J.spawn(e,t+.2,n,s.id,s.count,fe,m,ge,o,i,{
        dropId:r
      }),(a||y&&Ia.isHost)&&Ia.isConnected&&Ia.sendItemDrop(e,t+.2,n,s.id,s.count,o,i,r)
    }Ze.delete(u),Vo===u&&(ns(),ma("열려 있던 상자가 파괴되었습니다."))
  }if(Kt(e,t,n,null),Be(e,t,n,i[l]?.base||"#94a3b8",9),o&&w("break",i[l]?.mat||"dirt"),a&&Ia.sendBlockRemove(e,t,n),!c)if("door_closed"===l||"door_open"===l){
    const o=Pt(e,t+1,n);
    "door_top_closed"!==o&&"door_top_open"!==o||Vt(e,t+1,n,{
      withSound:!1,broadcast:a,recordEdit:r,skipPair:!0
    })
  }else if("door_top_closed"===l||"door_top_open"===l){
    const o=Pt(e,t-1,n);
    "door_closed"!==o&&"door_open"!==o||Vt(e,t-1,n,{
      withSound:!1,broadcast:a,recordEdit:r,skipPair:!0
    })
  }else if("bed"===l||"bed_head"===l){
    const o="bed"===l?"bed_head":"bed";
    for(const[s,i]of[[1,0],[-1,0],[0,1],[0,-1]])if(Pt(e+s,t,n+i)===o){
      Vt(e+s,t,n+i,{
        withSound:!1,broadcast:a,recordEdit:r,skipPair:!0
      });
      break
    }ut&&ut[1]===t+1&&Math.abs(ut[0]-e)<=1&&Math.abs(ut[2]-n)<=1&&(ut=null)
  }const _abv=Pt(e,t+1,n);
  if(!c&&_abv&&(i[_abv]?.cross||"torch"===_abv&&!Ft(e,t+1,n-1)&&!Ft(e,t+1,n+1)&&!Ft(e-1,t+1,n)&&!Ft(e+1,t+1,n))){
    const o=i[_abv]?.drop;
    Vt(e,t+1,n,{
      withSound:!1,broadcast:a,recordEdit:r,skipPair:!0
    }),o&&J.spawn(e,t+1,n,o,1,fe,m,ge)
  }return function(e,t,n){
    let o=t;
    for(;o<_MAX_Y;){
      const t=Pt(e,o,n);
      if(!t||!i[t]?.gravity)break;
      Qe.set(Bt(e,o,n),null),Kt(e,o,n,null),qt(e,o,n,t),o++
    }
  }(e,t+1,n),!0
}function Ut(e,t){
  if("nether"===_dimension){
    for(let n=84;n>=2;n--)if(Ft(e,n,t)&&!Ft(e,n+1,t)&&!Ft(e,n+2,t))return n+1;
    return 32
  }
  for(let n=s-1;n>=0;n--)if(Ft(e,n,t))return n+1;
  return a+2
}function Xt(e,t,n){
  for(let o=Math.min(s-1,Math.floor(t+.6));o>=0;o--)if(Ft(e,o,n))return o+1;
  return 1
}function _saveDimState(dim){
  _dimEdits[dim]=new Map(Qe.entries()),_dimChests[dim]=new Map(Ze.entries()),_dimSigns[dim]=new Map(et.entries())
}
function _loadDimState(dim){
  Qe.clear(),Ze.clear(),et.clear(),Ve.clear();
  for(const[k,v]of(_dimEdits[dim]||new Map).entries())Qe.set(k,v),_isLightBlk(v)&&Ve.add(k);
  for(const[k,v]of(_dimChests[dim]||new Map).entries())Ze.set(k,v);
  for(const[k,v]of(_dimSigns[dim]||new Map).entries())et.set(k,v)
}
function _clearSceneWorld(){
  for(const e of Array.from(Je.keys()))Nt(e);
  _t.clear();
  for(const e of st)K.remove(e.mesh);st.length=0;
  for(const e of at)K.remove(e.mesh),e.mat?.dispose?.();at.length=0;
  for(const e of ke)K.remove(e.mesh);ke.length=0;
  for(const e of os)_disposeMob(e.mesh);os.length=0;
  for(const e of ss)K.remove(e.mesh);ss.length=0;
  J.clear(),Ve.clear();
  for(const e of Ue)e.visible=!1;
  lt="",document.getElementById("boss-bar-wrap")?.classList.add("hidden")
}
function _switchDimension(targetDim){
  if(targetDim===_dimension)return;
  _saveDimState(_dimension);
  const toN="nether"===targetDim;
  const tx=Math.round(toN?en.pos.x/8:en.pos.x*8),tz=Math.round(toN?en.pos.z/8:en.pos.z*8);
  _dimension=targetDim,_loadDimState(_dimension),_clearSceneWorld(),X.setDimension(_dimension),Ia.setLocalDimension(_dimension);
  const db=document.getElementById("dim-badge");db&&db.classList.toggle("hidden",!toN);
  const py=toN?Math.max(25,Math.min(58,_getNetherCol(tx,tz,it).h+1)):Math.max(a+1,b(tx,tz,it).h+1);
  Yt(tx,tz,9,!0);
  for(let dx=-1;dx<=2;dx++)for(let dz=-1;dz<=1;dz++){
    Ot(tx+dx,py-1,tz+dz,"obsidian",{checkGravity:!1,withSound:!1,broadcast:!0,allowReplace:!0});
    for(let dy=0;dy<=2;dy++)Vt(tx+dx,py+dy,tz+dz,{withSound:!1,broadcast:!0,allowWater:!0,skipPair:!0})
  }
  Ot(tx+2,py,tz,"nether_portal",{checkGravity:!1,withSound:!1,broadcast:!0,allowReplace:!0}),Ot(tx+2,py+1,tz,"nether_portal",{checkGravity:!1,withSound:!1,broadcast:!0,allowReplace:!0});
  en.pos.set(tx,py+.2,tz),en.vel.set(0,0,0),en.fallStartY=en.pos.y,_lastBiomeKey="",w("portal"),toN&&_unlockAdv("nether");
  ma(toN?"🔥 진짜 네더 차원에 도착했습니다! (좌표 1:8 축소 · 블레이즈/네더 요새 탐험)":"🌿 오버월드로 귀환했습니다!")
}
function Jt(e,t=[],n=null,o=null,s=null,a=null,i=null,r=null,d=null,c=0,nEdits=null,dim="overworld"){
  if(it=e,_dimension="nether"===dim?"nether":"overworld",_dimEdits.overworld.clear(),_dimEdits.nether.clear(),_dimChests.overworld.clear(),_dimChests.nether.clear(),_dimSigns.overworld.clear(),_dimSigns.nether.clear(),Ws=!1,Ys=null,qs=0,we.visible=!1,Gs&&Gs.classList.add("hidden"),_inMinecart=!1,_minecartMesh&&(_minecartMesh.visible=!1),_fishing&&(K.remove(_fishing.mesh),_fishing=null),_clearSceneWorld(),Qe.clear(),Ze.clear(),et.clear(),d&&"object"==typeof d)for(const[e,t]of Object.entries(d))"string"==typeof t&&et.set(e,t);
  ut=s||null,_armorSlots=_normalizeArmor(a),en.armor=_armorSlots.chest,en.armorEnch="number"==typeof c?c:0,en.hp="number"==typeof i?Math.max(1,Math.min(en.maxHp,i)):en.maxHp,en.hunger="number"==typeof r?Math.max(0,Math.min(en.maxHunger,r)):en.maxHunger,en.oxygen=10;
  for(const[e,n]of t)Qe.set(e,n),_isLightBlk(n)&&Ve.add(e);
  if(Array.isArray(nEdits))for(const[k,v]of nEdits)_dimEdits.nether.set(k,v);
  _saveDimState(_dimension),"nether"===_dimension&&(_loadDimState("nether")),X.setDimension(_dimension),Ia.setLocalDimension(_dimension);
  const db=document.getElementById("dim-badge");db&&db.classList.toggle("hidden","nether"!==_dimension);
  _regenLeft=0,_regenTick=0,_buffs.speed=0,_buffs.strength=0,_buffs.fire=0,_portalCharge=0,_lastTimeKey="",_lastCoordsKey="",_lastBiomeKey="";
  const _rb=document.getElementById("regen-badge"),_bb=document.getElementById("buffs-badge");
  _rb&&_rb.classList.add("hidden"),_bb&&_bb.classList.add("hidden");
  if(o&&"object"==typeof o)for(const[e,t]of Object.entries(o))Array.isArray(t)&&Ze.set(e,t.slice(0,18));
  const l=E(e);
  rt=l.x,dt=l.z,ct=l.h;
  Yt(n?n[0]:rt,n?n[2]:dt,9,!0),n?(en.pos.set(n[0],n[1],n[2]),en.vel.set(0,0,0),en.fallStartY=en.pos.y,en.dead=!1,On.classList.add("hidden")):ro(!1),Qn.textContent=`시드: ${it}`,no()
}function Qt(){
  _saveDimState(_dimension);
  return{
    seed:it,worldVersion:23,dimension:_dimension,edits:Array.from(_dimEdits.overworld.entries()),netherEdits:Array.from(_dimEdits.nether.entries()),chests:Object.fromEntries(Ze.entries()),signs:Object.fromEntries(et.entries()),worldTime:Is,dayCount:zs
  }
}function Zt(){
  if(Ia.isGuest&&Ia.roomCode)try{
    localStorage.setItem(`voxel-guest-inv-${Ia.roomCode}`,JSON.stringify({
      inventory:on,armor:en.armor,armorSlots:_armorSlots,offhand:_offhand,xp:en.xp,level:en.level
    }))
  }catch{}
  if(Ia.isServer&&_auth?.mode==="server"&&_auth.token&&!Z&&performance.now()-_lastServerSave>=15e3){
    _lastServerSave=performance.now(),Ia.sendPlayerSave(_getMyPlayerSaveData())
  }
}const en={
  pos:new THREE.Vector3(0,a+8,0),vel:new THREE.Vector3(0,0,0),halfW:.3,height:1.75,eyeHeight:1.56,grounded:!1,fallStartY:a+8,walkPhase:0,hp:20,maxHp:20,hunger:20,maxHunger:20,oxygen:10,drownTimer:0,armor:null,armorEnch:0,hungerTimer:0,regenTimer:0,dead:!1,hurtCooldown:0,xp:0,level:0,xpNext:20,lavaBurnTimer:0
},tn=36,nn=64,on=Array(tn).fill(null);
let sn=0,an=null;
function rn(){
  on.fill(null),cn("wood_pick",1),cn("apple",3),cn("torch",8)
}function dn(e,t,n={}){
  if(!m[e]||t<=0)return!1;
  const o=on.map((e=>e?{
    id:e.id,count:e.count
  }:null));
  for(const[e,t]of Object.entries(n)){
    let n=t;
    for(let t=0;t<o.length&&n>0;t++)if(o[t]?.id===e){
      const e=Math.min(n,o[t].count);
      o[t].count-=e,n-=e,o[t].count<=0&&(o[t]=null)
    }
  }const s="tool"===m[e].kind||"armor"===m[e].kind?1:nn;
  let a=t;
  if(s>1)for(let t=0;t<o.length&&a>0;t++)o[t]?.id===e&&o[t].count<s&&(a-=Math.min(s-o[t].count,a));
  for(let e=0;e<o.length&&a>0;e++)o[e]||(a-=Math.min(s,a));
  return a<=0
}function cn(e,t=1,n=null,o=null){
  if(!m[e]||t<=0)return!1;
  const s="tool"===m[e].kind||"armor"===m[e].kind?1:nn;
  let a=t;
  if(s>1)for(let t=0;t<tn&&a>0;t++)if(on[t]?.id===e&&on[t].count<s){
    const e=s-on[t].count,n=Math.min(e,a);
    on[t].count+=n,a-=n
  }for(let t=0;t<tn&&a>0;t++)if(!on[t]){
    const i=Math.min(s,a),r=o||m[e].maxDur,d="number"==typeof n?n:r;
    on[t]=r?{
      id:e,count:i,dur:d,maxDur:r
    }:{
      id:e,count:i
    },a-=i
  }return so(),ho.classList.contains("hidden")||Fo(),!(a>0)||(ma("인벤토리가 가득 찼습니다!"),!1)
}function ln(e){
  return on.reduce(((t,n)=>n?.id===e?t+n.count:t),0)
}function un(e,t=1){
  let n=t;
  for(let t=0;t<on.length&&n>0;t++)if(on[t]?.id===e){
    const e=Math.min(n,on[t].count);
    on[t].count-=e,n-=e,on[t].count<=0&&(on[t]=null)
  }so()
}function mn(e=1){
  const t=on[sn];
  t&&(t.count-=e,t.count<=0&&(on[sn]=null),so())
}function hn(e=1){
  const t=on[sn];
  if(!t)return;
  const n=t.maxDur||m[t.id]?.maxDur;
  if(n){
    if("number"!=typeof t.dur&&(t.dur=n),t.maxDur=n,t.dur-=e,t.dur<=0){
      const e=m[t.id]?.name||"도구";
      on[sn]=null,w("break","stone"),ma(`${e}의 내구도가 다해 부서졌습니다!`)
    }so()
  }
}function pn(e){
  if(!e)return"";
  const t=e.maxDur||m[e.id]?.maxDur;
  if(!t||"number"!=typeof e.dur||e.dur>=t)return"";
  const n=Math.max(0,Math.min(100,e.dur/t*100));
  return`<div class="slot-dur-bar"><div class="slot-dur-fill" style="width:${n}%;background:${n>50?"#4ade80":n>22?"#facc15":"#ef4444"}"></div></div>`
}const fn=document.getElementById("main-menu"),yn=document.getElementById("menu-world-name"),vn=document.getElementById("menu-seed"),gn=document.getElementById("saved-worlds-list"),bn=document.getElementById("menu-device-hint"),En=document.getElementById("menu-render-range"),xn=document.getElementById("menu-render-val"),Mn=document.getElementById("pause-render-range"),wn=document.getElementById("pause-render-val"),kn=document.getElementById("pause-sens-range"),Ln=document.getElementById("pause-sens-val"),Tn=document.getElementById("pause-mouse-range"),Bn=document.getElementById("pause-mouse-val"),In=document.getElementById("pause-fov-range"),zn=document.getElementById("pause-fov-val"),Hn=document.getElementById("pause-gfx-select"),$n=document.getElementById("pause-fps-chk"),Cn=document.getElementById("pause-autojump"),Sn=document.getElementById("fps-badge"),Rn=document.getElementById("topbar"),_n=document.getElementById("bottom-hud"),Dn=document.getElementById("chat-box"),An=document.getElementById("minimap-wrap"),Pn=S(document.getElementById("minimap-canvas"),b,a),Fn=document.getElementById("hp-bar"),jn=document.getElementById("hunger-bar"),Gn=document.getElementById("armor-bar"),Nn=document.getElementById("oxygen-bar"),Wn=document.getElementById("held-label"),Yn=document.getElementById("hotbar"),qn=document.getElementById("damage-flash"),Kn=document.getElementById("underwater-tint"),On=document.getElementById("death-overlay"),Vn=document.getElementById("death-reason"),Un=document.getElementById("time-badge"),Xn=document.getElementById("biome-badge"),Jn=document.getElementById("coords-badge"),Qn=document.getElementById("seed-badge");
function Zn(e){
  j=["ultra_low","low","medium","high"].includes(e)?e:"medium";
  const t="ultra_low"===j?.75:"low"===j?1:"high"===j?2:1.5;
  q.setPixelRatio(Math.min(window.devicePixelRatio||1,t));
  const n="high"===j;
  q.shadowMap.enabled=n,q.shadowMap.type=THREE.PCFSoftShadowMap,U.castShadow=n,X.setCloudsVisible("low"!==j&&"ultra_low"!==j),Hn&&(Hn.value=j),W()
}function eo(){
  kn&&(kn.value=String(A)),Ln&&(Ln.textContent=`${A.toFixed(1)}x`),Tn&&(Tn.value=String(P)),Bn&&(Bn.textContent=`${P.toFixed(1)}x`),In&&(In.value=String(F)),zn&&(zn.textContent=`${F}°`),Hn&&(Hn.value=j),$n&&($n.checked=G),Sn&&Sn.classList.toggle("hidden",!G),Cn&&(Cn.checked=N)
}function to(){
  bn&&(bn.textContent=_?"📱 모바일 자동 감지 — 조이스틱 이동 · 화면 탭 설치/공격 · 길게 눌러 채굴":"💻 PC 환경 감지됨 — WASD + 마우스 1인칭으로 플레이")
}function no(){
  const e=Math.round(en.hp);
  let t="";
  for(let n=0;n<10;n++){
    const o=2*(n+1),s=e>=o?be.heartFull:e>=o-1?be.heartHalf:be.heartEmpty;
    t+=`<img class="hud-px-icon" src="${s}" alt="" />`
  }Fn.innerHTML=t;
  const n=Math.round(en.hunger);
  let o="";
  for(let e=0;e<10;e++){
    const t=2*(e+1),s=n>=t?be.hungerFull:n>=t-1?be.hungerHalf:be.hungerEmpty;
    o+=`<img class="hud-px-icon" src="${s}" alt="" />`
  }if(jn.innerHTML=o,Gn){
    const _def=_getArmorDefense();
    if(_def>0){
      const e=Math.max(1,Math.min(10,Math.round(_def/.8*10)));
      let t="";
      for(let n=0;n<10;n++)t+=`<img class="hud-px-icon" src="${n<e?be.armorFull:be.armorEmpty}" alt="" />`;
      Gn.innerHTML=t,Gn.classList.remove("hidden")
    }else Gn.classList.add("hidden")
  }
  if(Nn){
    const e=Math.ceil(en.oxygen);
    let t="";
    for(let n=0;n<10;n++)t+=`<img class="hud-px-icon" src="${n<e?be.bubbleFull:be.bubbleEmpty}" alt="" />`;
    Nn.innerHTML=t
  }const s=document.getElementById("xp-bar-fill"),a=document.getElementById("xp-level");
  if(s&&a){
    const e=Math.min(100,Math.round(en.xp/Math.max(1,en.xpNext)*100));
    s.style.width=`${e}%`,a.textContent=en.level>0?`Lv.${en.level}`:""
  }
}function oo(e){
  if(e&&!(e<=0)){
    for(en.xp+=e;en.xp>=en.xpNext;)en.xp-=en.xpNext,en.level+=1,en.xpNext=20+12*en.level,w("levelup"),ma(`✨ 레벨 업! Lv.${en.level}`);
    no()
  }
}function so(){
  Yn.innerHTML="";
  for(let e=0;e<9;e++){
    const t=on[e],n=document.createElement("div");
    n.className="slot"+(e===sn?" active":"");
    let o=`<span class="slot-key">${e+1}</span>`;
    t&&(t.ench&&(t.ench.eff||t.ench.sharp||t.ench.unb)&&n.classList.add("enchanted"),o+=Ee(t.id,"slot-swatch"),t.ench&&(t.ench.eff||t.ench.sharp||t.ench.unb)&&(o+='<span class="slot-ench-star">✦</span>'),t.count>1&&(o+=`<span class="slot-count">${t.count}</span>`),o+=pn(t)),n.innerHTML=o,n.addEventListener("click",(()=>ao(e))),Yn.appendChild(n)
  }!function(){
    const oh=document.getElementById("offhand-slot");
    if(oh){
      let s='<span class="slot-key">F</span>';
      _offhand&&m[_offhand.id]?(s+=Ee(_offhand.id,"slot-swatch"),_offhand.count>1&&(s+=`<span class="slot-count">${_offhand.count}</span>`),s+=pn(_offhand)):s+='<span style="font-size:13px;opacity:0.38;">🛡️</span>',oh.innerHTML=s
    }
    const e=on[sn];
    if(!e)return Ke="block",$e.visible=!0,Ce.visible=!1,qe.visible=!1,$e.material=Ie,$e.scale.set(.65,1.1,.65),void(Wn.textContent="맨손");
    const t=m[e.id];
    if(Wn.textContent=`${t.name}${e.count>1?` ×${e.count}`:""}`,"block"===t.kind)Ke="block",$e.visible=!0,Ce.visible=!1,qe.visible=!1,$e.material=fe.get(t.block),$e.scale.set(1,1,1);
    else if(ge.has(e.id)){
      const n="tool"===t.kind;
      Ke=n?"tool":"item",$e.visible=!1,Ce.visible=!1,qe.visible=!0,qe.geometry=n?Ye:We,n?(qe.position.set(0,0,0),qe.rotation.set(-.14,-1.05,.14)):(qe.position.set(0,0,0),qe.rotation.set(.05,-.32,.04)),Ne.map=ge.get(e.id),Ne.needsUpdate=!0
    }else Ke="block",$e.visible=!0,Ce.visible=!1,qe.visible=!1,$e.material=Ie,$e.scale.set(.55,.7,.55)
  }()
}function ao(e){
  sn=(e%9+9)%9,so()
}function io(e,t="몬스터에게 공격받았습니다.",n=!1){
  if(vt||en.dead||en.hurtCooldown>0||Z)return;
  let o=e,s=!1;
  const _hasShield="shield"===on[sn]?.id||"shield"===_offhand?.id;
  if(!n&&_hasShield){
    o=Math.max(1,Math.round(.4*o)),"shield"===on[sn]?.id?hn(1):(_offhand.dur&&(_offhand.dur--,0>=_offhand.dur&&(_offhand=null,so(),w("break","stone"),ma("🛡️ 왼손 방패가 부서졌습니다!")))),s=!0
  }
  const _aDef=_getArmorDefense();
  if(!n&&_aDef>0){
    o=Math.max(1,Math.round(o*(1-_aDef)))
  }en.hp=Math.max(0,en.hp-o),en.hurtCooldown=.5,w(s?"shield":"hurt"),s&&ma("🛡️ 방패로 피해를 60% 막았습니다!"),no(),qn.classList.add("show"),setTimeout((()=>qn.classList.remove("show")),180),en.hp<=0&&(en.dead=!0,Lt=[Math.round(en.pos.x),Math.round(en.pos.y),Math.round(en.pos.z)],xt=!1,yt.visible=!1,_inMinecart=!1,_minecartMesh&&(_minecartMesh.visible=!1),_hideModals(),ce(),Vn.textContent=t,On.classList.remove("hidden"))
}function ro(e=!1){
  en.dead=!1,en.hp=en.maxHp,en.hunger=en.maxHunger,en.oxygen=10;
  if("nether"===_dimension){
    _saveDimState("nether"),_dimension="overworld",_loadDimState("overworld"),_clearSceneWorld(),X.setDimension("overworld"),Ia.setLocalDimension("overworld"),document.getElementById("dim-badge")?.classList.add("hidden"),Yt(rt,dt,9,!0)
  }
  let t=!1;
  if(ut){
    const e=ut[0],n=ut[1]-1,o=ut[2],s=Pt(e,n,o);
    if("bed"===s||"bed_head"===s){
      const s=[[e,n+.55,o],[e+1,n-.5,o],[e-1,n-.5,o],[e,n-.5,o+1],[e,n-.5,o-1],[e,n+1.2,o]];
      for(const[e,n,o]of s)if(!Rs(e,n,o)){
        en.pos.set(e,n,o),t=!0;
        break
      }
    }t||(ut=null,ma("침대가 파괴되거나 막혀 기본 스폰으로 이동했습니다."))
  }if(!t){
    const e=Ut(rt,dt);
    en.pos.set(rt,Math.max(a+1,e)+.2,dt)
  }en.vel.set(0,0,0),en.fallStartY=en.pos.y,On.classList.add("hidden"),e&&rn(),no(),Ia.isServer&&_auth?.token&&Ia.sendPlayerSave(_getMyPlayerSaveData())
}function co(){
  if(!gn)return;
  const e=R.list();
  if(gn.innerHTML="",0!==e.length){
    gn.classList.remove("hidden");
    for(const t of e){
      const e=document.createElement("div");
      e.className="world-slot-row",e.innerHTML='\n      <div class="world-slot-info">\n        <strong class="world-slot-name"></strong>\n        <span class="world-slot-seed"></span>\n      </div>\n      <div class="world-slot-actions">\n        <button class="success btn-w-play">플레이</button>\n        <button class="btn-w-exp" title="JSON 백업 내보내기">⬇</button>\n        <button class="danger btn-w-del" title="삭제">✕</button>\n      </div>\n    ',e.querySelector(".world-slot-name").textContent=String(t.name||""),e.querySelector(".world-slot-seed").textContent=`시드: ${t.seed} · ${t.data?.creativeMode?"✨ 크리에이티브":"⚔️ 서바이벌"}`,e.querySelector(".btn-w-play").addEventListener("click",(()=>{
        M();const e=_migrateLegacySave(t.data);if(e?.sync?.seed){
          if(ae=t.id,ie=t.name,"number"==typeof e.sync.worldTime&&(Is=e.sync.worldTime),"number"==typeof e.sync.dayCount&&(zs=e.sync.dayCount),Jt(e.sync.seed,e.sync.edits||[],e.pos||null,e.sync.chests||null,e.bedSpawn||null,e.armorSlots||e.armor||null,e.hp??null,e.hunger??null,e.sync.signs||null,e.armorEnch||0,e.sync.netherEdits||null,e.sync.dimension||"overworld"),_offhand=e.offhand&&m[e.offhand.id]?e.offhand:null,_advUnlocked=new Set(Array.isArray(e.advancements)?e.advancements:[]),xt=Boolean(e.inBoat),yt.visible=xt,en.xp="number"==typeof e.xp?e.xp:0,en.level="number"==typeof e.level?e.level:0,en.xpNext="number"==typeof e.xpNext?e.xpNext:20+12*en.level,kt=Array.isArray(e.waypoints)?e.waypoints.slice(0,8):[],Lt=null,Ba(Boolean(e.creativeMode),!0),Array.isArray(e.inventory))for(let t=0;t<tn;t++)on[t]=e.inventory[t]||null;else rn();lo(),ma(`'${t.name}' 월드를 불러왔습니다!`)
        }
      })),e.querySelector(".btn-w-exp")?.addEventListener("click",(()=>{
        try{
          const e=new Blob([JSON.stringify({
            name:t.name,seed:t.seed,data:t.data
          },null,2)],{
            type:"application/json"
          }),n=URL.createObjectURL(e),o=document.createElement("a");o.href=n,o.download=`voxel-world-${String(t.name||t.seed).replace(/[^a-zA-Z0-9가-힣_-]/g,"_")}.json`,o.click(),setTimeout((()=>URL.revokeObjectURL(n)),1e3),ma("💾 월드 백업(.json) 파일을 저장했습니다!")
        }catch{
          ma("내보내기에 실패했습니다.")
        }
      })),e.querySelector(".btn-w-del").addEventListener("click",(()=>{
        R.remove(t.id),co()
      })),gn.appendChild(e)
    }
  }else gn.classList.add("hidden")
}function lo(e=!1){
  Z=!1,fn.classList.add("hidden"),Rn.classList.remove("hidden"),_n.classList.remove("hidden"),Dn.classList.remove("hidden"),An&&An.classList.remove("hidden"),He.visible=!Et,ft.visible=Et,so(),no(),_refreshAuthUI(),e||de()
}Tn&&Tn.addEventListener("input",(e=>{
  P=Number(e.target.value),eo(),W()
})),In&&In.addEventListener("input",(e=>{
  F=Number(e.target.value),O.fov=F,O.updateProjectionMatrix(),eo(),W()
})),Hn&&Hn.addEventListener("change",(e=>Zn(e.target.value))),$n&&$n.addEventListener("change",(e=>{
  G=e.target.checked,eo(),W()
})),En.addEventListener("input",(e=>Q(Number(e.target.value)))),Mn.addEventListener("input",(e=>Q(Number(e.target.value)))),kn&&kn.addEventListener("input",(e=>{
  A=Number(e.target.value),eo(),W()
})),Cn&&Cn.addEventListener("change",(e=>{
  N=e.target.checked,W()
})),eo(),document.getElementById("btn-respawn").addEventListener("click",(()=>{
  ro(!1),de()
})),document.getElementById("btn-seed-random").addEventListener("click",(()=>{
  const e=Math.floor(1e4+899999*Math.random());vn.value=String(e),Z&&Jt(e,[])
}));
let uo="survival";
const mo=document.getElementById("btn-menu-new");
document.querySelectorAll("#menu-mode-toggle .mode-btn").forEach((e=>{
  e.addEventListener("click",(()=>{
    uo="creative"===e.dataset.mode?"creative":"survival",document.querySelectorAll("#menu-mode-toggle .mode-btn").forEach((t=>t.classList.toggle("active",t===e))),mo&&(mo.textContent="creative"===uo?"▶ 새 크리에이티브 월드 시작":"▶ 새 서바이벌 월드 시작"),w("place","wood")
  }))
}));
function _creativeStarter(){
  on.fill(null);
  const e=[["dirt",64],["plank",64],["stone",64],["bricks",64],["glass",64],["torch",64],["door_closed",16],["bed",1],["diamond_sword",1]];
  for(let t=0;t<e.length;t++){
    const[n,o]=e[t];
    m[n]&&(on[t]={
      id:n,count:o,...m[n].maxDur?{
        dur:m[n].maxDur,maxDur:m[n].maxDur
      }:{}
    })
  }so()
}mo.addEventListener("click",(()=>{
  M();const e=y(vn.value);vn.value=String(e);const t="creative"===uo;ae=`w-${Date.now()}`,ie=(yn?.value||"").trim()||(t?`크리에이티브 월드 (${e})`:`서바이벌 월드 (${e})`),Is=.15,zs=1,en.xp=0,en.level=0,en.xpNext=20,kt=[],Lt=null,_offhand=null,_advUnlocked=new Set,Et=!1,ft.visible=!1,xt=!1,yt.visible=!1,_inMinecart=!1,_minecartMesh&&(_minecartMesh.visible=!1),gt=!1,Ba(t,!0),Jt(e,[]),t?_creativeStarter():rn(),Sa(!0),lo(),ma(`'${ie}' 생성 완료!`)
})),document.getElementById("btn-menu-mp").addEventListener("click",(()=>{
  M(),za()
})),document.getElementById("btn-to-menu").addEventListener("click",(function(){
  xt&&(xt=!1,yt.visible=!1,vt||cn("boat",1)),Ia.isServer&&_auth?.mode==="server"&&_auth.token&&Ia.sendPlayerSave(_getMyPlayerSaveData()),Ia.isGuest||Sa(!0),(Ia.isConnected||Ia.peer||Ia.ws)&&Ia.disconnect(),Z=!0,ce(),Vs.classList.add("hidden"),On.classList.add("hidden"),Kn&&Kn.classList.remove("show"),Go(),Qo(),ns(),Ha(),ms(),xa(),Ma(),La(),_closeAuthModal(),_closeAdminModal(),Et=!1,ft.visible=!1,xt=!1,yt.visible=!1,gt=!1,Rn.classList.add("hidden"),_n.classList.add("hidden"),Dn.classList.add("hidden"),An&&An.classList.add("hidden"),_debugOn=!1,document.getElementById("debug-overlay")?.classList.add("hidden"),document.getElementById("regen-badge")?.classList.add("hidden"),He.visible=!1,co(),_refreshAuthUI(),fn.classList.remove("hidden")
}));
const ho=document.getElementById("craft-modal"),po=document.getElementById("craft-list"),fo=document.getElementById("inv-backpack"),yo=document.getElementById("inv-hotbar"),vo=document.getElementById("inv-detail"),go=document.getElementById("btn-inv-split"),bo=document.getElementById("btn-inv-drop"),Eo=document.getElementById("btn-inv-sort"),xo=document.getElementById("tab-inv"),Mo=document.getElementById("tab-craft"),wo=document.getElementById("tab-creative"),ko=document.getElementById("panel-inv"),Lo=document.getElementById("panel-craft"),To=document.getElementById("panel-creative"),Bo=document.getElementById("creative-search"),Io=document.getElementById("creative-grid");
let zo="all",Ho="inv";
function $o(){
  if(!Io)return;
  const e=(Bo?.value||"").trim().toLowerCase();
  Io.innerHTML="";
  for(const[t,n]of Object.entries(m)){
    if("all"!==zo&&("food"===zo?("food"!==n.kind&&"potion"!==n.kind):n.kind!==zo))continue;
    if(e&&!n.name.toLowerCase().includes(e)&&!t.toLowerCase().includes(e))continue;
    const o=document.createElement("button");
    o.type="button",o.className="creative-item-btn",o.title=`${n.name} (클릭해 받기)`,o.innerHTML=`${Ee(t,"slot-swatch")}<span class="creative-item-name">${n.name}</span>`,o.addEventListener("click",(()=>{
      const e="tool"===n.kind||"armor"===n.kind?1:64,o=n.maxDur?{
        id:t,count:e,dur:n.maxDur,maxDur:n.maxDur
      }:{
        id:t,count:e
      };on[sn]&&cn(t,e)||(on[sn]=o,so()),w("pickup"),Fo(),ma(`✨ ${n.name} ×${e} 지급`)
    })),Io.appendChild(o)
  }
}function Co(e){
  "creative"!==e||vt||(e="inv"),Ho=e;
  const _ta=document.getElementById("tab-adv"),_pa=document.getElementById("panel-adv");
  xo.classList.toggle("active","inv"===e),Mo.classList.toggle("active","craft"===e),_ta&&_ta.classList.toggle("active","adv"===e),wo&&wo.classList.toggle("active","creative"===e),ko.classList.toggle("hidden","inv"!==e),Lo.classList.toggle("hidden","craft"!==e),_pa&&_pa.classList.toggle("hidden","adv"!==e),To&&To.classList.toggle("hidden","creative"!==e),"creative"===e&&$o(),"adv"===e&&_renderAdvPanel()
}xo.addEventListener("click",(()=>Co("inv"))),Mo.addEventListener("click",(()=>Co("craft"))),document.getElementById("tab-adv")?.addEventListener("click",(()=>Co("adv"))),wo&&wo.addEventListener("click",(()=>Co("creative"))),Bo&&Bo.addEventListener("input",$o),document.getElementById("craft-search")?.addEventListener("input",Fo),document.querySelectorAll("#creative-cats .cat-chip").forEach((e=>{
  e.addEventListener("click",(()=>{
    zo=e.dataset.cat||"all",document.querySelectorAll("#creative-cats .cat-chip").forEach((t=>t.classList.toggle("active",t===e))),$o()
  }))
}));
const So=document.getElementById("btn-creative-clear");
function Ro(){
  if(null===an)return;
  const e=on[an];
  if(!e||e.count<2||"tool"===m[e.id].kind||"armor"===m[e.id].kind)return;
  const t=on.findIndex((e=>!e));
  if(-1===t)return void ma("빈 슬롯이 없습니다.");
  const n=Math.floor(e.count/2);
  e.count-=n,on[t]={
    id:e.id,count:n
  },an=t,w("place"),so(),Fo()
}function _o(e,t){
  const n=on[e],o=document.createElement("div");
  o.className=`slot inv-slot${an===e?" inv-picked":""}${t&&e===sn?" active":""}`;
  let s=t?`<span class="slot-key">${e+1}</span>`:"";
  return n&&(s+=Ee(n.id,"slot-swatch"),n.count>1&&(s+=`<span class="slot-count">${n.count}</span>`),s+=pn(n)),o.innerHTML=s,o.addEventListener("click",(t=>{
    if(t.shiftKey&&on[e]){
      const t=e<9?9:0,n=e<9?tn:9,o=on[e],s="tool"!==m[o.id]?.kind&&"armor"!==m[o.id]?.kind;let a=!1;if(s)for(let e=t;e<n&&o.count>0;e++)if(on[e]?.id===o.id&&on[e].count<nn){
        const t=Math.min(nn-on[e].count,o.count);on[e].count+=t,o.count-=t,a=!0
      }if(o.count<=0)on[e]=null;else for(let s=t;s<n;s++)if(!on[s]){
        on[s]=o,on[e]=null,a=!0;break
      }if(a)return an=null,w("place"),so(),void Fo()
    }!function(e){
      if(null===an){
        if(!on[e])return;return an=e,void Fo()
      }if(an===e)return an=null,void Fo();const t=on[an],n=on[e],o="tool"!==m[t.id].kind&&"armor"!==m[t.id].kind;if(t&&n&&t.id===n.id&&o){
        const e=nn-n.count,o=Math.min(e,t.count);n.count+=o,t.count-=o,t.count<=0&&(on[an]=null)
      }else on[e]=t,on[an]=n;an=null,w("place"),so(),Fo()
    }(e)
  })),o.addEventListener("contextmenu",(t=>{
    t.preventDefault(),an=e,Ro()
  })),o
}So&&So.addEventListener("click",(()=>{
  on.fill(null),an=null,w("break"),so(),Fo(),ma("인벤토리를 비웠습니다.")
})),go.addEventListener("click",Ro),bo.addEventListener("click",(function(){
  if(null===an||!on[an])return;const e=on[an],t=m[e.id].name,n=e.id,o=e.count,s="number"==typeof e.dur?e.dur:null,a=e.maxDur||null;if(on[an]=null,an=null,!vt){
    const e=-Math.sin(ne),t=-Math.cos(ne);let i=en.pos.x+1.1*e,r=en.pos.y+1,d=en.pos.z+1.1*t;Ft(Math.round(i),Math.round(r),Math.round(d))&&(i=en.pos.x,d=en.pos.z);const c=_mkDropId();J.spawn(i,r,d,n,o,fe,m,ge,s,a,{
      dropId:c,pickupDelay:1.5,vx:4.2*e,vy:2.6,vz:4.2*t
    }),Ia.sendItemDrop(i,r,d,n,o,s,a,c)
  }w("break"),so(),Fo(),ma(`${t} 버림`)
})),Eo.addEventListener("click",(function(){
  const e={
    tool:0,armor:1,food:2,block:3,mat:4
  },t=new Map,n=[];for(let e=9;e<tn;e++){
    const o=on[e];o&&("tool"===m[o.id].kind||"armor"===m[o.id].kind?n.push(o):t.set(o.id,(t.get(o.id)||0)+o.count),on[e]=null)
  }const o=[...n];for(const[e,n]of t.entries()){
    let t=n;for(;t>0;){
      const n=Math.min(nn,t);o.push({
        id:e,count:n
      }),t-=n
    }
  }o.sort(((t,n)=>{
    const o=e[m[t.id].kind]??9,s=e[m[n.id].kind]??9;return o!==s?o-s:t.id.localeCompare(n.id)
  }));for(let e=0;e<o.length&&9+e<tn;e++)on[9+e]=o[e];an=null,w("place"),Fo(),ma("가방을 자동 정렬했습니다.")
}));
const Do=document.getElementById("inv-armor-slot"),Ao=document.getElementById("inv-armor-name"),Po=document.getElementById("inv-armor-desc");
function _swapOffhand(){
  const tmp=on[sn];
  on[sn]=_offhand,_offhand=tmp,w("place","wood"),so(),!ho.classList.contains("hidden")&&Fo(),ma(_offhand?`✋ 왼손 장착: ${m[_offhand.id]?.name||_offhand.id}`:"✋ 왼손 비움")
}
function Fo(){
  !function(){
    const slots=[["head","armor-head","⛑️"],["chest","inv-armor-slot","🛡️"],["legs","armor-legs","👖"],["feet","armor-feet","🥾"]];
    const eqNames=[];
    for(const[k,elId,ic]of slots){
      const el=document.getElementById(elId);
      if(!el)continue;
      const id=_armorSlots[k]&&m[_armorSlots[k]]?_armorSlots[k]:null;
      el.classList.toggle("equipped",Boolean(id)),id?(el.innerHTML=Ee(id,"slot-swatch"),eqNames.push(m[id].name)):el.innerHTML=`<span style="font-size:17px;opacity:0.42;">${ic}</span>`
    }
    const ohEl=document.getElementById("inv-offhand-slot");
    ohEl&&(ohEl.classList.toggle("equipped",Boolean(_offhand)),_offhand&&m[_offhand.id]?ohEl.innerHTML=`${Ee(_offhand.id,"slot-swatch")}${_offhand.count>1?`<span class="slot-count">${_offhand.count}</span>`:""}`:ohEl.innerHTML='<span style="font-size:16px;opacity:0.42;">✋</span>');
    const def=_getArmorDefense();
    Ao&&(Ao.textContent=eqNames.length?`${eqNames.join(" · ")} (피해 -${Math.round(100*def)}%)`:"장착된 방어구 없음"),Po&&(Po.textContent=eqNames.length?"방어구 슬롯 클릭으로 해제 · 왼손(F키)에 방패·횃불 장착 가능":"투구·흉갑·레깅스·부츠 4부위 장착 · 왼손(F키) 방패/동적 횃불 광원 지원")
  }(),fo.innerHTML="";
  for(let e=9;e<tn;e++)fo.appendChild(_o(e,!1));
  yo.innerHTML="";
  for(let e=0;e<9;e++)yo.appendChild(_o(e,!0));
  const e=null!==an?on[an]:null;
  vo.textContent=function(e){
    if(!e)return"슬롯을 눌러 아이템을 이동하거나 맞바꿀 수 있습니다.";
    const t=m[e.id];
    return"tool"===t.kind?`${t.name} — 채굴 속도 ${t.mineSpeed}x · 공격력 ${t.damage}`:"armor"===t.kind?`${t.name} — 우클릭/탭으로 장착 (피해 ${Math.round(100*t.defense)}% 감소)`:"food"===t.kind?`${t.name} (×${e.count}) — 우클릭/탭으로 섭취 (허기 +${t.hunger}, 체력 +${t.heal})`:"block"===t.kind?`${t.name} (×${e.count}) — 건축 블록`:`${t.name} (×${e.count}) — 제작 재료`
  }(e),go.disabled=!(e&&e.count>=2&&"tool"!==m[e.id].kind&&"armor"!==m[e.id].kind),bo.disabled=!e,function(){
    po.innerHTML="";
    const _q=(document.getElementById("craft-search")?.value||"").trim().toLowerCase(),e=[...h].filter((e=>!_q||(m[e.out]?.name||"").toLowerCase().includes(_q)||e.out.toLowerCase().includes(_q)||(e.note||"").toLowerCase().includes(_q))).sort(((e,t)=>(Object.entries(e.cost).every((([e,t])=>ln(e)>=t))?0:1)-(Object.entries(t.cost).every((([e,t])=>ln(e)>=t))?0:1)));
    for(const t of e){
      const e=m[t.out],n=Object.entries(t.cost).every((([e,t])=>ln(e)>=t)),o=Object.entries(t.cost).map((([e,t])=>{
        const n=ln(e);return`<span class="cost-chip ${n>=t?"ok":"lack"}">${m[e].name} ${n}/${t}</span>`
      })).join(" "),s=document.createElement("div");
      s.className="craft-row"+(n?" craftable":"");
      const a=Math.min(...Object.entries(t.cost).map((([e,t])=>Math.floor(ln(e)/t)))),i="tool"!==e.kind&&"armor"!==e.kind,r=i?Math.min(5,a):1;
      s.innerHTML=`\n      <div class="craft-info">\n        <strong>${Ee(t.out,"craft-icon")}${e.name} ×${t.count} <small>${t.note}</small></strong>\n        <div class="cost-row">${o}</div>\n      </div>\n      <div class="craft-actions">\n        ${r>=2?`<button class="btn-bulk" title="한 번에 ${r}회 제작">×${r}</button>`:""}\n        <button class="btn-do-craft ${n?"primary":""}" ${n?"":"disabled"} title="Shift+클릭으로 최대 제작">제작</button>\n      </div>\n    `;
      const d=e=>{
        let n=0;
        for(let o=0;o<e&&Object.entries(t.cost).every((([e,t])=>ln(e)>=t));o++){
          if(!dn(t.out,t.count,t.cost)){
            0===n&&ma("가방 공간이 부족해 제작할 수 없습니다!");
            break
          }for(const[e,n]of Object.entries(t.cost))un(e,n);
          cn(t.out,t.count),n++
        }n>0&&(w("place"),"stone_pick"===t.out&&_unlockAdv("stone_age"),Fo())
      };
      s.querySelector(".btn-do-craft").addEventListener("click",(e=>d(e.shiftKey&&i?Math.min(64,a):1))),s.querySelector(".btn-bulk")?.addEventListener("click",(()=>d(r))),po.appendChild(s)
    }
  }()
}function jo(e="inv"){
  ce(),_hideModals(),Vs.classList.add("hidden"),an=null,Co(e),Fo(),ho.classList.remove("hidden")
}function Go(){
  const e=!ho.classList.contains("hidden");
  an=null,ho.classList.add("hidden"),e&&_&&!Z&&!en.dead&&de()
}document.querySelectorAll("[data-armor-slot]").forEach((btn=>{
  btn.addEventListener("click",(()=>{
    const slot=btn.dataset.armorSlot||"chest",e=null!==an?on[an]:null;
    if(e&&"armor"===m[e.id]?.kind&&(m[e.id].slot||"chest")===slot){
      const prev=_armorSlots[slot];
      return _armorSlots[slot]=e.id,en.armor=_armorSlots.chest,on[an]=prev?{id:prev,count:1}:null,an=null,w("chest"),no(),so(),Fo(),void ma(`🛡️ ${m[e.id].name} 장착 완료!`)
    }
    if(_armorSlots[slot]){
      const prev=_armorSlots[slot];
      cn(prev,1)?(_armorSlots[slot]=null,en.armor=_armorSlots.chest,w("chest"),no(),Fo(),ma(`🛡️ ${m[prev]?.name||"방어구"} 장착 해제`)):ma("가방이 가득 차서 방어구를 해제할 수 없습니다.")
    }
  }))
})),document.getElementById("inv-offhand-slot")?.addEventListener("click",(()=>{
  if(null!==an){
    const tmp=on[an];on[an]=_offhand,_offhand=tmp,an=null,w("place"),so(),Fo()
  }else if(_offhand){
    cn(_offhand.id,_offhand.count,_offhand.dur,_offhand.maxDur)?(_offhand=null,w("place"),so(),Fo()):ma("가방 공간이 부족합니다.")
  }
})),document.getElementById("offhand-slot")?.addEventListener("click",_swapOffhand),document.getElementById("btn-craft").addEventListener("click",(()=>jo(vt?"creative":"inv"))),document.getElementById("btn-craft-close").addEventListener("click",(()=>{
  Go(),!Z&&!en.dead&&de()
}));
const No=document.getElementById("furnace-modal"),Wo=document.getElementById("furnace-list"),Yo=document.getElementById("furnace-fuel-info"),qo=document.getElementById("chest-modal"),Ko=document.getElementById("chest-grid"),Oo=document.getElementById("chest-player-grid");
let Vo=null;
function Uo(){
  return ln("coal")>=1?{
    id:"coal",need:1,label:"석탄 1개"
  }:ln("plank")>=2?{
    id:"plank",need:2,label:"판자 2개"
  }:ln("log")>=1?{
    id:"log",need:1,label:"원목 1개"
  }:ln("birch_log")>=1?{
    id:"birch_log",need:1,label:"자작나무 1개"
  }:ln("acacia_log")>=1?{
    id:"acacia_log",need:1,label:"아카시아 1개"
  }:ln("jungle_log")>=1?{
    id:"jungle_log",need:1,label:"정글 원목 1개"
  }:ln("lava_bucket")>=1?{
    id:"lava_bucket",need:1,label:"용암 양동이 1개",returnBucket:!0
  }:null
}function Xo(){
  const e=Uo();
  Yo.textContent=e?`사용 가능한 연료: ${e.label} (보유 석탄 ${ln("coal")} · 판자 ${ln("plank")})`:"연료가 부족합니다! 석탄 1개 또는 판자 2개를 준비해 주세요.",Wo.innerHTML="";
  for(const t of p){
    const n=m[t.inId],o=m[t.outId],s=ln(t.inId),a=Boolean(e&&s>=t.inCount),i=document.createElement("div");
    i.className="craft-row"+(a?" craftable":"");
    const r=Boolean(e&&s>=2*t.inCount);
    i.innerHTML=`\n      <div class="craft-info">\n        <strong>${Ee(t.outId,"craft-icon")}${o.name} ×${t.outCount} <span class="furnace-badge">제련</span></strong>\n        <div class="cost-row">\n          <span class="cost-chip ${s>=t.inCount?"ok":"lack"}">${n.name} ${s}/${t.inCount}</span>\n          <span class="cost-chip ${e?"ok":"lack"}">연료 ${e?"준비됨":"부족"}</span>\n          <small style="color:#94a3b8">${t.note}</small>\n        </div>\n      </div>\n      <div class="craft-actions">\n        ${r?'<button class="btn-bulk" title="최대 5회 연속 제련">×5</button>':""}\n        <button class="btn-do-smelt ${a?"primary":""}" ${a?"":"disabled"} title="Shift+클릭으로 최대 제련">제련</button>\n      </div>\n    `;
    const d=e=>{
      let n=0;
      for(let o=0;o<e;o++){
        const e=Uo();
        if(!e||ln(t.inId)<t.inCount)break;
        const o={
          [t.inId]:t.inCount
        };
        if(o[e.id]=(o[e.id]||0)+e.need,!dn(t.outId,t.outCount,o)){
          0===n&&ma("가방 공간이 부족해 제련할 수 없습니다!");
          break
        }un(t.inId,t.inCount),un(e.id,e.need),e.returnBucket&&cn("bucket",1),cn(t.outId,t.outCount),n++
      }n>0&&(w("smelt"),"iron_ingot"===t.outId&&_unlockAdv("iron_ingot"),Xo(),ma(`🔥 ${o.name} ×${n*t.outCount} 제련 완료!`))
    };
    i.querySelector(".btn-do-smelt").addEventListener("click",(e=>d(e.shiftKey?32:1))),i.querySelector(".btn-bulk")?.addEventListener("click",(()=>d(5))),Wo.appendChild(i)
  }
}function Jo(){
  ce(),_hideModals(),Vs.classList.add("hidden"),Xo(),No.classList.remove("hidden"),w("chest")
}function Qo(){
  const e=!No.classList.contains("hidden");
  No.classList.add("hidden"),e&&_&&!Z&&!en.dead&&de()
}function Zo(e,t,n){
  const o=e[t];
  if(!o)return!1;
  const s="tool"===m[o.id]?.kind||"armor"===m[o.id]?.kind?1:nn;
  let a=o.count;
  if(s>1)for(let e=0;e<n.length&&a>0;e++)if(n[e]?.id===o.id&&n[e].count<s){
    const t=Math.min(s-n[e].count,a);
    n[e].count+=t,a-=t
  }for(let e=0;e<n.length&&a>0;e++)if(!n[e]){
    const t=Math.min(s,a),i={
      id:o.id,count:t
    };
    "number"==typeof o.dur&&(i.dur=o.dur,i.maxDur=o.maxDur||m[o.id]?.maxDur),n[e]=i,a-=t
  }return a!==o.count&&(a<=0?e[t]=null:o.count=a,!0)
}function es(e,t){
  const n=document.createElement("div");
  if(n.className="slot inv-slot",e&&m[e.id]){
    const t=m[e.id];
    let o=Ee(e.id,"slot-swatch");
    e.count>1&&(o+=`<span class="slot-count">${e.count}</span>`),o+=pn(e),n.innerHTML=o,n.title=t.name
  }return n.addEventListener("click",t),n
}function _renderBrew(){
  const bl=document.getElementById("brew-list");
  if(!bl)return;
  bl.innerHTML="";
  for(const rec of _BREW_RECIPES){
    const outDef=m[rec.outId],ok=Object.entries(rec.cost).every(([k,v])=>ln(k)>=v),chips=Object.entries(rec.cost).map(([k,v])=>{
      const have=ln(k);return`<span class="cost-chip ${have>=v?"ok":"lack"}">${m[k]?.name||k} ${have}/${v}</span>`
    }).join(" "),row=document.createElement("div");
    row.className="craft-row"+(ok?" craftable":"");
    row.innerHTML=`<div class="craft-info"><strong>${Ee(rec.outId,"craft-icon")}${outDef.name} <small>${rec.note}</small></strong><div class="cost-row">${chips}</div></div><button class="btn-do-brew ${ok?"primary":""}" ${ok?"":"disabled"}>양조</button>`;
    row.querySelector(".btn-do-brew").addEventListener("click",(()=>{
      if(!Object.entries(rec.cost).every(([k,v])=>ln(k)>=v))return;
      if(!dn(rec.outId,1,rec.cost))return void ma("가방 공간이 부족합니다!");
      for(const[k,v]of Object.entries(rec.cost))un(k,v);
      cn(rec.outId,1),w("smelt"),_renderBrew(),ma(`🧪 ${outDef.name} 양조 완료!`)
    })),bl.appendChild(row)
  }
}
function _openBrew(){
  const bm=document.getElementById("brew-modal");
  bm&&(ce(),_hideModals(),Vs.classList.add("hidden"),_renderBrew(),bm.classList.remove("hidden"),w("chest"))
}
function _closeBrew(){
  const bm=document.getElementById("brew-modal");
  if(!bm)return;
  const open=!bm.classList.contains("hidden");
  bm.classList.add("hidden"),open&&_&&!Z&&!en.dead&&de()
}
document.getElementById("btn-brew-close")?.addEventListener("click",(()=>{_closeBrew(),!Z&&!en.dead&&de()}));
function _transferAllSame(src,idx,dst){
  const item=src[idx];
  if(!item)return!1;
  const targetId=item.id;
  let moved=!1;
  for(let k=0;k<src.length;k++)if(src[k]?.id===targetId&&Zo(src,k,dst))moved=!0;
  return moved
}
function ts(){
  if(!Vo)return;
  const e=(t=Vo,Ze.has(t)||Ze.set(t,Array(18).fill(null)),Ze.get(t));
  var t;
  Ko.innerHTML="";
  for(let t=0;t<18;t++)Ko.appendChild(es(e[t],(ev=>{
    (ev.shiftKey?_transferAllSame(e,t,on):Zo(e,t,on))&&(w("place","wood"),Ia.sendChestSync(Vo,e),so(),ts())
  })));
  Oo.innerHTML="";
  for(let t=0;t<tn;t++)Oo.appendChild(es(on[t],(ev=>{
    (ev.shiftKey?_transferAllSame(on,t,e):Zo(on,t,e))&&(w("place","wood"),Ia.sendChestSync(Vo,e),so(),ts())
  })))
}function ns(){
  const e=!qo.classList.contains("hidden");
  Vo&&Ia.sendChestLock(Vo,!1),Vo=null,qo.classList.add("hidden"),e&&_&&!Z&&!en.dead&&de()
}document.getElementById("btn-furnace-close").addEventListener("click",(()=>{
  Qo(),!Z&&!en.dead&&de()
})),document.getElementById("btn-chest-close").addEventListener("click",(()=>{
  ns(),!Z&&!en.dead&&de()
}));
const os=[],ss=[];
let as=0,is=1;
const rs=[{
  giveId:"wheat",giveCount:6,getId:"emerald",getCount:1
},{
  giveId:"iron_ingot",giveCount:3,getId:"emerald",getCount:1
},{
  giveId:"emerald",giveCount:1,getId:"bread",getCount:3
},{
  giveId:"emerald",giveCount:1,getId:"arrow",getCount:12
},{
  giveId:"emerald",giveCount:2,getId:"shield",getCount:1
},{
  giveId:"emerald",giveCount:2,getId:"boat",getCount:1
},{
  giveId:"emerald",giveCount:3,getId:"obsidian",getCount:4
},{
  giveId:"emerald",giveCount:5,getId:"diamond_sword",getCount:1
}],ds=document.getElementById("trade-modal"),cs=document.getElementById("trade-list");
function ls(){
  if(cs){
    cs.innerHTML="";
    for(const e of rs){
      const t=ln(e.giveId),n=vt||t>=e.giveCount,o=document.createElement("div");
      o.className="craft-row"+(n?" craftable":""),o.innerHTML=`\n      <div class="craft-info">\n        <strong>${Ee(e.getId,"craft-icon")}${m[e.getId]?.name||e.getId} ×${e.getCount}</strong>\n        <div class="cost-row">\n          <span class="cost-chip ${n?"ok":"lack"}">${m[e.giveId]?.name||e.giveId} ${t}/${e.giveCount}</span>\n        </div>\n      </div>\n      <div class="craft-actions">\n        ${(vt||t>=2*e.giveCount)&&"tool"!==m[e.getId]?.kind?'<button class="btn-bulk" title="최대 5회 연속 거래">×5</button>':""}\n        <button class="${n?"primary":""} trade-btn" ${n?"":"disabled"} title="Shift+클릭으로 최대 거래">거래</button>\n      </div>\n    `;
      const s=t=>{
        let n=0;
        for(let o=0;o<t&&(vt||!(ln(e.giveId)<e.giveCount));o++){
          const t=vt?{}:{
            [e.giveId]:e.giveCount
          };
          if(!dn(e.getId,e.getCount,t)){
            0===n&&ma("가방 공간이 부족해 거래할 수 없습니다!");
            break
          }vt||un(e.giveId,e.giveCount),cn(e.getId,e.getCount),oo(2),n++
        }n>0&&(w("pickup"),ma(`💚 거래 완료: ${m[e.getId]?.name||e.getId} ×${n*e.getCount}`),ls(),so())
      };
      o.querySelector(".trade-btn").addEventListener("click",(t=>s(t.shiftKey&&"tool"!==m[e.getId]?.kind?16:1))),o.querySelector(".btn-bulk")?.addEventListener("click",(()=>s(5))),cs.appendChild(o)
    }
  }
}function us(){
  ds&&(ce(),_hideModals(),Vs.classList.add("hidden"),ls(),ds.classList.remove("hidden"))
}function ms(){
  if(ds){
    const e=!ds.classList.contains("hidden");
    ds.classList.add("hidden"),e&&_&&!Z&&!en.dead&&de()
  }
}function hs(e){
  return"zombie"===e||"skeleton"===e||"creeper"===e||"spider"===e||"blaze"===e||"ghast"===e||"wither"===e
}
let _wolfTarget=null;
function _spawnWither(x,y,z){
  const r=H("wither");
  r.position.set(x,y,z);
  const c={
    id:is++,kind:"wither",mesh:r,pos:new THREE.Vector3(x,y,z),targetPos:new THREE.Vector3(x,y,z),hp:120,maxHp:120,hurtFlash:0,vy:0,attackCd:1.2,fuseTimer:0,fuseSoundPlayed:!1,wanderAngle:0,wanderTimer:2,fleeTimer:0,isBoss:!0
  };
  r.traverse((e=>{e.userData.mob=c})),K.add(r),os.push(c),w("boss"),ma("💀 위더 보스가 출현했습니다! 네더의 별을 획득하세요!");
  const bw=document.getElementById("boss-bar-wrap"),bf=document.getElementById("boss-bar-fill");
  bw&&bw.classList.remove("hidden"),bf&&(bf.style.width="100%");
  return c
}
function _shootFireball(mob,dmg=4,explosive=!1){
  const t=new THREE.Vector3(mob.pos.x,mob.pos.y+("wither"===mob.kind||"ghast"===mob.kind?2:1.4),mob.pos.z),n=new THREE.Vector3(en.pos.x,en.pos.y+1.1,en.pos.z).sub(t).normalize(),o=new THREE.Mesh(new THREE.BoxGeometry(.34,.34,.34),new THREE.MeshBasicMaterial({color:"wither"===mob.kind?"#38bdf8":"#f97316"}));
  o.position.copy(t),K.add(o),ss.push({
    mesh:o,pos:t,vel:n.multiplyScalar("wither"===mob.kind?16:12.5),life:3.2,fromPlayer:!1,damage:dmg,fireball:!0,explosive
  }),w("fuse")
}
function _pulseRedstone(sx,sy,sz,powered){
  _unlockAdv("redstone");
  const q=[[sx,sy,sz,0]],vis=new Set([Bt(sx,sy,sz)]),dirs=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
  let acted=!1;
  for(;q.length>0;){
    const[x,y,z,dist]=q.shift();
    for(const[dx,dy,dz]of dirs){
      const nx=x+dx,ny=y+dy,nz=z+dz,k=Bt(nx,ny,nz);
      if(vis.has(k)||ny<1||ny>=_MAX_Y-1)continue;
      const bType=Pt(nx,ny,nz);
      if(!bType)continue;
      if("redstone_wire"===bType&&dist<12){
        vis.add(k),q.push([nx,ny,nz,dist+1]);
        continue
      }
      vis.add(k);
      if("redstone_lamp"===bType&&powered){
        Ot(nx,ny,nz,"redstone_lamp_on",{checkGravity:!1,allowReplace:!0,broadcast:!0}),acted=!0
      }else if("redstone_lamp_on"===bType&&!powered){
        Ot(nx,ny,nz,"redstone_lamp",{checkGravity:!1,allowReplace:!0,broadcast:!0}),acted=!0
      }else if("door_closed"===bType&&powered||"door_open"===bType&&!powered){
        const toOpen=powered;
        Ot(nx,ny,nz,toOpen?"door_open":"door_closed",{checkGravity:!1,allowReplace:!0,broadcast:!0});
        const top=Pt(nx,ny+1,nz);
        ("door_top_closed"===top||"door_top_open"===top)&&Ot(nx,ny+1,nz,toOpen?"door_top_open":"door_top_closed",{checkGravity:!1,allowReplace:!0,broadcast:!0});
        acted=!0
      }else if("fence_gate_closed"===bType&&powered||"fence_gate_open"===bType&&!powered){
        Ot(nx,ny,nz,powered?"fence_gate_open":"fence_gate_closed",{checkGravity:!1,allowReplace:!0,broadcast:!0}),acted=!0
      }else if("tnt"===bType&&powered){
        Ks(nx,ny,nz,!0),acted=!0
      }else if("piston"===bType&&powered){
        const blk=Pt(nx,ny+1,nz),immovable=new Set(["bedrock","obsidian","chest","sign","bed","bed_head","door_closed","door_open","door_top_closed","door_top_open","nether_portal","furnace","enchant_table","brewing_stand","beacon"]);
        if(blk&&!immovable.has(blk)&&!Pt(nx,ny+2,nz)&&ny+2<_MAX_Y-1){
          Vt(nx,ny+1,nz,{withSound:!1,broadcast:!0,skipPair:!0}),Ot(nx,ny+2,nz,blk,{checkGravity:!1,allowReplace:!0,broadcast:!0}),w("piston"),acted=!0
        }
      }
    }
  }
  return acted
}function _hasLOS(e,t,n,o,s,a){
  const i=o-e,r=s-t,d=a-n,c=Math.hypot(i,r,d);
  if(c<.5)return!0;
  const l=Math.ceil(c/.6);
  for(let u=1;u<l;u++){
    const c=u/l;
    if(Ft(Math.round(e+i*c),Math.round(t+r*c),Math.round(n+d*c)))return!1
  }return!0
}function _hasSupport(e,t,n){
  const o=Math.floor(e-en.halfW+.5),s=Math.floor(e+en.halfW+.5),a=Math.floor(t-.05),i=Math.floor(n-en.halfW+.5),r=Math.floor(n+en.halfW+.5);
  for(let e=o;e<=s;e++)for(let t=i;t<=r;t++)if(Ft(e,a,t))return!0;
  return!1
}function _growTreeAt(e,t,n){
  if(t+6>=_MAX_Y)return!1;
  "sapling"===Pt(e,t,n)&&Vt(e,t,n,{
    withSound:!1,broadcast:!0,skipPair:!0
  });
  const o=t-1;
  for(let s=1;s<=4;s++)Ot(e,o+s,n,"log",{
    checkGravity:!1,broadcast:!0,allowReplace:!0
  });
  for(let s=-1;s<=1;s++)for(let a=-1;a<=1;a++)for(let i=4;i<=5;i++)0===s&&0===a&&4===i||Pt(e+s,o+i,n+a)||Ot(e+s,o+i,n+a,"leaves",{
    checkGravity:!1,broadcast:!0
  });
  return!0
}function ps(e){
  if(Z||Ia.isP2pGuest)return;
  const t=Math.random()*Math.PI*2,n=11+14*Math.random(),o=Math.round(en.pos.x+Math.cos(t)*n),s=Math.round(en.pos.z+Math.sin(t)*n),i=Ut(o,s)-.5;
  if("nether"!==_dimension&&i<=a+.4)return;
  const l=Pt(o,Math.floor(i),s),u=Pt(o,Math.round(i+.5),s);
  if("water"===l||"lava"===l||"cactus"===l||"water"===u||"lava"===u)return;
  const r=H(e),sy="ghast"===e?Math.min(_MAX_Y-14,i+7):"blaze"===e?i+1.2:i;
  r.position.set(o,sy,s);
  const d="wither"===e?120:"blaze"===e?20:"ghast"===e||"zombie"===e?16:"skeleton"===e||"creeper"===e?14:"spider"===e||"cow"===e||"wolf"===e?12:10,c={
    id:is++,kind:e,mesh:r,pos:new THREE.Vector3(o,sy,s),targetPos:new THREE.Vector3(o,sy,s),hp:d,maxHp:d,hurtFlash:0,vy:0,attackCd:0,fuseTimer:0,fuseSoundPlayed:!1,wanderAngle:Math.random()*Math.PI*2,wanderTimer:2+3*Math.random(),fleeTimer:0,tamed:!1,sitting:!1
  };
  return r.traverse((e=>{
    e.userData.mob=c
  })),K.add(r),os.push(c),c
}function fs(e,t,n,o=!1){
  if(Z||Ia.isP2pGuest)return null;
  const s=Xt(Math.round(t),en.pos.y+4,Math.round(n))-.5,a=H(e);
  o&&a.scale.setScalar(.58),a.position.set(t,s,n);
  const i="cow"===e?12:10,r={
    id:is++,kind:e,mesh:a,pos:new THREE.Vector3(t,s,n),targetPos:new THREE.Vector3(t,s,n),hp:i,maxHp:i,hurtFlash:0,vy:0,attackCd:0,fuseTimer:0,fuseSoundPlayed:!1,wanderAngle:Math.random()*Math.PI*2,wanderTimer:2+3*Math.random(),fleeTimer:0,loveTimer:0,isBaby:Boolean(o)
  };
  return a.traverse((e=>{
    e.userData.mob=r
  })),K.add(a),os.push(r),r
}const ys=new THREE.BoxGeometry(.08,.08,.55),vs=new THREE.MeshLambertMaterial({
  color:"#e2e8f0"
});
function gs(e){
  const t=new THREE.Vector3(e.pos.x,e.pos.y+1.35,e.pos.z),n=new THREE.Vector3(en.pos.x,en.pos.y+1.1,en.pos.z).sub(t).normalize(),o=new THREE.Mesh(ys,vs);
  o.position.copy(t),o.lookAt(t.clone().add(n)),K.add(o),ss.push({
    mesh:o,pos:t,vel:n.multiplyScalar(14.5),life:2.8,fromPlayer:!1,damage:3
  }),w("bow")
}function bs(){
  const e=Ra.has("ShiftLeft")||Ra.has("ShiftRight")||ti;
  return new THREE.Vector3(en.pos.x,en.pos.y+(e?en.eyeHeight-.25:en.eyeHeight),en.pos.z)
}function Es(e,t,n,o,s=!1){
  const a=document.getElementById("dmg-popup-layer");
  if(!a)return;
  const i=new THREE.Vector3(e,t,n).project(O);
  if(i.z>1)return;
  const r=(.5*i.x+.5)*window.innerWidth,d=(.5*-i.y+.5)*window.innerHeight,c=document.createElement("div");
  c.className="dmg-popup"+(s?" crit":""),c.textContent=o,c.style.left=`${r}px`,c.style.top=`${d}px`,a.appendChild(c),setTimeout((()=>c.remove()),750)
}function xs(e=.55){
  if(!vt&&ln("arrow")<1)return ma("🏹 화살이 부족합니다! 제작대에서 화살을 만들어주세요."),!1;
  const t=on[sn],n=t?.ench?.sharp||0;
  vt||(un("arrow",1),hn(1));
  const o=Math.max(.25,Math.min(1,e)),s=16+17*o,a=Math.round(5+9*o)+2*n,i=new THREE.Vector3;
  O.getWorldDirection(i).normalize();
  const r=bs().addScaledVector(i,.7),d=new THREE.Mesh(ys,vs);
  return d.position.copy(r),d.lookAt(r.clone().add(i)),K.add(d),ss.push({
    mesh:d,pos:r,vel:i.multiplyScalar(s),life:3.4,fromPlayer:!0,damage:a,isCrit:o>=.92
  }),w("bow"),Oe=.2,!0
}function Ms(e){
  w("explode"),Be(e.pos.x,e.pos.y+1,e.pos.z,"#f97316",18),Be(e.pos.x,e.pos.y+1,e.pos.z,"#e2e8f0",14);
  const t=Math.round(e.pos.x),n=Math.round(e.pos.y),o=Math.round(e.pos.z);
  for(let e=-2;e<=2;e++)for(let s=-1;s<=2;s++)for(let a=-2;a<=2;a++)e*e+s*s+a*a<=5&&("tnt"===Pt(t+e,n+s,o+a)?Ks(t+e,n+s,o+a,!0,.35+.45*Math.random()):Vt(t+e,n+s,o+a,{
    withSound:!1,broadcast:!0,dropChest:!0
  }));
  const s=en.pos.distanceTo(e.pos);
  if(s<5.5&&!en.dead){
    io(Math.max(2,Math.round(12*(1-s/5.8))),"크리퍼 폭발에 휘말렸습니다.")
  }_disposeMob(e.mesh);
  const a=os.indexOf(e);
  -1!==a&&os.splice(a,1)
}function ws(e,t,n,o,s){
  const a=_mkDropId();
  J.spawn(e,t,n,o,s,fe,m,ge,null,null,{
    dropId:a
  }),Ia.isHost&&Ia.sendItemDrop(e,t,n,o,s,null,null,a)
}function ks(e){
  Be(e.pos.x,e.pos.y+.8,e.pos.z,hs(e.kind)?"#ef4444":"#f9a8d4",12);
  const t=e.pos.x,n=e.pos.y,o=e.pos.z;
  _disposeMob(e.mesh);
  const s=os.indexOf(e);
  -1!==s&&os.splice(s,1),"wither"===e.kind?(ws(t,n,o,"nether_star",1),ws(t+.4,n,o,"diamond",4),oo(80),_unlockAdv("wither"),document.getElementById("boss-bar-wrap")?.classList.add("hidden"),ma("⭐ 위더 보스 격파! 네더의 별을 획득했습니다!")):"blaze"===e.kind?(ws(t,n,o,"blaze_rod",Math.random()<.5?2:1),oo(12),_unlockAdv("blaze")):"ghast"===e.kind?(ws(t,n,o,"gunpowder",2),ws(t+.3,n,o,"quartz",2),oo(12)):"wolf"===e.kind?oo(2):"zombie"===e.kind?(ws(t,n,o,"raw_meat",1),oo(6)):"skeleton"===e.kind?(ws(t,n,o,"bone",1),ws(t+.3,n,o,"arrow",2),oo(6)):"spider"===e.kind?(ws(t,n,o,"string",Math.random()<.5?2:1),oo(6)):"creeper"===e.kind?(ws(t,n,o,"gunpowder",2),oo(8),ma("크리퍼 처치! 💥 화약 드롭")):"sheep"===e.kind?(ws(t,n,o,"wool",Math.random()<.5?2:1),ws(t+.25,n,o,e.burnTimer>0?"cooked_meat":"raw_meat",1),oo(2)):"villager"===e.kind?ws(t,n,o,"emerald",1):(ws(t,n,o,e.burnTimer>0?"cooked_meat":"raw_meat",2),oo(2))
}function Ls(e,t,n,o=.34,s=1.65){
  const a=Math.floor(e-o+.5),i=Math.floor(e+o+.5),r=Math.floor(t+.5),d=Math.floor(t+s-.05+.5),c=Math.floor(n-o+.5),l=Math.floor(n+o+.5);
  for(let e=a;e<=i;e++)for(let t=r;t<=d;t++)for(let n=c;n<=l;n++)if(Ft(e,t,n))return!0;
  return!1
}function Ts(e,t,n,o=!1){
  const s="spider"===e.kind?.9:"pig"===e.kind||"cow"===e.kind||"sheep"===e.kind?1.1:1.75,i=Xt(Math.round(t),e.pos.y+1.1,Math.round(n))-.5;
  if(o&&i<=a+.4)return;
  if(i>e.pos.y+1.1)return;
  if("fence"===Pt(Math.round(t),Math.floor(e.pos.y+.5),Math.round(n)))return;
  const r=Math.max(e.pos.y,i)+.05;
  Ls(t,r,e.pos.z,.34,s)||(e.pos.x=t),Ls(e.pos.x,r,n,.34,s)||(e.pos.z=n)
}function Bs(e){
  const t=on[sn],baseN=(t&&m[t.id]?.damage||2)+2*(t?.ench?.sharp||0),n=_buffs.strength>0?Math.round(1.5*baseN):baseN,o=!en.grounded&&!gt&&en.vel.y<-.8,s=o?Math.round(1.5*n):n;
  _localSwung=!0,hs(e.kind)&&(_wolfTarget=e);
  if(w(o?"crit":"hit"),Be(e.pos.x,e.pos.y+.8,e.pos.z,o?"#facc15":"#ef4444",o?12:6),Es(e.pos.x,e.pos.y+1.5,e.pos.z,o?`CRIT -${s}!`:`-${s}`,o),vt||hn(1),Ia.isP2pGuest)return void Ia.sendMobHit(e.id,s);
  if(e.hp-=s,e.hurtFlash=.18,e.mesh.traverse((e=>{
    e.isMesh&&e.material?.emissive&&e.material.emissive.set("#dc2626")
  })),e.mesh.userData.hpBar){
    e.mesh.userData.hpBar.visible=!0;
    const t=Math.max(.01,e.hp/(e.maxHp||14));
    e.mesh.userData.hpFill.scale.x=t,e.mesh.userData.hpFillMat.color.set(t>.5?"#22c55e":t>.25?"#facc15":"#ef4444")
  }const a=e.pos.clone().sub(en.pos);
  a.y=0,a.lengthSq()>.001&&a.normalize();
  const i=.2125,r="pig"===e.kind||"cow"===e.kind?1.1:1.75;
  for(let t=0;t<4;t++){
    const t=e.pos.x+a.x*i;
    Ls(t,e.pos.y+.15,e.pos.z,.34,r)||(e.pos.x=t);
    const n=e.pos.z+a.z*i;
    Ls(e.pos.x,e.pos.y+.15,n,.34,r)||(e.pos.z=n)
  }e.vy=4.5,hs(e.kind)||(e.fleeTimer=3),e.hp<=0&&ks(e)
}let Is=.15,zs=1;
const Hs=new THREE.Color("#87ceeb"),$s=new THREE.Color("#f97316"),Cs=new THREE.Color("#0b1120"),Ss=new THREE.Color;
const _DAY_CYCLE_SEC=480,_ATMO_STOPS=[
  {t:0,fog:new THREE.Color("#bae6fd"),sun:new THREE.Color("#fef3c7"),ui:.64,vi:.54},
  {t:.08,fog:new THREE.Color("#93d5fa"),sun:new THREE.Color("#fffbeb"),ui:.76,vi:.60},
  {t:.42,fog:new THREE.Color("#93d5fa"),sun:new THREE.Color("#fffbeb"),ui:.76,vi:.60},
  {t:.48,fog:new THREE.Color("#fdba74"),sun:new THREE.Color("#fed7aa"),ui:.56,vi:.48},
  {t:.53,fog:new THREE.Color("#ea580c"),sun:new THREE.Color("#fb923c"),ui:.36,vi:.38},
  {t:.58,fog:new THREE.Color("#312e81"),sun:new THREE.Color("#818cf8"),ui:.22,vi:.32},
  {t:.63,fog:new THREE.Color("#0b1120"),sun:new THREE.Color("#94a3b8"),ui:.18,vi:.28},
  {t:.87,fog:new THREE.Color("#0b1120"),sun:new THREE.Color("#94a3b8"),ui:.18,vi:.28},
  {t:.92,fog:new THREE.Color("#3b1d6a"),sun:new THREE.Color("#c084fc"),ui:.24,vi:.33},
  {t:.96,fog:new THREE.Color("#fb923c"),sun:new THREE.Color("#fdba74"),ui:.44,vi:.42},
  {t:1,fog:new THREE.Color("#bae6fd"),sun:new THREE.Color("#fef3c7"),ui:.64,vi:.54}
];
function Rs(e,t,n){
  const o=Math.floor(e-en.halfW+.5),s=Math.floor(e+en.halfW+.5),a=Math.floor(t+.5),i=Math.floor(t+en.height-.01+.5),r=Math.floor(n-en.halfW+.5),d=Math.floor(n+en.halfW+.5);
  for(let e=o;e<=s;e++)for(let t=a;t<=i;t++)for(let n=r;n<=d;n++)if(Ft(e,t,n))return!0;
  return!1
}function _s(e,t,n){
  return en.pos.x+en.halfW>e-.5&&en.pos.x-en.halfW<e+.5&&en.pos.y+en.height>t-.5&&en.pos.y<t+.5&&en.pos.z+en.halfW>n-.5&&en.pos.z-en.halfW<n+.5
}const Ds=new THREE.Vector3;
function As(e=5.5,t=!1){
  O.getWorldDirection(Ds);
  const n=Et?bs():O.position,o=n.x,s=n.y,a=n.z;
  let i=Math.round(o),r=Math.round(s),d=Math.round(a);
  for(let n=.15;n<=e;n+=.08){
    const e=Math.round(o+Ds.x*n),c=Math.round(s+Ds.y*n),l=Math.round(a+Ds.z*n);
    if(e===i&&c===r&&l===d)continue;
    const u=Pt(e,c,l);
    if(u&&(t||"water"!==u&&"lava"!==u))return{
      x:e,y:c,z:l,type:u,nx:i-e,ny:r-c,nz:d-l
    };
    i=e,r=c,d=l
  }return null
}const Ps=new THREE.Raycaster,Fs=new THREE.Vector2(0,0);
function js(){
  if(0===os.length)return null;
  Et?(O.getWorldDirection(Ds),Ps.set(bs(),Ds)):Ps.setFromCamera(Fs,O),Ps.far=4.2;
  const e=Ps.intersectObjects(os.map((e=>e.mesh)),!0);
  return e.length>0?e[0].object.userData.mob:null
}const Gs=document.getElementById("mine-bar"),Ns=document.getElementById("mine-fill");
let Ws=!1,Ys=null,qs=0;
function Ks(e,t,n,o=!1,r=2){
  Vt(e,t,n,{
    withSound:!1,broadcast:o
  });
  const s=new THREE.MeshLambertMaterial({
    map:fe.get("tnt")?.map||null,color:"#ffffff"
  }),a=new THREE.Mesh(Xe,s);
  a.position.set(e,t,n),K.add(a),at.push({
    x:e,y:t,z:n,mesh:a,mat:s,timer:r
  }),w("fuse"),o&&Ia.sendTntIgnite(e,t,n)
}function Os(){
  const e=As(5.5),_camPos=Et?bs():O.position,_blkD=e?Math.hypot(e.x-_camPos.x,e.y-_camPos.y,e.z-_camPos.z):99;
  {
    const e=new THREE.Vector3;
    O.getWorldDirection(e);
    for(const n of os){
      if("villager"===n.kind){
        const o=new THREE.Vector3(n.pos.x-_camPos.x,n.pos.y+1.1-_camPos.y,n.pos.z-_camPos.z);
        if(o.length()<Math.min(4.5,_blkD+.35)&&o.normalize().dot(e)>.88)return void us()
      }else if("wolf"===n.kind){
        const o=new THREE.Vector3(n.pos.x-_camPos.x,n.pos.y+.7-_camPos.y,n.pos.z-_camPos.z);
        if(o.length()<Math.min(4.5,_blkD+.35)&&o.normalize().dot(e)>.86){
          if(!n.tamed&&"bone"===on[sn]?.id){
            if(vt||mn(1),w("wolf"),Math.random()<.65){
              n.tamed=!0,n.mesh.userData.collar&&(n.mesh.userData.collar.visible=!0),Be(n.pos.x,n.pos.y+1,n.pos.z,"#f43f5e",12),_unlockAdv("wolf"),ma("🐺 늑대를 길들였습니다! 함께 싸우고 따라다닙니다. (우클릭: 앉기/따라오기)")
            }else Be(n.pos.x,n.pos.y+1,n.pos.z,"#94a3b8",6),ma("🦴 늑대에게 뼈를 주었습니다. 한 번 더 시도해 보세요!");
            return
          }
          if(n.tamed)return n.sitting=!n.sitting,w("wolf"),void ma(n.sitting?"🐺 늑대가 제자리에 앉았습니다.":"🐺 늑대가 일어나 따라옵니다.")
        }
      }
    }
  }if(e){
    if("door_closed"===e.type||"door_open"===e.type||"door_top_closed"===e.type||"door_top_open"===e.type){
      const t="door_top_closed"===e.type||"door_top_open"===e.type,n="door_closed"===e.type||"door_top_closed"===e.type,o=e.x,s=t?e.y-1:e.y,a=e.z;
      if(!n&&(_s(o,s,a)||_s(o,s+1,a)))return;
      i=n?"door_open":"door_closed",r=n?"door_top_open":"door_top_closed",d=Pt(o,s,a),c=Pt(o,s+1,a);
      return"door_closed"!==d&&"door_open"!==d||(Qe.set(Bt(o,s,a),i),Kt(o,s,a,i),Ia.sendBlockAdd(o,s,a,i)),"door_top_closed"!==c&&"door_top_open"!==c||(Qe.set(Bt(o,s+1,a),r),Kt(o,s+1,a,r),Ia.sendBlockAdd(o,s+1,a,r)),void w("place","wood")
    }if("fence_gate_closed"===e.type||"fence_gate_open"===e.type){
      const t="fence_gate_closed"===e.type?"fence_gate_open":"fence_gate_closed";
      return Qe.set(Bt(e.x,e.y,e.z),t),Kt(e.x,e.y,e.z,t),Ia.sendBlockAdd(e.x,e.y,e.z,t),void w("place","wood")
    }if("enchant_table"===e.type)return void function(){
      if(!pa)return;
      ce(),Vs.classList.add("hidden"),Ea(),pa.classList.remove("hidden")
    }();
    if("sign"===e.type)return void function(e){
      if(!va)return;
      ba=e,ce(),Vs.classList.add("hidden"),ga&&(ga.value=et.get(e)||"",setTimeout((()=>ga.focus()),20));
      va.classList.remove("hidden")
    }(Bt(e.x,e.y,e.z));
    if("obsidian"===e.type&&"torch"===on[sn]?.id){
      const t=e.x+e.nx,n=e.y+e.ny,o=e.z+e.nz;
      if(!Pt(t,n,o))return Ot(t,n,o,"nether_portal",{
        checkGravity:!1,withSound:!0,broadcast:!0
      }),Pt(t,n+1,o)||Ot(t,n+1,o,"nether_portal",{
        checkGravity:!1,withSound:!1,broadcast:!0
      }),Be(t,n+.5,o,"#c084fc",16),void ma("🟣 네더 포털이 열렸습니다! 들어가면 붉은 원정지로 이동합니다.")
    }if("tnt"===e.type)return Ks(e.x,e.y,e.z,!0),void ma("TNT 점화! 2초 뒤 폭발합니다!");
    if("lever"===e.type||"lever_on"===e.type){
      const next="lever"===e.type?"lever_on":"lever",on="lever_on"===next;
      return Ot(e.x,e.y,e.z,next,{checkGravity:!1,allowReplace:!0,broadcast:!0}),w("place","stone"),_pulseRedstone(e.x,e.y,e.z,on),void ma(on?"🔴 레버 ON (레드스톤 신호 출력)":"⚫ 레버 OFF")
    }
    if("brewing_stand"===e.type)return void _openBrew();
    if("crafting_table"===e.type)return void jo("craft");
    if("furnace"===e.type)return void Jo();
    if("chest"===e.type){
      t=Bt(e.x,e.y,e.z);
      const lockedBy=Ia.isChestLockedByOther(t);
      if(lockedBy)return void ma(`🔒 ${lockedBy} 님이 이 상자를 사용 중입니다.`);
      return ce(),_hideModals(),Vo=t,Ia.sendChestLock(t,!0),Vs.classList.add("hidden"),ts(),qo.classList.remove("hidden"),void w("chest")
    }
    if("bed"===e.type||"bed_head"===e.type){
      ut=[e.x,e.y+1,e.z],w("sleep");
      const _isNight=Is>=.48||Is<.04;
      if(Ia.isServer){
        const now=performance.now();
        if(_isNight&&now-_lastBedHeal>=6e4){
          _lastBedHeal=now,en.hp=Math.min(en.maxHp,en.hp+6),en.hunger=Math.min(en.maxHunger,en.hunger+4),no();
          const sf=document.getElementById("sleep-fade");sf&&(sf.classList.add("show"),setTimeout((()=>sf.classList.remove("show")),650));
          Ia.isAdmin?(Ia.sendAdminCmd("time",{mode:"day"}),ma("🛏️ 푹 자고 서버 시간을 아침으로 넘겼습니다! (체력 +6 · 허기 +4 · 리스폰 저장)")):ma("🛏️ 침대에서 휴식했습니다! (체력 +6 · 허기 +4 · 리스폰 지점 저장)")
        }else ma("🛏️ 리스폰 지점이 침대로 설정되었습니다!");
        return
      }
      if(_isNight){
        const e=document.getElementById("sleep-fade");
        e&&(e.classList.add("show"),setTimeout((()=>e.classList.remove("show")),650)),Is=.08,zs++,en.hp=Math.min(en.maxHp,en.hp+6),en.hunger=Math.min(en.maxHunger,en.hunger+4),no(),Ia.sendTimeSync(Is,zs,performance.now(),!0),ma("🛏️ 푹 자고 아침이 되었습니다! (체력 +6 · 허기 +4 · 리스폰 저장)")
      }else ma("🛏️ 리스폰 지점이 침대로 설정되었습니다! (해질녘·밤에 우클릭하면 취침)");
      return
    }
  }var t;
  const n=on[sn];
  if(!n)return;
  const o=m[n.id];
  if("armor"===o.kind){
    const slot=o.slot||"chest",e=_armorSlots[slot];
    if(n.count>1&&e&&!dn(e,1))return void ma("가방이 가득 차서 방어구를 교체할 수 없습니다.");
    return _armorSlots[slot]=n.id,en.armor=_armorSlots.chest,1===n.count?(on[sn]=e?{
      id:e,count:1
    }:null,so()):(mn(1),e&&cn(e,1)),w("chest"),no(),void ma(`🛡️ ${o.name} 장착 완료! (총 피해 감소 ${Math.round(100*_getArmorDefense())}%)`)
  }if("potion"===o.kind){
    if("heal"===o.buff)en.hp=Math.min(en.maxHp,en.hp+(o.heal||10));
    else _buffs[o.buff]=Math.max(_buffs[o.buff]||0,o.duration||60);
    return vt||(mn(1),cn("glass_bottle",1)),w("eat"),no(),_unlockAdv("potion"),Be(en.pos.x,en.pos.y+1.2,en.pos.z,"#38bdf8",10),void ma(`🧪 ${o.name} 섭취!`)
  }if("minecart"===n.id){
    if(_inMinecart)return void ma("이미 마인카트에 탑승 중입니다. (Shift 키로 내리기)");
    const e=As(5.5);
    if(e&&"rail"===e.type){
      vt||mn(1),_inMinecart=!0,_minecartSpeed=0,en.pos.set(e.x,e.y+.25,e.z),en.vel.set(0,0,0),_minecartMesh&&(_minecartMesh.visible=!0),w("place","stone"),ma("🛒 마인카트 탑승! W/S로 가속·감속, Shift로 하차")
    }else ma("레일 블록을 조준하고 우클릭해 마인카트를 올려주세요.");
    return
  }if("fishing_rod"===n.id){
    const fh=document.getElementById("fishing-hint");
    if(_fishing){
      const caught=_fishing.biting;
      K.remove(_fishing.mesh),_fishing=null,fh&&fh.classList.add("hidden"),w("splash");
      if(caught){
        const r=Math.random();
        const loot=r<.78?"raw_fish":r<.88?"emerald":r<.95?"gold_ingot":"diamond";
        cn(loot,1),vt||hn(1),oo(5),_unlockAdv("fish"),ma(loot==="raw_fish"?"🐟 월척! 생선을 낚았습니다!":`✨ 대어 보물! ${m[loot]?.name}을(를) 낚았습니다!`)
      }else ma("🎣 찌를 감았습니다.")
    }else{
      const dir=new THREE.Vector3;O.getWorldDirection(dir).normalize();
      const pos=bs().addScaledVector(dir,.8),bob=new THREE.Mesh(new THREE.BoxGeometry(.2,.2,.2),new THREE.MeshBasicMaterial({color:"#ef4444"}));
      bob.position.copy(pos),K.add(bob),_fishing={mesh:bob,pos,vel:dir.multiplyScalar(13).add(new THREE.Vector3(0,3.2,0)),landed:!1,biteTimer:3+4*Math.random(),biting:!1,biteWindow:0},w("bow"),Oe=.16,ma("🎣 낚싯줄을 던졌습니다! 입질이 오면 우클릭하세요.")
    }
    return
  }if("lava_bucket"===n.id){
    const e=As(5.5,!1);
    if(!e)return;
    const t=e.x+e.nx,n=e.y+e.ny,o=e.z+e.nz;
    if("water"===Pt(t,n,o))return Ot(t,n,o,"stone",{
      checkGravity:!1,allowReplace:!0,broadcast:!0
    }),Be(t,n+.5,o,"#cbd5e1",10),w("fizz"),vt||(on[sn]={
      id:"bucket",count:1
    }),so(),Oe=.16,void ma("🪨 용암과 물이 만나 돌이 생성되었습니다!");
    if(Ot(t,n,o,"lava",{
      checkGravity:!1,withSound:!0,broadcast:!0
    })){
      let e=!1;
      for(const[s,a,i]of[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,-1,0]])"water"===Pt(t+s,n+a,o+i)&&(Ot(t+s,n+a,o+i,"stone",{
        checkGravity:!1,allowReplace:!0,broadcast:!0
      }),Be(t+s,n+a+.5,o+i,"#cbd5e1",6),e=!0);
      e&&w("fizz"),vt||(on[sn]={
        id:"bucket",count:1
      }),so(),Oe=.16,ma("🌋 용암을 설치했습니다!")
    }return
  }if("bow"!==n.id)if("bucket"!==n.id)if("water_bucket"!==n.id)if("boat"!==n.id){
    if("wheat"===n.id){
      const e=new THREE.Vector3;
      O.getWorldDirection(e);
      let n=null,o=Math.min(4.6,_blkD+.35);
      for(const s of os){
        if(hs(s.kind)||"villager"===s.kind)continue;
        const a=new THREE.Vector3(s.pos.x-_camPos.x,s.pos.y+.7-_camPos.y,s.pos.z-_camPos.z),i=a.length();
        i<o&&a.normalize().dot(e)>.86&&(o=i,n=s)
      }if(n){
        if(vt||mn(1),w("eat"),Oe=.16,Be(n.pos.x,n.pos.y+1.1,n.pos.z,"#f43f5e",10),Ia.isP2pGuest)return Ia.sendMobBreed(n.id),void ma("❤️ 먹이를 주었습니다! 근처 같은 동물에게도 밀을 주면 번식합니다.");
        n.loveTimer=25;
        const e=os.find((e=>e!==n&&e.kind===n.kind&&e.loveTimer>0&&e.pos.distanceTo(n.pos)<8));
        if(e&&os.length<18){
          n.loveTimer=0,e.loveTimer=0;
          const t=.5*(n.pos.x+e.pos.x),o=.5*(n.pos.z+e.pos.z);
          fs(n.kind,t,o,!0),Be(t,n.pos.y+1,o,"#fb7185",14),ma("cow"===n.kind?"🐮 아기 소가 태어났습니다!":"sheep"===n.kind?"🐑 아기 양이 태어났습니다!":"🐷 아기 돼지가 태어났습니다!")
        }else ma("❤️ 먹이를 주었습니다! 근처 같은 동물에게도 밀을 주면 번식합니다.");
        return
      }
    }if("hoe"===o.toolType){
      const e=As(5.5);
      return!e||"grass"!==e.type&&"dirt"!==e.type&&"savanna_grass"!==e.type&&"jungle_grass"!==e.type||Pt(e.x,e.y+1,e.z)?void ma("잔디나 흙 블록 위를 우클릭해 경작지로 갈아주세요."):(Qe.set(Bt(e.x,e.y,e.z),"farmland"),Kt(e.x,e.y,e.z,"farmland"),Ia.sendBlockAdd(e.x,e.y,e.z,"farmland"),vt||hn(1),w("place","dirt"),Be(e.x,e.y+.6,e.z,"#5a381b",6),void(Oe=.16))
    }if("wheat_seeds"!==n.id)if("bonemeal"!==n.id)if("food"!==o.kind){
      if("block"===o.kind){
        const e=As(5.5);
        if(!e)return;
        const t=e.x+e.nx,n=e.y+e.ny,s=e.z+e.nz;
        if("sapling"===o.block){
          const e=Pt(t,n-1,s);
          if("grass"!==e&&"dirt"!==e&&"savanna_grass"!==e&&"jungle_grass"!==e)return void ma("묘목은 잔디나 흙 위에 심어주세요.")
        }if("door_closed"===o.block){
          if(n+1>=_MAX_Y)return void ma("문은 위쪽으로 2칸 높이가 필요합니다.");
          const e=Pt(t,n+1,s);
          if(e&&"water"!==e&&!i[e]?.cross)return void ma("문은 위쪽으로 2칸 높이가 필요합니다.");
          if(_s(t,n,s)||_s(t,n+1,s))return;
          return void(Ot(t,n,s,"door_closed",{
            checkGravity:!1,withSound:!0,broadcast:!0
          })&&(Ot(t,n+1,s,"door_top_closed",{
            checkGravity:!1,withSound:!1,broadcast:!0
          }),vt||mn(1),Oe=.16))
        }if("bed"===o.block){
          const e=-Math.sin(ne),o=-Math.cos(ne);
          let a=0,r=0;
          Math.abs(e)>=Math.abs(o)?a=e>=0?1:-1:r=o>=0?1:-1;
          const d=t+a,c=s+r,l=Pt(d,n,c);
          if(l&&"water"!==l&&!i[l]?.cross)return void ma("침대는 바라보는 방향으로 2칸 공간이 필요합니다.");
          if(_s(t,n,s)||_s(d,n,c))return;
          return void(Ot(t,n,s,"bed",{
            checkGravity:!1,withSound:!0,broadcast:!0
          })&&(Ot(d,n,c,"bed_head",{
            checkGravity:!1,withSound:!1,broadcast:!0
          }),vt||mn(1),Oe=.16))
        }if(i[o.block]?.solid&&_s(t,n,s))return;
        Ot(t,n,s,o.block,{
          checkGravity:!0,withSound:!0,broadcast:!0
        })&&(vt||mn(1),Oe=.16,("pumpkin"===o.block||"jack_o_lantern"===o.block)&&"soul_sand"===Pt(t,n-1,s)&&"soul_sand"===Pt(t,n-2,s)&&(Vt(t,n,s,{withSound:!1,broadcast:!0}),Vt(t,n-1,s,{withSound:!1,broadcast:!0}),Vt(t,n-2,s,{withSound:!1,broadcast:!0}),_spawnWither(t,n+2,s)))
      }
    }else(o.regen||en.hunger<en.maxHunger||en.hp<en.maxHp)&&(en.hunger=Math.min(en.maxHunger,en.hunger+o.hunger),en.hp=Math.min(en.maxHp,en.hp+o.heal),o.regen&&(_regenLeft=Math.max(_regenLeft,o.regen),Be(en.pos.x,en.pos.y+1.2,en.pos.z,"#fde047",10)),vt||mn(1),w("eat"),no(),ma(o.regen?`✨ ${o.name} 섭취! 체력·허기 회복 + ${o.regen}초 재생 버프!`:`${o.name} 섭취! 허기/체력 회복`));
    else{
      const e=As(5.5);
      if(e&&"sapling"===e.type)return _growTreeAt(e.x,e.y,e.z)&&(vt||mn(1),w("place","dirt"),Be(e.x,e.y+1,e.z,"#4ade80",12),Oe=.16,ma("🌳 묘목이 나무로 자랐습니다!")),void 0;
      if(e&&("wheat_0"===e.type||"wheat_1"===e.type)){
        const t="wheat_0"===e.type?"wheat_1":"wheat_2";
        return Qe.set(Bt(e.x,e.y,e.z),t),Kt(e.x,e.y,e.z,t),Ia.sendBlockAdd(e.x,e.y,e.z,t),vt||mn(1),w("place","dirt"),Be(e.x,e.y+.5,e.z,"#facc15",10),Oe=.16,void ma("wheat_2"===t?"🌾 밀이 완전히 익었습니다!":"🌱 밀이 쑥쑥 자랐습니다!")
      }if(!e||"grass"!==e.type&&"savanna_grass"!==e.type&&"jungle_grass"!==e.type)return void ma("잔디 블록이나 밀 작물에 사용해 주세요.");
      if(vt||mn(1),w("place","dirt"),Be(e.x,e.y+1,e.z,"#4ade80",10),Math.random()<.25&&!Pt(e.x,e.y+1,e.z)&&!Pt(e.x,e.y+4,e.z)){
        for(let t=1;t<=4;t++)Ot(e.x,e.y+t,e.z,"log",{
          checkGravity:!1,broadcast:!0
        });
        for(let t=-1;t<=1;t++)for(let n=-1;n<=1;n++)for(let o=4;o<=5;o++)0===t&&0===n&&4===o||Pt(e.x+t,e.y+o,e.z+n)||Ot(e.x+t,e.y+o,e.z+n,"leaves",{
          checkGravity:!1,broadcast:!0
        });
        ma("뼛가루로 나무가 자랐습니다!")
      }else for(let t=-2;t<=2;t++)for(let n=-2;n<=2;n++){
        if(Math.random()>.45)continue;
        const o=e.x+t,s=e.z+n,a=Xt(o,e.y+2,s)-1,i=Pt(o,a,s);
        "grass"!==i&&"savanna_grass"!==i&&"jungle_grass"!==i||Pt(o,a+1,s)||Ot(o,a+1,s,Math.random()<.35?"flower":"tall_grass",{
          checkGravity:!1,broadcast:!0
        })
      }
    }else{
      const e=As(5.5);
      e&&"farmland"===e.type&&!Pt(e.x,e.y+1,e.z)?Ot(e.x,e.y+1,e.z,"wheat_0",{
        checkGravity:!1,withSound:!0,broadcast:!0
      })&&(vt||mn(1),Oe=.16):ma("호미로 간 경작지 위에 밀 씨앗을 심어주세요.")
    }
  }else{
    if(xt)return void ma("이미 보트에 탑승 중입니다. (Shift 키로 내리기)");
    const e=As(5.5,!0);
    e&&"water"===e.type?(vt||mn(1),xt=!0,en.pos.set(e.x,e.y+.55,e.z),en.vel.set(0,0,0),yt.visible=!0,w("place","wood"),ma("⛵ 보트에 탑승했습니다! (Shift 키로 내리기)")):ma("물 블록을 조준하고 우클릭해 보트를 띄워주세요.")
  }else{
    const e=As(5.5,!1);
    if(!e)return;
    const t=e.x+e.nx,n=e.y+e.ny,o=e.z+e.nz;
    "lava"===Pt(t,n,o)?(Ot(t,n,o,"obsidian",{
      checkGravity:!1,allowReplace:!0,broadcast:!0
    }),Be(t,n+.5,o,"#cbd5e1",10),w("fizz"),vt||(on[sn]={
      id:"bucket",count:1
    }),so(),Oe=.16,ma("🟣 물과 용암이 만나 흑요석이 생성되었습니다!")):Ot(t,n,o,"water",{
      checkGravity:!1,withSound:!0,broadcast:!0
    })&&(!function(e,t,n,o=3){
      const a=[[Math.round(e),Math.round(t),Math.round(n),0]],r=new Set([Bt(Math.round(e),Math.round(t),Math.round(n))]);let d=!1;const c=[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,-1,0]];let l=24;for(;a.length>0&&l-- >0;){
        const[e,t,n,l]=a.shift();for(const[u,m,h]of c){
          const c=e+u,p=t+m,f=n+h;if(p<1||p>=s-1)continue;const y=Bt(c,p,f);if(r.has(y))continue;const v=Pt(c,p,f);"lava"!==v?v&&!i[v]?.cross||(-1===m&&l<o+2||0===m&&l<o&&Ft(e,t-1,n))&&(r.add(y),Ot(c,p,f,"water",{
            checkGravity:!1,allowReplace:!0,broadcast:!0
          }),a.push([c,p,f,l+1])):(r.add(y),Ot(c,p,f,"obsidian",{
            checkGravity:!1,allowReplace:!0,broadcast:!0
          }),Be(c,p+.5,f,"#cbd5e1",8),d=!0)
        }
      }d&&(w("fizz"),ma("🟣 물과 용암이 만나 흑요석이 생성되었습니다!"))
    }(t,n,o,3),vt||(on[sn]={
      id:"bucket",count:1
    }),so(),Oe=.16,ma("💧 물을 설치했습니다!"))
  }else{
    const e=As(5.5,!0);
    e&&"water"===e.type?(Vt(e.x,e.y,e.z,{
      withSound:!0,broadcast:!0,allowWater:!0
    }),on[sn]={
      id:"water_bucket",count:1
    },so(),ma("💧 물을 양동이에 담았습니다!")):e&&"lava"===e.type?(Vt(e.x,e.y,e.z,{
      withSound:!0,broadcast:!0,allowWater:!0
    }),on[sn]={
      id:"lava_bucket",count:1
    },so(),ma("🌋 용암을 양동이에 담았습니다!")):ma("물이나 용암 블록을 조준하고 우클릭하면 담을 수 있습니다.")
  }else xs()
}const Vs=document.getElementById("pause-overlay"),Us=document.getElementById("crosshair-wrap"),Xs=document.getElementById("mp-badge"),Js=document.getElementById("mp-modal"),Qs=document.getElementById("mp-nickname"),Zs=document.getElementById("mp-room-input"),ea=document.getElementById("mp-lobby"),ta=document.getElementById("mp-connected"),na=document.getElementById("mp-status-text"),oa=document.getElementById("mp-room-code"),sa=document.getElementById("mp-peer-count"),aa=document.getElementById("mp-error"),ia=document.getElementById("chat-log"),ra=document.getElementById("chat-form"),da=document.getElementById("chat-input"),ca=document.getElementById("toast");
let la=!1,ua=null;
function ma(e){
  ca.textContent=e,ca.classList.remove("hidden"),clearTimeout(ua),ua=setTimeout((()=>ca.classList.add("hidden")),2e3)
}function ha({
  name:e,text:t,system:n=!1
}){
  const o=document.createElement("div");
  if(o.className="chat-msg"+(n?" system":""),n)o.textContent=t;
  else{
    const n=document.createElement("strong");
    n.textContent=`${e}:`,o.appendChild(n),o.appendChild(document.createTextNode(t))
  }for(ia.appendChild(o);ia.children.length>25;)ia.removeChild(ia.firstChild);
  ia.scrollTop=ia.scrollHeight
}const pa=document.getElementById("enchant-modal"),fa=document.getElementById("enchant-list"),ya=document.getElementById("enchant-info"),va=document.getElementById("sign-modal"),ga=document.getElementById("sign-input");
let ba=null;
function Ea(){
  if(!fa)return;
  const e=on[sn],t=e?m[e.id]:null;
  ya&&(ya.textContent=`현재 레벨: Lv.${en.level}${vt?" (크리에이티브 무료)":""} · 대상: ${t?t.name:"없음"}${en.armor?` · 갑옷: ${m[en.armor]?.name} (+${en.armorEnch||0})`:""}`),fa.innerHTML="";
  const n=[];
  if(e&&"tool"===t?.kind){
    const o=e.ench||{};
    if("pick"===t.toolType||"axe"===t.toolType||"shovel"===t.toolType){
      const s=o.eff||0;
      s<3&&n.push({
        title:`⚡ 효율 ${s+1} (${t.name})`,desc:`채굴 속도 +${30*(s+1)}%`,cost:2*(s+1),apply:()=>{
          e.ench={
            ...o,eff:s+1
          }
        }
      })
    }if("sword"===t.toolType||"axe"===t.toolType||"bow"===t.toolType){
      const s=o.sharp||0;
      s<3&&n.push({
        title:`⚔️ 날카로움 ${s+1} (${t.name})`,desc:"공격력 +"+2*(s+1),cost:2*(s+1),apply:()=>{
          e.ench={
            ...o,sharp:s+1
          }
        }
      })
    }if(t.maxDur){
      const s=o.unb||0;
      s<2&&n.push({
        title:`💎 내구성 ${s+1} (${t.name})`,desc:"최대 내구도 +40% 및 수리",cost:0===s?2:5,apply:()=>{
          e.ench={
            ...o,unb:s+1
          };const n=Math.round(1.4*(e.maxDur||t.maxDur));e.maxDur=n,e.dur=n
        }
      })
    }
  }if(_hasAnyArmor()){
    const e=en.armorEnch||0;
    e<3&&n.push({
      title:`🛡️ 보호 ${e+1} (장착 방어구 전체)`,desc:"피해 감소 +6% 추가",cost:2*(e+1),apply:()=>{
        en.armorEnch=e+1
      }
    })
  }if(0!==n.length)for(const e of n){
    const t=vt||en.level>=e.cost,n=document.createElement("div");
    n.className="craft-row"+(t?" craftable":""),n.innerHTML=`\n      <div class="craft-info">\n        <strong>${e.title}</strong>\n        <div class="cost-row">\n          <span class="cost-chip ${t?"ok":"lack"}">필요 Lv.${e.cost}</span>\n          <small style="color:#94a3b8">${e.desc}</small>\n        </div>\n      </div>\n      <button class="${t?"primary":""}" ${t?"":"disabled"}>강화</button>\n    `,n.querySelector("button").addEventListener("click",(()=>{
      !vt&&en.level<e.cost||(vt||(en.level=Math.max(0,en.level-e.cost)),e.apply(),w("levelup"),_unlockAdv("enchant"),no(),so(),Ea(),ma(`🔮 ${e.title} 부여 완료!`))
    })),fa.appendChild(n)
  }else fa.innerHTML='<div class="inv-detail">강화할 도구나 무기를 핫바에 들고 열거나, 갑옷을 장착해 주세요!</div>'
}function xa(){
  pa&&(pa.classList.add("hidden"),!_||Z||en.dead||de())
}function Ma(){
  va&&(ba=null,va.classList.add("hidden"),!_||Z||en.dead||de())
}document.getElementById("btn-enchant-close")?.addEventListener("click",xa),document.getElementById("btn-sign-close")?.addEventListener("click",Ma),document.getElementById("btn-sign-save")?.addEventListener("click",(()=>{
  if(ba&&ga){
    const e=ga.value.trim();e?et.set(ba,e):et.delete(ba),Ia.sendSignSync(ba,e),w("place","wood"),ma("🪧 표지판 문구를 저장했습니다!")
  }Ma(),_||Z||en.dead||de()
}));
const wa=()=>!Js.classList.contains("hidden")||!ho.classList.contains("hidden")||!No.classList.contains("hidden")||!qo.classList.contains("hidden")||ds&&!ds.classList.contains("hidden")||pa&&!pa.classList.contains("hidden")||va&&!va.classList.contains("hidden")||Boolean(document.getElementById("brew-modal")&&!document.getElementById("brew-modal").classList.contains("hidden"))||Boolean(document.getElementById("auth-modal")&&!document.getElementById("auth-modal").classList.contains("hidden"))||Boolean(document.getElementById("admin-modal")&&!document.getElementById("admin-modal").classList.contains("hidden"));
function _renderChatQuickCmds(){
  const box=document.getElementById("chat-quick-cmds");
  if(!box)return;
  const isAdm=!Ia.isServer||Ia.isAdmin;
  const cmds=[
    {label:"/help",cmd:"/help",run:!0},
    {label:"/players",cmd:"/players",run:!0},
    {label:"/spawn",cmd:"/spawn",run:!0},
    {label:"/wp",cmd:"/wp ",run:!1}
  ];
  if(isAdm)cmds.push(
    {label:"☀️ 낮",cmd:"/time day",run:!0,adm:!0},
    {label:"🌙 밤",cmd:"/time night",run:!0,adm:!0},
    {label:"✨ 크리",cmd:"/gm c",run:!0,adm:!0},
    {label:"⚔️ 서바",cmd:"/gm s",run:!0,adm:!0},
    {label:"❤️ 회복",cmd:"/heal",run:!0,adm:!0},
    {label:"/give",cmd:"/give ",run:!1,adm:!0},
    {label:"/tp",cmd:"/tp ",run:!1,adm:!0},
    {label:"⚔️ PvP",cmd:"/pvp",run:!0,adm:!0},
    {label:"💾 저장",cmd:"/save",run:!0,adm:!0}
  );
  box.innerHTML="";
  for(const item of cmds){
    const b=document.createElement("button");
    b.type="button",b.className="chat-cmd-chip"+(item.adm?" admin":""),b.textContent=item.label;
    b.addEventListener("click",(ev=>{
      ev.preventDefault(),ev.stopPropagation();
      da.value=item.cmd;
      if(item.run)ra.requestSubmit?ra.requestSubmit():ra.dispatchEvent(new Event("submit",{cancelable:!0,bubbles:!0}));
      else da.focus(),da.setSelectionRange?.(da.value.length,da.value.length);
    }));
    box.appendChild(b);
  }
}
function ka(prefill=""){
  la=!0,ce(),Vs.classList.add("hidden"),Dn?.classList.add("chat-open"),ra.classList.remove("hidden"),_renderChatQuickCmds();
  if(prefill)da.value=prefill;
  da.focus(),prefill&&da.setSelectionRange?.(da.value.length,da.value.length)
}function La(){
  la=!1,Dn?.classList.remove("chat-open"),ra.classList.add("hidden"),da.value="",da.blur()
}
document.getElementById("btn-chat-close")?.addEventListener("click",(e=>{
  e.preventDefault(),La(),de()
}));
document.getElementById("btn-chat")?.addEventListener("click",(e=>{
  e.preventDefault(),Z||en.dead||(la?(La(),de()):ka())
}));function Ta(){
  const e=document.getElementById("btn-touch-fly");
  e&&(e.classList.toggle("hidden",!vt),e.classList.toggle("active-toggle",Boolean(vt&&gt)))
}function Ba(e,t=!1){
  vt=Boolean(e),vt||(gt=!1);
  const n=document.getElementById("pause-creative");
  n&&(n.checked=vt);
  const o=document.getElementById("creative-badge");
  o&&o.classList.toggle("hidden",!vt);
  const s=document.getElementById("status-bars"),a=document.getElementById("extra-bars"),i=document.getElementById("xp-bar-wrap");
  s&&s.classList.toggle("hidden",vt),a&&a.classList.toggle("hidden",vt),i&&i.classList.toggle("hidden",vt),wo&&wo.classList.toggle("hidden",!vt),vt||"creative"!==Ho||Co("inv"),Ta(),t||ma(vt?"✨ 크리에이티브 모드 활성화 (E 도감 · 스페이스 2연타 비행 · 무한 블록)":"⚔️ 서바이벌 모드로 전환되었습니다.")
}ra.addEventListener("submit",(e=>{
  e.preventDefault();const t=da.value.trim();t&&(t.startsWith("/")?function(e){
    const t=e.trim().slice(1).split(/\s+/),n=(t[0]||"").toLowerCase();
    const _needAdm=()=>{
      if(Ia.isServer&&!Ia.isAdmin)return ha({system:!0,text:"⛔ 관리자 권한이 필요합니다."}),!1;
      return!0
    };
    if("admin"===n){
      if(!Ia.isServer)return void ha({system:!0,text:"24시간 전용 서버 접속 중에 사용할 수 있습니다."});
      if(!t[1])return void ha({system:!0,text:"사용법: /admin <인증키>"});
      return void Ia.sendAdminCmd("claim_admin",{secret:t[1]})
    }
    if("players"===n){
      if(Ia.isServer)return void Ia.sendAdminCmd("players");
      const names=[Ia.nickname,...Array.from(Ia.remotePlayers.values()).map((p=>p.name))];
      return void ha({system:!0,text:`접속자 (${names.length}명): ${names.join(", ")}`})
    }
    if(["kick","ban","unban","op","deop"].includes(n)){
      if(!_needAdm())return;
      if(!Ia.isServer)return void ha({system:!0,text:`/${n} 명령어는 24시간 전용 서버에서 사용할 수 있습니다.`});
      const target=t[1];
      if(!target)return void ha({system:!0,text:`사용법: /${n} <아이디>${"kick"===n||"ban"===n?" [사유]":""}`});
      return void Ia.sendAdminCmd(n,{target,reason:t.slice(2).join(" ")})
    }
    if("announce"===n){
      if(!_needAdm())return;
      const msg=t.slice(1).join(" ").trim();
      if(!msg)return void ha({system:!0,text:"사용법: /announce <공지 내용>"});
      return void(Ia.isServer?Ia.sendAdminCmd("announce",{text:msg}):_showAnnouncement(msg,Ia.nickname))
    }
    if("save"===n){
      if(Ia.isServer){
        if(!_needAdm())return;
        return void Ia.sendAdminCmd("save")
      }
      return void Sa(!1)
    }
    if("spawn"===n){
      if("overworld"!==_dimension)_switchDimension("overworld");
      const sy=Math.max(a+1,Ut(rt,dt))+.2;
      en.pos.set(rt,sy,dt),en.vel.set(0,0,0),en.fallStartY=sy;
      return void ha({system:!0,text:`🧭 스폰 지점 (${Math.round(rt)}, ${Math.round(sy)}, ${Math.round(dt)})으로 이동했습니다.`})
    }
    if("heal"===n){
      if(!_needAdm())return;
      en.hp=en.maxHp||20,en.hunger=en.maxHunger||20,en.oxygen=en.maxOxygen||10,no();
      return void ha({system:!0,text:"❤️ 체력과 허기를 모두 회복했습니다!"})
    }
    if("help"!==n)if("time"!==n){
      if("gamemode"===n||"gm"===n){
        if(!_needAdm())return;
        const e=(t[1]||"").toLowerCase();return Ba("c"===e||"creative"===e||"1"===e||"s"!==e&&"survival"!==e&&"0"!==e&&!vt),void ha({
          system:!0,text:"모드 변경: "+(vt?"크리에이티브":"서바이벌")
        })
      }if("tp"!==n)if("give"!==n)if("waypoint"!==n&&"wp"!==n){
        if("fill"===n){
          if(!_needAdm())return;
          const e=(e,t)=>e?e.startsWith("~")?Math.round(t+(e.length>1?Number(e.slice(1)):0)):Math.round(Number(e)):NaN,n=e(t[1],en.pos.x),o=e(t[2],en.pos.y),a=e(t[3],en.pos.z),r=e(t[4],en.pos.x),d=e(t[5],en.pos.y),c=e(t[6],en.pos.z),l=t[7];if(![n,o,a,r,d,c].every(Number.isFinite)||!l||"air"!==l&&!i[l])return void ha({
            system:!0,text:"사용법: /fill x1 y1 z1 x2 y2 z2 블록명(또는 air) — 예: /fill ~-3 ~ ~-3 ~3 ~ ~3 stone"
          });const u=Math.min(n,r),m=Math.max(n,r),h=Math.max(1,Math.min(o,d)),p=Math.min(s-1,Math.max(o,d)),f=Math.min(a,c),y=Math.max(a,c),v=(m-u+1)*(p-h+1)*(y-f+1);if(v>4096)return void ha({
            system:!0,text:`한 번에 최대 4096블록까지만 채울 수 있습니다. (요청: ${v})`
          });for(let e=u;e<=m;e++)for(let t=h;t<=p;t++)for(let n=f;n<=y;n++)"air"===l?Vt(e,t,n,{
            withSound:!1,broadcast:!0
          }):Ot(e,t,n,l,{
            checkGravity:!1,withSound:!1,broadcast:!0,allowReplace:!0
          });return w("place","stone"),void ha({
            system:!0,text:`🧱 ${v}개 블록을 ${l}(으)로 채웠습니다.`
          })
        }if("pvp"===n){
          if(!_needAdm())return;
          const on="on"===t[1]||"1"===t[1]||"true"===t[1]||"off"!==t[1]&&"0"!==t[1]&&!Ia.pvpEnabled;
          if(Ia.isServer)return void Ia.sendAdminCmd("pvp",{enabled:on});
          Ia.setPvpEnabled(on,!0);
          const chk=document.getElementById("pause-pvp");chk&&(chk.checked=on);
          return void ha({system:!0,text:on?"⚔️ PvP 전투가 켜졌습니다!":"🕊️ PvP 전투가 꺼졌습니다."})
        }if("summon"===n){
          if(!_needAdm())return;
          const kind=(t[1]||"wither").toLowerCase();
          if("wither"===kind)return _spawnWither(Math.round(en.pos.x),Math.round(en.pos.y+5),Math.round(en.pos.z-6)),void ha({system:!0,text:"💀 위더 보스를 소환했습니다!"});
          if(["wolf","blaze","ghast","zombie","skeleton","creeper","spider","villager"].includes(kind))return ps(kind),void ha({system:!0,text:`✨ ${kind} 소환 완료`});
          return void ha({system:!0,text:"사용법: /summon wither|wolf|blaze|ghast|villager"})
        }if("dim"===n||"nether"===n){
          if(!_needAdm())return;
          const target="nether"===n?"nether":"nether"===t[1]?"nether":"overworld";
          return _switchDimension(target),void ha({system:!0,text:`🌀 차원 이동: ${target}`})
        }ha({
          system:!0,text:`알 수 없는 명령어: /${n} (/help 로 목록 확인)`
        })
      }else if("clear"===t[1])kt=[],ha({
        system:!0,text:"📍 모든 웨이포인트를 삭제했습니다."
      });else{
        const e=t.slice(1).join(" ")||`지점 ${kt.length+1}`;kt.push({
          name:e,x:Math.round(en.pos.x),y:Math.round(en.pos.y),z:Math.round(en.pos.z)
        }),kt.length>8&&kt.shift(),ha({
          system:!0,text:`📍 웨이포인트 저장: ${e} (${Math.round(en.pos.x)}, ${Math.round(en.pos.z)})`
        })
      }else{
        if(!_needAdm())return;
        const e=t[1],n=Math.max(1,Math.min(64,parseInt(t[2]||"1",10)||1));e&&m[e]?(cn(e,n),so(),ha({
          system:!0,text:`🎁 ${m[e].name} ×${n} 지급 완료`
        })):ha({
          system:!0,text:`알 수 없는 아이템: ${e||"(없음)"} (예: diamond_sword, shield, boat, obsidian, wool, emerald)`
        })
      }else{
        if(!_needAdm())return;
        const e=Number(t[1]),n=Number(t[2]),o=Number(t[3]);Number.isFinite(e)&&Number.isFinite(n)&&Number.isFinite(o)?(en.pos.set(e,Math.max(2,Math.min(s-2,n)),o),en.vel.set(0,0,0),en.fallStartY=en.pos.y,ha({
          system:!0,text:`🧭 (${Math.round(e)}, ${Math.round(n)}, ${Math.round(o)}) 좌표로 이동했습니다.`
        })):ha({
          system:!0,text:"사용법: /tp x y z"
        })
      }
    }else{
      if(!_needAdm())return;
      const e=(t[1]||"").toLowerCase();
      if(Ia.isServer&&("day"===e||"night"===e))return void Ia.sendAdminCmd("time",{mode:e});
      "day"===e?(Is=.15,Ia.sendTimeSync(Is,zs,performance.now(),!0),ha({
        system:!0,text:"☀️ 시간을 낮으로 변경했습니다."
      })):"night"===e?(Is=.70,Ia.sendTimeSync(Is,zs,performance.now(),!0),ha({
        system:!0,text:"🌙 시간을 밤으로 변경했습니다."
      })):ha({
        system:!0,text:"사용법: /time day 또는 /time night"
      })
    }else ha({
      system:!0,text:(!Ia.isServer||Ia.isAdmin)
        ?"명령어: /players · /spawn · /wp [이름] | 관리자: /time day|night · /gm c|s · /heal · /tp x y z · /give 아이템 [수량] · /fill · /summon · /dim · /pvp · /announce · /kick · /ban · /op · /save"
        :"명령어: /help · /players · /spawn · /waypoint [이름] · /waypoint clear"
    })
  }(t):Ia.sendChat(t)),La(),de()
}));
const Ia=new e({
  scene:K,getWorldSyncData:Qt,applyWorldSyncData:function(e){
    ae=null,Et=!1,ft.visible=!1,"number"==typeof e.worldTime&&(Is=e.worldTime),"number"==typeof e.dayCount&&(zs=e.dayCount),Jt(e.seed||1337,e.edits||[],null,e.chests||null,null,null,null,null,e.signs||null,0,e.netherEdits||null);let t=!1;
    if(_pendingServerPlayerData){
      _applyServerPlayerData(_pendingServerPlayerData),_pendingServerPlayerData=null,t=on.some(Boolean)
    }else if(Ia.roomCode)try{
      const e=localStorage.getItem(`voxel-guest-inv-${Ia.roomCode}`);if(e){
        const n=JSON.parse(e);if(Array.isArray(n.inventory)){
          on.fill(null);for(let e=0;e<Math.min(tn,n.inventory.length);e++){
            const t=n.inventory[e];t&&m[t.id]&&t.count>0&&(on[e]={
              ...t
            })
          }n.armor&&m[n.armor]&&(en.armor=n.armor),n.armorSlots&&(_armorSlots=_normalizeArmor(n.armorSlots),en.armor=_armorSlots.chest),n.offhand&&m[n.offhand.id]&&(_offhand={...n.offhand}),"number"==typeof n.xp&&(en.xp=n.xp),"number"==typeof n.level&&(en.level=n.level,en.xpNext=20+12*en.level),t=on.some(Boolean)
        }
      }
    }catch{}!t&&on.every((e=>!e))&&rn(),so(),no(),Ha(),Z?lo():de()
  },onRemoteBlockAdd:(e,t,n,o,dim="overworld")=>{
    if(dim===_dimension)Ot(e,t,n,o,{checkGravity:!0,allowReplace:!0});
    else _dimEdits[dim]?.set(Bt(e,t,n),o)
  },onRemoteBlockRemove:(e,t,n,dim="overworld")=>{
    if(dim===_dimension)Vt(e,t,n);
    else _dimEdits[dim]?.set(Bt(e,t,n),null)
  },onTimeSync:(e,t)=>{
    if("number"==typeof e){
      let diff=e-Is;
      diff>.5&&(diff-=1),diff<-.5&&(diff+=1);
      Is=Math.abs(diff)>.04?e:(Is+.25*diff+1)%1
    }
    "number"==typeof t&&(zs=t)
  },onMobsSync:function(e){
    const t=new Set;for(const n of e){
      t.add(n.id);let e=os.find((e=>e.id===n.id));const o=n.maxHp||14;if(e){
        const t=e.hp;e.targetPos.set(n.x,n.y,n.z),e.targetYaw=n.yaw||0,e.hp=n.hp,e.maxHp=o,n.hp<t&&(e.hurtFlash=.18,e.mesh.traverse((e=>{
          e.isMesh&&e.material?.emissive&&e.material.emissive.set("#dc2626")
        })))
      }else{
        const t=H(n.kind||"zombie");n.baby&&t.scale.setScalar(.58),t.position.set(n.x,n.y,n.z),e={
          id:n.id,kind:n.kind||"zombie",mesh:t,pos:new THREE.Vector3(n.x,n.y,n.z),targetPos:new THREE.Vector3(n.x,n.y,n.z),targetYaw:n.yaw||0,hp:n.hp??o,maxHp:o,hurtFlash:0,vy:0,attackCd:0,fuseTimer:0,fuseSoundPlayed:!1,wanderAngle:Math.random()*Math.PI*2,wanderTimer:2+3*Math.random(),fleeTimer:0,loveTimer:0,isBaby:Boolean(n.baby)
        },is=Math.max(is,(n.id||0)+1),t.traverse((t=>{
          t.userData.mob=e
        })),K.add(t),os.push(e)
      }if(e.mesh.userData.hpBar&&e.hp<e.maxHp){
        e.mesh.userData.hpBar.visible=!0;const t=Math.max(.01,e.hp/e.maxHp);e.mesh.userData.hpFill.scale.x=t,e.mesh.userData.hpFillMat.color.set(t>.5?"#22c55e":t>.25?"#facc15":"#ef4444")
      }
    }for(let e=os.length-1;e>=0;e--)t.has(os[e].id)||(_disposeMob(os[e].mesh),os.splice(e,1))
  },onRemoteMobHit:function(e,t){
    const n=os.find((t=>t.id===e));if(n){
      if(n.hp-=t||3,n.vy=4,n.hurtFlash=.18,n.mesh.traverse((e=>{
        e.isMesh&&e.material?.emissive&&e.material.emissive.set("#dc2626")
      })),n.mesh.userData.hpBar){
        n.mesh.userData.hpBar.visible=!0;const e=Math.max(.01,n.hp/(n.maxHp||14));n.mesh.userData.hpFill.scale.x=e,n.mesh.userData.hpFillMat.color.set(e>.5?"#22c55e":e>.25?"#facc15":"#ef4444")
      }Be(n.pos.x,n.pos.y+.9,n.pos.z,"#ef4444",6),hs(n.kind)||(n.fleeTimer=3),n.hp<=0&&ks(n)
    }
  },onRemoteMobBreed:e=>{
    const t=os.find((t=>t.id===e));if(!t||hs(t.kind)||"villager"===t.kind)return;t.loveTimer=25,Be(t.pos.x,t.pos.y+1.1,t.pos.z,"#f43f5e",10);const n=os.find((e=>e!==t&&e.kind===t.kind&&e.loveTimer>0&&e.pos.distanceTo(t.pos)<8));if(n&&os.length<18){
      t.loveTimer=0,n.loveTimer=0;const e=.5*(t.pos.x+n.pos.x),o=.5*(t.pos.z+n.pos.z);fs(t.kind,e,o,!0),Be(e,t.pos.y+1,o,"#fb7185",14)
    }
  },onRemoteChestSync:(e,t)=>{
    Array.isArray(t)&&(Ze.set(e,t.slice(0,18)),Vo!==e||qo.classList.contains("hidden")||ts())
  },onRemoteSignSync:(e,t)=>{
    t?et.set(e,t):et.delete(e)
  },onRemoteTntIgnite:(e,t,n)=>Ks(e,t,n,!1),onRemoteItemDrop:(e,t,n,o,s,a=null,i=null,r=null)=>{
    J.spawn(e,t,n,o,s,fe,m,ge,a,i,{
      dropId:r
    })
  },onRemoteItemPickup:e=>{
    J.removeById(e)
  },onRemotePlayerHit:(dmg,fromName)=>{
    io(dmg,`${fromName} 님과의 PvP 전투에서 쓰러졌습니다.`)
  },onRemoteEditsChunk:(edits,dim)=>{
    if(!Array.isArray(edits))return;
    for(const[k,v]of edits){
      if(dim===_dimension){
        Qe.set(k,v),_isLightBlk(v)&&Ve.add(k);
        const[x,y,z]=k.split(",").map(Number);
        Kt(x,y,z,v)
      }else _dimEdits[dim]?.set(k,v)
    }
  },onAuthResult:res=>{
    if(!res)return;
    if(res.playerData){_pendingServerPlayerData=res.playerData,!Z&&(_applyServerPlayerData(res.playerData),_pendingServerPlayerData=null)}
    if(res.ok&&"admin"===res.role){
      if(_auth&&"server"===_auth.mode){_auth.role="admin",_saveAuth(_auth)}
      ma("👑 관리자 권한으로 24시간 서버에 접속했습니다!"),ha({system:!0,text:`👑 [${res.username}] 서버 관리자 권한이 자동 부여되었습니다! 상단 '👑 관리자' 버튼으로 서버를 제어할 수 있습니다.`})
    }else if(Ia.isServer&&!Ia.isAdmin&&vt){
      Ba(!1,!0)
    }
    _refreshAuthUI(),_renderAdminPlayers()
  },onAdminRoster:()=>{
    _renderAdminPlayers()
  },onAnnouncement:(text,from)=>{
    _showAnnouncement(text,from)
  },onKicked:reason=>{
    ma(`⛔ ${reason}`),ha({system:!0,text:`⛔ ${reason}`}),_refreshAuthUI()
  },onChat:ha,onStatusChange:({
    connected:e,connecting:t,role:n,roomCode:o,count:s
  })=>{
    const a=document.getElementById("btn-host"),i=document.getElementById("btn-join"),wsb=document.getElementById("btn-connect-ws");a&&(a.disabled=Boolean(t),a.textContent=t&&"host"===n?"방 생성 중...":"방 만들기"),i&&(i.disabled=Boolean(t),i.textContent=t&&"guest"===n?"연결 중...":"참가"),wsb&&(wsb.disabled=Boolean(t),wsb.textContent=t&&"server"===n?"접속 중...":"서버 접속"),e?(ea.classList.add("hidden"),ta.classList.remove("hidden"),na.textContent="host"===n?"호스트 (방장)":"server"===n?"🌐 24시간 전용 서버":"게스트 (참가 중)",oa.textContent=o,sa.textContent=`${s}명`,Xs.textContent="server"===n?`🌐 서버 (${s}명)`:`멀티 #${o} (${s}명)`,Xs.classList.remove("hidden")):(ea.classList.remove("hidden"),ta.classList.add("hidden"),Xs.classList.add("hidden")),_refreshAuthUI()
  }
});
function za(){
  ce(),_hideModals(),Vs.classList.add("hidden"),aa.classList.add("hidden"),Js.classList.remove("hidden")
}function Ha(){
  const e=!Js.classList.contains("hidden");
  Js.classList.add("hidden"),e&&!Z&&!en.dead&&de()
}function $a(e){
  aa.textContent=e,aa.classList.remove("hidden")
}Qs.value=Ia.nickname,document.getElementById("btn-mp").addEventListener("click",za),document.getElementById("btn-open-mp-from-pause").addEventListener("click",za),document.getElementById("btn-mp-close").addEventListener("click",Ha),document.getElementById("btn-host").addEventListener("click",(()=>{
  if(aa.classList.add("hidden"),Ia.setNickname(Qs.value),Z){
    const e=y(vn.value),t="creative"===uo;ae=`w-${Date.now()}`,ie=(yn?.value||"").trim()||`멀티 월드 (${e})`,Is=.15,zs=1,en.xp=0,en.level=0,en.xpNext=20,kt=[],Lt=null,Et=!1,ft.visible=!1,xt=!1,yt.visible=!1,gt=!1,Ba(t,!0),Jt(e,[]),t?_creativeStarter():rn(),lo(!0)
  }Ia.hostRoom($a)
})),Zs&&Zs.addEventListener("keydown",(e=>{
  "Enter"===e.key&&(e.preventDefault(),document.getElementById("btn-join")?.click())
})),document.getElementById("btn-join").addEventListener("click",(()=>{
  aa.classList.add("hidden"),Ia.setNickname(Qs.value),Ia.joinRoom(Zs.value,$a)
})),document.getElementById("btn-connect-ws")?.addEventListener("click",(()=>{
  const inp=document.getElementById("mp-ws-url"),url=(inp?.value||"").trim();
  if(url)try{localStorage.setItem(_WS_URL_KEY,url)}catch{}
  const au=document.getElementById("auth-server-url");au&&url&&(au.value=url);
  aa.classList.add("hidden"),Ia.setNickname(_auth?.username||Qs.value),Ia.connectServer(url,$a,_auth?.mode==="server"?_auth.token:null)
})),document.getElementById("btn-copy-link").addEventListener("click",(async()=>{
  if(!Ia.roomCode)return;const e=`${window.location.origin}${window.location.pathname}?room=${Ia.roomCode}`;try{
    await navigator.clipboard.writeText(e),ma("초대 링크를 복사했습니다!")
  }catch{
    ma(`방 코드: ${Ia.roomCode}`)
  }
})),document.getElementById("btn-copy-code").addEventListener("click",(async()=>{
  if(Ia.roomCode)try{
    await navigator.clipboard.writeText(Ia.roomCode),ma(`방 코드(${Ia.roomCode}) 복사 완료!`)
  }catch{
    ma(`방 코드: ${Ia.roomCode}`)
  }
})),document.getElementById("btn-disconnect").addEventListener("click",(()=>{
  Ia.isServer&&_auth?.mode==="server"&&_auth.token&&Ia.sendPlayerSave(_getMyPlayerSaveData()),Ia.disconnect(),_refreshAuthUI(),ma("멀티플레이 연결 종료")
})),document.getElementById("btn-play").addEventListener("click",(()=>{
  M(),Ha(),Go(),Qo(),ns(),ms(),xa(),Ma(),La(),_closeAuthModal(),_closeAdminModal(),de()
}));
function _normWsUrl(u){
  let s=(u||"").trim().replace(/\/+$/,"");
  if(/^https:\/\//i.test(s))s="wss://"+s.slice(8);
  else if(/^http:\/\//i.test(s))s="ws://"+s.slice(7);
  return s.toLowerCase()
}
function _wsToHttp(u){
  const s=(u||"").trim().replace(/\/+$/,"");
  if(/^wss:\/\//i.test(s))return"https://"+s.slice(6);
  if(/^ws:\/\//i.test(s))return"http://"+s.slice(5);
  return/^https?:\/\//i.test(s)?s:""
}
async function _hashLocalPw(pw,salt){
  const raw=`${salt}:${pw}`;
  if(window.crypto?.subtle){
    const buf=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(raw));
    return Array.from(new Uint8Array(buf)).map((b=>b.toString(16).padStart(2,"0"))).join("")
  }
  let h=2166136261;
  for(let i=0;i<raw.length;i++)h=Math.imul(h^raw.charCodeAt(i),16777619);
  return(h>>>0).toString(16)
}
function _saveAuth(a){
  _auth=a;
  try{a?localStorage.setItem(_AUTH_KEY,JSON.stringify(a)):localStorage.removeItem(_AUTH_KEY)}catch{}
}
function _getMyPlayerSaveData(){
  return{
    inventory:on,offhand:_offhand,armorSlots:_armorSlots,armorEnch:en.armorEnch||0,pos:[Number(en.pos.x.toFixed(2)),Number(en.pos.y.toFixed(2)),Number(en.pos.z.toFixed(2))],bedSpawn:ut,hp:en.hp,hunger:en.hunger,xp:en.xp,level:en.level,xpNext:en.xpNext,waypoints:kt,advancements:Array.from(_advUnlocked),dimension:_dimension
  }
}
function _applyServerPlayerData(d){
  if(!d||"object"!=typeof d)return;
  if(Array.isArray(d.inventory)){
    on.fill(null);
    for(let i=0;i<Math.min(tn,d.inventory.length);i++){
      const itm=d.inventory[i];
      itm&&m[itm.id]&&itm.count>0&&(on[i]={...itm})
    }
  }
  _offhand=d.offhand&&m[d.offhand.id]?{...d.offhand}:null;
  if(d.armorSlots)_armorSlots=_normalizeArmor(d.armorSlots),en.armor=_armorSlots.chest;
  "number"==typeof d.armorEnch&&(en.armorEnch=d.armorEnch);
  "number"==typeof d.hp&&(en.hp=Math.max(1,Math.min(en.maxHp,d.hp)));
  "number"==typeof d.hunger&&(en.hunger=Math.max(0,Math.min(en.maxHunger,d.hunger)));
  "number"==typeof d.xp&&(en.xp=d.xp);
  "number"==typeof d.level&&(en.level=d.level,en.xpNext=20+12*en.level);
  Array.isArray(d.bedSpawn)&&(ut=d.bedSpawn);
  Array.isArray(d.waypoints)&&(kt=d.waypoints.slice(0,8));
  Array.isArray(d.advancements)&&(_advUnlocked=new Set(d.advancements),_renderAdvPanel());
  "nether"===d.dimension&&"nether"!==_dimension&&_switchDimension("nether");
  if(Array.isArray(d.pos)&&d.pos.length>=3){
    en.pos.set(d.pos[0],Math.max(2,Math.min(_MAX_Y-2,d.pos[1])),d.pos[2]),en.vel.set(0,0,0),en.fallStartY=en.pos.y
  }
  so(),no()
}
function _showAnnouncement(text,from="관리자"){
  const box=document.getElementById("server-announce"),fr=document.getElementById("announce-from"),tx=document.getElementById("announce-text");
  if(!box||!text)return;
  fr&&(fr.textContent=`👑 서버 공지 (${from})`),tx&&(tx.textContent=text),box.classList.remove("hidden"),w("advancement"),ha({system:!0,text:`📢 [공지 - ${from}] ${text}`}),clearTimeout(_announceTimer),_announceTimer=setTimeout((()=>box.classList.add("hidden")),5500)
}
function _refreshAuthUI(){
  const nm=document.getElementById("menu-account-name"),rl=document.getElementById("menu-account-role"),bo=document.getElementById("btn-open-auth"),bl=document.getElementById("btn-logout"),mps=document.getElementById("mp-auth-status");
  if(_auth?.username){
    const tag="local"===_auth.mode?" (오프라인)":"";
    nm&&(nm.textContent=`👤 ${_auth.username}${tag}`),rl&&rl.classList.toggle("hidden","admin"!==_auth.role),bo&&(bo.textContent="계정 변경"),bl&&bl.classList.remove("hidden"),Ia.setNickname(_auth.username),Qs&&(Qs.value=_auth.username);
    mps&&(mps.textContent=`통합 계정: ${_auth.username}${"admin"===_auth.role?" 👑":""}${"local"===_auth.mode?" (오프라인)":""}`)
  }else{
    nm&&(nm.textContent="👤 게스트 (로그인 안 함)"),rl&&rl.classList.add("hidden"),bo&&(bo.textContent="🔑 로그인 / 회원가입"),bl&&bl.classList.add("hidden"),mps&&(mps.textContent="계정: 게스트")
  }
  const isAdm=Ia.isServer?"admin"===Ia.serverRole:Boolean("admin"===_auth?.role||Ia.isHost);
  document.getElementById("admin-badge")?.classList.toggle("hidden",!(Ia.isServer?"admin"===Ia.serverRole:"admin"===_auth?.role));
  document.getElementById("btn-admin-panel")?.classList.toggle("hidden",!isAdm);
  document.getElementById("btn-pause-admin")?.classList.toggle("hidden",!isAdm);
  const lockedByServer=Ia.isServer&&!Ia.isAdmin;
  const pc=document.getElementById("pause-creative"),pp=document.getElementById("pause-pvp");
  pc&&(pc.disabled=lockedByServer),pp&&(pp.disabled=lockedByServer);
  const asi=document.getElementById("admin-status-info");
  asi&&(asi.textContent=Ia.isServer?"🌐 24시간 서버 실시간 관리자 모드 — 시간·PvP·공지·접속자 추방/차단이 서버 전체에 적용됩니다.":"🏠 로컬 / 호스트 관리자 모드 — 현재 월드의 시간·PvP·크리에이티브·공지를 즉시 제어할 수 있습니다.")
}
function _setAuthMode(){
  _authMode="server";
  document.getElementById("google-auth-wrap")?.classList.toggle("hidden",!(_fbConfig||_googleClientId));
  document.getElementById("auth-error")?.classList.add("hidden")
}
async function _doGoogleSignIn(){
  const errEl=document.getElementById("auth-error"),showErr=msg=>{errEl&&(errEl.textContent=msg,errEl.classList.remove("hidden"))};
  errEl?.classList.add("hidden");
  if(!_fbConfig)return showErr("서버에 Google 로그인이 설정되지 않았습니다.");
  const btn=document.getElementById("btn-google-signin");
  btn&&(btn.disabled=!0);
  try{
    if(!_fbAuthMod){
      const [appMod,authMod]=await Promise.all([
        import("https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js"),
        import("https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js")
      ]);
      const fbApp=appMod.getApps().length?appMod.getApp():appMod.initializeApp(_fbConfig);
      _fbAuthMod={auth:authMod.getAuth(fbApp),authMod}
    }
    const provider=new _fbAuthMod.authMod.GoogleAuthProvider;
    provider.setCustomParameters({prompt:"select_account"});
    const result=await _fbAuthMod.authMod.signInWithPopup(_fbAuthMod.auth,provider);
    const firebaseIdToken=await result.user.getIdToken();
    const wsUrl=_normWsUrl(document.getElementById("auth-server-url")?.value||_googleServerUrl||_OFFICIAL_WS_URL),httpBase=_wsToHttp(wsUrl);
    const res=await fetch(`${httpBase}/api/google-login`,{
      method:"POST",credentials:"include",headers:{"Content-Type":"application/json"},body:JSON.stringify({firebaseIdToken})
    });
    const data=await res.json().catch((()=>({ok:!1,error:"서버 응답을 해석할 수 없습니다."})));
    if(!res.ok||!data.ok)return showErr(data.error||`Google 로그인 실패 (HTTP ${res.status})`);
    try{localStorage.setItem(_WS_URL_KEY,wsUrl)}catch{}
    const mpWs=document.getElementById("mp-ws-url");mpWs&&(mpWs.value=wsUrl);
    _saveAuth({mode:"server",username:data.user.username,role:data.user.role||"player",token:data.token,serverUrl:wsUrl,provider:"google"}),_refreshAuthUI(),_closeAuthModal(),ma(`${"admin"===data.user.role?"👑 관리자 Google 계정":"🌐 Google 계정"}(${data.user.username}) 로그인 완료!`),Ia.isServer&&Ia.connectServer(wsUrl,$a,data.token)
  }catch(err){
    if("auth/popup-closed-by-user"!==err?.code&&"auth/cancelled-popup-request"!==err?.code){
      showErr(`Google 로그인 오류: ${err?.message||err?.code||"네트워크 오류"}`)
    }
  }finally{
    btn&&(btn.disabled=!1)
  }
}
async function _initGoogleAuth(wsUrl){
  const norm=_normWsUrl(wsUrl||_OFFICIAL_WS_URL),httpBase=_wsToHttp(norm);
  if(!httpBase)return;
  try{
    const res=await fetch(`${httpBase}/api/auth-config`,{cache:"no-store"});
    const d=await res.json().catch((()=>null));
    _googleClientId=d?.ok&&d.googleClientId?String(d.googleClientId).trim():"";
    _fbConfig=d?.ok&&d.firebaseConfig&&d.firebaseConfig.apiKey?d.firebaseConfig:null;
    _googleServerUrl=norm;
    document.getElementById("google-auth-wrap")?.classList.toggle("hidden",!(_fbConfig||_googleClientId))
  }catch{
    _googleClientId="",_fbConfig=null,document.getElementById("google-auth-wrap")?.classList.add("hidden")
  }
}
function _openAuthModal(preferMode=null){
  ce(),_hideModals(),Vs.classList.add("hidden"),preferMode&&_setAuthMode(preferMode);
  const wsInp=document.getElementById("auth-server-url"),mpWs=document.getElementById("mp-ws-url");
  if(wsInp&&!wsInp.value){
    let saved="";try{saved=localStorage.getItem(_WS_URL_KEY)||""}catch{}
    wsInp.value=(mpWs?.value||_auth?.serverUrl||saved||_OFFICIAL_WS_URL).trim()
  }
  const uInp=document.getElementById("auth-username"),pInp=document.getElementById("auth-password");
  uInp&&!uInp.value&&_auth?.username&&(uInp.value=_auth.username),pInp&&(pInp.value=""),document.getElementById("auth-error")?.classList.add("hidden"),document.getElementById("auth-modal")?.classList.remove("hidden"),_initGoogleAuth(wsInp?.value||_OFFICIAL_WS_URL),uInp?.focus()
}
function _closeAuthModal(){
  const mEl=document.getElementById("auth-modal"),was=mEl&&!mEl.classList.contains("hidden");
  mEl?.classList.add("hidden"),was&&!Z&&!en.dead&&de()
}
async function _cacheLocalAccount(username,password,role="player"){
  try{
    let users={};try{users=JSON.parse(localStorage.getItem(_LOCAL_USERS_KEY)||"{}")}catch{}
    const key=username.toLowerCase(),salt=Math.random().toString(36).slice(2)+Date.now().toString(36),hash=await _hashLocalPw(password,salt);
    users[key]={username,salt,hash,role,updatedAt:Date.now()};
    localStorage.setItem(_LOCAL_USERS_KEY,JSON.stringify(users))
  }catch{}
}
async function _doAuth(isRegister){
  const errEl=document.getElementById("auth-error"),showErr=msg=>{errEl&&(errEl.textContent=msg,errEl.classList.remove("hidden"))};
  errEl?.classList.add("hidden");
  const username=(document.getElementById("auth-username")?.value||"").trim(),password=document.getElementById("auth-password")?.value||"",adminSecret=(document.getElementById("auth-admin-secret")?.value||"").trim();
  if(!/^[a-zA-Z0-9가-힣_-]{2,16}$/.test(username))return showErr("아이디는 2~16자의 영문, 숫자, 한글, _, - 만 사용할 수 있습니다.");
  if(password.length<4)return showErr("비밀번호는 4자 이상 입력해 주세요.");
  const rawWs=(document.getElementById("auth-server-url")?.value||_OFFICIAL_WS_URL).trim(),wsUrl=_normWsUrl(rawWs)||_OFFICIAL_WS_URL,httpBase=_wsToHttp(wsUrl);
  try{localStorage.setItem(_WS_URL_KEY,wsUrl)}catch{}
  const mpWs=document.getElementById("mp-ws-url");mpWs&&(mpWs.value=wsUrl);
  const bLogin=document.getElementById("btn-auth-login"),bReg=document.getElementById("btn-auth-register");
  bLogin&&(bLogin.disabled=!0),bReg&&(bReg.disabled=!0);
  try{
    const res=await fetch(`${httpBase}${isRegister?"/api/register":"/api/login"}`,{
      method:"POST",credentials:"include",headers:{"Content-Type":"application/json"},body:JSON.stringify({username,password,adminSecret:adminSecret||void 0})
    });
    const data=await res.json().catch((()=>({ok:!1,error:"서버 응답을 해석할 수 없습니다."})));
    if(!res.ok||!data.ok)return showErr(data.error||`인증 실패 (HTTP ${res.status})`);
    await _cacheLocalAccount(data.user.username,password,data.user.role||"player");
    _saveAuth({mode:"server",username:data.user.username,role:data.user.role||"player",token:data.token,serverUrl:wsUrl}),_refreshAuthUI(),_closeAuthModal(),ma(`${"admin"===data.user.role?"👑 관리자 통합 계정":"🔑 통합 계정"}(${data.user.username}) 로그인 완료!`),Ia.isServer&&Ia.connectServer(wsUrl,$a,data.token)
  }catch(err){
    // Seamless offline fallback to local SHA-256 profile when server is unreachable
    let users={};try{users=JSON.parse(localStorage.getItem(_LOCAL_USERS_KEY)||"{}")}catch{}
    const key=username.toLowerCase();
    if(isRegister){
      if(users[key])return showErr("오프라인 상태이며 이미 등록된 로컬 아이디입니다. 로그인을 눌러주세요.");
      await _cacheLocalAccount(username,password,"player");
      _saveAuth({mode:"local",username,role:"player",token:null,serverUrl:wsUrl}),_refreshAuthUI(),_closeAuthModal(),ma(`👤 오프라인 통합 프로필(${username})로 가입·로그인했습니다!`)
    }else{
      const u=users[key];
      if(!u)return showErr(`서버에 연결할 수 없으며 오프라인 캐시도 없습니다. 네트워크를 확인해 주세요. (${err?.message||"오프라인"})`);
      const hash=await _hashLocalPw(password,u.salt);
      if(hash!==u.hash)return showErr("비밀번호가 올바르지 않습니다.");
      _saveAuth({mode:"local",username:u.username,role:u.role||"player",token:null,serverUrl:wsUrl}),_refreshAuthUI(),_closeAuthModal(),ma(`👤 오프라인 모드(${u.username})로 로그인했습니다!`)
    }
  }finally{
    bLogin&&(bLogin.disabled=!1),bReg&&(bReg.disabled=!1)
  }
}
async function _doLogout(){
  const srvUrl=_auth?.serverUrl||_OFFICIAL_WS_URL;
  const httpBase=_wsToHttp(srvUrl);
  if(httpBase)try{fetch(`${httpBase}/api/logout`,{method:"POST",credentials:"include",headers:{"Content-Type":"application/json"},body:JSON.stringify({token:_auth?.token||""})})}catch{}
  try{window.google?.accounts?.id?.disableAutoSelect?.()}catch{}
  _saveAuth(null),_refreshAuthUI(),ma("로그아웃되었습니다.")
}
function _renderAdminPlayers(){
  const list=document.getElementById("admin-players-list");
  if(!list)return;
  const roster=Ia.isServer&&Ia.onlineRoster.length?Ia.onlineRoster:[{id:Ia.localId||"local",name:Ia.nickname,role:Ia.isServer?Ia.serverRole:_auth?.role||"admin"},...Array.from(Ia.remotePlayers.values()).map((p=>({id:p.id,name:p.name,role:p.role||"player"})))];
  list.innerHTML="";
  for(const p of roster){
    const isMe=p.id===(Ia.peer?.id||Ia.localId||"local")||p.name.toLowerCase()===Ia.nickname.toLowerCase();
    const row=document.createElement("div");
    row.className="admin-player-row";
    const nm=document.createElement("span");
    nm.className="admin-player-name",nm.textContent=`${"admin"===p.role?"👑":"👤"} ${p.name}${isMe?" (나)":""}`;
    const acts=document.createElement("div");
    acts.className="admin-player-actions";
    if(Ia.isServer&&!isMe){
      const bKick=document.createElement("button");
      bKick.type="button",bKick.textContent="추방",bKick.addEventListener("click",(()=>{Ia.sendAdminCmd("kick",{target:p.name})}));
      const bBan=document.createElement("button");
      bBan.type="button",bBan.className="danger",bBan.textContent="차단",bBan.addEventListener("click",(()=>{Ia.sendAdminCmd("ban",{target:p.name})}));
      const bOp=document.createElement("button");
      bOp.type="button",bOp.textContent="admin"===p.role?"권한해제":"OP부여",bOp.addEventListener("click",(()=>{Ia.sendAdminCmd("admin"===p.role?"deop":"op",{target:p.name})}));
      acts.append(bOp,bKick,bBan)
    }
    row.append(nm,acts),list.appendChild(row)
  }
}
function _openAdminModal(){
  ce(),_hideModals(),Vs.classList.add("hidden"),_refreshAuthUI(),Ia.isServer&&Ia.sendAdminCmd("players"),_renderAdminPlayers(),document.getElementById("admin-modal")?.classList.remove("hidden")
}
function _closeAdminModal(){
  const mEl=document.getElementById("admin-modal"),was=mEl&&!mEl.classList.contains("hidden");
  mEl?.classList.add("hidden"),was&&!Z&&!en.dead&&de()
}
function _joinOfficialServer(){
  M(),aa.classList.add("hidden");
  const mpWs=document.getElementById("mp-ws-url"),auWs=document.getElementById("auth-server-url");
  mpWs&&(mpWs.value=_OFFICIAL_WS_URL),auWs&&(auWs.value=_OFFICIAL_WS_URL);
  const sameSrv=!_auth?.serverUrl||_normWsUrl(_auth.serverUrl)===_normWsUrl(_OFFICIAL_WS_URL);
  const tok=_auth?.mode==="server"&&_auth.token&&sameSrv?_auth.token:null;
  Ia.setNickname(_auth?.username||Qs.value),ma("🌐 공식 24시간 서버에 접속 중...");
  Ia.connectServer(_OFFICIAL_WS_URL,(err=>{ma(`❌ ${err}`),$a(err)}),tok)
}
async function _pollOfficialServer(){
  const pill=document.getElementById("official-status-pill"),mpSt=document.getElementById("mp-official-status");
  const httpBase=_wsToHttp(_OFFICIAL_WS_URL);
  if(!httpBase)return;
  try{
    const res=await fetch(`${httpBase}/health`,{cache:"no-store"});
    const d=await res.json();
    if(d?.ok){
      const n=Number(d.players||0),day=Number(d.dayCount||1);
      pill&&(pill.textContent=`🟢 온라인 · ${n}명`);
      mpSt&&(mpSt.textContent=`🟢 온라인 · ${n}명 접속 중 · ${day}일차`);
      return
    }
  }catch{}
  pill&&(pill.textContent="🟡 연결 대기"),mpSt&&(mpSt.textContent="🟡 서버 응답 대기 중")
}
function _initAuthSystem(){
  try{
    const raw=localStorage.getItem(_AUTH_KEY);
    if(raw){const parsed=JSON.parse(raw);parsed?.username&&(_auth=parsed)}
    if(_auth?.serverUrl&&_auth.serverUrl.includes("voxel.sometester.com")){_saveAuth(null)}
    let savedWs=localStorage.getItem(_WS_URL_KEY)||_auth?.serverUrl||_OFFICIAL_WS_URL;
    if(savedWs.includes("voxel.sometester.com"))savedWs=_OFFICIAL_WS_URL,localStorage.setItem(_WS_URL_KEY,savedWs);
    savedWs=_normWsUrl(savedWs)||_OFFICIAL_WS_URL;
    if(savedWs){
      const mpWs=document.getElementById("mp-ws-url"),auWs=document.getElementById("auth-server-url");
      mpWs&&!mpWs.value&&(mpWs.value=savedWs),auWs&&!auWs.value&&(auWs.value=savedWs)
    }
  }catch{}
  _setAuthMode(_auth?.mode||"server"),_refreshAuthUI(),_pollOfficialServer(),_initGoogleAuth(document.getElementById("auth-server-url")?.value||_OFFICIAL_WS_URL),setInterval((()=>{Z&&_pollOfficialServer()}),2e4);
  document.getElementById("btn-menu-official")?.addEventListener("click",_joinOfficialServer);
  document.getElementById("btn-mp-official")?.addEventListener("click",_joinOfficialServer);
  const checkSrv=_auth?.mode==="server"&&_auth.serverUrl?_normWsUrl(_auth.serverUrl):_OFFICIAL_WS_URL;
  const checkHttp=_wsToHttp(checkSrv);
  if(checkHttp){
    const hdrs=_auth?.token?{Authorization:`Bearer ${_auth.token}`}:{};
    fetch(`${checkHttp}/api/me`,{credentials:"include",headers:hdrs}).then((async r=>{
      const d=await r.json().catch((()=>null));
      if(r.ok&&d?.ok&&d.user){
        _saveAuth({mode:"server",username:d.user.username,role:d.user.role||"player",token:d.token||_auth?.token||null,serverUrl:checkSrv}),_refreshAuthUI()
      }else if(401===r.status&&_auth?.mode==="server"){
        _saveAuth(null),_refreshAuthUI(),ma("세션이 만료되었습니다. 다시 로그인해 주세요.")
      }
    })).catch((()=>{}))
  }
  document.getElementById("btn-open-auth")?.addEventListener("click",(()=>_openAuthModal()));
  document.getElementById("btn-mp-open-auth")?.addEventListener("click",(()=>_openAuthModal("server")));
  document.getElementById("btn-logout")?.addEventListener("click",(()=>_doLogout()));
  document.getElementById("btn-auth-close")?.addEventListener("click",_closeAuthModal);
  document.getElementById("btn-auth-login")?.addEventListener("click",(()=>_doAuth(!1)));
  document.getElementById("btn-auth-register")?.addEventListener("click",(()=>_doAuth(!0)));
  document.getElementById("btn-google-signin")?.addEventListener("click",_doGoogleSignIn);
  document.querySelectorAll("#auth-mode-tabs .tab-btn").forEach((b=>{
    b.addEventListener("click",(()=>_setAuthMode(b.dataset.authMode)))
  }));
  document.getElementById("auth-password")?.addEventListener("keydown",(e=>{"Enter"===e.key&&(e.preventDefault(),_doAuth(!1))}));
  document.getElementById("btn-admin-panel")?.addEventListener("click",_openAdminModal);
  document.getElementById("btn-pause-admin")?.addEventListener("click",_openAdminModal);
  document.getElementById("btn-admin-close")?.addEventListener("click",_closeAdminModal);
  document.getElementById("btn-adm-day")?.addEventListener("click",(()=>{
    Ia.isServer?Ia.sendAdminCmd("time",{mode:"day"}):(Is=.15,Ia.sendTimeSync(Is,zs,performance.now(),!0),ma("☀️ 시간을 낮으로 변경했습니다."))
  }));
  document.getElementById("btn-adm-night")?.addEventListener("click",(()=>{
    Ia.isServer?Ia.sendAdminCmd("time",{mode:"night"}):(Is=.70,Ia.sendTimeSync(Is,zs,performance.now(),!0),ma("🌙 시간을 밤으로 변경했습니다."))
  }));
  document.getElementById("btn-adm-pvp")?.addEventListener("click",(()=>{
    const next=!Ia.pvpEnabled;
    if(Ia.isServer)Ia.sendAdminCmd("pvp",{enabled:next});
    else{Ia.setPvpEnabled(next,!0);const chk=document.getElementById("pause-pvp");chk&&(chk.checked=next),ma(next?"⚔️ PvP 활성화":"🕊️ PvP 비활성화")}
  }));
  document.getElementById("btn-adm-creative")?.addEventListener("click",(()=>{Ba(!vt)}));
  document.getElementById("btn-adm-save")?.addEventListener("click",(()=>{
    Ia.isServer?Ia.sendAdminCmd("save"):Sa(!1)
  }));
  document.getElementById("btn-adm-refresh")?.addEventListener("click",(()=>{
    Ia.isServer&&Ia.sendAdminCmd("players"),_renderAdminPlayers()
  }));
  document.getElementById("btn-admin-announce")?.addEventListener("click",(()=>{
    const inp=document.getElementById("admin-announce-input"),txt=(inp?.value||"").trim();
    if(!txt)return;
    Ia.isServer?Ia.sendAdminCmd("announce",{text:txt}):_showAnnouncement(txt,Ia.nickname),inp&&(inp.value="")
  }));
  document.getElementById("btn-admin-unban")?.addEventListener("click",(()=>{
    const inp=document.getElementById("admin-unban-input"),target=(inp?.value||"").trim();
    if(!target)return;
    Ia.isServer?(Ia.sendAdminCmd("unban",{target}),inp&&(inp.value="")):ma("차단 해제는 24시간 서버 접속 중에 사용할 수 있습니다.")
  }))
}
const Ca=document.getElementById("btn-sound");
function _refreshAmbient(){
  if(wt){
    try{
      wt.stop()
    }catch{}wt=null
  }if(!Mt)return;
  const t=M();
  if(t)try{
    const e=2*t.sampleRate,n=t.createBuffer(1,e,t.sampleRate),o=n.getChannelData(0);
    let s=0;
    for(let t=0;t<e;t++)s=(s+.02*(2*Math.random()-1))/1.02,o[t]=1.4*s;
    const a=t.createBufferSource();
    a.buffer=n,a.loop=!0;
    const i=t.createBiquadFilter();
    i.type="lowpass",i.frequency.value=340;
    const r=t.createGain();
    r.gain.value=.035,a.connect(i),i.connect(r),r.connect(t.destination),a.start(),wt=a
  }catch{}
}function Sa(e=!1){
  if(Ia.isGuest)return Zt(),void(e||ma("게스트 인벤토리를 저장했습니다!"));
  const t=R.save(ae,ie||`월드 (${it})`,{
    sync:Qt(),inventory:on,offhand:_offhand,pos:[en.pos.x,en.pos.y,en.pos.z],bedSpawn:ut,armor:_armorSlots.chest,armorSlots:_armorSlots,armorEnch:en.armorEnch||0,xp:en.xp,level:en.level,xpNext:en.xpNext,waypoints:kt,advancements:Array.from(_advUnlocked),creativeMode:vt,hp:en.hp,hunger:en.hunger,inBoat:xt
  });
  t?(ae=t,e||ma("서바이벌 월드 저장 완료!")):e||ma("저장 공간이 부족합니다.")
}Ca.addEventListener("click",(()=>{
  const e=k();Ca.textContent=e?"소리: 켜짐":"소리: 꺼짐",_refreshAmbient()
})),document.getElementById("btn-save").addEventListener("click",(()=>Sa(!1)));
const Ra=new Set;
function _a(){
  const e=As(5.5);
  if(!e)return;
  const t=function(e){
    if(!e)return null;
    let t=e;
    "door_open"!==t&&"door_top_closed"!==t&&"door_top_open"!==t||(t="door_closed"),"bed_head"===t&&(t="bed");
    for(const[e,n]of Object.entries(m))if("block"===n.kind&&n.block===t)return e;
    const n=i[e]?.drop;
    return n&&m[n]?n:null
  }(e.type);
  if(t){
    for(let e=0;e<9;e++)if(on[e]?.id===t)return ao(e),void w("pickup");
    for(let e=9;e<tn;e++)if(on[e]?.id===t){
      const n=on[sn];
      return on[sn]=on[e],on[e]=n,so(),w("pickup"),void ma(`🎯 ${m[t].name} 선택`)
    }if(vt){
      const e=on.slice(0,9).findIndex((e=>!e)),n=-1!==e?e:sn;
      on[n]={
        id:t,count:64
      },ao(n),w("pickup"),ma(`✨ ${m[t].name} 픽업`)
    }
  }
}async function Da(){
  try{
    document.fullscreenElement?await(document.exitFullscreen?.()):await(document.documentElement.requestFullscreen?.())
  }catch{}
}document.addEventListener("fullscreenchange",(()=>{
  const e=Boolean(document.fullscreenElement),t=document.getElementById("btn-fullscreen");t&&(t.textContent=e?"⛶ 창 모드":"⛶ 전체화면");const n=document.getElementById("btn-pause-fullscreen");if(n&&(n.textContent=e?"⛶ 전체화면 해제":"⛶ 전체화면 전환 (단축키 차단)"),e)navigator.keyboard?.lock?.(["KeyW","KeyA","KeyS","KeyD","KeyE","KeyQ","KeyR","KeyT","ControlLeft","ControlRight","Tab","F5"]).catch((()=>{}));else try{
    navigator.keyboard?.unlock?.()
  }catch{}
}));
const Aa=document.getElementById("btn-fullscreen");
Aa&&Aa.addEventListener("click",Da);
const Pa=document.getElementById("btn-pause-fullscreen");
Pa&&Pa.addEventListener("click",Da),window.addEventListener("beforeunload",(e=>{
  Z||(e.preventDefault(),e.returnValue="")
}));
const Fa=new Set(["Tab","Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","F1","F2","F3","F4","F5","F6","F7","F8","F9","F10"]);
Y.addEventListener("pointerdown",(e=>{
  if(M(),!(Z||"touch"===e.pointerType||_||en.dead))if(1!==e.button&&3!==e.button&&4!==e.button||e.preventDefault(),ee)if(0===e.button){
    Oe=.16,_localSwung=!0;const e=js();if(e)Bs(e);else if(Ia.pvpEnabled&&Ia.remotePlayers.size>0){
      Et?(O.getWorldDirection(Ds),Ps.set(bs(),Ds)):Ps.setFromCamera(Fs,O),Ps.far=4.2;
      const hits=Ps.intersectObjects(Array.from(Ia.remotePlayers.values()).map(p=>p.mesh),!0);
      if(hits.length>0&&hits[0].object.userData.remotePlayerId){
        const pid=hits[0].object.userData.remotePlayerId,t=on[sn],baseN=(t&&m[t.id]?.damage||2)+2*(t?.ench?.sharp||0),dmg=_buffs.strength>0?Math.round(1.5*baseN):baseN;
        Ia.sendPlayerHit(pid,dmg),w("hit"),Es(hits[0].point.x,hits[0].point.y+.6,hits[0].point.z,`PvP -${dmg}`,!1)
      }else Ws=!0
    }else Ws=!0
  }else 1===e.button?_a():2===e.button&&("bow"===on[sn]?.id?(nt=!0,ot=performance.now()):Os());else la||wa()||de()
})),window.addEventListener("mousedown",(e=>{
  Z||!ee||1!==e.button&&3!==e.button&&4!==e.button||e.preventDefault()
})),window.addEventListener("pointerup",(e=>{
  if(Z||3!==e.button&&4!==e.button||e.preventDefault(),0!==e.button||_||(Ws=!1),2===e.button&&!_&&nt){
    nt=!1;const e=Math.min(1,(performance.now()-ot)/850),t=document.getElementById("bow-charge-bar");t&&t.classList.add("hidden"),re()&&!en.dead&&"bow"===on[sn]?.id&&xs(e)
  }
})),Y.addEventListener("contextmenu",(e=>e.preventDefault())),window.addEventListener("wheel",(e=>{
  ee&&!Z&&ao(sn+(e.deltaY>0?1:-1))
})),window.addEventListener("keydown",(e=>{
  if(_listeningBind){
    e.preventDefault();
    "Escape"!==e.code&&(_keybinds[_listeningBind]=e.code,W()),_listeningBind=null,_renderKeybinds();
    return
  }
  if(Z)return void("Escape"===e.code&&(document.getElementById("auth-modal")&&!document.getElementById("auth-modal").classList.contains("hidden")?_closeAuthModal():Js.classList.contains("hidden")||Ha()));if(la)return void("Escape"===e.code&&(La(),_?de():Vs.classList.remove("hidden")));const t=document.activeElement?.tagName;if("INPUT"===t||"TEXTAREA"===t)"Escape"===e.code&&wa()&&(Go(),Qo(),ns(),Ha(),ms(),xa(),Ma(),_closeBrew(),_closeAuthModal(),_closeAdminModal());else if(re()&&!wa()&&(e.ctrlKey||e.metaKey||e.altKey||Fa.has(e.code))&&e.preventDefault(),!_matchKey(e.code,"inv")||Js.classList.contains("hidden")){
    if(_matchKey(e.code,"inv")&&!en.dead){
      if(e.preventDefault(),!No.classList.contains("hidden"))return Qo(),void de();if(!qo.classList.contains("hidden"))return ns(),void de();if(ds&&!ds.classList.contains("hidden"))return ms(),void de();if(document.getElementById("brew-modal")&&!document.getElementById("brew-modal").classList.contains("hidden"))return _closeBrew(),void de();if(document.getElementById("enchant-modal")&&!document.getElementById("enchant-modal").classList.contains("hidden"))return xa(),void de();if(document.getElementById("sign-modal")&&!document.getElementById("sign-modal").classList.contains("hidden"))return Ma(),void de();return void(ho.classList.contains("hidden")?jo(vt?"creative":"inv"):(Go(),de()))
    }if(wa())"Escape"===e.code&&(Go(),Qo(),ns(),Ha(),ms(),xa(),Ma(),_closeBrew(),_closeAuthModal(),_closeAdminModal());else{
      if("F3"===e.code){
        e.preventDefault(),_debugOn=!_debugOn;const t=document.getElementById("debug-overlay");return t&&t.classList.toggle("hidden",!_debugOn),void ma(_debugOn?"📊 디버그 정보(F3) 켜짐":"📊 디버그 정보(F3) 꺼짐")
      }if(!en.dead&&_matchKey(e.code,"chat"))return e.preventDefault(),void ka();if(!en.dead&&"Slash"===e.code&&!e.shiftKey)return e.preventDefault(),void ka("/");if("Escape"===e.code&&!ee&&!_)return e.preventDefault(),void Vs.classList.toggle("hidden");if(re()){
        if(_matchKey(e.code,"offhand"))return e.preventDefault(),void _swapOffhand();if(_matchKey(e.code,"drop")&&on[sn]){
          e.preventDefault();const t=on[sn],n=t.id,o="number"==typeof t.dur?t.dur:null,s=t.maxDur||null;mn(1);const a=-Math.sin(ne),i=-Math.cos(ne);let r=en.pos.x+1.1*a,d=en.pos.y+1,c=en.pos.z+1.1*i;Ft(Math.round(r),Math.round(d),Math.round(c))&&(r=en.pos.x,c=en.pos.z);const l=_mkDropId();return J.spawn(r,d,c,n,1,fe,m,ge,o,s,{
            dropId:l,pickupDelay:1.5,vx:4.2*a,vy:2.6,vz:4.2*i
          }),Ia.sendItemDrop(r,d,c,n,1,o,s,l),void w("break")
        }if("F5"===e.code)return e.preventDefault(),Et=!Et,He.visible=!Et,ft.visible=Et,void ma(Et?"🎥 3인칭 시점 (F5로 전환)":"👁️ 1인칭 시점");if(_matchKey(e.code,"jump")&&!Ra.has(e.code)&&vt){
          const e=performance.now();e-bt<280&&(gt=!gt,en.vel.y=0,Ta(),ma(gt?"🕊️ 비행 시작 (Space 상승 · Shift 하강)":"비행 종료")),bt=e
        }if(_matchKey(e.code,"forward")&&!Ra.has(e.code)){
          const e=performance.now();e-ja<280&&(Ga=!0),ja=e
        }e.key>="1"&&e.key<="9"&&ao(Number(e.key)-1),Ra.add(e.code)
      }
    }
  }
}));
let ja=0,Ga=!1;
window.addEventListener("keyup",(e=>{
  Ra.delete(e.code),_matchKey(e.code,"forward")&&(Ga=!1)
})),window.addEventListener("resize",(()=>{
  O.aspect=window.innerWidth/window.innerHeight,O.updateProjectionMatrix(),q.setSize(window.innerWidth,window.innerHeight)
}));
const Na=document.getElementById("touch-controls"),Wa=document.getElementById("touch-joy"),Ya=document.getElementById("touch-knob");
let qa=null,Ka={
  x:0,y:0
},Oa=0,Va=0,Ua=null,Xa={
  x:0,y:0,time:0
},Ja={
  x:0,y:0
},Qa=!1,Za=null,ei=!1,ti=!1;
function ni(e){
  e.pointerId===qa&&(qa=null,Oa=0,Va=0,Ya.style.transform="translate(-50%, -50%)")
}function oi(e,t){
  let n=e-Ka.x,o=t-Ka.y;
  const s=Math.hypot(n,o);
  s>42&&(n=n/s*42,o=o/s*42),Oa=n/42,Va=o/42,Ya.style.transform=`translate(calc(-50% + ${n}px), calc(-50% + ${o}px))`
}function si(e){
  if(e.pointerId!==Ua)return;
  clearTimeout(Za);
  const t=performance.now()-Xa.time;
  if(Ua=null,Ws=!1,!Qa&&t<260&&re()&&!en.dead){
    const e=js();
    e?(Oe=.16,Bs(e)):Os()
  }
}Wa.addEventListener("pointerdown",(e=>{
  e.preventDefault(),M(),qa=e.pointerId,Wa.setPointerCapture(e.pointerId);const t=Wa.getBoundingClientRect();Ka={
    x:t.left+t.width/2,y:t.top+t.height/2
  },oi(e.clientX,e.clientY)
})),Wa.addEventListener("pointermove",(e=>{
  e.pointerId===qa&&(e.preventDefault(),oi(e.clientX,e.clientY))
})),Wa.addEventListener("pointerup",ni),Wa.addEventListener("pointercancel",ni),Y.addEventListener("pointerdown",(e=>{
  if(la)return void(La(),de());
  if(_&&te&&!Z&&!en.dead&&null===Ua){
    M(),Ua=e.pointerId,Xa={
      x:e.clientX,y:e.clientY,time:performance.now()
    },Ja={
      x:e.clientX,y:e.clientY
    },Qa=!1;try{
      Y.setPointerCapture(e.pointerId)
    }catch{}clearTimeout(Za),Za=setTimeout((()=>{
      Ua!==e.pointerId||Qa||!re()||en.dead||(Ws=!0)
    }),260)
  }
})),Y.addEventListener("pointermove",(e=>{
  if(!_||e.pointerId!==Ua)return;const t=e.clientX-Ja.x,n=e.clientY-Ja.y;Ja={
    x:e.clientX,y:e.clientY
  },Math.hypot(e.clientX-Xa.x,e.clientY-Xa.y)>10&&(Qa=!0,clearTimeout(Za),Ws=!1);const o=.0052*A;ne-=t*o,oe=Math.max(-1.48,Math.min(1.48,oe-n*o))
})),Y.addEventListener("pointerup",si),Y.addEventListener("pointercancel",si);
const ai=document.getElementById("btn-touch-sneak");
ai&&ai.addEventListener("click",(()=>{
  ti=!ti,ai.classList.toggle("active-toggle",ti)
}));
const ii=document.getElementById("btn-touch-fly");
ii&&ii.addEventListener("click",(()=>{
  vt&&(gt=!gt,en.vel.y=0,Ta(),ma(gt?"🕊️ 비행 시작 (점프 상승 · 숙이기 하강)":"비행 종료"))
}));
const ri=document.getElementById("btn-touch-full");
ri&&ri.addEventListener("click",Da);
const di=document.getElementById("btn-touch-jump");
di.addEventListener("pointerdown",(e=>{
  e.preventDefault(),M(),ei=!0
})),di.addEventListener("pointerup",(()=>{
  ei=!1
})),di.addEventListener("pointercancel",(()=>{
  ei=!1
})),di.addEventListener("pointerleave",(()=>{
  ei=!1
}));
const ci=document.getElementById("btn-touch-mine");
ci.addEventListener("pointerdown",(e=>{
  if(e.preventDefault(),M(),en.dead)return;Oe=.16;const t=js();t?Bs(t):Ws=!0
})),ci.addEventListener("pointerup",(()=>{
  Ws=!1
})),ci.addEventListener("pointercancel",(()=>{
  Ws=!1
})),ci.addEventListener("pointerleave",(()=>{
  Ws=!1
})),document.getElementById("btn-touch-place").addEventListener("pointerdown",(e=>{
  e.preventDefault(),M(),en.dead||Os()
})),document.getElementById("btn-touch-chat").addEventListener("click",(()=>ka())),document.getElementById("btn-touch-pause").addEventListener("click",(()=>{
  ce(),Vs.classList.remove("hidden")
}));
const li=new THREE.Clock;
let ui=0;
function mi(){
  requestAnimationFrame(mi);
  const _rawDt=Math.min(li.getDelta(),.05),_paused=!Z&&!Ia.isConnected&&!Vs.classList.contains("hidden"),e=_paused?0:_rawDt,t=function(e){
    if(!Z){
      Is+=e/_DAY_CYCLE_SEC,Is>=1&&(Is-=1,Ia.isGuest||zs++),Ia.isGuest||Ia.sendTimeSync(Is,zs,performance.now(),!1)
    }
    const _tm=((Is%1)+1)%1,t=_tm>=.56&&_tm<.94;
    let a0=_ATMO_STOPS[0],a1=_ATMO_STOPS[1];
    for(let idx=0;idx<_ATMO_STOPS.length-1;idx++){
      if(_tm>=_ATMO_STOPS[idx].t&&_tm<=_ATMO_STOPS[idx+1].t){a0=_ATMO_STOPS[idx],a1=_ATMO_STOPS[idx+1];break}
    }
    const rawU=a1.t>a0.t?(_tm-a0.t)/(a1.t-a0.t):0,uT=rawU*rawU*(3-2*rawU);
    Ss.copy(a0.fog).lerp(a1.fog,uT),U.color.copy(a0.sun).lerp(a1.sun,uT),U.intensity=a0.ui+(a1.ui-a0.ui)*uT,V.intensity=a0.vi+(a1.vi-a0.vi)*uT;
    const _sunAng=(_tm-.02)*Math.PI*2,_sx=Math.cos(_sunAng),_sy=Math.sin(_sunAng);
    const _lightDirX=_sy>=0?_sx:-_sx,_lightDirY=Math.max(.22,Math.abs(_sy));
    const n=_heldKey("sneak")||ti?en.eyeHeight-.25:en.eyeHeight,s=!Z&&jt(Math.round(en.pos.x),Math.round(en.pos.y+n),Math.round(en.pos.z)),a=!Z&&"nether"===_dimension,i=!Z&&!s&&!a&&en.pos.y<22;
    if(s)K.background.set("#1e3a8a"),K.fog.color.set("#1d4ed8"),K.fog.near=4,K.fog.far=24;
    else if(a)K.background.set("#3b0a0a"),K.fog.color.set("#7f1d1d"),K.fog.near=10,K.fog.far=58,U.intensity=.42,V.intensity=.52;
    else if(i)K.background.set("#0b1120"),K.fog.color.set("#0f172a"),K.fog.near=8,K.fog.far=42;
    else{
      const e=(D+.6)*o;
      K.background.copy(Ss),K.fog.color.copy(Ss),K.fog.near=Math.max(24,.68*e),K.fog.far=1.06*e
    }const _tk=`${t?1:0}-${zs}`;
    if(_tk!==_lastTimeKey&&(_lastTimeKey=_tk,Un.innerHTML=`<img class="time-px-icon" src="${t?be.moon:be.sun}" alt="" />${t?"밤":"낮"} (${zs}일차)`),!Z){
      const e=2*Math.round(en.pos.x/2),t=2*Math.round(en.pos.y/2),n=2*Math.round(en.pos.z/2);
      U.position.set(e+52*_lightDirX,t+56*_lightDirY,n+16),U.target.position.set(e,t,n)
    }return t
  }(e);
  !function(e){
    if(Z){
      se+=.11*e;
      const t=26,n=Math.max(a+2,ct),o=n+10.5+2.2*Math.sin(.8*se);
      return O.position.set(rt+Math.cos(se)*t,o,dt+Math.sin(se)*t),void O.lookAt(rt+14*Math.cos(se+1.4),n+5.5,dt+14*Math.sin(se+1.4))
    }if(en.dead)return;
    en.hurtCooldown=Math.max(0,en.hurtCooldown-e),O.rotation.y=ne,O.rotation.x=oe,O.rotation.z=0;
    const t=-Math.sin(ne),n=-Math.cos(ne),o=Math.cos(ne),s=-Math.sin(ne);
    let r=0,d=0;
    re()&&(_heldKey("forward")&&(r+=t,d+=n),_heldKey("back")&&(r-=t,d-=n),_heldKey("right")&&(r+=o,d+=s),_heldKey("left")&&(r-=o,d-=s),(Math.abs(Oa)>.08||Math.abs(Va)>.08)&&(r+=t*-Va+o*Oa,d+=n*-Va+s*Oa));
    const c=jt(Math.round(en.pos.x),Math.round(en.pos.y+.3),Math.round(en.pos.z)),l="ladder"===Pt(Math.round(en.pos.x),Math.round(en.pos.y+.2),Math.round(en.pos.z))||"ladder"===Pt(Math.round(en.pos.x),Math.round(en.pos.y+1.1),Math.round(en.pos.z)),u="lava"===Pt(Math.round(en.pos.x),Math.round(en.pos.y+.3),Math.round(en.pos.z))||"lava"===Pt(Math.round(en.pos.x),Math.round(en.pos.y+1.1),Math.round(en.pos.z)),h=Math.hypot(r,d),p=_heldKey("sneak")||ti;
    xt&&p&&(xt=!1,yt.visible=!1,vt||cn("boat",1)||J.spawn(en.pos.x,en.pos.y+.5,en.pos.z,"boat",1,fe,m,ge),so(),ma("⛵ 보트에서 내렸습니다."));
    _inMinecart&&p&&(_inMinecart=!1,_minecartMesh&&(_minecartMesh.visible=!1),vt||cn("minecart",1)||J.spawn(en.pos.x,en.pos.y+.5,en.pos.z,"minecart",1,fe,m,ge),so(),ma("🛒 마인카트에서 내렸습니다."));
    const y=!p&&!c&&!xt&&!_inMinecart&&(_heldKey("forward")||Va<-.7)&&(Ga||Ra.has("KeyR")||Ra.has("ControlLeft")||Ra.has("ControlRight"))&&(vt||en.hunger>4),v="rail"===Pt(Math.round(en.pos.x),Math.round(en.pos.y+.1),Math.round(en.pos.z))||"rail"===Pt(Math.round(en.pos.x),Math.floor(en.pos.y-.1),Math.round(en.pos.z)),g=gt&&vt&&(Ga||Ra.has("KeyR")||Ra.has("ControlLeft")||Ra.has("ControlRight")),_spdMult=_buffs.speed>0?1.45:1,E=(_inMinecart?(v?17:5):xt?c?10.5:3.2:gt?g?20:11.5:v?13.5:c?3.2:p?2.8:y?8.2:5.8)*_spdMult,x=y?Math.min(110,F+8):F;
    if(Math.abs(O.fov-x)>.08&&(O.fov+=(x-O.fov)*Math.min(1,10*e),O.updateProjectionMatrix()),h>0&&(r=r/h*E,d=d/h*E),gt&&vt){
      en.fallStartY=en.pos.y;
      const e=g?12.5:8;
      re()&&(_heldKey("jump")||ei)?en.vel.y=e:re()&&p?en.vel.y=-e:en.vel.y=0
    }else if(xt){
      en.fallStartY=en.pos.y;
      const t=jt(Math.round(en.pos.x),Math.round(en.pos.y-.1),Math.round(en.pos.z));
      if(c)en.vel.y=2.4;
      else if(t){
        const n=Math.round(en.pos.y-.1)+.35;
        en.vel.y=0,en.pos.y+=(n-en.pos.y)*Math.min(1,10*e)
      }else en.vel.y=Math.max(-24,en.vel.y-24*e)
    }else l?(en.fallStartY=en.pos.y,re()&&(_heldKey("jump")||ei||_heldKey("forward")||Va<-.35)?en.vel.y=4.6:en.vel.y=p?0:-2.4):c?(en.fallStartY=en.pos.y,re()&&(_heldKey("jump")||ei)?en.vel.y=4.2:en.vel.y=Math.max(-3,en.vel.y-8*e)):(re()&&(_heldKey("jump")||ei)&&en.grounded&&(en.vel.y=8.6,en.grounded=!1,en.fallStartY=en.pos.y,w("jump")),en.vel.y=Math.max(-28,en.vel.y-24*e));
    let M=!1;
    const k=en.pos.x+r*e,_snkEdge=p&&en.grounded&&!c&&!xt&&!gt;
    Rs(k,en.pos.y,en.pos.z)||_snkEdge&&!_hasSupport(k,en.pos.y,en.pos.z)?M=!0:en.pos.x=k;
    const L=en.pos.z+d*e;
    if(Rs(en.pos.x,en.pos.y,L)||_snkEdge&&!_hasSupport(en.pos.x,en.pos.y,L)?M=!0:en.pos.z=L,M&&!c&&!p&&en.grounded&&h>.15&&!Rs(k,en.pos.y+1.05,L)){
      const e=Math.floor(k-en.halfW+.5),t=Math.floor(k+en.halfW+.5),n=Math.floor(en.pos.y+.5),o=Math.floor(en.pos.y+en.height-.01+.5),s=Math.floor(L-en.halfW+.5),a=Math.floor(L+en.halfW+.5);
      let r=!1,d=!0;
      for(let c=e;c<=t&&d;c++)for(let e=n;e<=o&&d;e++)for(let t=s;t<=a&&d;t++){
        const o=Pt(c,e,t);
        o&&i[o]?.solid&&(e===n&&(i[o]?.slab||i[o]?.stairs)?r=!0:d=!1)
      }r&&d&&(en.pos.x=k,en.pos.z=L,en.pos.y=n+.5,M=!1)
    }N&&M&&!c&&!p&&en.grounded&&h>.2&&!Rs(k,en.pos.y+1.05,L)&&(en.vel.y=8.6,en.grounded=!1,en.fallStartY=en.pos.y,w("jump"));
    const T=en.pos.y+en.vel.y*e;
    if(T<-10)return void io(20,"공허로 떨어졌습니다.",!0);
    if(Rs(en.pos.x,T,en.pos.z)){
      if(en.vel.y<0){
        for(let e=Math.floor(T+.5)+.5;e<en.pos.y;e+=1)if(!Rs(en.pos.x,e,en.pos.z)){
          en.pos.y=e;
          break
        }if(!en.grounded&&!c){
          const e=en.fallStartY-en.pos.y;
          e>3.8&&io(Math.floor(2*(e-3.2)),"높은 곳에서 떨어졌습니다.")
        }en.grounded=!0,en.fallStartY=en.pos.y
      }en.vel.y=0
    }else en.grounded&&(en.fallStartY=en.pos.y),en.pos.y=T,en.grounded=!1,en.pos.y>en.fallStartY&&(en.fallStartY=en.pos.y);
    const _targetEye=p?en.eyeHeight-.25:en.eyeHeight;
    _eyeSmooth+=(_targetEye-_eyeSmooth)*Math.min(1,14*e);
    const B=_eyeSmooth,I=jt(Math.round(en.pos.x),Math.round(en.pos.y+B),Math.round(en.pos.z));
    if(Kn&&Kn.classList.toggle("show",I),I){
      const t=Math.ceil(en.oxygen);
      en.oxygen=Math.max(0,en.oxygen-.85*e),Nn&&Nn.classList.remove("hidden"),Math.ceil(en.oxygen)!==t&&no(),en.oxygen<=0&&(en.drownTimer+=e,en.drownTimer>=1.2&&(en.drownTimer=0,io(2,"물속에서 숨이 막혔습니다.",!0)))
    }else if(en.drownTimer=0,en.oxygen<10){
      const t=Math.ceil(en.oxygen);
      en.oxygen=Math.min(10,en.oxygen+3.5*e),Math.ceil(en.oxygen)!==t&&no()
    }else Nn&&Nn.classList.add("hidden");
    u&&!vt&&_buffs.fire<=0?(en.lavaBurnTimer+=e,en.lavaBurnTimer>=.75&&(en.lavaBurnTimer=0,io(4,"용암에 빠졌습니다."))):en.lavaBurnTimer=0;
    {
      let anyB=!1;const bParts=[];
      for(const[bk,lbl]of[["speed","⚡신속"],["strength","💪힘"],["fire","🔥화염저항"]]){
        if(_buffs[bk]>0){
          _buffs[bk]=Math.max(0,_buffs[bk]-e);
          _buffs[bk]>0&&(anyB=!0,bParts.push(`${lbl} ${Math.ceil(_buffs[bk])}s`))
        }
      }
      const bb=document.getElementById("buffs-badge");
      bb&&(bb.classList.toggle("hidden",!anyB),anyB&&(bb.textContent=bParts.join(" · ")))
    }
    {
      const px=Math.round(en.pos.x),py=Math.round(en.pos.y+.15),pz=Math.round(en.pos.z),pk=Bt(px,py,pz);
      if("pressure_plate"===Pt(px,py,pz)){
        pk!==_lastPlateKey&&(_lastPlateKey=pk,_pulseRedstone(px,py,pz,!0),w("place","stone"))
      }else if(_lastPlateKey){
        const[ox,oy,oz]=_lastPlateKey.split(",").map(Number);
        _lastPlateKey="",_pulseRedstone(ox,oy,oz,!1)
      }
    }
    if(_heldLight){
      const hasL=_maxLights()>0&&(_isHeldLight(on[sn]?.id)||_isHeldLight(_offhand?.id));
      _heldLight.visible=hasL,hasL&&_heldLight.position.set(en.pos.x,en.pos.y+1.45,en.pos.z)
    }
    if(_minecartMesh){
      _minecartMesh.visible=_inMinecart,_inMinecart&&(_minecartMesh.position.set(en.pos.x,en.pos.y-.35,en.pos.z),_minecartMesh.rotation.y=ne)
    }
    if(!vt&&!en.dead){
      const e=Math.round(en.pos.x),t=Math.round(en.pos.y+.4),n=Math.round(en.pos.z);
      ("cactus"===Pt(e,t,n)||"cactus"===Pt(e+1,t,n)&&en.pos.x+en.halfW>e+.45||"cactus"===Pt(e-1,t,n)&&en.pos.x-en.halfW<e-.45||"cactus"===Pt(e,t,n+1)&&en.pos.z+en.halfW>n+.45||"cactus"===Pt(e,t,n-1)&&en.pos.z-en.halfW<n-.45)&&io(1,"선인장에 찔렸습니다.")
    }if(_regenLeft>0){
      _regenLeft=Math.max(0,_regenLeft-e),_regenTick+=e,_regenTick>=1.4&&(_regenTick=0,en.hp<en.maxHp&&(en.hp=Math.min(en.maxHp,en.hp+1),no()));
      const t=document.getElementById("regen-badge");
      t&&(t.classList.toggle("hidden",_regenLeft<=0),_regenLeft>0&&(t.textContent=`✨ 재생 ${Math.ceil(_regenLeft)}s`))
    }vt||(en.hungerTimer+=e*(h>.1?1.5:.35)),en.hungerTimer>=18&&(en.hungerTimer=0,en.hunger>0?(en.hunger=Math.max(0,en.hunger-1),no()):io(1,"굶주림으로 쓰러졌습니다.",!0)),en.hunger>=16&&en.hp<en.maxHp&&(en.regenTimer+=e,en.regenTimer>=4&&(en.regenTimer=0,en.hp=Math.min(en.maxHp,en.hp+1),no()));
    const z=Math.floor(en.walkPhase/Math.PI),H=en.grounded&&h>.1?.045*Math.sin(en.walkPhase):0;
    if(h>.1&&(en.walkPhase+=e*(p?7.5:11),en.grounded&&!c&&Math.floor(en.walkPhase/Math.PI)!==z)){
      const e=Pt(Math.round(en.pos.x),Math.floor(en.pos.y-.1),Math.round(en.pos.z));
      w("step",i[e]?.mat||"dirt")
    }const $=en.pos.x,C=en.pos.y+B+H,S=en.pos.z;
    if(xt?(yt.visible=!0,yt.position.set(en.pos.x,en.pos.y-.05,en.pos.z),yt.rotation.y=ne):yt.visible=!1,Et){
      ft.visible=!0,ft.position.set(en.pos.x,en.pos.y,en.pos.z),ft.rotation.y=ne,ft.userData.headGroup&&(ft.userData.headGroup.rotation.x=oe),ft.userData.shirtMat&&ft.userData.shirtMat.color.set("diamond_armor"===en.armor?"#38bdf8":"iron_armor"===en.armor?"#cbd5e1":"#38bdf8");
      const e=h>.1?.65*Math.sin(en.walkPhase):0;
      ft.userData.leftLeg&&(ft.userData.leftLeg.rotation.x=e),ft.userData.rightLeg&&(ft.userData.rightLeg.rotation.x=-e),ft.userData.leftArm&&(ft.userData.leftArm.rotation.x=.7*-e),ft.userData.rightArmGroup&&(ft.userData.rightArmGroup.rotation.x=.7*e);
      const t=Math.sin(ne)*Math.cos(oe),n=-Math.sin(oe),o=Math.cos(ne)*Math.cos(oe);
      let s=4.2;
      for(let e=.6;e<=4.2;e+=.25)if(Ft(Math.round($+t*e),Math.round(C+n*e),Math.round(S+o*e))){
        s=Math.max(.8,e-.35);
        break
      }O.position.set($+t*s,C+n*s,S+o*s)
    }else ft.visible=!1,O.position.set($,C,S);
    const R="tool"===Ke?.44:"item"===Ke?.4:.44,_="tool"===Ke?-.3:"item"===Ke?-.33:-.36,D="tool"===Ke||"item"===Ke?-.58:-.64,A="block"===Ke?.25:0,P="block"===Ke?.55:0,j="block"===Ke?.08:0;
    if(Oe>0){
      Oe=Math.max(0,Oe-e);
      const t=Math.sin(Oe/.16*Math.PI);
      "tool"===Ke?(He.position.set(R-.1*t,_-.1*t,D-.14*t),He.rotation.set(.85*-t,.15*t,.18*t)):(He.position.set(R-.1*t,_-.08*t,D-.12*t),He.rotation.set(A+.55*t,P,j+.2*t))
    }else He.position.set(R,_+.5*H,D),He.rotation.set(A,P,j);
    if(re()){
      const e=As(5.5);
      if(e){
        mt.visible=!0,mt.position.set(e.x,e.y,e.z);
        const t=on[sn],n=t?m[t.id]:null;
        if(n&&"block"===n.kind){
          const t=e.x+e.nx,o=e.y+e.ny,s=e.z+e.nz;
          if(pt.visible=!0,"door_closed"===n.block)pt.scale.set(1,2,1),pt.position.set(t,o+.5,s);
          else if("bed"===n.block){
            const e=-Math.sin(ne),n=-Math.cos(ne),a=Math.abs(e)>=Math.abs(n)?e>=0?1:-1:0,i=Math.abs(e)>=Math.abs(n)?0:n>=0?1:-1;
            pt.scale.set(0!==a?2:1,.55,0!==i?2:1),pt.position.set(t+.5*a,o-.22,s+.5*i)
          }else pt.scale.set(1,1,1),pt.position.set(t,o,s)
        }else pt.visible=!1
      }else mt.visible=!1,pt.visible=!1
    }else mt.visible=!1,pt.visible=!1;
    const G=Math.round(en.pos.x),W=Math.round(en.pos.z);
    const _py=Math.round(en.pos.y),_ck=`${G},${_py},${W}`;
    if(_ck!==_lastCoordsKey&&(_lastCoordsKey=_ck,Jn.textContent=`X:${G} Y:${_py} Z:${W}`),Xn){
      const _bk=`${G},${W}`;
      if(_bk!==_lastBiomeKey){
        _lastBiomeKey=_bk;
        const bio="nether"===_dimension?"nether":b(G,W,it).biome;
        Xn.textContent=f[bio]||"🌿 초원"
      }
    }const Y=document.getElementById("bow-charge-bar"),q=document.getElementById("bow-charge-fill");
    if(nt&&"bow"===on[sn]?.id&&re()){
      const e=Math.min(1,(performance.now()-ot)/850);
      Y&&Y.classList.remove("hidden"),q&&(q.style.width=`${Math.round(100*e)}%`)
    }else Y&&Y.classList.add("hidden");
    const _sp=document.getElementById("sign-hud-pill");
    if(_sp){
      const e=re()?As(5.5):null;
      if(e&&"sign"===e.type){
        const t=et.get(Bt(e.x,e.y,e.z))||"(빈 표지판 · 우클릭해 작성)";
        _sp.textContent=`🪧 ${t}`,_sp.classList.remove("hidden")
      }else _sp.classList.add("hidden")
    }if(tt>0&&(tt=Math.max(0,tt-e)),"nether_portal"===Pt(Math.round(en.pos.x),Math.round(en.pos.y+.5),Math.round(en.pos.z))){
      const po=document.getElementById("portal-overlay");
      if(tt<=0){
        _portalCharge+=e,po&&po.classList.add("active");
        if(_portalCharge>=1.8){
          _portalCharge=0,tt=4,po&&po.classList.remove("active"),_switchDimension("nether"===_dimension?"overworld":"nether")
        }
      }
    }else _portalCharge>0&&(_portalCharge=Math.max(0,_portalCharge-2*e),_portalCharge<=0&&document.getElementById("portal-overlay")?.classList.remove("active"));
    if(_fishing){
      const fh=document.getElementById("fishing-hint");
      if(en.pos.distanceTo(_fishing.pos)>24){
        K.remove(_fishing.mesh),_fishing=null,fh&&fh.classList.add("hidden")
      }else if(!_fishing.landed){
        _fishing.vel.y-=18*e,_fishing.pos.addScaledVector(_fishing.vel,e),_fishing.mesh.position.copy(_fishing.pos);
        const rx=Math.round(_fishing.pos.x),ry=Math.round(_fishing.pos.y),rz=Math.round(_fishing.pos.z);
        if(jt(rx,ry,rz))_fishing.landed=!0,_fishing.vel.set(0,0,0),w("splash"),fh&&(fh.textContent="🎣 찌가 물에 떠 있습니다...",fh.classList.remove("hidden"));
        else if(Ft(rx,ry,rz))K.remove(_fishing.mesh),_fishing=null,fh&&fh.classList.add("hidden")
      }else{
        _fishing.mesh.position.y=_fishing.pos.y+(_fishing.biting?-.22:.06*Math.sin(4*performance.now()/1e3));
        if(!_fishing.biting){
          _fishing.biteTimer-=e;
          _fishing.biteTimer<=0&&(_fishing.biting=!0,_fishing.biteWindow=2.2,w("splash"),Be(_fishing.pos.x,_fishing.pos.y+.2,_fishing.pos.z,"#93c5fd",10),fh&&(fh.textContent="⚡ 입질! 지금 우클릭하세요!"),ma("🎣 입질이 왔습니다! 지금 우클릭하세요!"))
        }else{
          _fishing.biteWindow-=e;
          _fishing.biteWindow<=0&&(_fishing.biting=!1,_fishing.biteTimer=3+4*Math.random(),fh&&(fh.textContent="🎣 놓쳤습니다... 다시 기다리는 중"))
        }
      }
    }
    Ia.sendLocalPlayerState(en.pos,ne,oe,on[sn]?.id||null,performance.now(),p,_localSwung,_dimension),_localSwung=!1
  }(e),function(e){
    if(!Ws||!re()||en.dead)return Ys=null,qs=0,Gs.classList.add("hidden"),void(we.visible=!1);
    const t=As(5.5);
    if(!t)return Ys=null,qs=0,Gs.classList.add("hidden"),void(we.visible=!1);
    const n=i[t.type];
    if(!n||!isFinite(n.hardness))return Gs.classList.add("hidden"),void(we.visible=!1);
    const o=Bt(t.x,t.y,t.z);
    o!==Ys&&(Ys=o,qs=0);
    const s=on[sn],a=s?m[s.id]:null,r=n.pickaxe&&"pick"===a?.toolType,d="wood"===n.mat&&"axe"===a?.toolType,c=Tt.has(t.type)&&"shovel"===a?.toolType,l=1+.3*(s?.ench?.eff||0),u=((r||d||c)&&a?.mineSpeed?a.mineSpeed:1)*l;
    if(qs=vt?1:qs+e*u/n.hardness,Gs.classList.remove("hidden"),Ns.style.width=`${Math.min(100,100*qs)}%`,n.cross)we.visible=!1;
    else{
      we.visible=!0,we.position.set(t.x,t.y,t.z);
      const e=Math.min(5,Math.floor(6*qs));
      Me.map!==xe[e]&&(Me.map=xe[e],Me.needsUpdate=!0)
    }Oe<=0&&(Oe=.18,Be(t.x,t.y,t.z,n.base,2)),qs>=1&&(Vt(t.x,t.y,t.z,{
      withSound:!0,broadcast:!0
    }),("log"===t.type||"birch_log"===t.type||"acacia_log"===t.type||"jungle_log"===t.type)&&_unlockAdv("wood"),"diamond"===t.type&&_unlockAdv("diamond"),!vt&&(r||d||c)&&hn(1),vt||("coal"===t.type?oo(2):"iron"===t.type?oo(4):"gold"===t.type||"redstone_ore"===t.type||"quartz_ore"===t.type?oo(5):"diamond"===t.type?oo(10):"obsidian"===t.type&&oo(8)),vt||(("leaves"===t.type||"snow_leaves"===t.type||"acacia_leaves"===t.type||"jungle_leaves"===t.type)?(Math.random()<.18?J.spawn(t.x,t.y,t.z,"sapling",1,fe,m,ge):Math.random()<.18&&J.spawn(t.x,t.y,t.z,"apple",1,fe,m,ge)):"tall_grass"===t.type?Math.random()<.3&&J.spawn(t.x,t.y,t.z,"wheat_seeds",1,fe,m,ge):"wheat_2"===t.type?(J.spawn(t.x,t.y,t.z,"wheat",1,fe,m,ge),J.spawn(t.x,t.y,t.z,"wheat_seeds",Math.random()<.5?2:1,fe,m,ge)):"redstone_ore"===t.type?J.spawn(t.x,t.y,t.z,"redstone_dust",3,fe,m,ge):n.drop&&J.spawn(t.x,t.y,t.z,n.drop,1,fe,m,ge)),vt||(en.hunger=Math.max(0,en.hunger-.15)),no(),qs=0,Ys=null,Gs.classList.add("hidden"),we.visible=!1)
  }(e),function(e,t){
    if(Z)return;
    if(Ia.isP2pGuest){
      const t=Math.min(1,12*e);
      for(const n of os){
        const o=n.pos.x,s=n.pos.z;
        n.pos.lerp(n.targetPos,t);
        const a=Math.hypot(n.pos.x-o,n.pos.z-s);
        if(n.mesh.userData.legs&&n.mesh.userData.legs.length>0)if(a>.003){
          n.walkPhase=(n.walkPhase||0)+11*e;
          const t=.55*Math.sin(n.walkPhase);
          for(let e=0;e<n.mesh.userData.legs.length;e++)n.mesh.userData.legs[e].rotation.x=e%2==0?t:-t
        }else for(const t of n.mesh.userData.legs)t.rotation.x*=Math.max(0,1-10*e);
        n.hurtFlash>0&&(n.hurtFlash=Math.max(0,n.hurtFlash-e),0===n.hurtFlash&&n.mesh.traverse((e=>{
          e.isMesh&&e.material?.emissive&&e.material.emissive.set("#000000")
        }))),n.mesh.userData.hpBar?.visible&&n.mesh.userData.hpBar.lookAt(O.position),n.mesh.position.copy(n.pos),n.mesh.rotation.y=n.targetYaw||0
      }return
    }if(as+=e,as>=(t||"nether"===_dimension?5.5:8.5)){
      as=0;
      const e=os.filter((e=>hs(e.kind))).length,n=os.length-e;
      if("nether"===_dimension){
        if(e<5){
          const r=Math.random();
          ps(r<.68?"blaze":"ghast")
        }
      }else if(t&&e<5){
        const e=Math.random();
        ps(e<.24?"creeper":e<.5?"skeleton":e<.74?"spider":"zombie")
      }else if(!t&&n<6){
        const e=Math.random();
        ps(e<.26?"pig":e<.5?"cow":e<.74?"sheep":e<.88?"wolf":"villager")
      }
    }let _bossMob=null;
    for(let n=os.length-1;n>=0;n--){
      const o=os[n];
      "wither"===o.kind&&(_bossMob=o);
      o.attackCd=Math.max(0,o.attackCd-e);
      const s=en.pos.x-o.pos.x,a=en.pos.z-o.pos.z,i=Math.hypot(s,a);
      if(i>46&&!o.tamed&&"wither"!==o.kind){
        _disposeMob(o.mesh),os.splice(n,1);
        continue
      }if("blaze"===o.kind&&o.mesh.userData.rods){
        const tt=performance.now()*.003;
        o.mesh.userData.rods.forEach((rd,ri)=>{const ang=tt+ri*Math.PI/2;rd.position.set(.52*Math.cos(ang),1.05+.12*Math.sin(2*tt+ri),.52*Math.sin(ang))})
      }if(hs(o.kind)&&vt){
        o.fuseTimer>0&&(o.fuseTimer=0,o.fuseSoundPlayed=!1,o.mesh.scale.set(1,1,1),o.mesh.userData.creeperMat&&o.mesh.userData.creeperMat.color.set("#22c55e")),o.wanderTimer-=e,o.wanderTimer<=0&&(o.wanderTimer=2.5+4*Math.random(),o.wanderAngle=Math.random()*Math.PI*2);
        const t=1*Math.cos(o.wanderAngle),n=1*Math.sin(o.wanderAngle);
        Ts(o,o.pos.x+t*e,o.pos.z+n*e,!0),o.mesh.rotation.y=Math.atan2(-t,-n)
      }else if("wither"===o.kind){
        o.mesh.rotation.y=Math.atan2(-s,-a);
        const ty=en.pos.y+4.2;
        o.pos.y+=(ty-o.pos.y)*Math.min(1,2.2*e),i>8&&(o.pos.x+=s/i*3.4*e,o.pos.z+=a/i*3.4*e),i<32&&o.attackCd<=0&&!en.dead&&(o.attackCd=1.35,_shootFireball(o,6,!0))
      }else if("ghast"===o.kind){
        o.mesh.rotation.y=Math.atan2(-s,-a);
        const ty=en.pos.y+7.5;
        o.pos.y+=(ty-o.pos.y)*Math.min(1,1.4*e),i>14&&i<36&&(o.pos.x+=s/i*2.2*e,o.pos.z+=a/i*2.2*e),i<28&&o.attackCd<=0&&!en.dead&&(o.attackCd=3,_shootFireball(o,5,!0))
      }else if("blaze"===o.kind){
        o.mesh.rotation.y=Math.atan2(-s,-a),i>8&&i<26&&Ts(o,o.pos.x+s/i*2.4*e,o.pos.z+a/i*2.4*e,!1),i<18&&o.attackCd<=0&&!en.dead&&(o.attackCd=2,_shootFireball(o,4,!1))
      }else if("wolf"===o.kind&&o.tamed){
        if(!o.sitting){
          if(i>18)o.pos.set(en.pos.x+1.5,en.pos.y+.2,en.pos.z+1.5);
          else{
            let tgt=_wolfTarget&&os.includes(_wolfTarget)?_wolfTarget:os.find((m2=>hs(m2.kind)&&m2.pos.distanceTo(en.pos)<12));
            if(tgt){
              const dx=tgt.pos.x-o.pos.x,dz=tgt.pos.z-o.pos.z,dd=Math.hypot(dx,dz);
              o.mesh.rotation.y=Math.atan2(-dx,-dz),dd>1.2?Ts(o,o.pos.x+dx/dd*4.4*e,o.pos.z+dz/dd*4.4*e,!1):o.attackCd<=0&&(o.attackCd=.9,tgt.hp-=5,tgt.hurtFlash=.18,Be(tgt.pos.x,tgt.pos.y+.8,tgt.pos.z,"#ef4444",5),w("wolf"),tgt.hp<=0&&ks(tgt))
            }else if(i>2.6){
              Ts(o,o.pos.x+s/i*3.8*e,o.pos.z+a/i*3.8*e,!1),o.mesh.rotation.y=Math.atan2(-s,-a)
            }
          }
        }
      }else if(hs(o.kind))if("creeper"===o.kind)if(i<3.2&&!en.dead){
        o.fuseSoundPlayed||(w("fuse"),o.fuseSoundPlayed=!0),o.fuseTimer+=e;
        const t=Math.floor(10*o.fuseTimer)%2==0;
        o.mesh.userData.creeperMat&&o.mesh.userData.creeperMat.color.set(t?"#ffffff":"#22c55e");
        const n=1+.14*o.fuseTimer;
        if(o.mesh.scale.set(n,1+.06*o.fuseTimer,n),o.fuseTimer>=1.5){
          Ms(o);
          continue
        }
      }else i>5.5&&o.fuseTimer>0&&(o.fuseTimer=0,o.fuseSoundPlayed=!1,o.mesh.scale.set(1,1,1),o.mesh.userData.creeperMat&&o.mesh.userData.creeperMat.color.set("#22c55e")),i>1.2&&i<24&&(Ts(o,o.pos.x+s/i*2.2*e,o.pos.z+a/i*2.2*e,!1),o.mesh.rotation.y=Math.atan2(-s,-a));
      else if("skeleton"===o.kind)i<26&&(o.mesh.rotation.y=Math.atan2(-s,-a),i>9.5||!_hasLOS(o.pos.x,o.pos.y+1.35,o.pos.z,en.pos.x,en.pos.y+1.1,en.pos.z)?Ts(o,o.pos.x+s/i*2.1*e,o.pos.z+a/i*2.1*e,!1):i<14&&o.attackCd<=0&&!en.dead&&(o.attackCd=2.2,gs(o)));
      else if("spider"===o.kind){
        if(i>.85&&i<24){
          Ts(o,o.pos.x+s/i*3.1*e,o.pos.z+a/i*3.1*e,!1),o.mesh.rotation.y=Math.atan2(-s,-a),i<4.2&&i>1.4&&0===o.vy&&Math.random()<.03&&(o.vy=5.8)
        }i<1.35&&Math.abs(en.pos.y-o.pos.y)<1.4&&o.attackCd<=0&&!en.dead&&(o.attackCd=1,io(2,"거미에게 물렸습니다."))
      }else{
        if(i>.8&&i<28){
          const n=t?2.5:1.7;
          Ts(o,o.pos.x+s/i*n*e,o.pos.z+a/i*n*e,!1),o.mesh.rotation.y=Math.atan2(-s,-a)
        }i<1.25&&Math.abs(en.pos.y-o.pos.y)<1.5&&o.attackCd<=0&&!en.dead&&(o.attackCd=1.1,io(3,"좀비에게 당했습니다."))
      }else{
        o.wanderTimer-=e,o.loveTimer>0&&(o.loveTimer=Math.max(0,o.loveTimer-e));
        const t="wheat"===on[sn]?.id;
        if(o.fleeTimer>0){
          o.fleeTimer-=e;
          const t=3.2;
          Ts(o,o.pos.x-s/Math.max(.1,i)*t*e,o.pos.z-a/Math.max(.1,i)*t*e,!1),o.mesh.rotation.y=Math.atan2(s,a)
        }else if(t&&"villager"!==o.kind&&i>1.9&&i<13&&!en.dead){
          const t=1.9;
          Ts(o,o.pos.x+s/i*t*e,o.pos.z+a/i*t*e,!1),o.mesh.rotation.y=Math.atan2(-s,-a)
        }else{
          o.wanderTimer<=0&&(o.wanderTimer=2.5+4*Math.random(),o.wanderAngle=Math.random()*Math.PI*2);
          const t=1.1*Math.cos(o.wanderAngle),n=1.1*Math.sin(o.wanderAngle);
          Ts(o,o.pos.x+t*e,o.pos.z+n*e,!0),o.mesh.rotation.y=Math.atan2(-t,-n)
        }
      }if(("zombie"===o.kind||"skeleton"===o.kind)&&!t&&Is>=.04&&Is<.5&&"precip"!==X.getWeather()){
        const _mx=Math.round(o.pos.x),_mz=Math.round(o.pos.z),_my=Math.round(o.pos.y+1.5);
        if(!jt(_mx,_my,_mz)&&Ut(_mx,_mz)<=_my+1){
          o.burnTimer=(o.burnTimer||0)+e,o.burnFx=(o.burnFx||0)+e,o.burnFx>=.35&&(o.burnFx=0,Be(o.pos.x,o.pos.y+1.2,o.pos.z,"#f97316",2));
          if(o.burnTimer>=1.2){
            o.burnTimer=0,o.hp-=2,o.hurtFlash=.16,o.mesh.traverse((e=>{
              e.isMesh&&e.material?.emissive&&e.material.emissive.set("#ea580c")
            }));
            if(o.hp<=0){
              ks(o);
              continue
            }
          }
        }
      }if("wither"!==o.kind&&"ghast"!==o.kind){
        const r=Xt(Math.round(o.pos.x),o.pos.y+.5,Math.round(o.pos.z))-.5;
        o.vy-=22*e,o.pos.y+=o.vy*e,o.pos.y<=r&&(o.pos.y=r,o.vy=0)
      }o.hurtFlash>0&&(o.hurtFlash=Math.max(0,o.hurtFlash-e),0===o.hurtFlash&&o.mesh.traverse((e=>{
        e.isMesh&&e.material?.emissive&&e.material.emissive.set("#000000")
      }))),o.mesh.userData.hpBar?.visible&&o.mesh.userData.hpBar.lookAt(O.position);
      const d=Math.hypot(o.pos.x-o.mesh.position.x,o.pos.z-o.mesh.position.z);
      if(o.mesh.userData.legs&&o.mesh.userData.legs.length>0)if(d>.004){
        o.walkPhase=(o.walkPhase||0)+11*e;
        const t=.55*Math.sin(o.walkPhase),n=o.mesh.userData.legs;
        for(let e=0;e<n.length;e++)n[e].rotation.x=e%2==0?t:-t
      }else for(const t of o.mesh.userData.legs)t.rotation.x*=Math.max(0,1-10*e);
      o.mesh.position.copy(o.pos)
    }const _bw=document.getElementById("boss-bar-wrap"),_bf=document.getElementById("boss-bar-fill");
    _bw&&(_bossMob?(_bw.classList.remove("hidden"),_bf&&(_bf.style.width=`${Math.max(0,Math.round(_bossMob.hp/_bossMob.maxHp*100))}%`)):_bw.classList.add("hidden"));
    Ia.sendMobsSync(os,performance.now())
  }(e,t),function(e){
    for(let t=ss.length-1;t>=0;t--){
      const n=ss[t];
      if(n.life-=e,n.vel.y-=(n.fromPlayer?9.5:4.5)*e,e>0){
        let _hit=!1;
        for(let s=0;s<2;s++){
          if(n.pos.addScaledVector(n.vel,.5*e),n.fromPlayer){
            let e=null;
            for(const t of os)if(Math.hypot(n.pos.x-t.pos.x,n.pos.z-t.pos.z)<.72&&n.pos.y>=t.pos.y-.1&&n.pos.y<=t.pos.y+1.85){
              e=t;
              break
            }if(e){
              const s=n.damage||9;
              if(w(n.isCrit?"crit":"hit"),Es(e.pos.x,e.pos.y+1.5,e.pos.z,n.isCrit?`CRIT -${s}!`:`-${s}`,Boolean(n.isCrit)),Be(n.pos.x,n.pos.y,n.pos.z,"#ef4444",8),Ia.isP2pGuest)Ia.sendMobHit(e.id,s);
              else{
                if(e.hp-=s,e.hurtFlash=.25,e.mesh.traverse((e=>{
                  e.isMesh&&e.material?.emissive&&e.material.emissive.set("#dc2626")
                })),e.mesh.userData.hpBar){
                  e.mesh.userData.hpBar.visible=!0;
                  const t=Math.max(.01,e.hp/(e.maxHp||14));
                  e.mesh.userData.hpFill.scale.x=t,e.mesh.userData.hpFillMat.color.set(t>.5?"#22c55e":t>.25?"#facc15":"#ef4444")
                }const t=n.vel.x,o=n.vel.z,a=Math.hypot(t,o)||1;
                for(let n=0;n<4;n++)Ts(e,e.pos.x+t/a*.22,e.pos.z+o/a*.22,!1);
                e.vy=4,hs(e.kind)||(e.fleeTimer=3),e.hp<=0&&ks(e)
              }_hit=!0;
              break
            }
          }else if(!en.dead&&Math.hypot(n.pos.x-en.pos.x,n.pos.z-en.pos.z)<.75&&n.pos.y>=en.pos.y&&n.pos.y<=en.pos.y+en.height){
            (!n.fireball||_buffs.fire<=0)&&io(n.damage||3,n.fireball?"화염구에 맞았습니다.":"스켈레톤의 화살에 맞았습니다."),n.explosive&&(w("explode"),Be(n.pos.x,n.pos.y,n.pos.z,"#f97316",14)),_hit=!0;
            break
          }if(Ft(Math.round(n.pos.x),Math.round(n.pos.y),Math.round(n.pos.z))){
            n.explosive&&(w("explode"),Be(n.pos.x,n.pos.y,n.pos.z,"#f97316",12),Vt(Math.round(n.pos.x),Math.round(n.pos.y),Math.round(n.pos.z),{withSound:!1,broadcast:!0})),_hit=!0;
            break
          }
        }if(_hit||n.life<=0){
          K.remove(n.mesh),ss.splice(t,1);
          continue
        }n.mesh.position.copy(n.pos),n.mesh.lookAt(n.pos.clone().add(n.vel))
      }
    }
  }(e),function(e){
    for(let t=ke.length-1;t>=0;t--){
      const n=ke[t];
      if(n.life-=e,n.life<=0){
        K.remove(n.mesh),ke.splice(t,1);
        continue
      }n.vy-=14*e,n.mesh.position.x+=n.vx*e,n.mesh.position.y+=n.vy*e,n.mesh.position.z+=n.vz*e,n.mesh.rotation.x+=6*e,n.mesh.rotation.y+=5*e;
      const o=Math.max(.1,n.life/n.maxLife);
      n.mesh.scale.setScalar(o)
    }
  }(e);
  const n=Z?rt:en.pos.x,s=Z?dt:en.pos.z,r=Z?"plains":b(Math.round(n),Math.round(s),it).biome;
  if(X.update(e,Is,n,s,Z?28:en.pos.y,r),!Z&&!Ia.isP2pGuest&&(ui+=e,ui>=3)){
    ui=0;
    for(let e=0;e<24;e++){
      const e=Math.round(en.pos.x+28*(Math.random()-.5)),t=Math.round(en.pos.z+28*(Math.random()-.5)),n=Xt(e,en.pos.y+6,t),o=Pt(e,n,t),s=Pt(e,n-1,t);
      if("sapling"===o){
        Math.random()<.16&&_growTreeAt(e,n,t)
      }else if("wheat_0"===o||"wheat_1"===o){
        let s=!1;
        for(let o=-3;o<=3&&!s;o++)for(let a=-3;a<=3&&!s;a++)"water"===Pt(e+o,n-1,t+a)&&(s=!0);
        if(Math.random()<(s?.55:.22)){
          const s="wheat_0"===o?"wheat_1":"wheat_2";
          Qe.set(Bt(e,n,t),s),Kt(e,n,t,s),Ia.sendBlockAdd(e,n,t,s)
        }
      }else if("dirt"===s&&!o){
        const a=[Pt(e+1,n-1,t),Pt(e-1,n-1,t),Pt(e,n-1,t+1),Pt(e,n-1,t-1)].find((e=>"grass"===e||"savanna_grass"===e||"jungle_grass"===e));
        a&&Math.random()<.28&&(Qe.set(Bt(e,n-1,t),a),Kt(e,n-1,t,a),Ia.sendBlockAdd(e,n-1,t,a))
      }
    }
  }Z||(J.update(e,en.pos,Xt,Ft,((e,t,n,o,a)=>{
    const s=cn(e,t,n,o);return s&&(w("pickup"),a&&Ia.sendItemPickup(a)),s
  })),Pn.update(e,en.pos.x,en.pos.z,ne,it,ut,os,kt,Lt),function(e,t,n){
    const r=_maxLights();if(0===r||0===_torchCoords.size){
      for(const e of Ue)e.visible=!1;return
    }if(_torchTimer+=_rawDt,_torchTimer<.15)return;_torchTimer=0;const o=[];for(const[a,i,s]of _torchCoords.values()){
      const d=(a-e)**2+(i-t)**2+(s-n)**2;d<=484&&o.push({
        tx:a,ty:i,tz:s,d2:d
      })
    }o.sort(((e,t)=>e.d2-t.d2));for(let e=0;e<Ue.length;e++)e<r&&e<o.length?(Ue[e].position.set(o[e].tx,o[e].ty+.3,o[e].tz),Ue[e].visible=!0):Ue[e].visible=!1
  }(en.pos.x,en.pos.y,en.pos.z)),Ia.updateAvatars(e),Yt(n,s,3);
  for(let t=st.length-1;t>=0;t--){
    const n=st[t];
    if(n.vy+=24*e,n.mesh.position.y-=n.vy*e,n.mesh.position.y<=n.targetY){
      for(;n.targetY<_MAX_Y-1&&Ft(n.x,n.targetY,n.z);)n.targetY++;
      K.remove(n.mesh),Qe.set(Bt(n.x,n.targetY,n.z),n.type),Kt(n.x,n.targetY,n.z,n.type),st.splice(t,1)
    }
  }for(let t=at.length-1;t>=0;t--){
    const n=at[t];
    n.timer-=e;
    const o=Math.floor(10*n.timer)%2==0;
    n.mat.color.set(o?"#ffffff":"#ff6b6b");
    const s=1+.08*(2-Math.max(0,n.timer));
    if(n.mesh.scale.setScalar(s),n.timer<=0){
      K.remove(n.mesh),n.mat.dispose(),at.splice(t,1),w("explode"),Be(n.x,n.y+.5,n.z,"#f97316",22),Be(n.x,n.y+.5,n.z,"#e2e8f0",16);
      for(let e=-3;e<=3;e++)for(let t=-2;t<=3;t++)for(let o=-3;o<=3;o++)e*e+t*t+o*o<=9&&("tnt"===Pt(n.x+e,n.y+t,n.z+o)?Ks(n.x+e,n.y+t,n.z+o,!1,.35+.45*Math.random()):Vt(n.x+e,n.y+t,n.z+o,{
        withSound:!1,broadcast:!1,dropChest:!0
      }));
      const e=Math.hypot(en.pos.x-n.x,en.pos.y-n.y,en.pos.z-n.z);
      if(e<6.5&&!en.dead&&io(Math.max(2,Math.round(14*(1-e/6.8))),"TNT 폭발에 휘말렸습니다."),!Ia.isP2pGuest)for(let e=os.length-1;e>=0;e--){
        const t=os[e];
        Math.hypot(t.pos.x-n.x,t.pos.y-n.y,t.pos.z-n.z)<6.5&&(t.hp-=16,t.hp<=0&&ks(t))
      }
    }
  }(hi++,pi+=_rawDt,pi>=.5&&(_lastFpsVal=Math.round(hi/pi),G&&Sn&&(Sn.textContent=`${_lastFpsVal} FPS`),hi=0,pi=0,_autoLod&&!Z&&(_lastFpsVal<24?(_lowFpsStreak++,_lowFpsStreak>=6&&(_lowFpsStreak=0,"high"===j?Zn("medium"):"medium"===j?Zn("low"):"low"===j?Zn("ultra_low"):D>3&&Q(D-1),ma(`⚡ Auto-LOD: 프레임 보호를 위해 품질(${j})/시야(${D}) 자동 최적화`))):_lowFpsStreak=0))),_debugOn&&(_debugTimer+=_rawDt,_debugTimer>=.25&&(_debugTimer=0,function(){
    const e=document.getElementById("debug-overlay");if(!e)return;const t=Math.round(en.pos.x),n=Math.round(en.pos.y),s=Math.round(en.pos.z),a=(((-ne*180/Math.PI)%360)+360)%360,i=a<45||a>=315?"북(-Z)":a<135?"동(+X)":a<225?"남(+Z)":"서(-X)",r="nether"===_dimension?"nether":b(t,s,it).biome;e.textContent=`Voxel Survival v23.12 | ${_lastFpsVal} FPS (${j}, dpr ${q.getPixelRatio().toFixed(2)}, Auto-LOD:${_autoLod?"ON":"OFF"})\nXYZ: ${en.pos.x.toFixed(1)} / ${en.pos.y.toFixed(1)} / ${en.pos.z.toFixed(1)} | Dim: ${_dimension} | Chunk: ${It(t)}, ${It(s)}\nFacing: ${i} (${Math.round(a)}° / ${Math.round(oe*180/Math.PI)}°) | Biome: ${f[r]||r}\nChunks: ${Je.size} (R=${D}) | Mobs: ${os.length} | Particles: ${ke.length} | Lights: ${Math.min(_maxLights(),_torchCoords.size)} | Storage: ${R.isIndexedDB()?"IndexedDB":"LS"}` 
  }())),T(ue,.001*performance.now(),_atlasRate()),q.render(K,O)
}let hi=0,pi=0;
function _renderKeybinds(){
  const p=document.getElementById("keybinds-panel");
  if(!p)return;
  const labels={forward:"앞으로",back:"뒤로",left:"왼쪽",right:"오른쪽",jump:"점프",sneak:"웅크리기",inv:"가방/제작",offhand:"왼손 교체",drop:"버리기",chat:"채팅"};
  p.innerHTML="";
  for(const[act,lbl]of Object.entries(labels)){
    const row=document.createElement("div");
    row.className="kb-row";
    const isL=_listeningBind===act;
    row.innerHTML=`<span>${lbl}</span><button type="button" class="kb-btn${isL?" listening":""}">${isL?"키 입력...":(_keybinds[act]||_DEFAULT_KEYS[act]).replace(/^Key|^Digit/,"")}</button>`;
    row.querySelector("button").addEventListener("click",(()=>{_listeningBind=isL?null:act,_renderKeybinds()})),p.appendChild(row)
  }
  const rst=document.createElement("button");
  rst.type="button",rst.className="kb-btn",rst.style.gridColumn="1 / -1",rst.textContent="기본 키 초기화",rst.addEventListener("click",(()=>{_keybinds={..._DEFAULT_KEYS},_listeningBind=null,W(),_renderKeybinds(),ma("⌨️ 키 설정을 기본값으로 초기화했습니다.")})),p.appendChild(rst)
}
!function(){
  O.fov=F,Zn(j),Q(D),to(),co(),R.ready((()=>co())),_applyTouchScale(),_renderKeybinds(),_renderAdvPanel(),_initAuthSystem(),vn.value=String(Math.floor(1e4+899999*Math.random()));
  const _al=document.getElementById("pause-autolod");
  _al&&(_al.checked=_autoLod,_al.addEventListener("change",(e=>{_autoLod=Boolean(e.target.checked),W()})));
  const _pv=document.getElementById("pause-pvp");
  _pv&&(_pv.checked=Ia.pvpEnabled,_pv.addEventListener("change",(e=>{
    if(Ia.isServer&&!Ia.isAdmin)return e.target.checked=Ia.pvpEnabled,void ma("⛔ 관리자만 PvP를 변경할 수 있습니다.");
    Ia.isServer?Ia.sendAdminCmd("pvp",{enabled:Boolean(e.target.checked)}):Ia.setPvpEnabled(Boolean(e.target.checked),!0)
  })));
  const _ts=document.getElementById("pause-touch-scale");
  _ts&&_ts.addEventListener("input",(e=>{_touchScale=Number(e.target.value),_applyTouchScale(),W()}));
  document.getElementById("btn-toggle-keybinds")?.addEventListener("click",(()=>{
    document.getElementById("keybinds-panel")?.classList.toggle("hidden"),_renderKeybinds()
  }));
  const e=document.getElementById("menu-emblem-left"),t=document.getElementById("menu-emblem-right");
  e&&(e.innerHTML=Ee("diamond_pick","pixel-icon")),t&&(t.innerHTML=Ee("diamond_sword","pixel-icon"));
  const n=document.getElementById("menu-splash");
  if(n){
    const e=["무한 시드 서바이벌!","16×16 픽셀 아트!","크리퍼 폭발 주의!","P2P 멀티플레이 지원!","TNT 점화 가능!","뼛가루로 숲 만들기!","실시간 태양 그림자!"];
    n.textContent=e[Math.floor(Math.random()*e.length)]
  }document.querySelectorAll(".preset-chip").forEach((e=>{
    e.addEventListener("click",(()=>{
      const t=y(e.dataset.seed||"1001");vn.value=String(t),yn&&(yn.value=e.dataset.name||""),Z&&Jt(t,[]),w("place","wood")
    }))
  })),vn.value="1001",Jt(1001,[]),rn(),Rn.classList.add("hidden"),_n.classList.add("hidden"),Dn.classList.add("hidden"),Vs.classList.add("hidden"),An&&An.classList.add("hidden");
  const o=new URLSearchParams(window.location.search).get("room");
  o&&(Zs.value=o,za());
  const s=document.getElementById("pause-creative");
  s&&s.addEventListener("change",(e=>{
    if(Ia.isServer&&!Ia.isAdmin)return e.target.checked=vt,void ma("⛔ 24시간 서버에서는 관리자만 크리에이티브 모드를 켤 수 있습니다.");
    Ba(e.target.checked)
  }));
  const a=document.getElementById("pause-ambient");
  a&&a.addEventListener("change",(e=>{
    Mt=Boolean(e.target.checked),_refreshAmbient()
  }));
  const i=document.getElementById("btn-close-trade");
  i&&i.addEventListener("click",(()=>{
    ms(),xa(),Ma(),de()
  }));
  const r=document.getElementById("btn-import-world"),d=document.getElementById("input-import-world");
  r&&d&&(r.addEventListener("click",(()=>d.click())),d.addEventListener("change",(async e=>{
    const t=e.target.files?.[0];if(t){
      try{
        const e=JSON.parse(await t.text());R.importWorld(e)?(co(),ma("📂 월드 백업을 성공적으로 불러왔습니다!")):ma("올바른 Voxel Survival 월드 파일(.json)이 아닙니다.")
      }catch{
        ma("월드 파일을 읽는 중 오류가 발생했습니다.")
      }d.value=""
    }
  }))),setInterval(Zt,5e3),setInterval((()=>{
    Z||Ia.isGuest||Sa(!0)
  }),3e4),document.addEventListener("visibilitychange",(()=>{
    if("hidden"===document.visibilityState&&!Z){
      Ia.isServer&&_auth?.mode==="server"&&_auth.token&&Ia.sendPlayerSave(_getMyPlayerSaveData());
      Ia.isGuest||Sa(!0)
    }
  })),window.addEventListener("pagehide",(()=>{
    Ia.isServer&&(_auth?.mode==="server"&&_auth.token&&Ia.sendPlayerSave(_getMyPlayerSaveData()),Ia.disconnect())
  })),mi()
}();
