export const CHUNK_SIZE=16;
export const MAX_Y=128;
export const SEA_LEVEL=40;
export const LEGACY_SEA_LEVEL=24;
export const BLOCK_DEFS={
  grass:{
    name:"잔디",base:"#4ea832",accent:"#3c8924",hardness:.45,drop:"dirt",solid:!0,mat:"dirt",tiles:[0,2,1,1]
  },dirt:{
    name:"흙",base:"#8b5a2b",accent:"#6e4520",hardness:.4,drop:"dirt",solid:!0,mat:"dirt",tiles:[2,2,2,2]
  },stone:{
    name:"돌",base:"#7c8594",accent:"#606978",hardness:1.5,pickaxe:!0,drop:"stone",solid:!0,mat:"stone",tiles:[3,3,3,3]
  },deepslate:{
    name:"심층암",base:"#475569",accent:"#334155",hardness:2.2,pickaxe:!0,drop:"stone",solid:!0,mat:"stone",tiles:[4,4,4,4]
  },coal:{
    name:"석탄 광석",base:"#7c8594",accent:"#1e293b",ore:!0,hardness:1.8,pickaxe:!0,drop:"coal",solid:!0,mat:"stone",tiles:[5,5,5,5]
  },iron:{
    name:"철 광석",base:"#7c8594",accent:"#e2a378",ore:!0,hardness:2.1,pickaxe:!0,drop:"iron",solid:!0,mat:"stone",tiles:[6,6,6,6]
  },diamond:{
    name:"다이아몬드 광석",base:"#475569",accent:"#38bdf8",ore:!0,hardness:2.8,pickaxe:!0,drop:"diamond",solid:!0,mat:"stone",tiles:[7,7,7,7]
  },log:{
    name:"참나무 원목",base:"#6b4423",accent:"#4a2e16",hardness:.9,drop:"log",solid:!0,mat:"wood",tiles:[9,9,8,8]
  },birch_log:{
    name:"자작나무 원목",base:"#e2e8f0",accent:"#334155",hardness:.9,drop:"birch_log",solid:!0,mat:"wood",tiles:[11,11,10,10]
  },leaves:{
    name:"나뭇잎",base:"#2e7d32",accent:"#1b5e20",hardness:.25,drop:"leaves",solid:!0,mat:"dirt",tiles:[12,12,12,12]
  },snow_leaves:{
    name:"눈 덮인 잎",base:"#94c5b8",accent:"#e2e8f0",hardness:.25,drop:"leaves",solid:!0,mat:"dirt",tiles:[13,12,13,13]
  },plank:{
    name:"판자",base:"#c4935a",accent:"#9e703c",hardness:.7,drop:"plank",solid:!0,mat:"wood",tiles:[14,14,14,14]
  },sand:{
    name:"모래",base:"#e2c779",accent:"#c9ae60",hardness:.4,gravity:!0,drop:"sand",solid:!0,mat:"dirt",tiles:[15,15,15,15]
  },snow:{
    name:"눈",base:"#f1f5f9",accent:"#cbd5e1",hardness:.35,drop:"snow",solid:!0,mat:"dirt",tiles:[16,2,29,29]
  },cactus:{
    name:"선인장",base:"#2f855a",accent:"#1c4532",hardness:.4,drop:"cactus",solid:!0,mat:"dirt",tiles:[18,18,17,17]
  },torch:{
    name:"횃불 블록",base:"#fde047",accent:"#f59e0b",emissive:"#f59e0b",hardness:.2,drop:"torch",solid:!1,mat:"wood",tiles:[19,19,19,19]
  },furnace:{
    name:"화로",base:"#64748b",accent:"#f97316",hardness:1.8,pickaxe:!0,drop:"furnace",solid:!0,mat:"stone",tiles:[21,21,21,20]
  },chest:{
    name:"상자",base:"#b45309",accent:"#facc15",hardness:.85,drop:"chest",solid:!0,mat:"wood",tiles:[23,23,23,22]
  },bed:{
    name:"침대",base:"#dc2626",accent:"#f8fafc",hardness:.45,drop:"bed",solid:!0,mat:"wood",tiles:[24,25,25,25]
  },glass:{
    name:"유리",base:"#bae6fd",accent:"#ffffff",transparent:!0,opacity:.48,hardness:.3,drop:"glass",solid:!0,mat:"glass",tiles:[26,26,26,26]
  },water:{
    name:"물",base:"#2563eb",accent:"#3b82f6",transparent:!0,opacity:.62,hardness:1/0,drop:null,solid:!1,mat:"dirt",tiles:[27,27,27,27]
  },bedrock:{
    name:"기반암",base:"#1e293b",accent:"#090d16",hardness:1/0,drop:null,solid:!0,mat:"stone",tiles:[28,28,28,28]
  },tall_grass:{
    name:"키 큰 풀",base:"#4ea832",accent:"#3c8924",hardness:.08,drop:null,solid:!1,cross:!0,mat:"dirt",tiles:[30,30,30,30]
  },flower:{
    name:"붉은 꽃",base:"#ef4444",accent:"#fde047",hardness:.08,drop:"flower",solid:!1,cross:!0,mat:"dirt",tiles:[31,31,31,31]
  },tnt:{
    name:"TNT",base:"#dc2626",accent:"#f8fafc",hardness:.35,drop:"tnt",solid:!0,mat:"wood",tiles:[33,33,32,32]
  },savanna_grass:{
    name:"사바나 잔디",base:"#9ea832",accent:"#858f24",hardness:.45,drop:"dirt",solid:!0,mat:"dirt",tiles:[34,2,35,35]
  },jungle_grass:{
    name:"정글 잔디",base:"#2db838",accent:"#1e9128",hardness:.45,drop:"dirt",solid:!0,mat:"dirt",tiles:[36,2,37,37]
  },acacia_log:{
    name:"아카시아 원목",base:"#6d6359",accent:"#b85d38",hardness:.9,drop:"acacia_log",solid:!0,mat:"wood",tiles:[39,39,38,38]
  },acacia_leaves:{
    name:"아카시아 잎",base:"#6b8e23",accent:"#556b2f",hardness:.25,drop:"leaves",solid:!0,mat:"dirt",tiles:[40,40,40,40]
  },jungle_log:{
    name:"정글 원목",base:"#5a4228",accent:"#3a7a28",hardness:.95,drop:"jungle_log",solid:!0,mat:"wood",tiles:[9,9,41,41]
  },jungle_leaves:{
    name:"정글 잎",base:"#1f9d36",accent:"#146b24",hardness:.25,drop:"leaves",solid:!0,mat:"dirt",tiles:[42,42,42,42]
  },sandstone:{
    name:"사암",base:"#dfd09b",accent:"#c5b274",hardness:1.3,pickaxe:!0,drop:"sandstone",solid:!0,mat:"stone",tiles:[43,43,43,43]
  },stone_bricks:{
    name:"석재 벽돌",base:"#7a8392",accent:"#565f6d",hardness:1.6,pickaxe:!0,drop:"stone_bricks",solid:!0,mat:"stone",tiles:[44,44,44,44]
  },clay:{
    name:"점토",base:"#9aa7b8",accent:"#7c8a9e",hardness:.55,drop:"clay",solid:!0,mat:"dirt",tiles:[45,45,45,45]
  },bricks:{
    name:"붉은 벽돌",base:"#a84c3a",accent:"#cbd5e1",hardness:1.6,pickaxe:!0,drop:"bricks",solid:!0,mat:"stone",tiles:[46,46,46,46]
  },bookshelf:{
    name:"책장",base:"#b07d4b",accent:"#3b82f6",hardness:.8,drop:"bookshelf",solid:!0,mat:"wood",tiles:[14,14,47,47]
  },glowstone:{
    name:"발광석",base:"#fbbf24",accent:"#fef08a",emissive:"#fbbf24",hardness:.35,drop:"glowstone",solid:!0,mat:"glass",tiles:[48,48,48,48]
  },pumpkin:{
    name:"호박",base:"#ea580c",accent:"#c2410c",hardness:.55,drop:"pumpkin",solid:!0,mat:"wood",tiles:[50,50,49,49]
  },jack_o_lantern:{
    name:"잭오랜턴",base:"#f97316",accent:"#fef08a",emissive:"#f97316",hardness:.55,drop:"jack_o_lantern",solid:!0,mat:"wood",tiles:[50,50,49,51]
  },ladder:{
    name:"사다리",base:"#b4834b",accent:"#784c24",hardness:.35,drop:"ladder",solid:!1,mat:"wood",tiles:[52,52,52,52]
  },fence:{
    name:"울타리",base:"#c4935a",accent:"#8c5f30",hardness:.75,drop:"fence",solid:!0,mat:"wood",tiles:[14,14,14,14]
  },door_closed:{
    name:"나무 문",base:"#a87542",accent:"#6b4423",hardness:.8,drop:"door_closed",solid:!0,mat:"wood",tiles:[53,53,53,53]
  },door_open:{
    name:"열린 나무 문",base:"#a87542",accent:"#6b4423",hardness:.8,drop:"door_closed",solid:!1,mat:"wood",tiles:[53,53,53,53]
  },gravel:{
    name:"자갈",base:"#8a8680",accent:"#6b6762",hardness:.45,gravity:!0,drop:"gravel",solid:!0,mat:"dirt",tiles:[59,59,59,59]
  },farmland:{
    name:"경작지",base:"#5a381b",accent:"#422710",hardness:.45,drop:"dirt",solid:!0,mat:"dirt",tiles:[54,2,55,55]
  },wheat_0:{
    name:"밀 새싹",base:"#65a30d",accent:"#4d7c0f",hardness:.08,drop:"wheat_seeds",solid:!1,cross:!0,mat:"dirt",tiles:[56,56,56,56]
  },wheat_1:{
    name:"자라는 밀",base:"#a3a826",accent:"#848a1c",hardness:.08,drop:"wheat_seeds",solid:!1,cross:!0,mat:"dirt",tiles:[57,57,57,57]
  },wheat_2:{
    name:"익은 밀",base:"#eab308",accent:"#ca8a04",hardness:.08,drop:"wheat",solid:!1,cross:!0,mat:"dirt",tiles:[58,58,58,58]
  },wood_slab:{
    name:"나무 반블럭",base:"#c4935a",accent:"#9e703c",hardness:.65,drop:"wood_slab",solid:!0,slab:!0,mat:"wood",tiles:[14,14,14,14]
  },stone_slab:{
    name:"석재 반블럭",base:"#7a8392",accent:"#565f6d",hardness:1.4,pickaxe:!0,drop:"stone_slab",solid:!0,slab:!0,mat:"stone",tiles:[44,44,44,44]
  },wood_stairs:{
    name:"나무 계단",base:"#c4935a",accent:"#9e703c",hardness:.7,drop:"wood_stairs",solid:!0,stairs:!0,mat:"wood",tiles:[14,14,14,14]
  },stone_stairs:{
    name:"석재 계단",base:"#7a8392",accent:"#565f6d",hardness:1.5,pickaxe:!0,drop:"stone_stairs",solid:!0,stairs:!0,mat:"stone",tiles:[44,44,44,44]
  },door_top_closed:{
    name:"나무 문",base:"#a87542",accent:"#6b4423",hardness:.8,drop:"door_closed",solid:!0,mat:"wood",tiles:[53,53,53,53]
  },door_top_open:{
    name:"열린 나무 문",base:"#a87542",accent:"#6b4423",hardness:.8,drop:"door_closed",solid:!1,mat:"wood",tiles:[53,53,53,53]
  },bed_head:{
    name:"침대",base:"#f8fafc",accent:"#dc2626",hardness:.45,drop:"bed",solid:!0,mat:"wood",tiles:[24,25,25,25]
  },wool:{
    name:"양털",base:"#f8fafc",accent:"#e2e8f0",hardness:.45,drop:"wool",solid:!0,mat:"dirt",tiles:[64,64,64,64]
  },obsidian:{
    name:"흑요석",base:"#1e1b2e",accent:"#581c87",hardness:6.5,pickaxe:!0,drop:"obsidian",solid:!0,mat:"stone",tiles:[65,65,65,65]
  },lava:{
    name:"용암",base:"#ea580c",accent:"#fde047",hardness:1/0,drop:null,solid:!1,mat:"water",tiles:[66,66,66,66]
  },enchant_table:{
    name:"마법부여대",base:"#7f1d1d",accent:"#38bdf8",hardness:2.5,pickaxe:!0,drop:"enchant_table",solid:!0,mat:"stone",tiles:[67,65,68,68]
  },fence_gate_closed:{
    name:"울타리 문",base:"#c4935a",accent:"#8c5f30",hardness:.75,drop:"fence_gate",solid:!0,mat:"wood",tiles:[14,14,14,14]
  },fence_gate_open:{
    name:"열린 울타리 문",base:"#c4935a",accent:"#8c5f30",hardness:.75,drop:"fence_gate",solid:!1,mat:"wood",tiles:[14,14,14,14]
  },rail:{
    name:"레일",base:"#94a3b8",accent:"#784c24",hardness:.45,drop:"rail",solid:!1,mat:"stone",tiles:[69,69,69,69]
  },sign:{
    name:"표지판",base:"#c4935a",accent:"#5c3818",hardness:.5,drop:"sign",solid:!1,mat:"wood",tiles:[70,70,70,70]
  },nether_portal:{
    name:"네더 포털",base:"#9333ea",accent:"#e879f9",transparent:!0,opacity:.78,emissive:"#a855f7",hardness:1.2,drop:null,solid:!1,mat:"stone",tiles:[71,71,71,71]
  },crafting_table:{
    name:"제작대",base:"#b07d4b",accent:"#6b4423",hardness:.8,drop:"crafting_table",solid:!0,mat:"wood",tiles:[72,14,73,73]
  },gold:{
    name:"금 광석",base:"#7c8594",accent:"#facc15",ore:!0,hardness:2.2,pickaxe:!0,drop:"gold",solid:!0,mat:"stone",tiles:[74,74,74,74]
  },sapling:{
    name:"참나무 묘목",base:"#4ea832",accent:"#6b4423",hardness:.08,drop:"sapling",solid:!1,cross:!0,mat:"dirt",tiles:[75,75,75,75]
  },lantern:{
    name:"랜턴",base:"#fbbf24",accent:"#334155",emissive:"#fbbf24",hardness:.5,pickaxe:!0,drop:"lantern",solid:!1,mat:"stone",tiles:[76,76,76,76]
  },cobblestone:{
    name:"조약돌",base:"#6b7280",accent:"#4b5563",hardness:1.5,pickaxe:!0,drop:"cobblestone",solid:!0,mat:"stone",tiles:[77,77,77,77]
  },iron_block:{
    name:"철 블록",base:"#e2e8f0",accent:"#94a3b8",hardness:2.4,pickaxe:!0,drop:"iron_block",solid:!0,mat:"stone",tiles:[80,80,80,80]
  },gold_block:{
    name:"금 블록",base:"#facc15",accent:"#ca8a04",hardness:2,pickaxe:!0,drop:"gold_block",solid:!0,mat:"stone",tiles:[78,78,78,78]
  },diamond_block:{
    name:"다이아 블록",base:"#38bdf8",accent:"#0284c7",hardness:3,pickaxe:!0,drop:"diamond_block",solid:!0,mat:"stone",tiles:[79,79,79,79]
  },netherrack:{
    name:"네더랙",base:"#7f1d1d",accent:"#5c1111",hardness:.65,pickaxe:!0,drop:"netherrack",solid:!0,mat:"stone",tiles:[81,81,81,81]
  },soul_sand:{
    name:"영혼 모래",base:"#4a3728",accent:"#271910",hardness:.5,drop:"soul_sand",solid:!0,mat:"dirt",tiles:[82,82,82,82]
  },nether_brick:{
    name:"네더 벽돌",base:"#3b1620",accent:"#280d14",hardness:1.8,pickaxe:!0,drop:"nether_brick",solid:!0,mat:"stone",tiles:[83,83,83,83]
  },quartz_ore:{
    name:"네더 석영 광석",base:"#7f1d1d",accent:"#f8fafc",ore:!0,hardness:1.6,pickaxe:!0,drop:"quartz",solid:!0,mat:"stone",tiles:[84,84,84,84]
  },redstone_ore:{
    name:"레드스톤 광석",base:"#7c8594",accent:"#ef4444",ore:!0,hardness:2.2,pickaxe:!0,drop:"redstone_dust",solid:!0,mat:"stone",tiles:[85,85,85,85]
  },redstone_lamp:{
    name:"레드스톤 램프",base:"#5c3a21",accent:"#3f2615",hardness:.6,drop:"redstone_lamp",solid:!0,mat:"glass",tiles:[86,86,86,86]
  },redstone_lamp_on:{
    name:"켜진 레드스톤 램프",base:"#f59e0b",accent:"#fef08a",emissive:"#f59e0b",hardness:.6,drop:"redstone_lamp",solid:!0,mat:"glass",tiles:[87,87,87,87]
  },piston:{
    name:"피스톤",base:"#7c8594",accent:"#c4935a",hardness:1.2,pickaxe:!0,drop:"piston",solid:!0,mat:"stone",tiles:[88,3,89,89]
  },lever:{
    name:"레버",base:"#64748b",accent:"#92400e",hardness:.3,drop:"lever",solid:!1,mat:"stone",tiles:[90,90,90,90]
  },lever_on:{
    name:"켜진 레버",base:"#64748b",accent:"#ef4444",hardness:.3,drop:"lever",solid:!1,mat:"stone",tiles:[90,90,90,90]
  },pressure_plate:{
    name:"압력판",base:"#94a3b8",accent:"#cbd5e1",hardness:.35,drop:"pressure_plate",solid:!1,mat:"stone",tiles:[91,91,91,91]
  },redstone_wire:{
    name:"레드스톤 가루",base:"#dc2626",accent:"#fca5a5",hardness:.08,drop:"redstone_dust",solid:!1,mat:"dirt",tiles:[92,92,92,92]
  },brewing_stand:{
    name:"양조기",base:"#f59e0b",accent:"#475569",hardness:.8,pickaxe:!0,drop:"brewing_stand",solid:!1,mat:"stone",tiles:[93,93,93,93]
  },beacon:{
    name:"신호기",base:"#38bdf8",accent:"#e0f2fe",emissive:"#38bdf8",hardness:2,drop:"beacon",solid:!0,mat:"glass",tiles:[94,94,94,94]
  }
};
export const BLOCK_KEYS=Object.keys(BLOCK_DEFS);
export const BLOCK_ID={};
export const ID_TO_BLOCK=[null];
export const ID_TO_TILES=[null];
BLOCK_KEYS.forEach(((e,o)=>{
  BLOCK_ID[e]=o+1,ID_TO_BLOCK[o+1]=e,ID_TO_TILES[o+1]=BLOCK_DEFS[e].tiles
}));
export const WATER_ID=BLOCK_ID.water;
export const GLASS_ID=BLOCK_ID.glass;
export const TORCH_ID=BLOCK_ID.torch;
export const BED_ID=BLOCK_ID.bed;
export const CHEST_ID=BLOCK_ID.chest;
export const TNT_ID=BLOCK_ID.tnt;
export const TALL_GRASS_ID=BLOCK_ID.tall_grass;
export const FLOWER_ID=BLOCK_ID.flower;
export const LADDER_ID=BLOCK_ID.ladder;
export const FENCE_ID=BLOCK_ID.fence;
export const DOOR_CLOSED_ID=BLOCK_ID.door_closed;
export const DOOR_OPEN_ID=BLOCK_ID.door_open;
export const GLOWSTONE_ID=BLOCK_ID.glowstone;
export const JACK_ID=BLOCK_ID.jack_o_lantern;
export const GRAVEL_ID=BLOCK_ID.gravel;
export const FARMLAND_ID=BLOCK_ID.farmland;
export const WHEAT0_ID=BLOCK_ID.wheat_0;
export const WHEAT1_ID=BLOCK_ID.wheat_1;
export const WHEAT2_ID=BLOCK_ID.wheat_2;
export const WOOD_SLAB_ID=BLOCK_ID.wood_slab;
export const STONE_SLAB_ID=BLOCK_ID.stone_slab;
export const WOOD_STAIRS_ID=BLOCK_ID.wood_stairs;
export const STONE_STAIRS_ID=BLOCK_ID.stone_stairs;
export const DOOR_TOP_CLOSED_ID=BLOCK_ID.door_top_closed;
export const DOOR_TOP_OPEN_ID=BLOCK_ID.door_top_open;
export const BED_HEAD_ID=BLOCK_ID.bed_head;
export const WOOL_ID=BLOCK_ID.wool;
export const OBSIDIAN_ID=BLOCK_ID.obsidian;
export const LAVA_ID=BLOCK_ID.lava;
export const ENCHANT_TABLE_ID=BLOCK_ID.enchant_table;
export const FENCE_GATE_CLOSED_ID=BLOCK_ID.fence_gate_closed;
export const FENCE_GATE_OPEN_ID=BLOCK_ID.fence_gate_open;
export const RAIL_ID=BLOCK_ID.rail;
export const SIGN_ID=BLOCK_ID.sign;
export const NETHER_PORTAL_ID=BLOCK_ID.nether_portal;
export const SAPLING_ID=BLOCK_ID.sapling;
export const LANTERN_ID=BLOCK_ID.lantern;
export const REDSTONE_LAMP_ON_ID=BLOCK_ID.redstone_lamp_on;
export const LEVER_ID=BLOCK_ID.lever;
export const LEVER_ON_ID=BLOCK_ID.lever_on;
export const PRESSURE_PLATE_ID=BLOCK_ID.pressure_plate;
export const REDSTONE_WIRE_ID=BLOCK_ID.redstone_wire;
export const BREWING_STAND_ID=BLOCK_ID.brewing_stand;
export const BEACON_ID=BLOCK_ID.beacon;
export const ITEM_DEFS={
  dirt:{
    name:"흙",kind:"block",block:"dirt"
  },stone:{
    name:"돌",kind:"block",block:"stone"
  },log:{
    name:"참나무 원목",kind:"block",block:"log"
  },birch_log:{
    name:"자작나무 원목",kind:"block",block:"birch_log"
  },acacia_log:{
    name:"아카시아 원목",kind:"block",block:"acacia_log"
  },jungle_log:{
    name:"정글 원목",kind:"block",block:"jungle_log"
  },sandstone:{
    name:"사암",kind:"block",block:"sandstone"
  },stone_bricks:{
    name:"석재 벽돌",kind:"block",block:"stone_bricks"
  },clay:{
    name:"점토",kind:"block",block:"clay"
  },bricks:{
    name:"붉은 벽돌",kind:"block",block:"bricks"
  },bookshelf:{
    name:"책장",kind:"block",block:"bookshelf"
  },glowstone:{
    name:"발광석",kind:"block",block:"glowstone"
  },pumpkin:{
    name:"호박",kind:"block",block:"pumpkin"
  },jack_o_lantern:{
    name:"잭오랜턴",kind:"block",block:"jack_o_lantern"
  },ladder:{
    name:"사다리",kind:"block",block:"ladder"
  },fence:{
    name:"울타리",kind:"block",block:"fence"
  },door_closed:{
    name:"나무 문",kind:"block",block:"door_closed"
  },gravel:{
    name:"자갈",kind:"block",block:"gravel"
  },wood_slab:{
    name:"나무 반블럭",kind:"block",block:"wood_slab"
  },stone_slab:{
    name:"석재 반블럭",kind:"block",block:"stone_slab"
  },wood_stairs:{
    name:"나무 계단",kind:"block",block:"wood_stairs"
  },stone_stairs:{
    name:"석재 계단",kind:"block",block:"stone_stairs"
  },plank:{
    name:"판자",kind:"block",block:"plank"
  },sand:{
    name:"모래",kind:"block",block:"sand"
  },snow:{
    name:"눈",kind:"block",block:"snow"
  },cactus:{
    name:"선인장",kind:"block",block:"cactus"
  },torch:{
    name:"횃불 블록",kind:"block",block:"torch"
  },leaves:{
    name:"나뭇잎",kind:"block",block:"leaves"
  },furnace:{
    name:"화로",kind:"block",block:"furnace"
  },chest:{
    name:"상자",kind:"block",block:"chest"
  },bed:{
    name:"침대",kind:"block",block:"bed"
  },glass:{
    name:"유리",kind:"block",block:"glass"
  },flower:{
    name:"붉은 꽃",kind:"block",block:"flower"
  },tnt:{
    name:"TNT",kind:"block",block:"tnt"
  },coal:{
    name:"석탄",kind:"mat",emoji:"🪨"
  },iron:{
    name:"철 원석",kind:"mat",emoji:"⚙️"
  },iron_ingot:{
    name:"철 주괴",kind:"mat",emoji:"🔩"
  },diamond:{
    name:"다이아몬드",kind:"mat",emoji:"💎"
  },stick:{
    name:"막대기",kind:"mat",emoji:"🥢"
  },bone:{
    name:"뼈",kind:"mat",emoji:"🦴"
  },gunpowder:{
    name:"화약",kind:"mat",emoji:"💥"
  },bonemeal:{
    name:"뼛가루",kind:"mat",emoji:"✨"
  },arrow:{
    name:"화살",kind:"mat",emoji:"🏹"
  },wood_pick:{
    name:"나무 곡괭이",kind:"tool",toolType:"pick",tierColor:"#b08968",emoji:"⛏️",mineSpeed:2.6,damage:3,maxDur:60
  },stone_pick:{
    name:"돌 곡괭이",kind:"tool",toolType:"pick",tierColor:"#94a3b8",emoji:"⛏️",mineSpeed:4.2,damage:4,maxDur:130
  },iron_pick:{
    name:"철 곡괭이",kind:"tool",toolType:"pick",tierColor:"#e2e8f0",emoji:"⚒️",mineSpeed:5.4,damage:5,maxDur:250
  },diamond_pick:{
    name:"다이아 곡괭이",kind:"tool",toolType:"pick",tierColor:"#38bdf8",emoji:"💎",mineSpeed:6.5,damage:6,maxDur:600
  },wood_sword:{
    name:"나무 검",kind:"tool",toolType:"sword",tierColor:"#b08968",emoji:"🗡️",mineSpeed:1.2,damage:6,maxDur:60
  },stone_sword:{
    name:"돌 검",kind:"tool",toolType:"sword",tierColor:"#94a3b8",emoji:"⚔️",mineSpeed:1.2,damage:9,maxDur:130
  },iron_sword:{
    name:"철 검",kind:"tool",toolType:"sword",tierColor:"#e2e8f0",emoji:"🗡️",mineSpeed:1.3,damage:11,maxDur:250
  },diamond_sword:{
    name:"다이아 검",kind:"tool",toolType:"sword",tierColor:"#38bdf8",emoji:"⚔️",mineSpeed:1.5,damage:14,maxDur:600
  },bow:{
    name:"활",kind:"tool",toolType:"bow",tierColor:"#b08968",emoji:"🏹",mineSpeed:1,damage:9,maxDur:180
  },bucket:{
    name:"빈 양동이",kind:"tool",toolType:"bucket",tierColor:"#e2e8f0",emoji:"🪣",mineSpeed:1,damage:2
  },water_bucket:{
    name:"물 양동이",kind:"tool",toolType:"water_bucket",tierColor:"#38bdf8",emoji:"💧",mineSpeed:1,damage:2
  },iron_armor:{
    name:"철 흉갑",kind:"armor",slot:"chest",defense:.24,tier:"iron",emoji:"🛡️"
  },iron_helmet:{
    name:"철 투구",kind:"armor",slot:"head",defense:.12,tier:"iron",emoji:"⛑️"
  },iron_leggings:{
    name:"철 레깅스",kind:"armor",slot:"legs",defense:.18,tier:"iron",emoji:"👖"
  },iron_boots:{
    name:"철 부츠",kind:"armor",slot:"feet",defense:.1,tier:"iron",emoji:"🥾"
  },gold_helmet:{
    name:"금 투구",kind:"armor",slot:"head",defense:.1,tier:"gold",emoji:"👑"
  },gold_armor:{
    name:"금 흉갑",kind:"armor",slot:"chest",defense:.2,tier:"gold",emoji:"🛡️"
  },gold_leggings:{
    name:"금 레깅스",kind:"armor",slot:"legs",defense:.14,tier:"gold",emoji:"👖"
  },gold_boots:{
    name:"금 부츠",kind:"armor",slot:"feet",defense:.08,tier:"gold",emoji:"🥾"
  },diamond_helmet:{
    name:"다이아 투구",kind:"armor",slot:"head",defense:.16,tier:"diamond",emoji:"💠"
  },diamond_armor:{
    name:"다이아 흉갑",kind:"armor",slot:"chest",defense:.3,tier:"diamond",emoji:"💠"
  },diamond_leggings:{
    name:"다이아 레깅스",kind:"armor",slot:"legs",defense:.22,tier:"diamond",emoji:"💠"
  },diamond_boots:{
    name:"다이아 부츠",kind:"armor",slot:"feet",defense:.14,tier:"diamond",emoji:"💠"
  },apple:{
    name:"사과",kind:"food",emoji:"🍎",hunger:4,heal:2
  },raw_meat:{
    name:"생고기",kind:"food",emoji:"🥩",hunger:3,heal:1
  },cooked_meat:{
    name:"구운 고기",kind:"food",emoji:"🍖",hunger:8,heal:6
  },meat:{
    name:"고기",kind:"food",emoji:"🍖",hunger:6,heal:4
  },wheat_seeds:{
    name:"밀 씨앗",kind:"mat",emoji:"🌱"
  },wheat:{
    name:"밀",kind:"mat",emoji:"🌾"
  },bread:{
    name:"빵",kind:"food",emoji:"🍞",hunger:6,heal:4
  },wood_hoe:{
    name:"나무 호미",kind:"tool",toolType:"hoe",tierColor:"#b08968",emoji:"🪓",mineSpeed:1.4,damage:3,maxDur:60
  },stone_hoe:{
    name:"돌 호미",kind:"tool",toolType:"hoe",tierColor:"#94a3b8",emoji:"🪓",mineSpeed:1.8,damage:4,maxDur:130
  },wool:{
    name:"양털",kind:"block",block:"wool"
  },obsidian:{
    name:"흑요석",kind:"block",block:"obsidian"
  },emerald:{
    name:"에메랄드",kind:"mat",emoji:"💚"
  },wood_axe:{
    name:"나무 도끼",kind:"tool",toolType:"axe",tierColor:"#b08968",emoji:"🪓",mineSpeed:2.8,damage:5,maxDur:60
  },stone_axe:{
    name:"돌 도끼",kind:"tool",toolType:"axe",tierColor:"#94a3b8",emoji:"🪓",mineSpeed:4.2,damage:7,maxDur:130
  },iron_axe:{
    name:"철 도끼",kind:"tool",toolType:"axe",tierColor:"#e2e8f0",emoji:"🪓",mineSpeed:5.5,damage:9,maxDur:250
  },diamond_axe:{
    name:"다이아 도끼",kind:"tool",toolType:"axe",tierColor:"#38bdf8",emoji:"🪓",mineSpeed:7,damage:11,maxDur:600
  },wood_shovel:{
    name:"나무 삽",kind:"tool",toolType:"shovel",tierColor:"#b08968",emoji:"⛏️",mineSpeed:2.8,damage:3,maxDur:60
  },stone_shovel:{
    name:"돌 삽",kind:"tool",toolType:"shovel",tierColor:"#94a3b8",emoji:"⛏️",mineSpeed:4.4,damage:4,maxDur:130
  },iron_shovel:{
    name:"철 삽",kind:"tool",toolType:"shovel",tierColor:"#e2e8f0",emoji:"⛏️",mineSpeed:5.8,damage:5,maxDur:250
  },diamond_shovel:{
    name:"다이아 삽",kind:"tool",toolType:"shovel",tierColor:"#38bdf8",emoji:"⛏️",mineSpeed:7.2,damage:6,maxDur:600
  },shield:{
    name:"방패",kind:"tool",toolType:"shield",tierColor:"#cbd5e1",emoji:"🛡️",mineSpeed:1,damage:3,maxDur:180
  },boat:{
    name:"나무 보트",kind:"tool",toolType:"boat",tierColor:"#b08968",emoji:"⛵",mineSpeed:1,damage:2
  },enchant_table:{
    name:"마법부여대",kind:"block",block:"enchant_table"
  },fence_gate:{
    name:"울타리 문",kind:"block",block:"fence_gate_closed"
  },rail:{
    name:"레일",kind:"block",block:"rail"
  },sign:{
    name:"표지판",kind:"block",block:"sign"
  },nether_portal:{
    name:"네더 포털",kind:"block",block:"nether_portal"
  },crafting_table:{
    name:"제작대",kind:"block",block:"crafting_table"
  },sapling:{
    name:"참나무 묘목",kind:"block",block:"sapling"
  },lantern:{
    name:"랜턴",kind:"block",block:"lantern"
  },cobblestone:{
    name:"조약돌",kind:"block",block:"cobblestone"
  },iron_block:{
    name:"철 블록",kind:"block",block:"iron_block"
  },gold_block:{
    name:"금 블록",kind:"block",block:"gold_block"
  },diamond_block:{
    name:"다이아 블록",kind:"block",block:"diamond_block"
  },gold:{
    name:"금 원석",kind:"mat",emoji:"🟡"
  },gold_ingot:{
    name:"금 주괴",kind:"mat",emoji:"🥇"
  },golden_apple:{
    name:"황금 사과",kind:"food",emoji:"🍏",hunger:10,heal:10,regen:12
  },lava_bucket:{
    name:"용암 양동이",kind:"tool",toolType:"lava_bucket",tierColor:"#f97316",emoji:"🌋",mineSpeed:1,damage:2
  },string:{
    name:"실",kind:"mat",emoji:"🕸️"
  },gold_pick:{
    name:"금 곡괭이",kind:"tool",toolType:"pick",tierColor:"#facc15",emoji:"⛏️",mineSpeed:8,damage:4,maxDur:45
  },gold_sword:{
    name:"금 검",kind:"tool",toolType:"sword",tierColor:"#facc15",emoji:"🗡️",mineSpeed:1.5,damage:8,maxDur:45
  },netherrack:{
    name:"네더랙",kind:"block",block:"netherrack"
  },soul_sand:{
    name:"영혼 모래",kind:"block",block:"soul_sand"
  },nether_brick:{
    name:"네더 벽돌",kind:"block",block:"nether_brick"
  },quartz_ore:{
    name:"네더 석영 광석",kind:"block",block:"quartz_ore"
  },redstone_ore:{
    name:"레드스톤 광석",kind:"block",block:"redstone_ore"
  },redstone_lamp:{
    name:"레드스톤 램프",kind:"block",block:"redstone_lamp"
  },piston:{
    name:"피스톤",kind:"block",block:"piston"
  },lever:{
    name:"레버",kind:"block",block:"lever"
  },pressure_plate:{
    name:"압력판",kind:"block",block:"pressure_plate"
  },brewing_stand:{
    name:"양조기",kind:"block",block:"brewing_stand"
  },beacon:{
    name:"신호기",kind:"block",block:"beacon"
  },redstone_dust:{
    name:"레드스톤 가루",kind:"block",block:"redstone_wire",emoji:"🔴"
  },quartz:{
    name:"네더 석영",kind:"mat",emoji:"⬜"
  },blaze_rod:{
    name:"블레이즈 막대",kind:"mat",emoji:"🔥"
  },nether_star:{
    name:"네더의 별",kind:"mat",emoji:"⭐"
  },minecart:{
    name:"마인카트",kind:"tool",toolType:"minecart",tierColor:"#cbd5e1",emoji:"🛒",mineSpeed:1,damage:2
  },fishing_rod:{
    name:"낚싯대",kind:"tool",toolType:"fishing_rod",tierColor:"#b08968",emoji:"🎣",mineSpeed:1,damage:2,maxDur:80
  },raw_fish:{
    name:"생선",kind:"food",emoji:"🐟",hunger:3,heal:1
  },cooked_fish:{
    name:"구운 생선",kind:"food",emoji:"🐠",hunger:7,heal:5
  },glass_bottle:{
    name:"유리병",kind:"mat",emoji:"🧪"
  },potion_speed:{
    name:"신속의 포션",kind:"potion",buff:"speed",duration:60,emoji:"⚡"
  },potion_strength:{
    name:"힘의 포션",kind:"potion",buff:"strength",duration:60,emoji:"💪"
  },potion_fire:{
    name:"화염 저항 포션",kind:"potion",buff:"fire",duration:90,emoji:"🔥"
  },potion_heal:{
    name:"치유의 포션",kind:"potion",buff:"heal",heal:10,emoji:"❤️"
  }
};
export const RECIPES=[{
  out:"plank",count:4,cost:{
    log:1
  },note:"참나무 → 판자"
},{
  out:"plank",count:4,cost:{
    birch_log:1
  },note:"자작나무 → 판자"
},{
  out:"plank",count:4,cost:{
    acacia_log:1
  },note:"아카시아 → 판자"
},{
  out:"plank",count:4,cost:{
    jungle_log:1
  },note:"정글 원목 → 판자"
},{
  out:"stick",count:4,cost:{
    plank:2
  },note:"도구·횃불 재료"
},{
  out:"torch",count:4,cost:{
    coal:1,stick:1
  },note:"동적 광원 조명"
},{
  out:"furnace",count:1,cost:{
    stone:8
  },note:"우클릭/탭으로 제련"
},{
  out:"chest",count:1,cost:{
    plank:8
  },note:"18칸 아이템 보관함"
},{
  out:"bed",count:1,cost:{
    plank:4,leaves:4
  },note:"밤 스킵 · 리스폰 지정"
},{
  out:"wood_pick",count:1,cost:{
    plank:3,stick:2
  },note:"돌 채굴 2.6배"
},{
  out:"stone_pick",count:1,cost:{
    stone:3,stick:2
  },note:"광석 채굴 4.2배"
},{
  out:"iron_pick",count:1,cost:{
    iron_ingot:3,stick:2
  },note:"고속 채굴 5.4배"
},{
  out:"diamond_pick",count:1,cost:{
    diamond:3,stick:2
  },note:"초고속 채굴 6.5배"
},{
  out:"wood_sword",count:1,cost:{
    plank:2,stick:1
  },note:"공격력 6"
},{
  out:"stone_sword",count:1,cost:{
    stone:2,stick:1
  },note:"공격력 9"
},{
  out:"iron_sword",count:1,cost:{
    iron_ingot:2,stick:1
  },note:"공격력 11"
},{
  out:"diamond_sword",count:1,cost:{
    diamond:2,stick:1
  },note:"공격력 14"
},{
  out:"iron_armor",count:1,cost:{
    iron_ingot:5
  },note:"받는 피해 40% 감소 (우클릭 장착)"
},{
  out:"diamond_armor",count:1,cost:{
    diamond:5
  },note:"받는 피해 65% 감소 (우클릭 장착)"
},{
  out:"tnt",count:1,cost:{
    gunpowder:3,sand:4
  },note:"설치 후 우클릭/탭으로 점화 폭발"
},{
  out:"bonemeal",count:3,cost:{
    bone:1
  },note:"잔디에 우클릭 시 꽃·풀·나무 즉시 성장"
},{
  out:"bow",count:1,cost:{
    stick:3,leaves:3
  },note:"우클릭으로 화살 발사 (원거리 공격력 9)"
},{
  out:"arrow",count:6,cost:{
    stick:2,stone:1
  },note:"활 탄약 6발"
},{
  out:"bucket",count:1,cost:{
    iron_ingot:3
  },note:"물 퍼담기 · 설치 (낙하 데미지 방어)"
},{
  out:"stone_bricks",count:4,cost:{
    stone:4
  },note:"성벽·바닥용 석재 벽돌"
},{
  out:"bookshelf",count:1,cost:{
    plank:6,stick:2
  },note:"실내 인테리어 책장"
},{
  out:"glowstone",count:2,cost:{
    glass:1,torch:4
  },note:"깔끔한 정육면체 광원 블록"
},{
  out:"jack_o_lantern",count:1,cost:{
    pumpkin:1,torch:1
  },note:"빛나는 호박 조명 블록"
},{
  out:"ladder",count:4,cost:{
    stick:6
  },note:"광산·절벽 수직 오르내리기"
},{
  out:"fence",count:4,cost:{
    plank:4,stick:2
  },note:"동물 농장 · 몹 진입 차단"
},{
  out:"door_closed",count:2,cost:{
    plank:6
  },note:"우클릭으로 여닫는 나무 문"
},{
  out:"wood_slab",count:6,cost:{
    plank:3
  },note:"반 높이 지붕·바닥용 나무 반블럭"
},{
  out:"stone_slab",count:6,cost:{
    stone_bricks:3
  },note:"반 높이 석재 반블럭"
},{
  out:"wood_stairs",count:4,cost:{
    plank:6
  },note:"점프 없이 오르는 나무 계단"
},{
  out:"stone_stairs",count:4,cost:{
    stone_bricks:6
  },note:"점프 없이 오르는 석재 계단"
},{
  out:"wood_hoe",count:1,cost:{
    plank:2,stick:2
  },note:"잔디·흙에 우클릭해 경작지 만들기"
},{
  out:"stone_hoe",count:1,cost:{
    stone:2,stick:2
  },note:"내구도 높은 돌 호미"
},{
  out:"bread",count:1,cost:{
    wheat:3
  },note:"허기 +6 · 체력 +4 회복"
},{
  out:"bed",count:1,cost:{
    plank:3,wool:3
  },note:"양털로 만드는 포근한 침대"
},{
  out:"wood_axe",count:1,cost:{
    plank:3,stick:2
  },note:"나무 벌목 2.8배"
},{
  out:"stone_axe",count:1,cost:{
    stone:3,stick:2
  },note:"나무 벌목 4.2배"
},{
  out:"iron_axe",count:1,cost:{
    iron_ingot:3,stick:2
  },note:"나무 벌목 5.5배"
},{
  out:"diamond_axe",count:1,cost:{
    diamond:3,stick:2
  },note:"초고속 벌목 7.0배"
},{
  out:"wood_shovel",count:1,cost:{
    plank:1,stick:2
  },note:"흙·모래 굴착 2.8배"
},{
  out:"stone_shovel",count:1,cost:{
    stone:1,stick:2
  },note:"흙·모래 굴착 4.4배"
},{
  out:"iron_shovel",count:1,cost:{
    iron_ingot:1,stick:2
  },note:"흙·모래 굴착 5.8배"
},{
  out:"diamond_shovel",count:1,cost:{
    diamond:1,stick:2
  },note:"초고속 굴착 7.2배"
},{
  out:"shield",count:1,cost:{
    plank:6,iron_ingot:1
  },note:"들고 있으면 피해 60% 방어"
},{
  out:"boat",count:1,cost:{
    plank:5
  },note:"물에 우클릭해 고속 항해 (Shift 하차)"
},{
  out:"enchant_table",count:1,cost:{
    diamond:2,obsidian:4,plank:1
  },note:"경험치 레벨로 도구·무기·갑옷 강화"
},{
  out:"fence_gate",count:2,cost:{
    plank:2,stick:4
  },note:"우클릭으로 여닫는 울타리 문"
},{
  out:"rail",count:8,cost:{
    iron_ingot:3,stick:2
  },note:"위에서 고속 질주하는 철도 레일"
},{
  out:"sign",count:2,cost:{
    plank:3,stick:1
  },note:"우클릭으로 문구 기록·표시"
},{
  out:"crafting_table",count:1,cost:{
    plank:4
  },note:"설치 후 우클릭으로 제작대 열기"
},{
  out:"lantern",count:2,cost:{
    torch:1,iron_ingot:1
  },note:"천장·바닥에 다는 밝은 철제 랜턴"
},{
  out:"cobblestone",count:4,cost:{
    stone:4
  },note:"클래식 마인크래프트 조약돌 블록"
},{
  out:"bow",count:1,cost:{
    stick:3,string:3
  },note:"거미 실로 만드는 정통 활"
},{
  out:"wool",count:1,cost:{
    string:4
  },note:"거미 실 4개로 양털 제작"
},{
  out:"golden_apple",count:1,cost:{
    apple:1,gold_ingot:4
  },note:"허기+10 · 체력+10 · 12초 재생 버프"
},{
  out:"gold_pick",count:1,cost:{
    gold_ingot:3,stick:2
  },note:"초고속 8.0배 채굴 (낮은 내구도)"
},{
  out:"gold_sword",count:1,cost:{
    gold_ingot:2,stick:1
  },note:"금 검 (공격력 8)"
},{
  out:"iron_block",count:1,cost:{
    iron_ingot:9
  },note:"철 주괴 9개 압축 건축 블록"
},{
  out:"iron_ingot",count:9,cost:{
    iron_block:1
  },note:"철 블록 분해"
},{
  out:"gold_block",count:1,cost:{
    gold_ingot:9
  },note:"금 주괴 9개 압축 건축 블록"
},{
  out:"gold_ingot",count:9,cost:{
    gold_block:1
  },note:"금 블록 분해"
},{
  out:"diamond_block",count:1,cost:{
    diamond:9
  },note:"다이아 9개 압축 건축 블록"
},{
  out:"diamond",count:9,cost:{
    diamond_block:1
  },note:"다이아 블록 분해"
},{
  out:"iron_helmet",count:1,cost:{iron_ingot:4},note:"머리 방어구 (피해 -12%)"
},{
  out:"iron_leggings",count:1,cost:{iron_ingot:6},note:"다리 방어구 (피해 -18%)"
},{
  out:"iron_boots",count:1,cost:{iron_ingot:3},note:"발 방어구 (피해 -10%)"
},{
  out:"gold_helmet",count:1,cost:{gold_ingot:4},note:"금 투구 (피해 -10%)"
},{
  out:"gold_armor",count:1,cost:{gold_ingot:6},note:"금 흉갑 (피해 -20%)"
},{
  out:"gold_leggings",count:1,cost:{gold_ingot:5},note:"금 레깅스 (피해 -14%)"
},{
  out:"gold_boots",count:1,cost:{gold_ingot:3},note:"금 부츠 (피해 -8%)"
},{
  out:"diamond_helmet",count:1,cost:{diamond:4},note:"다이아 투구 (피해 -16%)"
},{
  out:"diamond_leggings",count:1,cost:{diamond:6},note:"다이아 레깅스 (피해 -22%)"
},{
  out:"diamond_boots",count:1,cost:{diamond:3},note:"다이아 부츠 (피해 -14%)"
},{
  out:"minecart",count:1,cost:{iron_ingot:5},note:"레일 위 우클릭 탑승 고속 주행"
},{
  out:"fishing_rod",count:1,cost:{stick:3,string:2},note:"물가에 우클릭해 물고기·보물 낚시"
},{
  out:"lever",count:2,cost:{stick:1,stone:1},note:"우클릭 토글 레드스톤 스위치"
},{
  out:"pressure_plate",count:2,cost:{stone:2},note:"밟으면 주변 문·램프·피스톤 작동"
},{
  out:"redstone_lamp",count:1,cost:{glowstone:1,redstone_dust:4},note:"레드스톤 신호를 받으면 점등"
},{
  out:"piston",count:1,cost:{plank:3,stone:4,iron_ingot:1,redstone_dust:1},note:"신호를 받으면 앞 블록을 1칸 밀어냄"
},{
  out:"brewing_stand",count:1,cost:{blaze_rod:1,stone:3},note:"우클릭으로 포션 양조"
},{
  out:"glass_bottle",count:3,cost:{glass:3},note:"포션 양조용 빈 유리병"
},{
  out:"beacon",count:1,cost:{nether_star:1,glass:5,obsidian:3},note:"네더의 별 신호기 (주변 버프·광원)"
},{
  out:"nether_brick",count:4,cost:{netherrack:4},note:"견고한 네더 요새 벽돌"
}];
export const SMELT_RECIPES=[{
  inId:"iron",inCount:1,outId:"iron_ingot",outCount:1,note:"철 도구·갑옷 제작 재료"
},{
  inId:"gold",inCount:1,outId:"gold_ingot",outCount:1,note:"황금 사과·금 도구 재료"
},{
  inId:"raw_meat",inCount:1,outId:"cooked_meat",outCount:1,note:"허기 +8 · 체력 +6"
},{
  inId:"raw_fish",inCount:1,outId:"cooked_fish",outCount:1,note:"허기 +7 · 체력 +5"
},{
  inId:"sand",inCount:1,outId:"glass",outCount:1,note:"투명 유리 블록"
},{
  inId:"clay",inCount:1,outId:"bricks",outCount:2,note:"건축용 붉은 벽돌 2개"
},{
  inId:"cobblestone",inCount:1,outId:"stone",outCount:1,note:"매끄러운 돌로 재제련"
},{
  inId:"netherrack",inCount:1,outId:"nether_brick",outCount:1,note:"네더 벽돌로 제련"
}];
export const BREW_RECIPES=[{
  outId:"potion_speed",cost:{glass_bottle:1,apple:1,redstone_dust:1},note:"60초 이동 속도 +45%"
},{
  outId:"potion_strength",cost:{glass_bottle:1,blaze_rod:1,redstone_dust:1},note:"60초 근접 공격력 +50%"
},{
  outId:"potion_fire",cost:{glass_bottle:1,quartz:1,coal:1},note:"90초 용암·화염 피해 완전 면역"
},{
  outId:"potion_heal",cost:{glass_bottle:1,golden_apple:1},note:"즉시 체력 +10 회복"
}];
export const ADVANCEMENTS=[
  {id:"wood",title:"나무꾼의 시작",desc:"원목을 채굴하거나 획득하세요",icon:"🪵"},
  {id:"stone_age",title:"석기 시대",desc:"돌 곡괭이를 제작하세요",icon:"⛏️"},
  {id:"iron_ingot",title:"철의 시대",desc:"화로에서 철 주괴를 제련하세요",icon:"🔩"},
  {id:"diamond",title:"다이아몬드!",desc:"지하 깊은 곳에서 다이아몬드를 획득하세요",icon:"💎"},
  {id:"nether",title:"더 깊은 곳으로",desc:"네더 포털을 통해 진짜 네더 차원에 진입하세요",icon:"🔥"},
  {id:"blaze",title:"화염 속으로",desc:"네더의 블레이즈를 처치하세요",icon:"☄️"},
  {id:"wither",title:"네더의 정복자",desc:"위더 보스를 처치하고 네더의 별을 얻으세요",icon:"⭐"},
  {id:"wolf",title:"영원한 친구",desc:"뼈로 야생 늑대를 길들이세요",icon:"🐺"},
  {id:"fish",title:"월척이다!",desc:"낚싯대로 물고기를 낚으세요",icon:"🎣"},
  {id:"enchant",title:"마법 부여사",desc:"마법부여대로 장비를 강화하세요",icon:"✨"},
  {id:"redstone",title:"레드스톤 공학자",desc:"레버·압력판·피스톤으로 회로를 작동하세요",icon:"🔴"},
  {id:"potion",title:"연금술사",desc:"양조기에서 포션을 제조하고 마시세요",icon:"🧪"}
];
export const BIOME_LABELS={
  plains:"🌿 초원",forest:"🌲 숲",savanna:"🦒 사바나",jungle:"🌴 정글",desert:"🏜️ 사막",snow:"❄️ 설원",mountain:"⛰️ 고산",nether:"🔥 네더"
};
export function parseSeedInput(e){
  const o=String(e||"").trim();
  if(!o)return Math.floor(1e4+899999*Math.random());
  if(/^-?\d+$/.test(o))return(parseInt(o,10)>>>0)%2147483647||1337;
  let t=2166136261;
  for(let e=0;e<o.length;e++)t^=o.charCodeAt(e),t=Math.imul(t,16777619);
  return(t>>>0)%2147483647||1337
}export function mixSeed(e,o){
  let t=(0|e)+Math.imul(0|o,2654435769)|0;
  return t=Math.imul(t^t>>>16,2246822507),t=Math.imul(t^t>>>13,3266489909),((t^t>>>16)>>>0)%2147483647||1337
}export function hash2(e,o,t){
  let n=Math.imul(e,374761393)+Math.imul(o,668265263)+Math.imul(t,1442695041);
  return n=n^n>>>13|0,n=Math.imul(n,1274126177),((n^n>>>16)>>>0)/4294967295
}export function valueNoise2D(e,o,t){
  const n=Math.floor(e),a=Math.floor(o),s=e-n,i=o-a,l=s*s*(3-2*s),c=i*i*(3-2*i),r=hash2(n,a,t),d=hash2(n+1,a,t),m=hash2(n,a+1,t);
  return r+(d-r)*l+(m-r)*c+(r-d-m+hash2(n+1,a+1,t))*l*c
}export function fbm2D(e,o,t){
  return.54*valueNoise2D(.014*e,.014*o,mixSeed(t,11))+.3*valueNoise2D(.036*e,.036*o,mixSeed(t,101))+.16*valueNoise2D(.085*e,.085*o,mixSeed(t,211))
}export function ridge2D(e,o,t){
  const n=1-Math.abs(2*valueNoise2D(.012*e,.012*o,mixSeed(t,409))-1),a=1-Math.abs(2*valueNoise2D(.032*e,.032*o,mixSeed(t,613))-1);
  return n*n*.72+a*a*.28
}export function smoothstep(e,o,t){
  const n=Math.max(0,Math.min(1,(t-e)/(o-e)));
  return n*n*(3-2*n)
}export function isCaveAt(e,o,t,n,a=0){
  if(o<3)return!1;
  const s=o>SEA_LEVEL-3;
  if(s){
    if(a<SEA_LEVEL+2||o>a)return!1;
    if(valueNoise2D(.013*e,.013*t,mixSeed(n,2501))<.76)return!1
  }const i=.065*e+2.2*valueNoise2D(.03*e,.03*t,mixSeed(n,1701)),l=.065*t+2.2*valueNoise2D(.03*e,.03*t,mixSeed(n,1801)),c=valueNoise2D(i+.09*o,l-.07*o,mixSeed(n,2101))-.5,r=valueNoise2D(.9*l-.08*o,.9*i+.06*o,mixSeed(n,2309))-.5;
  return c*c+r*r<(s?.018:.0135)
}export function getColumnInfo(e,o,t){
  const n=valueNoise2D(.0055*e,.0055*o,mixSeed(t,777)),a=valueNoise2D(.0062*e,.0062*o,mixSeed(t,1999)),s=valueNoise2D(.0075*e,.0075*o,mixSeed(t,303)),i=fbm2D(e,o,t),l=ridge2D(e,o,t),c=smoothstep(.6,.74,n)*(1-smoothstep(.46,.62,a)),r=1-smoothstep(.24,.38,n),d=smoothstep(.48,.72,s)*smoothstep(.4,.76,l)*(1-.75*c),m=1-smoothstep(.2,.38,s),_=(1-smoothstep(.016,.052,Math.abs(valueNoise2D(.0085*e,.0085*o,mixSeed(t,1313))-.5)))*(1-.85*d)*(1-m);
  let u=(SEA_LEVEL+1.5+7.2*(s-.35)+6.5*(i-.45))*(1-c)+(SEA_LEVEL+1.2+3.8*(i-.45))*c;
  u+=d*(11.5+17.5*l),u=u*(1-m)+(SEA_LEVEL-4.5+2.5*i)*m,u-=4.6*_;
  const p=Math.max(8,Math.min(MAX_Y-7,Math.round(u)));
  let b="plains";
  return r>.5?b="snow":c>.5?b="desert":d>.38||p>=SEA_LEVEL+12?b="mountain":n>.58&&a>=.56?b="jungle":n>.54&&a>=.3&&a<.56?b="savanna":a>.5&&(b="forest"),{
    h:p,biome:b,mtnMask:d,riverW:_
  }
}export function getNetherColumnInfo(e,o,t){
  const n=fbm2D(1.3*e,1.3*o,mixSeed(t,9001)),a=valueNoise2D(.025*e,.025*o,mixSeed(t,9103)),s=Math.max(18,Math.min(54,Math.round(28+16*(n-.45)+8*(a-.5)))),c=Math.max(s+16,Math.min(MAX_Y-8,Math.round(92+14*(valueNoise2D(.02*e,.02*o,mixSeed(t,9209))-.5))));
  return{h:s,ceil:c,biome:"nether"}
}
export function findSafeSpawn(e){
  const o=getColumnInfo(0,0,e);
  if(o.h>=SEA_LEVEL+1&&o.h<=SEA_LEVEL+16&&!isCaveAt(0,o.h,0,e,o.h))return{
    x:0,z:0,h:o.h,biome:o.biome
  };
  for(let o=4;o<=160;o+=4)for(let t=-o;t<=o;t+=4)for(let n=-o;n<=o;n+=4){
    if(Math.abs(t)!==o&&Math.abs(n)!==o)continue;
    const a=getColumnInfo(t,n,e);
    if(a.h>=SEA_LEVEL+1&&a.h<=SEA_LEVEL+16&&!isCaveAt(t,a.h,n,e,a.h))return{
      x:t,z:n,h:a.h,biome:a.biome
    }
  }return{
    x:0,z:0,h:Math.max(SEA_LEVEL+1,o.h),biome:o.biome
  }
}function e(e,o,t){
  if(e&&o)return.62;
  const n=(e?1:0)+(o?1:0)+(t?1:0);
  return 0===n?1:1===n?.87:2===n?.74:.62
}const _skyBuf=new Uint8Array(16*MAX_Y*16),_blkBuf=new Uint8Array(16*MAX_Y*16),_qBuf=new Int32Array(16*MAX_Y*16),_gmMax=16*MAX_Y,_gmMask=new Array(_gmMax),_gmAo=new Array(_gmMax),_gmBlk=new Uint8Array(_gmMax),_gmSky=new Uint8Array(_gmMax),_gmBl=new Uint8Array(_gmMax),_gmVis=new Uint8Array(_gmMax),_wMask=new Uint8Array(256),_wVis=new Uint8Array(256);
export function buildChunkGeometryArrays(o,t,n,a){
  const s=t*CHUNK_SIZE,i=n*CHUNK_SIZE,l=(e,o,t)=>o<<8|t<<4|e,c=(e,t,n)=>{
    if(t<0)return BLOCK_ID.bedrock;
    if(t>=MAX_Y)return 0;
    const c=e-s,r=n-i;
    return c>=0&&c<16&&r>=0&&r<16?o[l(c,t,r)]:a(e,t,n)
  },r=e=>e===TALL_GRASS_ID||e===FLOWER_ID||e===WHEAT0_ID||e===WHEAT1_ID||e===WHEAT2_ID||e===SAPLING_ID,d=e=>e===TORCH_ID||e===LANTERN_ID||e===BED_ID||e===BED_HEAD_ID||e===CHEST_ID||e===LADDER_ID||e===FENCE_ID||e===DOOR_CLOSED_ID||e===DOOR_OPEN_ID||e===DOOR_TOP_CLOSED_ID||e===DOOR_TOP_OPEN_ID||e===WOOD_SLAB_ID||e===STONE_SLAB_ID||e===WOOD_STAIRS_ID||e===STONE_STAIRS_ID||e===ENCHANT_TABLE_ID||e===FENCE_GATE_CLOSED_ID||e===FENCE_GATE_OPEN_ID||e===RAIL_ID||e===SIGN_ID||e===LEVER_ID||e===LEVER_ON_ID||e===PRESSURE_PLATE_ID||e===REDSTONE_WIRE_ID||e===BREWING_STAND_ID,m=e=>e===BLOCK_ID.leaves||e===BLOCK_ID.snow_leaves||e===BLOCK_ID.acacia_leaves||e===BLOCK_ID.jungle_leaves,_=e=>0!==e&&e!==WATER_ID&&e!==LAVA_ID&&e!==NETHER_PORTAL_ID&&e!==GLASS_ID&&!r(e)&&!d(e),u=(e,o,t)=>_(c(e,o,t)),p=_skyBuf,b=_blkBuf,f=_qBuf;
  p.fill(0),b.fill(0);
  let k=0,h=0,D=0;
  for(let e=0;e<16;e++)for(let t=0;t<16;t++){
    let n=15;
    for(let a=MAX_Y-1;a>=0;a--){
      const s=l(t,a,e),i=o[s];
      _(i)?(a>D&&(D=a),m(i)?(n=n>3?n-3:0,p[s]=n):n=0):i===WATER_ID?(a>D&&(D=a),n=n>2?n-2:0,p[s]=n):p[s]=n
    }
  }const A=Math.min(MAX_Y-1,D+1);
  for(let e=0;e<=A;e++)for(let t=0;t<16;t++)for(let n=0;n<16;n++){
    const a=l(n,e,t),s=p[a];
    if(s<=1)continue;
    const i=s-1;
    (n>0&&p[a-1]<i&&!_(o[a-1])||n<15&&p[a+1]<i&&!_(o[a+1])||t>0&&p[a-16]<i&&!_(o[a-16])||t<15&&p[a+16]<i&&!_(o[a+16])||e>0&&p[a-256]<i&&!_(o[a-256]))&&(f[h++]=a)
  }const T=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
  for(;k<h;){
    const e=f[k++],t=p[e];
    if(t<=1)continue;
    const n=15&e,a=e>>4&15,s=e>>8,i=t-1;
    for(let e=0;e<6;e++){
      const t=n+T[e][0],c=s+T[e][1],r=a+T[e][2];
      if(t<0||t>15||r<0||r>15||c<0||c>=MAX_Y)continue;
      const d=l(t,c,r);
      p[d]<i&&!_(o[d])&&(p[d]=i,f[h++]=d)
    }
  }k=0,h=0;
  for(let e=0;e<MAX_Y;e++)for(let t=0;t<16;t++)for(let n=0;n<16;n++){
    const a=l(n,e,t),s=o[a];
    s!==TORCH_ID&&s!==LANTERN_ID&&s!==GLOWSTONE_ID&&s!==JACK_ID&&s!==LAVA_ID&&s!==NETHER_PORTAL_ID&&s!==ENCHANT_TABLE_ID&&s!==REDSTONE_LAMP_ON_ID&&s!==BEACON_ID||(b[a]=15,f[h++]=a)
  }for(;k<h;){
    const e=f[k++],t=b[e];
    if(t<=1)continue;
    const n=15&e,a=e>>4&15,s=e>>8,i=t-1;
    for(let e=0;e<6;e++){
      const t=n+T[e][0],c=s+T[e][1],r=a+T[e][2];
      if(t<0||t>15||r<0||r>15||c<0||c>=MAX_Y)continue;
      const d=l(t,c,r);
      b[d]<i&&!_(o[d])&&(b[d]=i,f[h++]=d)
    }
  }const I=(e,o,t)=>{
    if(o>=MAX_Y)return[15,0];
    if(o<0)return[0,0];
    let n=e-s,a=t-i;
    n<0?n=0:n>15&&(n=15),a<0?a=0:a>15&&(a=15);
    const c=l(n,o,a);
    return[p[c],b[c]]
  },E=(e,o,t,n,a)=>{
    if(a)return[1.16,1.1,.96];
    const s=.24+e/15*.76,i=o/15;
    return[Math.min(1.14,Math.max(s,1.12*i))*t*n,Math.min(1.08,Math.max(s,.96*i))*t*n,Math.min(1.02,Math.max(s,.72*i))*t*n]
  },w=[],x=[],g=[],O=[],S=[],C=[],L=[],y=[],R=[],V=[],B=[],N=[],v=[],j=[],K=[],M=[],q=.0012,H=1/8,F=1/16,W=(e,o,t,n,a,s,i,l,c,r,d,m,_,u=15,p=0)=>{
    const b=(7&r)*H+q,f=1-((r>>3)+1)*F+q,k=w.length/3,h=[e,o,t,n],D=[[0,0],[l,0],[l,c],[0,c]];
    for(let e=0;e<4;e++){
      w.push(h[e][0],h[e][1],h[e][2]),x.push(a,s,i),g.push(D[e][0],D[e][1]),O.push(b,f,.1226,.0601);
      const o=E(u,p,m,d[e],_);
      S.push(o[0],o[1],o[2])
    }d[0]+d[2]>d[1]+d[3]?C.push(k,k+1,k+2,k,k+2,k+3):C.push(k+1,k+2,k+3,k+1,k+3,k)
  },P=[{
    fi:0,dir:[0,1,0],shade:1,slot:0,slices:MAX_Y,w:16,h:16
  },{
    fi:1,dir:[0,-1,0],shade:.58,slot:1,slices:MAX_Y,w:16,h:16
  },{
    fi:2,dir:[1,0,0],shade:.78,slot:2,slices:16,w:16,h:MAX_Y
  },{
    fi:3,dir:[-1,0,0],shade:.78,slot:2,slices:16,w:16,h:MAX_Y
  },{
    fi:4,dir:[0,0,1],shade:.86,slot:3,slices:16,w:16,h:MAX_Y
  },{
    fi:5,dir:[0,0,-1],shade:.86,slot:2,slices:16,w:16,h:MAX_Y
  }];
  for(const t of P){
    const[n,a,r]=t.dir,sz=t.w*t.h,d=_gmMask,m=_gmAo,p=_gmBlk,b=_gmSky,f=_gmBl;
    for(let k=0;k<t.slices;k++){
      d.fill(null,0,sz);
      for(let h=0;h<t.h;h++)for(let D=0;D<t.w;D++){
        let A,T,E;
        0!==a?(A=D,T=k,E=h):0!==n?(A=k,T=h,E=D):(A=D,T=h,E=k);
        const w=o[l(A,T,E)];
        if(!_(w))continue;
        const x=s+A,g=i+E,O=c(x+n,T+a,g+r);
        if(_(O))continue;
        const S=h*t.w+D;
        p[S]=w;
        let C=1,L=1,y=1,R=1;
        w!==TORCH_ID&&(a>0?(C=e(u(x-1,T+1,g),u(x,T+1,g+1),u(x-1,T+1,g+1)),L=e(u(x+1,T+1,g),u(x,T+1,g+1),u(x+1,T+1,g+1)),y=e(u(x+1,T+1,g),u(x,T+1,g-1),u(x+1,T+1,g-1)),R=e(u(x-1,T+1,g),u(x,T+1,g-1),u(x-1,T+1,g-1))):a<0?(C=e(u(x-1,T-1,g),u(x,T-1,g-1),u(x-1,T-1,g-1)),L=e(u(x+1,T-1,g),u(x,T-1,g-1),u(x+1,T-1,g-1)),y=e(u(x+1,T-1,g),u(x,T-1,g+1),u(x+1,T-1,g+1)),R=e(u(x-1,T-1,g),u(x,T-1,g+1),u(x-1,T-1,g+1))):n>0?(C=e(u(x+1,T-1,g),u(x+1,T,g+1),u(x+1,T-1,g+1)),L=e(u(x+1,T-1,g),u(x+1,T,g-1),u(x+1,T-1,g-1)),y=e(u(x+1,T+1,g),u(x+1,T,g-1),u(x+1,T+1,g-1)),R=e(u(x+1,T+1,g),u(x+1,T,g+1),u(x+1,T+1,g+1))):n<0?(C=e(u(x-1,T-1,g),u(x-1,T,g-1),u(x-1,T-1,g-1)),L=e(u(x-1,T-1,g),u(x-1,T,g+1),u(x-1,T-1,g+1)),y=e(u(x-1,T+1,g),u(x-1,T,g+1),u(x-1,T+1,g+1)),R=e(u(x-1,T+1,g),u(x-1,T,g-1),u(x-1,T+1,g-1))):r>0?(C=e(u(x-1,T,g+1),u(x,T-1,g+1),u(x-1,T-1,g+1)),L=e(u(x+1,T,g+1),u(x,T-1,g+1),u(x+1,T-1,g+1)),y=e(u(x+1,T,g+1),u(x,T+1,g+1),u(x+1,T+1,g+1)),R=e(u(x-1,T,g+1),u(x,T+1,g+1),u(x-1,T+1,g+1))):(C=e(u(x+1,T,g-1),u(x,T-1,g-1),u(x+1,T-1,g-1)),L=e(u(x-1,T,g-1),u(x,T-1,g-1),u(x-1,T-1,g-1)),y=e(u(x-1,T,g-1),u(x,T+1,g-1),u(x-1,T+1,g-1)),R=e(u(x+1,T,g-1),u(x,T+1,g-1),u(x+1,T+1,g-1))));
        const[V,B]=I(x+n,T+a,g+r);
        b[S]=V,f[S]=B;
        const N=C===L&&C===y&&C===R;
        m[S]=[C,L,y,R];
        const v=V>>1<<3|B>>1;
        d[S]=N?1e4*w+100*v+Math.round(100*C):-(S+1)
      }const h=_gmVis;
      h.fill(0,0,sz);
      for(let e=0;e<t.h;e++)for(let o=0;o<t.w;o++){
        const l=e*t.w+o,c=d[l];
        if(null===c||h[l])continue;
        let _=1,u=1;
        if(c>0){
          for(;o+_<t.w&&!h[e*t.w+o+_]&&d[e*t.w+o+_]===c;)_++;
          e:for(;e+u<t.h;){
            for(let n=0;n<_;n++)if(h[(e+u)*t.w+o+n]||d[(e+u)*t.w+o+n]!==c)break e;
            u++
          }
        }for(let n=0;n<u;n++)for(let a=0;a<_;a++)h[(e+n)*t.w+o+a]=1;
        const D=p[l],A=ID_TO_TILES[D][t.slot],T=m[l],I=D===TORCH_ID||D===GLOWSTONE_ID||D===JACK_ID||D===REDSTONE_LAMP_ON_ID||D===BEACON_ID,E=b[l],w=f[l];
        if(a>0){
          const n=s+o,a=i+e,l=k+.5;
          W([n-.5,l,a+u-.5],[n+_-.5,l,a+u-.5],[n+_-.5,l,a-.5],[n-.5,l,a-.5],0,1,0,_,u,A,T,t.shade,I,E,w)
        }else if(a<0){
          const n=s+o,a=i+e,l=k-.5;
          W([n-.5,l,a-.5],[n+_-.5,l,a-.5],[n+_-.5,l,a+u-.5],[n-.5,l,a+u-.5],0,-1,0,_,u,A,T,t.shade,I,E,w)
        }else if(n>0){
          const n=s+k+.5,a=i+o;
          W([n,e-.5,a+_-.5],[n,e-.5,a-.5],[n,e+u-.5,a-.5],[n,e+u-.5,a+_-.5],1,0,0,_,u,A,T,t.shade,I,E,w)
        }else if(n<0){
          const n=s+k-.5,a=i+o;
          W([n,e-.5,a-.5],[n,e-.5,a+_-.5],[n,e+u-.5,a+_-.5],[n,e+u-.5,a-.5],-1,0,0,_,u,A,T,t.shade,I,E,w)
        }else if(r>0){
          const n=s+o,a=i+k+.5;
          W([n-.5,e-.5,a],[n+_-.5,e-.5,a],[n+_-.5,e+u-.5,a],[n-.5,e+u-.5,a],0,0,1,_,u,A,T,t.shade,I,E,w)
        }else{
          const n=s+o,a=i+k-.5;
          W([n+_-.5,e-.5,a],[n-.5,e-.5,a],[n-.5,e+u-.5,a],[n+_-.5,e+u-.5,a],0,0,-1,_,u,A,T,t.shade,I,E,w)
        }
      }
    }
  }const G=(e,o,t,n,a,s,i,l,c,r)=>{
    const[d,m,_,u,p]=e,b=7&c,f=c>>3,k=b*H+q,h=(b+1)*H-q,D=1-f*F-q,A=1-(f+1)*F+q,T=d.length/3,I=[o,t,n,a],E=[[k,A],[h,A],[h,D],[k,D]];
    for(let e=0;e<4;e++)d.push(I[e][0],I[e][1],I[e][2]),m.push(s,i,l),_.push(E[e][0],E[e][1]),u.push(r,r,r);
    p.push(T,T+1,T+2,T,T+2,T+3)
  },Y=[L,y,R,V,B],X=[N,v,j,K,M];
  for(let e=0;e<MAX_Y;e++)for(let t=0;t<CHUNK_SIZE;t++){
    const n=i+t;
    for(let a=0;a<CHUNK_SIZE;a++){
      const i=o[l(a,e,t)];
      if(0===i||_(i))continue;
      const m=s+a,f=ID_TO_TILES[i][0],k=p[l(a,e,t)],h=b[l(a,e,t)],D=(e,o,t,n,a,s,i,l,c,r,d=1)=>{
        const m=[{
          pts:[[e,a,s],[n,a,s],[n,a,t],[e,a,t]],n:[0,1,0],t:i,s:1
        },{
          pts:[[e,o,t],[n,o,t],[n,o,s],[e,o,s]],n:[0,-1,0],t:l,s:.65
        },{
          pts:[[n,o,s],[n,o,t],[n,a,t],[n,a,s]],n:[1,0,0],t:c,s:.82
        },{
          pts:[[e,o,t],[e,o,s],[e,a,s],[e,a,t]],n:[-1,0,0],t:c,s:.82
        },{
          pts:[[e,o,s],[n,o,s],[n,a,s],[e,a,s]],n:[0,0,1],t:r,s:.9
        },{
          pts:[[n,o,t],[e,o,t],[e,a,t],[n,a,t]],n:[0,0,-1],t:c,s:.86
        }];
        for(const e of m)W(e.pts[0],e.pts[1],e.pts[2],e.pts[3],e.n[0],e.n[1],e.n[2],1,1,e.t,[1,1,1,1],e.s*d,d>1.05,k,h)
      };
      if(i===TORCH_ID){
        const o=u(m,e-1,n),t=!o&&u(m,e,n-1),a=!o&&!t&&u(m,e,n+1),s=!o&&!t&&!a&&u(m-1,e,n),i=!o&&!t&&!a&&!s&&u(m+1,e,n);
        t?(D(m-.07,e-.22,n-.48,m+.07,e+.04,n-.3,9,9,8,8,1),D(m-.07,e+.02,n-.36,m+.07,e+.24,n-.18,9,9,8,8,1),D(m-.1,e+.22,n-.26,m+.1,e+.42,n-.06,19,19,19,19,1.25)):a?(D(m-.07,e-.22,n+.3,m+.07,e+.04,n+.48,9,9,8,8,1),D(m-.07,e+.02,n+.18,m+.07,e+.24,n+.36,9,9,8,8,1),D(m-.1,e+.22,n+.06,m+.1,e+.42,n+.26,19,19,19,19,1.25)):s?(D(m-.48,e-.22,n-.07,m-.3,e+.04,n+.07,9,9,8,8,1),D(m-.36,e+.02,n-.07,m-.18,e+.24,n+.07,9,9,8,8,1),D(m-.26,e+.22,n-.1,m-.06,e+.42,n+.1,19,19,19,19,1.25)):i?(D(m+.3,e-.22,n-.07,m+.48,e+.04,n+.07,9,9,8,8,1),D(m+.18,e+.02,n-.07,m+.36,e+.24,n+.07,9,9,8,8,1),D(m+.06,e+.22,n-.1,m+.26,e+.42,n+.1,19,19,19,19,1.25)):(D(m-.08,e-.5,n-.08,m+.08,e+.14,n+.08,9,9,8,8,1),D(m-.11,e+.14,n-.11,m+.11,e+.34,n+.11,19,19,19,19,1.25))
      }else if(i===BED_ID||i===BED_HEAD_ID){
        const o=i===BED_HEAD_ID,t=o?BED_ID:BED_HEAD_ID;
        let a=0,s=0,l=!1;
        if(c(m+1,e,n)===t?(a=o?-1:1,l=!0):c(m-1,e,n)===t?(a=o?1:-1,l=!0):c(m,e,n+1)===t?(s=o?-1:1,l=!0):c(m,e,n-1)===t&&(s=o?1:-1,l=!0),l){
          D(m+(1===a?o?-.5:-.46:-1===a?o?-.46:-.5:-.46),e-.28,n+(1===s?o?-.5:-.46:-1===s?o?-.46:-.5:-.46),m+(1===a?o?.46:.5:-1===a&&o?.5:.46),e-.14,n+(1===s?o?.46:.5:-1===s&&o?.5:.46),14,14,14,14,.96),o?1===a?(D(m+.32,e-.5,n-.46,m+.46,e-.28,n-.32,8,8,8,8,.92),D(m+.32,e-.5,n+.32,m+.46,e-.28,n+.46,8,8,8,8,.92),D(m+.36,e-.14,n-.46,m+.46,e+.36,n+.46,8,8,8,8,.95),D(m-.5,e-.14,n-.45,m-.08,e+.08,n+.45,24,25,25,25,1),D(m-.08,e-.14,n-.45,m+.36,e+.08,n+.45,16,16,16,16,.98),D(m+.02,e+.08,n-.36,m+.34,e+.21,n+.36,16,16,16,16,1)):-1===a?(D(m-.46,e-.5,n-.46,m-.32,e-.28,n-.32,8,8,8,8,.92),D(m-.46,e-.5,n+.32,m-.32,e-.28,n+.46,8,8,8,8,.92),D(m-.46,e-.14,n-.46,m-.36,e+.36,n+.46,8,8,8,8,.95),D(m+.08,e-.14,n-.45,m+.5,e+.08,n+.45,24,25,25,25,1),D(m-.36,e-.14,n-.45,m+.08,e+.08,n+.45,16,16,16,16,.98),D(m-.34,e+.08,n-.36,m-.02,e+.21,n+.36,16,16,16,16,1)):1===s?(D(m-.46,e-.5,n+.32,m-.32,e-.28,n+.46,8,8,8,8,.92),D(m+.32,e-.5,n+.32,m+.46,e-.28,n+.46,8,8,8,8,.92),D(m-.46,e-.14,n+.36,m+.46,e+.36,n+.46,8,8,8,8,.95),D(m-.45,e-.14,n-.5,m+.45,e+.08,n-.08,24,25,25,25,1),D(m-.45,e-.14,n-.08,m+.45,e+.08,n+.36,16,16,16,16,.98),D(m-.36,e+.08,n+.02,m+.36,e+.21,n+.34,16,16,16,16,1)):(D(m-.46,e-.5,n-.46,m-.32,e-.28,n-.32,8,8,8,8,.92),D(m+.32,e-.5,n-.46,m+.46,e-.28,n-.32,8,8,8,8,.92),D(m-.46,e-.14,n-.46,m+.46,e+.36,n-.36,8,8,8,8,.95),D(m-.45,e-.14,n+.08,m+.45,e+.08,n+.5,24,25,25,25,1),D(m-.45,e-.14,n-.36,m+.45,e+.08,n+.08,16,16,16,16,.98),D(m-.36,e+.08,n-.34,m+.36,e+.21,n-.02,16,16,16,16,1)):1===a?(D(m-.46,e-.5,n-.46,m-.32,e-.28,n-.32,8,8,8,8,.92),D(m-.46,e-.5,n+.32,m-.32,e-.28,n+.46,8,8,8,8,.92),D(m-.46,e-.14,n-.46,m-.36,e+.14,n+.46,8,8,8,8,.95),D(m-.36,e-.14,n-.45,m+.5,e+.08,n+.45,24,25,25,25,1)):-1===a?(D(m+.32,e-.5,n-.46,m+.46,e-.28,n-.32,8,8,8,8,.92),D(m+.32,e-.5,n+.32,m+.46,e-.28,n+.46,8,8,8,8,.92),D(m+.36,e-.14,n-.46,m+.46,e+.14,n+.46,8,8,8,8,.95),D(m-.5,e-.14,n-.45,m+.36,e+.08,n+.45,24,25,25,25,1)):1===s?(D(m-.46,e-.5,n-.46,m-.32,e-.28,n-.32,8,8,8,8,.92),D(m+.32,e-.5,n-.46,m+.46,e-.28,n-.32,8,8,8,8,.92),D(m-.46,e-.14,n-.46,m+.46,e+.14,n-.36,8,8,8,8,.95),D(m-.45,e-.14,n-.36,m+.45,e+.08,n+.5,24,25,25,25,1)):(D(m-.46,e-.5,n+.32,m-.32,e-.28,n+.46,8,8,8,8,.92),D(m+.32,e-.5,n+.32,m+.46,e-.28,n+.46,8,8,8,8,.92),D(m-.46,e-.14,n+.36,m+.46,e+.14,n+.46,8,8,8,8,.95),D(m-.45,e-.14,n-.5,m+.45,e+.08,n+.36,24,25,25,25,1))
        }else{
          for(const o of[-.46,.32])for(const t of[-.46,.32])D(m+o,e-.5,n+t,m+o+.14,e-.28,n+t+.14,8,8,8,8,.92);
          D(m-.46,e-.28,n-.46,m+.46,e-.14,n+.46,14,14,14,14,.96),D(m-.46,e-.14,n-.46,m+.46,e+.3,n-.36,8,8,8,8,.95),D(m-.45,e-.14,n-.36,m+.45,e+.08,n+.45,24,25,25,25,1),D(m-.36,e+.08,n-.34,m+.36,e+.2,n-.06,16,16,16,16,1)
        }
      }else if(i===CHEST_ID)D(m-.44,e-.5,n-.44,m+.44,e+.38,n+.44,23,23,23,22,1),D(m-.08,e-.02,n+.44,m+.08,e+.14,n+.5,19,19,19,19,.95);
      else if(i===LADDER_ID){
        const o=u(m,e,n-1),t=u(m,e,n+1),a=u(m-1,e,n),s=u(m+1,e,n);
        if(o||t){
          const t=o?n-.49:n+.35,a=o?n-.35:n+.49;
          D(m-.42,e-.5,t,m-.3,e+.5,a,14,14,14,14,.95),D(m+.3,e-.5,t,m+.42,e+.5,a,14,14,14,14,.95);
          for(const o of[-.34,-.06,.22,.4])D(m-.3,e+o,t+.02,m+.3,e+o+.08,a-.02,14,14,14,14,1)
        }else if(a||s){
          const o=a?m-.49:m+.35,t=a?m-.35:m+.49;
          D(o,e-.5,n-.42,t,e+.5,n-.3,14,14,14,14,.95),D(o,e-.5,n+.3,t,e+.5,n+.42,14,14,14,14,.95);
          for(const a of[-.34,-.06,.22,.4])D(o+.02,e+a,n-.3,t-.02,e+a+.08,n+.3,14,14,14,14,1)
        }else{
          D(m-.42,e-.5,n-.08,m-.3,e+.5,n+.08,14,14,14,14,.95),D(m+.3,e-.5,n-.08,m+.42,e+.5,n+.08,14,14,14,14,.95);
          for(const o of[-.34,-.06,.22,.4])D(m-.3,e+o,n-.05,m+.3,e+o+.08,n+.05,14,14,14,14,1)
        }
      }else if(i===ENCHANT_TABLE_ID)D(m-.5,e-.5,n-.5,m+.5,e+.25,n+.5,67,65,68,68,1.08),D(m-.22,e+.25,n-.16,m+.22,e+.36,n+.16,67,67,67,67,1.2);
      else if(i===FENCE_GATE_CLOSED_ID||i===FENCE_GATE_OPEN_ID){
        const o=i===FENCE_GATE_OPEN_ID;
        D(m-.48,e-.5,n-.1,m-.32,e+.45,n+.1,14,14,14,14),D(m+.32,e-.5,n-.1,m+.48,e+.45,n+.1,14,14,14,14),o?(D(m-.46,e+.12,n+.06,m-.34,e+.36,n+.48,14,14,14,14),D(m+.34,e+.12,n+.06,m+.46,e+.36,n+.48,14,14,14,14)):(D(m-.34,e+.12,n-.06,m+.34,e+.36,n+.06,14,14,14,14),D(m-.34,e-.24,n-.06,m+.34,e-.02,n+.06,14,14,14,14))
      }else if(i===RAIL_ID)D(m-.48,e-.5,n-.48,m+.48,e-.42,n+.48,69,69,69,69);
      else if(i===SIGN_ID)D(m-.06,e-.5,n-.06,m+.06,e+.05,n+.06,14,14,14,14),D(m-.44,e+.02,n-.08,m+.44,e+.46,n+.08,14,14,14,70);
      else if(i===NETHER_PORTAL_ID)G(Y,[m-.5,e-.5,n+.08],[m+.5,e-.5,n+.08],[m+.5,e+.5,n+.08],[m-.5,e+.5,n+.08],0,0,1,71,1),G(Y,[m+.5,e-.5,n-.08],[m-.5,e-.5,n-.08],[m-.5,e+.5,n-.08],[m+.5,e+.5,n-.08],0,0,-1,71,1);
      else if(i===FENCE_ID){
        D(m-.14,e-.5,n-.14,m+.14,e+.5,n+.14,14,14,14,14,1);
        const o=(o,t)=>{
          const a=c(m+o,e,n+t);
          return a===FENCE_ID||_(a)
        };
        o(1,0)&&(D(m+.14,e-.18,n-.06,m+.5,e-.04,n+.06,14,14,14,14,.95),D(m+.14,e+.16,n-.06,m+.5,e+.3,n+.06,14,14,14,14,.95)),o(-1,0)&&(D(m-.5,e-.18,n-.06,m-.14,e-.04,n+.06,14,14,14,14,.95),D(m-.5,e+.16,n-.06,m-.14,e+.3,n+.06,14,14,14,14,.95)),o(0,1)&&(D(m-.06,e-.18,n+.14,m+.06,e-.04,n+.5,14,14,14,14,.95),D(m-.06,e+.16,n+.14,m+.06,e+.3,n+.5,14,14,14,14,.95)),o(0,-1)&&(D(m-.06,e-.18,n-.5,m+.06,e-.04,n-.14,14,14,14,14,.95),D(m-.06,e+.16,n-.5,m+.06,e+.3,n-.14,14,14,14,14,.95))
      }else if(i===DOOR_CLOSED_ID||i===DOOR_OPEN_ID||i===DOOR_TOP_CLOSED_ID||i===DOOR_TOP_OPEN_ID){
        const o=i===DOOR_TOP_CLOSED_ID||i===DOOR_TOP_OPEN_ID,t=i===DOOR_CLOSED_ID||i===DOOR_TOP_CLOSED_ID,a=o?e-1:e+1,s=u(m,e,n-1)||u(m,e,n+1)||u(m,a,n-1)||u(m,a,n+1),l=(u(m-1,e,n)||u(m-1,a,n))&&(u(m+1,e,n)||u(m+1,a,n)),c=s&&!l;
        if(t?c:!c){
          const a=t?m-.09:m-.49,s=t?m+.09:m-.31;
          o?(D(a,e-.5,n-.49,s,e-.34,n+.49,14,14,14,14,.98),D(a,e+.34,n-.49,s,e+.5,n+.49,14,14,14,14,.98),D(a,e-.34,n-.49,s,e+.34,n-.33,14,14,14,14,.96),D(a,e-.34,n+.33,s,e+.34,n+.49,14,14,14,14,.96),D(a+.02,e-.04,n-.33,s-.02,e+.04,n+.33,8,8,8,8,.94),D(a+.02,e-.34,n-.04,s-.02,e+.34,n+.04,8,8,8,8,.94),D(a+.05,e-.33,n-.33,s-.05,e+.33,n+.33,26,26,26,26,.92)):(D(a,e-.5,n-.49,s,e+.5,n+.49,14,14,53,53,1),D(a-.04,e+.28,n+.24,s+.04,e+.42,n+.38,19,19,19,19,1.05))
        }else{
          const a=t?n-.09:n-.49,s=t?n+.09:n-.31;
          o?(D(m-.49,e-.5,a,m+.49,e-.34,s,14,14,14,14,.98),D(m-.49,e+.34,a,m+.49,e+.5,s,14,14,14,14,.98),D(m-.49,e-.34,a,m-.33,e+.34,s,14,14,14,14,.96),D(m+.33,e-.34,a,m+.49,e+.34,s,14,14,14,14,.96),D(m-.33,e-.04,a+.02,m+.33,e+.04,s-.02,8,8,8,8,.94),D(m-.04,e-.34,a+.02,m+.04,e+.34,s-.02,8,8,8,8,.94),D(m-.33,e-.33,a+.05,m+.33,e+.33,s-.05,26,26,26,26,.92)):(D(m-.49,e-.5,a,m+.49,e+.5,s,14,14,53,53,1),D(m+.24,e+.28,a-.04,m+.38,e+.42,s+.04,19,19,19,19,1.05))
        }
      }else if(i===WOOD_SLAB_ID||i===STONE_SLAB_ID){
        const o=i===WOOD_SLAB_ID?14:44;
        D(m-.5,e-.5,n-.5,m+.5,e,n+.5,o,o,o,o,1)
      }else if(i===WOOD_STAIRS_ID||i===STONE_STAIRS_ID){
        const o=i===WOOD_STAIRS_ID?14:44;
        D(m-.5,e-.5,n-.5,m+.5,e,n+.5,o,o,o,o,1);
        const t=u(m,e,n-1)||u(m,e+1,n-1),a=u(m,e,n+1)||u(m,e+1,n+1),s=u(m-1,e,n)||u(m-1,e+1,n),l=u(m+1,e,n)||u(m+1,e+1,n);
        a&&!t?D(m-.5,e,n,m+.5,e+.5,n+.5,o,o,o,o,1):s&&!l?D(m-.5,e,n-.5,m,e+.5,n+.5,o,o,o,o,1):l&&!s?D(m,e,n-.5,m+.5,e+.5,n+.5,o,o,o,o,1):D(m-.5,e,n-.5,m+.5,e+.5,n,o,o,o,o,1)
      }else if(i===LANTERN_ID){
        const o=u(m,e+1,n)?e+.08:e;
        o>e&&D(m-.04,e+.28,n-.04,m+.04,e+.5,n+.04,4,4,4,4,.9),D(m-.22,o-.5,n-.22,m+.22,o-.38,n+.22,4,4,4,4,.95),D(m-.18,o-.38,n-.18,m+.18,o+.1,n+.18,48,48,76,76,1.25),D(m-.22,o+.1,n-.22,m+.22,o+.22,n+.22,4,4,4,4,.95),D(m-.12,o+.22,n-.12,m+.12,o+.3,n+.12,4,4,4,4,.95)
      }else if(i===LEVER_ID||i===LEVER_ON_ID){
        const on=i===LEVER_ON_ID;
        D(m-.16,e-.5,n-.22,m+.16,e-.36,n+.22,3,3,3,3,.95),on?D(m-.06,e-.36,n-.22,m+.06,e+.06,n-.06,14,14,14,14,1.15):D(m-.06,e-.36,n+.06,m+.06,e+.12,n+.2,14,14,14,14,.95)
      }else if(i===PRESSURE_PLATE_ID){
        D(m-.42,e-.5,n-.42,m+.42,e-.42,n+.42,91,91,3,3,1)
      }else if(i===REDSTONE_WIRE_ID){
        D(m-.46,e-.5,n-.46,m+.46,e-.46,n+.46,92,92,92,92,1.15)
      }else if(i===BREWING_STAND_ID){
        D(m-.4,e-.5,n-.4,m+.4,e-.36,n+.4,3,3,3,3,.95),D(m-.06,e-.36,n-.06,m+.06,e+.38,n+.06,48,48,48,48,1.15),D(m-.32,e+.06,n-.06,m+.32,e+.16,n+.06,48,48,48,48,1.05),D(m-.34,e-.36,n-.12,m-.14,e-.06,n+.12,26,26,93,93,1),D(m+.14,e-.36,n-.12,m+.34,e-.06,n+.12,26,26,93,93,1)
      }else if(i===LAVA_ID){
        const o=c(m,e+1,n)===LAVA_ID?e+.5:e+.38;
        c(m,e+1,n)===LAVA_ID||u(m,e+1,n)||W([m-.5,o,n+.5],[m+.5,o,n+.5],[m+.5,o,n-.5],[m-.5,o,n-.5],0,1,0,1,1,66,[1,1,1,1],1,!0,15,15);
        const t=(o,t)=>{
          const a=c(m+o,e,n+t);
          return a!==LAVA_ID&&!_(a)
        };
        t(1,0)&&W([m+.5,e-.5,n+.5],[m+.5,e-.5,n-.5],[m+.5,o,n-.5],[m+.5,o,n+.5],1,0,0,1,1,66,[1,1,1,1],.92,!0,15,15),t(-1,0)&&W([m-.5,e-.5,n-.5],[m-.5,e-.5,n+.5],[m-.5,o,n+.5],[m-.5,o,n-.5],-1,0,0,1,1,66,[1,1,1,1],.92,!0,15,15),t(0,1)&&W([m-.5,e-.5,n+.5],[m+.5,e-.5,n+.5],[m+.5,o,n+.5],[m-.5,o,n+.5],0,0,1,1,1,66,[1,1,1,1],.95,!0,15,15),t(0,-1)&&W([m+.5,e-.5,n-.5],[m-.5,e-.5,n-.5],[m-.5,o,n-.5],[m+.5,o,n-.5],0,0,-1,1,1,66,[1,1,1,1],.95,!0,15,15)
      }else if(i===WATER_ID){
        const a=c(m,e+1,n),o=a===WATER_ID?e+.5:e+.38;
        const t=(o,t)=>{
          const a=c(m+o,e,n+t);
          return a!==WATER_ID&&!_(a)
        };
        t(1,0)&&G(Y,[m+.5,e-.5,n+.5],[m+.5,e-.5,n-.5],[m+.5,o,n-.5],[m+.5,o,n+.5],1,0,0,f,.85),t(-1,0)&&G(Y,[m-.5,e-.5,n-.5],[m-.5,e-.5,n+.5],[m-.5,o,n+.5],[m-.5,o,n-.5],-1,0,0,f,.85),t(0,1)&&G(Y,[m-.5,e-.5,n+.5],[m+.5,e-.5,n+.5],[m+.5,o,n+.5],[m-.5,o,n+.5],0,0,1,f,.9),t(0,-1)&&G(Y,[m+.5,e-.5,n-.5],[m-.5,e-.5,n-.5],[m-.5,o,n-.5],[m+.5,o,n-.5],0,0,-1,f,.9)
      }else if(i===GLASS_ID){
        const o=(o,t,a)=>{
          const s=c(m+o,e+t,n+a);
          return s!==GLASS_ID&&!_(s)
        };
        o(0,1,0)&&G(Y,[m-.5,e+.5,n+.5],[m+.5,e+.5,n+.5],[m+.5,e+.5,n-.5],[m-.5,e+.5,n-.5],0,1,0,f,1),o(0,-1,0)&&G(Y,[m-.5,e-.5,n-.5],[m+.5,e-.5,n-.5],[m+.5,e-.5,n+.5],[m-.5,e-.5,n+.5],0,-1,0,f,.7),o(1,0,0)&&G(Y,[m+.5,e-.5,n+.5],[m+.5,e-.5,n-.5],[m+.5,e+.5,n-.5],[m+.5,e+.5,n+.5],1,0,0,f,.85),o(-1,0,0)&&G(Y,[m-.5,e-.5,n-.5],[m-.5,e-.5,n+.5],[m-.5,e+.5,n+.5],[m-.5,e+.5,n-.5],-1,0,0,f,.85),o(0,0,1)&&G(Y,[m-.5,e-.5,n+.5],[m+.5,e-.5,n+.5],[m+.5,e+.5,n+.5],[m-.5,e+.5,n+.5],0,0,1,f,.9),o(0,0,-1)&&G(Y,[m+.5,e-.5,n-.5],[m-.5,e-.5,n-.5],[m-.5,e+.5,n-.5],[m+.5,e+.5,n-.5],0,0,-1,f,.9)
      }else if(r(i)){
        const o=.36;
        G(X,[m-o,e-.5,n-o],[m+o,e-.5,n+o],[m+o,e+.45,n+o],[m-o,e+.45,n-o],0,1,0,f,.96),G(X,[m+o,e-.5,n+o],[m-o,e-.5,n-o],[m-o,e+.45,n-o],[m+o,e+.45,n+o],0,1,0,f,.96),G(X,[m-o,e-.5,n+o],[m+o,e-.5,n-o],[m+o,e+.45,n-o],[m-o,e+.45,n+o],0,1,0,f,.96),G(X,[m+o,e-.5,n-o],[m-o,e-.5,n+o],[m-o,e+.45,n+o],[m+o,e+.45,n-o],0,1,0,f,.96)
      }
    }
  }
  const _wtTile=ID_TO_TILES[WATER_ID][0];
  for(let e=0;e<MAX_Y;e++){
    let hasW=!1;
    _wMask.fill(0),_wVis.fill(0);
    for(let t=0;t<16;t++)for(let a=0;a<16;a++){
      if(o[l(a,e,t)]===WATER_ID){
        const up=c(s+a,e+1,i+t);
        up!==WATER_ID&&!_(up)&&(_wMask[16*t+a]=1,hasW=!0)
      }
    }
    if(!hasW)continue;
    const wy=e+.38;
    for(let t=0;t<16;t++)for(let a=0;a<16;a++){
      const idx=16*t+a;
      if(!_wMask[idx]||_wVis[idx])continue;
      let mw=1,mh=1;
      for(;a+mw<16&&_wMask[16*t+a+mw]&&!_wVis[16*t+a+mw];)mw++;
      wtL:for(;t+mh<16;){
        for(let x=0;x<mw;x++)if(!_wMask[16*(t+mh)+a+x]||_wVis[16*(t+mh)+a+x])break wtL;
        mh++
      }
      for(let z=0;z<mh;z++)for(let x=0;x<mw;x++)_wVis[16*(t+z)+a+x]=1;
      const wx=s+a,wz=i+t;
      G(Y,[wx-.5,wy,wz+mh-.5],[wx+mw-.5,wy,wz+mh-.5],[wx+mw-.5,wy,wz-.5],[wx-.5,wy,wz-.5],0,1,0,_wtTile,.98)
    }
  }
  return{
    opaque:{
      pos:new Float32Array(w),nor:new Float32Array(x),uv:new Float32Array(g),tile:new Float32Array(O),col:new Float32Array(S),idx:new Uint32Array(C)
    },trans:{
      pos:new Float32Array(L),nor:new Float32Array(y),uv:new Float32Array(R),col:new Float32Array(V),idx:new Uint32Array(B)
    },cross:{
      pos:new Float32Array(N),nor:new Float32Array(v),uv:new Float32Array(j),col:new Float32Array(K),idx:new Uint32Array(M)
    }
  }
}let o=null,t=!0;
export function ensureAudio(){
  if(!t)return null;
  if(!o){
    const e=window.AudioContext||window.webkitAudioContext;
    e&&(o=new e)
  }return o&&"suspended"===o.state&&o.resume().catch((()=>{})),o
}export function playSfx(e,o="dirt"){
  const t=ensureAudio();
  if(!t)return;
  const n=t.currentTime,a=t.createOscillator(),s=t.createGain();
  a.connect(s),s.connect(t.destination);
  const i=.92+.16*Math.random();
  if("place"===e){
    const e="stone"===o?420:"wood"===o?260:"glass"===o?780:310;
    a.type="stone"===o?"square":"glass"===o?"sine":"triangle",a.frequency.setValueAtTime(e*i,n),a.frequency.exponentialRampToValueAtTime(1.45*e*i,n+.06),s.gain.setValueAtTime(.095,n),s.gain.exponentialRampToValueAtTime(.001,n+.08),a.start(n),a.stop(n+.08)
  }else if("break"===e){
    const e="stone"===o?280:"wood"===o?210:"glass"===o?920:165;
    a.type="glass"===o?"triangle":"sawtooth",a.frequency.setValueAtTime(e*i,n),a.frequency.exponentialRampToValueAtTime(.38*e,n+.11),s.gain.setValueAtTime(.1,n),s.gain.exponentialRampToValueAtTime(.001,n+.12),a.start(n),a.stop(n+.12)
  }else if("step"===e){
    const e="stone"===o?240:"wood"===o?165:"glass"===o?520:120;
    a.type="stone"===o?"triangle":"sine",a.frequency.setValueAtTime(e*i,n),a.frequency.exponentialRampToValueAtTime(.55*e,n+.055),s.gain.setValueAtTime(.038,n),s.gain.exponentialRampToValueAtTime(.001,n+.06),a.start(n),a.stop(n+.06)
  }else"pickup"===e?(a.type="sine",a.frequency.setValueAtTime(580*i,n),a.frequency.exponentialRampToValueAtTime(920,n+.07),s.gain.setValueAtTime(.065,n),s.gain.exponentialRampToValueAtTime(.001,n+.08),a.start(n),a.stop(n+.08)):"hit"===e?(a.type="square",a.frequency.setValueAtTime(260*i,n),a.frequency.exponentialRampToValueAtTime(110,n+.07),s.gain.setValueAtTime(.09,n),s.gain.exponentialRampToValueAtTime(.001,n+.08),a.start(n),a.stop(n+.08)):"hurt"===e?(a.type="sawtooth",a.frequency.setValueAtTime(140,n),a.frequency.exponentialRampToValueAtTime(55,n+.16),s.gain.setValueAtTime(.14,n),s.gain.exponentialRampToValueAtTime(.001,n+.18),a.start(n),a.stop(n+.18)):"fuse"===e?(a.type="sawtooth",a.frequency.setValueAtTime(680,n),a.frequency.exponentialRampToValueAtTime(1150,n+.35),s.gain.setValueAtTime(.08,n),s.gain.exponentialRampToValueAtTime(.001,n+.38),a.start(n),a.stop(n+.38)):"explode"===e?(a.type="sawtooth",a.frequency.setValueAtTime(115,n),a.frequency.exponentialRampToValueAtTime(26,n+.42),s.gain.setValueAtTime(.24,n),s.gain.exponentialRampToValueAtTime(.001,n+.45),a.start(n),a.stop(n+.45)):"eat"===e?(a.type="triangle",a.frequency.setValueAtTime(420,n),a.frequency.exponentialRampToValueAtTime(640,n+.09),s.gain.setValueAtTime(.09,n),s.gain.exponentialRampToValueAtTime(.001,n+.1),a.start(n),a.stop(n+.1)):"jump"===e?(a.type="sine",a.frequency.setValueAtTime(180,n),a.frequency.exponentialRampToValueAtTime(300,n+.07),s.gain.setValueAtTime(.055,n),s.gain.exponentialRampToValueAtTime(.001,n+.08),a.start(n),a.stop(n+.08)):"bow"===e?(a.type="triangle",a.frequency.setValueAtTime(560,n),a.frequency.exponentialRampToValueAtTime(190,n+.12),s.gain.setValueAtTime(.08,n),s.gain.exponentialRampToValueAtTime(.001,n+.13),a.start(n),a.stop(n+.13)):"smelt"===e?(a.type="sawtooth",a.frequency.setValueAtTime(360,n),a.frequency.exponentialRampToValueAtTime(720,n+.14),s.gain.setValueAtTime(.07,n),s.gain.exponentialRampToValueAtTime(.001,n+.15),a.start(n),a.stop(n+.15)):"chest"===e?(a.type="triangle",a.frequency.setValueAtTime(220,n),a.frequency.exponentialRampToValueAtTime(340,n+.09),s.gain.setValueAtTime(.08,n),s.gain.exponentialRampToValueAtTime(.001,n+.1),a.start(n),a.stop(n+.1)):"sleep"===e?(a.type="sine",a.frequency.setValueAtTime(330,n),a.frequency.exponentialRampToValueAtTime(523,n+.28),s.gain.setValueAtTime(.09,n),s.gain.exponentialRampToValueAtTime(.001,n+.32),a.start(n),a.stop(n+.32)):"levelup"===e?(a.type="triangle",a.frequency.setValueAtTime(523,n),a.frequency.setValueAtTime(659,n+.08),a.frequency.setValueAtTime(784,n+.16),a.frequency.setValueAtTime(1046,n+.24),s.gain.setValueAtTime(.1,n),s.gain.exponentialRampToValueAtTime(.001,n+.4),a.start(n),a.stop(n+.4)):"shield"===e?(a.type="square",a.frequency.setValueAtTime(340,n),a.frequency.exponentialRampToValueAtTime(160,n+.09),s.gain.setValueAtTime(.11,n),s.gain.exponentialRampToValueAtTime(.001,n+.1),a.start(n),a.stop(n+.1)):"fizz"===e?(a.type="sawtooth",a.frequency.setValueAtTime(980,n),a.frequency.exponentialRampToValueAtTime(240,n+.22),s.gain.setValueAtTime(.075,n),s.gain.exponentialRampToValueAtTime(.001,n+.24),a.start(n),a.stop(n+.24)):"crit"===e?(a.type="square",a.frequency.setValueAtTime(380*i,n),a.frequency.exponentialRampToValueAtTime(640*i,n+.04),a.frequency.exponentialRampToValueAtTime(160,n+.12),s.gain.setValueAtTime(.13,n),s.gain.exponentialRampToValueAtTime(.001,n+.13),a.start(n),a.stop(n+.13)):"portal"===e?(a.type="sine",a.frequency.setValueAtTime(190,n),a.frequency.exponentialRampToValueAtTime(620,n+.45),s.gain.setValueAtTime(.14,n),s.gain.exponentialRampToValueAtTime(.001,n+.5),a.start(n),a.stop(n+.5)):"splash"===e?(a.type="triangle",a.frequency.setValueAtTime(520*i,n),a.frequency.exponentialRampToValueAtTime(180,n+.14),s.gain.setValueAtTime(.1,n),s.gain.exponentialRampToValueAtTime(.001,n+.16),a.start(n),a.stop(n+.16)):"wolf"===e?(a.type="sawtooth",a.frequency.setValueAtTime(360*i,n),a.frequency.exponentialRampToValueAtTime(520*i,n+.06),a.frequency.exponentialRampToValueAtTime(240,n+.16),s.gain.setValueAtTime(.09,n),s.gain.exponentialRampToValueAtTime(.001,n+.18),a.start(n),a.stop(n+.18)):"piston"===e?(a.type="square",a.frequency.setValueAtTime(150,n),a.frequency.exponentialRampToValueAtTime(260,n+.1),s.gain.setValueAtTime(.1,n),s.gain.exponentialRampToValueAtTime(.001,n+.12),a.start(n),a.stop(n+.12)):"advancement"===e?(a.type="triangle",a.frequency.setValueAtTime(523,n),a.frequency.setValueAtTime(659,n+.09),a.frequency.setValueAtTime(784,n+.18),a.frequency.setValueAtTime(1046,n+.27),s.gain.setValueAtTime(.12,n),s.gain.exponentialRampToValueAtTime(.001,n+.48),a.start(n),a.stop(n+.48)):"boss"===e&&(a.type="sawtooth",a.frequency.setValueAtTime(95,n),a.frequency.exponentialRampToValueAtTime(42,n+.55),s.gain.setValueAtTime(.22,n),s.gain.exponentialRampToValueAtTime(.001,n+.6),a.start(n),a.stop(n+.6))
}export function getSoundEnabled(){
  return t
}export function toggleSoundEnabled(){
  return t=!t,t
}
