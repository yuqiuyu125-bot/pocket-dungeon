'use strict';
const Dungeon=(()=>{
const rooms=['绞架下','断斧厅','铁栅廊','熔渣沟','焦油库','炉前哨','封炉祭坛'];
const names={p:'铁靴骑士',z:'腐尸',a:'断头斧兵',s:'盲眼弩手',h:'铁棺卫',b:'铸刑官',o:'火药桶',w:'岩柱',c:'裂墙',t:'地刺'};
const relics=[
['钉底铁靴','撞墙再造成 1 点伤害。'],['刑具锁链','每脚首次撞怪，把被撞者再推 1 格。'],['碎颅钉','撞杀时向四邻溅射 1 点伤害，每脚一次。'],
['煤油灯芯','爆炸对敌人多造成 1 点伤害。'],['黑铁面罩','每房挡下第一次爆炸。'],['引火石','每房第一脚踢出的桶落地就炸。'],
['锈齿夹','每房首次触发地刺，四邻敌人受 1 点伤害。'],['烙印','敌人误伤同伴时多造成 1 点伤害。'],['破甲锥','每房首次踢中敌人多造成 1 点伤害。'],
['余烬瓶','每房首次一脚双杀，回复 1 点生命。'],['骨板','每房首次撞杀获得 1 点临时护盾。'],['旧军粮','生命上限加 1，立即回复 2 点生命。'],
['淬火','下一脚命中炉心多造成 1 点伤害。'],['护符','每次进入首领房获得 1 点护盾。'],['轻钢靴','首次踢中炉心后，免疫下一次伤害。']];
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
const terrain={f:['岩浆','进入损失 1 点生命，怪物损失 2 点'],i:['冰面','沿进入的方向多滑一格'],m:['毒沼','进入造成 1 点伤害，怪物停下'],v:['裂隙','成对出现，出口空闲时立即传送']};
Object.entries(terrain).forEach(([k,v])=>names[k]=v[0]);
function isBoss(g){return g.mode?(g.room+1)%5===0:g.room===6}
function label(g){return g.mode?(isBoss(g)?lords[g.zone]:zones[g.zone]):rooms[g.room]}
function create(mode,seed,weapon=0,up=[],difficulty=1,tutorial=false){
 let g=start(seed,tutorial&&!mode);g.mode=mode;g.weapon=weapon;g.up=up;g.diff=difficulty;
 g.max=g.hp=5+Number(up.includes(0))+[2,0,-1][difficulty]-Number(weapon===6);
 g.bag=[4,Math.floor(rand(g)*4)];g.cap=2+Number(up.includes(2));g.blasts=0;g.lastWeapon=-1;
 return loadRoom(g)
}

function tactical(g){return g.diff>0&&!(g.intro&&g.room===0)}
function care(g){return tactical(g)?1:2}
// Absolute turn prevents previews, re-planning and saves from consuming shield recovery.
const guardWait=(g,u)=>u.k==='h'?Math.max(0,(u.shieldReady||0)-g.local):0;
function blocks(g,u){
 if(!u?.act?.brace||g.freeze||guardWait(g,u))return false;
 const front=add(u,u.act.d),p=g.units[0];
 return eq(p,front)||(eq(p,add(u,u.act.d,2))&&!wall(g,front)&&!at(g,front));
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
 if(g.zone){let k='tfimv'[g.zone];place(k,2,n-1);place(k,n-1,2)}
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
 let u=at(g,add(g.units[0],d,2));if(u&&'zash'.includes(u.k))return u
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
function applyItem(g,index,visual=true){
 if(g.phase!=='play'||!Number.isInteger(index)||index<0||index>=g.bag.length)return null;
 let id=g.bag[index],p=g.units[0];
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
 let [idx,rot]=g.route[g.room]||[0,0];g.n=g.mode?(g.room<5?9:11):7;g.zone=g.mode?(g.mode===1?(g.room<5?0:g.room<10?1:g.room<15?2:g.room<18?3:4):Math.floor(g.room/5)%5):0;g.taken=0;g.freeze=false;g.camp=null;g.units=[];g.tiles=[];g.local=0;g.used={};g.shield=g.relics.includes(13)&&(!tactical(g)||isBoss(g))?1:0;g.phase='play';g.choices=[];g.earned=0;
 if(g.up.includes(1)&&g.room%5===0)g.shield++;
 if(g.mode&&!custom){stair(g);plan(g);return g}
 (custom||templates[g.room][idx]).split(' ').forEach(([k,x,y],id)=>{
 x=+x;y=+y;for(let n=0;n<rot;n++)[x,y]=[8-y,x];
 let hp={p:g.hp,z:2,s:2,h:3,a:3,b:6,o:1}[k];
 if(hp)g.units.push({k,x,y,id,hp,face:x>4?-1:1,open:0,cool:0});
 else g.tiles.push({k,x,y,id});
 });plan(g);return g;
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
function plan(g){
 let p=g.units[0];
 for(let u of foes(g)){
 u.face=p.x<u.x?-1:1;
 let dx=p.x-u.x,dy=p.y-u.y,dist=near(p,u),h=Math.abs(dx)>=Math.abs(dy),d=h?(dx>0?'r':'l'):(dy>0?'d':'u');
 let a=u.act={type:'rest',cells:[],d};
 if(u.k==='b'){
 if(u.open){a.type='open';continue}
 if(!u.lock){let vertical=g.local%2===0,cross=u.hp<=2||g.zone===4&&g.local%2===0;
 let line=[];for(let x=1;x<=g.n;x++)for(let y=1;y<=g.n;y++){
 let a=Math.abs(x-p.x),b=Math.abs(y-p.y);
 let danger=cross?a*b===0:((vertical?a:b)===0);
 if(!cross&&g.zone===1)danger=a===b;
 if(!cross&&g.zone===2)danger=(vertical?a:b)===0||(vertical?a:b)===3;
 if(!cross&&g.zone===3)danger=a+b<=1;
 if(!cross&&g.zone===4)danger=a===b;
 if(danger)line.push({x,y})
 }
 u.lock={cells:line,delay:cross||g.zone===3?1:0}}
 u.act={type:u.lock.delay?'aim':'hit',cells:u.lock.cells};continue}
 if(u.cool>0){u.cool--;continue}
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

}
function choose(g){
 let pool=relics.map((_,i)=>i).filter(i=>!g.relics.includes(i)&&((g.mode?(g.room+2)%5===0:g.room===5)?[3,4,5,8,11,12,13,14].includes(i):i<12));
 if(pool.length<3)return [];let out=[];function pick(list){if(!list.length)return;let k=list[Math.floor(rand(g)*list.length)];out.push(k);pool=pool.filter(a=>a!==k)}
 let groups=[[0,1,2,6,9,10],[3,4,5,9],[7,8,11]];
 if(g.relics.length)pick(pool.filter(i=>groups.some(group=>group.includes(i)&&g.relics.some(j=>group.includes(j)))));
 pick(pool.filter(i=>[8,11,4,12,13,14].includes(i)));while(out.length<3)pick(pool);return out
}
function next(g,choice){
 if(g.phase!=='clear'||g.camp)return false;
 if(g.choices.length){if(!g.choices.includes(choice))return false;g.relics.push(choice);if(choice===11){g.max++;g.hp=Math.min(g.max,g.hp+2)}}
 g.room++;loadRoom(g);return true
}
function step(g,d,visual=true,item=-1){
 if(g.phase!=='play'||!D[d])return null;
 let p=g.units[0],v=add(p,d),drag=pull(g,d),target=d==='x'?null:drag||at(g,v);
 if(wall(g,v))return null;
 let events=[],burn=[],spent=new Set(),cancel=new Set(),loss=0,chain=0,enemy=false,notes=[],before=g.coins;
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
 if(!u.hp&&u!==p){g.kills++;if(g.weapon===6&&!g.used.reap&&p.hp){heal(1);g.used.reap=true}if(!enemy){chain++;if(chain===2&&once(9)&&p.hp)heal(1)}else if(cause==='ally')notes.push('借刀击杀')}
 }
 function crack(t){if(t?.k==='c'){g.tiles.splice(g.tiles.indexOf(t),1);g.coins+=2;fx('break',t);notes.push('暗匣 +2')}}
 function bombs(){
 while(burn.length){let wave=burn.splice(0).sort((a,b)=>a.y-b.y||a.x-b.x);
 for(let o of wave){fx('blast',o);let within=u=>Math.max(Math.abs(o.x-u.x),Math.abs(o.y-u.y))<=1;
 for(let u of g.units.filter(within))hurt(u,2+(u!==p&&has(3)?1:0),'blast');
 for(let t of g.tiles.filter(within))crack(t)}}
 }
 function spike(u,dir){
 let t=tile(g,u);
 if(t&&'fmiv'.includes(t.k)){
 if(t.k==='m'||t.k==='f'){hurt(u,t.k==='m'||u===p?1:2,'spike');fx('spike',t);return true}
 if(t.k==='i'&&dir){let q=add(u,dir);if(!wall(g,q)&&!at(g,q)&&!tile(g,q)){fx('walk',u,q);Object.assign(u,q)}return true}
 if(t.k==='v'){let q=g.tiles.find(a=>a.k==='v'&&a!==t);if(q&&!at(g,q)){fx('walk',u,q);u.x=q.x;u.y=q.y}return true}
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
 hurt(u,1+(block&&has(0)&&u!==p?1:0),'crash');crack(tile(g,a));
 if(m){hurt(m,1,'crash');if(m.k!=='b')cancel.add(m.id);if(!linked&&has(1)&&m.hp&&m!==p&&m.k!=='b')push(m,dir,1,true)}
 if(!enemy&&((was&&!u.hp&&u.k!=='o')||(alive&&!m.hp&&m.k!=='o'))){
 if(once(10))g.shield++;if(has(2)&&!spent.has('shards')){spent.add('shards');for(let e of foes(g))if(near(u,e)===1)hurt(e,1,'crash')}}
 break}
 Object.assign(u,a);if(u.k!=='o')cancel.add(u.id);if(spike(u,dir))break;
 }
 if(visual&&!eq(from,u))events.splice(i,0,{type:'fly',id:u.id,x:from.x,y:from.y,tx:u.x,ty:u.y});
 }
 g.turn++;g.local++;if(D[d][0])p.face=D[d][0];
 if(item>=0){
 let z=foes(g).filter(u=>u.k!=='b'||(item===0&&u.open)).sort((a,b)=>near(a,p)-near(b,p))[0];
 if(item===0){fx('blast',{x:z.x,y:z.y,id:-1});for(let t of g.units)if(t!==p&&Math.max(Math.abs(t.x-z.x),Math.abs(t.y-z.y))<=1)hurt(t,2,'blast')}
 if(item===6){cancel.add(z.id);hurt(z,2,'kick');fx('spike',z)}
 }else if(target){
 fx('kick',p,target);if(blocks(g,target)){notes.push('铁卫已挡下这一脚，接下来 3 回合可反击')}
 else if(target.k==='b'&&!target.open){notes.push('铁甲未开，躲开锤击')}
 else{if(target.k!=='o')hurt(target,1+Number(target.k==='b'&&tactical(g))+(once(8)?1:0)+(target.k==='b'&&once(12)?1:0),'kick');
 if(target.k!=='b'){
 if(drag){fx('fly',target,v);Object.assign(target,v);cancel.add(target.id);spike(target)}else push(target,d,target.k==='h'?1:2);
 if(target.k!=='o'&&!g.used.strike){
 if(g.weapon===1){g.used.strike=true;fx('spike',target);for(let m of foes(g))if(near(m,target)===1)hurt(m,1,'kick')}
 if(g.weapon===3){g.used.strike=true;for(let m of foes(g))if(m.k!=='b')cancel.add(m.id)}
 }
 }else if(once(14))g.used.guard=true;
 if(target.k==='o'&&once(5))hurt(target,1,'blast')}
 }else if(d!=='x'){fx('walk',p,v);Object.assign(p,v);spike(p,d)}else fx('wait',p);
 bombs();g.combo=Math.max(g.combo,chain);
 if(chain>=2&&!g.used.combo){g.coins++;g.used.combo=true}
 // Each announced shield stance expires after this action, even on a miss or interrupt.
 for(let guard of foes(g))if(guard.act.brace)guard.shieldReady=g.local+3;
 enemy=true;if(g.freeze){for(let m of foes(g))cancel.add(m.id);g.freeze=false}
 for(let u of foes(g).sort((a,b)=>Number(a.act.type==='walk')-Number(b.act.type==='walk')||a.id-b.id)){
 if(!p.hp||u.hp<=0||cancel.has(u.id))continue;
 let {type,cells,d:dir}=u.act;
 if(type==='hit'){
 let actual=[];for(let c of cells){
 actual.push(c);let m=at(g,c),blocked=wall(g,c);crack(tile(g,c));
 if(m&&m!==u){
 let power=u.k==='b'||(m===p&&tactical(g)&&u.k==='a'&&(g.diff===2||g.room>=3))?2:1;
 hurt(m,power,m===p?u.k:'ally');if(u.k==='h'&&m.hp>0&&m.k!=='b')push(m,dir,1);
 if(u.act.brace)break
 }
 if(u.k==='s'&&(blocked||m))break}
 fx('attack',u,u,{cells:actual,kind:u.k});if('sa'.includes(u.k)||u.act.brace)u.cool=1;
 if(u.k==='b'){u.lock=null;u.open=2;notes.push('炉心暴露，靠近踢击！')}
 }else if(type==='open')u.open--;
 else if(type==='aim')u.lock.delay--;
 else if(type==='walk'){let c=cells[0];if(!at(g,c)&&!wall(g,c)){fx('walk',u,c);Object.assign(u,c);spike(u,dir)}}
 bombs();
 }
 if(isBoss(g)&&!g.units.some(u=>u.k==='b'&&u.hp>0))g.units=g.units.filter(u=>u===p||u.k==='o');
 g.units=g.units.filter(u=>u===p||u.hp>0);
 if(p.hp<=0)g.phase='lost';
 else if(!foes(g).length){
 g.coins+=2;if((!g.mode&&g.room===6)||(g.mode===1&&g.room===19)){g.phase='won';g.coins+=8}else{
 g.phase='clear';
 if(g.mode){
 if(isBoss(g)){heal(g.diff===0?3:g.diff===1?1:0);g.coins+=6}else if(!g.diff&&g.room%2===0)heal(1);
 if((g.room+1)%5===2||(g.room+1)%5===4)g.choices=choose(g);else supplies(g)
 }else{if(!g.diff&&[2,5].includes(g.room)||g.diff===1&&g.room===5)heal(1);if([1,3,5].includes(g.room))g.choices=choose(g)}
 }
 }else plan(g);
 g.taken+=loss;g.hp=p.hp;g.earned=g.coins-before;
 return {events,chain,notes,loss,earned:g.earned}
}
return {guardWait,blocks,tactical,care,modes,zones,lords,items,weapons,terrain,create,label,isBoss,pull,trade,applyItem,rooms,names,relics,D,dirs,templates,near,eq,add,inside,wall,at,tile,copy,foes,start,loadRoom,step,next,plan}
})();
if(typeof module!=='undefined')module.exports=Dungeon;


