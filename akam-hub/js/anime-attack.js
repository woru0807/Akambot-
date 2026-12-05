(function(){"use strict";
const W=640,H=360,GY=300,SPR={},POR={};
function loadSpr(o,r){r.tries=(r.tries||0)+1;const im=new Image();r.im=im;im.onload=()=>{r.ok=true};im.onerror=()=>{r.ok=false;if(r.tries<5)setTimeout(()=>loadSpr(o,r),300*r.tries)};im.src=o.u;if(im.decode)im.decode().then(()=>{r.ok=true}).catch(()=>{})}
for(const c in ASSETS.spr){SPR[c]={};for(const k in ASSETS.spr[c]){const o=ASSETS.spr[c][k],r={w:o.w,h:o.h,ax:o.ax,sc:o.sc,ok:false,im:null};SPR[c][k]=r;loadSpr(o,r)}}
for(const c in ASSETS.por){const im=new Image();im.src=ASSETS.por[c];POR[c]=im}
let MODE=0,pick2=-1,PR=[{},{}],HD=[{},{}],padBtns=[],paused=false,mg=null,MT=0,scr="menu";
const OPT={rounds:2,time:60,touch:"auto",music:true,sfx:true,vol:.5};
const ST=document.createElement("style");ST.textContent=`
#aa{position:fixed;left:0;top:0;width:100%;height:100%;z-index:1000;background:#07060d;color:#fff;font-family:Nunito,system-ui,sans-serif;overflow:hidden;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:none}
#aa *{box-sizing:border-box}#aa[hidden],#aa [hidden]{display:none!important}
#aa button{font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
#aa .scr{position:absolute;inset:0;display:none}#aa .scr.on{display:flex}
#aa .bgi{position:absolute;inset:-12px;background-size:cover;background-position:center;filter:blur(5px) brightness(.45)}
#aa .shade{position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.15),rgba(0,0,0,.7))}
#s-menu{align-items:center;justify-content:space-between;padding:0 7%}
#aa .ttl{position:relative;display:flex;flex-direction:column;font:italic 900 52px/.95 "Exo 2",Impact,sans-serif;color:#ffcf3a;-webkit-text-stroke:2px #5a1020;text-shadow:0 4px 0 #5a1020,0 0 22px rgba(255,90,40,.7)}
#aa .ttl small{font:800 14px Nunito;-webkit-text-stroke:0;color:#9ec9ff;text-shadow:none;margin-top:10px;font-style:normal}
#aa .menu{position:relative;display:flex;flex-direction:column;gap:4px;align-items:stretch;min-width:230px}
#aa .mi{background:none;border:0;padding:3px 30px;text-align:center;font:italic 900 28px "Exo 2",Impact,sans-serif;color:#ff6a2a;text-shadow:0 2px 0 #000,0 0 8px #000}
#aa .mi small{display:block;font:700 11px Nunito;color:#9ec9ff;font-style:normal;text-shadow:none}
#aa .mi.sm{font-size:16px;color:#bbb}
#aa .mi.on{color:#fff;background:linear-gradient(90deg,transparent,rgba(30,120,255,.6) 25%,rgba(30,120,255,.6) 75%,transparent)}
#aa .pane{position:relative;margin:auto;width:min(94%,660px);max-height:96%;overflow:auto;touch-action:pan-y;padding:12px 16px;background:rgba(8,8,18,.74);border:1px solid rgba(255,255,255,.18);border-radius:18px;display:flex;flex-direction:column;gap:10px}
#aa .hd{display:flex;align-items:center;gap:10px;font:italic 900 22px "Exo 2",sans-serif}
#aa .bk{width:36px;height:36px;border-radius:10px;border:0;background:rgba(255,255,255,.14);color:#fff;font-size:20px}
#aa .row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
#aa .row>span,#aa .pk>span{min-width:92px;font-weight:800;color:#ddd;font-size:13px}
#aa .seg{display:flex;gap:6px;flex:1}
#aa .seg button{flex:1;padding:9px 6px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.08);color:#fff;font:700 14px Nunito;display:flex;align-items:center;justify-content:center;gap:6px}
#aa .seg button.on{background:linear-gradient(135deg,#ff2d4a,#ff9f1c);border-color:transparent}
#s-play .pane{height:96%;max-height:460px;overflow:hidden;gap:6px;padding:8px 10px}
#s-play .pane>*{flex:none}
#s-play .hd{font-size:18px}#s-play .bk{width:32px;height:32px;flex:none}
#s-play .seg button{padding:6px 4px;font-size:13px}
#s-play .row>span{min-width:0}
#s-play .pane>.seg.ch{flex:1 1 0;min-height:0;padding:0;border:0;align-items:stretch;justify-content:stretch;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));grid-template-rows:repeat(3,minmax(0,1fr));gap:4px}
#s-play .seg.ch button{flex-direction:column;gap:1px;padding:3px 1px;min-width:0;min-height:0;overflow:hidden;border-radius:10px}
#aa .ch img,#aa .ch i{flex:1 1 0;min-height:0;width:100%;object-fit:contain;border-radius:6px}
#aa .ch i{font-style:normal;font-size:22px;display:flex;align-items:center;justify-content:center}
#aa .ch em{flex:none;font-style:normal;font-size:9px;line-height:1.2;max-width:100%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
#s-play #astart{padding:8px;font-size:17px}
#aa .pk{flex:1;min-width:210px;display:flex;flex-direction:column;gap:4px}
#aa input[type=range]{flex:1;accent-color:#ff9f1c}
#aa h4{margin:10px 0 6px;font-size:14px;color:#ffb347}#aa .gl{list-style:none;margin:0;padding:0;display:grid;gap:5px}#aa .gl li{display:flex;gap:10px;align-items:baseline;font-size:13px;line-height:1.4;color:#ddd}#aa .gl b{flex:none;min-width:86px;padding:3px 8px;border-radius:8px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.2);text-align:center;color:#fff}
#aa .help{font-size:12px;line-height:1.55;color:#b9b6cc}
#astart{padding:13px;border:0;border-radius:14px;font:italic 900 20px "Exo 2",sans-serif;color:#fff;background:linear-gradient(135deg,#10b981,#2dd4bf);box-shadow:0 0 24px rgba(16,185,129,.45)}
#stg{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:#000}
#stg canvas{width:100%;height:100%;display:block}
#aa .ov{position:absolute;inset:0;background:rgba(0,0,0,.72);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;z-index:5}
#aa .ov h2{margin:0;font:italic 900 clamp(24px,6vw,38px) "Exo 2",sans-serif;color:#ffb703}
#aa .ov p{margin:0 0 8px;color:#ddd}#aa .ov div{display:flex;gap:10px}
#aa .ov button{padding:10px 18px;border:0;border-radius:14px;font-weight:800;font-size:15px;color:#fff;background:linear-gradient(135deg,#10b981,#2dd4bf)}
#aa .ov button#glob,#aa .ov button#aquit{background:rgba(255,255,255,.18)}
#apb{position:absolute;left:50%;top:19%;transform:translateX(-50%);z-index:3;width:46px;height:46px;padding:0;border-radius:50%;border:2px solid #3ee6f0;background:rgba(8,26,42,.78);display:flex;align-items:center;justify-content:center;box-shadow:0 0 12px rgba(62,230,240,.45);touch-action:manipulation}#apb:active{transform:translateX(-50%) scale(.92)}#aa .ov button#arst{background:rgba(255,255,255,.18)}
#aa .gp{position:absolute;inset:0;pointer-events:none;z-index:2}
#aa .pg{position:absolute;bottom:6px;display:flex;flex-direction:column;gap:5px;pointer-events:none}
#pgL{left:10px;align-items:flex-start}#pgR{right:10px;align-items:flex-end}
#aa .rw{display:flex;gap:10px;align-items:flex-end}#aa .ap{display:flex;gap:6px}#aa .sks{display:flex;gap:4px}
#aa .dp{display:grid;grid-template-areas:". u ." "l d r";grid-template-columns:repeat(3,auto);gap:5px}
#aa .kb{width:var(--b,54px);height:var(--b,54px);border-radius:50%;border:2px solid rgba(255,255,255,.3);background:rgba(255,255,255,.13);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0;pointer-events:auto;touch-action:none;opacity:.8}
#aa .kb i{font-style:normal;font-size:calc(var(--b,54px)*.4);line-height:1}#aa .kb small{font-size:9px;font-weight:800}
#aa .kb.on{background:rgba(255,255,255,.38);transform:scale(.93)}
#aa .sb{width:42px;height:38px;border-radius:10px;border-color:#ffb703;background:rgba(255,183,3,.22);font-size:12px}#aa .sb.ult{border-color:#ff4d4d;background:rgba(255,60,60,.25)}#aa .sb.off{opacity:.3}
#aa.pvp .sb{width:36px;height:30px}#aa.pvp .sb small{display:none}#aa.pvp .kb{opacity:.65}
#aa .sb small{font-size:8px;max-width:40px;overflow:hidden;white-space:nowrap}
`;document.head.appendChild(ST);
/* ---------- dữ liệu chiêu ---------- */
const gat=(s,n,gap,dmg)=>{const a=[];for(let i=0;i<n;i++)a.push([s+i*gap,10,92,84,30,dmg,10,i==n-1?7:1,0]);return a};
const aoe=(s,n,gap,r,dmg,end)=>{const a=[];for(let i=0;i<n;i++)a.push([s+i*gap,-r,r,100,0,dmg,14,2,0]);a.push(end);return a};
// skill: s=tên ngắn, n=tên, cost, dur, rg=tầm dùng cho AI; hits=[frame,x0,x1,top,bot,dmg,stun,kb,launch]; proj=[frame,vx,dmg,r,life,pierce]
const CH=[
 {id:"lu",name:"Luffy",col:"#ffb347",sk:[
  {s:"Pistol",n:"Gomu Gomu no Pistol",cost:20,dur:30,rg:[40,130],hits:[[10,10,128,84,30,13,18,6,0]]},
  {s:"Rocket",n:"Gomu Gomu no Rocket",cost:20,dur:34,rg:[60,190],mv:[6,20,7],hits:[[8,0,60,84,20,12,20,6,0],[14,0,60,84,20,8,16,5,0]]},
  {s:"Bazooka",n:"Gomu Gomu no Bazooka",cost:30,dur:42,rg:[20,100],hits:[[14,10,105,90,10,22,28,11,0]]},
  {s:"Gatling",n:"Gomu Gomu no Gatling",cost:30,dur:52,rg:[20,95],hits:gat(8,8,5,4)},
  {s:"Spear",n:"Gomu Gomu no Spear",cost:40,dur:48,rg:[50,200],jump:[2,-12],mv:[3,36,3.4],hits:[[37,-45,60,95,0,24,30,8,1]]},
  {s:"Whip",n:"Gomu Gomu no Whip",cost:40,dur:38,rg:[20,110],hits:[[10,0,108,70,0,16,22,7,1],[15,0,108,70,0,10,18,6,0]]},
  {s:"Storm",n:"Gomu Gomu no Storm",cost:100,dur:96,rg:[0,130],hits:aoe(12,8,8,72,7,[84,-85,85,110,0,22,34,12,1])}]},
 {id:"sh",name:"Shanks",col:"#ff2244",sk:[
  {s:"Horizon",n:"Crimson Horizon",cost:20,dur:34,rg:[110,400],proj:[[14,8,15,16,70,1]]},
  {s:"Gale Step",n:"Gale Step Slash",cost:20,dur:32,rg:[50,200],mv:[4,18,9],hits:[[7,0,78,90,10,14,20,6,0]]},
  {s:"Fang",n:"Scarlet Fang",cost:30,dur:42,rg:[10,90],hits:[[10,0,72,110,0,16,26,3,1],[16,0,72,115,0,10,20,2,1]]},
  {s:"Tempest",n:"Tempest Edge",cost:30,dur:54,rg:[0,90],hits:aoe(8,7,6,78,5,[50,-80,80,100,0,14,24,10,1])},
  {s:"Piercer",n:"Vortex Piercer",cost:40,dur:42,rg:[90,420],proj:[[16,10,22,19,80,1]]},
  {s:"Sunder",n:"Sunder Breaker",cost:40,dur:58,rg:[40,300],zone:[14,26,26]},
  {s:"Red Sun",n:"Red Sun Cataclysm",cost:100,dur:104,rg:[0,170],hits:[[40,-165,165,210,0,12,30,4,1],[50,-165,165,210,0,12,30,4,1],[60,-170,170,220,0,24,50,14,1]]}]}
];
/* ---------- mẫu chiêu dùng chung cho nhân vật mới ---------- */
const K=(s,n,cost,o)=>Object.assign({s,n,cost},o);
const T={
 hit:(d=13)=>({dur:32,rg:[20,100],hits:[[11,8,100,95,0,d,20,7,0]]}),
 heavy:(d=20)=>({dur:44,rg:[15,105],hits:[[16,8,110,105,0,d,30,10,1]]}),
 rush:(d=13)=>({dur:34,rg:[60,200],mv:[5,20,8],hits:[[8,0,68,90,5,d,20,6,0],[15,0,68,90,5,8,18,6,0]]}),
 shot:(d=15,sw=0,v=10,r=14)=>({dur:34,rg:[110,420],proj:[[13,v,d,r,70,1,sw]]}),
 volley:(d=7,sw=0,n=3)=>({dur:26+n*9,rg:[100,420],proj:Array.from({length:n},(_,i)=>[11+i*8,11,d,11,65,0,sw])}),
 flurry:(d=4,n=6)=>({dur:48,rg:[15,95],hits:gat(8,n,5,d)}),
 spin:(d=4)=>({dur:54,rg:[0,85],hits:aoe(8,5,7,82,d,[46,-88,88,110,0,12,24,9,1])}),
 slam:(d=22)=>({dur:48,rg:[50,180],jump:[2,-12],mv:[3,34,3.4],hits:[[36,-70,82,100,0,d,30,9,1]]}),
 zone:(d=22)=>({dur:50,rg:[40,300],zone:[14,26,d]}),
 up:(d=20)=>({dur:40,rg:[10,90],hits:[[10,0,78,125,0,d,28,4,1]]}),
 stun:(d=10)=>({dur:46,rg:[0,120],hits:[[18,-125,125,120,0,d,62,2,0]]}),
 heal:(h=14,d=12)=>({dur:48,rg:[0,100],heal:[14,h],hits:[[30,0,95,100,0,d,24,8,0]]}),
 uStorm:()=>({dur:96,rg:[0,130],hits:aoe(12,8,8,95,6,[84,-105,105,130,0,20,34,12,1])}),
 uBurst:()=>({dur:104,rg:[0,165],hits:[[40,-165,165,210,0,12,30,4,1],[50,-165,165,210,0,12,30,4,1],[60,-170,170,220,0,24,50,14,1]]}),
 uBeam:()=>({dur:96,rg:[40,360],hits:[[34,0,380,150,0,12,30,3,1],[44,0,380,150,0,12,30,3,1],[56,0,400,160,0,22,44,13,1]]}),
 uRush:()=>({dur:80,rg:[30,260],mv:[14,40,9],hits:[[18,0,85,110,0,11,26,7,0],[26,0,85,110,0,11,26,7,0],[34,0,85,110,0,11,26,7,0],[46,-20,110,130,0,22,40,13,1]]})
};
const mkc=(id,name,col,list)=>({id,name,col,sk:list.map((a,i)=>K(a[0],a[1],[20,20,30,30,40,40,100][i],a[2]))});
const NEW=[
 mkc("zoro","Zoro","#5fe08a",[["Oni Giri","Oni Giri",T.rush(14)],["Tora Gari","Tora Gari",T.heavy(15)],["Sanzen","Sanzen Sekai",T.spin(5)],["108 Pound","Hyakuhachi Pound Ho",T.shot(20,1,11,18)],["Toro","Toro Nagashi: Samon",T.slam(24)],["Tatsumaki","Tatsumaki",T.up(25)],["Daisen","Ichidai Sanzen Daisen Sekai",T.uRush()]]),
 mkc("sanji","Sanji","#ffd34a",[["Collier","Collier Shot",T.up(13)],["Cotelette","Côtelette",T.rush(13)],["Tendron","Tendron",T.heavy(17)],["Mouton","Mouton Shot",T.hit(19)],["Poitrine","Poitrine Shot",T.slam(23)],["Escalope","Escalope",T.spin(6)],["Hachis","Premier Hachis",T.uRush()]]),
 mkc("nami","Nami","#ff9a3c",[["Heat","Heat Ball",T.shot(14)],["Cool","Cool Ball",T.volley(5,0,3)],["Mirage","Mirage Tempo",T.rush(13)],["Cyclone","Cyclone Tempo",T.spin(5)],["Thunder","Thunder Ball",T.volley(8,0,4)],["Bolt","Thunderbolt Tempo",T.zone(27)],["Tornado","Tornado Storm",T.uStorm()]]),
 mkc("usopp","Usopp","#c8e64a",[["Firebird","Hỏa Điểu Tinh",T.shot(15,0,9,17)],["Smoke","Bom Khói & Miếng Sắt",T.stun(10)],["Pop Green","Đạn Nấm Mốc & Dây Leo",T.zone(18)],["Rotten Egg","Đạn Trứng Thối & Ớt Cay",T.shot(19,0,8,20)],["10 Tấn","Búa Tạ Usopp 10 Tấn",T.slam(26)],["Escape","Đại Chiến Thuật Usopp",T.volley(6,0,4)],["Kabuto","Shin Kabuto Storm",T.uBeam()]]),
 mkc("chopper","Chopper","#ff7aa2",[["Brain","Rumble Ball - Brain Point",T.stun(9)],["Walk","Walk Point",T.rush(13)],["Heavy","Heavy Point",T.heavy(21)],["Jumping","Jumping Point",T.up(19)],["Guard","Guard Point",T.spin(6)],["Roseo","Arm Point - Rose Roundel",T.flurry(4,7)],["Monster","Monster Point",T.uStorm()]]),
 mkc("robin","Robin","#e58cff",[["Ojos","Ojos de Flor",T.stun(8)],["Tres Mano","Tres Mano",T.hit(14)],["Pierna","Pierna de Flor",T.zone(19)],["Cien","Cien Fleur Grapple",T.flurry(4,7)],["Alas","Alas",T.slam(23)],["Crush","Mano de Flor Crush",T.zone(26)],["Gigante","Gigantesco Mano",T.uBurst()]]),
 mkc("franky","Franky","#4fd2ff",[["Vent","Coup de Vent",T.shot(15,0,11,20)],["Fresh Fire","Fresh Fire",T.hit(14)],["Hammer","Strong Hammer",T.heavy(21)],["Weapons","Weapons Left",T.volley(8,0,3)],["Nail","Master Nail",T.volley(8,1,4)],["Coup Boo","Coup de Boo",T.rush(19)],["Burst","Coup de Burst!",T.uBurst()]]),
 mkc("brook","Brook","#8fe8ff",[["Yahazu","Hanauta Sancho: Yahazu Giri",T.rush(14)],["Nemuri","Nemuriuta Flanc",T.stun(8)],["Aubade","Aubade Coup Droit",T.shot(19,1,12,16)],["Swallow","Swallow Bond Avant",T.slam(21)],["Fubuki","Kasuriuta: Fubuki Giri",T.zone(26)],["Soul","Soul Parade",T.flurry(5,7)],["Requiem","Requiem la Banderole",T.uStorm()]]),
 mkc("jinbe","Jinbe","#3fa9ff",[["Samehada","Samehada Shotei",T.hit(15)],["Karakusa","Karakusagawara Seiken",T.shot(16,0,10,20)],["Onigawara","Onigawara Seiken",T.up(22)],["Uchimizu","Uchimizu",T.volley(8,0,3)],["Gosenmai","Gosenmaigawara Seiken",T.slam(26)],["Kairyu","Kairyu Ipponzeoi",T.zone(27)],["Buraikan","Buraikan",T.uStorm()]]),
 mkc("beckman","Benn Beckman","#c9a6ff",[["Torrent","Bullet Torrent",T.volley(5,0,4)],["Phantom","Phantom Dash & Strike",T.rush(13)],["Haki Shot","Haki-Infused Shot",T.shot(21,0,12,17)],["Butt","Buttstroke Combo",T.flurry(4,6)],["Slam","Ground Slam",T.slam(23)],["Grenade","Tactical Grenade",T.zone(26)],["Barrage","Red Force Barrage",T.uBeam()]]),
 mkc("yasopp","Yasopp","#ffcf6a",[["Quickdraw","Chaser's Quickdraw",T.shot(13,0,14,10)],["Ricochet","Ricochet Trickshot",T.volley(8,0,2)],["Smoke","Gunpowder Smoke Bomb",T.stun(10)],["Flintlock","Flintlock Barrage",T.volley(6,0,5)],["Slide","Sniper's Slide Kick",T.rush(18)],["Partner","Red-Hair Partner's Call",T.spin(7)],["Sniping","Island-Piercing Sniping",T.uBeam()]]),
 mkc("roux","Lucky Roux","#7be07b",[["Blitz","Bullet Speed Blitz",T.shot(14,0,15,10)],["Meat","Meat Slammer",T.slam(15)],["Bowling","Rolling Bowling",T.rush(19)],["Belly","Belly Launcher",T.up(21)],["Feast","Berserk Feast",T.heal(15,12)],["Typhoon","Chef's Typhoon",T.spin(7)],["Vanguard","Red Hair's Vanguard Rush",T.uRush()]]),
 mkc("hongo","Hongo","#63e6c8",[["Scalpel","Scalpel Dash Slash",T.rush(13)],["Break","Disassembly Break",T.hit(15)],["Flask","Corrosive Flask Toss",T.zone(18)],["Needle","Acupressure Needle Barrage",T.volley(6,1,4)],["Stimulant","Red Force Stimulant Slash",T.heal(18,14)],["Cross","Surgical Cross-Cut",T.spin(7)],["Operation","Red Doctor's Grand Operation",T.uStorm()]]),
 mkc("snake","Building Snake","#4ff0d0",[["Juggling","Juggling Sabre Slash",T.volley(10,1,2)],["Serpent","Serpent Somersault",T.up(14)],["Gale","Navigator's Gale",T.shot(18,1,11,18)],["Vault","Acrobatic Vault Kick",T.slam(20)],["Tail","Dragon Tail Sweep",T.heavy(25)],["Helix","Dual Cyclone Helix",T.spin(7)],["Tempest","Serpent Tempest",T.uStorm()]]),
 mkc("lime","Limejuice","#e8f26a",[["Axe Slam","Axe Slam",T.heavy(15)],["Electric","Electric Thrust",T.shot(15,0,12,15)],["Roger","Jolly Roger Spin",T.spin(5)],["Haki Fist","Haki Fist",T.heavy(21)],["Sky Leap","Sky Leap & Strike",T.slam(23)],["Tornado","Tornado Slash",T.rush(19)],["Wrath","Red-Haired Wrath: Thunder Tempest",T.uBurst()]]),
 mkc("gab","Howling Gab","#ff7a2a",[["Fang","Magma Fang Burst",T.shot(15,0,10,18)],["Hound","Molten Hound Rush",T.rush(14)],["Claw","Cinder Claw Slash",T.heavy(20)],["Nova","Volcanic Howl Nova",T.stun(15)],["Eruption","Magma Eruption Slam",T.slam(24)],["Whirl","Obsidian Lava Whirl",T.spin(7)],["Howl","Cataclysmic Magma Howl",T.uBurst()]]),
 mkc("bonk","Bonk Punch","#ff5a4a",[["Smash","Heavy Smash",T.hit(15)],["Monster","Monster Assist",T.shot(14,0,10,16)],["Quake","Earthquake Punch",T.heavy(20)],["Double","Double Team",T.flurry(4,7)],["Swing","Heavy Swing",T.spin(7)],["Slam","Ground Slam",T.slam(24)],["Impact","Final Impact",T.uRush()]]),
 mkc("katakuri","Katakuri","#ff4f8b",[["Yanagi","Yanagi Mochi",T.flurry(3,6)],["Tsuki","Mochi Tsuki",T.rush(14)],["Kaku","Kaku Mochi",T.heavy(20)],["Amadare","Amadare Mochi",T.zone(20)],["Zangiri","Zan Giri Mochi",T.spin(7)],["Anemone","Mochi Anemone",T.volley(8,0,4)],["Muso","Muso Donuts & Chikara Mochi",T.uBurst()]])
];
CH.push(...NEW);
const chars=()=>CH.map((c,i)=>`<button data-v="${i}"><img src="${ASSETS.por[c.id]}" alt=""><em>${c.name}</em></button>`).join("")+`<button data-v="-1"><i>🎲</i><em>Ngẫu nhiên</em></button>`;
const seg=(s,a)=>`<div class="seg" data-s="${s}">${a.map(x=>`<button data-v="${x[0]}"${x[2]?' class="on"':""}>${x[1]}</button>`).join("")}</div>`;
const bg0=`<div class="bgi" style="background-image:url('${ANIME_COVER}')"></div><div class="shade"></div>`;
const root=document.createElement("div");root.id="aa";root.hidden=true;
root.innerHTML=`
<div class="scr on" id="s-menu">${bg0}<div class="ttl"><span>ANIME</span><span>ATTACK</span><small>${CH.length} NHÂN VẬT</small></div>
 <div class="menu"><button class="mi on" data-go="play">PLAY<small>Chơi game</small></button><button class="mi" data-go="music">MUSIC<small>Âm nhạc</small></button><button class="mi" data-go="reg">REGIME<small>Chế độ</small></button><button class="mi" data-go="guide">GUIDE<small>Hướng dẫn chơi</small></button><button class="mi sm" data-go="exit">‹ THOÁT</button></div></div>
<div class="scr" id="s-play">${bg0}<div class="pane"><div class="hd"><button class="bk" data-go="menu">‹</button>PLAY ${seg("mode",[[0,"🤖 Đấu với máy",1],[1,"👥 2 người"]])}</div>
  <div class="row" id="rdiff"><span>Độ khó</span>${seg("diff",[[0,"Dễ"],[1,"Bình thường",1],[2,"Khó"]])}</div>
 <div class="seg" data-s="tab"><button data-v="p1" class="on" id="t1"></button><button data-v="p2" id="t2"></button></div>
  <div class="seg ch" data-s="p1">${chars()}</div><div class="seg ch" data-s="p2" hidden>${chars()}</div>
  <button id="astart">⚔ BẮT ĐẦU TRẬN ĐẤU</button></div></div>
<div class="scr" id="s-music">${bg0}<div class="pane"><div class="hd"><button class="bk" data-go="menu">‹</button>MUSIC</div>
 <div class="row"><span>Nhạc nền</span>${seg("music",[[1,"Bật",1],[0,"Tắt"]])}</div>
 <div class="row"><span>Âm lượng</span><input type="range" id="avol" min="0" max="100" value="50"></div>
 <div class="row"><span>Hiệu ứng âm</span>${seg("sfx",[[1,"Bật",1],[0,"Tắt"]])}</div></div></div>
<div class="scr" id="s-reg">${bg0}<div class="pane"><div class="hd"><button class="bk" data-go="menu">‹</button>REGIME · Chế độ</div>
 <div class="row"><span>Số hiệp thắng</span>${seg("rounds",[[1,"1"],[2,"2",1],[3,"3"]])}</div>
 <div class="row"><span>Thời gian/hiệp</span>${seg("time",[[30,"30s"],[60,"60s",1],[90,"90s"],[999,"∞"]])}</div>
 <div class="row"><span>Nút cảm ứng</span>${seg("touch",[["auto","Tự động",1],["on","Luôn bật"],["off","Tắt"]])}</div>
 <div class="help">Xem phím điều khiển ở mục <b>GUIDE</b>.</div></div></div></div>
<div class="scr" id="s-guide">${bg0}<div class="pane"><div class="hd"><button class="bk" data-go="menu">‹</button>GUIDE · Hướng dẫn</div>
 <div class="row">${seg("gd",[["pe","📱 Điện thoại (PE)",1],["pc","💻 Máy tính (PC)"]])}</div>
 <div id="gd-pe"><h4>Nút bên trái</h4><ul class="gl"><li><b>◀ ▶</b>Đi trái / phải</li><li><b>▲</b>Nhảy (bấm lần 2 trên không = nhảy đôi)</li><li><b>▼</b>Ngồi</li></ul>
  <h4>Nút bên phải</h4><ul class="gl"><li><b>⚔ Đánh</b>Bấm liên tục: combo 4 đòn</li><li><b>💨 Lướt</b>Lao nhanh tới trước</li><li><b>🛡 Đỡ</b>Giữ để đỡ đòn</li><li><b>1 – 6</b>6 chiêu (tốn năng lượng, nút mờ = chưa đủ)</li><li><b>ULT</b>Tuyệt chiêu, cần đủ 100 năng lượng</li><li><b>⏸</b>Tạm dừng / về menu</li></ul>
  <h4>Đấu 2 người</h4><ul class="gl"><li><b>P1</b>Bộ nút bên trái màn hình</li><li><b>P2</b>Bộ nút bên phải màn hình</li></ul></div>
 <div id="gd-pc" hidden><h4>Người chơi 1 (P1)</h4><ul class="gl"><li><b>A / D</b>Đi trái / phải</li><li><b>W</b>Nhảy (2 lần = nhảy đôi)</li><li><b>S</b>Ngồi</li><li><b>J</b>Đánh, bấm liên tục ra combo 4 đòn</li><li><b>K</b>Lướt</li><li><b>L</b>Đỡ (giữ)</li><li><b>1 – 6</b>6 chiêu</li><li><b>7 / U</b>Tuyệt chiêu (đủ 100 năng lượng)</li></ul>
  <h4>Người chơi 2 (P2)</h4><ul class="gl"><li><b>← → ↑ ↓</b>Đi, nhảy, ngồi</li><li><b>,</b>Đánh</li><li><b>.</b>Lướt</li><li><b>/</b>Đỡ</li><li><b>Z X C V B N</b>6 chiêu</li><li><b>M</b>Tuyệt chiêu</li></ul>
  <h4>Chung</h4><ul class="gl"><li><b>Esc / P</b>Tạm dừng / quay lại</li><li><b>↑ ↓ Enter</b>Chọn trong menu</li><li><b>Đấu máy</b>P1 dùng thêm được mũi tên, Space, Shift</li></ul></div></div></div>
<div class="scr" id="s-arena"><div id="stg"><canvas id="acv" width="640" height="360"></canvas><button id="apb" aria-label="Tạm dừng"><svg viewBox="0 0 24 24" width="22" height="22"><rect x="5" y="4" width="5" height="16" rx="1.5" fill="#fff"/><rect x="14" y="4" width="5" height="16" rx="1.5" fill="#fff"/></svg></button>
 <div id="gend" class="ov" hidden><h2 id="gendt"></h2><p id="gends"></p><div><button id="gagain">🔁 Đấu lại</button><button id="glob">🏠 Về menu</button></div></div></div>
 <div id="apause" class="ov" hidden><h2>TẠM DỪNG</h2><div><button id="ares">▶ Tiếp tục</button><button id="arst">🔁 Đấu lại</button><button id="aquit">🏠 Về menu</button></div></div>
 <div class="gp"><div class="pg" id="pgL"></div><div class="pg" id="pgR"></div></div></div>`;
document.body.appendChild(root);
const q=s=>root.querySelector(s);
const cv=q("#acv"),ctx=cv.getContext("2d");
const CB=[{dur:16,f:5,r:56,dmg:4,stun:12,kb:2},{dur:16,f:5,r:54,dmg:4,stun:12,kb:2},{dur:18,f:6,r:64,dmg:5,stun:13,kb:3},{dur:24,f:8,r:64,dmg:9,stun:24,kb:6}];
const HOLD={left:1,right:1,block:1,down:1};
let G,P,E,fx=[],pr=[],pz=[],pop=[],held={},pressed={},shake=0,diff=1,pick=0,foe=1,mine=0,raf=0,last=0,acc=0,bg,SC=1,ac,Z=1,AR=9/16;
/* ---------- âm thanh ---------- */
function sfx(f,d,type,v){if(!OPT.sfx)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain();o.type=type||"square";o.frequency.value=f;g.gain.value=v||.04;g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+d);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}}

/* ---------- nền (vẽ 1 lần) ---------- */
function buildBG(){
 bg=document.createElement("canvas");bg.width=1280;bg.height=720;const c=bg.getContext("2d");c.scale(2,2);
 let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
 let g=c.createLinearGradient(0,0,0,200);g.addColorStop(0,"#070a1f");g.addColorStop(.6,"#1b2058");g.addColorStop(1,"#3a2f6b");c.fillStyle=g;c.fillRect(0,0,W,GY);
 for(let i=0;i<50;i++){const x=rnd()*W,y=rnd()*105,r=16+rnd()*32;c.fillStyle=`rgba(${18+rnd()*22|0},${20+rnd()*22|0},${46+rnd()*28|0},.85)`;c.beginPath();c.ellipse(x,y,r*1.6,r*.65,0,0,7);c.fill()}
 g=c.createLinearGradient(0,175,0,GY);g.addColorStop(0,"#16346e");g.addColorStop(1,"#071230");c.fillStyle=g;c.fillRect(0,175,W,GY-175);
 for(let i=0;i<70;i++){c.fillStyle=`rgba(140,190,255,${.05+rnd()*.12})`;c.fillRect(rnd()*W,180+rnd()*115,12+rnd()*30,2)}
 // tàu
 c.fillStyle="#4a2c17";c.beginPath();c.moveTo(70,236);c.lineTo(196,236);c.lineTo(180,264);c.lineTo(88,264);c.fill();
 c.fillStyle="#2a1a0e";c.fillRect(128,146,5,92);
 c.fillStyle="#e8e0c8";c.fillRect(98,158,64,54);c.fillStyle="#222";c.beginPath();c.arc(130,184,7,0,7);c.fill();
 c.fillStyle="#a31d2c";c.fillRect(133,142,20,9);
 c.fillStyle="#ffcf5a";[[80,246],[104,246],[170,246]].forEach(p=>{c.beginPath();c.arc(p[0],p[1],2.5,0,7);c.fill()});
 // nhà hai bên
 function house(x,w,top){c.fillStyle="#1d1830";c.fillRect(x,top,w,GY-top);c.fillStyle="#2c2347";c.beginPath();c.moveTo(x-6,top);c.lineTo(x+w/2,top-26);c.lineTo(x+w+6,top);c.fill();
  for(let yy=top+14;yy<GY-30;yy+=30)for(let xx=x+10;xx<x+w-12;xx+=26){c.fillStyle=rnd()<.8?"#ffcf5a":"#3a2f55";c.fillRect(xx,yy,12,14)}}
 house(0,92,150);house(548,92,140);
 // sàn gỗ
 g=c.createLinearGradient(0,GY,0,H);g.addColorStop(0,"#80532c");g.addColorStop(1,"#42260f");c.fillStyle=g;c.fillRect(0,GY,W,H-GY);
 c.fillStyle="#b07a45";c.fillRect(0,GY,W,3);
 for(let y=GY+16;y<H;y+=16){c.fillStyle="rgba(20,10,0,.4)";c.fillRect(0,y,W,1.5);const off=((y/16)%2)*28;for(let x=off;x<W;x+=56){c.fillRect(x,y-16,1.5,16)}}
 // cột đuốc
 [48,592].forEach(x=>{c.fillStyle="#2a1a0e";c.fillRect(x-4,196,8,GY+36-196);c.fillStyle="#4a3a2a";c.fillRect(x-8,190,16,8)});
}
function flame(x,y,t){
 const g=ctx.createRadialGradient(x,y-12,2,x,y-12,60);g.addColorStop(0,"rgba(255,170,60,.38)");g.addColorStop(1,"rgba(255,120,0,0)");ctx.fillStyle=g;ctx.fillRect(x-60,y-72,120,120);
 ["#ff5a00","#ffb300","#fff3a0"].forEach((c,k)=>{const s=(13-k*4)*(1+.18*Math.sin(t*.3+x+k*2));ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x-s*.55,y);ctx.quadraticCurveTo(x-s*.6,y-s*1.2,x+Math.sin(t*.2+k)*3,y-s*2.1);ctx.quadraticCurveTo(x+s*.6,y-s*1.2,x+s*.55,y);ctx.fill()});
}
function mkBolt(){const pts=[];let x=120+Math.random()*400,y=0;pts.push([x,y]);while(y<190){y+=14+Math.random()*16;x+=(Math.random()-.5)*44;pts.push([x,y])}return pts}

/* ---------- nhân vật ---------- */
function mk(i,x,face,isP){return{i,x,y:GY,vx:0,vy:0,face,hp:100,show:100,en:0,st:"idle",t:0,stun:0,combo:0,comboT:0,def:CH[i],isP,hum:isP||MODE===1,pn:isP?0:1,wins:0,walk:0,inv:0,ci:0,q:0,sk:0,aj:false,dv:0}}
function newRound(){
 const pw=P.wins,ew=E.wins;
 P=mk(P.i,170,1,true);E=mk(E.i,470,-1,false);P.wins=pw;E.wins=ew;
 E.ai={cd:30,mv:0,blk:0,reacted:false,atk:0,dash:0,sk:0};
 pr=[];fx=[];pz=[];pop=[];G.phase="intro";G.pt=0;G.timer=OPT.time;G.tf=0;G.res=0;G.dark=0;
}
function rnd(not){let i;do i=Math.random()*CH.length|0;while(i===not);return i}
function newMatch(keep){if(!keep){mine=pick<0?rnd(-1):pick;foe=pick2<0?rnd(mine):pick2}P=mk(mine,170,1,true);E=mk(foe,470,-1,false);G={phase:"intro",pt:0,round:1,timer:OPT.time,tf:0,res:0,fr:0,flash:0,bolt:null,why:"",dark:0};newRound()}
function spark(x,y,col,n,sp){for(let i=0;i<n;i++){const a=Math.random()*6.28,s=(.5+Math.random())*(sp||3);fx.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-1,life:18+Math.random()*14,max:32,col,sz:2+Math.random()*3})}}
function hurtBox(o){return{l:o.x-15,r:o.x+15,t:o.y-(o.st==="crouch"?52:90),b:o.y}}
function hurt(v,src,dmg,stun,kb,dirx,big,launch){
 if(v.st==="ko"||v.inv>0)return false;
 const hx=v.x-dirx*14,hy=v.y-56;
 if(v.st==="block"&&v.face===-dirx){v.hp-=Math.max(1,dmg*.15);v.vx=dirx*kb*.55;v.en=Math.min(100,v.en+3);spark(hx,hy,"#7ec8ff",8,3);sfx(320,.08,"triangle",.05);shake=Math.max(shake,2);return true}
 if(v.st==="hurt")dmg*=.8;
 v.hp-=dmg;v.st="hurt";v.t=0;v.q=0;v.stun=stun+(launch?14:0);v.vx=dirx*kb;if(launch||v.y<GY)v.vy=launch?-8:-4;
 src.en=Math.min(100,src.en+dmg*.7);v.en=Math.min(100,v.en+dmg*.4);
 src.combo++;src.comboT=90;
 spark(hx,hy,"#fff",big?18:10,big?5:3.5);spark(hx,hy,src.def.col,big?14:7,big?5:3);
 sfx(big?90:140,.14,"square",.06);shake=Math.max(shake,big?9:4);
 if(v.hp<=0){v.hp=0;v.st="ko";v.t=0;v.vx=dirx*5;v.vy=-6;shake=12;G.flash=10;sfx(60,.5,"sawtooth",.07)}
 return true;
}
function tryHit(f,o,h){
 const a=f.x+f.face*h.x0,b=f.x+f.face*h.x1,l=Math.min(a,b),r=Math.max(a,b),t=f.y-h.top,bt=f.y-h.bot,u=hurtBox(o);
 if(r>u.l&&l<u.r&&bt>u.t&&t<u.b)hurt(o,f,h.dmg,h.stun,h.kb,Math.sign(o.x-f.x)||f.face,h.big,h.launch);
}
function shoot(f,p){pr.push({x:f.x+f.face*34,y:f.y-55,vx:f.face*p[1],own:f,dmg:p[2],r:p[3],life:p[4],pierce:p[5],col:f.def.col,sw:p[6]!==0,hit:false});sfx(520,.2,"sawtooth",.04)}
function phys(f){if(!isFinite(f.x))f.x=W/2;if(!isFinite(f.y))f.y=GY;if(!isFinite(f.vx))f.vx=0;if(!isFinite(f.vy))f.vy=0;f.vy+=.62;f.y+=f.vy;if(f.y>=GY){f.y=GY;f.vy=0}f.x+=f.vx;f.x=Math.max(28,Math.min(W-28,f.x))}
function eat(f,k){if(f.hum)PR[f.pn][k]=0}
const FREE={idle:1,walk:1,crouch:1,block:1,jump:1};
function upd(f,o,inp){
 inp=inp||{};
 if(f.inv>0)f.inv--;
 if(f.comboT>0&&--f.comboT===0)f.combo=0;
 f.en=Math.min(100,f.en+.03);
 if(f.st==="ko"){f.t++;if(f.y>=GY)f.vx*=.9;phys(f);return}
 f.t++;const gr=f.y>=GY;if(gr)f.aj=false;
 if(f.st==="hurt"){if(gr)f.vx*=.86;if(--f.stun<=0&&gr){f.st="idle";f.inv=6}}
 else if(f.st==="c"){
  const C=CB[f.ci];
  if(f.t===C.f)tryHit(f,o,{x0:6,x1:C.r,top:90,bot:20,dmg:C.dmg,stun:C.stun,kb:C.kb,big:f.ci===3,launch:f.ci===3});
  if(gr)f.vx=(f.t>C.f-3&&f.t<C.f+2)?f.face*1.8:f.vx*.8;
  if(f.t>C.f&&inp.atk&&f.ci<3){f.q=1;eat(f,"atk")}
  if(f.t>=C.dur){if(f.q){f.ci++;f.t=0;f.q=0}else{f.st="idle";f.ci=0}}
 }else if(f.st==="sk"){
  const d=f.def.sk[f.sk];
  if(d.mv&&f.t>=d.mv[0]&&f.t<=d.mv[1])f.vx=f.face*d.mv[2];else if(gr)f.vx*=.8;
  if(d.jump&&f.t===d.jump[0])f.vy=d.jump[1];
  (d.hits||[]).forEach(h=>{if(h[0]===f.t)tryHit(f,o,{x0:h[1],x1:h[2],top:h[3],bot:h[4],dmg:h[5],stun:h[6],kb:h[7],launch:h[8],big:h[5]>=12})});
  if(d.heal&&f.t===d.heal[0]){f.hp=Math.min(100,f.hp+d.heal[1]);spark(f.x,f.y-50,"#6dff8a",24,3)}
   (d.proj||[]).forEach(p=>{if(p[0]===f.t)shoot(f,p)});
  if(d.zone&&f.t===d.zone[0])pz.push({x:o.x,t:G.fr+d.zone[1],s:G.fr,own:f,dmg:d.zone[2],done:0});
  if(f.t>=d.dur)f.st="idle";
 }else if(f.st==="dash"){if(f.t>=14)f.st="idle";else f.vx=f.dv}
 if(FREE[f.st]){
  const mv=(inp.right?1:0)-(inp.left?1:0);
  if(gr)f.face=o.x>f.x?1:-1;
  const si=inp.sk-1;
  if(inp.sk&&f.en>=f.def.sk[si].cost){
   f.en-=f.def.sk[si].cost;f.st="sk";f.sk=si;f.t=0;f.vx=0;eat(f,"k"+inp.sk);
   pop.push({s:f.def.sk[si].n,x:f.x,y:f.y-110,t:50});if(si===6){G.dark=60;sfx(90,.6,"sawtooth",.06)}
  }else if(inp.dash&&gr){f.st="dash";f.t=0;f.dv=(mv||f.face)*7;eat(f,"dash");sfx(380,.1,"triangle",.04)}
  else if(inp.atk){f.st="c";f.ci=0;f.t=0;f.q=0;eat(f,"atk")}
  else if(inp.jump&&(gr||!f.aj)){if(!gr)f.aj=true;f.vy=gr?-11.5:-10;f.vx=mv*2.4;f.st="jump";eat(f,"jump")}
  else if(inp.block&&gr){f.st="block";f.vx=0}
  else if(inp.down&&gr){f.st="crouch";f.vx=0}
  else if(gr){f.vx=mv*2.4;f.st=mv?"walk":"idle";if(mv)f.walk+=.2}
  else{f.st="jump";f.vx+=mv*.08}
 }
 phys(f);
}

/* ---------- AI ---------- */
const LV=[{think:16,blk:.25,agg:.45,sk:.12},{think:9,blk:.5,agg:.6,sk:.22},{think:4,blk:.8,agg:.8,sk:.35}];
function ai(c,p){
 const inp={left:0,right:0,jump:0,atk:0,dash:0,block:0,down:0,sk:0},L=LV[diff],a=c.ai;
 if(c.st==="hurt"||c.st==="ko"||c.st==="sk")return inp;
 if(a.blk>0){a.blk--;inp.block=1;return inp}
 if(a.cd>0)a.cd--;
 const dx=p.x-c.x,dist=Math.abs(dx),tw=dx>0?"right":"left",aw=dx>0?"left":"right";
 const atk=p.st==="c"||p.st==="sk";
 if(atk&&dist<115&&!a.reacted&&Math.random()<L.blk){a.blk=16+Math.random()*14|0;a.reacted=true;return inp}
 if(!atk)a.reacted=false;
 const inc=pr.find(b=>b.own!==c&&Math.abs(b.x-c.x)<140&&Math.sign(b.vx)===Math.sign(c.x-b.x));
 if(inc&&Math.random()<.05*(L.blk+.3)){if(Math.random()<.5)inp.jump=1;else a.blk=24}
 if(c.st==="c"&&Math.random()<.3)inp.atk=1;
 if(a.cd<=0){
  a.cd=L.think+Math.random()*L.think|0;a.mv=0;
  const op=[];c.def.sk.forEach((d,i)=>{if(c.en>=d.cost&&dist>=d.rg[0]&&dist<=d.rg[1])op.push(i+1)});
  if(op.length&&Math.random()<L.sk)a.sk=op[op.length*Math.random()|0];
  else if(dist>150){a.mv=tw;if(Math.random()<.12)a.dash=1}
  else if(dist>62){a.mv=tw;if(Math.random()<.1)inp.jump=1}
  else{const r=Math.random();if(r<L.agg)a.atk=1;else if(r<L.agg+.15)a.mv=aw;else if(r<L.agg+.2)a.dash=1}
 }
 if(a.mv)inp[a.mv]=1;
 ["atk","dash","sk"].forEach(k=>{if(a[k]){inp[k]=a[k];a[k]=0}});
 return inp;
}

/* ---------- vòng cập nhật ---------- */
function readPlayer(n){const H=HD[n],Q=PR[n];let sk=0;for(let i=1;i<=7;i++)if(Q["k"+i]>0){sk=i;break}
 const r={left:H.left,right:H.right,block:H.block,down:H.down,sk,jump:Q.jump>0,atk:Q.atk>0,dash:Q.dash>0};for(const k in Q)if(Q[k]>0)Q[k]--;return r}
function endRound(res,why){G.res=res;G.why=why;G.phase="ko";G.pt=0;if(why==="time")sfx(200,.4,"triangle",.05)}
function afterRound(){
 if(G.res===1||G.res===0)P.wins++;
 if(G.res===2||G.res===0)E.wins++;
 if(P.wins>=OPT.rounds||E.wins>=OPT.rounds)finish();else{G.round++;newRound()}
}
function finish(){
 G.phase="over";const t=q("#gendt"),s=q("#gends");
 if(P.wins>=OPT.rounds&&E.wins>=OPT.rounds){t.textContent="🤝 HÒA";s.textContent="Hai bên ngang tài ngang sức!"}
 else if(P.wins>=OPT.rounds){t.textContent="🏆 CHIẾN THẮNG!";s.textContent="Bạn đã hạ gục "+E.def.name+"!"}
 else{t.textContent="💀 THUA RỒI";s.textContent=E.def.name+" mạnh hơn, thử lại nhé!"}
 if(MODE===1&&!(P.wins>=OPT.rounds&&E.wins>=OPT.rounds)){t.textContent=P.wins>=OPT.rounds?"🏆 P1 THẮNG!":"🏆 P2 THẮNG!";s.textContent=(P.wins>=OPT.rounds?P:E).def.name+" chiến thắng!"}q("#gend").hidden=false;
}
function update(){
 G.fr++;if(G.dark>0)G.dark--;
 if(G.flash>0)G.flash--;else if(Math.random()<.005){G.flash=12;G.bolt=mkBolt()}
 let pi={},ei={};
 if(G.phase==="fight"){pi=readPlayer(0);ei=MODE===1?readPlayer(1):ai(E,P)}
 upd(P,E,pi);upd(E,P,ei);
 const d=E.x-P.x;
 if(Math.abs(d)<28&&Math.abs(P.y-E.y)<44&&P.st!=="ko"&&E.st!=="ko"){const m=(28-Math.abs(d))/2,s=d>=0?1:-1;P.x-=s*m;E.x+=s*m;P.x=Math.max(28,Math.min(W-28,P.x));E.x=Math.max(28,Math.min(W-28,E.x))}
 for(let i=pr.length-1;i>=0;i--){
  const b=pr[i];b.x+=b.vx;b.life--;const o=b.own===P?E:P,u=hurtBox(o);
  let dead=b.life<=0||b.x<-40||b.x>W+40;
  if(!dead&&!b.hit&&Math.abs(b.x-o.x)<b.r+15&&b.y>u.t&&b.y<u.b){hurt(o,b.own,b.dmg,26,8,Math.sign(b.vx),true,false);spark(b.x,b.y,b.col,16,5);if(b.pierce)b.hit=true;else dead=true}
  if(!dead)for(const c of pr)if(c.own!==b.own&&Math.abs(c.x-b.x)<18){dead=true;c.life=0;spark(b.x,b.y,"#fff",14,4);sfx(260,.12,"square",.04)}
  if(!dead&&Math.random()<.5)fx.push({x:b.x-b.vx*2,y:b.y+(Math.random()-.5)*14,vx:0,vy:-.2,life:12,max:12,col:b.col,sz:3});
  if(dead)pr.splice(i,1);
 }
 for(let i=pz.length-1;i>=0;i--){const z=pz[i],o=z.own===P?E:P;
  if(!z.done&&G.fr>=z.t){z.done=1;shake=10;G.flash=8;sfx(70,.4,"sawtooth",.06);if(Math.abs(o.x-z.x)<32&&o.y>GY-70)hurt(o,z.own,z.dmg,34,6,Math.sign(o.x-z.own.x)||1,true,true);spark(z.x,GY-20,z.own.def.col,22,5)}
  if(G.fr>z.t+14)pz.splice(i,1)}
 for(const f of[P,E])if(f.en>=100&&f.st!=="ko"&&G.fr%4===0)fx.push({x:f.x+(Math.random()-.5)*26,y:f.y-10-Math.random()*40,vx:0,vy:-1.2,life:20,max:20,col:"#ffd24a",sz:2+Math.random()*2});
 for(let i=fx.length-1;i>=0;i--){const p=fx[i];p.x+=p.vx;p.y+=p.vy;p.vy+=.08;if(--p.life<=0)fx.splice(i,1)}
 for(let i=pop.length-1;i>=0;i--)if(--pop[i].t<=0)pop.splice(i,1);
 if(shake>0)shake*=.82;if(shake<.3)shake=0;
 for(const f of[P,E])f.show+=(f.hp-f.show)*.06;
 if(G.phase==="intro"){if(++G.pt>110)G.phase="fight"}
 else if(G.phase==="fight"){
  if(++G.tf>=60){G.tf=0;G.timer--}
  const pk=P.st==="ko",ek=E.st==="ko";
  if(pk||ek)endRound(pk&&ek?0:(pk?2:1),"ko");
  else if(G.timer<=0)endRound(P.hp>E.hp?1:(E.hp>P.hp?2:0),"time");
 }else if(G.phase==="ko"){if(++G.pt>150)afterRound()}
}
function drawProj(b){
 if(!b.sw){
  for(let k=3;k>=1;k--){ctx.globalAlpha=.18*(4-k);ctx.fillStyle=b.col;ctx.beginPath();ctx.arc(b.x-b.vx*k*1.6,b.y,b.r*(1-k*.12),0,7);ctx.fill()}
  ctx.globalAlpha=1;const g=ctx.createRadialGradient(b.x,b.y,2,b.x,b.y,b.r+4);g.addColorStop(0,"#fff");g.addColorStop(.4,"#ffd24a");g.addColorStop(1,b.col);ctx.fillStyle=g;ctx.beginPath();ctx.arc(b.x,b.y,b.r+3,0,7);ctx.fill();
 }else{
  ctx.save();ctx.translate(b.x,b.y);ctx.scale(Math.sign(b.vx),1);ctx.lineCap="round";
  ctx.strokeStyle=b.col;ctx.globalAlpha=.6;ctx.lineWidth=13;ctx.beginPath();ctx.arc(-14,0,32,-1.15,1.15);ctx.stroke();
  ctx.globalAlpha=1;ctx.strokeStyle="#fff";ctx.lineWidth=4;ctx.beginPath();ctx.arc(-14,0,32,-1.1,1.1);ctx.stroke();ctx.restore();
 }
}
function banner(txt,sub,col,k){
 ctx.save();ctx.translate(W/2,H/2-20);ctx.scale(.6+.4*k,.6+.4*k);ctx.textAlign="center";ctx.textBaseline="middle";
 ctx.font='italic 900 54px "Exo 2",Impact,sans-serif';ctx.lineWidth=8;ctx.strokeStyle="#000";ctx.strokeText(txt,0,0);
 const g=ctx.createLinearGradient(0,-26,0,26);g.addColorStop(0,"#fff");g.addColorStop(1,col);ctx.fillStyle=g;ctx.fillText(txt,0,0);
 if(sub){ctx.font='italic 800 18px "Exo 2",sans-serif';ctx.lineWidth=4;ctx.strokeText(sub,0,38);ctx.fillStyle="#fff";ctx.fillText(sub,0,38)}
 ctx.restore();
}
/* ---------- vẽ ---------- */
function R(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function sprKey(f){const s=f.st;if(s==="c")return"c"+(f.ci+1);if(s==="sk")return"s"+(f.sk+1);if(s==="walk")return Math.floor(f.walk)%2?"walk":"idle";if(s==="hurt")return"idle";return s}
function sprOk(S){return !!S&&(S.ok||(S.im&&S.im.complete&&S.im.naturalWidth>0))}
function drawF(f){
 const sh=Math.max(.4,1-(GY-f.y)/150);
 ctx.fillStyle="rgba(0,0,0,.4)";ctx.beginPath();ctx.ellipse(f.x,GY+4,24*sh,6*sh,0,0,7);ctx.fill();
 if(f.en>=100&&f.st!=="ko"){ctx.save();ctx.globalAlpha=.22+.1*Math.sin(G.fr*.2);ctx.fillStyle="#ffd24a";ctx.beginPath();ctx.ellipse(f.x,f.y-46,30,56,0,0,7);ctx.fill();ctx.restore()}
 const set=SPR[f.def.id];let S=set[sprKey(f)];if(!sprOk(S))S=set.idle;
 ctx.save();ctx.translate(f.x,f.y+3);
 if(f.st==="hurt"){ctx.rotate(-.1*f.face);ctx.translate(G.fr%4<2?2:-2,0)}
 if(sprOk(S)){
  ctx.scale(f.face*S.sc,S.sc*(f.st==="idle"?1+Math.sin(G.fr*.14)*.012:1));
  ctx.drawImage(S.im,-S.ax*S.w,-S.h,S.w,S.h);
 }else{
  ctx.fillStyle=f.def.col;ctx.globalAlpha=.9;ctx.fillRect(-13,-62,26,62);ctx.globalAlpha=1;
  const pi=POR[f.def.id];if(pi&&pi.complete&&pi.naturalWidth)ctx.drawImage(pi,-20,-100,40,40);
 }
 ctx.restore();
}
function drawZ(z){const c=z.own.def.col;ctx.save();ctx.fillStyle=c;
 if(!z.done){ctx.globalAlpha=.35+.25*Math.sin(G.fr*.5);ctx.fillRect(z.x-28,GY-4,56,8);ctx.fillRect(z.x-1,40,2,GY-40)}
 else{const k=Math.max(0,1-(G.fr-z.t)/14);ctx.globalAlpha=k*.55;ctx.fillRect(z.x-30,-80,60,GY+80);ctx.globalAlpha=k;ctx.fillStyle="#fff";ctx.fillRect(z.x-9,-80,18,GY+80)}
 ctx.restore()}
function hud(f,left){
 const x0=left?6:W-58,bw=232,bx=left?64:W-64-bw,cy="#3ee6f0";
 R(x0,6,52,52,"#b3189f");const im=POR[f.def.id];if(im.complete&&im.naturalWidth)ctx.drawImage(im,x0+2,8,48,48);
 ctx.strokeStyle=cy;ctx.lineWidth=2;ctx.strokeRect(x0,6,52,52);
 R(bx-2,10,bw+4,22,"#08202a");ctx.strokeRect(bx-2,10,bw+4,22);
 const bar=(v,y,h,w,c1,c2,col)=>{const ww=w*Math.max(0,Math.min(100,v))/100,x=left?bx:bx+bw-ww,g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,c1);g.addColorStop(1,c2);ctx.fillStyle=col||g;ctx.fillRect(x,y,ww,h)};
 bar(f.show,12,18,bw,"#fff","#fff","#fff");bar(f.hp,12,18,bw,"#fff36a","#35d36a");
 const pw=bw*.7,px=left?bx:bx+bw-pw;R(px-2,35,pw+4,12,"#08202a");ctx.strokeRect(px-2,35,pw+4,12);
 const w=pw*f.en/100,g=ctx.createLinearGradient(0,37,0,45);g.addColorStop(0,f.en>=100?"#fff6a0":"#7fd8ff");g.addColorStop(1,f.en>=100?"#ffb000":"#2a6fe0");ctx.fillStyle=g;ctx.fillRect(left?px:px+pw-w,37,w,8);
 ctx.font='italic 900 14px "Exo 2",sans-serif';ctx.lineWidth=4;ctx.strokeStyle="#000";ctx.fillStyle=cy;ctx.textAlign=left?"left":"right";
 const nm=f.def.name.toUpperCase()+(f.hum?" P"+(f.pn+1):" (CPU)"),nx=left?bx:bx+bw;ctx.strokeText(nm,nx,64);ctx.fillText(nm,nx,64);
 if(f.en>=100){ctx.font='italic 900 11px "Exo 2",sans-serif';ctx.fillStyle="#ffd24a";ctx.fillText("MAX",left?px+pw+8:px-8,45);ctx.textAlign=left?"left":"right"}
}
function draw(){ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.shadowBlur=0;ctx.shadowColor="transparent";ctx.globalCompositeOperation="source-over";ctx.clearRect(0,0,cv.width,cv.height);
 const vw=W/Z,vh=vw*AR,camX=Math.max(0,Math.min(W-vw,(P.x+E.x)/2-vw/2)),camY=H-vh;
 ctx.setTransform(SC*Z,0,0,SC*Z,-camX*SC*Z,-camY*SC*Z);
 ctx.save();
 if(shake>0)ctx.translate((Math.random()-.5)*shake*1.6,(Math.random()-.5)*shake*1.6);
 ctx.drawImage(bg,0,0,W,H);
 if(G.flash>0&&G.bolt){ctx.strokeStyle=`rgba(220,235,255,${G.flash/12})`;ctx.lineWidth=3;ctx.beginPath();G.bolt.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke()}
 flame(48,196,G.fr);flame(592,196,G.fr);
 for(let i=0;i<5;i++)[[64+i*9,"#3b2a52"],[556+i*9,"#2a3a52"]].forEach((c,j)=>{const b=Math.abs(Math.sin(G.fr*.1+i+j*2))*4;R(c[0],GY-26-b,6,14,c[1]);R(c[0],GY-33-b,6,7,"#c89a78")});
 if(G.dark>0){ctx.fillStyle=`rgba(0,0,0,${Math.min(.55,G.dark/40)})`;ctx.fillRect(-20,-20,W+40,H+40)}
 pz.forEach(drawZ);
 (P.y<E.y?[P,E]:[E,P]).forEach(drawF);
 pr.forEach(drawProj);
 fx.forEach(p=>{ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.fillStyle=p.col;ctx.fillRect(p.x-p.sz/2,p.y-p.sz/2,p.sz,p.sz)});ctx.globalAlpha=1;
 ctx.textAlign="center";ctx.font='italic 900 13px "Exo 2",sans-serif';ctx.lineWidth=4;ctx.strokeStyle="#000";
 pop.forEach(p=>{ctx.globalAlpha=Math.min(1,p.t/20);ctx.fillStyle="#ffd24a";ctx.strokeText(p.s,p.x,p.y);ctx.fillText(p.s,p.x,p.y)});ctx.globalAlpha=1;
 if(G.flash>0){ctx.fillStyle=`rgba(255,255,255,${G.flash/12*.14})`;ctx.fillRect(0,0,W,H)}
 ctx.restore();
 ctx.setTransform(SC,0,0,SC,0,0);
 hud(P,true);hud(E,false);
 ctx.beginPath();ctx.moveTo(W/2-32,6);ctx.lineTo(W/2+32,6);ctx.lineTo(W/2+24,48);ctx.lineTo(W/2-24,48);ctx.closePath();ctx.fillStyle="#0a1a2a";ctx.fill();ctx.strokeStyle="#3ee6f0";ctx.lineWidth=2;ctx.stroke();
 ctx.textAlign="center";ctx.fillStyle="#3ee6f0";ctx.font='900 9px "Nunito",sans-serif';ctx.fillText("TIME",W/2,18);
 ctx.fillStyle="#fff";ctx.font='italic 900 26px "Exo 2",sans-serif';ctx.fillText(G.timer>200?"∞":Math.max(0,G.timer),W/2,42);
 for(let i=0;i<2;i++)[[W/2-12-i*13,P.wins>i],[W/2+12+i*13,E.wins>i]].forEach(p=>{ctx.fillStyle=p[1]?"#ffb703":"rgba(255,255,255,.28)";ctx.beginPath();ctx.arc(p[0],58,5,0,7);ctx.fill()});
 [[P,W-12,"right"],[E,12,"left"]].forEach(a=>{const f=a[0];if(f.combo>=2&&f.comboT>0){ctx.textAlign=a[2];ctx.font='italic 900 30px "Exo 2",sans-serif';ctx.lineWidth=5;ctx.strokeStyle="#000";const s=f.combo+" HITS!";ctx.strokeText(s,a[1],120);ctx.fillStyle="#ff9d1c";ctx.fillText(s,a[1],120)}});
 if(G.phase==="intro"){const a=G.pt%55;banner(G.pt<55?"ROUND "+G.round:"FIGHT!","",G.pt<55?"#7ec8ff":"#ff4d4d",Math.min(1,a/8))}
 else if(G.phase==="ko"){banner(G.why==="ko"?"K.O.!":(G.res?"HẾT GIỜ":"HÒA"),G.res===1?(MODE?"P1 thắng hiệp ":"Bạn thắng hiệp ")+G.round:G.res===2?(MODE?"P2 thắng hiệp ":"Đối thủ thắng hiệp ")+G.round:"Hòa hiệp "+G.round,"#ff4d4d",Math.min(1,G.pt/8))}
 padBtns.forEach(b=>{const f=b.pn?E:P;b.el.classList.toggle("off",f.en<f.def.sk[b.i].cost)});
}

/* ---------- âm nhạc ---------- */
function getAC(){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==="suspended")ac.resume();if(!mg){mg=ac.createGain();mg.gain.value=OPT.vol*.5;mg.connect(ac.destination)}}catch(e){}return ac}
function musicStop(){clearInterval(MT);MT=0}
function musicStart(){musicStop();if(!OPT.music||!getAC())return;let step=0,t=ac.currentTime+.1;const SP=60/156/4,roots=[0,-4,-2,-5],arp=[0,3,7,12,7,3,12,15];
 const nt=(n,w,d,ty,v)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.value=220*Math.pow(2,n/12);g.gain.setValueAtTime(v,w);g.gain.exponentialRampToValueAtTime(.001,w+d);o.connect(g);g.connect(mg);o.start(w);o.stop(w+d+.02)};
 MT=setInterval(()=>{while(t<ac.currentTime+.4){const s=step%16,r=roots[(step>>4)%4];
  if(s%2===0)nt(r-12,t,SP*1.8,"triangle",.5);
  nt(r+arp[s%8]+12,t,SP*.9,"square",.07);
  if(s%4===0)nt(-30,t,.12,"sine",.8);
  if(s%4===2)nt(40,t,.04,"sawtooth",.04);
  step++;t+=SP}},90)}
/* ---------- vòng lặp ---------- */
function loop(ts){raf=requestAnimationFrame(loop);if(!last)last=ts;acc+=Math.min(100,ts-last);last=ts;if(paused)acc=0;else while(acc>=16.667){try{update()}catch(e){console.error(e)}acc-=16.667}try{draw()}catch(e){console.error(e);try{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.shadowBlur=0}catch(_){}}}
function start(){stop();last=0;acc=0;raf=requestAnimationFrame(loop)}
function stop(){if(raf)cancelAnimationFrame(raf);raf=0}
function layout(){if(root.hidden)return;const por=innerHeight>innerWidth,rs=root.style;
 if(por){rs.width=innerHeight+"px";rs.height=innerWidth+"px";rs.transformOrigin="0 0";rs.transform=`translateX(${innerWidth}px) rotate(90deg)`}else{rs.width="100%";rs.height="100%";rs.transform="none"}
 const rw=root.clientWidth,rh=root.clientHeight;if(!rw)return;const w=Math.min(rw,rh*16/9),h=w*9/16,st=q("#stg");st.style.width=w+"px";st.style.height=h+"px";
 const d=Math.min(1.5,window.devicePixelRatio||1);cv.width=Math.round(w*d);cv.height=Math.round(cv.width*9/16);SC=cv.width/W;Z=1;AR=9/16;
 rs.setProperty("--b",(MODE?44:Math.round(Math.min(62,Math.max(46,rh*.16))))+"px")}
["resize","orientationchange","fullscreenchange"].forEach(e=>window.addEventListener(e,()=>setTimeout(layout,60)));
function fs(on){try{const o=screen.orientation;if(on){const de=document.documentElement,p=(de.requestFullscreen||de.webkitRequestFullscreen||(()=>0)).call(de);p&&p.catch&&p.catch(()=>{});o&&o.lock&&o.lock("landscape").catch(()=>{})}else{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});o&&o.unlock&&o.unlock()}}catch(e){}}
/* ---------- nút cảm ứng ---------- */
function bind(b,k,pn){
 const on=e=>{e.preventDefault();b.classList.add("on");if(HOLD[k])HD[pn][k]=1;else PR[pn][k]=7;try{b.setPointerCapture(e.pointerId)}catch(_){}};
 const off=()=>{b.classList.remove("on");if(HOLD[k])HD[pn][k]=0};
 b.addEventListener("pointerdown",on);["pointerup","pointercancel","lostpointercapture"].forEach(t=>b.addEventListener(t,off));b.addEventListener("contextmenu",e=>e.preventDefault())}
function mkKeys(pn){
 const el=c=>{const d=document.createElement("div");d.className=c;return d};
 const K=(k,h,st)=>{const b=document.createElement("button");b.className="kb"+(st||"");b.innerHTML=h;bind(b,k,pn);return b};
 const dp=el("dp");[["jump","▲","u"],["left","◀","l"],["down","▼","d"],["right","▶","r"]].forEach(a=>{const b=K(a[0],"<i>"+a[1]+"</i>");b.style.gridArea=a[2];dp.appendChild(b)});
 const ap=el("ap");[["atk","⚔","Đánh"],["dash","💨","Lướt"],["block","🛡","Đỡ"]].forEach(a=>ap.appendChild(K(a[0],"<i>"+a[1]+"</i><small>"+a[2]+"</small>")));
 const sk=el("sks"),F=pn?E:P;for(let i=0;i<7;i++){const b=K("k"+(i+1),"<b>"+(i==6?"ULT":i+1)+"</b><small>"+F.def.sk[i].s+"</small>"," sb"+(i==6?" ult":""));sk.appendChild(b);padBtns.push({el:b,pn,i})}
 return{dp,ap,sk}}
function buildPads(){padBtns=[];root.classList.toggle("pvp",MODE===1);const L=q("#pgL"),R=q("#pgR");L.innerHTML=R.innerHTML="";const a=mkKeys(0);
 if(MODE===0){L.append(a.dp);R.append(a.sk,a.ap)}else{const b=mkKeys(1),rw=x=>{const d=document.createElement("div");d.className="rw";d.append(x.dp,x.ap);return d};L.append(a.sk,rw(a));R.append(b.sk,rw(b))}
 q(".gp").hidden=!(OPT.touch==="on"||(OPT.touch==="auto"&&(navigator.maxTouchPoints>0||"ontouchstart" in window)));layout()}
/* ---------- phím ---------- */
const KA={a:"left",d:"right",w:"jump",s:"down",j:"atk",k:"dash",l:"block",u:"k7"};for(let i=1;i<=7;i++)KA[i]="k"+i;
const KB={arrowleft:"left",arrowright:"right",arrowup:"jump",arrowdown:"down",",":"atk",".":"dash","/":"block",z:"k1",x:"k2",c:"k3",v:"k4",b:"k5",n:"k6",m:"k7"};
const KX={arrowleft:"left",arrowright:"right",arrowup:"jump",arrowdown:"down"," ":"jump",shift:"block"};
const kmap=k=>MODE===1?(KB[k]?[1,KB[k]]:KA[k]?[0,KA[k]]:null):(KA[k]?[0,KA[k]]:KX[k]?[0,KX[k]]:null);
function pause(on){if(on&&(scr!=="arena"||!G||G.phase==="over"))return;paused=on;q("#apause").hidden=!on;q("#apb").style.visibility=on?"hidden":"visible";if(on)HD=[{},{}]}
document.addEventListener("visibilitychange",()=>{if(document.hidden&&!root.hidden&&scr==="arena")pause(true)});
window.addEventListener("keydown",e=>{if(root.hidden)return;const key=e.key.toLowerCase();
 if(key==="escape"){e.preventDefault();if(scr==="arena"){if(!q("#gend").hidden)nav("menu");else pause(!paused)}else if(scr==="menu")close();else nav("menu");return}
 if(scr==="arena"&&key==="p"){e.preventDefault();if(!e.repeat&&q("#gend").hidden)pause(!paused);return}
 if(scr==="arena"){const m=kmap(key);if(!m)return;e.preventDefault();if(HOLD[m[1]])HD[m[0]][m[1]]=1;else if(!e.repeat)PR[m[0]][m[1]]=7;return}
 if(scr==="menu"){const it=[...root.querySelectorAll("#s-menu .mi")];let i=it.findIndex(x=>x.classList.contains("on"));
  if(key==="arrowdown"||key==="s")i=(i+1)%it.length;else if(key==="arrowup"||key==="w")i=(i+it.length-1)%it.length;else if(key==="enter"||key===" "){e.preventDefault();it[i].click();return}else return;
  it.forEach((x,j)=>x.classList.toggle("on",j===i));e.preventDefault()}});
window.addEventListener("keyup",e=>{if(root.hidden||scr!=="arena")return;const m=kmap(e.key.toLowerCase());if(m&&HOLD[m[1]])HD[m[0]][m[1]]=0});
/* ---------- menu ---------- */
function nav(g){["menu","play","music","reg","guide","arena"].forEach(n=>q("#s-"+n).classList.toggle("on",n===g));scr=g;if(g!=="arena"){stop();paused=false}}
const nm=i=>i<0?"Ngẫu nhiên":CH[i].name;
function tabs(){q("#t1").textContent=(MODE?"P1: ":"Bạn: ")+nm(pick);q("#t2").textContent=(MODE?"P2: ":"Đối thủ: ")+nm(pick2)}
const SET={tab:v=>["p1","p2"].forEach(k=>q("#s-play [data-s="+k+"]").hidden=k!==v),mode:v=>{MODE=+v;q("#rdiff").hidden=MODE===1;tabs()},diff:v=>diff=+v,p1:v=>{pick=+v;tabs()},p2:v=>{pick2=+v;tabs()},music:v=>{OPT.music=v==="1";OPT.music?musicStart():musicStop()},sfx:v=>OPT.sfx=v==="1",rounds:v=>OPT.rounds=+v,time:v=>OPT.time=+v,touch:v=>OPT.touch=v,gd:v=>{q("#gd-pe").hidden=v!=="pe";q("#gd-pc").hidden=v!=="pc"}};
root.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const sg=b.closest(".seg");
 if(sg){[...sg.children].forEach(x=>x.classList.toggle("on",x===b));SET[sg.dataset.s](b.dataset.v);return}
 const g=b.dataset.go;if(g==="exit")close();else if(g)nav(g)});
tabs();
q("#avol").oninput=e=>{OPT.vol=e.target.value/100;if(mg)mg.gain.value=OPT.vol*.5};
function startMatch(keep){getAC();if(!bg)buildBG();nav("arena");PR=[{},{}];HD=[{},{}];newMatch(keep===true);buildPads();pause(false);q("#gend").hidden=true;start()}
q("#astart").onclick=()=>startMatch();q("#gagain").onclick=()=>startMatch(true);q("#glob").onclick=()=>nav("menu");
q("#apb").onclick=()=>pause(true);q("#ares").onclick=()=>pause(false);q("#arst").onclick=()=>startMatch(true);q("#aquit").onclick=()=>nav("menu");
q("#s-play [data-s=p1] button").classList.add("on");q("#s-play [data-s=p2] button:last-child").classList.add("on");
function open(){root.hidden=false;document.documentElement.style.overflow="hidden";fs(true);layout();nav("menu");if(OPT.music)musicStart()}
function close(){stop();musicStop();root.hidden=true;document.documentElement.style.overflow="";fs(false)}
window.AnimeAttack={open,close,dbg(){return{P,E,G,MODE,CH,SPR}}};
})();

