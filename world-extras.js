export function createSkySystem(t){
  const e=new THREE.Group;
  t.add(e);
  const o={
    topColor:{
      value:new THREE.Color("#2563eb")
    },bottomColor:{
      value:new THREE.Color("#bae6fd")
    }
  },a=new THREE.Mesh(new THREE.SphereGeometry(620,16,12),new THREE.ShaderMaterial({
    uniforms:o,vertexShader:"\n        varying vec3 vWorldPos;\n        void main() {\n          vec4 wp = modelMatrix * vec4(position, 1.0);\n          vWorldPos = position;\n          gl_Position = projectionMatrix * viewMatrix * wp;\n        }\n      ",fragmentShader:"\n        uniform vec3 topColor;\n        uniform vec3 bottomColor;\n        varying vec3 vWorldPos;\n        void main() {\n          float h = clamp(normalize(vWorldPos).y * 1.45, 0.0, 1.0);\n          gl_FragColor = vec4(mix(bottomColor, topColor, pow(h, 0.65)), 1.0);\n        }\n      ",side:THREE.BackSide,depthWrite:!1,fog:!1
  }));
  e.add(a);
  const _dayStops=[
    {t:0,top:new THREE.Color("#3b82f6"),bot:new THREE.Color("#bae6fd"),cld:new THREE.Color("#fff7ed"),co:.82,st:0},
    {t:.08,top:new THREE.Color("#2563eb"),bot:new THREE.Color("#bae6fd"),cld:new THREE.Color("#ffffff"),co:.84,st:0},
    {t:.42,top:new THREE.Color("#2563eb"),bot:new THREE.Color("#bae6fd"),cld:new THREE.Color("#ffffff"),co:.84,st:0},
    {t:.48,top:new THREE.Color("#3b5998"),bot:new THREE.Color("#fdba74"),cld:new THREE.Color("#fed7aa"),co:.76,st:0},
    {t:.53,top:new THREE.Color("#312e81"),bot:new THREE.Color("#f97316"),cld:new THREE.Color("#fb923c"),co:.64,st:.22},
    {t:.58,top:new THREE.Color("#1e1b4b"),bot:new THREE.Color("#4c1d95"),cld:new THREE.Color("#64748b"),co:.44,st:.75},
    {t:.63,top:new THREE.Color("#020617"),bot:new THREE.Color("#0f172a"),cld:new THREE.Color("#334155"),co:.30,st:1},
    {t:.87,top:new THREE.Color("#020617"),bot:new THREE.Color("#0f172a"),cld:new THREE.Color("#334155"),co:.30,st:1},
    {t:.92,top:new THREE.Color("#1e1b4b"),bot:new THREE.Color("#6d28d9"),cld:new THREE.Color("#94a3b8"),co:.46,st:.62},
    {t:.96,top:new THREE.Color("#3730a3"),bot:new THREE.Color("#fb923c"),cld:new THREE.Color("#fdba74"),co:.68,st:.15},
    {t:1,top:new THREE.Color("#3b82f6"),bot:new THREE.Color("#bae6fd"),cld:new THREE.Color("#fff7ed"),co:.82,st:0}
  ],d=new THREE.Mesh(new THREE.BoxGeometry(30,30,30),new THREE.MeshBasicMaterial({
    color:"#fef08a",fog:!1
  })),f=new THREE.Mesh(new THREE.BoxGeometry(22,22,22),new THREE.MeshBasicMaterial({
    color:"#e2e8f0",fog:!1
  }));
  e.add(d,f);
  const h=new Float32Array(660);
  for(let t=0;t<220;t++){
    const e=Math.random()*Math.PI*2,o=Math.random()*Math.PI*.48,a=585;
    h[3*t]=Math.cos(e)*Math.sin(o)*a,h[3*t+1]=Math.cos(o)*a+10,h[3*t+2]=Math.sin(e)*Math.sin(o)*a
  }const p=new THREE.BufferGeometry;
  p.setAttribute("position",new THREE.BufferAttribute(h,3));
  const m=new THREE.PointsMaterial({
    color:"#ffffff",size:3.2,transparent:!0,opacity:0,fog:!1
  }),y=new THREE.Points(p,m);
  e.add(y);
  const M=new THREE.Group,u=new THREE.MeshBasicMaterial({
    color:"#ffffff",transparent:!0,opacity:.78,fog:!0
  }),E=[];
  for(let t=0;t<24;t++){
    const t=6+Math.floor(10*Math.random()),e=4+Math.floor(7*Math.random()),o=new THREE.Mesh(new THREE.BoxGeometry(t,1.3,e),u),a=200*(Math.random()-.5),n=200*(Math.random()-.5),r=112+10*Math.random();
    o.position.set(a,r,n),M.add(o),E.push({
      mesh:o,ox:a,oy:r,oz:n,speed:1.1+.7*Math.random()
    })
  }t.add(M);
  const v=340,w=new Float32Array(1020),g=new Float32Array(v);
  for(let t=0;t<v;t++)w[3*t]=34*(Math.random()-.5),w[3*t+1]=22*Math.random(),w[3*t+2]=34*(Math.random()-.5),g[t]=.8+.4*Math.random();
  const T=new THREE.BufferGeometry;
  T.setAttribute("position",new THREE.BufferAttribute(w,3));
  const b=new THREE.PointsMaterial({
    color:"#93c5fd",size:.22,transparent:!0,opacity:.72,depthWrite:!1
  }),x=new THREE.Points(T,b);
  x.visible=!1,t.add(x);
  const R=new THREE.Color("#475569"),H=new THREE.Color("#94a3b8"),_ntTop=new THREE.Color("#2b0707"),_ntBot=new THREE.Color("#6b1414");
  let S=!1,C=95+75*Math.random(),z=0,_dim="overworld",_cloudsWanted=!0;
  return{
    setDimension(dim){
      _dim="nether"===dim?"nether":"overworld";
      const isN="nether"===_dim;
      d.visible=!isN,f.visible=!isN,y.visible=!isN,M.visible=!isN&&_cloudsWanted,isN&&(x.visible=!1)
    },
    update(t,a,h,p,y=40,w="plains"){
      e.position.set(h,40,p);
      if("nether"===_dim){
        o.topColor.value.copy(_ntTop),o.bottomColor.value.copy(_ntBot),x.visible=!1,M.visible=!1;
        return
      }
      M.visible=_cloudsWanted;
      const _tm=((a%1)+1)%1,P=(_tm-.02)*Math.PI*2,k=560;
      d.position.set(Math.cos(P)*k,Math.sin(P)*k,-28),f.position.set(-Math.cos(P)*k,-Math.sin(P)*k,28);
      let s0=_dayStops[0],s1=_dayStops[1];
      for(let idx=0;idx<_dayStops.length-1;idx++){
        if(_tm>=_dayStops[idx].t&&_tm<=_dayStops[idx+1].t){s0=_dayStops[idx],s1=_dayStops[idx+1];break}
      }
      const rawU=s1.t>s0.t?(_tm-s0.t)/(s1.t-s0.t):0,uT=rawU*rawU*(3-2*rawU);
      o.topColor.value.copy(s0.top).lerp(s1.top,uT);
      o.bottomColor.value.copy(s0.bot).lerp(s1.bot,uT);
      u.color.copy(s0.cld).lerp(s1.cld,uT);
      u.opacity=s0.co+(s1.co-s0.co)*uT;
      m.opacity=.92*(s0.st+(s1.st-s0.st)*uT);
      C-=t,C<=0&&(S=!S,C=S?45+35*Math.random():120+80*Math.random());
      const I="snow"===w||"taiga"===w;
      if(z+=((S&&!("desert"===w)?1:0)-z)*Math.min(1,.8*t),z>.04){
        o.topColor.value.lerp(R,.45*z),o.bottomColor.value.lerp(H,.45*z),x.visible=!0,x.position.set(h,y-4,p),b.color.set(I?"#f8fafc":"#93c5fd"),b.size=I?.34:.22,b.opacity=z*(I?.85:.65);
        const e=I?3.2:16.5,n=I?1.1:.4,r=T.attributes.position;
        for(let o=0;o<v;o++){
          let s=r.array[3*o+1]-e*g[o]*t,l=r.array[3*o]+Math.sin(80*a+o)*n*t;
          s<0&&(s=20+4*Math.random(),l=34*(Math.random()-.5),r.array[3*o+2]=34*(Math.random()-.5)),r.array[3*o]=l,r.array[3*o+1]=s
        }r.needsUpdate=!0
      }else x.visible=!1;
      if(M.visible)for(const e of E)e.ox+=e.speed*t,e.ox>110&&(e.ox-=220),e.mesh.position.set(h+e.ox,e.oy,p+e.oz)
    },setCloudsVisible(t){
      _cloudsWanted=Boolean(t),M.visible="nether"!==_dim&&_cloudsWanted
    },getWeather:()=>"nether"===_dim?"clear":S?"precip":"clear"
  }
}export function createDropSystem(t){
  const e=[],o=new THREE.BoxGeometry(.32,.32,.32),a=new THREE.PlaneGeometry(.38,.38),n=new Map;
  return{
    spawn(r,s,l,i,c,d,f,h,p=null,m=null,g={}){
      if(!f[i]||c<=0)return;
      const y=f[i],M=function(t,e,o,a){
        if("block"===e.kind&&o.get(e.block))return o.get(e.block);
        if(!n.has(t)){
          const e=a?.get(t);
          e?n.set(t,new THREE.MeshLambertMaterial({
            map:e,transparent:!0,alphaTest:.5,side:THREE.DoubleSide
          })):n.set(t,new THREE.MeshLambertMaterial({
            color:"#facc15"
          }))
        }return n.get(t)
      }(i,y,d,h),u=new THREE.Mesh("block"===y.kind?o:a,M);
      u.position.set(r,s+.35,l),t.add(u),e.push({
        id:i,count:c,dur:p,maxDur:m,dropId:g?.dropId||null,pickupDelay:"number"==typeof g?.pickupDelay?g.pickupDelay:.25,mesh:u,pos:new THREE.Vector3(r,s+.35,l),vx:"number"==typeof g?.vx?g.vx:2.4*(Math.random()-.5),vy:"number"==typeof g?.vy?g.vy:3.2+1.4*Math.random(),vz:"number"==typeof g?.vz?g.vz:2.4*(Math.random()-.5),age:0
      })
    },removeById(o){
      if(!o)return;
      for(let a=e.length-1;a>=0;a--)e[a].dropId===o&&(t.remove(e[a].mesh),e.splice(a,1))
    },clear(){
      for(const o of e)t.remove(o.mesh);
      e.length=0
    },update(o,a,n,r,s){
      for(let l=e.length-1;l>=0;l--){
        const i=e[l];
        if(i.age+=o,i.age>90){
          t.remove(i.mesh),e.splice(l,1);
          continue
        }i.vy-=14*o;
        const c=i.pos.x+i.vx*o,d=i.pos.z+i.vz*o,f=Math.round(i.pos.y);
        r(Math.round(c),f,Math.round(i.pos.z))?i.vx=0:i.pos.x=c,r(Math.round(i.pos.x),f,Math.round(d))?i.vz=0:i.pos.z=d;
        const h=n(Math.round(i.pos.x),i.pos.y-1.05,Math.round(i.pos.z))-.28,p=i.pos.y+i.vy*o;
        i.vy>0&&r(Math.round(i.pos.x),Math.round(p+.16),Math.round(i.pos.z))?i.vy=0:i.pos.y=p,i.vx*=.9,i.vz*=.9,i.pos.y<h&&(i.pos.y=h,i.vy=0);
        const m=a.x-i.pos.x,y=a.y+.8-i.pos.y,M=a.z-i.pos.z,u=Math.hypot(m,y,M),g=i.pickupDelay??.25;
        if(i.age>g&&u<2.6){
          const t=Math.min(1,8.5*o);
          i.pos.x+=m*t,i.pos.y+=y*t,i.pos.z+=M*t
        }i.age>g&&u<.95&&s(i.id,i.count,i.dur,i.maxDur,i.dropId)?(t.remove(i.mesh),e.splice(l,1)):(i.mesh.position.set(i.pos.x,i.pos.y+.08*Math.sin(4*i.age),i.pos.z),i.mesh.rotation.y+=2.2*o)
      }
    }
  }
}const t={
  plains:"#4ea832",forest:"#256b2a",desert:"#e2c779",snow:"#e2e8f0",mountain:"#64748b",savanna:"#b89f4b",jungle:"#1d7a36",nether:"#7f1d1d"
};
export function createMinimap(e,o,a){
  if(!e)return{
    update(){}
  };
  const n=e.getContext("2d"),r=e.width,s=r/2,l=document.createElement("canvas");
  l.width=r,l.height=r;
  const i=l.getContext("2d");
  let c=0,d=1/0,f=1/0,h=null;
  return{
    update(e,p,m,y,M,u,E,v=[],w=null){
      if(c+=e,c<.22)return;
      c=0;
      const g=r/4;
      if(M!==h||Math.hypot(p-d,m-f)>=2){
        d=p,f=m,h=M;
        const e=new Int16Array(g*g),n=new Array(g*g);
        for(let t=0;t<g;t++)for(let a=0;a<g;a++){
          const r=Math.round(p+4*(a-g/2+.5)*1),s=Math.round(m+4*(t-g/2+.5)*1),l=o(r,s,M);
          e[t*g+a]=l.h,n[t*g+a]=l.biome
        }for(let o=0;o<g;o++)for(let r=0;r<g;r++){
          const s=o*g+r,l=e[s];
          if(l<a){
            const t=Math.min(1,(a-l)/6);
            i.fillStyle=t>.5?"#1d4ed8":"#3b82f6"
          }else{
            const a=r>0&&o>0?e[(o-1)*g+(r-1)]:l,c=Math.max(-2,Math.min(2,l-a)),d=t[n[s]]||"#4ea832",f=parseInt(d.slice(1,3),16),h=parseInt(d.slice(3,5),16),p=parseInt(d.slice(5,7),16),m=1+.11*c;
            i.fillStyle=`rgb(${Math.min(255,Math.max(0,Math.round(f*m)))},${Math.min(255,Math.max(0,Math.round(h*m)))},${Math.min(255,Math.max(0,Math.round(p*m)))})`
          }i.fillRect(4*r,4*o,4,4)
        }
      }n.drawImage(l,0,0);
      for(const t of E){
        const e=s+(t.pos.x-d)/1,o=s+(t.pos.z-f)/1;
        e<3||e>r-3||o<3||o>r-3||(n.fillStyle="villager"===t.kind?"#10b981":"sheep"===t.kind?"#f8fafc":"pig"===t.kind||"cow"===t.kind?"#f9a8d4":"#ef4444",n.fillRect(e-1.5,o-1.5,3,3))
      }if(Array.isArray(v))for(const t of v){
        let e=(t.x-d)/1,o=(t.z-f)/1;
        const a=Math.hypot(e,o);
        a>s-7&&(e=e/a*(s-7),o=o/a*(s-7)),n.fillStyle="#38bdf8",n.beginPath(),n.moveTo(s+e,s+o-4.5),n.lineTo(s+e+4,s+o),n.lineTo(s+e,s+o+4.5),n.lineTo(s+e-4,s+o),n.closePath(),n.fill(),n.strokeStyle="#0f172a",n.lineWidth=1.2,n.stroke()
      }if(w){
        let t=(w[0]-d)/1,e=(w[2]-f)/1;
        const o=Math.hypot(t,e);
        o>s-7&&(t=t/o*(s-7),e=e/o*(s-7));
        const a=s+t,r=s+e;
        n.strokeStyle="#ef4444",n.lineWidth=2,n.beginPath(),n.moveTo(a-3.5,r-3.5),n.lineTo(a+3.5,r+3.5),n.moveTo(a+3.5,r-3.5),n.lineTo(a-3.5,r+3.5),n.stroke()
      }if(u){
        let t=(u[0]-d)/1,e=(u[2]-f)/1;
        const o=Math.hypot(t,e);
        o>s-7&&(t=t/o*(s-7),e=e/o*(s-7)),n.fillStyle="#facc15",n.beginPath(),n.arc(s+t,s+e,4,0,2*Math.PI),n.fill(),n.strokeStyle="#0f172a",n.lineWidth=1.5,n.stroke()
      }n.save(),n.translate(s,s),n.rotate(-y),n.fillStyle="#ffffff",n.beginPath(),n.moveTo(0,-6),n.lineTo(4.5,5),n.lineTo(0,2.5),n.lineTo(-4.5,5),n.closePath(),n.fill(),n.restore(),n.fillStyle="rgba(15, 23, 42, 0.75)",n.fillRect(s-7,2,14,12),n.fillStyle="#f8fafc",n.font="bold 9px sans-serif",n.textAlign="center",n.fillText("N",s,11)
    }
  }
}const e="voxel-survival-worlds-v13",o="voxel-survival-inf-v7",_IDB_NAME="voxel-survival-db-v1",_IDB_STORE="worlds";
let _idb=null,_idbReady=!1,_cache=null;
const _readyCbs=[];
function _loadLS(){
  let t=[];
  try{
    const o=localStorage.getItem(e);
    o&&(t=JSON.parse(o))
  }catch{}
  Array.isArray(t)||(t=[]);
  try{
    const a=localStorage.getItem(o);
    if(a&&!t.some((t=>"legacy-v7"===t.id))){
      const n=JSON.parse(a);
      n?.sync?.seed&&(t.unshift({
        id:"legacy-v7",name:`기존 월드 (${n.sync.seed})`,seed:n.sync.seed,updatedAt:Date.now(),data:n
      }),localStorage.removeItem(o))
    }
  }catch{}
  return t.sort(((t,e)=>(e.updatedAt||0)-(t.updatedAt||0)))
}
function _openIDB(){
  if("undefined"==typeof indexedDB)return _idbReady=!0,void _readyCbs.splice(0).forEach((f=>f()));
  try{
    const req=indexedDB.open(_IDB_NAME,1);
    req.onupgradeneeded=()=>{
      const db=req.result;
      db.objectStoreNames.contains(_IDB_STORE)||db.createObjectStore(_IDB_STORE,{keyPath:"id"})
    };
    req.onsuccess=()=>{
      _idb=req.result;
      const tx=_idb.transaction(_IDB_STORE,"readonly"),st=tx.objectStore(_IDB_STORE),all=st.getAll();
      all.onsuccess=()=>{
        const rows=Array.isArray(all.result)?all.result:[],ls=_cache||_loadLS(),byId=new Map;
        for(const r of ls)r?.id&&byId.set(r.id,r);
        for(const r of rows)if(r?.id){
          const prev=byId.get(r.id);
          (!prev||(r.updatedAt||0)>=(prev.updatedAt||0))&&byId.set(r.id,r)
        }
        _cache=Array.from(byId.values()).sort(((a,b)=>(b.updatedAt||0)-(a.updatedAt||0)));
        if(ls.length>0&&rows.length<byId.size){
          try{
            const wtx=_idb.transaction(_IDB_STORE,"readwrite"),wst=wtx.objectStore(_IDB_STORE);
            for(const r of _cache)wst.put(r)
          }catch{}
        }
        _idbReady=!0,_readyCbs.splice(0).forEach((f=>f()))
      };
      all.onerror=()=>{_idbReady=!0,_readyCbs.splice(0).forEach((f=>f()))}
    };
    req.onerror=()=>{_idbReady=!0,_readyCbs.splice(0).forEach((f=>f()))}
  }catch{_idbReady=!0,_readyCbs.splice(0).forEach((f=>f()))}
}
_cache=_loadLS(),_openIDB();
export const WorldStore={
  ready(cb){
    if("function"!=typeof cb)return;
    _idbReady?cb():_readyCbs.push(cb)
  },
  isIndexedDB:()=>Boolean(_idb),
  list(){
    return _cache||(_cache=_loadLS()),_cache.slice().sort(((t,e)=>(e.updatedAt||0)-(t.updatedAt||0)))
  },save(t,o,a){
    const n=this.list(),r=t||`w-${Date.now()}`,s={
      id:r,name:(o||`월드 #${a.sync.seed}`).slice(0,24),seed:a.sync.seed,updatedAt:Date.now(),data:a
    },l=n.findIndex((t=>t.id===r));
    l>=0?n[l]=s:n.unshift(s);
    const trimmed=n.slice(0,24);
    _cache=trimmed;
    let saved=!1;
    if(_idb){
      try{
        const tx=_idb.transaction(_IDB_STORE,"readwrite");
        tx.objectStore(_IDB_STORE).put(s),saved=!0
      }catch{}
    }
    try{
      const json=JSON.stringify(trimmed.slice(0,6));
      json.length<3500000&&(localStorage.setItem(e,json),saved=!0)
    }catch{}
    return saved?r:(_idb?r:null)
  },get(t){
    return this.list().find((e=>e.id===t))||null
  },importWorld(t){
    const e=t?.data?.sync?.seed?t.data:t?.sync?.seed?t:null;
    if(!e)return null;
    const o=String(t?.name||`불러온 월드 (${e.sync.seed})`).slice(0,24);
    return this.save(`w-${Date.now()}`,o,e)
  },remove(t){
    _cache=this.list().filter((e=>e.id!==t));
    if(_idb)try{
      const tx=_idb.transaction(_IDB_STORE,"readwrite");
      tx.objectStore(_IDB_STORE).delete(t)
    }catch{}
    try{
      localStorage.setItem(e,JSON.stringify(_cache.slice(0,6))),"legacy-v7"===t&&localStorage.removeItem(o)
    }catch{}
  }
};
