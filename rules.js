
'use strict';
const Dungeon=(()=>{
const rooms=['绞架下','断斧厅','铁栅廊','熔渣沟','焦油库','炉前哨','封炉祭坛'];
const names={p:'铁靴骑士',z:'腐尸',a:'断头斧兵',s:'盲眼弩手',h:'铁棺卫',b:'铸刑官',o:'火药桶',w:'岩柱',c:'裂墙',t:'地刺'};
const relics=[
['钉底铁靴','撞墙再造成 1 点伤害。'],['刑具锁链','每脚首次撞怪，把被撞者再推 1 格。'],['碎颅钉','撞杀时向四邻溅射 1 点伤害，每脚一次。'],
['煤油灯芯','爆炸对敌人多造成 1 点伤害。'],['黑铁面罩','每房挡下第一次爆炸。'],['引火石','每房第一脚踢出的桶落地就炸。'],
['锈齿夹','每房首次触发地刺，四邻敌人受 1 点伤害。'],['烙印','敌人误伤同伴时多造成 1 点伤害。'],['破甲锥','每房首次踢中敌人多造成 1 点伤害。'],
['余烬瓶','每房首次一脚双杀，回复 1 点生命。'],['骨板','每房首次撞杀获得 1 点临时护盾。'],['旧军粮','生命上限加 1，立即回复 2 点生命。'],
['淬火','下一脚命中炉心多造成 1 点伤害。'],['护符','首领房获得 1 盾，轻松难度每房生效。'],['轻钢靴','首次踢中炉心后，免疫下一次伤害。']];
const D={u:[0,-1],l:[-1,0],r:[1,0],d:[0,1],x:[0,0]},dirs=['u','l','r','d'];
const templates=[
['p24 z34 t54 o64 z65 c63','p25 z45 z62 o35 t55 w43 c36','p43 z42 z36 o46 t24 w54 c47'],
['p25 z24 a43 t22 o32 w53 c63','p45 a43 z25 o55 w33 t65 c64'],
['p24 s64 z23 a56 w44 c34 t22 o32','p45 s42 z46 a24 w34 t47 o57 c67'],
['p34 h44 a62 z26 t54 o64 w35 c63','p44 h43 z24 a66 w53 o45 t47 c57'],
['p24 s74 z34 a56 z62 o54 o64 c63 t45 w53','p36 z35 h55 s32 a64 o33 o43 c53 t54 w44'],
['p45 z44 s72 a25 h65 t42 o52 c53 w33 w55','p24 h34 s62 a56 z23 t44 o45 c55 w52 w36'],
['p46 b44 o24 o64 c22 c66']];
const eq=(a,b)=>a.x===b.x&&a.y===b.y,near=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y),inside=(p,n=7)=>p.x>0&&p.y>0&&p.x<=n&&p.y<=n;
const add=(p,d,n=1)=>({x:p.x+D[d][0]*n,y:p.y+D[d][1]*n}),copy=o=>JSON.parse(JSON.stringify(o));
const at=(g,p)=>g.units.find(u=>eq(p,u)&&u.hp>0),tile=(g,p)=>g.tiles.find(u=>eq(p,u)),wall=(g,p)=>!inside(p,g.n)||['c','w'].includes(tile(g,p)?.k),foes=g=>g.units.filter(u=>u.hp>0&&u.k!='p'&&u.k!='o');
function rand(g){g.rng=(Math.imul(g.rng,1664525)+1013904223)>>>0;return g.rng/4294967296}
const modes=['经典试炼','深渊远征','无尽深渊'],zones=['遗忘地窟','熔火矿井','冰封墓穴','腐朽沼泽','深渊神殿'],lords=['铸刑官','焚炉暴君','霜铠守望者','枯骨王','深渊之眼'];
const weapons=[
 ['铆钉铁靴','普通','每房首次将怪物踢到墙上时再造成 1 点伤害。','初始装备'],
 ['熔岩铁靴','精良','每房首次踢飞普通怪时，灼烧落点四邻的敌人 1 点。','累计清空 3 个房间'],
 ['雷霆战锤','史诗','每房首次踢怪撞击时，雷电劈向最近的另一名敌人，造成 2 点伤害。','累计制造 2 次双杀'],
 ['寒霜巨斧','史诗','每房首次踢中普通怪，冻结全场其他普通怪一回合。','无伤击败一次首领'],
 ['深渊锁链','稀有','相隔一个空格也能踢中普通怪，远踢时将它拉到身边。','单局到达第 8 层'],
 ['爆破拳套','传说','每房首次撞墙，向落点周围八格的敌人造成 2 点伤害。','一次行动击杀 4 名敌人'],
 ['死神镰刀','诅咒','开局少 1 点生命上限。每房首次击杀时回复 1 点生命。','仅剩 1 点生命通关']
];
const items=[
 ['赤焰弹','对最近的敌人及其周围八格造成 2 点伤害。会引爆火药桶。'],
 ['渡影卷轴','移至远离敌人且未被锁定的空地。'],
 ['停时沙漏','接下来一次行动，所有敌人暂停出招。'],
 ['铁皮药剂','获得 2 点护盾，离房时失效。'],
 ['愈合药剂','立即回复 2 点生命。'],
 ['不灭石','背包中保留时，自动抵挡一次致命伤，保留 1 点生命。'],
 ['幻影镜','令距你最近的普通怪受到 2 点伤害，并取消本回合出招。']
];
weapons.push(['炉钳靴','稀有','行囊开启短踢后，每房首次踢桶只推一格。','一脚引爆三个桶'],['倒钩护胫','史诗','行囊开启倒钩后，首次撞墙令普通怪反弹一格。','利用钩索令敌人踏刺三次']);
items.push(['碎岩钉','击碎相邻裂墙。'],['返风铃','依次向外推开四邻普通敌人。'],['空壳诱饵','选择相邻空地，吸引下一次普通敌人的新锁定。'],['熄火砂','免费熄灭相邻桶的引信。']);
relics.push(['回弹铆钉','每房首次将存活的普通怪踢撞墙，令它反弹一格。'],['碎石袋','每房首次踢破裂墙，对墙后敌人造成1点伤害。'],['短引线','每房首次踢桶落在地刺旁，立即引爆。'],['隔热披肩','每房首次连爆后获得1点护盾。'],['追猎印','首次被友伤的普通怪下次被踢多退一格。'],['哑铃','每房首次借刀击杀后令攻击者休整一拍。']);
const terrain={f:['岩浆','踏入时玩家受 1 点伤害，普通小怪受 2 点伤害。'],i:['冰面','沿进入方向多滑一格，前方不是空地就停在冰面。'],m:['毒沼','进入造成 1 点伤害，怪物停下'],v:['裂隙','踏入即传到配对出口，出口被占就留在入口。']};
Object.entries(terrain).forEach(([k,v])=>names[k]=v[0]);
function sample(){
 const g=create(1,42);g.room=9;g.route[9]=[0,0];g.sample=true;
 g.bag=[7,8];return loadRoom(g,'p36 o46 g66 b63 j86 w54')
}
Object.assign(names,{j:'引火工',k:'钩索狱卒',r:'霜壳兽',n:'骸灯祭司',d:'负棺行者',e:'裂隙织者',g:'泄压炉阀',l:'骨灯',q:'镜柱',y:'残骸'});
const specials='jkrnde';
function practiceScene(kind='hammer'){
 if(kind==='sample')return sample();
 if(kind==='priest'||kind==='weaver'){
   const g=create(0,42,0,[],1,false);g.room=5;g.route[5]=[0,0];g.sample=true;g.practiceKind=kind;g.bag=[];g.up=[];g.relics=[];
   return loadRoom(g,kind==='priest'?'p36 z35 w34 n53 a55 s65 y52':'p36 e63 s34 z54 v22 v64 w45');
 }
 if(/^lord[1-4]$/.test(kind)){
   let id=Number(kind.at(-1)),g=create(1,42,0,[],1,false);g.room=[4,9,14,14,19][id];g.branch=id===3?'bone':'ice';g.practiceKind=kind;g.bag=[];loadRoom(g);g.sample=true;return g
 }
 const g=create(0,42,0,[],1,false);g.sample=true;g.practiceKind=kind;g.bag=[];g.up=[];g.relics=[];
 if(kind==='shieldRest'||kind==='shieldBrace'){
   g.room=3;g.route[3]=[0,0];loadRoom(g,'p45 s42 h44 t55');
   g.local=1;g.units.find(u=>u.k==='h').cool=kind==='shieldRest'?1:0;plan(g);return g
 }
 g.room=6;if(kind==='hammerBurst')g.relics=[8,12];
 if(kind==='hammerPhase'||kind==='hammerSummon'){
   loadRoom(g,'p43 b44 o24 o64 c22 c66');
   const b=foes(g)[0];b.hp=kind==='hammerPhase'?b.maxHP/2+2:b.maxHP-2;b.open=kind==='hammerPhase'?2:1;b.lock=null;b.hammerCycle=0;
   if(kind==='hammerPhase')b.called=[3];plan(g);return g
 }
 return loadRoom(g)
}
function isBoss(g){return g.mode?(g.room+1)%5===0:g.room===6}
function label(g){return g.mode?(isBoss(g)?bossName(g):zones[g.zone]):rooms[g.room]}
function create(mode,seed,weapon=0,up=[],difficulty=1,tutorial=false){
 let g=start(seed,tutorial&&!mode);g.mode=mode;g.weapon=weapon;g.up=up;g.diff=difficulty;
 g.max=g.hp=5+Number(up.includes(0))+[2,0,-1][difficulty]-Number(weapon===6);
 g.bag=[4,Math.floor(rand(g)*4)];g.cap=2+Number(up.includes(2));g.blasts=0;g.lastWeapon=-1;
 return loadRoom(g)
}

function tactical(g){return g.diff>0&&!(g.intro&&g.room===0)}
function bossName(g){return lords[g.bossId??g.zone]||lords[0]}
function normal(u){return !!u&&!['p','o','b'].includes(u.k)}
function care(g){return tactical(g)?1:2}
// Absolute turn prevents previews, re-planning and saves from consuming shield recovery.
const guardWait=(g,u)=>u.k==='h'?Math.max(0,(u.shieldReady||0)-g.local):0;
function blocks(g,u){
 if(!u?.act?.brace||g.freeze||guardWait(g,u))return false;
 const front=add(u,u.act.d),p=g.units[0];
 return eq(p,front)||(eq(p,add(u,u.act.d,2))&&!wall(g,front)&&!at(g,front));
}
function decorate(g){
 if(g.room<4)return; // retain opening formations
 const c=(g.n+1)/2;
 if(isBoss(g)){
  if(g.bossId===2||g.bossId===3||g.bossId===4){
    let k=['','','w','l','q'][g.bossId];
    for(let [i,x] of [c-1,c+1].entries())g.tiles.push({id:84+i,k,x,y:c+1,lit:!i,hits:0})
  }
  return
 }
 // Preserve the old formation and RNG progression, rotate a twelve-card deck.
 const card=(g.seed%12+g.room*5)%12;
 // Three geometries in each family; rotate the entire room after staging below.
 g.layoutName=['引爆','借刀','位移','破障'][Math.floor(card/3)]+' · '+(card%3+1);
 g.layout=card;
 const t=g.tiles.find(t=>t.k==='w');
 const m=g.units.filter(normal);
 if(g.mode===2&&g.mod==='narrow'&&m.length>2){
   g.units.splice(g.units.indexOf(m.pop()),1);
   if(t)t.k='c'
   const slots=[];
   for(let y=1;y<=g.n;y++)for(let x=1;x<=g.n;x++){
    let q={x,y};
    if(near(q,g.units[0])>=3&&!tile(g,q)&&!at(g,q)&&g.tiles.every(v=>!['w','c'].includes(v.k)||Math.max(Math.abs(v.x-x),Math.abs(v.y-y))>1))slots.push(q)
   }
   if(slots.length)g.tiles.push({...slots[(g.seed+g.room)%slots.length],id:87,k:'c'})
 }
 if(t&&(g.mode===2&&g.mod==='barrel'||card<3&&g.mod!=='narrow')){
   g.tiles.splice(g.tiles.indexOf(t),1);
   g.units.push({...t,k:'o',hp:1,open:0,cool:0,face:1})
 }
 if(t&&card>=9&&t.k==='w')t.k='c';
 if(card>=3&&card<6&&!m.some(v=>v.k==='s'||v.k==='a')){
   m[m.length-1].k='s'
 }
 if(card>=6&&card<9){
  const traps=g.tiles.filter(v=>v.k==='t');
  const anchor=m[0];
  const to=dirs.map(d=>add(anchor,d,2)).find(q=>!wall(g,q)&&!at(g,q)&&!tile(g,q)&&near(q,g.units[0])>=2);
  if(traps.length&&to)Object.assign(traps[0],to)
 }
 for(let i=0;i<card%3;i++){
   for(const v of g.units.concat(g.tiles)){
    let x=v.x;v.x=g.n+1-v.y;v.y=x
   }
 }
 
 let k=['k','j','r','nd'[g.room%2],'e'][g.zone];
 const slot=g.room%5;
 if(g.zone===1)k=['k','j','k','j'][slot]||'j';
 if(g.zone===2)k=['r','s','r','k'][slot]||'r';
 if(g.zone===3)k=['n','d','n','d'][slot]||'n';
 if(g.zone===4)k='e';
 let u=m.find(v=>v.k==='z')||m[m.length-1];if(!u)return;
 u.k=k;u.hp=roleHP(k);
 if(k==='k'||k==='r'){
   let f=m.find(v=>v.x===g.units[0].x||v.y===g.units[0].y);
   if(f&&u!==f){[u.x,f.x]=[f.x,u.x];[u.y,f.y]=[f.y,u.y]}
 }
 if(k==='j'){
  // Prefer a clear line to a barrel by swapping places with an existing ally.
  const f=m.find(q=>dirs.some(d=>ray(g,q,d).some(x=>at(g,x)?.k==='o')));
  if(f&&u!==f){[u.x,f.x]=[f.x,u.x];[u.y,f.y]=[f.y,u.y]}
  if(!f){
    let barrel=g.units.find(v=>v.k==='o');
    let to=dirs.map(d=>add(u,d)).find(q=>!at(g,q)&&!tile(g,q)&&inside(q,g.n)&&near(q,g.units[0])>=3);
    if(to&&barrel)Object.assign(barrel,to)
  }
 }
 if(k==='n'){
  const q=dirs.map(d=>add(u,d)).find(v=>!wall(g,v)&&!tile(g,v)&&!at(g,v));
  if(q)g.tiles.push({...q,k:'y',id:88});
 }
 if(k==='e'){
  const portal=g.tiles.find(t=>t.k==='v');
  if(portal){
   let f=m.find(v=>v!==u),q=dirs.map(d=>add(portal,d)).find(v=>!wall(g,v)&&!tile(g,v)&&!at(g,v)&&near(v,g.units[0])>=3);
   if(f&&q)Object.assign(f,q)
  }
 }
}
const roleHP=k=>({z:2,s:2,h:3,a:3,k:2,j:2,r:2,n:2,d:2,e:2})[k]||2;
const featureId=g=>20000+(g.featureSerial=(g.featureSerial||0)+1);
const emptyFloor=(g,q)=>inside(q,g.n)&&!wall(g,q)&&!at(g,q)&&!tile(g,q);
const floors=g=>Array.from({length:g.n*g.n},(_,i)=>({x:i%g.n+1,y:Math.floor(i/g.n)+1})).filter(q=>emptyFloor(g,q));
function leaveCorpse(g,u){
 if(!g.reworkV1||!normal(u)||u.k==='n'||u.revived||!foes(g).some(m=>m.k==='n'&&m.hp>0&&(m.raised||0)<3))return;
 const q=[{x:u.x,y:u.y},...dirs.map(d=>add(u,d))].find(q=>emptyFloor(g,q));
 if(q)g.tiles.push({...q,k:'y',id:featureId(g),corpseKind:u.k,corpseHP:roleHP(u.k)});
}
function planPriest(g,u,a){
 if((u.raised||0)>=3){delete u.ritual;delete u.corpseTarget;return false}
 let corpse=g.tiles.find(t=>t.k==='y'&&t.id===u.corpseTarget&&!at(g,t));
 if(!corpse){delete u.ritual;delete u.corpseTarget;corpse=g.tiles.filter(t=>t.k==='y'&&!at(g,t)&&!foes(g).some(m=>m!==u&&m.k==='n'&&m.corpseTarget===t.id)).sort((x,y)=>near(u,x)-near(u,y)||x.id-y.id)[0]}
 if(!corpse)return false;
 u.corpseTarget=corpse.id;
 Object.assign(a,{type:'aim',skill:'复生',target:corpse.id,count:u.ritual?1:2,cells:[{x:corpse.x,y:corpse.y}]});return true;
}
function planWeaver(g,u,a){
 if(g.local<(u.weaveReady||0)){a.skill='裂隙冷却';return true}
 const p=g.units[0],allies=foes(g).filter(v=>v!==u&&normal(v)),free=floors(g);
 const dangerScore=q=>allies.reduce((s,v)=>s+(v.k==='s'&&(q.x===v.x||q.y===v.y)?5:near(q,v)===1?3:0),0);
 const modes=['pull','swap','rift'];let index=(u.weaveCycle||0)%3;
 for(let tries=0;tries<3;tries++){
   const kind=modes[(index+tries)%3];
   if(kind==='pull'&&near(u,p)<=7){
     const q=free.filter(q=>near(q,p)>=2&&near(q,p)<=4&&near(q,u)<=near(p,u)+1).sort((x,y)=>dangerScore(y)-dangerScore(x)||near(x,u)-near(y,u)||x.y-y.y||x.x-y.x)[0];
     if(q){Object.assign(a,{type:'aim',skill:'空间牵引',target:0,cells:[{x:p.x,y:p.y}],destination:q,count:1,weaveNext:(index+tries+1)%3});return true}
   }
   if(kind==='swap'){
     const v=allies.filter(v=>near(v,u)>=2).sort((x,y)=>near(y,p)-near(x,p)||x.id-y.id)[0];
     const q=v&&free.filter(q=>near(q,p)>=2&&near(q,p)<=4&&near(q,v)>=2).sort((x,y)=>Number(v?.k==='s'&&(y.x===p.x||y.y===p.y))-Number(v?.k==='s'&&(x.x===p.x||x.y===p.y))||near(x,p)-near(y,p)||x.y-y.y||x.x-y.x)[0];
     if(v&&q){Object.assign(a,{type:'aim',skill:'空间换位',target:v.id,cells:[{x:v.x,y:v.y}],destination:q,count:1,weaveNext:(index+tries+1)%3});return true}
   }
   if(kind==='rift'&&!g.tiles.some(t=>t.k==='v'&&t.riftOwner===u.id)){
     const first=free.filter(q=>near(q,p)>=2&&near(q,p)<=3).sort((x,y)=>near(x,p)-near(y,p)||x.y-y.y||x.x-y.x)[0];
     const second=first&&free.filter(q=>near(q,first)>=4&&near(q,u)<=3).sort((x,y)=>near(x,u)-near(y,u)||x.y-y.y||x.x-y.x)[0];
     if(first&&second){Object.assign(a,{type:'aim',skill:'裂隙召唤',cells:[first,second],count:1,weaveNext:(index+tries+1)%3});return true}
   }
 }
 return false;
}
function setRole(u,k){u.k=k;u.hp=roleHP(k)}
function tailorRoom(g){
 if(!g.encounterV2||isBoss(g))return;
 const slot=g.room%5,m=g.units.filter(normal);
 const tables=[
  [['z','a','踢击练习','利用地刺或墙面处理近战怪'],['s','z','借刀挡箭','找准箭线，让腐尸成为掩体'],['h','s','绕盾挡箭','先看盾朝向，再利用箭线'],['a','h','两侧夹击','先侧移躲斧，再抓住盾牌休整']],
  [['k','z','钩索踏刺','观察钩索拉动方向'],['j','z','火药引爆','及时踢开点燃的桶'],['k','h','盾与钩索','让钩索牵引盾卫'],['j','a','炉火前哨','利用桶和斧兵的误伤']],
  [['r','z','霜撞练习','横移，让霜壳兽冲过身边'],['s','h','冰面落点','观察滑行终点和弩箭'],['r','h','借冲撞破盾','引霜壳兽撞开盾卫'],['k','s','绕柱冰廊','利用冰面与岩柱改变站位']],
  [['n','z','残骸争夺','抢占残骸，阻止复生'],['d','a','腐木封路','先留退路，再借墙撞击'],['n','d','生死关口','在复生与封路间决定优先顺序'],['d','s','沼泽守门','远离毒沼和直射线']],
  [['e','z','裂隙扰阵','观察换位目标'],['s','e','折光练习','先确认换位，再避开箭线'],['e','s','双线威胁','保留一条侧路'],['e','s','终战预演','预判位置，再让敌人挡箭']]
 ];
 const [primary,secondary,title,tip]=(tables[g.zone]||tables[0])[slot]||tables[0][0];
 g.encounterName=title;g.encounterTip=tip;
 // Only the primary and supporting role are guaranteed; other enemies retain their seeded variety.
 let a=m.find(u=>u.k===primary)||m.find(u=>u.k==='z')||m[0];
 if(a&&a.k!==primary)setRole(a,primary);
 let b=m.find(u=>u!==a&&u.k===secondary)||m.find(u=>u!==a&&u.k==='z')||m.find(u=>u!==a);
 if(b&&b.k!==secondary)setRole(b,secondary);
 // Ice arrow room introduces a break from repeated charge encounters.
 if(g.zone===2&&slot===1)for(let u of m.filter(u=>u.k==='r'))setRole(u,'z');
 // Keep a chance to interact with a corpse when a priest is featured.
 if(m.some(u=>u.k==='n')&&!g.tiles.some(t=>t.k==='y')){
   const priest=m.find(u=>u.k==='n');
   let q=dirs.map(d=>add(priest,d)).find(q=>inside(q,g.n)&&!at(g,q)&&!tile(g,q)&&near(q,g.units[0])>=2);
   if(q)g.tiles.push({...q,k:'y',id:88})
 }
}
function staggerThreats(g){
 if(!g.encounterV2||g.diff===0)return;
 const p=g.units[0],reachable=[p,...dirs.map(d=>add(p,d)).filter(q=>!wall(g,q)&&!at(g,q))];
 const threatening=foes(g).filter(u=>normal(u)&&u.act.type==='hit'&&u.act.cells.some(q=>reachable.some(v=>eq(v,q))));
 threatening.sort((a,b)=>near(a,p)-near(b,p)||a.id-b.id);
 const cap=g.diff===2?3:2;
 for(let u of threatening.slice(cap))u.act={type:'rest',cells:[],d:u.act.d};
}
function stair(g){
 const n=g.n,c=(n+1)/2,roll=k=>Math.floor(rand(g)*k);
 let taken=new Set(),key=(x,y)=>x*20+y,p={x:c,y:isBoss(g)?c+2:n-1},id=0;
 function place(k,x,y){
 let hp={p:g.hp,z:2,s:2,h:3,a:3,b:6+Math.min(8,Math.floor(g.room/5)*2)+Number(g.diff===2)*2,o:1}[k];
 if(hp)g.units.push({k,x,y,id,hp,face:x>c?-1:1,open:0,cool:0});else g.tiles.push({k,x,y,id});
 taken.add(key(x,y));id++
 }
 place('p',p.x,p.y);
 if(isBoss(g)){
 place('b',c,c);place('o',c-2,c);place('o',c+2,c);place('c',2,2);place('c',n-1,n-1);
 if(tactical(g)){place('s',c+3,c+2);if(g.diff===2||g.room>=9)place('a',c-3,c+1)}
 if(g.zone){let k='tfimv'[g.bossId];place(k,2,n-1);place(k,n-1,2)}
 }else{
 // Keep an open cross at spawn and open paths between all stone columns.
 function randomPlace(k,min=2){
 let cells=[];for(let y=1;y<=n;y++)for(let x=1;x<=n;x++){
 if(taken.has(key(x,y))||near({x,y},p)<min)continue;
 if((k==='w'||k==='c')&&g.tiles.some(t=>'wc'.includes(t.k)&&Math.max(Math.abs(t.x-x),Math.abs(t.y-y))<=1))continue;
 cells.push([x,y])}
 if(cells.length)place(k,...cells[roll(cells.length)])
 }
 let side=rand(g)<.5?-1:1;
 if(tactical(g)){
 // Threats converge from different axes. No guaranteed free kill on the first kick.
 let form=roll(4),h=g.diff===2;
 if(form===0){place('s',c,2);place('h',c+side*2,p.y);place('t',c+side*3,p.y-1);place('o',c+side*2,p.y-1)}
 if(form===1){place('s',c+side*3,p.y);place('a',c,p.y-2);place('t',c-side*2,p.y-1);place('o',c-side,p.y-1)}
 if(form===2){place('a',c+side*2,p.y-1);place('h',c-side*2,p.y);place('o',c,p.y-2);place('t',c,p.y-3)}
 if(form===3){place('s',c-2,p.y-2);place('h',c+side,p.y-1);place('o',c+side*3,p.y-1);place('t',c+side*2,p.y-1)}
 const count=Math.min(8,3+Math.min(4,Math.floor((g.room+1)/3))+(h?2:0)+roll(2));
 for(let i=2;i<count;i++)randomPlace(i===2?'z':i===3&&form===2?'s':'zash'[roll(4)],i%2?4:3);
 randomPlace('c');for(let i=0;i<n-5;i++)randomPlace('w');
 randomPlace('o');randomPlace('t');
 for(let i=0;i<(g.zone===4?2:3);i++)randomPlace('tfimv'[g.zone]);
 return
 }
 place('z',c+side,p.y);place('t',c+side*3,p.y);place('o',c+side*3,p.y-1);
 const count=Math.min(7,2+Math.floor(g.room/3)+(g.diff===2?1:0)+roll(2));
 for(let i=1;i<count;i++)randomPlace('zzash'[roll(g.room<2?3:5)],4);
 randomPlace('c');for(let i=0;i<n-5;i++)randomPlace('w');
 for(let i=0;i<2;i++){randomPlace('o');randomPlace('t')}
 for(let i=0;i<(g.zone===4?2:4);i++)randomPlace('tfimv'[g.zone]);
 }
}
function pull(g,d){
 if(g.weapon!==4||d==='x'||wall(g,add(g.units[0],d))||at(g,add(g.units[0],d)))return;
 let u=at(g,add(g.units[0],d,2));if(normal(u))return u
}
function supplies(g){
 let sel=()=>Math.floor(rand(g)*items.length),kind=['流浪商人','遗忘祭坛','密室宝箱'][g.room%3];
 let options=[sel(),sel()];if(options[1]===options[0])options[1]=(options[0]+1)%items.length;
 let loot=Math.floor(rand(g)*weapons.length);if(loot===g.weapon)loot=(loot+1)%weapons.length;
 g.camp={kind,options,loot}
}
function trade(g,choice){
 if(!g.camp||g.phase!=='clear')return false;
 const {kind,options,loot}=g.camp,fee=kind==='流浪商人'?2:0;
 if(choice!=='pass'){
 if(g.coins<fee)return false;
 if(choice==='weapon'){if(g.weapon===6){g.max++}if(loot===6){g.max--;g.hp=Math.min(g.hp,g.max)}g.weapon=loot}
 else if(choice==='heal'){if(g.hp>=g.max)return false;g.hp=Math.min(g.max,g.hp+care(g))}
 else if(options.includes(choice)&&g.bag.length<g.cap)g.bag.push(choice);
 else return false;
 g.coins-=fee;g.units[0].hp=g.hp
 }
 g.camp=null;return true
}
function applyItem(g,index,visual=true,dir){
 if(g.phase!=='play'||!Number.isInteger(index)||index<0||index>=g.bag.length)return null;
 let id=g.bag[index],p=g.units[0];
 if(id>=7){
 if(id!==8&&!dirs.includes(dir))return null;
 let q=id===8?p:add(p,dir),t=tile(g,q),o=at(g,q);
 if(id===7&&t?.k!=='c'||id===8&&!dirs.some(d=>normal(at(g,add(p,d))))||id===9&&(wall(g,q)||t||o)||id===10&&!(o?.k==='o'&&o.fuse))return null;
 g.bag.splice(index,1);
 if(id===10){o.fuse=0;return {events:[],chain:0,loss:0,earned:0,notes:['引信已熄灭']}}
 return step(g,'x',visual,id,dir)
 }
 if(id===5||(id===4&&g.hp===g.max)||(id===2&&g.freeze))return null;
 if(id===0||id===6){
 let targets=foes(g).filter(u=>u.k!=='b'||(id===0&&u.open));
 if(!targets.length)return null;
 g.bag.splice(index,1);return step(g,'x',visual,id)
 }
 if(id===1){
 let best=0,cell=null;for(let x=1;x<=g.n;x++)for(let y=1;y<=g.n;y++){
 let q={x,y};if(tile(g,q)||at(g,q)||foes(g).some(u=>['hit','aim'].includes(u.act.type)&&u.act.cells.some(a=>eq(a,q))))continue;
 let score=Math.min(...foes(g).map(u=>near(u,q)));if(score>best){best=score;cell=q}}
 if(!cell)return null;Object.assign(p,cell);
 }
 if(id===2)g.freeze=true;
 if(id===3)g.shield+=2;
 if(id===4)g.hp=p.hp=Math.min(g.hp+2,g.max);
 g.bag.splice(index,1);return {events:[],chain:0,loss:0,notes:['使用了'+items[id][0]],earned:0}
}

function start(seed=Date.now(),intro=true,armor=false){
 let g={mode:0,n:7,zone:0,diff:1,weapon:-1,up:[],cap:2,bag:[],blasts:0,seed:seed>>>0,rng:seed>>>0,room:0,hp:5,max:5,turn:0,combo:0,kills:0,coins:0,relics:[],intro,armor,route:[],phase:'play',elapsed:0};
 for(let i=0;i<6;i++)g.route.push([Math.floor(rand(g)*2)+(i===0?1:0),Math.floor(rand(g)*4)]);
 if(intro)g.route[0]=[0,0];g.route.push([0,0]);return loadRoom(g);
}
function loadRoom(g,custom){
 let [idx,rot]=g.route[g.room]||[0,0];g.n=g.mode?(g.room<5?9:11):7;g.zone=g.mode?(g.mode===1?(g.room<5?0:g.room<10?1:g.room<15?2:g.room<18?3:4):Math.floor(g.room/5)%5):0;if(g.sample&&g.room===9)g.n=9;
 g.bossId=g.mode===1&&g.room===14&&g.branch==='bone'?3:g.zone;g.reworkV1=true;g.elementalV2=true;g.featureSerial=0;g.taken=0;g.freeze=false;g.camp=null;g.units=[];g.tiles=[];g.local=0;g.used={};g.shield=g.relics.includes(13)&&(!tactical(g)||isBoss(g))?1:0;g.phase='play';g.choices=[];g.earned=0;
 g.hammerV4=isBoss(g)&&g.bossId===0&&g.diff>0;g.encounterV2=!!g.mode&&!custom&&!isBoss(g)&&g.diff>0;delete g.encounterName;delete g.encounterTip;
 if(g.up.includes(1)&&g.room%5===0)g.shield++;
 if(g.mode&&!custom){
 g.layout=null;g.layoutName='';stair(g);decorate(g);tailorRoom(g);
 if(isBoss(g)&&g.bossId===1){
 const c=(g.n+1)/2;
 [c-3,c+3].forEach((x,i)=>g.tiles.push({id:80+i,k:'g',x,y:c}))
 }
 strengthenBoss(g);plan(g);return g
 }
 (custom||templates[g.room][idx]).split(' ').forEach(([k,x,y],id)=>{
 x=+x;y=+y;for(let n=0;n<rot;n++)[x,y]=[8-y,x];
 let hp={p:g.hp,z:2,s:2,h:3,a:3,b:6,o:1}[k]||(specials.includes(k)?2:0);
 if(hp)g.units.push({k,x,y,id,hp,face:x>4?-1:1,open:0,cool:0});
 else g.tiles.push({k,x,y,id});
 });strengthenBoss(g);plan(g);return g;
}
function path(g,m,p,safe=tactical(g)){
 // Prefer going around dangerous terrain. A blocked pursuit still has a fallback.
 const danger=q=>'tfm'.includes(tile(g,q)?.k);

 let todo=[{x:m.x,y:m.y,first:null}],seen=new Set([m.x*20+m.y]);
 for(let v of todo)for(let d of dirs){let a=add(v,d),k=a.x*20+a.y;
 if(seen.has(k)||wall(g,a))continue;if(eq(a,p))return v.first;
 if(at(g,a)||safe&&danger(a))continue;seen.add(k);todo.push({...a,first:v.first||a})}
 if(safe)return path(g,m,p,false)
}
function shootPosition(g,u,p){
 const cells=dirs.map(d=>add(u,d)).filter(q=>!wall(g,q)&&!at(g,q)&&!tile(g,q));
 let score=q=>Math.abs(near(q,p)-4)-((q.x===p.x||q.y===p.y)?6:0)+Number(near(q,p)<2)*7;
 return cells.sort((a,b)=>score(a)-score(b))[0];
}
function ray(g,u,d){
 let cells=[];
 for(let i=1;i<g.n;i++){let c=add(u,d,i);if(wall(g,c))break;cells.push(c);if(at(g,c))break}
 return cells
}
// Only newly generated rooms get the revision; a saved active fight keeps its original health and behaviour.
function strengthenBoss(g){
 const b=g.units.find(u=>u.k==='b');
 if(!b||!isBoss(g))return;
 b.hp+=[2,6,8][g.diff]+(!g.mode&&g.diff===2?2:0);
 if(g.elementalV2&&g.diff>0&&g.bossId===1){b.hp+=[0,2,4][g.diff];b.furnaceV2=true;b.heat=0;b.fireCycle=0;}
 if(g.elementalV2&&g.diff>0&&g.bossId===2){b.iceV2=true;b.iceCycle=0;}
 if(g.reworkV1&&g.bossId===4&&g.diff>0){b.hp+=[0,4,6][g.diff];b.eyeV3=true;b.eyeCycle=0;}
 b.maxHP=b.hp;b.upgraded=true;b.tactics=2;b.called=[];b.summonQueue=[];b.summonSerial=0;
}
function collectWaves(g,b){
 if(!b?.upgraded||b.hp<=0)return;
 const thresholds=g.diff===0?[2]:[3,2,1];
 for(const threshold of thresholds){
   if(b.hp*4<=b.maxHP*threshold&&!b.called.includes(threshold)){
     b.called.push(threshold);b.summonQueue.push(threshold)
   }
 }
}
function summonIntent(g,b,a){
 if(!b.upgraded||!b.summonQueue.length||b.lock||b.hammerRest||b.specialRest||b.entryStrike)return false;
 if(!b.summonCast){
   const p=g.units[0],guards=foes(g).filter(normal),active=guards.filter(u=>u.summoned).length;
   const cap=[1,2,3][g.diff],totalCap=[1,3,4][g.diff],wave=b.summonQueue[0];
   let count=Math.min(cap-active,totalCap-guards.length,g.diff===2&&wave<=2?2:1);
   if(count<=0)return false;
   const types=[{3:'z',2:'a',1:'h'},{3:'j',2:'a',1:'z'},{3:'z',2:'r',1:'s'},{3:'z',2:'n',1:'h'},{3:'s',2:'e',1:'z'}][b.bossId??g.bossId];
   const cells=[];
   for(let y=1;y<=g.n;y++)for(let x=1;x<=g.n;x++){
     let q={x,y};if(near(q,p)<3||at(g,q)||tile(g,q)||near(q,b)<2)continue;
     // Do not seal the player's immediate escape cells; prefer opposite flanks.
     cells.push(q)
   }
   cells.sort((x,y)=>Math.abs(near(x,p)-4)-Math.abs(near(y,p)-4)||near(x,b)-near(y,b)||x.y-y.y||x.x-y.x);
   let points=[];
   while(count--&&cells.length){
     const q=cells.shift();points.push({...q,k:types[wave]||'z'});
     cells.sort((x,y)=>near(y,q)-near(x,q));
   }
   if(!points.length)return false;
   b.summonCast={wave,cells:points};
 }
 Object.assign(a,{type:'summon',skill:'召唤护卫',cells:b.summonCast.cells,count:1});
 return true
}
const specialBoss=(g,u)=>u?.k==='b'&&u.tactics===2&&g.diff>0&&(u.bossId??g.bossId)>0;
const opposite=d=>({u:'d',d:'u',l:'r',r:'l'})[d];
function commitLock(b,kind,cells,delay,d='x',second=null){
 b.lock={kind,cells,delay,d,fresh:true};
 if(second?.length)b.lock.second=second;
}
function chargeLock(g,b,d,returning=false){
 commitLock(b,returning?'iceReturn':b.bossId===1?'furnaceCharge':'iceCharge',ray(g,b,d),returning?0:1,d);
}
function eyeBeam(g,b,mirror,d){
 if(!mirror)return ray(g,b,d);
 let cells=[],x=b.x,y=b.y;
 while(x!==mirror.x){x+=Math.sign(mirror.x-x);cells.push({x,y})}
 while(y!==mirror.y){y+=Math.sign(mirror.y-y);cells.push({x,y})}
 let out=mirror.x<b.x?'l':'r';
 for(let c of ray(g,mirror,out))if(!cells.some(q=>eq(q,c))&&!eq(c,b))cells.push(c);
 return cells
}
function eyeV3Line(g,p,vertical){return Array.from({length:g.n},(_,i)=>vertical?{x:p.x,y:i+1}:{x:i+1,y:p.y}).filter(q=>!wall(g,q))}
function eyeV3Burst(g,p){const a=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){let q={x:p.x+dx,y:p.y+dy};if(inside(q,g.n)&&!wall(g,q))a.push(q)}return a}
function eyeV3Mirror(g,b,p){
 const mirror=g.tiles.find(t=>t.k==='q'&&t.lit),base=eyeBeam(g,b,mirror,'x');
 const line=eyeV3Line(g,p,mirror?Math.abs(mirror.x-p.x)<Math.abs(mirror.y-p.y):true);
 return [...new Map([...base,...line].filter(q=>!eq(q,b)).map(q=>[q.x+','+q.y,q])).values()];
}
function planEyeV3(g,b,d){
 const p=g.units[0],cycle=b.eyeCycle||0,half=b.hp*2<=b.maxHP,critical=b.hp*4<=b.maxHP;
 const cards=['eyeLine','eyeBurst','eyeMirror','eyePull'];
 // Choose from remaining attacks based on the player's position. Every four casts use all four.
 // Stable seed-based jitter breaks ties; no reroll on preview, reload or hovering.
 let used=b.eyeUsed||[];if(used.length===cards.length)used=[];
 const distance=near(p,b),mirror=g.tiles.find(t=>t.k==='q'&&t.lit),score={eyeLine:p.x===b.x||p.y===b.y?5:2,eyeBurst:distance<=3?6:1,eyeMirror:mirror&&near(mirror,p)<=4?6:3,eyePull:distance>=5?6:2};
 const jitter=k=>((Math.imul((g.seed^((cycle+1)*733)^p.x*83^p.y*127)>>>0,1664525+cards.indexOf(k)*283)+1013904223)>>>0)%7;
 const choices=cards.filter(k=>!used.includes(k));
 choices.sort((x,y)=>(score[y]+jitter(y))-(score[x]+jitter(x))||cards.indexOf(x)-cards.indexOf(y));
 const pattern=choices.length>1&&choices[0]===b.eyeLast?choices[1]:choices[0],vertical=(g.seed+cycle+p.x+p.y)%2===0;
 b.eyeUsed=[...used,pattern];b.eyeLast=pattern;
 let first=pattern==='eyeLine'?eyeV3Line(g,p,vertical):pattern==='eyeBurst'?eyeV3Burst(g,p):pattern==='eyeMirror'?eyeV3Mirror(g,b,p):[{x:p.x,y:p.y},...dirs.map(d=>add(p,d)).filter(q=>inside(q,g.n)&&!wall(g,q))];
 first=first.filter(q=>!eq(q,b));
 let second=null;
 if(critical||half&&(pattern==='eyeLine'||pattern==='eyeMirror')){
   // Alternate axes; the second beam is announced before the first and gives one full move to dodge.
   second=eyeV3Line(g,p,!vertical).filter(q=>!eq(q,b));
 }
 commitLock(b,pattern,first,1,d,second);b.lock.eyeV3=true;
 if(pattern==='eyePull'){
   const to=floors(g).filter(q=>near(q,b)>=2&&near(q,p)>=2&&near(q,p)<=5).sort((x,y)=>near(x,b)-near(y,b)||x.y-y.y||x.x-y.x)[0];
   if(to)b.lock.destination=to;
 }
 b.eyeCycle=cycle+1;
}
const furnaceLimit=b=>b.hp*2<=b.maxHP?2:3;
function furnacePattern(g,b){
 const p=g.units[0],phase=b.hp*2<=b.maxHP,cycle=b.fireCycle||0;
 if((b.heat||0)>=furnaceLimit(b)){
   const cells=Array.from({length:g.n*g.n},(_,i)=>({x:i%g.n+1,y:Math.floor(i/g.n)+1})).filter(q=>(q.x===p.x||q.y===p.y)&&!wall(g,q)&&!eq(q,b));
   commitLock(b,'furnaceOverheat',cells,1);b.lock.hotSeeds=[{x:p.x,y:p.y},...dirs.map(d=>add(p,d,2))];return;
 }
 const cards=['furnaceBurst','furnaceRing','furnaceWall'];let used=b.fireUsed||[];if(used.length===3)used=[];
 const distance=near(p,b),score={furnaceBurst:distance<=3?6:3,furnaceRing:distance===2||distance===3?8:2,furnaceWall:distance>=4?7:3};
 let choices=cards.filter(k=>!used.includes(k));const jitter=k=>((Math.imul((g.seed^(cycle+1)*179^p.x*131^p.y*17)>>>0,1664525+cards.indexOf(k)*293)+1013904223)>>>0)%5;
 choices.sort((x,y)=>score[y]+jitter(y)-score[x]-jitter(x)||cards.indexOf(x)-cards.indexOf(y));
 let kind=choices.length>1&&choices[0]===b.fireLast?choices[1]:choices[0],cells=[];
 const vertical=(g.seed+cycle+p.x+p.y)%2===0;
 if(kind==='furnaceBurst')cells=eyeV3Burst(g,p);
 else if(kind==='furnaceRing'){
   // Two rings at half health; never include the occupied boss tile.
   cells=Array.from({length:g.n*g.n},(_,i)=>({x:i%g.n+1,y:Math.floor(i/g.n)+1})).filter(q=>near(q,b)===2||phase&&near(q,b)===3);
 }else cells=eyeV3Line(g,p,vertical);
 cells=cells.filter(q=>inside(q,g.n)&&!wall(g,q)&&!eq(q,b));if(!cells.length)cells=eyeV3Burst(g,p).filter(q=>!eq(q,b));
 commitLock(b,kind,cells,1);b.lock.hotSeeds=cells.slice().sort((x,y)=>near(x,p)-near(y,p)||x.y-y.y||x.x-y.x).slice(0,phase?4:2);
 b.fireUsed=[...used,kind];b.fireLast=kind;b.fireCycle=cycle+1;
}
function icePattern(g,b,d){
 const cycle=b.iceCycle||0;b.iceCycle=cycle+1;
 // Periodically add a turn-limited pillar on a different axis. Its location is announced before it exists.
 if(cycle%3===1&&g.tiles.filter(t=>t.icePillar).length<2){
  const p=g.units[0],candidates=floors(g).filter(q=>near(q,p)>=2&&near(q,p)<=5&&near(q,b)>=2&&(q.x===b.x||q.y===b.y));
  candidates.sort((x,y)=>Math.abs(near(x,p)-3)-Math.abs(near(y,p)-3)||near(x,b)-near(y,b)||x.y-y.y||x.x-y.x);
  const cells=[];if(candidates.length)cells.push(candidates[0]);
  if(b.hp*2<=b.maxHP&&!g.tiles.some(t=>t.icePillar)&&cells.length){let q=candidates.find(q=>near(q,cells[0])>=3);if(q)cells.push(q)}
  if(cells.length){commitLock(b,'icePillars',cells,0);return}
 }
 chargeLock(g,b,d);
}
const tacticNames={furnaceBurst:'熔浆喷发',furnaceRing:'环形火浪',furnaceWall:'焰墙横扫',furnaceOverheat:'炉压爆发',icePillars:'冰柱封锁',eyeLine:'虚空射线',eyeBurst:'裂瞳爆震',eyeMirror:'镜阵折光',eyePull:'深渊牵引',eyeFollow:'追击射线',furnaceCharge:'炉车冲撞',steam:'泄压蒸汽',iceCharge:'冰枪突进',iceReturn:'冰枪折返',bone:'骨灯诅咒',eye:'折光射线',eyeSecond:'第二束射线'};
function planSpecial(g,b,a,d){
 if(b.open){a.type='open';return}
 if(b.specialRest){a.skill='闭甲休整';return}
 if(!b.lock){
   if(b.furnaceV2)furnacePattern(g,b);
   else if(b.iceV2)icePattern(g,b,d);
   else if(b.bossId===1||b.bossId===2)chargeLock(g,b,d);
   else if(b.bossId===3){
     const p=g.units[0],cells=[{x:p.x,y:p.y},...dirs.map(d=>add(p,d)).filter(q=>inside(q,g.n))];
     commitLock(b,'bone',cells,1);
   }else if(b.eyeV3){planEyeV3(g,b,d)
   }else{
     let mirror=g.tiles.find(t=>t.k==='q'&&t.lit),other=g.tiles.find(t=>t.k==='q'&&t!==mirror);
     let first=eyeBeam(g,b,mirror,d),second=b.phase2?eyeBeam(g,b,other||mirror,opposite(d)):null;
     commitLock(b,'eye',first,1,d,second);
   }
   delete b.entryStrike
 }
 let l=b.lock;Object.assign(a,{type:l.delay?'aim':'hit',skill:tacticNames[l.kind],count:l.delay+1,cells:l.cells,d:l.d});
 if(l.second?.length)a.secondary=l.second;
 if(l.destination)a.destination=l.destination;
 if(l.kind==='icePillars')a.count=1;
 if(l.hotSeeds?.length)a.hotSeeds=l.hotSeeds;
}
const hammer=(g,u)=>g.hammerV4&&u.k==='b'&&(u.bossId??g.bossId)===0;
function hammerLock(g,u,kind,vertical){
 const p=g.units[0],cells=[];
 for(let x=1;x<=g.n;x++)for(let y=1;y<=g.n;y++)
   if(kind==='cross'?(x===p.x||y===p.y):vertical?x===p.x:y===p.y)cells.push({x,y});
 u.lock={cells,delay:kind==='cross'?1:0,kind,vertical};
 u.act={type:u.lock.delay?'aim':'hit',cells,skill:kind==='cross'?'十字重锤':'单线重锤',count:u.lock.delay+1,d:'x'};
}
function canEscapeHammer(g,steps){
 const walk=(state,left)=>{
   for(let d of [...dirs,'x']){
     const c=copy(state);c.hammerProbe=true;
     const r=step(c,d,false);
     if(!r||r.loss||r.hammerHit||r.bossHit)continue;
     if(c.phase==='won'||left===1||walk(c,left-1))return true
   }
   return false
 };
 return walk(g,steps)
}
function plan(g){
 let freshHammer=null,freshSpecial=null;
 const lure=g.bait;delete g.bait;
 for(let u of foes(g)){
 let p=lure&&normal(u)?lure:g.units[0];
 u.face=p.x<u.x?-1:1;
 let dx=p.x-u.x,dy=p.y-u.y,dist=near(p,u),h=Math.abs(dx)>=Math.abs(dy),d=h?(dx>0?'r':'l'):(dy>0?'d':'u');
 let a=u.act={type:'rest',cells:[],d};
 if(u.k==='b'){
 u.bossId=g.bossId??g.zone;u.maxHP=u.maxHP||u.hp;
 if(u.eyeV3||u.upgraded&&!hammer(g,u)&&!specialBoss(g,u))u.phase2=u.hp*2<=u.maxHP;
 if(summonIntent(g,u,a))continue;
 if(specialBoss(g,u)){
   planSpecial(g,u,a,d);
   if(u.lock?.fresh){freshSpecial=u;delete u.lock.fresh}
   continue
 }
 if(hammer(g,u)){
   if(u.open){a.type='open';continue}
   if(u.hammerRest){a.type='rest';a.skill='闭甲休整';continue}
   if(u.lock){u.act={type:u.lock.delay?'aim':'hit',cells:u.lock.cells,skill:u.lock.kind==='cross'?'十字重锤':'单线重锤',count:u.lock.delay+1,d:'x'};continue}
   const cycle=u.hammerCycle||0,kind=u.phase2&&cycle%2===0?'cross':'line';
   hammerLock(g,u,kind,cycle%2===0);delete u.entryStrike;freshHammer=u;continue
 }
 if(u.open){a.type='open';continue}
 u.phase2=u.hp*2<=u.maxHP;
 if(u.bossId===1||u.bossId===2){
  if(!u.lock){
   const dir=u.returnDir||d;delete u.returnDir;
   let cells=ray(g,u,dir);
   u.lock={d:dir,cells,delay:1}
  }
  u.act={type:u.lock.delay?'aim':'hit',cells:u.lock.cells,d:u.lock.d,skill:u.bossId===1?'炉车冲撞':'冰枪突进'};continue
 }
 if(u.bossId===4){
  if(!u.lock){
    const mirror=g.tiles.find(t=>t.k==='q'&&t.lit);
    const lines=mirror?[{x:mirror.x,y:u.y},{x:mirror.x,y:mirror.y}]:[];
    if(mirror){
     const direction=u.phase2?'d':mirror.x<u.x?'l':'r';
     lines.push(...ray(g,mirror,direction))
    }else lines.push(...ray(g,u,d));
    u.lock={cells:lines,delay:1}
  }
  u.act={type:u.lock.delay?'aim':'hit',cells:u.lock.cells,skill:'折光射线',d};continue
 }
 if(!u.lock){let vertical=g.local%2===0,cross=u.hp<=2||g.zone===4&&g.local%2===0;
 let line=[];for(let x=1;x<=g.n;x++)for(let y=1;y<=g.n;y++){
 let a=Math.abs(x-p.x),b=Math.abs(y-p.y);
 let danger=cross?a*b===0:((vertical?a:b)===0);
 if(!cross&&g.zone===1)danger=a===b;
 if(!cross&&u.bossId===2)danger=(vertical?a:b)===0||(vertical?a:b)===3;
 if(!cross&&u.bossId===3)danger=a+b<=1;
 if(!cross&&g.zone===4)danger=a===b;
 if(danger)line.push({x,y})
 }
 u.lock={cells:line,delay:cross||u.bossId===3?1:0}}
 u.act={type:u.lock.delay?'aim':'hit',cells:u.lock.cells};continue}
 if(u.cool>0){u.cool--;continue}
 if(g.local>0&&u.k==='k'&&(!dx||!dy)&&dist>1){
 const cells=ray(g,u,d);if(cells.length&&at(g,cells.at(-1))){Object.assign(a,{type:'hit',skill:'钩索',cells});continue}
 }
 if(g.local>0&&u.k==='r'&&(!dx||!dy)&&!u.cracked){
  Object.assign(a,{type:'hit',skill:'霜撞',cells:ray(g,u,d)});continue
 }
 if(u.k==='n'&&g.reworkV1&&planPriest(g,u,a))continue;
 if(u.k==='n'&&!g.reworkV1&&!g.used.raise){
  const corpse=g.tiles.find(t=>t.k==='y'&&!at(g,t));
  if(corpse){
   Object.assign(a,{type:'aim',skill:'复生',cells:[{x:corpse.x,y:corpse.y}]});continue
  }
 }
 if(u.k==='d'&&!g.used.wood){
  const q=add(u,d);
  if(!wall(g,q)&&!at(g,q)&&!tile(g,q)&&near(q,p)>=2&&g.tiles.every(t=>!['w','c'].includes(t.k)||near(q,t)>2)){
   Object.assign(a,{type:'aim',skill:'筑障',cells:[q]});continue
  }
 }
 if(u.k==='e'&&g.reworkV1&&planWeaver(g,u,a))continue;
 if(u.k==='e'&&!g.reworkV1&&g.local%3===0){
  const v=foes(g).find(v=>v!==u&&normal(v)&&g.tiles.some(t=>t.k==='v'&&near(v,t)===1&&!at(g,t)));
  if(v){Object.assign(a,{type:'aim',skill:'换位',target:v.id,cells:[{x:v.x,y:v.y}]});continue}
 }
 if(u.k==='j'){
 const o=g.units.find(v=>v.k==='o'&&!v.fuse&&(v.x===u.x||v.y===u.y)&&dirs.some(dir=>ray(g,u,dir).some(c=>eq(c,v))));
 if(o){a.type='aim';a.skill='点火';a.cells=[{x:o.x,y:o.y}];a.target=o.id;continue}
 }
 if(g.local>0&&u.k==='h'&&!guardWait(g,u)&&tactical(g)&&(g.diff===2||g.room>=2)&&dist<=2&&(!dx||!dy)&&!wall(g,add(u,d))){
 a.type='hit';a.brace=true;a.cells=[add(u,d),add(u,d,2)].filter(q=>!wall(g,q));continue
 }
 if(g.local>0&&u.k==='s'&&(!dx||!dy)){
 a.type='hit';for(let n=1;n<g.n;n++){let v=add(u,d,n);if(!inside(v,g.n))break;a.cells.push(v);if(wall(g,v))break}continue}
 if(tactical(g)&&u.k==='s'&&!g.local&&isBoss(g))continue;
 if(tactical(g)&&u.k==='s'&&dist>1&&dist<=4&&dx&&dy){
 let q=shootPosition(g,u,p);if(q&&(q.x===p.x||q.y===p.y)){a.type='walk';a.cells=[q];continue}
 }
 if(g.local>0&&u.k==='a'&&dist<=2){
 let v=add(u,d);a.cells=[v,add(v,h?'u':'l'),add(v,h?'d':'r'),...(tactical(g)?[add(u,d,2)]:[])].filter(q=>inside(q,g.n));a.type='hit';continue}
 if(g.local>0&&dist===1){a.type='hit';a.cells=[{x:p.x,y:p.y}];continue}
 if(u.k==='h'&&g.local%2&&!tactical(g))continue;
 let v=path(g,u,p);if(v){a.type='walk';a.cells=[v]}
 }
 staggerThreats(g);
 if(g.encounterV2&&g.local===0&&!g.hammerProbe&&!canEscapeHammer(g,2)){
   // Initial room safety: postpone the nearest one of the announced attacks/moves if necessary.
   const candidates=foes(g).filter(u=>normal(u)&&['hit','walk'].includes(u.act.type)).sort((a,b)=>near(a,g.units[0])-near(b,g.units[0]));
   for(let u of candidates){
     u.act={type:'rest',cells:[],d:u.act.d};
     if(canEscapeHammer(g,2))break
   }
 }
 if(freshSpecial&&!g.hammerProbe){
   const b=freshSpecial,l=b.lock,steps=Math.min(3,l.delay+1+(l.second?.length?1:0));
   if(!canEscapeHammer(g,steps)){
     const guards=foes(g).filter(u=>normal(u)&&u.act.type==='hit');
     for(let u of guards){
       u.act={type:'rest',cells:[],d:u.act.d};
       if(canEscapeHammer(g,steps))break
     }
     if(!canEscapeHammer(g,steps)){
       // A newly scheduled spell is delayed rather than committing an unavoidable hit.
       b.lock=null;b.specialRest=1;b.act={type:'rest',cells:[],d:'x',skill:'闭甲休整'};
       if(l.kind==='eyeSecond'||l.kind==='iceReturn'||l.kind==='steam'){
         b.open=Math.max(2,near(b,g.units[0]));b.specialRest=0;b.act={type:'open',cells:[],d:'x'}
       }
     }
   }
 }
 if(freshHammer&&!g.hammerProbe){
   let b=freshHammer,lock=b.lock;
   if(!canEscapeHammer(g,lock.delay+1)){
     // Keep the announced heavy strike when a single guard's attack is the only conflict.
     for(let guard of foes(g).filter(m=>normal(m)&&m.act.type==='hit')){
       const previous=guard.act;guard.act={type:'rest',cells:[],d:previous.d};
       if(canEscapeHammer(g,lock.delay+1))return;
       guard.act=previous
     }
     hammerLock(g,b,'line',!lock.vertical);
     if(!canEscapeHammer(g,1)){
       hammerLock(g,b,'line',lock.vertical);
       if(!canEscapeHammer(g,1)){b.lock=null;b.hammerRest=1;b.act={type:'rest',cells:[],d:'x',skill:'闭甲休整'}}
     }
   }
 }
}
function choose(g){
 let pool=relics.map((_,i)=>i).filter(i=>!g.relics.includes(i)&&((g.mode?(g.room+2)%5===0:g.room===5)?[3,4,5,8,11,12,13,14].includes(i):i<12||i>=15&&g.mode&&g.room>=4));
 if(pool.length<3)return pool;let out=[];function pick(list){if(!list.length)return;let k=list[Math.floor(rand(g)*list.length)];out.push(k);pool=pool.filter(a=>a!==k)}
 let groups=[[0,1,2,6,9,10,15,16],[3,4,5,9,17,18],[7,8,11,19,20]];
 if(g.relics.length)pick(pool.filter(i=>groups.some(group=>group.includes(i)&&g.relics.some(j=>group.includes(j)))));
 pick(pool.filter(i=>[8,11,4,12,13,14].includes(i)));while(out.length<3)pick(pool);return out
}
function next(g,choice){
 if(g.phase!=='clear'||g.camp)return false;
 if(g.choices.length){if(choice==='pass'&&g.choices.length<3){g.coins+=2}else{if(!g.choices.includes(choice))return false;g.relics.push(choice);if(choice===11){g.max++;g.hp=Math.min(g.max,g.hp+2)}}}
 g.room++;loadRoom(g);return true
}
function step(g,d,visual=true,item=-1,itemDir){
 const blastStart=g.blasts;
 if(g.phase!=='play'||!D[d])return null;
 let p=g.units[0],v=add(p,d),drag=pull(g,d),target=d==='x'?null:drag||at(g,v);
 if(wall(g,v))return null;
 let events=[],burn=[],spent=new Set(),hotHit=new Set(),cancel=new Set(),loss=0,chain=0,enemy=false,hammerHit=false,bossHit=false,notes=[],before=g.coins;
 function transitionHammer(){
   let newBoss=foes(g).find(u=>specialBoss(g,u));
   if(newBoss&&!newBoss.phase2&&newBoss.hp*2<=newBoss.maxHP){
     newBoss.phase2=true;newBoss.open=0;newBoss.lock=null;newBoss.specialRest=0;newBoss.entryStrike=true;
     newBoss.avoid=0;delete newBoss.firstHit;delete newBoss.summonCast;cancel.add(newBoss.id);
     notes.push('第二阶段 · '+(newBoss.furnaceV2?'炉温升速 · 火场扩大':['','高压蒸汽','往返冰枪','轮转骨灯','双重折光'][newBoss.bossId]));
   }
   let b=foes(g).find(u=>hammer(g,u));
   if(b&&!b.phase2&&b.hp*2<=b.maxHP){
     b.phase2=true;b.open=0;b.lock=null;b.hammerRest=0;b.hammerCycle=0;delete b.summonCast;if(b.upgraded)b.entryStrike=true;cancel.add(b.id);
     notes.push('第二阶段 · 十字锤蓄力')
   }
 }
 const has=n=>g.relics.includes(n),once=n=>{if(!has(n)||g.used[n])return false;g.used[n]=true;return true};
 function fx(type,a,b=a,extra={}){if(visual)events.push({type,x:a.x,y:a.y,tx:b.x,ty:b.y,id:a.id,...extra})}
 function heal(n){p.hp=Math.min(g.max,p.hp+n)}
 function hurt(u,n,cause){
 if(!u||u.hp<=0||u.k==='b'&&!u.open)return;
 if(u.k==='o'){g.blasts++;u.hp=0;burn.push(u);return}
 if(u===p){
 if(cause==='blast'&&once(4))return;
 if(g.armor){g.armor=false;return}
 if(g.used.guard){g.used.guard=false;return}
 let absorb=Math.min(g.shield,n);g.shield-=absorb;n=Math.min(n-absorb,2-loss);if(n<=0)return;loss+=n;g.reason=cause;
 }else if(cause==='ally'&&has(7))n++;
 u.hp=Math.max(0,u.hp-n);if(!u.hp&&u===p&&g.bag.includes(5)){g.bag.splice(g.bag.indexOf(5),1);u.hp=1;loss=2;notes.push('不灭石救了你')}fx('hurt',u,u,{n,dead:!u.hp});
 if(!u.hp&&u!==p&&!u.revived){leaveCorpse(g,u);g.kills++;if(g.weapon===6&&!g.used.reap&&p.hp){heal(1);g.used.reap=true}if(!enemy){chain++;if(chain===2&&once(9)&&p.hp)heal(1)}else if(cause==='ally')notes.push('借刀击杀')}
 }
 function crack(t){if(t?.k==='c'){g.tiles.splice(g.tiles.indexOf(t),1);g.coins+=2;fx('break',t);notes.push('暗匣 +2')}}
 function bombs(){
 while(burn.length){let wave=burn.splice(0).sort((a,b)=>a.y-b.y||a.x-b.x);
 for(let o of wave){fx('blast',o);let within=u=>Math.max(Math.abs(o.x-u.x),Math.abs(o.y-u.y))<=1;
 for(let u of g.units.filter(within)){
    if(!enemy&&u.hp>0&&hammer(g,u)&&u.lock&&!u.open){
      expose(u,Math.max(2,near(u,p)+1));notes.push('火药打断 · 锤击取消');continue
    }
    hurt(u,2+(u!==p&&has(3)?1:0),'blast')
 }
 for(let t of g.tiles.filter(within))crack(t)}}
 }
 function shift(m,q){
 const from={...m};m.x=q.x;m.y=q.y;if(!eq(from,m))fx('fly',from,m)
}
function expose(b,n){
 b.lock=null;b.open=n;if(specialBoss(g,b)){b.specialRest=0;b.avoid=0;delete b.firstHit;delete b.returnDir;delete b.summonCast}cancel.add(b.id);notes.push(bossName(g)+'破甲 · '+n+' 次行动')
}
function heatDamage(u,t){
 if(!u||u.hp<=0||normal(u)||u.k==='b'||hotHit.has(u.id))return;
 hotHit.add(u.id);hurt(u,1,'spike');fx('spike',t);
}
function hotGround(b,seeds){
 let capacity=(b.phase2?10:6)-g.tiles.filter(t=>t.bossFire).length;
 for(const q of seeds||[]){if(capacity<=0)break;if(!inside(q,g.n)||wall(g,q)||tile(g,q)||eq(q,b))continue;
  g.tiles.push({...q,k:'f',id:featureId(g),bossFire:true,born:g.local,expires:g.local+(g.diff===2||b.hp*4<=b.maxHP?3:2)});capacity--;
 }
}
function iceTrail(b,cells){
 let capacity=8-g.tiles.filter(t=>t.iceTrail).length;
 for(const q of cells){if(capacity<=0)break;if(!inside(q,g.n)||wall(g,q)||tile(g,q)||eq(q,b))continue;
  g.tiles.push({...q,k:'i',id:featureId(g),iceTrail:true,expires:g.local+4});capacity--;
 }
}
function spike(u,dir){
 let t=tile(g,u);
 if(t?.bossFire){heatDamage(u,t);return true}
 if(t?.k==='l'&&t.lit&&normal(u)){
  let b=foes(g).find(v=>v.k==='b');
  if(b){t.hits=0;t.lit=false;let other=g.tiles.find(v=>v!==t&&v.k==='l');if(other)other.lit=true;expose(b,Math.max(2,near(b,p)+1))}
 }
 if(t?.k==='g'&&u.k==='o'){
 const b=foes(g).find(v=>v.k==='b');
 g.tiles.splice(g.tiles.indexOf(t),1);u.hp=0;fx('break',t);
 if(b?.furnaceV2){b.heat=0;expose(b,Math.min(7,Math.max(3,near(b,p)+2)));notes.push('泄压炉阀 · 炉温归零')}
 else if(b){
 let q={x:b.x,y:b.y};
 for(let i=0;i<2*g.n;i++){
 const way=q.y!==t.y?(t.y>q.y?'d':'u'):dir==='r'?'l':'r';
 const c=add(q,way);if(wall(g,c)||at(g,c)||near(q,p)===1)break;q=c
 }
 shift(b,q);expose(b,Math.max(2,near(b,p)+1))
 }
 return true
 }
 if(t&&'fmiv'.includes(t.k)){
 if(t.k==='m'||t.k==='f'){hurt(u,t.k==='m'||u===p?1:2,'spike');fx('spike',t);return true}
 if(t.k==='i'&&dir){let q=add(u,dir);if(!wall(g,q)&&!at(g,q)&&(!tile(g,q)||t.iceTrail&&tile(g,q)?.k==='i')){fx('walk',u,q);Object.assign(u,q)}return true}
 if(t.k==='v'){let q=g.tiles.find(a=>a.k==='v'&&a!==t&&(t.riftPair!=null?a.riftPair===t.riftPair:a.riftPair==null));if(q&&!at(g,q)){fx('walk',u,q);u.x=q.x;u.y=q.y}return true}
 }
 if(t?.k!=='t'||spent.has(t.id))return false;
 spent.add(t.id);fx('spike',t);hurt(u,u===p?1:2,'spike');let splash=once(6);
 for(let m of g.units)if(near(t,m)===1&&(m.k==='o'||splash&&m!==p))hurt(m,1,'spike');return true
 }
 function push(u,dir,n,linked=false){
 let from={...u},i=events.length;
 for(let j=0;j<n;j++){
 let a=add(u,dir),m=at(g,a),block=wall(g,a);
 if(block||m){
 fx('crash',u,a);let was=u.hp>0,alive=m?.hp>0;
 if(!enemy&&!g.used.strike&&u.k!=='o'){
 if(g.weapon===0&&block){hurt(u,1,'crash');g.used.strike=true}
 if(g.weapon===2){let z=foes(g).filter(e=>e!==u).sort((a,b)=>near(a,u)-near(b,u))[0];if(z){hurt(z,2,'crash');fx('spike',z);g.used.strike=true}}
 if(g.weapon===5&&block){for(let z of foes(g))if(Math.max(Math.abs(z.x-u.x),Math.abs(z.y-u.y))<=1)hurt(z,2,'crash');fx('blast',{x:u.x,y:u.y,id:-1});g.used.strike=true}
 }
 hurt(u,1+(block&&has(0)&&u!==p?1:0),'crash');let rubble=tile(g,a)?.k==='c';crack(tile(g,a));
 if(rubble&&!enemy&&once(16)){let back=at(g,add(a,dir));if(back&&back!==p)hurt(back,1,'crash')}
 if(block&&!enemy&&normal(u)&&u.hp&&!linked&&(once(15)||g.weapon===8&&g.altWeapon&&!g.used.strike)){
 if(g.weapon===8&&g.altWeapon)g.used.strike=true;
 let rev={l:'r',r:'l',u:'d',d:'u'}[dir],q=add(u,rev);if(!wall(g,q)&&!at(g,q)){Object.assign(u,q);cancel.add(u.id);spike(u,rev)}
 }
 if(m){hurt(m,1,'crash');if(m.k!=='b')cancel.add(m.id);if(!linked&&has(1)&&m.hp&&m!==p&&m.k!=='b')push(m,dir,1,true)}
 if(!enemy&&((was&&!u.hp&&u.k!=='o')||(alive&&!m.hp&&m.k!=='o'))){
 if(once(10))g.shield++;if(has(2)&&!spent.has('shards')){spent.add('shards');for(let e of foes(g))if(near(u,e)===1)hurt(e,1,'crash')}}
 break}
 Object.assign(u,a);if(u.k!=='o')cancel.add(u.id);if(spike(u,dir))break;
 }
 if(visual&&!eq(from,u))events.splice(i,0,{type:'fly',id:u.id,x:from.x,y:from.y,tx:u.x,ty:u.y});
 }
 g.turn++;g.local++;if(D[d][0])p.face=D[d][0];
 if(item===7){crack(tile(g,add(p,itemDir)))}
 else if(item===8){for(let dir of dirs){let u=at(g,add(p,dir));if(normal(u))push(u,dir,1)}fx('spike',p)}
 else if(item===9){g.bait=add(p,itemDir);fx('spike',g.bait)}
 else if(item>=0){
 let z=foes(g).filter(u=>u.k!=='b'||(item===0&&u.open)).sort((a,b)=>near(a,p)-near(b,p))[0];
 if(item===0){fx('blast',{x:z.x,y:z.y,id:-1});for(let t of g.units)if(t!==p&&Math.max(Math.abs(t.x-z.x),Math.abs(t.y-z.y))<=1)hurt(t,2,'blast')}
 if(item===6){cancel.add(z.id);hurt(z,2,'kick');fx('spike',z)}
 }else if(target){
 fx('kick',p,target);if(blocks(g,target)){notes.push('铁卫已挡下这一脚，接下来 3 回合可反击')}
 else if(target.k==='b'&&!target.open){notes.push('铁甲未开，躲开锤击')}
 else{if(target.k!=='o')hurt(target,1+Number(target.k==='b'&&tactical(g))+(once(8)?1:0)+(target.k==='b'&&once(12)?1:0),'kick');
 if(target.k!=='b'){
 if(drag){fx('fly',target,v);Object.assign(target,v);cancel.add(target.id);spike(target)}else {
 let n=target.k==='h'?1:2;
 if(target.hunted){n++;delete target.hunted}
 if(target.k==='o'&&g.weapon===7&&g.altWeapon&&!g.used.strike){n=1;g.used.strike=true}
 push(target,d,n);
 if(target.k==='o'&&target.hp&&g.tiles.some(t=>t.k==='t'&&near(t,target)===1)&&once(17))hurt(target,1,'blast')
 }
 if(target.k!=='o'&&!g.used.strike){
 if(g.weapon===1){g.used.strike=true;fx('spike',target);for(let m of foes(g))if(near(m,target)===1)hurt(m,1,'kick')}
 if(g.weapon===3){g.used.strike=true;for(let m of foes(g))if(m.k!=='b')cancel.add(m.id)}
 }
 }else if(once(14))g.used.guard=true;
 if(target.k==='o'&&once(5))hurt(target,1,'blast')}
 }else if(d!=='x'&&['l','q'].includes(tile(g,v)?.k)&&tile(g,v).lit&&foes(g).some(m=>m.k==='b'&&!m.open)){
 let t=tile(g,v),b=foes(g).find(m=>m.k==='b');fx('kick',p,v);
 if(t.k==='q'&&!b.eyeV3||++t.hits>=2){
  if(t.k==='q'){
   const reflected=[{x:t.x,y:t.y},{x:t.x,y:b.y},{x:b.x,y:b.y}];
   fx('attack',t,t,{cells:reflected,kind:'b'});
   notes.push('镜柱转向 · 光束折回');
   t.angle=(t.angle||0)+1;b.beams=0
  }else{
   fx('break',t);b.channels=0;notes.push('灯灭 · 王冠失去庇护')
  }
  t.hits=0;t.lit=false;let other=g.tiles.find(a=>a.k===t.k&&a!==t);if(other)other.lit=true;
  expose(b,b.eyeV3?Math.min(6,Math.max(3,near(b,p)+1)):Math.max(3,near(b,p)+2))
 }else notes.push(t.k==='q'?'镜柱已转动一半 · 再踢一次反射':'再踢一次熄灭骨灯')
 }else if(d!=='x'){fx('walk',p,v);Object.assign(p,v);spike(p,d)}else fx('wait',p);
 for(let o of g.units)if(o.k==='o'&&o.hp&&o.fuse&&!--o.fuse)hurt(o,1,'blast');
 bombs();collectWaves(g,foes(g).find(u=>u.k==='b'));transitionHammer();if(g.blasts-blastStart>=3)g.triples=(g.triples||0)+1;g.combo=Math.max(g.combo,chain);
 if(chain>=2&&!g.used.combo){g.coins++;g.used.combo=true}
 // Each announced shield stance expires after this action, even on a miss or interrupt.
 for(let guard of foes(g))if(guard.act.brace)guard.shieldReady=g.local+3;
 enemy=true;if(g.freeze){for(let m of foes(g))cancel.add(m.id);g.freeze=false}
 for(let u of foes(g).sort((a,b)=>Number(a.act.type==='walk')-Number(b.act.type==='walk')||a.id-b.id)){
 if(!p.hp||u.hp<=0||cancel.has(u.id)){if(u.k==='n'){u.ritual=0;delete u.corpseTarget}if(g.reworkV1&&u.k==='e'&&u.act.weaveNext!=null){u.weaveCycle=u.act.weaveNext;u.weaveReady=g.local+2}continue}
 let {type,cells,d:dir}=u.act;
 const skill=u.act.skill;
 if(type==='summon'&&u.upgraded&&u.summonCast){
   const cast=u.summonCast;let namesSpawned=[];
   const available=Math.max(0,Math.min([1,2,3][g.diff]-foes(g).filter(m=>m.summoned).length,[1,3,4][g.diff]-foes(g).filter(normal).length));
   let count=0;
   for(let q of cast.cells){
     if(count>=available||at(g,q)||tile(g,q)||!inside(q,g.n))continue;
     const hp={z:2,s:2,h:3,a:3,j:2,r:2,n:2,e:2}[q.k]||2;
     const mob={x:q.x,y:q.y,k:q.k,id:100+(++u.summonSerial),hp,face:1,open:0,cool:1,summoned:true};
     g.units.push(mob);namesSpawned.push(names[q.k]);count++;fx('summon',mob,mob,{kind:q.k});
     if(q.k==='n'&&!g.used.raise&&!g.tiles.some(t=>t.k==='y')&&!foes(g).some(m=>m.revived)){
       const corpse=dirs.map(d=>add(mob,d)).find(t=>inside(t,g.n)&&!at(g,t)&&!tile(g,t)&&near(t,g.units[0])>=3);
       if(corpse)g.tiles.push({...corpse,k:'y',id:88});
     }
   }
   u.summonQueue.shift();delete u.summonCast;if(u.open>0)u.open--;
   notes.push(count?'召唤 '+namesSpawned.join('、')+' · 下步休整':'召唤被阻止');
 }else if(skill==='钩索'){
  const c=cells.at(-1),m=at(g,c);
  if(m&&m.k!=='b'&&near(m,u)>1&&!cells.slice(0,-1).some(a=>wall(g,a)||at(g,a))){
   push(m,({u:'d',d:'u',l:'r',r:'l'})[dir],1);
   if(normal(m)&&tile(g,m)?.k==='t')g.hooked=(g.hooked||0)+1
  }
  fx('attack',u,u,{cells,kind:u.k});u.cool=1
 }else if(skill==='复生'&&g.reworkV1){
   const c=g.tiles.find(t=>t.k==='y'&&t.id===u.act.target);
   if(!c||at(g,c)){u.ritual=0;delete u.corpseTarget;notes.push('骸灯复生被阻止')}
   else if(u.ritual){
     const kind=normal({k:c.corpseKind})&&'zashjkrde'.includes(c.corpseKind||'!')?c.corpseKind:'z';
     const hp=Math.max(1,Math.ceil((c.corpseHP||roleHP(kind))/2));
     const mob={x:c.x,y:c.y,k:kind,id:featureId(g),hp,face:1,cool:1,open:0,revived:true};
     g.tiles=g.tiles.filter(t=>t!==c);g.units.push(mob);u.raised=(u.raised||0)+1;u.ritual=0;delete u.corpseTarget;
     notes.push('骸灯复生 '+names[kind]+' · '+u.raised+'/3 · 下步休整');fx('summon',mob,mob,{kind});
   }else{u.ritual=1;notes.push('骸灯仪式 · 下一步复生')}
 }else if(g.reworkV1&&['空间牵引','空间换位','裂隙召唤'].includes(skill)){
   const a=u.act;u.weaveCycle=a.weaveNext;u.weaveReady=g.local+2;
   if(skill==='裂隙召唤'){
     if(cells.length===2&&cells.every(q=>emptyFloor(g,q))){const pair=featureId(g);for(const q of cells)g.tiles.push({...q,k:'v',id:featureId(g),riftPair:pair,riftOwner:u.id,expires:g.local+5});notes.push('临时裂隙 · 持续 5 步');fx('spike',u)}else notes.push('裂隙召唤被阻止');
   }else{
     const target=at(g,cells[0]),q=a.destination;
     if(target&&target.id===a.target&&q&&emptyFloor(g,q)){
       shift(target,q);if(target!==p)cancel.add(target.id);notes.push(skill==='空间牵引'?'裂隙织者 · 玩家被转移':'裂隙织者 · '+names[target.k]+'被转移');fx('spike',u);
     }else notes.push(skill+'被躲开');
   }
 }else if(skill==='复生'){
  let c=cells[0];if(at(g,c))u.ritual=0;
  else if(u.ritual){
   g.used.raise=true;g.tiles=g.tiles.filter(t=>!eq(t,c));
   g.units.push({...c,k:'z',id:89,hp:1,face:1,cool:0,open:0,revived:true});
   notes.push('骸灯复生')
  }else u.ritual=1
 }else if(skill==='筑障'){
  const q=cells[0];if(!at(g,q)&&!tile(g,q)){
    g.tiles.push({...q,k:'c',id:90});g.used.wood=true
  }
 }else if(skill==='换位'){
  let m=at(g,cells[0]);
  if(m&&m.id===u.act.target&&normal(m)&&g.tiles.some(t=>t.k==='v'&&near(m,t)===1&&!at(g,t))){
   let from={x:u.x,y:u.y};shift(u,m);shift(m,from);cancel.add(m.id)
  }
 }else if(skill==='点火'){
 const o=g.units.find(v=>v.hp&&v.id===u.act.target&&eq(v,cells[0]));
 if(o){o.fuse=1;notes.push('火药桶已点燃，下一步结束爆炸！')}
 }else if(type==='hit'&&u.iceV2&&u.lock?.kind==='icePillars'){
   let count=0;for(const q of cells){if(emptyFloor(g,q)&&g.tiles.filter(t=>t.icePillar).length<2){g.tiles.push({...q,k:'w',id:featureId(g),icePillar:true,expires:g.local+6});count++}}
   u.lock=null;notes.push(count?'冰柱封锁 · '+count+' 根 · 持续 6 步':'冰柱生成被阻止');fx('spike',u);
 }else if(type==='hit'&&specialBoss(g,u)&&['furnaceCharge','iceCharge','iceReturn'].includes(u.lock?.kind)){
   const lock=u.lock,kind=lock.kind;let dest={x:u.x,y:u.y},hit=false,stopped=false,traversed=[];
   for(const q of cells){
     if(wall(g,q))break;
     const m=at(g,q);if(m&&m!==u){if(m===p){hit=true;bossHit=true}if(!normal(m))hurt(m,2,m===p?'b':'ally');stopped=true;break}
     dest=q;traversed.push(q);
   }
   shift(u,dest);fx('attack',u,u,{cells,kind:u.k});
   if(u.iceV2)iceTrail(u,traversed);
   const forward=add(dest,dir),pillar=!stopped&&wall(g,forward)&&tile(g,forward)?.k==='w';
   u.lock=null;
   if(u.bossId===1&&u.phase2){
     const sides=dir==='u'||dir==='d'?['l','r']:['u','d'];
     const steam=sides.map(d=>add(u,d)).filter(q=>inside(q,g.n)&&!wall(g,q));
     if(steam.length){u.firstHit=hit;commitLock(u,'steam',steam,0);notes.push('泄压蒸汽 · 侧格危险 1 步')}
     else if(!hit)expose(u,Math.max(2,near(u,p)+1));
     else u.specialRest=1;
   }else if(u.bossId===2&&u.phase2&&kind==='iceCharge'&&!pillar){
     u.firstHit=hit;chargeLock(g,u,opposite(dir),true);notes.push('冰枪折返 · 下一步返回');
   }else if(pillar||(!hit&&!u.firstHit)){
     if(pillar&&u.iceV2&&tile(g,forward)?.icePillar){const t=tile(g,forward);g.tiles=g.tiles.filter(q=>q!==t);fx('break',t);}
     expose(u,Math.max(2,near(u,p)+1));
     if(pillar)notes.push('撞柱碎甲 · 折返取消');
   }else{
     u.specialRest=1;delete u.firstHit;notes.push('冲撞命中 · 保持闭甲')
   }
 }else if(type==='hit'&&['炉车冲撞','冰枪突进','霜撞'].includes(skill)){
 let dest={x:u.x,y:u.y};
 for(let q of cells){
 if(wall(g,q))break;
 const m=at(g,q);if(m){if(u.k!=='b'||!normal(m))hurt(m,u.k==='r'?1:2,m===p?u.k:'ally');break}dest=q
 }
 shift(u,dest);fx('attack',u,u,{cells,kind:u.k});
 if(u.k==='r'){u.cracked=true;u.cool=1}
 else {
 if((skill==='冰枪突进'||skill==='炉车冲撞')&&u.phase2&&!u.folded){u.folded=true;u.returnDir=({u:'d',d:'u',l:'r',r:'l'})[dir]}
 expose(u,Math.max(2,near(u,p)+1))
 }
 }else if(type==='hit'){
 let actual=[],hitPlayer=false;for(let c of cells){
 actual.push(c);let m=at(g,c),blocked=wall(g,c);crack(tile(g,c));
 if(m&&m!==u){
 if(m===p){hitPlayer=true;if(u.k==='b')bossHit=true;if(hammer(g,u))hammerHit=true}
    let power=u.k==='b'||(m===p&&tactical(g)&&u.k==='a'&&(g.diff===2||g.room>=3))?2:1;
 if(u.k==='b'&&normal(m))continue;
 hurt(m,power,m===p?u.k:'ally');
 if(normal(m)&&m.hp&&once(19))m.hunted=true;
 if(normal(m)&&!m.hp&&normal(u)&&once(20))u.cool=1;if(u.k==='h'&&m.hp>0&&m.k!=='b')push(m,dir,1);
 if(u.act.brace)break
 }
 if(u.k==='s'&&(blocked||m))break}
 fx('attack',u,u,{cells:actual,kind:u.k});if('sa'.includes(u.k)||u.act.brace)u.cool=1;
 if(u.k==='b'){
  const resolved=u.lock;u.lock=null;
  if(specialBoss(g,u)){
    if(u.furnaceV2&&resolved?.kind?.startsWith('furnace')&&resolved.kind!=='furnaceCharge'){
      hotGround(u,resolved.hotSeeds);
      if(resolved.kind==='furnaceOverheat'){
        u.heat=0;
        if(!hitPlayer){expose(u,Math.min(7,Math.max(3,near(u,p)+1)));notes.push('炉压爆发落空 · 炉心过热破甲')}
        else{u.specialRest=1;notes.push('炉压命中 · 炉温归零，保持闭甲')}
      }else{u.heat=Math.min(furnaceLimit(u),(u.heat||0)+1);notes.push('炉温 '+u.heat+'/'+furnaceLimit(u)+(u.heat>=furnaceLimit(u)?' · 下次炉压爆发':' · 余焰留场'))}
    }else if(u.eyeV3&&resolved?.eyeV3){
      if(resolved.kind==='eyePull'&&hitPlayer&&p.hp&&resolved.destination&&emptyFloor(g,resolved.destination)){
        shift(p,resolved.destination);notes.push('深渊牵引 · 站位改变');
      }
      if(resolved.second?.length){
        u.firstHit=hitPlayer;commitLock(u,'eyeFollow',resolved.second,0,resolved.d);u.lock.eyeV3=true;notes.push('追击射线 · 下步结算');
      }else{
        const miss=!hitPlayer&&!u.firstHit;delete u.firstHit;u.avoid=miss?(u.avoid||0)+1:0;
        const lit=g.tiles.find(t=>t.k==='q'&&t.lit),other=g.tiles.find(t=>t.k==='q'&&!t.lit);
        if(lit&&other){lit.lit=false;other.lit=true;notes.push('镜阵轮转 · 保留转镜进度')}
        if(miss&&u.avoid>=2){expose(u,Math.min(6,Math.max(2,near(u,p)+1)));notes.push('连续躲过两轮 · 瞳孔暴露')}
        else if(!miss){u.specialRest=1;notes.push('深渊招式命中 · 保持闭甲')}
        else notes.push('再完整躲过一轮，或转动亮镜破甲');
      }
    }else if(resolved?.kind==='steam'){
      if(!hitPlayer&&!u.firstHit)expose(u,Math.max(2,near(u,p)+1));
      else{u.specialRest=1;delete u.firstHit;notes.push('蒸汽未躲尽 · 保持闭甲')}
    }else if(resolved?.kind==='eye'&&resolved.second?.length){
      u.firstHit=hitPlayer;commitLock(u,'eyeSecond',resolved.second,0,resolved.d);notes.push('第二束射线 · 下一步结算');
    }else{
      const bone=u.bossId===3,eyePair=resolved?.kind==='eyeSecond',miss=!hitPlayer&&(!eyePair||!u.firstHit);
      delete u.firstHit;
      u.avoid=miss?(u.avoid||0)+1:0;
      const key=bone?'l':'q';
      if(u.phase2){let lit=g.tiles.find(t=>t.k===key&&t.lit),other=g.tiles.find(t=>t.k===key&&!t.lit);
        if(lit&&other){lit.lit=false;other.lit=true;notes.push(bone?'骨灯轮转 · 保留熄灯进度':'镜光轮转')}
      }
      if(miss&&(eyePair||u.avoid>=2||!g.tiles.some(t=>t.k===key&&t.lit))){
        expose(u,Math.max(2,near(u,p)+1));notes.push(bone?'骨咒落空 · 王冠失守':'光束落空 · 瞳孔暴露')
      }else if(!miss){u.specialRest=1;notes.push('招式命中 · 保持闭甲')}
      else notes.push(bone?'再躲过一轮或踢灭亮灯':'再躲过一轮或转动亮镜');
    }
  }else if(hammer(g,u)){
   u.hammerCycle=(u.hammerCycle||0)+1;
   if(hitPlayer){u.open=0;u.hammerRest=1;notes.push('重锤命中 · 炉心保持闭合')}
   else{
     let reach=near(u,p),base=u.phase2&&u.act.skill==='单线重锤'?1:2;
     u.open=u.phase2?Math.max(base,reach):base;
     notes.push('躲开重锤 · 炉心暴露 '+u.open+' 步')
   }
  }else if(u.bossId===4||u.bossId===3){
  let key=u.bossId===4?'q':'l';
  let lit=g.tiles.find(t=>t.k===key&&t.lit);
  let cycles=key==='q'?'beams':'channels';
  u[cycles]=(u[cycles]||0)+1;
  if(lit&&u.phase2&&(!lit.hits||u[cycles]%2===0)){let other=g.tiles.find(t=>t.k===key&&!t.lit);if(other){lit.lit=false;other.lit=true}}
  if(u.bossId===3&&!u.upgraded&&!g.used.retinue){
    let q=dirs.map(d=>add(u,d)).find(q=>!at(g,q)&&!tile(g,q)&&inside(q,g.n));
    if(q){g.units.push({...q,id:91,k:'z',hp:1,cool:0,face:1,open:0,revived:true});g.used.retinue=true}
  }
  if(!lit||u[cycles]>=2){
   u[cycles]=0;u.open=2;
   if(key==='q')fx('attack',u,u,{cells:[...cells.slice().reverse(),{x:u.x,y:u.y}],kind:'b'});
   notes.push(key==='q'?'边墙反光 · 瞳孔暴露':'骨灯耗尽 · 王冠失守')
  }else notes.push(key==='q'?'踢亮镜可立即反射 · 再避一轮也能反击':'踢亮灯两次 · 或躲过下轮骨咒')
 }else {u.open=2;notes.push('炉心暴露，靠近踢击！')}
 }
 }else if(type==='rest'&&specialBoss(g,u)&&u.specialRest)u.specialRest--;
 else if(type==='rest'&&hammer(g,u)&&u.hammerRest)u.hammerRest--;
  else if(type==='open')u.open--;
 else if(type==='aim')u.lock.delay--;
 else if(type==='walk'){let c=cells[0];if(!at(g,c)&&!wall(g,c)){fx('walk',u,c);Object.assign(u,c);spike(u,dir)}}
 bombs();
 }
 for(const t of g.tiles.filter(t=>t.bossFire&&t.born<g.local&&t.expires>=g.local)){const u=at(g,t);if(u)heatDamage(u,t)}
 bombs();collectWaves(g,foes(g).find(u=>u.k==='b'));transitionHammer();
 if(isBoss(g)&&!g.units.some(u=>u.k==='b'&&u.hp>0))g.units=g.units.filter(u=>u===p||u.k==='o');
 g.units=g.units.filter(u=>u===p||u.hp>0);
 if(g.reworkV1)g.tiles=g.tiles.filter(t=>t.expires==null||t.expires>g.local);
 if(p.hp<=0)g.phase='lost';
 else if(!foes(g).length){
 g.coins+=2;if(g.sample||(!g.mode&&g.room===6)||(g.mode===1&&g.room===19)){g.phase='won';g.coins+=8}else{
 g.phase='clear';
 if(g.mode){
 if(isBoss(g)){heal(g.diff===0?3:g.diff===1?1:0);g.coins+=6}else if(!g.diff&&g.room%2===0)heal(1);
 if((g.room+1)%5===2||(g.room+1)%5===4){g.choices=choose(g);if(!g.choices.length){supplies(g);g.camp.kind='深渊补给'}}else supplies(g)
 }else{if(!g.diff&&[2,5].includes(g.room)||g.diff===1&&g.room===5)heal(1);if([1,3,5].includes(g.room))g.choices=choose(g)}
 }
 }else plan(g);
 if(g.blasts-blastStart>=2&&once(18))g.shield++;g.taken+=loss;g.hp=p.hp;g.earned=g.coins-before;
 return {events,chain,notes,loss,hammerHit,bossHit,earned:g.earned}
}
return {sample,practiceScene,bossName,normal,guardWait,blocks,tactical,care,modes,zones,lords,items,weapons,terrain,create,label,isBoss,pull,trade,applyItem,rooms,names,relics,D,dirs,templates,near,eq,add,inside,wall,at,tile,copy,foes,start,loadRoom,step,next,plan}
})();
if(typeof module!=='undefined')module.exports=Dungeon;




