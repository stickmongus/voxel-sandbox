export const ATLAS_COLS=8;
export const ATLAS_ROWS=16;
export const TILE_NAMES=["grass_top","grass_side","dirt","stone","deepslate","coal","iron","diamond","log_side","log_top","birch_side","birch_top","leaves","snow_leaves","plank","sand","snow","cactus_side","cactus_top","torch","furnace_front","furnace_side","chest_front","chest_side","bed_top","bed_side","glass","water","bedrock","snow_side","tall_grass","flower","tnt_side","tnt_top","savanna_grass_top","savanna_grass_side","jungle_grass_top","jungle_grass_side","acacia_log_side","acacia_log_top","acacia_leaves","jungle_log_side","jungle_leaves","sandstone","stone_bricks","clay","bricks","bookshelf","glowstone","pumpkin_side","pumpkin_top","jack_front","ladder","door","farmland_top","farmland_side","wheat_0","wheat_1","wheat_2","gravel","wood_slab_icon","stone_slab_icon","wood_stairs_icon","stone_stairs_icon","wool","obsidian","lava","enchant_top","enchant_side","rail","sign","nether_portal","crafting_top","crafting_side","gold","sapling","lantern","cobblestone","gold_block","diamond_block","iron_block","netherrack","soul_sand","nether_brick","quartz_ore","redstone_ore","redstone_lamp_off","redstone_lamp_on","piston_top","piston_side","lever","pressure_plate","redstone_wire","brewing_stand","beacon"];
function e(e,t,a,o){
  const s=(o,s,f,c,n)=>{
    e.fillStyle=n,e.fillRect(t+o,a+s,f,c)
  },f=(e,t,a,o=7)=>{
    s(0,0,16,16,e);
    for(let e=0;e<16;e++)for(let f=0;f<16;f++){
      const c=(37*f+17*e^13*f+7*e)%o;
      0===c||3===c?s(f,e,1,1,t):5===c&&s(f,e,1,1,a)
    }
  };
  switch(o){
    case"grass_top":f("#54b236","#3d8e25","#6bc949",6);
    for(const[e,t]of[[2,2],[9,3],[5,8],[13,7],[3,13],[10,12]])s(e,t,2,1,"#79d658"),s(e,t+1,1,1,"#31751e");
    break;
    case"grass_side":f("#8b5a2b","#6e4520","#9e6b3b",7),s(0,0,16,3,"#4ea832");
    for(let e=0;e<16;e++){
      const t=(13*e+5)%4==0?2:7*e%3==0?1:0;
      t>0&&s(e,3,1,t,"#3c8924"),e%3==0&&s(e,1,1,1,"#65c445")
    }break;
    case"snow_side":f("#8b5a2b","#6e4520","#9e6b3b",7),s(0,0,16,4,"#f1f5f9");
    for(let e=0;e<16;e++)e%3==0&&s(e,4,1,2,"#e2e8f0");
    break;
    case"dirt":f("#8b5a2b","#6e4520","#a36c38",6);
    for(const[e,t]of[[2,3],[11,2],[6,8],[12,11],[3,13]])s(e,t,2,1,"#5c3818"),s(e+1,t+1,1,1,"#b07b47");
    break;
    case"stone":f("#7c8594","#636c7a","#959eae",7),s(0,4,7,1,"#586170"),s(9,4,7,1,"#586170"),s(3,10,9,1,"#586170"),s(1,5,5,1,"#a2abb9"),s(5,11,6,1,"#a2abb9"),s(11,14,4,1,"#586170");
    break;
    case"deepslate":f("#475569","#334155","#5b6a80",6);
    for(let e=3;e<16;e+=4)s(0,e,16,1,"#293548"),s(3*e%10,e+1,5,1,"#64748b");
    break;
    case"coal":case"iron":case"diamond":{
      const e="diamond"===o;
      f(e?"#475569":"#7c8594",e?"#334155":"#636c7a",e?"#58677c":"#959eae",7);
      const t="coal"===o?"#0f172a":"iron"===o?"#b47448":"#0284c7",a="coal"===o?"#1e293b":"iron"===o?"#e5b38a":"#38bdf8",c="coal"===o?"#475569":"iron"===o?"#fef3c7":"#f0f9ff";
      for(const[e,o]of[[2,3],[10,3],[6,8],[11,11],[2,11]])s(e,o,3,2,t),s(e,o,2,2,a),s(e+1,o,1,1,c);
      break
    }case"log_side":s(0,0,16,16,"#6b4423");
    for(let e=0;e<16;e++)e%3==0?s(e,0,1,16,"#4a2e16"):e%5==1&&s(e,2,1,12,"#7d522d");
    break;
    case"log_top":s(0,0,16,16,"#4a2e16"),s(2,2,12,12,"#c4935a"),s(4,4,8,8,"#a67642"),s(6,6,4,4,"#c4935a"),s(7,7,2,2,"#784c24");
    break;
    case"birch_side":s(0,0,16,16,"#e8edf2");
    for(const[e,t,a]of[[2,2,4],[9,4,5],[1,8,3],[7,10,6],[3,13,4]])s(e,t,a,1,"#334155"),s(e+1,t+1,Math.max(1,a-2),1,"#64748b");
    break;
    case"birch_top":s(0,0,16,16,"#cbd5e1"),s(2,2,12,12,"#e2c799"),s(4,4,8,8,"#cbb082"),s(6,6,4,4,"#e2c799");
    break;
    case"leaves":f("#276e2b","#164a1a","#3b8c3f",5);
    for(const[e,t]of[[1,1],[8,2],[4,6],[11,7],[2,11],[9,12]])s(e,t,3,2,"#4caf50"),s(e+1,t+2,2,1,"#144017");
    break;
    case"snow_leaves":f("#86b8aa","#5f9688","#d9ebe5",5),s(0,0,16,3,"#f8fafc");
    for(const[e,t]of[[2,4],[9,5],[5,10],[12,11]])s(e,t,3,2,"#e2f0ec");
    break;
    case"plank":f("#c4935a","#b38047","#d1a36b",9);
    for(let e=0;e<16;e+=4)s(0,e,16,1,"#8c5f30");
    s(8,0,1,4,"#8c5f30"),s(3,4,1,4,"#8c5f30"),s(11,8,1,4,"#8c5f30"),s(6,12,1,4,"#8c5f30");
    break;
    case"sand":f("#d8bc70","#c0a256","#e6cd86",7);
    for(let e=2;e<16;e+=5)s(2*e%8,e,7,1,"#edd89a"),s((2*e+2)%9,e+1,6,1,"#b89a4d");
    break;
    case"snow":f("#f1f5f9","#dbe4ee","#ffffff",7);
    break;
    case"cactus_side":s(0,0,16,16,"#2f855a");
    for(let e=0;e<16;e+=4)s(e,0,1,16,"#1c4532");
    for(let e=2;e<15;e+=4)s(2,e,1,1,"#0f291e"),s(10,e+1,1,1,"#0f291e");
    break;
    case"cactus_top":s(0,0,16,16,"#2f855a"),s(2,2,12,12,"#38a169"),s(5,5,6,6,"#276749");
    break;
    case"torch":s(0,0,16,16,"#78350f"),s(2,2,12,12,"#f59e0b"),s(4,4,8,8,"#fef08a"),s(6,6,4,4,"#ffffff");
    break;
    case"furnace_front":f("#64748b","#475569","#7b8ba1",8),s(0,0,16,2,"#475569"),s(0,14,16,2,"#475569"),s(3,3,10,4,"#1e293b"),s(4,9,8,5,"#1e293b"),s(5,10,6,3,"#f97316"),s(6,11,4,2,"#fde047");
    break;
    case"furnace_side":f("#64748b","#475569","#7b8ba1",8),s(0,0,16,2,"#475569"),s(0,8,16,1,"#475569"),s(0,14,16,2,"#475569");
    break;
    case"chest_front":s(0,0,16,16,"#b45309"),s(0,0,16,2,"#78350f"),s(0,14,16,2,"#78350f"),s(0,0,2,16,"#78350f"),s(14,0,2,16,"#78350f"),s(0,6,16,2,"#334155"),s(6,5,4,4,"#facc15");
    break;
    case"chest_side":s(0,0,16,16,"#b45309"),s(0,0,16,2,"#78350f"),s(0,14,16,2,"#78350f"),s(0,0,2,16,"#78350f"),s(14,0,2,16,"#78350f"),s(0,6,16,2,"#334155");
    break;
    case"bed_top":s(0,0,16,16,"#dc2626");
    for(let e=2;e<14;e+=4)s(1,e,14,1,"#ef4444"),s(1,e+1,14,1,"#b91c1c");
    s(0,0,1,16,"#991b1b"),s(15,0,1,16,"#991b1b"),s(0,14,16,2,"#78350f");
    break;
    case"bed_side":s(0,0,16,6,"#dc2626"),s(0,6,16,4,"#991b1b"),s(0,10,16,6,"#78350f");
    break;
    case"glass":e.clearRect(t,a,16,16),s(1,1,14,14,"rgba(186, 230, 253, 0.34)"),s(0,0,16,1,"#e0f2fe"),s(0,15,16,1,"#e0f2fe"),s(0,0,1,16,"#e0f2fe"),s(15,0,1,16,"#e0f2fe"),s(3,3,3,1,"#ffffff"),s(3,4,1,2,"#ffffff"),s(10,10,3,1,"#ffffff"),s(12,8,1,2,"#ffffff");
    break;
    case"water":s(0,0,16,16,"rgba(24, 128, 224, 0.84)");
    for(let e=0;e<16;e+=3)s((2*e+1)%11,e,5,1,"rgba(125, 211, 252, 0.78)");
    for(let e=1;e<16;e+=4)s((3*e+5)%12,e,3,1,"rgba(224, 242, 254, 0.55)");
    break;
    case"tnt_side":s(0,0,16,16,"#dc2626");
    for(let e=0;e<16;e+=2)s(e,0,1,16,"#b91c1c");
    s(0,5,16,6,"#f8fafc"),s(0,5,16,1,"#cbd5e1"),s(0,10,16,1,"#cbd5e1"),s(1,6,3,1,"#0f172a"),s(2,7,1,3,"#0f172a"),s(6,6,1,4,"#0f172a"),s(7,7,1,1,"#0f172a"),s(8,8,1,1,"#0f172a"),s(9,6,1,4,"#0f172a"),s(12,6,3,1,"#0f172a"),s(13,7,1,3,"#0f172a");
    break;
    case"tnt_top":s(0,0,16,16,"#b91c1c"),s(1,1,14,14,"#dc2626"),s(4,4,8,8,"#334155"),s(6,6,4,4,"#0f172a"),s(7,7,2,2,"#f8fafc");
    break;
    case"bedrock":f("#1e293b","#090d16","#334155",5);
    break;
    case"tall_grass":e.clearRect(t,a,16,16);
    for(const[e,t,a]of[[2,9,"#3c8924"],[5,12,"#4ea832"],[8,10,"#65c445"],[11,11,"#3c8924"],[13,8,"#4ea832"]])s(e,16-t,2,t,a);
    break;
    case"savanna_grass_top":f("#9ea832","#858f24","#b5bf45",6);
    break;
    case"savanna_grass_side":f("#8b5a2b","#6e4520","#9f6a38",7),s(0,0,16,4,"#9ea832");
    for(let e=0;e<16;e++){
      s(e,3,1,4+(7*e+3)%3-2,e%2==0?"#858f24":"#9ea832")
    }break;
    case"jungle_grass_top":f("#2db838","#1e9128","#4ade58",6);
    break;
    case"jungle_grass_side":f("#7a4e26","#5e3a1a","#8f5e32",7),s(0,0,16,4,"#2db838");
    for(let e=0;e<16;e++){
      s(e,3,1,4+(5*e+2)%4-2,e%2==0?"#1e9128":"#2db838")
    }break;
    case"acacia_log_side":s(0,0,16,16,"#6d6359");
    for(let e=0;e<16;e+=2)s(e,0,1,16,e%4==0?"#4e463e":"#7d7267");
    for(let e=0;e<16;e+=5)s(3*e%14,e,2,2,"#4e463e");
    break;
    case"acacia_log_top":s(0,0,16,16,"#5a5149"),s(2,2,12,12,"#b85d38"),s(4,4,8,8,"#d4744a"),s(6,6,4,4,"#9e4726");
    break;
    case"acacia_leaves":f("#6b8e23","#4f6b18","#86ab33",5);
    break;
    case"jungle_log_side":s(0,0,16,16,"#5a4228");
    for(let e=0;e<16;e+=2)s(e,0,1,16,e%4==0?"#422f1b":"#6c5134");
    for(let e=1;e<15;e+=4)s(5*e%12,e,3,1,"#3a7a28");
    break;
    case"jungle_leaves":f("#1f9d36","#146b24","#38c450",5);
    break;
    case"sandstone":f("#dfd09b","#c5b274","#efe4b8",7),s(0,0,16,2,"#efe4b8"),s(0,8,16,1,"#b5a062"),s(0,15,16,1,"#b5a062");
    break;
    case"stone_bricks":f("#7a8392","#646d7b","#919aa8",8);
    for(const e of[0,8])s(0,e,16,1,"#475569");
    s(7,0,1,8,"#475569"),s(15,0,1,8,"#475569"),s(3,8,1,8,"#475569"),s(11,8,1,8,"#475569");
    break;
    case"clay":f("#9aa7b8","#8391a3","#b0bccb",6);
    break;
    case"bricks":s(0,0,16,16,"#cbd5e1");
    for(let e=0;e<4;e++){
      const t=4*e,a=e%2*4;
      for(let o=-4;o<16;o+=8){
        const f=Math.max(0,o+a),c=Math.min(16,o+a+7)-f;
        c>0&&(s(f,t,c,3,e%2==0?"#a84c3a":"#993f2e"),s(f,t,c,1,"#c0614e"))
      }
    }break;
    case"bookshelf":s(0,0,16,16,"#a67642"),s(0,0,16,2,"#c4935a"),s(0,7,16,2,"#8c5f30"),s(0,14,16,2,"#c4935a");
    const c=["#ef4444","#3b82f6","#22c55e","#f59e0b","#a855f7","#06b6d4","#e11d48"];
    for(let e=0;e<7;e++)s(1+2*e,2,2,5,c[e]),s(1+2*e,9,2,5,c[(e+3)%c.length]);
    break;
    case"glowstone":f("#f59e0b","#b45309","#fef08a",4),s(3,3,4,4,"#fef9c3"),s(9,8,4,4,"#fef9c3"),s(5,10,3,3,"#fde047"),s(10,2,3,3,"#fde047");
    break;
    case"pumpkin_side":s(0,0,16,16,"#ea580c");
    for(let e=0;e<16;e+=4)s(e,0,1,16,"#c2410c");
    for(let e=2;e<16;e+=4)s(e,1,1,14,"#f97316");
    break;
    case"pumpkin_top":s(0,0,16,16,"#ea580c"),s(2,2,12,12,"#f97316"),s(6,6,4,4,"#3f6212"),s(7,7,2,2,"#65a30d");
    break;
    case"jack_front":s(0,0,16,16,"#ea580c");
    for(let e=0;e<16;e+=4)s(e,0,1,16,"#c2410c");
    s(3,4,3,3,"#fef08a"),s(10,4,3,3,"#fef08a"),s(7,7,2,2,"#fde047"),s(3,11,10,2,"#fef08a"),s(5,10,2,1,"#fef08a"),s(9,10,2,1,"#fef08a");
    break;
    case"ladder":e.clearRect(t,a,16,16),s(2,0,2,16,"#8c5f30"),s(12,0,2,16,"#8c5f30");
    for(const e of[2,6,10,14])s(2,e,12,2,"#c4935a");
    break;
    case"door":s(0,0,16,16,"#a87542");
    for(let e=2;e<14;e+=3)s(e,1,1,14,"#966535");
    s(0,0,16,1,"#5c3818"),s(0,15,16,1,"#5c3818"),s(0,0,1,16,"#5c3818"),s(15,0,1,16,"#5c3818"),s(3,2,10,5,"#85572b"),s(4,3,8,3,"#9c6b3a"),s(3,9,10,5,"#85572b"),s(4,10,8,3,"#9c6b3a"),s(1,3,2,2,"#475569"),s(1,11,2,2,"#475569");
    break;
    case"farmland_top":f("#5a381b","#422710","#6e4520",6);
    for(let e=2;e<16;e+=4)s(0,e,16,1,"#3b220d"),s(0,e+1,16,1,"#704724");
    break;
    case"farmland_side":f("#8b5a2b","#6e4520","#9e6b3b",7),s(0,0,16,3,"#5a381b"),s(0,3,16,1,"#3b220d");
    break;
    case"wheat_0":e.clearRect(t,a,16,16);
    for(const e of[3,7,11,14])s(e,12,1,4,"#65a30d"),s(e-1,13,1,2,"#4d7c0f");
    break;
    case"wheat_1":e.clearRect(t,a,16,16);
    for(const e of[2,6,10,13])s(e,7,2,9,"#84cc16"),s(e,6,2,2,"#eab308"),s(e+1,9,1,7,"#65a30d");
    break;
    case"wheat_2":e.clearRect(t,a,16,16);
    for(const e of[2,6,10,13])s(e,3,2,13,"#eab308"),s(e,2,2,4,"#fef08a"),s(e+1,5,1,11,"#ca8a04");
    break;
    case"gravel":f("#8a8680","#64605b","#b0aba4",5);
    for(const[e,t,a]of[[2,3,"#57534e"],[7,2,"#a8a29e"],[11,5,"#57534e"],[4,9,"#d6d3d1"],[9,11,"#57534e"],[13,12,"#a8a29e"]])s(e,t,2,2,a);
    break;
    case"wood_slab_icon":e.clearRect(t,a,16,16),s(0,8,16,8,"#c4935a"),s(0,8,16,1,"#d8ab74"),s(0,12,16,1,"#9e703c"),s(0,15,16,1,"#784c24");
    break;
    case"stone_slab_icon":e.clearRect(t,a,16,16),s(0,8,16,8,"#7a8392"),s(0,8,16,1,"#94a3b8"),s(0,12,16,1,"#475569"),s(7,8,1,4,"#475569"),s(3,12,1,4,"#475569");
    break;
    case"wood_stairs_icon":e.clearRect(t,a,16,16),s(0,8,16,8,"#c4935a"),s(8,0,8,8,"#c4935a"),s(8,0,8,1,"#d8ab74"),s(0,8,8,1,"#d8ab74"),s(0,12,16,1,"#9e703c"),s(8,4,8,1,"#9e703c");
    break;
    case"stone_stairs_icon":e.clearRect(t,a,16,16),s(0,8,16,8,"#7a8392"),s(8,0,8,8,"#7a8392"),s(8,0,8,1,"#94a3b8"),s(0,8,8,1,"#94a3b8"),s(0,12,16,1,"#475569"),s(8,4,8,1,"#475569");
    break;
    case"flower":e.clearRect(t,a,16,16),s(7,8,2,8,"#2e7d32"),s(5,11,2,2,"#4ea832"),s(9,10,2,2,"#4ea832"),s(5,3,6,5,"#ef4444"),s(6,2,4,7,"#f87171"),s(7,4,2,2,"#fde047");
    break;
    case"wool":f("#f8fafc","#e2e8f0","#ffffff",6);
    for(let e=2;e<16;e+=4)s(0,e,16,1,"#e2e8f0");
    break;
    case"obsidian":f("#1a162b","#0c0918","#33205c",6);
    for(const[e,t]of[[2,3],[10,2],[6,8],[12,11],[3,13],[9,6]])s(e,t,2,2,"#581c87"),s(e,t,1,1,"#c084fc");
    break;
    case"enchant_top":e.fillStyle="#1e1b2e",e.fillRect(t,a,16,16),e.fillStyle="#991b1b",e.fillRect(t+2,a+2,12,12),e.fillStyle="#dc2626",e.fillRect(t+3,a+3,10,10),e.fillStyle="#38bdf8",e.fillRect(t+1,a+1,2,2),e.fillRect(t+13,a+1,2,2),e.fillRect(t+1,a+13,2,2),e.fillRect(t+13,a+13,2,2),e.fillStyle="#facc15",e.fillRect(t+5,a+5,6,6),e.fillStyle="#7dd3fc",e.fillRect(t+6,a+6,4,4);
    break;
    case"enchant_side":e.fillStyle="#1e1b2e",e.fillRect(t,a,16,16),e.fillStyle="#3b0764";
    for(let o=0;o<16;o+=4)e.fillRect(t+o,a+10,2,4);
    e.fillStyle="#991b1b",e.fillRect(t,a,16,4),e.fillStyle="#dc2626",e.fillRect(t+2,a,12,3),e.fillStyle="#38bdf8",e.fillRect(t+1,a+4,2,2),e.fillRect(t+13,a+4,2,2);
    break;
    case"rail":e.fillStyle="#334155",e.fillRect(t,a,16,16),e.fillStyle="#784c24";
    for(let o=1;o<16;o+=4)e.fillRect(t+1,a+o,14,2);
    e.fillStyle="#cbd5e1",e.fillRect(t+3,a,2,16),e.fillRect(t+11,a,2,16),e.fillStyle="#f8fafc",e.fillRect(t+3,a,1,16),e.fillRect(t+11,a,1,16);
    break;
    case"sign":e.fillStyle="#b88752",e.fillRect(t,a,16,16),e.fillStyle="#8c5f30",e.fillRect(t,a,16,1),e.fillRect(t,a+15,16,1),e.fillRect(t,a,1,16),e.fillRect(t+15,a,1,16),e.fillStyle="#3e2723",e.fillRect(t+3,a+4,10,1),e.fillRect(t+3,a+7,8,1),e.fillRect(t+3,a+10,9,1);
    break;
    case"nether_portal":e.fillStyle="#6b21a8",e.fillRect(t,a,16,16),e.fillStyle="#a855f7",e.fillRect(t+2,a+2,12,12),e.fillStyle="#e879f9",e.fillRect(t+5,a+4,6,8);
    break;
    case"lava":f("#ea580c","#c2410c","#f97316",6);
    for(const[e,t,a,o]of[[1,2,5,3],[9,1,6,3],[3,7,6,4],[11,8,4,3],[2,13,7,2],[10,12,5,3]])s(e,t,a,o,"#fb923c"),s(e+1,t+1,Math.max(1,a-2),Math.max(1,o-2),"#fde047");
    break;
    case"crafting_top":f("#b07d4b","#8c5f30","#c4935a",8),s(0,0,16,2,"#6b4423"),s(0,14,16,2,"#6b4423"),s(0,0,2,16,"#6b4423"),s(14,0,2,16,"#6b4423"),s(2,5,12,1,"#4a2e16"),s(2,10,12,1,"#4a2e16"),s(5,2,1,12,"#4a2e16"),s(10,2,1,12,"#4a2e16");
    break;
    case"crafting_side":f("#b07d4b","#8c5f30","#c4935a",8),s(0,0,16,3,"#784c24"),s(0,14,16,2,"#6b4423"),s(3,5,2,6,"#475569"),s(2,5,4,2,"#94a3b8"),s(10,5,3,6,"#cbd5e1"),s(11,11,2,2,"#78350f");
    break;
    case"gold":f("#7c8594","#636c7a","#959eae",7);
    for(const[e,o]of[[2,3],[10,3],[6,8],[11,11],[3,11]])s(e,o,3,2,"#a16207"),s(e,o,2,2,"#facc15"),s(e+1,o,1,1,"#fef9c3");
    break;
    case"sapling":e.clearRect(t,a,16,16),s(7,9,2,7,"#6b4423"),s(5,5,6,5,"#2e7d32"),s(4,6,8,3,"#4ea832"),s(6,3,4,3,"#65c445"),s(5,4,2,2,"#86efac");
    break;
    case"lantern":e.clearRect(t,a,16,16),s(6,1,4,2,"#334155"),s(4,3,8,2,"#1e293b"),s(4,12,8,3,"#1e293b"),s(5,5,6,7,"#f59e0b"),s(6,6,4,5,"#fef08a"),s(7,7,2,3,"#ffffff"),s(4,5,1,7,"#334155"),s(11,5,1,7,"#334155");
    break;
    case"cobblestone":f("#6b7280","#4b5563","#9ca3af",5),s(0,5,16,1,"#374151"),s(0,11,16,1,"#374151"),s(5,0,1,5,"#374151"),s(11,0,1,5,"#374151"),s(8,6,1,5,"#374151"),s(3,12,1,4,"#374151"),s(12,12,1,4,"#374151"),s(1,1,3,2,"#9ca3af"),s(9,7,5,2,"#9ca3af");
    break;
    case"gold_block":f("#eab308","#ca8a04","#fde047",6),s(0,0,16,1,"#fef9c3"),s(0,0,1,16,"#fef9c3"),s(0,15,16,1,"#854d0e"),s(15,0,1,16,"#854d0e"),s(3,3,10,10,"#facc15"),s(4,4,4,2,"#fef9c3");
    break;
    case"diamond_block":f("#0ea5e9","#0284c7","#7dd3fc",6),s(0,0,16,1,"#e0f2fe"),s(0,0,1,16,"#e0f2fe"),s(0,15,16,1,"#0369a1"),s(15,0,1,16,"#0369a1"),s(3,3,10,10,"#38bdf8"),s(4,4,4,2,"#e0f2fe");
    break;
    case"iron_block":f("#cbd5e1","#94a3b8","#f8fafc",7),s(0,0,16,1,"#ffffff"),s(0,0,1,16,"#ffffff"),s(0,15,16,1,"#64748b"),s(15,0,1,16,"#64748b"),s(3,3,10,10,"#e2e8f0"),s(4,4,4,2,"#ffffff");
    break;
    case"netherrack":f("#7f1d1d","#5c1111","#991b1b",6);
    for(const[e,o]of[[2,2],[9,4],[4,9],[11,11],[1,13]])s(e,o,3,2,"#450a0a"),s(e+1,o,1,1,"#b91c1c");
    break;
    case"soul_sand":f("#4a3728","#362519","#5c4534",6);
    for(const[e,o]of[[2,3],[10,3],[6,9]])s(e,o,4,4,"#271910"),s(e+1,o+1,2,2,"#1c110a");
    break;
    case"nether_brick":f("#3b1620","#280d14","#4c1d2b",8);
    for(let e=0;e<16;e+=4)s(0,e,16,1,"#1a070c");
    s(7,0,1,4,"#1a070c"),s(3,4,1,4,"#1a070c"),s(11,8,1,4,"#1a070c"),s(6,12,1,4,"#1a070c");
    break;
    case"quartz_ore":f("#7f1d1d","#5c1111","#991b1b",6);
    for(const[e,o]of[[2,3],[10,2],[6,8],[11,11],[3,12]])s(e,o,3,2,"#cbd5e1"),s(e,o,2,2,"#f8fafc"),s(e+1,o,1,1,"#ffffff");
    break;
    case"redstone_ore":f("#7c8594","#636c7a","#959eae",7);
    for(const[e,o]of[[2,3],[10,3],[6,8],[11,11],[2,11]])s(e,o,3,2,"#991b1b"),s(e,o,2,2,"#ef4444"),s(e+1,o,1,1,"#fca5a5");
    break;
    case"redstone_lamp_off":f("#5c3a21","#3f2615","#754c2e",7),s(0,0,16,2,"#2b180c"),s(0,14,16,2,"#2b180c"),s(0,0,2,16,"#2b180c"),s(14,0,2,16,"#2b180c"),s(7,2,2,12,"#3f2615"),s(2,7,12,2,"#3f2615");
    break;
    case"redstone_lamp_on":f("#f59e0b","#d97706","#fef08a",6),s(0,0,16,2,"#78350f"),s(0,14,16,2,"#78350f"),s(0,0,2,16,"#78350f"),s(14,0,2,16,"#78350f"),s(4,4,8,8,"#fef9c3"),s(6,6,4,4,"#ffffff");
    break;
    case"piston_top":f("#c4935a","#9e703c","#d4a373",7),s(0,0,16,2,"#784c24"),s(0,14,16,2,"#784c24"),s(0,0,2,16,"#784c24"),s(14,0,2,16,"#784c24"),s(6,6,4,4,"#64748b");
    break;
    case"piston_side":f("#7c8594","#636c7a","#959eae",7),s(0,0,16,4,"#c4935a"),s(0,4,16,2,"#475569"),s(6,7,4,6,"#334155"),s(7,8,2,4,"#ef4444");
    break;
    case"lever":e.clearRect(t,a,16,16),s(4,11,8,5,"#64748b"),s(5,12,6,3,"#94a3b8"),s(7,3,2,9,"#92400e"),s(6,2,4,3,"#ef4444"),s(7,2,2,1,"#fca5a5");
    break;
    case"pressure_plate":e.clearRect(t,a,16,16),s(1,11,14,4,"#7c8594"),s(2,10,12,3,"#cbd5e1"),s(3,10,10,1,"#f8fafc");
    break;
    case"redstone_wire":e.clearRect(t,a,16,16),s(6,1,4,14,"#dc2626"),s(1,6,14,4,"#dc2626"),s(7,2,2,12,"#ef4444"),s(2,7,12,2,"#ef4444"),s(6,6,4,4,"#fca5a5");
    break;
    case"brewing_stand":e.clearRect(t,a,16,16),s(2,13,12,3,"#475569"),s(7,2,2,11,"#f59e0b"),s(3,5,10,2,"#fbbf24"),s(2,8,4,5,"#38bdf8"),s(10,8,4,5,"#c084fc"),s(3,9,2,3,"#bae6fd"),s(11,9,2,3,"#f5d0fe");
    break;
    case"beacon":s(0,0,16,16,"rgba(186,230,253,0.45)"),s(0,0,16,1,"#e0f2fe"),s(0,15,16,1,"#e0f2fe"),s(0,0,1,16,"#e0f2fe"),s(15,0,1,16,"#e0f2fe"),s(2,12,12,3,"#1e1b2e"),s(4,4,8,8,"#0ea5e9"),s(5,5,6,6,"#7dd3fc"),s(6,6,4,4,"#ffffff");
    break;
    default:f("#94a3b8","#64748b","#cbd5e1",7)
  }
}export function createTextureAtlas(){
  const t=document.createElement("canvas");
  t.width=16*ATLAS_COLS,t.height=16*ATLAS_ROWS;
  const a=t.getContext("2d");
  a.clearRect(0,0,t.width,t.height);
  for(let t=0;t<TILE_NAMES.length;t++){
    e(a,16*(t%ATLAS_COLS),16*Math.floor(t/ATLAS_COLS),TILE_NAMES[t])
  }const o=new THREE.CanvasTexture(t);
  return o.magFilter=THREE.NearestFilter,o.minFilter=THREE.NearestFilter,o.generateMipmaps=!1,o.userData={
    canvas:t,ctx:a,lastStep:-1
  },o
}export function updateAnimatedAtlas(e,t,_r=4.5){
  const a=e?.userData;
  if(!a?.ctx)return;
  const o=Math.floor(_r*t);
  if(o===a.lastStep)return;
  a.lastStep=o;
  const s=a.ctx,f=16*(27%ATLAS_COLS),c=16*Math.floor(27/ATLAS_COLS);
  s.clearRect(f,c,16,16),s.fillStyle="rgba(24, 128, 224, 0.84)",s.fillRect(f,c,16,16);
  for(let e=0;e<16;e+=3){
    const t=(2*e+o)%16;
    s.fillStyle="rgba(125, 211, 252, 0.78)",s.fillRect(f+t,c+e,Math.min(5,16-t),1),t>11&&s.fillRect(f,c+e,t-11,1)
  }for(let e=1;e<16;e+=4){
    const t=(3*e+16-o%16)%16;
    s.fillStyle="rgba(224, 242, 254, 0.58)",s.fillRect(f+t,c+e,Math.min(3,16-t),1)
  }const n=16*(66%ATLAS_COLS),l=16*Math.floor(66/ATLAS_COLS);
  s.fillStyle="#d9480f",s.fillRect(n,l,16,16);
  for(let e=0;e<16;e+=2){
    const t=(3*e+o)%16;
    s.fillStyle="#f97316",s.fillRect(n+t,l+e,Math.min(6,16-t),2),t>10&&s.fillRect(n,l+e,t-10,2)
  }const r=[[1,2,5,3],[9,1,6,3],[3,7,6,4],[11,8,4,3],[2,13,7,2],[10,12,5,3]];
  for(let e=0;e<r.length;e++){
    const[t,a,f,c]=r[e],i=(o+e)%4,b=(t+(1===i?1:3===i?15:0))%16,d=(a+(i>=2?1:0))%16;
    s.fillStyle="#fb923c",s.fillRect(n+b,l+d,Math.min(f,16-b),Math.min(c,16-d)),s.fillStyle=(o+e)%2==0?"#fef08a":"#fde047",s.fillRect(n+(b+1)%16,l+(d+1)%16,Math.max(1,Math.min(f-2,15-b)),Math.max(1,Math.min(c-2,15-d)))
  }const i=16*(71%ATLAS_COLS),b=16*Math.floor(71/ATLAS_COLS);
  s.fillStyle="rgba(107, 33, 168, 0.88)",s.fillRect(i,b,16,16);
  for(let e=0;e<16;e+=2){
    const t=(2*e+2*o)%16;
    s.fillStyle="rgba(192, 132, 252, 0.85)",s.fillRect(i+t,b+e,Math.min(5,16-t),2);
    const a=(16-(3*e+o)%16)%16;
    s.fillStyle="rgba(240, 171, 252, 0.72)",s.fillRect(i+a,b+(e+1)%16,Math.min(3,16-a),1)
  }e.needsUpdate=!0
}const t={
  grass:"grass_side",dirt:"dirt",stone:"stone",deepslate:"deepslate",coal:"coal",iron:"iron",diamond:"diamond",log:"log_side",birch_log:"birch_side",leaves:"leaves",snow_leaves:"snow_leaves",plank:"plank",sand:"sand",snow:"snow",cactus:"cactus_side",torch:"torch",furnace:"furnace_front",chest:"chest_front",bed:"bed_top",glass:"glass",water:"water",bedrock:"bedrock",tall_grass:"tall_grass",flower:"flower",tnt:"tnt_side",savanna_grass:"savanna_grass_side",jungle_grass:"jungle_grass_side",acacia_log:"acacia_log_side",acacia_leaves:"acacia_leaves",jungle_log:"jungle_log_side",jungle_leaves:"jungle_leaves",sandstone:"sandstone",stone_bricks:"stone_bricks",clay:"clay",bricks:"bricks",bookshelf:"bookshelf",glowstone:"glowstone",pumpkin:"pumpkin_side",jack_o_lantern:"jack_front",ladder:"ladder",fence:"plank",door_closed:"door",door_open:"door",gravel:"gravel",farmland:"farmland_side",wheat_0:"wheat_0",wheat_1:"wheat_1",wheat_2:"wheat_2",wood_slab:"wood_slab_icon",stone_slab:"stone_slab_icon",wood_stairs:"wood_stairs_icon",stone_stairs:"stone_stairs_icon",wool:"wool",obsidian:"obsidian",lava:"lava",enchant_table:"enchant_top",fence_gate_closed:"plank",fence_gate_open:"plank",rail:"rail",sign:"sign",nether_portal:"nether_portal",crafting_table:"crafting_top",gold:"gold",sapling:"sapling",lantern:"lantern",cobblestone:"cobblestone",iron_block:"iron_block",gold_block:"gold_block",diamond_block:"diamond_block",netherrack:"netherrack",soul_sand:"soul_sand",nether_brick:"nether_brick",quartz_ore:"quartz_ore",redstone_ore:"redstone_ore",redstone_lamp:"redstone_lamp_off",redstone_lamp_on:"redstone_lamp_on",piston:"piston_side",lever:"lever",lever_on:"lever",pressure_plate:"pressure_plate",redstone_wire:"redstone_wire",brewing_stand:"brewing_stand",beacon:"beacon"
};
export function createBlockTexture(a){
  const o=document.createElement("canvas");
  o.width=16,o.height=16;
  e(o.getContext("2d"),0,0,t[a]||a);
  const s=new THREE.CanvasTexture(o);
  return s.magFilter=THREE.NearestFilter,s.minFilter=THREE.NearestFilter,s.generateMipmaps=!1,{
    texture:s,dataUrl:o.toDataURL()
  }
}const a=new Map;
function o(e,t,o,s,f={}){
  let r=a.get(e);
  if(!r){
    const c=document.createElement("canvas");
    c.width=8,c.height=8;
    const n=c.getContext("2d");
    n.fillStyle=t,n.fillRect(0,0,8,8);
    let l=0;
    for(let t=0;t<e.length;t++)l=31*l+e.charCodeAt(t)|0;
    for(let e=0;e<8;e++)for(let t=0;t<8;t++){
      const a=Math.abs(17*t+31*e+l^7*t)%7;
      0===a||3===a?(n.fillStyle=o,n.fillRect(t,e,1,1)):1===a&&(n.fillStyle=s,n.fillRect(t,e,1,1))
    }f.draw&&f.draw(n),r=new THREE.CanvasTexture(c),r.magFilter=THREE.NearestFilter,r.minFilter=THREE.NearestFilter,r.generateMipmaps=!1,a.set(e,r)
  }return new THREE.MeshLambertMaterial({
    map:r,color:f.tint||"#ffffff"
  })
}export function createMobMesh(e){
  const t=new THREE.Group,a=new THREE.MeshBasicMaterial({
    color:"#0f172a"
  }),s=[],f=[];
  if("zombie"===e){
    const e=o("z_skin","#4d8b31","#386b22","#62a642"),c=o("z_shirt","#0284c7","#0369a1","#38bdf8"),n=o("z_pants","#3b2f63","#291f4a","#524385"),l=new THREE.BoxGeometry(.24,.65,.24);
    l.translate(0,-.325,0);
    const r=new THREE.Mesh(l,n);
    r.position.set(-.14,.65,0);
    const i=new THREE.Mesh(l,n);
    i.position.set(.14,.65,0),s.push(r,i);
    const b=new THREE.Mesh(new THREE.BoxGeometry(.54,.66,.28),c);
    b.position.set(0,.98,0);
    const d=new THREE.Mesh(new THREE.BoxGeometry(.48,.48,.48),e);
    d.position.set(0,1.56,0);
    const E=new THREE.Mesh(new THREE.BoxGeometry(.08,.06,.02),a);
    E.position.set(-.1,1.58,-.25);
    const _=new THREE.Mesh(new THREE.BoxGeometry(.08,.06,.02),a);
    _.position.set(.1,1.58,-.25);
    const h=new THREE.BoxGeometry(.18,.2,.62),R=new THREE.Mesh(h,e);
    R.position.set(-.37,1.15,-.25);
    const w=new THREE.Mesh(h,e);
    w.position.set(.37,1.15,-.25),f.push(R,w),t.add(r,i,b,d,E,_,R,w)
  }else if("skeleton"===e){
    const e=o("s_bone","#e2e8f0","#94a3b8","#ffffff",{
      draw:e=>{
        e.fillStyle="#64748b",e.fillRect(1,2,6,1),e.fillRect(1,5,6,1)
      }
    }),c=o("s_bow","#78350f","#451a03","#a16207"),n=new THREE.BoxGeometry(.14,.7,.14);
    n.translate(0,-.35,0);
    const l=new THREE.Mesh(n,e);
    l.position.set(-.13,.7,0);
    const r=new THREE.Mesh(n,e);
    r.position.set(.13,.7,0),s.push(l,r);
    const i=new THREE.Mesh(new THREE.BoxGeometry(.46,.64,.22),e);
    i.position.set(0,1,0);
    const b=new THREE.Mesh(new THREE.BoxGeometry(.46,.46,.46),e);
    b.position.set(0,1.58,0);
    const d=new THREE.Mesh(new THREE.BoxGeometry(.09,.08,.02),a);
    d.position.set(-.1,1.58,-.24);
    const E=new THREE.Mesh(new THREE.BoxGeometry(.09,.08,.02),a);
    E.position.set(.1,1.58,-.24);
    const _=new THREE.BoxGeometry(.12,.14,.56),h=new THREE.Mesh(_,e);
    h.position.set(-.32,1.15,-.22);
    const R=new THREE.Mesh(_,e);
    R.position.set(.32,1.15,-.22),f.push(h,R);
    const w=new THREE.Mesh(new THREE.BoxGeometry(.08,.62,.08),c);
    w.position.set(.34,1.18,-.52),t.add(l,r,i,b,d,E,h,R,w)
  }else if("creeper"===e){
    const e=o("c_camo","#e5e7eb","#9ca3af","#ffffff",{
      tint:"#22c55e",unique:!0
    }),f=new THREE.BoxGeometry(.22,.42,.22);
    f.translate(0,-.21,0);
    for(const[a,o]of[[-.14,-.16],[.14,-.16],[.14,.16],[-.14,.16]]){
      const c=new THREE.Mesh(f,e);
      c.position.set(a,.42,o),t.add(c),s.push(c)
    }const c=new THREE.Mesh(new THREE.BoxGeometry(.46,.78,.28),e);
    c.position.set(0,.81,0);
    const n=new THREE.Mesh(new THREE.BoxGeometry(.5,.5,.5),e);
    n.position.set(0,1.45,0);
    const l=new THREE.Mesh(new THREE.BoxGeometry(.11,.11,.02),a);
    l.position.set(-.12,1.5,-.26);
    const r=new THREE.Mesh(new THREE.BoxGeometry(.11,.11,.02),a);
    r.position.set(.12,1.5,-.26);
    const i=new THREE.Mesh(new THREE.BoxGeometry(.14,.16,.02),a);
    i.position.set(0,1.34,-.26),t.add(c,n,l,r,i),t.userData.creeperMat=e
  }else if("pig"===e){
    const e=o("p_skin","#f9a8d4","#f472b6","#fbcfe8"),f=o("p_snout","#f472b6","#db2777","#f9a8d4"),c=new THREE.BoxGeometry(.18,.32,.18);
    c.translate(0,-.16,0);
    for(const[a,o]of[[-.2,-.28],[.2,-.28],[.2,.28],[-.2,.28]]){
      const f=new THREE.Mesh(c,e);
      f.position.set(a,.32,o),t.add(f),s.push(f)
    }const n=new THREE.Mesh(new THREE.BoxGeometry(.62,.5,.9),e);
    n.position.set(0,.52,0);
    const l=new THREE.Mesh(new THREE.BoxGeometry(.44,.42,.42),e);
    l.position.set(0,.65,-.56);
    const r=new THREE.Mesh(new THREE.BoxGeometry(.22,.16,.12),f);
    r.position.set(0,.58,-.8);
    const i=new THREE.Mesh(new THREE.BoxGeometry(.06,.06,.02),a);
    i.position.set(-.12,.72,-.78);
    const b=new THREE.Mesh(new THREE.BoxGeometry(.06,.06,.02),a);
    b.position.set(.12,.72,-.78),t.add(n,l,r,i,b)
  }else if("sheep"===e){
    const e=o("sh_wool","#f8fafc","#cbd5e1","#ffffff"),f=o("sh_face","#d6b89c","#b89678","#e8d0b8"),c=new THREE.BoxGeometry(.18,.38,.18);
    c.translate(0,-.19,0);
    for(const[e,a]of[[-.22,-.32],[.22,-.32],[.22,.32],[-.22,.32]]){
      const o=new THREE.Mesh(c,f);
      o.position.set(e,.38,a),t.add(o),s.push(o)
    }const n=new THREE.Mesh(new THREE.BoxGeometry(.76,.62,1.04),e);
    n.position.set(0,.66,0);
    const l=new THREE.Mesh(new THREE.BoxGeometry(.42,.42,.48),f);
    l.position.set(0,.84,-.66);
    const r=new THREE.Mesh(new THREE.BoxGeometry(.46,.16,.44),e);
    r.position.set(0,1.06,-.62);
    const i=new THREE.Mesh(new THREE.BoxGeometry(.06,.06,.02),a);
    i.position.set(-.12,.88,-.91);
    const b=new THREE.Mesh(new THREE.BoxGeometry(.06,.06,.02),a);
    b.position.set(.12,.88,-.91),t.add(n,l,r,i,b)
  }else if("villager"===e){
    const e=o("v_skin","#e5b892","#c8966e","#f3cfa8"),a=o("v_robe","#7c2d12","#571e0a","#9a3412"),f=o("v_apron","#15803d","#14532d","#22c55e"),c=new THREE.BoxGeometry(.2,.66,.2);
    c.translate(0,-.33,0);
    const n=new THREE.Mesh(c,a);
    n.position.set(-.13,.66,0);
    const l=new THREE.Mesh(c,a);
    l.position.set(.13,.66,0),s.push(n,l);
    const r=new THREE.Mesh(new THREE.BoxGeometry(.54,.72,.32),a);
    r.position.set(0,.98,0);
    const i=new THREE.Mesh(new THREE.BoxGeometry(.56,.44,.34),f);
    i.position.set(0,.88,0);
    const b=new THREE.Mesh(new THREE.BoxGeometry(.46,.56,.46),e);
    b.position.set(0,1.62,0);
    const d=new THREE.Mesh(new THREE.BoxGeometry(.12,.2,.14),e);
    d.position.set(0,1.52,-.28);
    const E=new THREE.Mesh(new THREE.BoxGeometry(.08,.07,.02),new THREE.MeshBasicMaterial({
      color:"#10b981"
    }));
    E.position.set(-.11,1.66,-.24);
    const _=new THREE.Mesh(new THREE.BoxGeometry(.08,.07,.02),new THREE.MeshBasicMaterial({
      color:"#10b981"
    }));
    _.position.set(.11,1.66,-.24);
    const h=new THREE.Mesh(new THREE.BoxGeometry(.62,.22,.22),a);
    h.position.set(0,1.04,-.2),t.add(n,l,r,i,b,d,E,_,h)
  }else if("spider"===e){
    const e=o("sp_body","#27272a","#18181b","#3f3f46"),f=new THREE.MeshBasicMaterial({
      color:"#ef4444"
    }),n=new THREE.Mesh(new THREE.BoxGeometry(.64,.36,.74),e);
    n.position.set(0,.44,.32);
    const r=new THREE.Mesh(new THREE.BoxGeometry(.44,.32,.44),e);
    r.position.set(0,.4,-.24);
    const i=new THREE.Mesh(new THREE.BoxGeometry(.42,.3,.42),e);
    i.position.set(0,.42,-.64);
    for(const[e,a]of[[-.13,.46],[.13,.46],[-.06,.38],[.06,.38]]){
      const o=new THREE.Mesh(new THREE.BoxGeometry(.06,.05,.02),f);
      o.position.set(e,a,-.86),t.add(o)
    }const l=new THREE.BoxGeometry(.68,.1,.1);
    for(const[a,o,f]of[[-.52,-.38,.35],[-.56,-.12,.15],[-.56,.14,-.15],[-.52,.38,-.35],[.52,-.38,-.35],[.56,-.12,-.15],[.56,.14,.15],[.52,.38,.35]]){
      const n=new THREE.Mesh(l,e);
      n.position.set(a,.28,o),n.rotation.z=a<0?.42:-.42,n.rotation.y=f,t.add(n),s.push(n)
    }t.add(n,r,i)
  }else if("blaze"===e){
    const e=o("bl_head","#f59e0b","#d97706","#fde047"),c=o("bl_rod","#facc15","#b45309","#fef9c3"),n=new THREE.MeshBasicMaterial({color:"#fef08a"}),l=new THREE.Mesh(new THREE.BoxGeometry(.52,.52,.52),e);
    l.position.set(0,1.5,0);
    const r=new THREE.Mesh(new THREE.BoxGeometry(.1,.08,.02),n),i=new THREE.Mesh(new THREE.BoxGeometry(.1,.08,.02),n);
    r.position.set(-.12,1.52,-.27),i.position.set(.12,1.52,-.27);
    const b=[];
    for(let e=0;e<4;e++){
      const a=e*Math.PI/2,o=new THREE.Mesh(new THREE.BoxGeometry(.12,.68,.12),c);
      o.position.set(.52*Math.cos(a),1.05,.52*Math.sin(a)),t.add(o),b.push(o)
    }t.add(l,r,i),t.userData.rods=b
  }else if("ghast"===e){
    const e=o("gh_body","#f1f5f9","#cbd5e1","#ffffff"),c=new THREE.Mesh(new THREE.BoxGeometry(1.75,1.75,1.75),e);
    c.position.set(0,1.8,0);
    const n=new THREE.Mesh(new THREE.BoxGeometry(.26,.16,.04),a),l=new THREE.Mesh(new THREE.BoxGeometry(.26,.16,.04),a),r=new THREE.Mesh(new THREE.BoxGeometry(.34,.28,.04),new THREE.MeshBasicMaterial({color:"#991b1b"}));
    n.position.set(-.42,2,-.89),l.position.set(.42,2,-.89),r.position.set(0,1.5,-.89);
    for(let a=-1;a<=1;a++)for(let o=-1;o<=1;o++){
      const n=new THREE.Mesh(new THREE.BoxGeometry(.16,.9,.16),e);
      n.position.set(.48*a,.52,.48*o),t.add(n),s.push(n)
    }t.add(c,n,l,r)
  }else if("wither"===e){
    const e=o("wi_bone","#18181b","#09090b","#3f3f46"),c=new THREE.MeshBasicMaterial({color:"#38bdf8"}),n=new THREE.Mesh(new THREE.BoxGeometry(.42,1.45,.28),e);
    n.position.set(0,1.4,0);
    for(const a of[1.15,1.45,1.75]){
      const o=new THREE.Mesh(new THREE.BoxGeometry(.95,.14,.32),e);
      o.position.set(0,a,0),t.add(o)
    }const l=new THREE.Mesh(new THREE.BoxGeometry(1.65,.22,.22),e);
    l.position.set(0,2.1,0);
    for(const[a,o,n]of[[0,2.45,.58],[-.74,2.32,.44],[.74,2.32,.44]]){
      const l=new THREE.Mesh(new THREE.BoxGeometry(n,n,n),e);
      l.position.set(a,o,0);
      const r=new THREE.Mesh(new THREE.BoxGeometry(.1,.08,.03),c),i=new THREE.Mesh(new THREE.BoxGeometry(.1,.08,.03),c);
      r.position.set(a-.11,o+.04,-n/2-.02),i.position.set(a+.11,o+.04,-n/2-.02),t.add(l,r,i)
    }t.add(n,l),t.userData.isBoss=!0
  }else if("wolf"===e){
    const e=o("wf_fur","#cbd5e1","#94a3b8","#f8fafc"),c=o("wf_dark","#64748b","#475569","#94a3b8"),n=new THREE.BoxGeometry(.14,.38,.14);
    n.translate(0,-.19,0);
    for(const[a,o]of[[-.16,-.26],[.16,-.26],[.16,.26],[-.16,.26]]){
      const c=new THREE.Mesh(n,e);
      c.position.set(a,.38,o),t.add(c),s.push(c)
    }const l=new THREE.Mesh(new THREE.BoxGeometry(.46,.42,.78),e);
    l.position.set(0,.56,0);
    const r=new THREE.Mesh(new THREE.BoxGeometry(.4,.38,.4),e);
    r.position.set(0,.72,-.54);
    const i=new THREE.Mesh(new THREE.BoxGeometry(.2,.16,.22),c);
    i.position.set(0,.64,-.8);
    const b=new THREE.Mesh(new THREE.BoxGeometry(.12,.14,.08),e),d=new THREE.Mesh(new THREE.BoxGeometry(.12,.14,.08),e);
    b.position.set(-.13,.96,-.5),d.position.set(.13,.96,-.5);
    const E=new THREE.Mesh(new THREE.BoxGeometry(.12,.12,.38),e);
    E.position.set(0,.66,.54),E.rotation.x=.35;
    const _=new THREE.Mesh(new THREE.BoxGeometry(.44,.14,.14),new THREE.MeshLambertMaterial({color:"#ef4444"}));
    _.position.set(0,.68,-.36),_.visible=!1;
    const h=new THREE.Mesh(new THREE.BoxGeometry(.06,.06,.02),a),R=new THREE.Mesh(new THREE.BoxGeometry(.06,.06,.02),a);
    h.position.set(-.1,.78,-.75),R.position.set(.1,.78,-.75),t.add(l,r,i,b,d,E,_,h,R),t.userData.collar=_
  }else{
    const e=o("cw_hide","#6b4423","#4a2e16","#8a5b32"),f=o("cw_spot","#f1f5f9","#cbd5e1","#ffffff"),c=new THREE.BoxGeometry(.2,.45,.2);
    c.translate(0,-.225,0);
    for(const[a,o]of[[-.24,-.36],[.24,-.36],[.24,.36],[-.24,.36]]){
      const f=new THREE.Mesh(c,e);
      f.position.set(a,.45,o),t.add(f),s.push(f)
    }const n=new THREE.Mesh(new THREE.BoxGeometry(.74,.62,1.12),e);
    n.position.set(0,.74,0);
    const l=new THREE.Mesh(new THREE.BoxGeometry(.76,.3,.42),f);
    l.position.set(0,.8,.12);
    const r=new THREE.Mesh(new THREE.BoxGeometry(.46,.46,.46),e);
    r.position.set(0,.94,-.68);
    const i=new THREE.Mesh(new THREE.BoxGeometry(.06,.06,.02),a);
    i.position.set(-.14,1,-.92);
    const b=new THREE.Mesh(new THREE.BoxGeometry(.06,.06,.02),a);
    b.position.set(.14,1,-.92),t.add(n,l,r,i,b)
  }t.traverse((e=>{
    e.isMesh&&(e.castShadow=!0,e.receiveShadow=!0)
  }));
  const c=new THREE.Mesh(new THREE.PlaneGeometry(.92,.13),new THREE.MeshBasicMaterial({
    color:"#0f172a",side:THREE.DoubleSide
  })),n=new THREE.MeshBasicMaterial({
    color:"#22c55e",side:THREE.DoubleSide
  }),l=new THREE.Mesh(new THREE.PlaneGeometry(.86,.08),n);
  l.position.z=.005;
  const r=new THREE.Group;
  return r.add(c,l),r.position.set(0,"pig"===e||"spider"===e||"wolf"===e?1.15:"cow"===e||"sheep"===e?1.48:"ghast"===e||"wither"===e?3.1:2.12,0),r.visible=!1,t.add(r),t.userData.hpBar=r,t.userData.hpFill=l,t.userData.hpFillMat=n,t.userData.legs=s,t.userData.arms=f,t
}export function createMinecartMesh(){
  const g=new THREE.Group,m=o("mc_iron","#94a3b8","#64748b","#cbd5e1"),d=o("mc_in","#334155","#1e293b","#475569"),w=new THREE.MeshLambertMaterial({color:"#1e293b"});
  const bot=new THREE.Mesh(new THREE.BoxGeometry(.88,.14,1.08),d);
  bot.position.set(0,.16,0);
  const f1=new THREE.Mesh(new THREE.BoxGeometry(.88,.54,.1),m);f1.position.set(0,.46,.5);
  const f2=new THREE.Mesh(new THREE.BoxGeometry(.88,.54,.1),m);f2.position.set(0,.46,-.5);
  const s1=new THREE.Mesh(new THREE.BoxGeometry(.1,.54,1.08),m);s1.position.set(-.4,.46,0);
  const s2=new THREE.Mesh(new THREE.BoxGeometry(.1,.54,1.08),m);s2.position.set(.4,.46,0);
  g.add(bot,f1,f2,s1,s2);
  for(const[x,z]of[[-.36,-.34],[.36,-.34],[-.36,.34],[.36,.34]]){
    const wh=new THREE.Mesh(new THREE.BoxGeometry(.1,.18,.18),w);
    wh.position.set(x,.09,z),g.add(wh)
  }return g
}export function createItemIcon(e,t={}){
  const a=document.createElement("canvas");
  a.width=16,a.height=16;
  const o=a.getContext("2d");
  o.clearRect(0,0,16,16);
  const s=(e,t,a,s,f)=>{
    o.fillStyle=f,o.fillRect(e,t,a,s)
  },f=(e,t,a)=>{
    o.fillStyle=a,o.fillRect(e,t,1,1)
  },c={
    wood:{
      hi:"#d4a373",mid:"#b08968",lo:"#7f5539",out:"#4a2e16"
    },stone:{
      hi:"#cbd5e1",mid:"#94a3b8",lo:"#64748b",out:"#334155"
    },iron:{
      hi:"#ffffff",mid:"#e2e8f0",lo:"#94a3b8",out:"#475569"
    },diamond:{
      hi:"#a5f3fc",mid:"#38bdf8",lo:"#0284c7",out:"#0c4a6e"
    },gold:{
      hi:"#fef08a",mid:"#facc15",lo:"#ca8a04",out:"#713f12"
    }
  }[e.startsWith("diamond")?"diamond":e.startsWith("gold")?"gold":e.startsWith("iron")?"iron":e.startsWith("stone")?"stone":"wood"];
  if("pick"===t.toolType){
    for(let e=0;e<9;e++)f(2+e,13-e,"#7c4d25"),f(3+e,13-e,"#a16207");
    const e=[[5,2],[6,2],[7,2],[8,2],[9,2],[10,2],[4,3],[5,3],[6,3],[7,3],[8,3],[9,3],[10,3],[11,3],[10,4],[11,4],[12,4],[11,5],[12,5],[13,5],[12,6],[13,6],[12,7],[13,7],[13,8],[13,9]];
    for(const[t,a]of e)f(t,a,c.mid);
    for(const[e,t]of[[5,2],[6,2],[7,2],[8,2],[9,2],[10,2],[11,3],[12,4],[13,5],[13,6]])f(e,t,c.hi);
    for(const[e,t]of[[4,3],[10,4],[11,5],[12,7],[13,9]])f(e,t,c.out)
  }else if("sword"===t.toolType){
    s(2,12,2,2,"#5c3a1d"),f(4,11,"#854d0e"),f(5,10,"#854d0e"),f(3,8,"#78350f"),f(4,9,"#a16207"),f(5,9,"#d97706"),f(6,10,"#a16207"),f(7,11,"#78350f");
    for(let e=0;e<8;e++)f(6+e,9-e,c.lo),f(6+e,8-e,c.mid),f(7+e,8-e,c.hi);
    f(13,2,c.hi),f(14,1,c.hi),f(14,2,c.mid)
  }else if("bow"===t.toolType){
    for(const[e,t]of[[5,2],[6,2],[7,3],[8,4],[9,5],[10,6],[10,7],[10,8],[10,9],[9,10],[8,11],[7,12],[6,13],[5,13]])f(e,t,"#92400e");
    for(const[e,t]of[[6,3],[7,4],[8,5],[9,6],[9,7],[9,8],[9,9],[8,10],[7,11],[6,12]])f(e,t,"#d97706");
    for(let e=3;e<=12;e++)f(5,e,"#e2e8f0")
  }else if("arrow"===e){
    for(let e=0;e<9;e++)f(3+e,12-e,"#a16207");
    s(11,2,3,2,"#cbd5e1"),f(13,4,"#94a3b8"),s(2,11,2,2,"#f8fafc"),f(4,13,"#ef4444")
  }else if("bucket"===e||"water_bucket"===e)s(4,5,8,8,"#94a3b8"),s(5,6,6,6,"#cbd5e1"),s(3,5,10,2,"#e2e8f0"),s(5,13,6,1,"#64748b"),"water_bucket"===e?(s(4,5,8,3,"#3b82f6"),s(5,6,6,1,"#93c5fd")):s(5,5,6,2,"#475569");
  else if("armor"===t.kind){
    if("head"===t.slot)s(3,4,10,8,c.mid),s(4,3,8,2,c.hi),s(4,9,8,3,c.lo),o.clearRect(5,8,6,4),s(3,4,1,8,c.out),s(12,4,1,8,c.out);
    else if("legs"===t.slot)s(4,2,8,4,c.mid),s(4,2,8,1,c.hi),s(4,6,3,8,c.mid),s(9,6,3,8,c.mid),s(4,12,3,2,c.lo),s(9,12,3,2,c.lo),s(4,6,1,8,c.out),s(11,6,1,8,c.out);
    else if("feet"===t.slot)s(2,7,5,6,c.mid),s(9,7,5,6,c.mid),s(2,11,5,2,c.lo),s(9,11,5,2,c.lo),s(3,7,3,1,c.hi),s(10,7,3,1,c.hi);
    else s(3,2,3,3,c.mid),s(10,2,3,3,c.mid),s(2,3,12,4,c.mid),s(4,5,8,9,c.mid),s(3,2,3,1,c.hi),s(10,2,3,1,c.hi),s(5,5,6,2,c.hi),s(4,12,8,2,c.lo),o.clearRect(6,2,4,3),s(7,7,2,4,c.out),s(4,5,1,9,c.out),s(11,5,1,9,c.out)
  }
  else if("apple"===e)s(7,2,2,2,"#78350f"),s(9,2,3,2,"#22c55e"),s(4,4,8,9,"#dc2626"),s(3,5,10,7,"#ef4444"),s(5,13,6,1,"#991b1b"),s(5,6,2,3,"#fca5a5"),s(10,8,2,3,"#b91c1c");
  else if("raw_meat"===e)s(3,5,10,7,"#f87171"),s(4,4,8,9,"#ef4444"),s(5,6,6,4,"#fecaca"),s(6,7,4,2,"#dc2626"),s(11,6,2,2,"#fef2f2");
  else if("cooked_meat"===e||"meat"===e)s(3,5,10,7,"#92400e"),s(4,4,8,9,"#78350f"),s(5,6,6,4,"#b45309"),s(6,7,3,2,"#d97706"),s(11,6,2,2,"#fde68a");
  else if("coal"===e)s(4,4,8,8,"#1e293b"),s(3,6,10,5,"#0f172a"),s(5,3,6,10,"#1e293b"),s(5,5,3,2,"#475569"),s(9,8,2,2,"#020617");
  else if("iron"===e)s(4,4,8,8,"#94a3b8"),s(3,6,10,5,"#64748b"),s(5,5,3,3,"#e2a378"),s(9,7,3,3,"#f5c7a3"),s(6,9,3,2,"#c9885c");
  else if("iron_ingot"===e)s(3,6,10,5,"#cbd5e1"),s(4,5,8,2,"#f8fafc"),s(2,8,12,3,"#94a3b8"),s(4,7,6,1,"#ffffff"),s(3,11,10,1,"#475569");
  else if("diamond"===e)s(6,2,4,12,"#38bdf8"),s(4,4,8,8,"#0ea5e9"),s(3,6,10,4,"#38bdf8"),s(6,4,3,3,"#e0f2fe"),s(5,7,2,2,"#7dd3fc"),s(9,8,2,3,"#0369a1");
  else if("stick"===e)for(let e=0;e<10;e++)f(3+e,12-e,"#78350f"),f(3+e,11-e,"#b45309"),f(4+e,12-e,"#92400e");
  else if("bone"===e){
    s(3,10,3,3,"#f1f5f9"),s(10,3,3,3,"#f1f5f9"),s(2,11,2,2,"#cbd5e1"),s(12,3,2,2,"#cbd5e1");
    for(let e=0;e<7;e++)f(5+e,10-e,"#f8fafc"),f(5+e,9-e,"#e2e8f0"),f(6+e,10-e,"#cbd5e1")
  }else if("gunpowder"===e){
    s(4,6,8,6,"#475569"),s(5,4,6,8,"#64748b"),s(3,8,10,4,"#334155");
    for(const[e,t,a]of[[5,5,"#94a3b8"],[8,6,"#cbd5e1"],[6,8,"#1e293b"],[10,9,"#94a3b8"],[7,10,"#0f172a"]])f(e,t,a)
  }else if("hoe"===t.toolType){
    for(let e=0;e<9;e++)f(2+e,13-e,"#7c4d25"),f(3+e,13-e,"#a16207");
    for(const[e,t]of[[6,2],[7,2],[8,2],[9,2],[10,2],[11,2],[5,3],[6,3],[7,3],[8,3],[9,3],[10,3],[11,3],[12,3],[11,4],[12,4]])f(e,t,c.mid);
    for(const[e,t]of[[6,2],[7,2],[8,2],[9,2],[10,2],[11,2]])f(e,t,c.hi);
    for(const[e,t]of[[5,3],[12,4]])f(e,t,c.out)
  }else if("wheat_seeds"===e)for(const[e,t,a]of[[4,9,"#65a30d"],[5,8,"#84cc16"],[8,10,"#4d7c0f"],[9,9,"#84cc16"],[11,7,"#65a30d"],[7,6,"#a3e635"],[6,11,"#4d7c0f"],[10,11,"#65a30d"]])s(e,t,2,2,a);
  else if("wheat"===e){
    for(let e=0;e<9;e++)f(3+e,12-e,"#ca8a04"),f(4+e,12-e,"#eab308"),f(3+e,11-e,"#fef08a");
    s(9,2,4,4,"#facc15"),s(10,3,2,2,"#fef08a"),s(5,9,3,2,"#a16207")
  }else if("bread"===e)s(3,6,10,6,"#b45309"),s(4,5,8,6,"#d97706"),s(5,6,6,3,"#f59e0b"),s(5,6,2,1,"#fef08a"),s(9,7,2,1,"#fef08a"),s(3,11,10,1,"#78350f");
  else if("axe"===t.toolType){
    for(let e=0;e<9;e++)f(2+e,13-e,"#7c4d25"),f(3+e,13-e,"#a16207");
    s(7,2,5,4,c.mid),s(6,3,2,4,c.hi),s(10,5,3,3,c.mid),s(12,6,1,2,c.out),s(7,2,4,1,c.hi)
  }else if("shovel"===t.toolType){
    for(let e=0;e<8;e++)f(2+e,13-e,"#7c4d25"),f(3+e,13-e,"#a16207");
    s(9,2,5,5,c.mid),s(10,2,3,2,c.hi),s(13,5,1,2,c.out),s(9,6,2,1,c.lo)
  }else if("shield"===e)s(3,2,10,9,"#94a3b8"),s(4,11,8,2,"#94a3b8"),s(6,13,4,2,"#64748b"),s(4,3,8,7,"#a16207"),s(5,4,6,5,"#c4935a"),s(7,3,2,8,"#cbd5e1"),s(4,6,8,2,"#cbd5e1");
  else if("boat"===e)s(2,8,12,4,"#7c4d25"),s(3,7,10,4,"#a16207"),s(4,8,8,2,"#d4a373"),s(1,9,2,2,"#5c3818"),s(13,9,2,2,"#5c3818"),s(3,12,10,1,"#38bdf8");
  else if("emerald"===e)s(5,2,6,12,"#047857"),s(4,4,8,8,"#10b981"),s(5,3,6,10,"#34d399"),s(6,4,3,4,"#a7f3d0"),s(9,9,2,3,"#059669");
  else if("bonemeal"===e){
    s(4,6,8,6,"#e2e8f0"),s(5,4,6,8,"#f8fafc"),s(3,8,10,4,"#cbd5e1");
    for(const[e,t,a]of[[5,5,"#ffffff"],[8,6,"#ffffff"],[6,8,"#94a3b8"],[10,9,"#ffffff"],[7,10,"#cbd5e1"]])f(e,t,a)
  }else if("gold"===e)s(4,4,8,8,"#94a3b8"),s(3,6,10,5,"#64748b"),s(5,5,3,3,"#eab308"),s(9,7,3,3,"#facc15"),s(6,9,3,2,"#fef08a");
  else if("gold_ingot"===e)s(3,6,10,5,"#eab308"),s(4,5,8,2,"#fef08a"),s(2,8,12,3,"#ca8a04"),s(4,7,6,1,"#ffffff"),s(3,11,10,1,"#854d0e");
  else if("golden_apple"===e)s(7,2,2,2,"#78350f"),s(9,2,3,2,"#4ade80"),s(4,4,8,9,"#eab308"),s(3,5,10,7,"#facc15"),s(5,13,6,1,"#a16207"),s(5,6,2,3,"#fef9c3"),s(10,8,2,3,"#ca8a04");
  else if("lava_bucket"===e)s(4,5,8,8,"#94a3b8"),s(5,6,6,6,"#cbd5e1"),s(3,5,10,2,"#e2e8f0"),s(5,13,6,1,"#64748b"),s(4,5,8,3,"#ea580c"),s(5,6,6,1,"#fde047");
  else if("string"===e){
    for(const[e,t,a]of[[3,12,"#e2e8f0"],[4,11,"#f8fafc"],[5,10,"#cbd5e1"],[6,9,"#f8fafc"],[7,8,"#e2e8f0"],[8,7,"#f8fafc"],[9,6,"#cbd5e1"],[10,5,"#f8fafc"],[11,4,"#e2e8f0"],[9,8,"#cbd5e1"],[10,9,"#f8fafc"],[6,6,"#e2e8f0"]])s(e,t,2,2,a)
  }else if("redstone_dust"===e){
    s(4,6,8,6,"#dc2626"),s(5,4,6,8,"#ef4444"),s(3,8,10,4,"#991b1b");
    for(const[e,t,a]of[[5,5,"#fca5a5"],[8,6,"#ffffff"],[6,8,"#ef4444"],[10,9,"#fca5a5"],[7,10,"#7f1d1d"]])f(e,t,a)
  }else if("quartz"===e)s(5,3,6,10,"#e2e8f0"),s(4,5,8,6,"#f8fafc"),s(6,4,4,4,"#ffffff"),s(8,9,2,3,"#94a3b8");
  else if("blaze_rod"===e)for(let e=0;e<10;e++)f(3+e,12-e,"#ea580c"),f(3+e,11-e,"#facc15"),f(4+e,11-e,"#fef9c3");
  else if("nether_star"===e)s(7,1,2,14,"#e0f2fe"),s(1,7,14,2,"#e0f2fe"),s(4,4,8,8,"#f8fafc"),s(6,6,4,4,"#ffffff"),s(5,5,2,2,"#38bdf8"),s(9,9,2,2,"#38bdf8");
  else if("minecart"===e)s(2,6,12,6,"#64748b"),s(3,7,10,4,"#94a3b8"),s(4,7,8,2,"#334155"),s(3,12,3,2,"#1e293b"),s(10,12,3,2,"#1e293b");
  else if("fishing_rod"===e){
    for(let e=0;e<9;e++)f(2+e,13-e,"#7c4d25"),f(3+e,13-e,"#a16207");
    for(let e=4;e<=11;e++)f(12,e,"#e2e8f0");
    s(11,11,3,3,"#ef4444"),s(11,12,3,1,"#f8fafc")
  }else if("raw_fish"===e)s(4,6,8,5,"#38bdf8"),s(5,5,6,7,"#0ea5e9"),s(2,6,2,5,"#0284c7"),s(11,7,2,2,"#e0f2fe"),f(11,7,"#0f172a");
  else if("cooked_fish"===e)s(4,6,8,5,"#d97706"),s(5,5,6,7,"#b45309"),s(2,6,2,5,"#78350f"),s(11,7,2,2,"#fef08a"),f(11,7,"#0f172a");
  else if("glass_bottle"===e)s(6,2,4,3,"#cbd5e1"),s(4,5,8,9,"rgba(186,230,253,0.75)"),s(5,6,6,7,"rgba(224,242,254,0.45)"),s(6,2,4,1,"#92400e");
  else if(e.startsWith("potion_")){
    const col="potion_speed"===e?"#38bdf8":"potion_strength"===e?"#dc2626":"potion_fire"===e?"#f97316":"#f43f5e";
    s(6,2,4,2,"#92400e"),s(5,4,6,2,"#cbd5e1"),s(4,6,8,8,"#e0f2fe"),s(5,7,6,6,col),s(6,8,2,3,"#ffffff")
  }else s(4,4,8,8,"#facc15"),s(5,5,6,6,"#fde047");
  const n=o.getImageData(0,0,16,16).data,l=[];
  for(let e=0;e<16;e++)for(let t=0;t<16;t++){
    if(n[4*(16*e+t)+3]>20)continue;
    (t>0&&n[4*(16*e+t-1)+3]>180||t<15&&n[4*(16*e+t+1)+3]>180||e>0&&n[4*(16*(e-1)+t)+3]>180||e<15&&n[4*(16*(e+1)+t)+3]>180)&&l.push([t,e])
  }o.fillStyle="rgba(15, 23, 42, 0.72)";
  for(const[e,t]of l)o.fillRect(e,t,1,1);
  const r=new THREE.CanvasTexture(a);
  return r.magFilter=THREE.NearestFilter,r.minFilter=THREE.NearestFilter,r.generateMipmaps=!1,{
    texture:r,dataUrl:a.toDataURL()
  }
}export function createHudIcons(){
  const e=e=>{
    const t=document.createElement("canvas");
    t.width=16,t.height=16;
    const a=t.getContext("2d");
    return e(((e,t,o,s,f)=>{
      a.fillStyle=f,a.fillRect(e,t,o,s)
    })),t.toDataURL()
  },t=(e,t,a,o)=>{
    e(2,3,4,4,o),e(10,3,4,4,o),e(1,4,14,5,o),e(2,9,12,2,o),e(4,11,8,2,o),e(6,13,4,1,o),e(7,14,2,1,o),e(3,4,3,3,t),e(10,4,3,3,t),e(2,5,12,4,t),e(3,9,10,2,t),e(5,11,6,2,t),e(7,13,2,1,t),e(4,5,2,2,a)
  },a=(e,t,a,o)=>{
    e(3,3,8,7,o),e(2,4,10,5,o),e(4,4,6,5,t),e(3,5,8,3,t),e(5,5,2,2,"#f59e0b"),e(10,9,3,3,o),e(11,10,3,3,a),e(12,11,2,2,"#ffffff")
  },o=(e,t,a,o)=>{
    e(2,2,4,4,o),e(10,2,4,4,o),e(2,4,12,5,o),e(4,6,8,8,o),e(3,3,2,3,t),e(11,3,2,3,t),e(3,5,10,3,t),e(5,6,6,7,t),e(5,6,6,2,a)
  },s=(e,t,a,o)=>{
    e(4,2,8,12,o),e(2,4,12,8,o),e(5,3,6,10,t),e(3,5,10,6,t),e(5,4,3,3,a)
  };
  return{
    heartFull:e((e=>t(e,"#ef4444","#fca5a5","#450a0a"))),heartHalf:e((e=>{
      t(e,"#334155","#475569","#0f172a"),e(2,3,4,4,"#450a0a"),e(1,4,7,5,"#450a0a"),e(2,9,6,2,"#450a0a"),e(4,11,4,2,"#450a0a"),e(6,13,2,1,"#450a0a"),e(3,4,3,3,"#ef4444"),e(2,5,6,4,"#ef4444"),e(3,9,5,2,"#ef4444"),e(5,11,3,2,"#ef4444"),e(7,13,1,1,"#ef4444"),e(4,5,2,2,"#fca5a5")
    })),heartEmpty:e((e=>t(e,"#334155","#475569","#0f172a"))),hungerFull:e((e=>a(e,"#b45309","#f1f5f9","#451a03"))),hungerHalf:e((e=>{
      a(e,"#334155","#64748b","#0f172a"),e(3,3,5,7,"#451a03"),e(2,4,6,5,"#451a03"),e(4,4,4,5,"#b45309"),e(3,5,5,3,"#b45309"),e(5,5,2,2,"#f59e0b")
    })),hungerEmpty:e((e=>a(e,"#334155","#64748b","#0f172a"))),armorFull:e((e=>o(e,"#cbd5e1","#ffffff","#334155"))),armorEmpty:e((e=>o(e,"#334155","#475569","#0f172a"))),bubbleFull:e((e=>s(e,"#38bdf8","#e0f2fe","#0369a1"))),bubbleEmpty:e((e=>s(e,"#1e293b","#334155","#0f172a"))),sun:e((e=>{
      e(4,4,8,8,"#facc15"),e(5,5,6,6,"#fef08a"),e(7,1,2,2,"#facc15"),e(7,13,2,2,"#facc15"),e(1,7,2,2,"#facc15"),e(13,7,2,2,"#facc15")
    })),moon:e((e=>{
      e(4,3,8,10,"#e2e8f0"),e(3,5,10,6,"#e2e8f0"),e(8,4,5,7,"#0f172a")
    }))
  }
}
