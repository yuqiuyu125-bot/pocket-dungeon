'use strict';
(()=>{
const $=q=>document.querySelector(q),E=Dungeon,cv=$('#board'),ctx=cv.getContext('2d'),A=makeArt(ctx),{pt,line,disk,glow}=A;
const icon=d=>'<svg viewBox="0 0 24 24"><path d="'+d+'"/></svg>',soundIcon=()=>$('#sound').innerHTML=icon('M3 9H7L12 5V19L7 15H3Z '+(meta.mute?'M16 9L22 15M22 9L16 15':'M16 8Q20 12 16 16M19 5Q26 12 19 19'));
$('#pause').innerHTML=icon('M7 5H9V19H7ZM15 5H17V19H15Z');$('#book').innerHTML=icon('M12 6Q8 3 2 5V19Q8 17 12 20Q16 17 22 19V5Q16 3 12 6V20');
for(let [d,col,row,path] of [['u',2,1,'M5 15L12 8 19 15'],['l',1,2,'M15 5L8 12 15 19'],['x',2,2,'M6 3H18M6 21H18M7 3V7L17 17V21M17 3V7L7 17V21'],['r',3,2,'M9 5L16 12 9 19'],['d',2,3,'M5 9L12 16 19 9']]){
 $('.pad').insertAdjacentHTML('beforeend','<button aria-label="'+({x:'等待',u:'上',d:'下',l:'左',r:'右'})[d]+'" data-d="'+d+'" style="grid-column:'+col+';grid-row:'+row+'">'+icon(path)+'</button>')}
let g,meta={lords:[],triples:0,hooked:0,music:42,ambient:24,noShake:false,cleared:0,doubles:0,flawless:false,depth:0,lastStand:false,barrels:0,endless:0,spent:0,up:[],weapon:0,unlocked:[0],total:0,plays:0,wins:0,record:0,seen:[],skin:0,mute:false,quiet:window.matchMedia('(prefers-reduced-motion: reduce)').matches,vol:65,early:0},best=null,fx=null,preview=null,screen='',held=null,message='',until=0,storage=true,last=performance.now(),time=0;
const key='ironboot-abyss-02',skins=['流亡骑士','破红披风','铆钉铁靴','黑炉骑士'],price=[0,10,30,60],causes={z:'腐尸抓击',h:'铁棺卫盾击',s:'盲眼弩箭',a:'斧兵横扫',b:'铸刑官重锤',blast:'火药桶爆炸',spike:'地刺',crash:'撞击'};
const bossTitle=()=>E.lords[g.bossId??g.zone]||E.lords[0];
let resumed=false,restored=false;
for(let k of [key,key+'-bak']){
 try{let s=JSON.parse(localStorage.getItem(k));if(typeof Vault!=="undefined")s=Vault.load(s);if(s?.v===2&&s.g?.units?.[0]?.k==='p'&&E.modes[s.g.mode]&&Number.isInteger(s.g.room)&&s.meta&&Array.isArray(s.g.tiles)&&s.g.units.every(u=>E.inside(u,s.g.n))){g=s.g;Object.assign(meta,s.meta);best=s.best;
 // Discard obsolete area effects without advancing or rerolling an existing save.
 if(Object.hasOwn(g,'curse')){
 delete g.curse;
 for(let u of g.units)if(u.k==='h'&&u.act?.type==='rest'&&g.local>0&&E.tactical(g))u.shieldReady=g.local+3;
 if(best){delete best.old.curse;best.result.events=best.result.events.filter(e=>e.kind!=='mark')}
 }
 resumed=true;restored=k!==key;break}}
 catch{}
}
let practice=null;
function save(){if(practice)return;meta.active=hot;
 if(typeof Vault!=="undefined"){storage=Vault.write(key,{v:2,g,meta,best});return}
 try{let old=localStorage.getItem(key);if(old&&JSON.parse(old)?.v===2)localStorage.setItem(key+'-bak',old)}catch{}
 try{localStorage.setItem(key,JSON.stringify({v:2,g,meta,best}));storage=true}catch{storage=false}
}
let onTitle=true,chosenMode=0,level=1,hot=false;
const cash=()=>meta.total-meta.spent;
const talents=[['强健','每局生命上限 +1',12],['护心甲','第 1、6、11… 层进门自带 1 点护盾',20],['行囊扩容','道具栏由 2 格增加至 3 格',30]];
const grades=['#d2dfeb','#82dcb0','#77c4ff','#d9a1ff','#ffbf59','#fa878a'];
function goods(type,i,name,sub,act='',tip='',locked=false){
 let tag=act?'button':'div',c=type==='w'?grades[['普通','精良','稀有','史诗','传说','诅咒'].indexOf(E.weapons[i][1])]:'#efce90';
 return '<'+tag+' class="goods '+(locked?'locked':'')+'" data-do="'+act+'">'+sprite(type,i)+'<span><b style="color:'+c+'">'+name+'</b><small>'+sub+'</small></span><em>'+tip+'</em></'+tag+'>'
}
function home(){
 if(practice){({g,hot,best,meta,level}=practice);practice=null;lastRoom=-1;fx=null;preview=null;until=0}
 close();onTitle=true;screen='home';$('#home').hidden=false;$('#home').classList.toggle('still',meta.quiet);document.body.dataset.zone='0';mixer();
 let runs=hot&&(g.phase==='play'||g.phase==='clear');
 let entry=(id,art,title,desc,bright=false)=>'<button class="entry '+(bright?'hot':'')+'" data-do="'+id+'">'+icon(art)+'<span><b>'+title+'</b><small>'+desc+'</small></span><em>›</em></button>';
 $('#home').innerHTML=Array.from({length:20},(_,i)=>'<i style="left:'+(i*23%55)+'%;animation-delay:-'+(i*.59)+'s"></i>').join('')+
 '<section class="start"><h1>口袋地牢</h1><div class="edition">深渊远征</div>'+
 (runs?entry('continue','M6 4L20 12 6 20Z','继续冒险',E.modes[g.mode]+' · '+['轻松','标准','险境'][g.diff]+' · 第 '+(g.room+1)+' 层',true):'')+
 entry('mode0','M12 2L21 6V13L12 22 3 13V6ZM12 5V17M7 10H17','经典试炼','7 间地牢　·　短局试炼',false)+
 entry('mode1','M5 22V3M5 4L18 2 16 7 20 12 5 14M2 22H9','深渊远征','20 层　·　五大区域与首领',!runs)+
 entry('mode2','M12 12C9 6 2 5 2 12S9 18 12 12 22 5 22 12 15 18 12 12Z','无尽深渊','无限层数　·　最高抵达 '+meta.endless+' 层')+
 '<div class="campnav">'+[['armory','M3 21L9 15M5 11L13 19M9 15L7 11 17 1 23 1 23 7 13 17Z','武器库'],['forge','M3 21L15 9M10 4L14 1 23 10 19 14Z','锻造'],['quest','M5 2H19V9L12 16 5 9ZM12 16V21M7 22H17M5 5H1V10L7 12M19 5H23V10L17 12','成就'],['help','M12 6Q8 3 2 5V19Q8 17 12 20Q16 17 22 19V5Q16 3 12 6V20','手册']].map(([k,p,s])=>'<button data-do="'+k+'">'+icon(p)+s+'</button>').join('')+'</div><div class="tail"><strong>◆ '+cash()+' 旧币</strong><span>'+(storage?(restored?'已恢复备份':'本机存档'):'本次进度无法保存')+'　v0.3 · 异相地窟</span></div></section>';
}
const difficultyText=['多 2 点生命，保留原版关卡和补给节奏。','弩手抢位，铁卫架盾。补给治疗 1 点。','少 1 点生命，铁卫从首层架盾，过层不回血。'];
function config(m,keep=false){
 chosenMode=m;if(!keep)level=1;
 modal('config',E.modes[m],'<p class="center small">'+['保留原来 7×7 的短局，首局从教学开始。','第 6 层扩至 11×11，每 5 层迎战首领。','第 6 层扩至 11×11，每 5 层一次首领战。'][m]+'</p>'+goods('w',meta.weapon,E.weapons[meta.weapon][0],E.weapons[meta.weapon][2],'armory','更换')+
 '<div class="row">'+['轻松','标准','险境'].map((s,i)=>btn('diff'+i,s,i===level?'primary':'secondary')).join('')+'</div><p class="center small" id="difficulty">' +difficultyText[level]+'</p>'+
 (hot&&['play','clear'].includes(g.phase)?'<p class="small" style="color:#ffb988">开始新局会覆盖未完成的冒险，永久奖励保留。</p>':'')+btn('begin','开始冒险')+btn('back','返回营地','secondary'))
}
function armory(){
 const cfg=screen==='config';modal(cfg?'arming':'armory','武器库 · '+meta.unlocked.length+' / '+E.weapons.length,'<p class="center small">开局装备 · '+E.weapons[meta.weapon][0]+'<br>远征中拾取的武器仅本局有效。</p>'+E.weapons.map(([s,q,info,goal],i)=>{
 let ok=meta.unlocked.includes(i);return goods('w',i,s+' · '+q,info+(!ok?'<small>'+goal+'</small>':''),ok?'equip'+i:'',!ok?'未解锁':i===meta.weapon?'已装备':'装备',!ok)
 }).join('')+btn(cfg?'returnConfig':'back','返回'))
}
function forge(){
 modal('forge','营地锻造','<p class="center small">可用旧币 '+cash()+'　·　永久升级，下局生效</p>'+talents.map(([s,d,fee],i)=>goods('r',i+1,s,d,meta.up.includes(i)||cash()<fee?'':'buy'+i,meta.up.includes(i)?'已锻造':fee+' 旧币',!meta.up.includes(i)&&cash()<fee)).join('')+btn('back','返回营地'))
}
function quest(){
 let values=[meta.cleared,meta.doubles,Number(meta.flawless),meta.depth,meta.record,Number(meta.lastStand),meta.barrels,meta.endless,meta.triples,meta.hooked,meta.lords.length];
 let goals=[3,2,1,8,4,1,100,30,1,3,5],titles=['踏过灰烬','雷鸣双响','完美猎手','深入地底','一脚封神','绝境求生','爆破专家','深渊行者','火海三响','引敌入刺','五王陨落'];
 modal('quest','成就与悬赏','<p class="center small">奖励自动领取 · 共通关 '+meta.wins+' 次</p>'+titles.map((s,i)=>goods(i<6||i===8||i===9?'w':i===10?'boss':'r',i===10?3:i>=8?i-1:i+1,s,i>=8?['一脚引爆三桶 · 炉钳靴','借钩索拉怪踏刺三次 · 倒钩护胫','击败五位不同的首领 · 断冠骑士'][i-8]:i<6?E.weapons[i+1][3]+' · '+E.weapons[i+1][0]:i===6?'累计引爆 100 个桶 · 30 旧币':'无尽到达第 30 层 · 50 旧币', '',values[i]>=goals[i]?'已完成':values[i]+' / '+goals[i],values[i]<goals[i])).join('')+btn('skin','外观与记录','secondary')+btn('back','返回营地'))
}
function unlock(){
 let flags=[true,meta.cleared>=3,meta.doubles>=2,meta.flawless,meta.depth>=8,meta.record>=4,meta.lastStand,meta.triples>=1,meta.hooked>=3];
 flags.forEach((v,i)=>{if(v&&!meta.unlocked.includes(i)){meta.unlocked.push(i);Mix.fx('unlock');toast('解锁 · '+E.weapons[i][0])}});
 if(meta.barrels>=100&&!meta.bonus){meta.bonus=true;meta.total+=30}
 if(meta.endless>=30&&!meta.deep){meta.deep=true;meta.total+=50}
}
function pack(){
 modal('pack','骑士行囊',goods('w',g.weapon,E.weapons[g.weapon][0],E.weapons[g.weapon][2])+(g.weapon>=7?btn('alt','特殊踢法 · '+(g.altWeapon?'已启用':'未启用'),'secondary'):'')+'<h3>一次性道具　'+g.bag.length+' / '+g.cap+'</h3>'+
 g.bag.map((k,i)=>goods('i',k,E.items[k][0],E.items[k][1]+([0,6,7,8,9].includes(k)?' 消耗一回合。':k===5?'':' 不消耗回合。'),k===5?'':'use'+i,k===5?'自动':'使用')).join('')+
 (g.bag.length?'':'<p class="small">等待下一处补给。</p>')+
 '<div id="notice" class="small"></div>'+(g.relics.length?'<h3>本局遗物</h3>'+g.relics.map(i=>goods('r',i,...E.relics[i])).join(''):'')+btn('back','回到战场'))
}
function camp(){
 let {kind,options,loot}=g.camp,fee=kind==='流浪商人'?2:0;
 modal('camp',kind,'<p class="center small">本层任选一项　'+(fee?'花费 2 局内旧币，现有 '+g.coins:'免费领取')+'</p>'+
 goods('w',loot,E.weapons[loot][0],E.weapons[loot][2],'tradeW','本局换装')+
 options.map(k=>goods('i',k,...E.items[k],'trade'+k,g.bag.length>=g.cap?'背包已满':'领取')).join('')+
 goods('i',4,'原地治疗','恢复 '+E.care(g)+' 点生命','tradeH',g.hp+' / '+g.max)+
 '<div id="notice" class="small"></div>'+btn('tradeP','跳过，继续前进'))
}
function menuAction(id){
 if(id==='sample'){
  if(!practice)practice={g,hot,best,meta,level};
  meta=E.copy(meta);best=null;g=E.sample();onTitle=false;$('#home').hidden=true;hot=false;until=0;lastRoom=-1;fx=null;close();hud();sfx('open');return
 }
 if(id.startsWith('mode'))config(+id.slice(-1));
 if(id.startsWith('diff')){
 level=+id.slice(-1);document.querySelectorAll('[data-do^=diff]').forEach((el,i)=>el.className=level===i?'primary':'secondary');
 $('#difficulty').textContent=difficultyText[level]
 }
 if(id==='home'){save();home()}
 if(id.startsWith('route:')&&pending){let p=pending;pending=null;if(g.mode===1)g.branch=id.slice(6);else g.mod=id.slice(6);advance(p.i,true)}
 if(id==='returnConfig')config(chosenMode,true);
 if(id==='continue'){onTitle=false;$('#home').hidden=true;close();lastRoom=-1;draw(time)}
 if(id==='begin')reset(chosenMode===0&&!meta.started,chosenMode);
 if(id==='armory')armory();if(id==='quest')quest();if(id==='forge')forge();
 if(id.startsWith('equip')){let k=+id.slice(-1);if(meta.unlocked.includes(k)){meta.weapon=k;save();if(screen==='arming')config(chosenMode,true);else armory()}}
 if(id.startsWith('buy')){let k=+id.slice(-1),fee=talents[k][2];if(cash()>=fee&&!meta.up.includes(k)){meta.spent+=fee;meta.up.push(k);sfx('coin');save();forge()}}
 if(id.startsWith('trade')){
 let k=id.slice(5),option=({H:'heal',W:'weapon',P:'pass'})[k]??Number(k);
 if(!E.trade(g,option)){$('#notice').textContent='无法领取，请检查生命、余额和背包空间。';return}
 sfx('coin');advance()
 }
 if(id==='pack')pack();
 if(id==='alt'){g.altWeapon=!g.altWeapon;save();pack()}
 if(id.startsWith('target'))use(+id.slice(6,-1),id.slice(-1));
 if(id.startsWith('use'))use(+id.slice(-1))
}
function use(k,dir){
 const id=g.bag[k];
 if(id>=7&&!dir){
  const choices=(id===8?['x']:E.dirs).map(d=>{
   const copy=E.copy(g),r=E.applyItem(copy,k,true,d);
   if(!r)return '';
   const label={u:'向上',l:'向左',d:'向下',r:'向右',x:'四周'}[d];
   return btn('target'+k+d,label+' · 确认使用<small>击杀 '+(copy.kills-g.kills)+'　预计损血 '+r.loss+'　'+(id===10?'免费':'1 回合')+'</small>','choice')
  }).join('');
  modal('target',E.items[id][0],'<p>'+E.items[id][1]+'</p>'+(choices||'<p>当前没有可用目标，未消耗道具。</p>')+btn('pack','取消，返回行囊','secondary'));return
 }
 if(fx||g.phase!=='play'){if($('#notice'))$('#notice').textContent='战斗中才能使用';return}
 let old=E.copy(g),r=E.applyItem(g,k,true,dir);if(!r){if($('#notice'))$('#notice').textContent='当前没有合适的目标或效果已生效。';else notify('当前无法使用，打开行囊查看详情');return}
 close();sfx('coin');commit(old,r)
}
$('#home').onclick=e=>{let id=e.target.closest('button')?.dataset.do;if(!id)return;sfx('tap');if(id==='help')help();else menuAction(id)};
$('#pack').innerHTML=sprite('i',1);$('#pack').onclick=()=>{if(!fx)pack()};
$('#loadout').onclick=e=>{if(fx)return;let el=e.target.closest('button');if(el)pack()};

let ac,noise,master;
const mixer=()=>typeof Mix!=='undefined'&&Mix.update(meta,g,screen,onTitle);
function initSound(){
 if(!meta.mute&&typeof Mix!=='undefined')Mix.init();
 if(meta.mute)return;
 try{if(!ac){
 ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=meta.vol/100;let limit=ac.createDynamicsCompressor();limit.threshold.value=-12;limit.ratio.value=7;master.connect(limit);limit.connect(ac.destination);
 noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);let z=noise.getChannelData(0);for(let i=0;i<z.length;i++)z[i]=Math.random()*2-1;
 }if(ac.state==='suspended')ac.resume().catch(()=>{})}catch{}
}
function pulse(f,to,dur,gain,delay=0,n=false){
 if(!ac||meta.mute||document.hidden||!master)return;
 let t=ac.currentTime+delay,s=n?ac.createBufferSource():ac.createOscillator(),amp=ac.createGain(),param;
 if(n){s.buffer=noise;let fl=ac.createBiquadFilter();fl.type='lowpass';s.connect(fl);fl.connect(amp);param=fl.frequency}else{s.connect(amp);param=s.frequency}
 param.setValueAtTime(f,t);param.exponentialRampToValueAtTime(to,t+dur);
 amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(gain,t+.007);amp.gain.exponentialRampToValueAtTime(.0001,t+dur);
 amp.connect(master);s.start(t);s.stop(t+dur+.02)
}
function enemyVoice(kind){
 const freq={j:180,k:870,r:1180,n:370,d:98,e:608,h:740,a:224,z:110,s:900,b:[180,92,1160,413,564][g.bossId??g.zone]}[kind];
 if(freq){pulse(freq,freq*.55,.22,.12);pulse(freq*1.5,freq*.77,.29,.08,.045)}
}
function sfx(k){
 if(!meta.mute&&typeof Mix!=='undefined')Mix.fx(k);
 if(meta.mute||!ac)return;
 let hit=(freq,vol=.35,del=0)=>{pulse(freq,32,.28,vol,del);pulse(3200,90,.23,vol*.9,del,true)},clang=(f,v=.09,del=0)=>{pulse(f,f*.93,.24,v,del);pulse(f*1.63,f*1.51,.19,v*.6,del)};
 switch(k){
 case 'kick':pulse(1900,260,.08,.26,0,true);hit(178,.65,.05);clang(770,.13,.05);clang(1870,.08,.06);break;
 case 'walk':pulse(790,90,.14,.22,0,true);pulse(110,48,.09,.15);break;
 case 'fly':pulse(240,2000,.15,.16,0,true);break;
 case 'crash':hit(118,.5);pulse(2800,650,.43,.22,.035,true);break;
 case 'spike':clang(2370,.12);clang(1370,.12,.03);hit(145,.25);break;
 case 'blast':hit(95,.7);pulse(4000,80,.77,.69,0,true);pulse(70,24,.78,.45,.02);pulse(1100,80,.5,.28,.12,true);break;
 case 'break':for(let i=0;i<6;i++)pulse(500+Math.random()*2400,280,.17,.19,i*.042,true);break;
 case 'hit':hit(120);break;
 case 'attack':pulse(320,3200,.17,.31,0,true);break;
 case 'coin':clang(1920,.08);clang(2400,.07,.03);break;
 case 'open':pulse(450,90,.6,.4,0,true);clang(350,.14,.1);break;
 case 'lost':pulse(118,28,1,.33);pulse(2500,50,.8,.24,0,true);break;
 case 'wait':clang(430,.045);break;
 default:pulse(1200,540,.06,.09)
 }}

function notify(s,ms=2400){message=s;until=performance.now()+ms;hint()}
function toast(s){let p=$('#pop');p.textContent=s;p.className='';void p.offsetWidth;p.className='show'}
const bossTips=['避锤后贴身踢击','踢桶撞阀或诱敌撞墙','让它撞柱碎甲','踢灭亮灯破盾','转镜反射光束'];
function hint(){
 let t='',b=E.foes(g).find(q=>q.k==='b');
 if(!storage)t='存储不可用，进度仅在当前页面保留';
 else if(preview)t=preview.text;
 else if(fx?.replay)t='关键一脚 · 回放中';
 else if(g.phase==='clear')t='房间清空　旧币 +'+g.earned+(g.camp?'　'+g.camp.kind:'');
 else if(g.phase==='lost')t='倒在了'+E.label(g);
 else if(g.phase==='won')t='封炉已破，长夜将尽';
 else if(performance.now()<until)t=message;
 else if(!g.local&&g.intro&&!g.room)t='向右踢腐尸，让它落在地刺上';
 else if(g.freeze)t='停时生效 · 本次敌人暂停行动';
 else if(E.foes(g).some(e=>E.blocks(g,e)))t='金盾会挡踢 · 侧移后有 3 回合反击';
 else if(E.foes(g).some(e=>E.guardWait(g,e)&&E.near(e,g.units[0])===1))t='铁卫已放下盾牌 · 贴身可以踢击';
 else if(E.foes(g).some(e=>E.guardWait(g,e)===3))t='铁卫已放下盾牌 · 3 回合内不会格挡';
 else if(b)t=b.open?'弱点暴露 · 还可行动 '+b.open+' 次':practice&&!g.local?'向右踢桶撞阀 · 也可以诱敌撞墙':(b.act.skill||'即将攻击')+' · '+bossTips[g.bossId??g.zone];
 else if(E.foes(g).some(e=>e.act.skill)){let m=E.foes(g).find(e=>e.act.skill);t=E.names[m.k]+' · '+m.act.skill+'　长按预览后果'}
 else if(E.foes(g).some(e=>e.act.type==='hit'))t='红色斜纹即将受击，也能伤到敌人';
 else if(g.mode)t=['地刺点燃相邻桶 · 长按预览','岩浆也会灼伤敌人','踩冰会多滑一格','绿色毒沼会造成伤害','紫色裂隙成对传送'][g.zone];else t=['点相邻格行动，长按可预览','借斧兵的刀，砍向它的同伴','让怪物挡在你和弩手之间','铁棺卫只能被踢退一格','远离爆炸，火药桶能连环引爆','穿过前哨，前方就是封炉祭坛'][g.room];
 if($('#hint').textContent!==t){
 $('#hint').textContent=t;
 $('#hint').dataset.state=preview?(t.includes('安全')?'ready':'warn'):b?.open||g.phase==='clear'?'ready':E.foes(g).some(u=>u.act?.type==='hit')?'warn':''
 }
}
function hud(){
 mixer();
 document.body.classList.toggle('left',!!meta.left);soundIcon();
 document.body.dataset.zone=String(g.zone);
 $('#floor').textContent=['轻松','标准','险境'][g.diff]+' · '+String(g.room+1).padStart(2,'0')+' / '+['07','20','∞'][g.mode];
 $('#loadout').innerHTML='<button class="chip" title="'+E.weapons[g.weapon][0]+' · 打开行囊">'+sprite('w',g.weapon)+'</button>'+g.bag.map(k=>'<button title="'+E.items[k][0]+'" class="chip">'+sprite('i',k)+'</button>').join('');
 $('#pack').innerHTML=sprite('w',g.weapon);
 $('#title').textContent=E.label(g);$('#money').textContent=g.coins;$('#turn').textContent=g.turn+' 步';
 $('#hearts').innerHTML=Array.from({length:g.max},(_,i)=>'<svg viewBox="0 0 16 15" style="stroke:none" shape-rendering="crispEdges"><path fill="#100e1b" d="M2 1h5v2h2V1h5v2h2v6h-2v2h-2v2h-2v2H6v-2H4v-2H2V9H0V3h2Z"/><path fill="'+(i<g.hp?'#a32437':'#3e4152')+'" d="M2 2h4v1h1v1h2V3h1V2h4v2h1v4h-2v2h-2v2H9v2H7v-2H5v-2H3V8H1V4h1Z"/>'+(i<g.hp?'<path fill="#f54646" d="M2 3h4v2h4V3h4v4h-2v2h-2v2H6V9H4V7H2Z"/><path fill="#ffbf90" d="M3 4h3v1H4v2H3Z"/>':'')+'</svg>').join('');
 $('#hearts').ariaLabel='生命 '+g.hp+'/'+g.max;$('#shield').textContent=g.shield||g.armor||g.used.guard?'盾 +'+(g.shield+Number(!!g.armor)+Number(!!g.used.guard)):'';
 $('#belt').innerHTML=g.relics.map(k=>'<button data-relic="'+k+'" title="'+E.relics[k][0]+'" class="chip '+(g.used[k]?'used':'')+'">'+sprite('r',k)+'</button>').join('');
 $('#go').style.display=g.phase==='clear'&&!fx?'block':'none';$('#go').textContent=g.camp?g.camp.kind+'  ›':g.choices.length?'挑选遗物  ›':(g.mode?(g.room+2)%5===0:g.room===5)?'迎战首领  ›':'下一间  ›';hint()
}
function reset(tutorial=false,mode=g?.mode||0){
 onTitle=false;$('#home').hidden=true;hot=true;lastRoom=-1;
 g=E.create(mode,Math.floor(Math.random()*4294967296),meta.weapon,meta.up.slice(),level,tutorial);
 if(!mode){meta.started=true;if(!tutorial&&g.route[0][0]===meta.opening){g.route[0][0]=3-meta.opening;E.loadRoom(g)}meta.opening=g.route[0][0]}
 if(meta.early>=2&&meta.assist)g.armor=true;
 if(mode===2)meta.endless=Math.max(1,meta.endless);best=null;fx=null;until=0;close();save();hud();sfx('open')
}
const pos=n=>n*32;
let bg=document.createElement('canvas'),lastRoom=-1;bg.width=bg.height=256;
function marks(c,fill,edge,pattern=false){
 let x=pos(c.x)-15,y=pos(c.y)-15;pt(x,y,30,30,fill);
 if(pattern)for(let a=1;a<29;a++)for(let b=1;b<29;b++)if((a+b)%7<2)pt(x+a,y+b,1,1,'#ff562e47');
 for(let a of [0,1])for(let b of [0,1]){pt(x+a*24,y+b*29,6,1,edge);pt(x+a*29,y+b*24,1,6,edge)}
}
function draw(t){
 let sceneBase=fx?.old||g,room=sceneBase.room,n=sceneBase.n,sz=(n+1)*32;if(lastRoom!==room||bg.width!==sz){cv.width=cv.height=bg.width=bg.height=sz;makeArt(bg.getContext('2d')).floor(room,n,sceneBase.zone);lastRoom=room}
 let seq=fx,el=seq?t-seq.start:0,scene=seq?seq.old:g;
 let shake=0,show=seq?seq.actions.filter(a=>a.t<=el):[];
 for(let a of show){if(!a.played){a.played=true;if(a.type==='hurt'){if(!a.id)sfx('hit')}else if(a.type!=='walk'||a.id===0)sfx(a.type);if(a.type==='attack'&&a.kind)enemyVoice(a.kind)}
 if(!meta.quiet&&!meta.noShake&&el-a.t<80&&['blast','crash','kick','attack'].includes(a.type))shake=a.type==='blast'?2:1}
 ctx.save();if(shake)ctx.translate(Math.round(Math.sin(t)*shake),Math.round(Math.cos(t)*shake));
 ctx.drawImage(bg,0,0);A.flames(meta.quiet?0:t,!seq&&g.phase==='clear',scene.zone);
 for(let a of scene.tiles){
 if(show.some(e=>e.type==='break'&&e.id===a.id))continue;
 ctx.save();ctx.translate(pos(a.x),pos(a.y));A.terrain(a,meta.quiet?0:t);ctx.restore()
 }
 let p=scene.units[0];if(!meta.quiet&&scene.zone){
 for(let i=0;i<18;i++){let x=19+((i*73+Math.sin(i+t*.001)*6)%(sz-38)),y=20+((t*.012+i*71)%(sz-40));pt(x,scene.zone===2?y:sz-y,i%3?1:2,2,['','#ffb969a1','#adf3ffe0','#d0ff7590','#db83ffa3'][scene.zone])}
 }
 if(!seq&&g.phase==='play'){
 for(let d of E.dirs){let q=E.add(p,d);if(E.pull(g,d))marks(E.add(p,d,2),'#dcab3633','#ffd867');if(!E.wall(scene,q))marks(q,'#9affee0d','#8bd2c999')}
 for(let u of E.foes(scene)){
 let a=u.act;if(a.type==='hit'||a.type==='aim')for(let c of a.cells)marks(c,a.type==='hit'?'#ef341744':'#f6a92d26','#ff8660',true);
 if(a.type==='walk'){let x=pos(u.x),y=pos(u.y),[dx,dy]=E.D[a.d];dx=a.cells[0].x-u.x;dy=a.cells[0].y-u.y;
 for(let j=-2;j<=2;j++)pt(x+dx*(14-Math.abs(j))+dy*j,y+dy*(14-Math.abs(j))+dx*j,1,1,'#c3b2a9')}
 }
 if(preview)for(let e of preview.events){if(e.type==='blast')for(let x=e.x-1;x<=e.x+1;x++)for(let y=e.y-1;y<=e.y+1;y++)if(E.inside({x,y},g.n))marks({x,y},'#f7781d45','#ffa745',true);
 if(e.type==='fly'||e.type==='walk'&&!e.id){marks({x:e.tx,y:e.ty},'#43ffdb42','#acfff3');line(pos(e.x),pos(e.y),pos(e.tx),pos(e.ty),'#93ece0',2)}}
 if(!g.local&&g.room===0&&g.intro){
 marks({x:3,y:4},'#ffa52820','#ffcc58');let y=107+Math.round(Math.sin(t*.005)*2);
 for(let i=0;i<5;i++)pt(91+i,y+i,11-2*i,1,'#ffd577');glow(96,y,11,'#ffb92244');
 }
 }
 for(let u of scene.units){
 let x=pos(u.x),y=pos(u.y),kick=0,face=u.face,dead=false,flash=false;
 for(let e of show){if(e.id!==u.id)continue;let age=el-e.t;
 if(e.type==='walk'||e.type==='fly'){let h=Math.min(1,age/e.dur);if(e.type==="fly"&&!meta.quiet)h=Math.min(1,Math.max(0,(age-42)/Math.max(1,e.dur-42)));x=pos(e.x+(e.tx-e.x)*h);y=pos(e.y+(e.ty-e.y)*h)-(e.type==='fly'?Math.sin(h*Math.PI)*6:0)}
 if(e.type==='kick'&&age<170){face=Math.sign(e.tx-e.x)||face;let f=Math.sin(Math.PI*age/170);x+=f*(e.tx-e.x)*7;y+=f*(e.ty-e.y)*7;kick=Math.round(7*f)}
 if(e.type==='hurt'){if(e.dead&&age>75&&!seq.actions.some(a=>a.id===u.id&&a.type==='fly'&&a.t+a.dur>el))dead=true;flash=age<75}
 if(u.k==='o'&&e.type==='blast')dead=true;
 }
 if(dead||u.hp<=0)continue;
 ctx.save();ctx.translate(Math.round(x),Math.round(y));
 pt(-10,8,20,5,'#090d1799');pt(-8,7,16,7,'#090d1788');
 if(u.k==='p'){glow(0,-1,22,'#62f7ed33');pt(-9,13,18,1,'#88f9e7');pt(-7,14,14,1,'#2c9f98')}
 if(flash&&!meta.quiet)ctx.globalAlpha=.5;
 A.actor(u,meta.quiet?0:t,meta.skin,kick,face,E.guardWait(scene,u)>0,scene.bossId??scene.zone);ctx.filter='none';ctx.globalAlpha=1;
 if(!seq&&u.k!=='p'&&u.k!=='o'&&g.phase==='play'){
 let n=u.hp,top=u.k==='b'?12:-15,w=n>7?2:4;pt(-n*w/2-1,top,w*n+1,4,'#0e0f19');for(let i=0;i<n;i++)pt(-n*w/2+w*i,top+1,w-1,2,u.open?'#ffe165':'#ff6851');
 let turns=E.guardWait(g,u);
 if(turns){
 pt(-10,10,20,5,'#081420');
 for(let i=0;i<3;i++)pt(-8+6*i,11,4,3,i<turns?'#74fadd':'#314459');
 }
 if(E.blocks(g,u)){
 let dx=E.D[u.act.d][0],dy=E.D[u.act.d][1];
 for(let i=-9;i<=9;i++){let reach=13-Math.floor(Math.abs(i)/4);pt(dx*reach+dy*i,dy*reach+dx*i,2,2,'#ffda51')}
 glow(0,0,17,'#ffbc182c')
 }
 if(u.act.type==='hit'||u.act.type==='aim'){pt(10,-14,4,9,'#24151a');pt(11,-13,2,4,'#ffb36b');pt(11,-8,2,2,'#ffb36b')}
 }
 ctx.restore()
 }
 for(let e of show){
 let age=el-e.t,h=age/340;if(h>1)continue;
 if(e.type==='kick'&&age>45&&age<170&&!meta.quiet){let dx=Math.sign(e.tx-e.x),dy=Math.sign(e.ty-e.y),f=(age-45)/125;ctx.globalAlpha=1-f;for(let j=-2;j<=2;j++){let l=12-Math.abs(j)*3,x=pos(e.x)+dx*(8+12*f)+dy*j*3,y=pos(e.y)+dy*(8+12*f)+dx*j*3;line(x,y,x+l*dx,y+l*dy,j?'#ffc961':'#fffddf',2)}ctx.globalAlpha=1}if(e.type==='attack'&&h<.4)for(let c of e.cells)marks(c,'#ff93256b','#ffdc85');
 if(e.type==='hurt'){if(meta.quiet)continue;
 if(e.dead){
 const victim=scene.units.find(u=>u.id===e.id);
 const end=seq.actions.find(a=>a.type==='fly'&&a.id===e.id);
 const x=pos(end?.tx??e.x),y=pos(end?.ty??e.y),kind=victim?.k||'z';
 const ink={j:'#f9a544',r:'#99efff',n:'#b9fc7f',k:'#d5c29a',e:'#be9eff',d:'#b9916e',b:'#fff1ba'}[kind]||'#bd5347';
 ctx.globalAlpha=1-h;
 for(let j=0;j<(kind==='b'?32:12);j++){let a=j*2.4,r=4+(12+j%8)*h;pt(Math.round(x+Math.cos(a)*r),Math.round(y+Math.sin(a)*r-10*h),2+j%2,2,j%3?ink:'#f5e6c8')}
 ctx.globalAlpha=1}
 ctx.font='bold 10px monospace';ctx.lineWidth=2;ctx.strokeStyle='#190f14';ctx.strokeText('-'+e.n,pos(e.x)-6,pos(e.y)-7-h*13);ctx.fillStyle=e.id?'#ffe6ac':'#ff674a';ctx.fillText('-'+e.n,pos(e.x)-6,pos(e.y)-7-h*13)}
 if(['blast','crash','kick','spike','break'].includes(e.type)){
 let fire=e.type==='blast',x=pos(e.type==='kick'?e.tx:e.x),y=pos(e.type==='kick'?e.ty:e.y);
 if(fire&&h<.6){glow(x,y,55,'#ff8c1577');if(!meta.quiet)disk(x,y,Math.round(20*(1-h*1.6)),'#ffe17a')}
 ctx.globalAlpha=1-h;for(let j=0;j<(meta.quiet?4:fire?46:17);j++){let a=j*2.4,r=(fire?60:24)*h*(.5+.5*Math.sin(j*12));pt(x+Math.cos(a)*r,y+Math.sin(a)*r+8*h*h,1+j%3,2,j%2?'#fff9ac':'#ff772a')}ctx.globalAlpha=1
 }}
 ctx.restore();
 if(seq&&el>=seq.end){fx=null;hud();if(seq.replay){finish();return}if(seq.result.chain>=2)toast(seq.result.chain===2?'双　杀':seq.result.chain+' 连 杀');
 if(g.phase==='clear')sfx('coin');if(['won','lost'].includes(g.phase)){if(g.phase==='won')Mix.fx('won');sfx(g.phase==='lost'?'lost':'open');finish()}}
}
function loop(t){
 let dt=t-last;last=t;if(!screen&&!document.hidden){if(g.phase==='play'&&dt<500)g.elapsed+=dt;time+=dt;draw(time);hint()}
 requestAnimationFrame(loop)
}
function animate(old,result,replay=false){
 let actions=[],cursor=0;
 for(let e of result.events){
 let dur=({kick:92,fly:148,walk:e.id?65:115,wait:75,spike:69,crash:66,attack:83,blast:106})[e.type]||0;
 actions.push({...e,t:cursor,dur});cursor+=dur}
 let rate=Math.min(1,780/(cursor||1));for(let a of actions){a.t*=rate;a.dur*=rate}
 fx={start:time,actions,old,result,replay,end:cursor*rate+(cursor>170?115:28)};$('#go').style.display='none'
}
function move(d){
 if(fx||screen||g.phase!=='play')return;
 preview=null;let old=E.copy(g),res=E.step(g,d);if(!res){notify('前方有阻挡',900);return}
 commit(old,res)
}
function commit(old,res){
 if(practice){if(res.notes.length)notify(res.notes.join(' · '));animate(old,res);return}
 let before=meta.total;meta.total+=res.earned;g.income=(g.income||old.coins)+res.earned;meta.barrels+=g.blasts-old.blasts;
 meta.hooked+=(g.hooked||0)-(old.hooked||0);meta.triples+=(g.triples||0)-(old.triples||0);
 if(['clear','won'].includes(g.phase)&&E.isBoss(g)&&!meta.lords.includes(g.bossId??g.zone)){meta.lords.push(g.bossId??g.zone);if(meta.lords.length===5)toast('解锁 · 断冠骑士')}
 if(res.chain>=2)meta.doubles++;
 if(['clear','won'].includes(g.phase)){meta.cleared++;if(E.isBoss(g)&&!g.taken)meta.flawless=true}
 if(g.phase==='won'&&g.hp===1)meta.lastStand=true;
 meta.record=Math.max(meta.record,g.combo);
 if(res.events.length&&(!best||res.chain>best.result.chain||res.chain===best.result.chain&&res.events.length>best.result.events.length))best={old,result:res};
 if(g.phase==='lost'||g.phase==='won'){
 meta.plays++;meta.early=g.room<2?meta.early+1:0;
 if(g.phase==='won'){meta.wins++;meta.fast=Math.min(meta.fast||Infinity,g.elapsed);meta.steps=Math.min(meta.steps||Infinity,g.turn)}
 }
 if(res.notes.length)notify(res.notes.join(' · '),1500);else until=0;
 price.forEach((v,i)=>{if(v>before&&v<=meta.total)toast('解锁 · '+skins[i])});
 unlock();save();animate(old,res)
}
let pending=null;
function advance(i,ready=false){
 if(fx||g.phase!=='clear')return;
 if(g.camp){camp();return}if(g.choices.length&&i===undefined){pick();return}
 if(!ready&&g.mode===1&&g.room===13){
 pending={i};
 modal('fork','第十五层 · 选择路线','<p class="center small">选择后进入首领战，第十六层重新汇合。</p>'+
 goods('boss',2,'冰墓 · 霜铠守望者','侧移诱敌撞柱 · 滑行与破甲','route:ice','冰墓')+
 goods('boss',3,'骨殿 · 枯骨王','踢灭骨灯 · 拆解护盾','route:bone','骨殿')+btn('back','重新考虑','secondary'));return
 }
 if(!ready&&g.mode===2&&(g.room+1)%5===0){
 pending={i};modal('fork','深渊契约','<p class="center small">仅影响接下来五层，旧契约自动解除。</p>'+
 btn('route:','常规 · 保留地形')+btn('route:narrow','窄巷 · 少一名敌人，更多障碍','secondary')+btn('route:barrel','火药库 · 岩柱替换为火药桶','secondary'));return
 }
 if(!E.next(g,i))return;if(i==='pass')g.income=(g.income??g.coins-2)+2;
 meta.depth=Math.max(meta.depth,g.room+1);if(g.mode===2)meta.endless=Math.max(meta.endless,g.room+1);unlock();
 if(E.isBoss(g))toast(bossTitle());
 if(Number.isInteger(i)&&!meta.seen.includes(i))meta.seen.push(i);
 until=0;save();close();hud();sfx('open')
}
let focusFrom;
function close(){screen='';$('.shade').hidden=true;$('.dialog').innerHTML='';last=performance.now();hud();if(focusFrom?.isConnected)focusFrom.focus({preventScroll:true});focusFrom=null}
function btn(id,text,cls='primary'){return '<button class="'+cls+'" data-do="'+id+'">'+text+'</button>'}
function modal(id,title,body){
 if($('.shade').hidden)focusFrom=document.activeElement;clearHold();screen=id;$('.shade').hidden=false;$('.dialog').innerHTML='<h2>'+title+'</h2>'+body;$('.dialog').scrollTop=0;$('.dialog').dataset.screen=id;$('.dialog').tabIndex=-1;$('.dialog').focus({preventScroll:true});mixer()
}
function resume(){if(screen==='fork'&&pending){const p=pending;pending=null;if(g.mode===2){advance(p.i);return}}if(onTitle){home();return}
 if(g.phase==='lost'||g.phase==='won'){finish();return}close()
}
function pick(){modal('pick','选一件遗物','<p class="center small">此局生效 · 进入'+(g.mode?'第 '+(g.room+2)+' 层':E.rooms[g.room+1])+'</p>'+g.choices.map((k,i)=>btn('pick'+k,sprite('r',k)+'　'+E.relics[k][0]+'<small>'+E.relics[k][1]+'</small>','choice')).join('')+(g.choices.length<3?btn('skipGift','换取 2 枚局内旧币','secondary'):'')+btn('back','再看看棋盘','secondary').replace('class="','style="margin-top:16px" class="'))}
function clock(ms){return Math.floor(ms/60000)+'分'+String(Math.floor(ms/1000)%60).padStart(2,'0')+'秒'}
function finish(){
 if(practice){modal('end',g.phase==='won'?'炉阀破碎 · 演练成功':'演练结束','<p class="center">本次用时 '+g.turn+' 步 · 不影响正式进度</p>'+btn('sample','再次练习')+btn('home','返回营地','secondary'));return}
 let won=g.phase==='won',n=price.findIndex(v=>v>meta.total);
 modal('end',won?'凯旋 · '+E.modes[g.mode]:'止步 · 第 '+(g.room+1)+' 层',
 '<div class="center">'+(won?'封炉熄灭，石门外传来风声。':'致命伤 · '+(g.reason==='b'?bossTitle():causes[g.reason]||E.names[g.reason]||'地牢机关'))+'</div><div class="tally">'+g.kills+' 击杀　'+g.combo+' 连杀　+'+(g.income??g.coins)+' 旧币</div><p class="center small">本局花费 '+((g.income??g.coins)-g.coins)+' · 余额 '+g.coins+'</p><p class="center">'+g.turn+' 步　·　'+clock(g.elapsed)+'</p><p class="center small">累计 '+meta.total+' 枚旧币　'+(n<0?(meta.lords.length===5?'外观已集齐':'断冠骑士 · 首领 '+meta.lords.length+'/5'):'距「'+skins[n]+'」还差 '+(price[n]-meta.total)+' 枚')+'</p>'+
 (meta.early>=2?'<label><input type="checkbox" id="assist" '+(meta.assist?'checked':'')+'> 加固护甲 · 下局抵消一次伤害</label>':'')+
 btn('restart','再来一局')+btn('home','返回营地')+'<div class="row">'+(best?btn('replay','回放关键一脚','secondary'):'')+btn('skin','外观与记录','secondary')+'</div>')
}
function wardrobe(){modal('skin','骑士行囊','<p class="center small">累计旧币 '+meta.total+'　通关 '+meta.wins+' / '+meta.plays+'　最高 '+meta.record+' 连杀<br>已见遗物 '+meta.seen.length+' 件'+(meta.fast?'<br>最快通关 '+clock(meta.fast)+'　最少 '+meta.steps+' 步':'')+'</p>'+[...skins,'断冠骑士'].map((s,i)=>'<button class="choice" data-do="wear'+i+'" '+((i===4?meta.lords.length<5:meta.total<price[i])?'disabled style="opacity:.55"':'')+'>'+s+'　<small style="display:inline">'+(i===meta.skin?'已装备':i===4&&meta.lords.length<5?'击败五位首领 · '+meta.lords.length+'/5':meta.total<price[i]?price[i]+' 枚旧币解锁':'可装备')+'</small></button>').join('')+btn('back','返回游戏'))}
function pause(){
 modal('pause','暂停 · '+E.label(g)+(g.mod==='barrel'?' · 火药库':g.mod==='narrow'?' · 窄巷':''),'<div class="center small">'+(practice?'练习局不计入存档':storage?'本机进度已保存':'存储不可用，请勿刷新')+'　·　'+clock(g.elapsed)+'</div>'+
 '<div class="row"><label for="vol">音效</label><input id="vol" type="range" min="0" max="100" value="'+meta.vol+'"></div><div class="row"><label for="music">音乐</label><input id="music" type="range" min="0" max="100" value="'+meta.music+'"></div><div class="row"><label for="ambient">环境</label><input id="ambient" type="range" min="0" max="100" value="'+meta.ambient+'"></div><div class="row"><label><input type="checkbox" id="noShake" '+(meta.noShake?'checked':'')+'> 关闭震屏</label></div><div class="row"><label><input id="quiet" type="checkbox" '+(meta.quiet?'checked':'')+'> 减少动态效果</label><label><input id="left" type="checkbox" '+(meta.left?'checked':'')+'> 左手模式</label></div>'+
 '<div class="row">'+btn('skin','外观与记录','secondary')+btn('help','玩法图鉴','secondary')+'</div><div class="row">'+btn('confirm','重新开局','secondary')+btn('teach','重玩教学','secondary')+'</div>'+btn('back','继续游戏')+btn('home',practice?'退出练习':'保存并返回营地'))
}
const guides={
 z:'贴身抓击。踢向墙角或地刺。',a:'正面横扫，侧移诱发友伤。',s:'直线射击，让怪物替你挡箭。',h:'金弧挡正面踢击，盾击后三回合可反击。',
 j:'点燃火药桶，及时踢开或用熄火砂。',k:'直线拉动目标，诱导敌人踏刺。',r:'沿预告冲撞，侧移引它撞墙。',n:'复活残骸，抢占残骸格打断。',d:'放置腐木，踢碎障碍打开通路。',e:'借裂隙交换位置，抢先占住目标。'
};
const bookCards=()=>'<h3>五位首领</h3>'+E.lords.map((n,i)=>goods('boss',i,n,bossTips[i]+['。残血时避开十字重锤。','。桶耗尽也能靠墙破甲。','。小心折返的冰枪。','。优先攻击亮起的骨灯。','。观察镜面与下一束射线。'][i])).join('')+'<h3>十种敌人</h3>'+Object.keys(guides).map(k=>goods('mob',k,E.names[k],guides[k])).join('');
function help(){modal('book','地牢手册',(onTitle?btn('sample','体验焚炉暴君 · 不覆盖存档'):'')+bookCards()+'<h3>标准与险境</h3><p>铁棺卫面前的金弧表示它会格挡正面踢击。盾击后，脚下的青色短条表示还有几回合不能格挡。第一回合它会休整，后两回合能移动和普通攻击。斧兵也能打到正前方第二格，后期一击扣两颗心。</p><p>远征和无尽的首领有护卫，击破首领即可过关。弱点暴露时每脚基础伤害两点。补给点原地治疗一点，治疗药剂仍能恢复两点。轻松模式沿用旧版节奏。</p><h3>深渊远征</h3><p>远征共 20 层，无尽模式没有终点。每 5 层一场首领战。打开右侧行囊或顶部武器图标使用道具。道具的回合消耗可在行囊查看。第 14 层结束后可选冰墓或骨殿。沿途的商店只花局内旧币。成就解锁开局武器，营地锻造永久提升能力。</p><h3>行动</h3><p>点相邻格或按方向键走一步。遇到敌人就踹飞两格，自己留在原地。按空格或沙漏等待。长按方向或相邻格预览，松手取消。电脑也可按住 Shift 加方向键。</p><h3>活下来</h3><p>红色斜纹是攻击预告。踢走怪物可打断它，躲开也能让它伤到同伴。每回合最多损失两颗心。</p><h3>制造连锁</h3><p>撞墙和撞怪都能追加伤害。地刺能点燃相邻的桶，桶碰到障碍会爆炸，波及周围八格。金色裂墙藏着两枚旧币。</p><h3>敌人</h3><p>腐尸贴身抓击。斧兵横扫三格。弩箭会被前方物体拦截。铁棺卫只能被踢退一格。铸刑官落锤后才会露出炉心。</p><p class="small">第 2、4、6 室后选择遗物。清空六室，击倒铸刑官。旧币自动解锁外观。点击远处的怪物或机关查看详情。</p>'+btn('back','知道了'))}
$('.dialog').onclick=e=>{
 let id=e.target.closest('button')?.dataset.do;if(!id)return;sfx('tap');
 menuAction(id);if(id==='back')resume();if(id==='help')help();if(id==='skin')wardrobe();
 if(id.startsWith('wear')){meta.skin=+id.slice(4);save();wardrobe()}
 if(id.startsWith('pick'))advance(+id.slice(4));if(id==='skipGift')advance('pass');
 if(id==='replay'&&best){close();animate(best.old,best.result,true)}
 if(practice&&(id==='confirm'||id==='teach')){menuAction('sample');return}
 if(id==='confirm'||id==='teach')modal('confirm','结束当前冒险？','<p>已经获得的旧币和外观会保留。当前房间进度将被覆盖。</p><div class="row">'+btn('back','取消','secondary')+btn(id==='teach'?'tutorial':'restart','确认开始')+'</div>');
 if(id==='tutorial'||id==='restart'){level=g.diff;reset(id==='tutorial',id==='tutorial'?0:g.mode)}
};
$('.dialog').oninput=e=>{let el=e.target;meta[el.id]=el.type==='checkbox'?el.checked:+el.value;if(master)master.gain.value=meta.mute?0:meta.vol/100;mixer();save()};
$('#go').onclick=()=>advance();$('#pause').onclick=()=>{if(!fx){save();pause()}};$('#book').onclick=()=>{if(!fx)help()};
$('#sound').onclick=()=>{meta.mute=!meta.mute;if(!meta.mute)initSound();if(master)master.gain.value=meta.mute?0:meta.vol/100;soundIcon();mixer();sfx('coin');save();notify(meta.mute?'已静音':'音效已开启',1000)};
$('#belt').onclick=e=>{let k=e.target.closest('button')?.dataset.relic;if(k!==undefined&&!fx)modal('relic',E.relics[k][0],'<p>'+E.relics[k][1]+'</p>'+(g.used[k]?'<p class="small">本房已触发</p>':'')+btn('back','返回'))};
function clearHold(){if(held)clearTimeout(held.timer);held=null;preview=null;hint()}
function inspect(d){
 let sim=E.copy(g),r=E.step(sim,d);if(!r){notify('前方有阻挡');return}
 let n=sim.kills-g.kills;preview={events:r.events.filter(e=>e.type!=='walk'||!e.id),text:'预览 · '+(r.notes.some(t=>t.includes('挡下'))?'此踢会被挡　':'')+(n?'击杀 '+n+'　':'')+(r.loss?'失去 '+r.loss+' 点生命':'本回合安全')+' · 松开取消'};hint()
}
function press(e){
 if(fx||screen||held||!e.isPrimary||e.button!==0)return;
 let d=e.currentTarget.dataset.d,q;
 if(!d){let rect=cv.getBoundingClientRect();q={x:Math.floor((e.clientX-rect.left)*(g.n+1)/rect.width+.5),y:Math.floor((e.clientY-rect.top)*(g.n+1)/rect.height+.5)};
 if(!E.inside(q,g.n))return;d=E.dirs.find(d=>E.eq(E.add(g.units[0],d),q)||(E.pull(g,d)&&E.eq(E.add(g.units[0],d,2),q)))}
 if(g.phase!=='play')return;
 e.currentTarget.setPointerCapture(e.pointerId);
 held={d,q,x:e.clientX,y:e.clientY,id:e.pointerId,peek:false};
 if(d)held.timer=setTimeout(()=>{if(held){held.peek=true;inspect(d)}},230)
}
function release(e){
 if(!held||held.id!==e.pointerId)return;
 let {peek,d,q}=held;clearHold();if(peek)return;
 if(d)move(d);else if(q){
 let u=E.at(g,q)||E.tile(g,q);if(u)notify((u.k==='b'?bossTitle():E.names[u.k])+' · '+(E.terrain[u.k]?.[1]||({g:'把桶踢入炉阀',q:'踢击镜柱折射光线',l:'踢两次熄灭骨灯',y:'占住残骸阻止复生'})[u.k]||{p:'点身旁的格子移动或踢击',o:'碰撞爆炸，波及八格',t:'刺伤目标，点燃相邻桶',w:'把怪物踢到墙上',c:'击碎可得 2 枚旧币'}[u.k]||(u.hp+' 生命 · '+(E.guardWait(g,u)?'格挡冷却 '+E.guardWait(g,u)+' 回合':E.blocks(g,u)?'正面格挡':({hit:'即将攻击',rest:'正在休整',walk:'准备移动',aim:'正在蓄力',open:'炉心暴露'})[u.act.type]))),2400);else notify('只能走到相邻的格子',1000)}
}
for(let el of [cv,...document.querySelectorAll('.pad button')]){
 el.onpointerdown=press;el.onpointerup=release;el.onpointercancel=clearHold;el.oncontextmenu=e=>e.preventDefault();
 el.onpointermove=e=>{if(held&&Math.hypot(e.clientX-held.x,e.clientY-held.y)>16)clearHold()}
}
window.addEventListener('pointerdown',initSound,true);
const map={ArrowUp:'u',ArrowDown:'d',ArrowLeft:'l',ArrowRight:'r',KeyW:'u',KeyS:'d',KeyA:'l',KeyD:'r',Space:'x'};
window.addEventListener('keydown',e=>{
 if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;initSound();
 if(screen&&!$('.shade').hidden&&e.code==='Tab'){
 const nodes=[...$('.dialog').querySelectorAll('button:not([disabled]),input')];
 if(e.shiftKey&&(document.activeElement===nodes[0]||!nodes.includes(document.activeElement))){e.preventDefault();nodes.at(-1)?.focus()}
 else if(!e.shiftKey&&document.activeElement===nodes.at(-1)){e.preventDefault();nodes[0]?.focus()}return
 }
 if(e.code==='Escape'){if(screen==='end'||screen==='home')return;if(screen)resume();else if(!fx)pause();return}
 if(screen){if(screen==='pick'&&['1','2','3'].includes(e.key))advance(g.choices[+e.key-1]);return}
 if(fx||held)return;if(e.code==='KeyB'){pack();return}
 if(g.phase==='clear'&&['Enter','Space'].includes(e.code)){e.preventDefault();advance();return}
 let d=map[e.code];if(d){e.preventDefault();if(e.shiftKey&&g.phase==='play')inspect(d);else move(d)}
});
window.onkeyup=()=>{if(!held)preview=null};window.addEventListener('blur',clearHold);
function suspend(){clearHold();save();if(!screen&&g.phase==='play'){fx=null;pause()}if(ac)ac.suspend().catch(()=>{})}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else last=performance.now()});window.addEventListener('pagehide',suspend);
if(!g)g=E.create(0,12,0,[],1,true);
 hot=resumed&&!!meta.active;level=g.diff;hud();draw(0);home();requestAnimationFrame(loop)
})();

