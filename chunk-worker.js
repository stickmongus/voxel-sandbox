const CHUNK_SIZE=16,MAX_Y=128,SEA_LEVEL=40,_wSky=new Uint8Array(16*MAX_Y*16),_wBlk=new Uint8Array(16*MAX_Y*16),_wQ=new Int32Array(16*MAX_Y*16),_gmMax=16*MAX_Y,_gmMask=new Array(_gmMax),_gmAo=new Array(_gmMax),_gmBlk=new Uint8Array(_gmMax),_gmSky=new Uint8Array(_gmMax),_gmBl=new Uint8Array(_gmMax),_gmVis=new Uint8Array(_gmMax),_wtMask=new Uint8Array(256),_wtVis=new Uint8Array(256);
function mixSeed(o,t){
  let e=(0|o)+Math.imul(0|t,2654435769)|0;
  return e=Math.imul(e^e>>>16,2246822507),e=Math.imul(e^e>>>13,3266489909),((e^e>>>16)>>>0)%2147483647||1337
}function hash2(o,t,e){
  let l=Math.imul(o,374761393)+Math.imul(t,668265263)+Math.imul(e,1442695041);
  return l=l^l>>>13|0,l=Math.imul(l,1274126177),((l^l>>>16)>>>0)/4294967295
}function valueNoise2D(o,t,e){
  const l=Math.floor(o),s=Math.floor(t),a=o-l,n=t-s,c=a*a*(3-2*a),r=n*n*(3-2*n),i=hash2(l,s,e),d=hash2(l+1,s,e),f=hash2(l,s+1,e);
  return i+(d-i)*c+(f-i)*r+(i-d-f+hash2(l+1,s+1,e))*c*r
}function fbm2D(o,t,e){
  return.54*valueNoise2D(.014*o,.014*t,mixSeed(e,11))+.3*valueNoise2D(.036*o,.036*t,mixSeed(e,101))+.16*valueNoise2D(.085*o,.085*t,mixSeed(e,211))
}function ridge2D(o,t,e){
  const l=1-Math.abs(2*valueNoise2D(.012*o,.012*t,mixSeed(e,409))-1),s=1-Math.abs(2*valueNoise2D(.032*o,.032*t,mixSeed(e,613))-1);
  return l*l*.72+s*s*.28
}function smoothstep(o,t,e){
  const l=Math.max(0,Math.min(1,(e-o)/(t-o)));
  return l*l*(3-2*l)
}function isCaveAt(o,t,e,l,s=0){
  if(t<3)return!1;
  const a=t>SEA_LEVEL-3;
  if(a){
    if(s<SEA_LEVEL+2||t>s)return!1;
    if(valueNoise2D(.013*o,.013*e,mixSeed(l,2501))<.76)return!1
  }const n=.065*o+2.2*valueNoise2D(.03*o,.03*e,mixSeed(l,1701)),c=.065*e+2.2*valueNoise2D(.03*o,.03*e,mixSeed(l,1801)),r=valueNoise2D(n+.09*t,c-.07*t,mixSeed(l,2101))-.5,i=valueNoise2D(.9*c-.08*t,.9*n+.06*t,mixSeed(l,2309))-.5;
  return r*r+i*i<(a?.018:.0135)
}function getColumnInfo(o,t,e){
  const l=valueNoise2D(.0055*o,.0055*t,mixSeed(e,777)),s=valueNoise2D(.0062*o,.0062*t,mixSeed(e,1999)),a=valueNoise2D(.0075*o,.0075*t,mixSeed(e,303)),n=fbm2D(o,t,e),c=ridge2D(o,t,e),r=smoothstep(.6,.74,l)*(1-smoothstep(.46,.62,s)),i=1-smoothstep(.24,.38,l),d=smoothstep(.48,.72,a)*smoothstep(.4,.76,c)*(1-.75*r),f=1-smoothstep(.2,.38,a),h=(1-smoothstep(.016,.052,Math.abs(valueNoise2D(.0085*o,.0085*t,mixSeed(e,1313))-.5)))*(1-.85*d)*(1-f);
  let x=(SEA_LEVEL+1.5+7.2*(a-.35)+6.5*(n-.45))*(1-r)+(SEA_LEVEL+1.2+3.8*(n-.45))*r;
  x+=d*(11.5+17.5*c),x=x*(1-f)+(SEA_LEVEL-4.5+2.5*n)*f,x-=4.6*h;
  const u=Math.max(8,Math.min(MAX_Y-7,Math.round(x)));
  let _="plains";
  return i>.5?_="snow":r>.5?_="desert":d>.38||u>=SEA_LEVEL+12?_="mountain":l>.58&&s>=.56?_="jungle":l>.54&&s>=.3&&s<.56?_="savanna":s>.5&&(_="forest"),{
    h:u,biome:_
  }
}function getNetherColumnInfo(o,t,e){
  const l=fbm2D(1.3*o,1.3*t,mixSeed(e,9001)),s=valueNoise2D(.025*o,.025*t,mixSeed(e,9103)),a=Math.max(18,Math.min(54,Math.round(28+16*(l-.45)+8*(s-.5)))),n=Math.max(a+16,Math.min(MAX_Y-8,Math.round(92+14*(valueNoise2D(.02*o,.02*t,mixSeed(e,9209))-.5))));
  return{h:a,ceil:n,biome:"nether"}
}
function vertexAO(o,t,e){
  if(o&&t)return.62;
  const l=(o?1:0)+(t?1:0)+(e?1:0);
  return 0===l?1:1===l?.87:2===l?.74:.62
}const localIdx=(o,t,e)=>t<<8|e<<4|o;
self.onmessage=o=>{
  const{
    cx:t,cz:e,seed:l,blockIds:s,idToTiles:a,edits:n,isDistant:c,dimension:_dimRaw
  }=o.data,_dim="nether"===_dimRaw?"nether":"overworld",_isN="nether"===_dim,r=new Uint8Array(16*MAX_Y*16),i=16*t,d=16*e,f=s,h=[],x=[],u=new Int16Array(324),_=new Array(256);
  if(_isN){
    const nr=f.netherrack||f.stone,ss=f.soul_sand||f.dirt,nb=f.nether_brick||f.bricks,qo=f.quartz_ore||nr,lv=f.lava||f.water,gs=f.glowstone||f.torch,nCeil=new Int16Array(324);
    for(let o=-1;o<=16;o++)for(let t=-1;t<=16;t++){
      const e=getNetherColumnInfo(i+o,d+t,l);
      u[18*(o+1)+(t+1)]=e.h,nCeil[18*(o+1)+(t+1)]=e.ceil
    }
    const qSeed=mixSeed(l,9555),sSeed=mixSeed(l,9444);
    for(let o=0;o<16;o++){
      const wx=i+o;
      for(let e=0;e<16;e++){
        const wz=d+e,fh=u[18*(o+1)+(e+1)],ch=nCeil[18*(o+1)+(e+1)];
        r[localIdx(o,0,e)]=f.bedrock,r[localIdx(o,MAX_Y-1,e)]=f.bedrock;
        const isSoul=fh<=27&&valueNoise2D(.06*wx,.06*wz,sSeed)>.58;
        for(let y=1;y<=fh;y++){
          if(!c&&y>6&&y<fh-1&&isCaveAt(wx,y,wz,l+777,fh))continue;
          let blk=isSoul&&y>=fh-2?ss:nr;
          if(blk===nr&&!c&&hash2(29*wx+13*y,19*wz+7*y,qSeed)<.045)blk=qo;
          r[localIdx(o,y,e)]=blk
        }
        if(fh<22)for(let y=fh+1;y<=22;y++)r[localIdx(o,y,e)]=lv;
        for(let y=ch;y<MAX_Y-1;y++){
          let blk=nr;
          !c&&y<=ch+1&&hash2(17*wx+3*y,23*wz-5*y,qSeed)<.022&&(blk=gs);
          r[localIdx(o,y,e)]=blk
        }
        if(!c&&ch>fh+12&&hash2(wx,wz,l+9881)<.006){
          for(let k=1;k<=3&&ch-k>fh+4;k++)r[localIdx(o,ch-k,e)]=gs,k===1&&x.push(`${wx},${ch-k},${wz}`)
        }
      }
    }
    if(!c&&(Math.abs(t)>0||Math.abs(e)>0)&&hash2(t+41,e-29,l+9777)<.075){
      const fy=38;
      for(let px=2;px<=13;px++)for(let pz=2;pz<=13;pz++){
        for(let y=fy;y<=fy+6;y++)r[localIdx(px,y,pz)]=0;
        r[localIdx(px,fy,pz)]=nb;
        const edge=2===px||13===px||2===pz||13===pz,cor=(2===px||13===px)&&(2===pz||13===pz);
        if(cor)for(let y=1;y<fy;y++)0===r[localIdx(px,y,pz)]&&(r[localIdx(px,y,pz)]=nb);
        edge&&(px%2===0||pz%2===0)&&(r[localIdx(px,fy+1,pz)]=nb)
      }
      r[localIdx(7,fy+1,7)]=f.chest,r[localIdx(5,fy+1,5)]=gs,r[localIdx(10,fy+1,10)]=gs,x.push(`${i+5},${fy+1},${d+5}`,`${i+10},${fy+1},${d+10}`),h.push({
        key:`${i+7},${fy+1},${d+7}`,loot:[{id:"blaze_rod",count:3},{id:"gold_ingot",count:5},{id:"diamond",count:2},{id:"quartz",count:8},{id:"golden_apple",count:1}]
      })
    }
  }else{
  for(let o=-1;o<=16;o++)for(let t=-1;t<=16;t++){
    const e=getColumnInfo(i+o,d+t,l);
    u[18*(o+1)+(t+1)]=e.h,o>=0&&o<16&&t>=0&&t<16&&(_[16*o+t]=e.biome)
  }const I=u[171],A=_[136],M=(o,t)=>{
    let e=999,l=-999;
    for(let s=-o;s<=o;s++)for(let o=-t;o<=t;o++){
      const t=u[18*(8+s+1)+(8+o+1)];
      t<e&&(e=t),t>l&&(l=t)
    }return{
      minH:e,maxH:l
    }
  };
  let b=null,w=0;
  const p=hash2(t-31,e+47,l+5555);
  if((Math.abs(t)>0||Math.abs(e)>0)&&p<.048&&I>SEA_LEVEL+1&&I<MAX_Y-12&&("plains"===A||"savanna"===A||"desert"===A)){
    const{
      minH:o,maxH:t
    }=M(7,7);
    o>=SEA_LEVEL+1&&t-o<=4&&(b="village",w=8)
  }const E=hash2(t,e,l+4444);
  if(!b&&(Math.abs(t)>0||Math.abs(e)>0)&&E<.085&&I>SEA_LEVEL+1&&I<MAX_Y-12)if("plains"===A||"forest"===A){
    const{
      minH:o,maxH:t
    }=M(3,3);
    o>=SEA_LEVEL+1&&t-o<=4&&(b="cabin",w=5)
  }else if("desert"===A){
    const{
      minH:o,maxH:t
    }=M(5,5);
    o>=SEA_LEVEL+1&&t-o<=5&&(b="pyramid",w=6)
  }const m=hash2(t+71,e-53,l+6666);
  if(!b&&(Math.abs(t)>0||Math.abs(e)>0)&&m<.065&&I>=SEA_LEVEL-4&&I<=SEA_LEVEL+1){
    const{
      maxH:o
    }=M(4,3);
    o<=SEA_LEVEL+2&&(b="shipwreck",w=5)
  }for(let o=0;o<16;o++){
    const t=i+o;
    for(let e=0;e<16;e++){
      const s=d+e,a=u[18*(o+1)+(e+1)],n=_[16*o+e],i=Math.max(Math.abs(u[18*(o+2)+(e+1)]-a),Math.abs(u[18*o+(e+1)]-a),Math.abs(u[18*(o+1)+(e+2)]-a),Math.abs(u[18*(o+1)+e]-a)),h="mountain"===n&&a>=SEA_LEVEL+9||i>=3,x="desert"===n||a<=SEA_LEVEL+1;
      r[localIdx(o,0,e)]=f.bedrock;
      const I=mixSeed(l,555);
      for(let n=1;n<a;n++){
        if(!c&&isCaveAt(t,n,s,l,a)){
          n<=10&&f.lava&&(r[localIdx(o,n,e)]=f.lava);
          continue
        }let i=n<=16?f.deepslate:f.stone;
        if(!h&&n>=a-3)i=x?f.sand:f.dirt;
        else if(!c){
          const o=hash2(31*t+17*n,23*s+11*n,I);
          n<=14&&o<.036?i=f.diamond:n<=18&&f.redstone_ore&&o>=.036&&o<.058?i=f.redstone_ore:n<=24&&f.gold&&o>=.058&&o<.082?i=f.gold:n<=34&&o<.125?i=f.iron:n<=56&&o<.17&&(i=f.coal)
        }r[localIdx(o,n,e)]=i
      }let A=f.grass;
      h?A=a>=SEA_LEVEL+16?f.snow:f.stone:x?A=f.sand:"snow"===n||a>=SEA_LEVEL+16?A=f.snow:"savanna"===n?A=f.savanna_grass:"jungle"===n&&(A=f.jungle_grass);
      const M=!c&&a>=SEA_LEVEL+2&&isCaveAt(t,a,s,l,a);
      if(M||(r[localIdx(o,a,e)]=A),!M&&a<=SEA_LEVEL+1&&a>=SEA_LEVEL-3&&!h){
        valueNoise2D(.08*t,.08*s,mixSeed(l,3137))>.62&&(r[localIdx(o,a,e)]=f.clay)
      }if(a<SEA_LEVEL)for(let t=a+1;t<=SEA_LEVEL;t++)r[localIdx(o,t,e)]=f.water;
      if(!(b&&Math.abs(o-8)<=w&&Math.abs(e-8)<=w)&&!M&&0!==r[localIdx(o,a,e)]&&a>SEA_LEVEL+1&&!h&&a+1<MAX_Y){
        const d=hash2(t,s,l+999);
        let h=!1;
        if(o>=2&&o<=13&&e>=2&&e<=13&&i<=1&&(Math.abs(t)>3||Math.abs(s)>3))if("desert"===n&&A===f.sand&&d<.012){
          const t=2+(d<.005?1:0);
          for(let l=1;l<=t&&a+l<MAX_Y;l++)r[localIdx(o,a+l,e)]=f.cactus;
          h=!0
        }else if("savanna"===n&&A===f.savanna_grass&&d<.011&&o>=3&&o<=12&&e>=3&&e<=12){
          const n=hash2(t+19,s-5,l+411)<.5?1:-1;
          for(let t=1;t<=3&&a+t<MAX_Y;t++)r[localIdx(o,a+t,e)]=f.acacia_log;
          const c=o+n;
          for(let o=4;o<=5&&a+o<MAX_Y;o++)r[localIdx(c,a+o,e)]=f.acacia_log;
          for(let o=-2;o<=2;o++)for(let t=-2;t<=2;t++){
            if(2===Math.abs(o)&&2===Math.abs(t))continue;
            const l=c+o,s=e+t,n=a+5;
            l>=0&&l<16&&s>=0&&s<16&&n<MAX_Y&&0===r[localIdx(l,n,s)]&&(r[localIdx(l,n,s)]=f.acacia_leaves)
          }if(a+6<MAX_Y)for(let o=-1;o<=1;o++)for(let t=-1;t<=1;t++){
            const l=c+o,s=e+t;
            l>=0&&l<16&&s>=0&&s<16&&0===r[localIdx(l,a+6,s)]&&(r[localIdx(l,a+6,s)]=f.acacia_leaves)
          }h=!0
        }else if("jungle"===n&&A===f.jungle_grass&&d<.044){
          const t=7+(d<.018?3:d<.032?2:0);
          for(let l=1;l<=t&&a+l<MAX_Y;l++)r[localIdx(o,a+l,e)]=f.jungle_log;
          for(let l=-2;l<=2;l++)for(let s=-2;s<=2;s++)for(let n=t-1;n<=t+1;n++){
            if(2===Math.abs(l)&&2===Math.abs(s)&&n!==t)continue;
            if(0===l&&0===s&&n<=t)continue;
            const c=a+n;
            if(c<MAX_Y){
              const t=localIdx(o+l,c,e+s);
              0===r[t]&&(r[t]=f.jungle_leaves)
            }
          }const l=a+t+2;
          if(l<MAX_Y)for(let t=-1;t<=1;t++)for(let s=-1;s<=1;s++){
            const a=localIdx(o+t,l,e+s);
            0===r[a]&&(r[a]=f.jungle_leaves)
          }h=!0
        }else if(A===f.grass||A===f.snow){
          const c="forest"===n?.032:"snow"===n?.015:.008;
          if(d<c){
            const i="forest"===n&&hash2(t+7,s-13,l+333)<.45?f.birch_log:f.log,x=A===f.snow?f.snow_leaves:f.leaves,u=4+(d<.35*c?1:0);
            for(let t=1;t<=u&&a+t<MAX_Y;t++)r[localIdx(o,a+t,e)]=i;
            for(let t=-2;t<=2;t++)for(let l=-2;l<=2;l++)for(let s=u;s<=u+1;s++){
              if(2===Math.abs(t)&&2===Math.abs(l))continue;
              if(0===t&&0===l&&s===u)continue;
              const n=a+s;
              if(n<MAX_Y){
                const s=localIdx(o+t,n,e+l);
                0===r[s]&&(r[s]=x)
              }
            }const _=a+u+2;
            if(_<MAX_Y)for(let t=-1;t<=1;t++)for(let l=-1;l<=1;l++){
              const s=localIdx(o+t,_,e+l);
              0===r[s]&&(r[s]=x)
            }h=!0
          }
        }if(!(c||M||h||A!==f.grass&&A!==f.savanna_grass&&A!==f.jungle_grass||0!==r[localIdx(o,a+1,e)])){
          const c=hash2(5*t+3,7*s-11,l+2222),d="jungle"===n?.28:"savanna"===n?.22:.14,h="jungle"===n?.055:.025;
          if("jungle"===n&&o>=1&&o<=14&&e>=1&&e<=14&&i<=1&&c<.018&&a+2<MAX_Y){
            r[localIdx(o,a+1,e)]=f.jungle_log;
            for(const[t,l,s]of[[0,2,0],[1,1,0],[-1,1,0],[0,1,1],[0,1,-1]]){
              const n=localIdx(o+t,a+l,e+s);
              0===r[n]&&(r[n]=f.jungle_leaves)
            }
          }else("plains"===n||"forest"===n)&&c<.012?r[localIdx(o,a+1,e)]=f.pumpkin:c<h?r[localIdx(o,a+1,e)]=f.flower:c<d&&(r[localIdx(o,a+1,e)]=f.tall_grass)
        }
      }
    }
  }if("village"===b){
    const o=I,t="desert"===A,e="savanna"===A,l=t?f.sand:e?f.savanna_grass:f.grass,s=t?f.sandstone:f.dirt,a=t?f.sandstone:f.gravel||f.stone_bricks,n=t?f.sandstone:f.plank,c=t?f.sandstone:e?f.acacia_log:f.log,u=t?f.stone_slab||f.sandstone:f.wood_slab||f.log;
    for(let t=1;t<=14;t++)for(let e=1;e<=14;e++){
      for(let l=o+1;l<MAX_Y;l++)r[localIdx(t,l,e)]=0;
      for(let l=Math.max(1,o-6);l<o;l++)0!==r[localIdx(t,l,e)]&&r[localIdx(t,l,e)]!==f.water||(r[localIdx(t,l,e)]=s);
      const n=t>=6&&t<=9||e>=6&&e<=9;
      r[localIdx(t,o,e)]=n?a:l
    }for(let t=1;t<=5;t++)for(let e=1;e<=5;e++){
      r[localIdx(t,o,e)]=f.stone_bricks||f.plank;
      const l=1===t||5===t||1===e||5===e,s=!(1!==t&&5!==t||1!==e&&5!==e);
      for(let a=1;a<=3;a++){
        const i=2===a&&(1===e&&3===t||5===e&&3===t||1===t&&3===e);
        let d=0;
        5===t&&3===e&&a<=2?d=1===a?f.door_closed:f.door_top_closed||0:i?d=f.glass:s?d=c:l&&(d=n),r[localIdx(t,o+a,e)]=d
      }r[localIdx(t,o+4,e)]=l?u:c
    }r[localIdx(2,o+1,2)]=f.bookshelf,r[localIdx(2,o+1,3)]=f.chest,r[localIdx(2,o+1,4)]=f.bed_head||f.bed,r[localIdx(3,o+1,4)]=f.bed,r[localIdx(3,o+3,3)]=f.torch,x.push(`${i+3},${o+3},${d+3}`),h.push({
      key:`${i+2},${o+1},${d+3}`,loot:[{
        id:"bread",count:4
      },{
        id:"wheat_seeds",count:8
      },{
        id:"wood_hoe",count:1
      },{
        id:"iron_ingot",count:3
      }]
    });
    for(let e=10;e<=14;e++)for(let l=1;l<=5;l++){
      r[localIdx(e,o,l)]=f.stone_bricks||f.stone;
      const s=10===e||14===e||1===l||5===l,a=!(10!==e&&14!==e||1!==l&&5!==l);
      for(let n=1;n<=3;n++){
        const c=2===n&&(5===l&&12===e||1===l&&12===e);
        let i=0;
        10===e&&3===l&&n<=2?i=1===n?f.door_closed:f.door_top_closed||0:c?i=f.glass:a?i=f.stone_bricks||f.stone:s&&(i=t?f.sandstone:f.bricks||f.plank),r[localIdx(e,o+n,l)]=i
      }r[localIdx(e,o+4,l)]=s?f.stone_slab||f.stone_bricks:f.stone_bricks||f.stone
    }r[localIdx(13,o+1,2)]=f.furnace,r[localIdx(13,o+1,3)]=f.chest,r[localIdx(13,o+1,4)]=f.jack_o_lantern,x.push(`${i+13},${o+1},${d+4}`),h.push({
      key:`${i+13},${o+1},${d+3}`,loot:[{
        id:"coal",count:8
      },{
        id:"iron_ingot",count:4
      },{
        id:"bread",count:3
      },{
        id:"apple",count:4
      }]
    });
    for(let t=1;t<=5;t++)for(let e=10;e<=14;e++){
      1===t||5===t||10===e||14===e?(r[localIdx(t,o,e)]=f.plank,5===t&&12===e||(r[localIdx(t,o+1,e)]=f.fence)):3===t&&12===e?r[localIdx(t,o,e)]=f.water:(r[localIdx(t,o,e)]=f.farmland||f.dirt,r[localIdx(t,o+1,e)]=(t+e)%2==0?f.wheat_2||f.tall_grass:f.wheat_1||f.tall_grass)
    }for(let t=11;t<=13;t++)for(let e=11;e<=13;e++){
      const l=!(11!==t&&13!==t||11!==e&&13!==e);
      12===t&&12===e?(r[localIdx(t,o-1,e)]=f.water,r[localIdx(t,o,e)]=f.water):(r[localIdx(t,o,e)]=f.stone_bricks||f.stone,r[localIdx(t,o+1,e)]=f.stone_bricks||f.stone,l&&(r[localIdx(t,o+2,e)]=f.fence,r[localIdx(t,o+3,e)]=f.fence)),r[localIdx(t,o+4,e)]=u
    }for(const[t,e]of[[6,6],[9,9]])r[localIdx(t,o+1,e)]=f.fence,r[localIdx(t,o+2,e)]=f.fence,r[localIdx(t,o+3,e)]=f.glowstone||f.torch,x.push(`${i+t},${o+3},${d+e}`)
  }else if("cabin"===b){
    const o=I;
    for(let t=-3;t<=3;t++)for(let e=-3;e<=3;e++){
      const l=8+t,s=8+e,a=3===Math.abs(t)||3===Math.abs(e);
      for(let t=o+1;t<MAX_Y;t++)r[localIdx(l,t,s)]=0;
      if(a){
        for(let t=Math.max(1,o-4);t<o;t++)0!==r[localIdx(l,t,s)]&&r[localIdx(l,t,s)]!==f.water||(r[localIdx(l,t,s)]=f.dirt);
        r[localIdx(l,o,s)]=f.grass
      }
    }for(let t=-2;t<=2;t++)for(let e=-2;e<=2;e++){
      const l=8+t,s=8+e;
      for(let t=Math.max(1,o-6);t<o;t++)0!==r[localIdx(l,t,s)]&&r[localIdx(l,t,s)]!==f.water||(r[localIdx(l,t,s)]=f.stone_bricks||f.stone);
      r[localIdx(l,o,s)]=f.plank;
      for(let a=1;a<=3;a++){
        const n=2===Math.abs(t)||2===Math.abs(e),c=2===Math.abs(t)&&2===Math.abs(e),i=2===e&&0===t&&a<=2,d=2===a&&(2===Math.abs(t)&&0===e||-2===e&&0===t);
        let h=0;
        i?h=1===a?f.door_closed:f.door_top_closed||0:d?h=f.glass:c?h=f.log:n&&(h=f.plank),r[localIdx(l,o+a,s)]=h
      }r[localIdx(l,o+4,s)]=(2===Math.abs(t)||2===Math.abs(e))&&f.wood_slab||f.log
    }r[localIdx(7,o+1,7)]=f.bookshelf,r[localIdx(8,o+1,7)]=f.chest,r[localIdx(9,o+1,7)]=f.furnace,r[localIdx(7,o+2,7)]=f.torch,x.push(`${i+8-1},${o+2},${d+8-1}`),h.push({
      key:`${i+8},${o+1},${d+8-1}`,loot:[{
        id:"apple",count:4
      },{
        id:"iron_ingot",count:3
      },{
        id:"coal",count:6
      },{
        id:"torch",count:8
      },{
        id:"wheat_seeds",count:4
      }]
    })
  }else if("pyramid"===b){
    const o=I;
    for(let t=-5;t<=5;t++)for(let e=-5;e<=5;e++){
      const l=8+t,s=8+e,a=5===Math.abs(t)||5===Math.abs(e);
      for(let t=o+1;t<MAX_Y;t++)r[localIdx(l,t,s)]=0;
      if(a){
        for(let t=Math.max(1,o-4);t<o;t++)0!==r[localIdx(l,t,s)]&&r[localIdx(l,t,s)]!==f.water||(r[localIdx(l,t,s)]=f.sandstone);
        r[localIdx(l,o,s)]=f.sand
      }
    }for(let t=-4;t<=4;t++)for(let e=-4;e<=4;e++){
      const l=8+t,s=8+e;
      for(let t=Math.max(1,o-6);t<=o;t++)(t>=o-2||0===r[localIdx(l,t,s)]||r[localIdx(l,t,s)]===f.water)&&(r[localIdx(l,t,s)]=f.sandstone);
      const a=Math.max(Math.abs(t),Math.abs(e));
      for(let n=1;n<=5;n++){
        let c=0;
        e>=2&&0===Math.abs(t)&&n<=2||(1===n&&4===a||2===n&&3===a||3===n&&2===a||4===n&&1===a?c=f.sandstone:5===n&&0===a&&(c=f.torch)),r[localIdx(l,o+n,s)]=c
      }
    }for(const[t,e]of[[-2,-2],[2,-2],[-2,2],[2,2]])r[localIdx(8+t,o+1,8+e)]=f.sandstone,r[localIdx(8+t,o+2,8+e)]=f.torch,x.push(`${i+8+t},${o+2},${d+8+e}`);
    o>=4&&(r[localIdx(8,o-1,8)]=f.tnt,r[localIdx(9,o-1,8)]=f.tnt),r[localIdx(8,o+1,8)]=f.chest,x.push(`${i+8},${o+5},${d+8}`),h.push({
      key:`${i+8},${o+1},${d+8}`,loot:[{
        id:"diamond",count:2
      },{
        id:"iron_ingot",count:5
      },{
        id:"arrow",count:12
      },{
        id:"cooked_meat",count:3
      }]
    })
  }else if("shipwreck"===b){
    const o=I,t=Math.max(o+1,SEA_LEVEL-1);
    for(let o=-4;o<=4;o++){
      const e=Math.abs(o)>=4?0:Math.abs(o)>=3?1:2;
      for(let l=-e;l<=e;l++){
        const s=8+o,a=8+l;
        for(let o=t+1;o<=Math.min(MAX_Y-1,t+8);o++)r[localIdx(s,o,a)]=0;
        const n=Math.abs(l)===e||4===Math.abs(o);
        r[localIdx(s,t-1,a)]=f.log,r[localIdx(s,t,a)]=n?f.log:f.plank,r[localIdx(s,t+1,a)]=n?f.plank:0
      }
    }for(let o=1;o<=6&&t+o<MAX_Y;o++)r[localIdx(8,t+o,8)]=f.log;
    t+5<MAX_Y&&(r[localIdx(8,t+4,7)]=f.snow,r[localIdx(8,t+4,9)]=f.snow,r[localIdx(8,t+5,7)]=f.snow),r[localIdx(6,t+1,8)]=f.chest,r[localIdx(10,t+2,8)]=f.torch,x.push(`${i+8+2},${t+2},${d+8}`),h.push({
      key:`${i+8-2},${t+1},${d+8}`,loot:[{
        id:"iron_ingot",count:4
      },{
        id:"diamond",count:1
      },{
        id:"bucket",count:1
      },{
        id:"arrow",count:8
      },{
        id:"apple",count:4
      }]
    })
  }const g=hash2(t-37,e+91,l+7777);
  if(!c&&(Math.abs(t)>0||Math.abs(e)>0)&&g<.085){
    const o=22,{
      minH:t
    }=M(6,6);
    if(t>=o+5){
      for(let t=1;t<=14;t++){
        for(let e=-1;e<=1;e++){
          const l=7+e;
          0===r[localIdx(t,o-1,l)]&&(r[localIdx(t,o-1,l)]=f.plank);
          for(let e=0;e<=2;e++)r[localIdx(t,o+e,l)]=0
        }
      }for(let t=2;t<=13;t++)for(let e=-1;e<=1;e++){
        const l=7+e;
        0===r[localIdx(l,o-1,t)]&&(r[localIdx(l,o-1,t)]=f.plank);
        for(let e=0;e<=2;e++)r[localIdx(l,o+e,t)]=0
      }for(const t of[3,13])r[localIdx(t,o,6)]=f.log,r[localIdx(t,o+1,6)]=f.log,r[localIdx(t,o,8)]=f.log,r[localIdx(t,o+1,8)]=f.log,r[localIdx(t,o+2,6)]=f.plank,r[localIdx(t,o+2,7)]=f.plank,r[localIdx(t,o+2,8)]=f.plank,3===t&&(r[localIdx(t,o+1,7)]=f.torch,x.push(`${i+t},${o+1},${d+7}`));
      r[localIdx(7,o,3)]=f.chest,h.push({
        key:`${i+7},${o},${d+3}`,loot:[{
          id:"iron_ingot",count:3
        },{
          id:"coal",count:8
        },{
          id:"torch",count:8
        },{
          id:"arrow",count:8
        },{
          id:"diamond",count:1
        }]
      })
    }
  }
  }if(Array.isArray(n))for(let o=0;o<n.length;o++){
    const[t,e,l,s]=n[o];
    t>=0&&t<16&&l>=0&&l<16&&e>=0&&e<MAX_Y&&(r[localIdx(t,e,l)]=s)
  }const _actT=x.filter((o=>{
    const[t,e,l]=o.split(",").map(Number),s=t-i,a=l-d;if(s<0||s>=16||a<0||a>=16||e<0||e>=MAX_Y)return!1;const n=r[localIdx(s,e,a)];return n===f.torch||n===f.lantern||n===f.glowstone||n===f.jack_o_lantern
  })),_actC=h.filter((o=>{
    const[t,e,l]=o.key.split(",").map(Number),s=t-i,a=l-d;return s>=0&&s<16&&a>=0&&a<16&&e>=0&&e<MAX_Y&&r[localIdx(s,e,a)]===f.chest
  }));
  const v=f.water,L=f.lava||0,S=f.glass,k=f.torch,_LAN=f.lantern||0,_SAP=f.sapling||0,_RLON=f.redstone_lamp_on||0,_LEV=f.lever||0,_LEVON=f.lever_on||0,_PP=f.pressure_plate||0,_RW=f.redstone_wire||0,_BS=f.brewing_stand||0,_BCN=f.beacon||0,$=f.bed,X=f.bed_head,Y=f.chest,y=f.tall_grass,V=f.flower,O=f.wheat_0,D=f.wheat_1,j=f.wheat_2,N=f.ladder,F=f.fence,H=f.enchant_table||0,U=f.fence_gate_closed||0,C=f.fence_gate_open||0,T=f.rail||0,z=f.sign||0,q=f.nether_portal||0,B=f.door_closed,K=f.door_open,Z=f.door_top_closed,G=f.door_top_open,J=f.glowstone,P=f.jack_o_lantern,Q=f.wood_slab,R=f.stone_slab,W=f.wood_stairs,oo=f.stone_stairs,to=o=>o===y||o===V||o===O||o===D||o===j||_SAP&&o===_SAP,eo=o=>o===k||_LAN&&o===_LAN||_LEV&&o===_LEV||_LEVON&&o===_LEVON||_PP&&o===_PP||_RW&&o===_RW||_BS&&o===_BS||o===$||o===X||o===Y||o===N||o===F||o===B||o===K||o===Z||o===G||o===Q||o===R||o===W||o===oo||H&&o===H||U&&o===U||C&&o===C||T&&o===T||z&&o===z,lo=o=>o===f.leaves||o===f.snow_leaves||o===f.acacia_leaves||o===f.jungle_leaves,so=o=>0!==o&&o!==v&&o!==L&&o!==q&&o!==S&&!to(o)&&!eo(o),ao=_wSky,no=_wBlk;
  ao.fill(0),no.fill(0);
  if(c)ao.fill(_isN?8:15);
  else{
    const o=_wQ;
    let t=0,e=0,l=0;
    if(_isN){
      ao.fill(7)
    }else{
    for(let o=0;o<16;o++)for(let t=0;t<16;t++){
      let e=15;
      for(let s=MAX_Y-1;s>=0;s--){
        const a=localIdx(t,s,o),n=r[a];
        so(n)?(s>l&&(l=s),lo(n)?(e=e>3?e-3:0,ao[a]=e):e=0):n===v?(s>l&&(l=s),e=e>2?e-2:0,ao[a]=e):ao[a]=e
      }
    }const s=Math.min(MAX_Y-1,l+1);
    for(let t=0;t<=s;t++)for(let l=0;l<16;l++)for(let s=0;s<16;s++){
      const a=localIdx(s,t,l),n=ao[a];
      if(n<=1)continue;
      const c=n-1;
      (s>0&&ao[a-1]<c&&!so(r[a-1])||s<15&&ao[a+1]<c&&!so(r[a+1])||l>0&&ao[a-16]<c&&!so(r[a-16])||l<15&&ao[a+16]<c&&!so(r[a+16])||t>0&&ao[a-256]<c&&!so(r[a-256]))&&(o[e++]=a)
    }const a=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
    for(;t<e;){
      const l=o[t++],s=ao[l];
      if(s<=1)continue;
      const n=15&l,c=l>>4&15,i=l>>8,d=s-1;
      for(let t=0;t<6;t++){
        const l=n+a[t][0],s=i+a[t][1],f=c+a[t][2];
        if(l<0||l>15||f<0||f>15||s<0||s>=MAX_Y)continue;
        const h=localIdx(l,s,f);
        ao[h]<d&&!so(r[h])&&(ao[h]=d,o[e++]=h)
      }
    }}t=0,e=0;
    const _dirs=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
    for(let t=0;t<MAX_Y;t++)for(let l=0;l<16;l++)for(let s=0;s<16;s++){
      const a=localIdx(s,t,l),n=r[a];
      (n===k||_LAN&&n===_LAN||_RLON&&n===_RLON||_BCN&&n===_BCN||n===J||n===P||L&&n===L||q&&n===q||H&&n===H)&&(no[a]=15,o[e++]=a)
    }for(;t<e;){
      const l=o[t++],s=no[l];
      if(s<=1)continue;
      const n=15&l,c=l>>4&15,i=l>>8,d=s-1;
      for(let t=0;t<6;t++){
        const l=n+_dirs[t][0],s=i+_dirs[t][1],f=c+_dirs[t][2];
        if(l<0||l>15||f<0||f>15||s<0||s>=MAX_Y)continue;
        const h=localIdx(l,s,f);
        no[h]<d&&!so(r[h])&&(no[h]=d,o[e++]=h)
      }
    }
  }const co=(o,t,e)=>{
    if(t>=MAX_Y)return[15,0];
    if(t<0)return[0,0];
    let l=o-i,s=e-d;
    l<0?l=0:l>15&&(l=15),s<0?s=0:s>15&&(s=15);
    const a=localIdx(l,t,s);
    return[ao[a],no[a]]
  },ro=(o,t,e,l,s)=>{
    if(s)return[1.16,1.1,.96];
    const a=.24+o/15*.76,n=t/15;
    return[Math.min(1.14,Math.max(a,1.12*n))*e*l,Math.min(1.08,Math.max(a,.96*n))*e*l,Math.min(1.02,Math.max(a,.72*n))*e*l]
  },io=(o,t,e)=>{
    if(t<0)return f.bedrock;
    if(t>=MAX_Y)return 0;
    const s=o-i,a=e-d;
    if(s>=0&&s<16&&a>=0&&a<16)return r[localIdx(s,t,a)];
    if(s>=-1&&s<=16&&a>=-1&&a<=16){
      const n=u[18*(s+1)+(a+1)];
      if(_isN)return 0===t||t===MAX_Y-1?f.bedrock:t<=n?f.netherrack||f.stone:t<=22?L:t>=96?f.netherrack||f.stone:0;
      return 0===t?f.bedrock:t<n?!c&&isCaveAt(o,t,e,l,n)?0:f.stone:t===n?!c&&n>=SEA_LEVEL+2&&isCaveAt(o,t,e,l,n)?0:f.stone:t<=SEA_LEVEL?v:0
    }return 0
  },fo=(o,t,e)=>so(io(o,t,e)),ho=[],xo=[],uo=[],_o=[],Io=[],Ao=[],Mo=[],bo=[],wo=[],po=[],Eo=[],mo=[],go=[],vo=[],Lo=[],So=[],ko=.0012,$o=1/8,Xo=1/16,Yo=(o,t,e,l,s,a,n,c,r,i,d,f,h,x=15,u=0)=>{
    const _=(7&i)*$o+ko,I=1-((i>>3)+1)*Xo+ko,A=ho.length/3,M=[o,t,e,l],b=[[0,0],[c,0],[c,r],[0,r]];
    for(let o=0;o<4;o++){
      ho.push(M[o][0],M[o][1],M[o][2]),xo.push(s,a,n),uo.push(b[o][0],b[o][1]),_o.push(_,I,.1226,.0601);
      const t=ro(x,u,f,d[o],h);
      Io.push(t[0],t[1],t[2])
    }d[0]+d[2]>d[1]+d[3]?Ao.push(A,A+1,A+2,A,A+2,A+3):Ao.push(A+1,A+2,A+3,A+1,A+3,A)
  },yo=[{
    dir:[0,1,0],shade:1,slot:0,slices:MAX_Y,w:16,h:16
  },{
    dir:[0,-1,0],shade:.58,slot:1,slices:MAX_Y,w:16,h:16
  },{
    dir:[1,0,0],shade:.78,slot:2,slices:16,w:16,h:MAX_Y
  },{
    dir:[-1,0,0],shade:.78,slot:2,slices:16,w:16,h:MAX_Y
  },{
    dir:[0,0,1],shade:.86,slot:3,slices:16,w:16,h:MAX_Y
  },{
    dir:[0,0,-1],shade:.86,slot:2,slices:16,w:16,h:MAX_Y
  }];
  for(const o of yo){
    const[t,e,l]=o.dir,sz=o.w*o.h,s=_gmMask,n=_gmAo,c=_gmBlk,f=_gmSky,h=_gmBl;
    for(let x=0;x<o.slices;x++){
      s.fill(null,0,sz);
      for(let a=0;a<o.h;a++)for(let u=0;u<o.w;u++){
        let _,I,A;
        0!==e?(_=u,I=x,A=a):0!==t?(_=x,I=a,A=u):(_=u,I=a,A=x);
        const M=r[localIdx(_,I,A)];
        if(!so(M))continue;
        const b=i+_,w=d+A,p=io(b+t,I+e,w+l);
        if(so(p))continue;
        const E=a*o.w+u;
        c[E]=M;
        let m=1,g=1,v=1,L=1;
        M!==k&&(e>0?(m=vertexAO(fo(b-1,I+1,w),fo(b,I+1,w+1),fo(b-1,I+1,w+1)),g=vertexAO(fo(b+1,I+1,w),fo(b,I+1,w+1),fo(b+1,I+1,w+1)),v=vertexAO(fo(b+1,I+1,w),fo(b,I+1,w-1),fo(b+1,I+1,w-1)),L=vertexAO(fo(b-1,I+1,w),fo(b,I+1,w-1),fo(b-1,I+1,w-1))):e<0?(m=vertexAO(fo(b-1,I-1,w),fo(b,I-1,w-1),fo(b-1,I-1,w-1)),g=vertexAO(fo(b+1,I-1,w),fo(b,I-1,w-1),fo(b+1,I-1,w-1)),v=vertexAO(fo(b+1,I-1,w),fo(b,I-1,w+1),fo(b+1,I-1,w+1)),L=vertexAO(fo(b-1,I-1,w),fo(b,I-1,w+1),fo(b-1,I-1,w+1))):t>0?(m=vertexAO(fo(b+1,I-1,w),fo(b+1,I,w+1),fo(b+1,I-1,w+1)),g=vertexAO(fo(b+1,I-1,w),fo(b+1,I,w-1),fo(b+1,I-1,w-1)),v=vertexAO(fo(b+1,I+1,w),fo(b+1,I,w-1),fo(b+1,I+1,w-1)),L=vertexAO(fo(b+1,I+1,w),fo(b+1,I,w+1),fo(b+1,I+1,w+1))):t<0?(m=vertexAO(fo(b-1,I-1,w),fo(b-1,I,w-1),fo(b-1,I-1,w-1)),g=vertexAO(fo(b-1,I-1,w),fo(b-1,I,w+1),fo(b-1,I-1,w+1)),v=vertexAO(fo(b-1,I+1,w),fo(b-1,I,w+1),fo(b-1,I+1,w+1)),L=vertexAO(fo(b-1,I+1,w),fo(b-1,I,w-1),fo(b-1,I+1,w-1))):l>0?(m=vertexAO(fo(b-1,I,w+1),fo(b,I-1,w+1),fo(b-1,I-1,w+1)),g=vertexAO(fo(b+1,I,w+1),fo(b,I-1,w+1),fo(b+1,I-1,w+1)),v=vertexAO(fo(b+1,I,w+1),fo(b,I+1,w+1),fo(b+1,I+1,w+1)),L=vertexAO(fo(b-1,I,w+1),fo(b,I+1,w+1),fo(b-1,I+1,w+1))):(m=vertexAO(fo(b+1,I,w-1),fo(b,I-1,w-1),fo(b+1,I-1,w-1)),g=vertexAO(fo(b-1,I,w-1),fo(b,I-1,w-1),fo(b-1,I-1,w-1)),v=vertexAO(fo(b-1,I,w-1),fo(b,I+1,w-1),fo(b-1,I+1,w-1)),L=vertexAO(fo(b+1,I,w-1),fo(b,I+1,w-1),fo(b+1,I+1,w-1))));
        const[S,$]=co(b+t,I+e,w+l);
        f[E]=S,h[E]=$;
        const X=m===g&&m===v&&m===L;
        n[E]=[m,g,v,L];
        const Y=S>>1<<3|$>>1;
        s[E]=X?1e4*M+100*Y+Math.round(100*m):-(E+1)
      }const u=_gmVis;
      u.fill(0,0,sz);
      for(let r=0;r<o.h;r++)for(let _=0;_<o.w;_++){
        const I=r*o.w+_,A=s[I];
        if(null===A||u[I])continue;
        let M=1,b=1;
        if(A>0){
          for(;_+M<o.w&&!u[r*o.w+_+M]&&s[r*o.w+_+M]===A;)M++;
          o:for(;r+b<o.h;){
            for(let t=0;t<M;t++)if(u[(r+b)*o.w+_+t]||s[(r+b)*o.w+_+t]!==A)break o;
            b++
          }
        }for(let t=0;t<b;t++)for(let e=0;e<M;e++)u[(r+t)*o.w+_+e]=1;
        const w=c[I],p=a[w][o.slot],E=n[I],m=w===k||w===J||w===P||_RLON&&w===_RLON||_BCN&&w===_BCN,g=f[I],v=h[I];
        if(e>0){
          const t=i+_,e=d+r,l=x+.5;
          Yo([t-.5,l,e+b-.5],[t+M-.5,l,e+b-.5],[t+M-.5,l,e-.5],[t-.5,l,e-.5],0,1,0,M,b,p,E,o.shade,m,g,v)
        }else if(e<0){
          const t=i+_,e=d+r,l=x-.5;
          Yo([t-.5,l,e-.5],[t+M-.5,l,e-.5],[t+M-.5,l,e+b-.5],[t-.5,l,e+b-.5],0,-1,0,M,b,p,E,o.shade,m,g,v)
        }else if(t>0){
          const t=i+x+.5,e=d+_;
          Yo([t,r-.5,e+M-.5],[t,r-.5,e-.5],[t,r+b-.5,e-.5],[t,r+b-.5,e+M-.5],1,0,0,M,b,p,E,o.shade,m,g,v)
        }else if(t<0){
          const t=i+x-.5,e=d+_;
          Yo([t,r-.5,e-.5],[t,r-.5,e+M-.5],[t,r+b-.5,e+M-.5],[t,r+b-.5,e-.5],-1,0,0,M,b,p,E,o.shade,m,g,v)
        }else if(l>0){
          const t=i+_,e=d+x+.5;
          Yo([t-.5,r-.5,e],[t+M-.5,r-.5,e],[t+M-.5,r+b-.5,e],[t-.5,r+b-.5,e],0,0,1,M,b,p,E,o.shade,m,g,v)
        }else{
          const t=i+_,e=d+x-.5;
          Yo([t+M-.5,r-.5,e],[t-.5,r-.5,e],[t-.5,r+b-.5,e],[t+M-.5,r+b-.5,e],0,0,-1,M,b,p,E,o.shade,m,g,v)
        }
      }
    }
  }const Vo=(o,t,e,l,s,a,n,c,r,i)=>{
    const[d,f,h,x,u]=o,_=7&r,I=r>>3,A=_*$o+ko,M=(_+1)*$o-ko,b=1-I*Xo-ko,w=1-(I+1)*Xo+ko,p=d.length/3,E=[t,e,l,s],m=[[A,w],[M,w],[M,b],[A,b]];
    for(let o=0;o<4;o++)d.push(E[o][0],E[o][1],E[o][2]),f.push(a,n,c),h.push(m[o][0],m[o][1]),x.push(i,i,i);
    u.push(p,p+1,p+2,p,p+2,p+3)
  },Oo=[Mo,bo,wo,po,Eo],Do=[mo,go,vo,Lo,So];
  for(let o=0;o<MAX_Y;o++)for(let t=0;t<16;t++){
    const e=d+t;
    for(let l=0;l<16;l++){
      const s=r[localIdx(l,o,t)];
      if(0===s||so(s))continue;
      const n=i+l,c=a[s][0],d=ao[localIdx(l,o,t)],f=no[localIdx(l,o,t)],h=(o,t,e,l,s,a,n,c,r,i,h=1)=>{
        const x=[{
          pts:[[o,s,a],[l,s,a],[l,s,e],[o,s,e]],n:[0,1,0],t:n,s:1
        },{
          pts:[[o,t,e],[l,t,e],[l,t,a],[o,t,a]],n:[0,-1,0],t:c,s:.65
        },{
          pts:[[l,t,a],[l,t,e],[l,s,e],[l,s,a]],n:[1,0,0],t:r,s:.82
        },{
          pts:[[o,t,e],[o,t,a],[o,s,a],[o,s,e]],n:[-1,0,0],t:r,s:.82
        },{
          pts:[[o,t,a],[l,t,a],[l,s,a],[o,s,a]],n:[0,0,1],t:i,s:.9
        },{
          pts:[[l,t,e],[o,t,e],[o,s,e],[l,s,e]],n:[0,0,-1],t:r,s:.86
        }];
        for(const o of x)Yo(o.pts[0],o.pts[1],o.pts[2],o.pts[3],o.n[0],o.n[1],o.n[2],1,1,o.t,[1,1,1,1],o.s*h,h>1.05,d,f)
      };
      if(s===k){
        const t=fo(n,o-1,e),l=!t&&fo(n,o,e-1),s=!t&&!l&&fo(n,o,e+1),a=!t&&!l&&!s&&fo(n-1,o,e),c=!t&&!l&&!s&&!a&&fo(n+1,o,e);
        l?(h(n-.07,o-.22,e-.48,n+.07,o+.04,e-.3,9,9,8,8,1),h(n-.07,o+.02,e-.36,n+.07,o+.24,e-.18,9,9,8,8,1),h(n-.1,o+.22,e-.26,n+.1,o+.42,e-.06,19,19,19,19,1.25)):s?(h(n-.07,o-.22,e+.3,n+.07,o+.04,e+.48,9,9,8,8,1),h(n-.07,o+.02,e+.18,n+.07,o+.24,e+.36,9,9,8,8,1),h(n-.1,o+.22,e+.06,n+.1,o+.42,e+.26,19,19,19,19,1.25)):a?(h(n-.48,o-.22,e-.07,n-.3,o+.04,e+.07,9,9,8,8,1),h(n-.36,o+.02,e-.07,n-.18,o+.24,e+.07,9,9,8,8,1),h(n-.26,o+.22,e-.1,n-.06,o+.42,e+.1,19,19,19,19,1.25)):c?(h(n+.3,o-.22,e-.07,n+.48,o+.04,e+.07,9,9,8,8,1),h(n+.18,o+.02,e-.07,n+.36,o+.24,e+.07,9,9,8,8,1),h(n+.06,o+.22,e-.1,n+.26,o+.42,e+.1,19,19,19,19,1.25)):(h(n-.08,o-.5,e-.08,n+.08,o+.14,e+.08,9,9,8,8,1),h(n-.11,o+.14,e-.11,n+.11,o+.34,e+.11,19,19,19,19,1.25))
      }else if(s===$||s===X){
        const t=s===X,l=t?$:X;
        let a=0,c=0,r=!1;
        if(io(n+1,o,e)===l?(a=t?-1:1,r=!0):io(n-1,o,e)===l?(a=t?1:-1,r=!0):io(n,o,e+1)===l?(c=t?-1:1,r=!0):io(n,o,e-1)===l&&(c=t?1:-1,r=!0),r){
          h(n+(1===a?t?-.5:-.46:-1===a?t?-.46:-.5:-.46),o-.28,e+(1===c?t?-.5:-.46:-1===c?t?-.46:-.5:-.46),n+(1===a?t?.46:.5:-1===a&&t?.5:.46),o-.14,e+(1===c?t?.46:.5:-1===c&&t?.5:.46),14,14,14,14,.96),t?1===a?(h(n+.32,o-.5,e-.46,n+.46,o-.28,e-.32,8,8,8,8,.92),h(n+.32,o-.5,e+.32,n+.46,o-.28,e+.46,8,8,8,8,.92),h(n+.36,o-.14,e-.46,n+.46,o+.36,e+.46,8,8,8,8,.95),h(n-.5,o-.14,e-.45,n-.08,o+.08,e+.45,24,25,25,25,1),h(n-.08,o-.14,e-.45,n+.36,o+.08,e+.45,16,16,16,16,.98),h(n+.02,o+.08,e-.36,n+.34,o+.21,e+.36,16,16,16,16,1)):-1===a?(h(n-.46,o-.5,e-.46,n-.32,o-.28,e-.32,8,8,8,8,.92),h(n-.46,o-.5,e+.32,n-.32,o-.28,e+.46,8,8,8,8,.92),h(n-.46,o-.14,e-.46,n-.36,o+.36,e+.46,8,8,8,8,.95),h(n+.08,o-.14,e-.45,n+.5,o+.08,e+.45,24,25,25,25,1),h(n-.36,o-.14,e-.45,n+.08,o+.08,e+.45,16,16,16,16,.98),h(n-.34,o+.08,e-.36,n-.02,o+.21,e+.36,16,16,16,16,1)):1===c?(h(n-.46,o-.5,e+.32,n-.32,o-.28,e+.46,8,8,8,8,.92),h(n+.32,o-.5,e+.32,n+.46,o-.28,e+.46,8,8,8,8,.92),h(n-.46,o-.14,e+.36,n+.46,o+.36,e+.46,8,8,8,8,.95),h(n-.45,o-.14,e-.5,n+.45,o+.08,e-.08,24,25,25,25,1),h(n-.45,o-.14,e-.08,n+.45,o+.08,e+.36,16,16,16,16,.98),h(n-.36,o+.08,e+.02,n+.36,o+.21,e+.34,16,16,16,16,1)):(h(n-.46,o-.5,e-.46,n-.32,o-.28,e-.32,8,8,8,8,.92),h(n+.32,o-.5,e-.46,n+.46,o-.28,e-.32,8,8,8,8,.92),h(n-.46,o-.14,e-.46,n+.46,o+.36,e-.36,8,8,8,8,.95),h(n-.45,o-.14,e+.08,n+.45,o+.08,e+.5,24,25,25,25,1),h(n-.45,o-.14,e-.36,n+.45,o+.08,e+.08,16,16,16,16,.98),h(n-.36,o+.08,e-.34,n+.36,o+.21,e-.02,16,16,16,16,1)):1===a?(h(n-.46,o-.5,e-.46,n-.32,o-.28,e-.32,8,8,8,8,.92),h(n-.46,o-.5,e+.32,n-.32,o-.28,e+.46,8,8,8,8,.92),h(n-.46,o-.14,e-.46,n-.36,o+.14,e+.46,8,8,8,8,.95),h(n-.36,o-.14,e-.45,n+.5,o+.08,e+.45,24,25,25,25,1)):-1===a?(h(n+.32,o-.5,e-.46,n+.46,o-.28,e-.32,8,8,8,8,.92),h(n+.32,o-.5,e+.32,n+.46,o-.28,e+.46,8,8,8,8,.92),h(n+.36,o-.14,e-.46,n+.46,o+.14,e+.46,8,8,8,8,.95),h(n-.5,o-.14,e-.45,n+.36,o+.08,e+.45,24,25,25,25,1)):1===c?(h(n-.46,o-.5,e-.46,n-.32,o-.28,e-.32,8,8,8,8,.92),h(n+.32,o-.5,e-.46,n+.46,o-.28,e-.32,8,8,8,8,.92),h(n-.46,o-.14,e-.46,n+.46,o+.14,e-.36,8,8,8,8,.95),h(n-.45,o-.14,e-.36,n+.45,o+.08,e+.5,24,25,25,25,1)):(h(n-.46,o-.5,e+.32,n-.32,o-.28,e+.46,8,8,8,8,.92),h(n+.32,o-.5,e+.32,n+.46,o-.28,e+.46,8,8,8,8,.92),h(n-.46,o-.14,e+.36,n+.46,o+.14,e+.46,8,8,8,8,.95),h(n-.45,o-.14,e-.5,n+.45,o+.08,e+.36,24,25,25,25,1))
        }else{
          for(const t of[-.46,.32])for(const l of[-.46,.32])h(n+t,o-.5,e+l,n+t+.14,o-.28,e+l+.14,8,8,8,8,.92);
          h(n-.46,o-.28,e-.46,n+.46,o-.14,e+.46,14,14,14,14,.96),h(n-.46,o-.14,e-.46,n+.46,o+.3,e-.36,8,8,8,8,.95),h(n-.45,o-.14,e-.36,n+.45,o+.08,e+.45,24,25,25,25,1),h(n-.36,o+.08,e-.34,n+.36,o+.2,e-.06,16,16,16,16,1)
        }
      }else if(s===Y)h(n-.44,o-.5,e-.44,n+.44,o+.38,e+.44,23,23,23,22,1),h(n-.08,o-.02,e+.44,n+.08,o+.14,e+.5,19,19,19,19,.95);
      else if(s===N){
        const t=fo(n,o,e-1),l=fo(n,o,e+1),s=fo(n-1,o,e),a=fo(n+1,o,e);
        if(t||l){
          const l=t?e-.49:e+.35,s=t?e-.35:e+.49;
          h(n-.42,o-.5,l,n-.3,o+.5,s,14,14,14,14,.95),h(n+.3,o-.5,l,n+.42,o+.5,s,14,14,14,14,.95);
          for(const t of[-.34,-.06,.22,.4])h(n-.3,o+t,l+.02,n+.3,o+t+.08,s-.02,14,14,14,14,1)
        }else if(s||a){
          const t=s?n-.49:n+.35,l=s?n-.35:n+.49;
          h(t,o-.5,e-.42,l,o+.5,e-.3,14,14,14,14,.95),h(t,o-.5,e+.3,l,o+.5,e+.42,14,14,14,14,.95);
          for(const s of[-.34,-.06,.22,.4])h(t+.02,o+s,e-.3,l-.02,o+s+.08,e+.3,14,14,14,14,1)
        }else{
          h(n-.42,o-.5,e-.08,n-.3,o+.5,e+.08,14,14,14,14,.95),h(n+.3,o-.5,e-.08,n+.42,o+.5,e+.08,14,14,14,14,.95);
          for(const t of[-.34,-.06,.22,.4])h(n-.3,o+t,e-.05,n+.3,o+t+.08,e+.05,14,14,14,14,1)
        }
      }else if(H&&s===H)h(n-.5,o-.5,e-.5,n+.5,o+.25,e+.5,67,65,68,68,1.08),h(n-.22,o+.25,e-.16,n+.22,o+.36,e+.16,67,67,67,67,1.2);
      else if(U&&s===U||C&&s===C){
        const t=s===C;
        h(n-.48,o-.5,e-.1,n-.32,o+.45,e+.1,14,14,14,14),h(n+.32,o-.5,e-.1,n+.48,o+.45,e+.1,14,14,14,14),t?(h(n-.46,o+.12,e+.06,n-.34,o+.36,e+.48,14,14,14,14),h(n+.34,o+.12,e+.06,n+.46,o+.36,e+.48,14,14,14,14)):(h(n-.34,o+.12,e-.06,n+.34,o+.36,e+.06,14,14,14,14),h(n-.34,o-.24,e-.06,n+.34,o-.02,e+.06,14,14,14,14))
      }else if(T&&s===T)h(n-.48,o-.5,e-.48,n+.48,o-.42,e+.48,69,69,69,69);
      else if(z&&s===z)h(n-.06,o-.5,e-.06,n+.06,o+.05,e+.06,14,14,14,14),h(n-.44,o+.02,e-.08,n+.44,o+.46,e+.08,14,14,14,70);
      else if(q&&s===q)Vo(Oo,[n-.5,o-.5,e+.08],[n+.5,o-.5,e+.08],[n+.5,o+.5,e+.08],[n-.5,o+.5,e+.08],0,0,1,71,1),Vo(Oo,[n+.5,o-.5,e-.08],[n-.5,o-.5,e-.08],[n-.5,o+.5,e-.08],[n+.5,o+.5,e-.08],0,0,-1,71,1);
      else if(s===F){
        h(n-.14,o-.5,e-.14,n+.14,o+.5,e+.14,14,14,14,14,1);
        const t=(t,l)=>{
          const s=io(n+t,o,e+l);
          return s===F||so(s)
        };
        t(1,0)&&(h(n+.14,o-.18,e-.06,n+.5,o-.04,e+.06,14,14,14,14,.95),h(n+.14,o+.16,e-.06,n+.5,o+.3,e+.06,14,14,14,14,.95)),t(-1,0)&&(h(n-.5,o-.18,e-.06,n-.14,o-.04,e+.06,14,14,14,14,.95),h(n-.5,o+.16,e-.06,n-.14,o+.3,e+.06,14,14,14,14,.95)),t(0,1)&&(h(n-.06,o-.18,e+.14,n+.06,o-.04,e+.5,14,14,14,14,.95),h(n-.06,o+.16,e+.14,n+.06,o+.3,e+.5,14,14,14,14,.95)),t(0,-1)&&(h(n-.06,o-.18,e-.5,n+.06,o-.04,e-.14,14,14,14,14,.95),h(n-.06,o+.16,e-.5,n+.06,o+.3,e-.14,14,14,14,14,.95))
      }else if(s===B||s===K||s===Z||s===G){
        const t=s===Z||s===G,l=s===B||s===Z,a=t?o-1:o+1,c=fo(n,o,e-1)||fo(n,o,e+1)||fo(n,a,e-1)||fo(n,a,e+1),r=(fo(n-1,o,e)||fo(n-1,a,e))&&(fo(n+1,o,e)||fo(n+1,a,e)),i=c&&!r;
        if(l?i:!i){
          const s=l?n-.09:n-.49,a=l?n+.09:n-.31;
          t?(h(s,o-.5,e-.49,a,o-.34,e+.49,14,14,14,14,.98),h(s,o+.34,e-.49,a,o+.5,e+.49,14,14,14,14,.98),h(s,o-.34,e-.49,a,o+.34,e-.33,14,14,14,14,.96),h(s,o-.34,e+.33,a,o+.34,e+.49,14,14,14,14,.96),h(s+.02,o-.04,e-.33,a-.02,o+.04,e+.33,8,8,8,8,.94),h(s+.02,o-.34,e-.04,a-.02,o+.34,e+.04,8,8,8,8,.94),h(s+.05,o-.33,e-.33,a-.05,o+.33,e+.33,26,26,26,26,.92)):(h(s,o-.5,e-.49,a,o+.5,e+.49,14,14,53,53,1),h(s-.04,o+.28,e+.24,a+.04,o+.42,e+.38,19,19,19,19,1.05))
        }else{
          const s=l?e-.09:e-.49,a=l?e+.09:e-.31;
          t?(h(n-.49,o-.5,s,n+.49,o-.34,a,14,14,14,14,.98),h(n-.49,o+.34,s,n+.49,o+.5,a,14,14,14,14,.98),h(n-.49,o-.34,s,n-.33,o+.34,a,14,14,14,14,.96),h(n+.33,o-.34,s,n+.49,o+.34,a,14,14,14,14,.96),h(n-.33,o-.04,s+.02,n+.33,o+.04,a-.02,8,8,8,8,.94),h(n-.04,o-.34,s+.02,n+.04,o+.34,a-.02,8,8,8,8,.94),h(n-.33,o-.33,s+.05,n+.33,o+.33,a-.05,26,26,26,26,.92)):(h(n-.49,o-.5,s,n+.49,o+.5,a,14,14,53,53,1),h(n+.24,o+.28,s-.04,n+.38,o+.42,a+.04,19,19,19,19,1.05))
        }
      }else if(s===Q||s===R){
        const t=s===Q?14:44;
        h(n-.5,o-.5,e-.5,n+.5,o,e+.5,t,t,t,t,1)
      }else if(s===W||s===oo){
        const t=s===W?14:44;
        h(n-.5,o-.5,e-.5,n+.5,o,e+.5,t,t,t,t,1);
        const l=fo(n,o,e-1)||fo(n,o+1,e-1),a=fo(n,o,e+1)||fo(n,o+1,e+1),c=fo(n-1,o,e)||fo(n-1,o+1,e),r=fo(n+1,o,e)||fo(n+1,o+1,e);
        a&&!l?h(n-.5,o,e,n+.5,o+.5,e+.5,t,t,t,t,1):c&&!r?h(n-.5,o,e-.5,n,o+.5,e+.5,t,t,t,t,1):r&&!c?h(n,o,e-.5,n+.5,o+.5,e+.5,t,t,t,t,1):h(n-.5,o,e-.5,n+.5,o+.5,e,t,t,t,t,1)
      }else if(_LAN&&s===_LAN){
        const t=fo(n,o+1,e)?o+.08:o;
        t>o&&h(n-.04,o+.28,e-.04,n+.04,o+.5,e+.04,4,4,4,4,.9),h(n-.22,t-.5,e-.22,n+.22,t-.38,e+.22,4,4,4,4,.95),h(n-.18,t-.38,e-.18,n+.18,t+.1,e+.18,48,48,76,76,1.25),h(n-.22,t+.1,e-.22,n+.22,t+.22,e+.22,4,4,4,4,.95),h(n-.12,t+.22,e-.12,n+.12,t+.3,e+.12,4,4,4,4,.95)
      }else if(_LEV&&s===_LEV||_LEVON&&s===_LEVON){
        const on=_LEVON&&s===_LEVON;
        h(n-.16,o-.5,e-.22,n+.16,o-.36,e+.22,3,3,3,3,.95),on?h(n-.06,o-.36,e-.22,n+.06,o+.06,e-.06,14,14,14,14,1.15):h(n-.06,o-.36,e+.06,n+.06,o+.12,e+.2,14,14,14,14,.95)
      }else if(_PP&&s===_PP){
        h(n-.42,o-.5,e-.42,n+.42,o-.42,e+.42,91,91,3,3,1)
      }else if(_RW&&s===_RW){
        h(n-.46,o-.5,e-.46,n+.46,o-.46,e+.46,92,92,92,92,1.15)
      }else if(_BS&&s===_BS){
        h(n-.4,o-.5,e-.4,n+.4,o-.36,e+.4,3,3,3,3,.95),h(n-.06,o-.36,e-.06,n+.06,o+.38,e+.06,48,48,48,48,1.15),h(n-.32,o+.06,e-.06,n+.32,o+.16,e+.06,48,48,48,48,1.05),h(n-.34,o-.36,e-.12,n-.14,o-.06,e+.12,26,26,93,93,1),h(n+.14,o-.36,e-.12,n+.34,o-.06,e+.12,26,26,93,93,1)
      }else if(L&&s===L){
        const t=io(n,o+1,e)===L?o+.5:o+.38;
        io(n,o+1,e)===L||fo(n,o+1,e)||Yo([n-.5,t,e+.5],[n+.5,t,e+.5],[n+.5,t,e-.5],[n-.5,t,e-.5],0,1,0,1,1,66,[1,1,1,1],1,!0,15,15);
        const l=(t,l)=>{
          const s=io(n+t,o,e+l);
          return s!==L&&!so(s)
        };
        l(1,0)&&Yo([n+.5,o-.5,e+.5],[n+.5,o-.5,e-.5],[n+.5,t,e-.5],[n+.5,t,e+.5],1,0,0,1,1,66,[1,1,1,1],.92,!0,15,15),l(-1,0)&&Yo([n-.5,o-.5,e-.5],[n-.5,o-.5,e+.5],[n-.5,t,e+.5],[n-.5,t,e-.5],-1,0,0,1,1,66,[1,1,1,1],.92,!0,15,15),l(0,1)&&Yo([n-.5,o-.5,e+.5],[n+.5,o-.5,e+.5],[n+.5,t,e+.5],[n-.5,t,e+.5],0,0,1,1,1,66,[1,1,1,1],.95,!0,15,15),l(0,-1)&&Yo([n+.5,o-.5,e-.5],[n-.5,o-.5,e-.5],[n-.5,t,e-.5],[n+.5,t,e-.5],0,0,-1,1,1,66,[1,1,1,1],.95,!0,15,15)
      }else if(s===v){
        const l=io(n,o+1,e),t=l===v?o+.5:o+.38;
        const a=(t,l)=>{
          const s=io(n+t,o,e+l);
          return s!==v&&!so(s)
        };
        a(1,0)&&Vo(Oo,[n+.5,o-.5,e+.5],[n+.5,o-.5,e-.5],[n+.5,t,e-.5],[n+.5,t,e+.5],1,0,0,c,.85),a(-1,0)&&Vo(Oo,[n-.5,o-.5,e-.5],[n-.5,o-.5,e+.5],[n-.5,t,e+.5],[n-.5,t,e-.5],-1,0,0,c,.85),a(0,1)&&Vo(Oo,[n-.5,o-.5,e+.5],[n+.5,o-.5,e+.5],[n+.5,t,e+.5],[n-.5,t,e+.5],0,0,1,c,.9),a(0,-1)&&Vo(Oo,[n+.5,o-.5,e-.5],[n-.5,o-.5,e-.5],[n-.5,t,e-.5],[n+.5,t,e-.5],0,0,-1,c,.9)
      }else if(s===S){
        const t=(t,l,s)=>{
          const a=io(n+t,o+l,e+s);
          return a!==S&&!so(a)
        };
        t(0,1,0)&&Vo(Oo,[n-.5,o+.5,e+.5],[n+.5,o+.5,e+.5],[n+.5,o+.5,e-.5],[n-.5,o+.5,e-.5],0,1,0,c,1),t(0,-1,0)&&Vo(Oo,[n-.5,o-.5,e-.5],[n+.5,o-.5,e-.5],[n+.5,o-.5,e+.5],[n-.5,o-.5,e+.5],0,-1,0,c,.7),t(1,0,0)&&Vo(Oo,[n+.5,o-.5,e+.5],[n+.5,o-.5,e-.5],[n+.5,o+.5,e-.5],[n+.5,o+.5,e+.5],1,0,0,c,.85),t(-1,0,0)&&Vo(Oo,[n-.5,o-.5,e-.5],[n-.5,o-.5,e+.5],[n-.5,o+.5,e+.5],[n-.5,o+.5,e-.5],-1,0,0,c,.85),t(0,0,1)&&Vo(Oo,[n-.5,o-.5,e+.5],[n+.5,o-.5,e+.5],[n+.5,o+.5,e+.5],[n-.5,o+.5,e+.5],0,0,1,c,.9),t(0,0,-1)&&Vo(Oo,[n+.5,o-.5,e-.5],[n-.5,o-.5,e-.5],[n-.5,o+.5,e-.5],[n+.5,o+.5,e-.5],0,0,-1,c,.9)
      }else if(to(s)){
        const t=.36;
        Vo(Do,[n-t,o-.5,e-t],[n+t,o-.5,e+t],[n+t,o+.45,e+t],[n-t,o+.45,e-t],0,1,0,c,.96),Vo(Do,[n+t,o-.5,e+t],[n-t,o-.5,e-t],[n-t,o+.45,e-t],[n+t,o+.45,e+t],0,1,0,c,.96),Vo(Do,[n-t,o-.5,e+t],[n+t,o-.5,e-t],[n+t,o+.45,e-t],[n-t,o+.45,e+t],0,1,0,c,.96),Vo(Do,[n+t,o-.5,e-t],[n-t,o-.5,e+t],[n-t,o+.45,e+t],[n+t,o+.45,e-t],0,1,0,c,.96)
      }
    }
  }
  const _wtTile=a[v][0];
  for(let y=0;y<MAX_Y;y++){
    let hasW=!1;
    _wtMask.fill(0),_wtVis.fill(0);
    for(let tz=0;tz<16;tz++)for(let tx=0;tx<16;tx++){
      if(r[localIdx(tx,y,tz)]===v){
        const up=io(i+tx,y+1,d+tz);
        up!==v&&!so(up)&&(_wtMask[16*tz+tx]=1,hasW=!0)
      }
    }
    if(!hasW)continue;
    const wy=y+.38;
    for(let tz=0;tz<16;tz++)for(let tx=0;tx<16;tx++){
      const idx=16*tz+tx;
      if(!_wtMask[idx]||_wtVis[idx])continue;
      let mw=1,mh=1;
      for(;tx+mw<16&&_wtMask[16*tz+tx+mw]&&!_wtVis[16*tz+tx+mw];)mw++;
      wtW:for(;tz+mh<16;){
        for(let x=0;x<mw;x++)if(!_wtMask[16*(tz+mh)+tx+x]||_wtVis[16*(tz+mh)+tx+x])break wtW;
        mh++
      }
      for(let z=0;z<mh;z++)for(let x=0;x<mw;x++)_wtVis[16*(tz+z)+tx+x]=1;
      const wx=i+tx,wz=d+tz;
      Vo(Oo,[wx-.5,wy,wz+mh-.5],[wx+mw-.5,wy,wz+mh-.5],[wx+mw-.5,wy,wz-.5],[wx-.5,wy,wz-.5],0,1,0,_wtTile,.98)
    }
  }
  const jo=new Float32Array(ho),No=new Float32Array(xo),Fo=new Float32Array(uo),Ho=new Float32Array(_o),Uo=new Float32Array(Io),Co=new Uint32Array(Ao),To=new Float32Array(Mo),zo=new Float32Array(bo),qo=new Float32Array(wo),Bo=new Float32Array(po),Ko=new Uint32Array(Eo),Zo=new Float32Array(mo),Go=new Float32Array(go),Jo=new Float32Array(vo),Po=new Float32Array(Lo),Qo=new Uint32Array(So);
  self.postMessage({
    cx:t,cz:e,seed:l,dimension:_dim,isDistant:Boolean(c),structureChests:_actC,structureTorches:_actT,buffer:r.buffer,opaque:{
      pos:jo,nor:No,uv:Fo,tile:Ho,col:Uo,idx:Co
    },trans:{
      pos:To,nor:zo,uv:qo,col:Bo,idx:Ko
    },cross:{
      pos:Zo,nor:Go,uv:Jo,col:Po,idx:Qo
    }
  },[r.buffer,jo.buffer,No.buffer,Fo.buffer,Ho.buffer,Uo.buffer,Co.buffer,To.buffer,zo.buffer,qo.buffer,Bo.buffer,Ko.buffer,Zo.buffer,Go.buffer,Jo.buffer,Po.buffer,Qo.buffer])
};
