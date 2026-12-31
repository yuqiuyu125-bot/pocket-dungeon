'use strict';
(()=>{
const $=q=>document.querySelector(q),E=Dungeon,cv=$('#board'),ctx=cv.getContext('2d'),A=makeArt(ctx),{pt,line,disk,glow}=A;
const icon=d=>'<svg viewBox="0 0 24 24"><path d="'+d+'"/></svg>',soundIcon=()=>$('#sound').innerHTML=icon('M3 9H7L12 5V19L7 15H3Z '+(meta.mute?'M16 9L22 15M22 9L16 15':'M16 8Q20 12 16 16M19 5Q26 12 19 19'));
$('#pause').innerHTML=icon('M7 5H9V19H7ZM15 5H17V19H15Z');$('#book').innerHTML=icon('M12 6Q8 3 2 5V19Q8 17 12 20Q16 17 22 19V5Q16 3 12 6V20');
for(let [d,col,row,path] of [['u',2,1,'M5 15L12 8 19 15'],['l',1,2,'M15 5L8 12 15 19'],['x',2,2,'M6 3H18M6 21H18M7 3V7L17 17V21M17 3V7L7 17V21'],['r',3,2,'M9 5L16 12 9 19'],['d',2,3,'M5 9L12 16 19 9']]){
 $('.pad').insertAdjacentHTML('beforeend','<button aria-label="'+({x:'等待',u:'上',d:'下',l:'左',r:'右'})[d]+'" data-d="'+d+'" style="grid-column:'+col+';grid-row:'+row+'">'+icon(path)+'</button>')}
let g,meta={lords:[],triples:0,hooked:0,music:42,ambient:24,muteMusic:false,muteFx:false,muteAmbient:false,noShake:false,cleared:0,doubles:0,flawless:false,depth:0,lastStand:false,barrels:0,endless:0,spent:0,up:[],weapon:0,unlocked:[0],total:0,plays:0,wins:0,record:0,seen:[],skin:0,mute:false,quiet:window.matchMedia('(prefers-reduced-motion: reduce)').matches,vol:65,early:0},best=null,fx=null,preview=null,screen='',held=null,message='',until=0,storage=true,last=performance.now(),time=0;
let riteStart=null
function unlockVoid(){
 meta.voidWin=true
 if(!meta.unlocked.includes(10))meta.unlocked.push(10)
}
function showVoidReward(){
 modal('voidWin','双使献祭 · 隐藏通关',
 '<div class="voidArt"><canvas width="128" height="128"></canvas><b class="voidTitle">窥见深渊之人</b></div>'+
 '<p class="center">隐藏服饰 · 虚界裁决者<br>传说武器 · 裂空战靴<br>王座奖励 200 旧币 · 隐藏奖励 500 旧币</p>'+
 btn('voidGear','换上服饰 · 下局穿戴裂空战靴')+btn('back','保留装备 · 返回棋盘','secondary'))
 const c=$('.voidArt canvas').getContext('2d');c.translate(64,64);drawVoidJudge(c,0,true,128)
}
function drawRoyalMarks(g){
 const gate=g.royal.gate
 if(gate)for(const q of gate.cells){
   marks(q,'#ae60de55','#e6a7ff')
   const x=pos(q.x),y=pos(q.y)
   if(!E.at(g,q)){
     ctx.save();ctx.translate(x,y);ctx.scale(.68,.68);ctx.globalAlpha=.75
     A.actor({k:q.k,retinue:true,hp:1,id:0},0);ctx.restore()
   }
   numberBadge(x+9,y+9,String(gate.due-g.local),'#ffebff','#732c9f')
 }
 for(const m of E.foes(g)){
   if(m.judge&&m.act.front)marks(m.act.cells[0],'#ffbf3755','#ffdd66')
   if(m.retinue&&m.k==='n'&&m.act.skill==='复生'){
     const v=m.act.cells[0]
     numberBadge(pos(v.x)+9,pos(v.y)+9,String(m.act.count),'#fff','#217360')
   }
 }
}
function drawJudgeAction(e,age){
 const h=Math.min(1,age/Math.max(e.dur,100))
 if(h>=1||meta.quiet)return
 ctx.save()
 if(e.type==='warp'){
   for(const q of [e,{x:e.tx,y:e.ty}]){
     const x=pos(q.x),y=pos(q.y)
     glow(x,y,26,'#ae61ffbb')
     for(let j=0;j<38;j++){
       const a=j*Math.PI/19+h*4
       pt(x+Math.cos(a)*10,y+Math.sin(a)*15,2,2,j%4?'#ba7bff':'#fff')
     }
   }
 }else if(e.judgeSkill){
   ctx.globalAlpha=1-h*.6
   for(let q of e.cells){
     const x=pos(q.x),y=pos(q.y)
     if(e.judgeSkill.includes('箭雨')){
       line(x,y-26+20*h,x,y-9+20*h,'#dbadff',2)
       pt(x-1,y-9+20*h,4,4,'#fff5ce')
     }else if(e.judgeSkill.includes('盾')||e.judgeSkill.includes('反击')){
       glow(x,y,18,'#ffb338ab')
     }else{
       line(pos(e.x),pos(e.y),x,pos(e.y),'#bd68ff',2)
       line(x,pos(e.y),x,y,'#eccaff',2)
       pt(x-1,y-1,3,3,'#fff')
     }
   }
 }
 ctx.restore()
}
// A full-screen, non-interruptible timeline, driven by the game's visible clock.
for(const name of ['keydown','pointerdown','pointerup','click','touchstart','contextmenu']){
 window.addEventListener(name,e=>{
   if(g?.phase==='ritual'&&!onTitle){e.preventDefault();e.stopImmediatePropagation()}
 },{capture:true,passive:false})
}
function ritualScene(t){
 if(riteStart===null){riteStart=t;clearHold();preview=null}
 const elapsed=t-riteStart,clamp=x=>Math.max(0,Math.min(1,x))
 const motion=meta.quiet?0:1,rot=t*.001*motion
 const fade=clamp(elapsed/800),lift=clamp((elapsed-850)/1100),feed=clamp((elapsed-2250)/1800)
 const burn=clamp((elapsed-4090)/780),open=clamp((elapsed-4770)/840)
 const cx=256,cy=256
 ctx.save()
 pt(0,0,512,512,'rgba(6,4,21,'+(.81*fade)+')')
 function halo(x,y,r,angle,col){
   for(let j=0;j<112;j++){
     const a=j*Math.PI/56+angle
     if(j%14<2)continue
     pt(x+Math.cos(a)*r,y+Math.sin(a)*r,2,2,j%14===2?'#fff1ca':col)
   }
   for(let j=0;j<6;j++){
     const a=j*Math.PI/3+angle,h=a+Math.PI*2/3
     line(x+r*Math.cos(a),y+r*Math.sin(a),x+r*Math.cos(h),y+r*Math.sin(h),col)
   }
 }
 if(burn<1){
   ctx.save();ctx.translate(cx,cy+7);ctx.globalAlpha=1-burn
   const k=(1-burningEase(burn))*1.8;ctx.scale(k,k);drawEclipse(ctx,feed>.6?1:0,t,g.units.find(u=>u.king));ctx.restore()
 }
 function burningEase(v){return v*v}
 for(const m of g.units.filter(u=>u.k==='e')){
   const x=pos(m.x),y=pos(m.y)-lift*26+motion*3*Math.sin(rot*4)
   ctx.save();ctx.globalAlpha=1-burn
   if(lift>0){
     glow(x,y,60*lift,'#a737ffba');halo(x,y,35*lift,rot,'#9452de');halo(x,y,27*lift,-rot,'#e1a7ff')
   }
   if(feed>0){
     const X=x+(cx-x)*feed,Y=y+(cy-y)*feed
     line(x,y,X,Y,'#8730ff',5);line(x+1,y+1,X+1,Y+1,'#eacaff',2)
     for(let i=0;i<10;i++){
       const a=(i/10+rot*.9)%1
       pt(x+(X-x)*a,y+(Y-y)*a,3,3,'#fff5ff')
     }
   }
   ctx.translate(x,y);ctx.scale(1.35,1.35);drawVoidModel(ctx,'apostle',t,true);ctx.restore()
 }
 if(feed>0)glow(cx,cy,feed*115,'#ab58ffbc')
 if(burn>0){
   for(let j=0;j<66;j++){
     const a=j*2.4,r=burn*(38+j*1.75)*(1-open*.85)
     pt(cx+Math.cos(a)*r,cy+Math.sin(a)*r,2+j%4,2+j%3,j%3?'#f8b24b':'#e3bdff')
   }
   const r=burn*(42+open*33)
   disk(cx,cy,Math.round(r),'#0e0820');halo(cx,cy,r,rot,'#c47bf7');halo(cx,cy,r*.85,-rot,'#6848ce')
 }
 if(open>0){
   ctx.save();ctx.translate(cx,cy-10*(1-open));ctx.globalAlpha=open
   ctx.scale(3,3);paintVoid(ctx,t,true);ctx.restore()
 }
 ctx.textAlign='center';ctx.fillStyle='#e1c1ff';ctx.font='bold 16px "Microsoft YaHei"'
 ctx.fillText('◆   双 使 献 祭   ◆',256,65)
 ctx.font='bold 21px "Microsoft YaHei"';ctx.fillStyle='#ffebba'
 ctx.fillText(elapsed<1820?'日轮已碎，王座将倾。':elapsed<3800?'双使献身，虚界洞开。':elapsed<5550?'你所击败的，不过是守门之人。':'虚 界 裁 决 者',256,402)
 if(elapsed>5550){ctx.font='16px "Microsoft YaHei"';ctx.fillStyle='#ebdafa';ctx.fillText('生命回复 2   ·   护盾 +1',256,440)}
 ctx.restore()
 if(elapsed>=7100&&E.ascend(g)){
   riteStart=null;save();hud();sfx('open')
 }
}

const key='ironboot-abyss-eclipse-01',skins=['流亡骑士','破红披风','金隼游侠','黑炉骑士'],price=[0,10,30,60],causes={z:'腐尸抓击',h:'铁棺卫盾击',s:'盲眼弩箭',a:'斧兵横扫',b:'铸刑官重锤',blast:'火药桶爆炸',spike:'地刺',crash:'撞击'};
const bossTitle=()=>E.bossName(g);
let resumed=false,restored=false,migrated=false;
for(let k of [key,key+'-bak','ironboot-abyss-v04-m5','ironboot-abyss-v04-m5-bak','ironboot-abyss-v04-m42','ironboot-abyss-v04-m42-bak','ironboot-abyss-v04-m4-rework','ironboot-abyss-v04-m4-rework-bak','ironboot-abyss-v04-m4','ironboot-abyss-v04-m4-bak','ironboot-abyss-v04-m3','ironboot-abyss-v04-m3-bak','ironboot-abyss-v04-m2','ironboot-abyss-v04-m2-bak','ironboot-abyss-v04-m2boss','ironboot-abyss-v04-m2boss-bak','ironboot-abyss-v04-m1','ironboot-abyss-v04-m1-bak','ironboot-abyss-02','ironboot-abyss-02-bak']){
 try{let s=JSON.parse(localStorage.getItem(k));if(typeof Vault!=="undefined")s=Vault.load(s);if(s?.v===2&&s.g?.units?.[0]?.k==='p'&&E.modes[s.g.mode]&&Number.isInteger(s.g.room)&&s.meta&&Array.isArray(s.g.tiles)&&s.g.units.every(u=>E.inside(u,s.g.n))){g=s.g;Object.assign(meta,s.meta);best=s.best;
 // Discard obsolete area effects without advancing or rerolling an existing save.
 if(Object.hasOwn(g,'curse')){
 delete g.curse;
 for(let u of g.units)if(u.k==='h'&&u.act?.type==='rest'&&g.local>0&&E.tactical(g))u.shieldReady=g.local+3;
 if(best){delete best.old.curse;best.result.events=best.result.events.filter(e=>e.kind!=='mark')}
 }
 resumed=true;restored=k.endsWith('-bak');migrated=k!==key&&k!==key+'-bak';break}}
 catch{}
}
let practice=null;
let trialDifficulty=1
function throneMenu(){
 modal('throne','第 200 层 · 王座试玩',
  '<div class="voidArt"><canvas width="128" height="128"></canvas></div>'+
  '<p class="center">满锻造 · 全部 28 件遗物</p>'+
  '<p class="center small">仅本局生效，不发奖励，不覆盖存档。</p>'+
  '<div class="row">'+['轻松','标准','险境'].map((s,i)=>btn('throneDiff'+i,s,i===trialDifficulty?'primary':'secondary')).join('')+'</div>'+
  btn('throne-king','蚀日君王 · 完整挑战')+
  btn('throne-ritual','双使献祭 · 观看转场后开战','secondary')+
  btn('throne-judge','虚界裁决者 · 直接挑战','secondary')+
  btn('home','返回营地','secondary'))
 const c=$('.voidArt canvas').getContext('2d');c.translate(64,64);drawVoidJudge(c,0,false,128)
}
function startThrone(entry){
 if(!practice)practice={g,hot,best,meta,level}
 practice.scenario='throne'
 meta=E.copy(practice.meta);best=null;hot=false
 g=E.throneTrial(entry,trialDifficulty,meta.weapon)
 meta.up=g.up.slice();g.outfit=meta.skin
 onTitle=false;$('#home').hidden=true
 fx=null;riteStart=null;lastRoom=-1;until=0;clearHold();close();draw(time);sfx('open')
}
function finishThrone(){
 const won=g.phase==='won'
 modal('end',won?'击败'+E.bossName(g):'挑战结束',
  '<p class="center">第 200 层 · '+['轻松','标准','险境'][g.diff]+' · '+g.turn+' 步</p>'+
  '<p class="small center">试玩无奖励，正式冒险进度不变。</p>'+
  btn('throne-'+g.throneTrial,'再战一次')+btn('throne','选择首领','secondary')+btn('home','返回营地','secondary'))
}

function save(){g.outfit=meta.skin;if(practice)return;meta.active=hot;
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
 onTitle=true;close();screen='home';$('#home').hidden=false;$('#home').classList.toggle('still',meta.quiet);document.body.dataset.zone='0';mixer();
 let runs=hot&&(g.phase==='play'||g.phase==='clear'||g.phase==='ritual');
 let entry=(id,art,title,desc,bright=false)=>'<button class="entry '+(bright?'hot':'')+'" data-do="'+id+'">'+icon(art)+'<span><b>'+title+'</b><small>'+desc+'</small></span><em>›</em></button>';
 $('#home').innerHTML=Array.from({length:20},(_,i)=>'<i style="left:'+(i*23%55)+'%;animation-delay:-'+(i*.59)+'s"></i>').join('')+
 '<section class="start"><h1>口袋地牢</h1><div class="edition">'+(meta.voidWin?'<span class="voidTitle">窥见深渊之人</span>':meta.endless>=200?'深渊执掌者':'蚀日王座')+'</div>'+
 (runs?entry('continue','M6 4L20 12 6 20Z','继续冒险',E.modes[g.mode]+' · '+['轻松','标准','险境'][g.diff]+' · 第 '+(g.room+1)+' 层',true):'')+
 entry('hdLab','M12 2L21 7V17L12 22L3 17V7ZM3 7L12 12L21 7M12 12V22','高清试装','武器与服饰 · 自选试战')+
 entry('mode0','M12 2L21 6V13L12 22 3 13V6ZM12 5V17M7 10H17','经典试炼','7 间地牢　·　短局试炼',false)+
 entry('mode1','M5 22V3M5 4L18 2 16 7 20 12 5 14M2 22H9','深渊远征','20 层　·　五大区域与首领',false)+
 entry('mode2','M12 12C9 6 2 5 2 12S9 18 12 12 22 5 22 12 15 18 12 12Z','无尽深渊','28 件遗物 · 最高 '+meta.endless+' 层',!runs)+
 entry('throne','M3 6L8 11 12 3 16 11 21 6 19 17H5ZM5 21H19','第 200 层 · 王座试玩','满锻造 · 全遗物 · 无奖励')+
 '<div class="campnav">'+[['skin','M8 3L2 6 4 12 7 10V21H17V10L20 12 22 6 16 3Q12 10 8 3Z','服饰'],['trialMenu','M12 2L21 6V13L12 22 3 13V6Z','样板战'],['armory','M3 21L9 15M5 11L13 19M9 15L7 11 17 1 23 1 23 7 13 17Z','武器库'],['forge','M3 21L15 9M10 4L14 1 23 10 19 14Z','锻造'],['quest','M5 2H19V9L12 16 5 9ZM12 16V21M7 22H17M5 5H1V10L7 12M19 5H23V10L17 12','成就'],['help','M12 6Q8 3 2 5V19Q8 17 12 20Q16 17 22 19V5Q16 3 12 6V20','手册']].map(([k,p,s])=>'<button data-do="'+k+'">'+icon(p)+s+'</button>').join('')+'</div><div class="tail"><strong>◆ '+cash()+' 旧币</strong><span>'+(storage?(restored?'已恢复备份':migrated?'已复制旧存档':'本机存档'):'本次进度无法保存')+'　蚀日王座</span></div></section>';
}
const difficultyText=['多 2 点生命，保留原版关卡和补给节奏。','弩手抢位，铁卫架盾。补给治疗 1 点。','少 1 点生命，铁卫从首层架盾，过层不回血。'];

const rewards=[[30,'50 枚旧币'],[50,'星陨战靴'],[75,'星芒踢击特效'],[100,'永夜领主 · 限定服饰'],[150,'流光光环'],[200,'传奇称号 · 深渊执掌者']]
function eventRoom(){
 const k=g.event.gift,c=g.kind==='诅咒房'
 modal('event',g.kind,'<p class="center small">第 '+(g.room+1)+' 层 · 生命 '+g.hp+' / '+g.max+(c?'<br>取走遗物扣 1 心，下一战获得 2 盾':'')+'</p>'+
 (g.kind==='休息营地'?btn('event-heal','休养 · 恢复 3 点生命')+(g.relics.length&&(g.temper||0)<3?btn('event-temper','淬炼遗物 · 每房首次踢中敌人伤害 +1<small>本局累积，当前 '+(g.temper||0)+' / 3</small>','choice'):''):
 (k>=0?goods('r',k,...E.relics[k],c&&g.hp<=1?'':'event-gift',c?'献祭':'免费领取',c&&g.hp<=1):'')+btn('event-cache','领取 5 枚局内旧币 · 下一战 +1 盾','secondary'))+btn('event-skip','离开','secondary'))
}
function depthGuide(){
 modal('guide','无尽深渊 · 远征手册','<p class="small">地图从 9×9 开始，第 6、11、51 层扩至 11、13、15 格。每五层挑战首领并重选契约。第 200 层挑战蚀日君王，边框内三列两排为实体，王冠后方一排可以通行。开场两盾两弓，击杀两名初始护卫后会有增援。双肩破碎时君王停顿两步，最后一波护卫随即集结。先破双肩可跳过第二波。蚀空使徒会转移敌我位置，冥冠祭司可复活普通护卫，踢击可打断施法。击败君王即可过关。标准和险境中，原地连续踢两次核心会触发日蚀反击。下一步离开原格，否则承受 2 点伤害，必须移位后才能再次踢伤核心。曜盾卫失去格挡，暮弓手可斜射。踢左右两列击碎双肩，打断蓄力。核心暴露后可从四周攻击。第 8 层起每十层轮换宝藏、诅咒与休息营地。第 13 层起每十层挑战生存房，坚持 12～20 步，清场不提前过关。增援分 3～4 波，提前两步标出紫色落点。增援到场时，距你两格内或已占用的落点会取消。移动、踢击、等待和耗步道具均计步。沙漏减少 2 步，流沙刻印再减 1 步，结算后限制在 12～20 步。</p><p class="small">26 层起出现带金色标记的精英。51 层起混合地形和异区敌人。80 层起每十层（200 层除外）连续迎战两位首领，生命继承，护盾不继承。101 层起每五层轮换一种异变。</p><h3>抵达奖励 · 最高 '+meta.endless+' 层</h3>'+rewards.map(([n,t])=>'<p class="milestone"><b>'+n+' 层</b> '+t+'<small>'+(meta.endless>=n?'已解锁':'未解锁')+'</small></p>').join('')+btn('indexRelic','浏览 28 件遗物')+btn('returnConfig','返回','secondary'))
}

function config(m,keep=false){
 chosenMode=m;if(!keep)level=1;
 modal('config',E.modes[m],'<p class="center small">'+['7×7 短局 · 可从暂停菜单重玩教学。','第 6 层扩至 11×11，每 5 层迎战首领。','六阶段 · 28 件遗物 · 最大 15×15<br>每 5 层迎战首领，每 25 层进入新一轮。'][m]+'</p>'+goods('w',meta.weapon,E.weapons[meta.weapon][0],E.weapons[meta.weapon][2],'armory','更换')+
 '<div class="row">'+['轻松','标准','险境'].map((s,i)=>btn('diff'+i,s,i===level?'primary':'secondary')).join('')+'</div><p class="center small" id="difficulty">' +difficultyText[level]+'</p>'+
 (hot&&['play','clear'].includes(g.phase)?'<p class="small" style="color:#ffb988">开始新局会覆盖未完成的冒险，永久奖励保留。</p>':'')+btn('begin','开始冒险')+(m===2?'<div class="row">'+btn('guide','奖励与遗物','secondary')+'</div>':'')+btn('back','返回营地','secondary'))
}
function armory(){
 const cfg=screen==='config';modal(cfg?'arming':'armory','武器库 · '+meta.unlocked.length+' / '+E.weapons.length,'<p class="center small">开局装备 · '+E.weapons[meta.weapon][0]+'<br>远征中拾取的武器仅本局有效。</p>'+E.weapons.map(([s,q,info,goal],i)=>{
 let ok=meta.unlocked.includes(i);return goods('w',i,s+' · '+q,info+(!ok?'<small>'+goal+'</small>':''),ok?'equip'+i:'',!ok?'未解锁':i===meta.weapon?'已装备':'装备',!ok)
 }).join('')+btn(cfg?'returnConfig':'back','返回'))
}
talents.push(
 ['救急绷带','每局首次受到致命伤害时保留 1 心，优先于不灭石。',90],
 ['破甲靴尖','每场首领战首次踢中暴露的弱点，伤害 +1。',36],
 ['火药刻纹','每房首次引爆的火药桶对敌人伤害 +1。',48],
 ['连击护腕','每房首次一脚双杀时获得 1 点护盾。',55],
 ['药师皮囊','补给点选择原地治疗时额外回复 1 心。',28],
 ['行商徽章','流浪商人的价格由 2 枚降至 1 枚局内旧币。',42],
 ['猎手肩甲','无尽精英房入场获得 1 点护盾。',60],
 ['流沙刻印','生存房少坚持 1 步，可叠加沙漏，最低 12 步。',72],
 ['篝火余温','无尽击败整层首领后额外回复 1 心。',100])
let forgeGroup=0
const workshops=[['生存',[0,1,3]],['战斗',[4,5,6]],['补给',[2,7,8]],['无尽',[9,10,11]]]
function forge(){
 let owned=i=>meta.up.includes(i)
 modal('forge','营地锻造','<div class="smith"><div><b>◆ '+cash()+' 旧币</b><span>已锻造 '+meta.up.length+' / 12</span></div><progress max="12" value="'+meta.up.length+'"></progress><nav>'+workshops.map(([group,ids],j)=>'<button aria-pressed="'+(j===forgeGroup)+'" data-do="group'+j+'">'+group+'<small>'+ids.filter(owned).length+'/3</small></button>').join('')+'</nav></div>'+
 workshops[forgeGroup][1].map(i=>{
  const [name,info,fee]=talents[i],done=owned(i)
  return goods('r',[11,13,24,27,8,3,10,9,23,21,25,12][i],name,info,done||cash()<fee?'':'buy'+i,done?'✓ 已锻造':fee+' 旧币',!done&&cash()<fee)
 }).join('')+'<p class="small center">永久升级 · 下局生效<br>消耗旧币不会降低服饰解锁进度</p>'+btn('back','返回营地','secondary'))
}

function quest(){
 let values=[meta.cleared,meta.doubles,Number(meta.flawless),meta.depth,meta.record,Number(meta.lastStand),meta.barrels,meta.endless,meta.triples,meta.hooked,meta.lords.length];
 let goals=[3,2,1,8,4,1,100,30,1,3,5],titles=['踏过灰烬','雷鸣双响','完美猎手','深入地底','一脚封神','绝境求生','爆破专家','深渊行者','火海三响','引敌入刺','五王陨落'];
 modal('quest','成就与悬赏',(meta.voidWin?goods('w',10,'双使献祭','击败虚界裁决者 · 窥见深渊之人','','已完成'):'')+'<p class="center small">共通关 '+meta.wins+' 次</p>'+titles.map((s,i)=>goods(i<6||i===8||i===9?'w':i===10?'boss':'r',i===10?3:i>=8?i-1:i+1,s,i>=8?['一脚引爆三桶 · 炉钳靴','借钩索拉怪踏刺三次 · 倒钩护胫','击败五位不同的首领 · 断冠骑士'][i-8]:i<6?E.weapons[i+1][3]+' · '+E.weapons[i+1][0]:i===6?'累计引爆 100 个桶 · 30 旧币':'无尽到达第 30 层 · 50 旧币', '',values[i]>=goals[i]?'已完成':values[i]+' / '+goals[i],values[i]<goals[i])).join('')+btn('skin','外观与记录','secondary')+btn('back','返回营地'))
}
function unlock(){
 let flags=[true,meta.cleared>=3,meta.doubles>=2,meta.flawless,meta.depth>=8,meta.record>=4,meta.lastStand,meta.triples>=1,meta.hooked>=3,meta.endless>=50];
 flags.forEach((v,i)=>{if(v&&!meta.unlocked.includes(i)){meta.unlocked.push(i);Mix.fx('unlock');toast('解锁 · '+E.weapons[i][0])}});
 if(meta.barrels>=100&&!meta.bonus){meta.bonus=true;meta.total+=30}
 if(meta.endless>=30&&!meta.deep){meta.deep=true;meta.total+=50}
}
function pack(){
 modal('pack','骑士行囊',goods('w',g.weapon,E.weapons[g.weapon][0],E.weapons[g.weapon][2])+((g.weapon===7||g.weapon===8)?btn('alt','特殊踢法 · '+(g.altWeapon?'已启用':'未启用'),'secondary'):'')+'<h3>一次性道具　'+g.bag.length+' / '+g.cap+'</h3>'+
 g.bag.map((k,i)=>goods('i',k,E.items[k][0],E.items[k][1],k===5?'':'use'+i,cost(k))).join('')+
 (g.bag.length?'':'<p class="small">等待下一处补给。</p>')+
 '<div id="notice" class="small"></div>'+(g.relics.length?'<h3>本局遗物</h3>'+g.relics.map(i=>goods('r',i,...E.relics[i],'',g.used[i]?'已用':'可用')).join(''):'')+btn('back','回到战场'))
}
function camp(){
 let {kind,options,loot}=g.camp,fee=kind==='流浪商人'?(g.up.includes(8)?1:2):0;
 modal('camp',kind,'<p class="center small">本层任选一项　'+(fee?'花费 '+fee+' 局内旧币，现有 '+g.coins:'免费领取')+'</p>'+
 goods('w',loot,E.weapons[loot][0],E.weapons[loot][2],'tradeW','本局换装')+
 options.map(k=>goods('i',k,...E.items[k],'trade'+k,g.bag.length>=g.cap?'背包已满':'领取')).join('')+
 goods('i',4,'原地治疗','恢复 '+E.care(g)+' 点生命','tradeH',g.hp+' / '+g.max)+
 '<div id="notice" class="small"></div>'+btn('tradeP','跳过，继续前进'))
}
const drills=[
 ['首领战',[
  ['hammer','铸刑官','躲开重锤，抓住破甲时机'],
  ['lord1','焚炉暴君','控制炉温，避开余焰'],
  ['lord2','霜铠守望者','利用冰柱躲避折返冰枪'],
  ['lord3','枯骨王','打断轮转的骨灯'],
  ['lord4','深渊之眼','应对三个阶段的招式']
 ]],
 ['小怪战术',[
  ['priest','骸灯祭司','打断复生，阻止残骸重返战场'],
  ['weaver','裂隙织者','预判牵引和换位，避开裂隙'],
 ]]
]
let drillPage=0
function trialMenu(){
 modal('trialMenu','样板战',
  '<p class="center small">独立练习，不发奖励，不影响冒险存档。</p>'+
  '<div class="row drillTabs">'+drills.map(([name],i)=>btn('drill'+i,name,i===drillPage?'primary':'secondary')).join('')+'</div>'+
  drills[drillPage][1].map(([key,name,tip])=>btn('trial:'+key,name+'<small>'+tip+'</small>','choice')).join('')+
  btn('home','返回营地','secondary'))
}

let hdTab=0,hdWeapon=0,hdSkin=0,hdLoot=[0,4,2],hdScene='priest'
function hdCatalog(){
 const labels=['武器','服饰','道具','遗物','小怪','首领']
 const types=['w','skin','i','r','mob','boss'],type=types[hdTab],mob=[...'zashjkrnde']
 const entries=[E.weapons.map(v=>v[0]),skins.concat('断冠骑士','永夜领主','虚界裁决者'),E.items.map(v=>v[0]),E.relics.map(v=>v[0]),mob.map(v=>E.names[v]),E.lords][hdTab]
 const scenes=['hammer','lord1','lord2','lord3','lord4']
 const curr=hdTab===0?[hdWeapon]:hdTab===1?[hdSkin]:hdTab===2?hdLoot:hdTab===5?[scenes.indexOf(hdScene)]:[]
 const img=i=>{
 if(type==='skin'){
 let c=document.createElement('canvas');c.width=c.height=64
 if(i===6){let a=c.getContext('2d');a.translate(32,32);drawVoidJudge(a,0,false,64)}
 else c.getContext('2d').drawImage(suitTile(i),0,0)
 return '<img class="spr" alt="" src="'+c.toDataURL()+'">'
 }
 return sprite(type,type==='mob'?mob[i]:i)
 }
 const idx=scenes.indexOf(hdScene)
 modal('hdLab','高清试装',
 '<div class="hdbar"><div class="hdTabs">'+labels.map((n,i)=>'<button data-do="hdTab'+i+'" aria-pressed="'+(i===hdTab)+'">'+n+'</button>').join('')+'</div>'+
 '<div class="hdsum">'+E.weapons[hdWeapon][0]+' · '+[...skins,'断冠骑士','永夜领主','虚界裁决者'][hdSkin]+' · '+(idx>=0?E.lords[idx]:hdScene==='weaver'?'裂隙织者':'骸灯祭司')+'</div>'+
 '<div class="hdActions">'+btn('home','返回营地','secondary')+btn('hdRun','进入试战')+'</div></div>'+
 '<p class="small center">'+[E.weapons[hdWeapon][2]+'　试战不存档。','点选服饰试穿，仅本场生效。','可携带三件，点选新道具会替换最早选中的一件。','点按查看效果。试战不附带遗物。','点按查看大图，祭司和织者可选为试战场景。','点选本场首领。第 200 层请从营地王座试玩进入。'][hdTab]+'</p>'+
 '<div class="hdgrid">'+entries.map((n,i)=>'<button data-do="hdPick'+i+'" aria-pressed="'+curr.includes(i)+'">'+img(i)+'<span>'+n+'</span></button>').join('')+'</div>')
}
function hdAction(id){
 if(id==='hdReturn'){home();hdTab=0;return hdCatalog()}
 if(id==='hdRun'){
  if(!practice)practice={g,hot,best,meta,level}
  practice.hd=true;practice.scenario=hdScene
  meta=E.copy(practice.meta);meta.skin=hdSkin;meta.weapon=hdWeapon;best=null
  g=E.practiceScene(hdScene);g.weapon=hdWeapon;g.outfit=hdSkin;g.cap=3;g.bag=[...hdLoot];g.relics=[]
  onTitle=false;$('#home').hidden=true;hot=false;until=0;lastRoom=-1;fx=null;preview=null;close();hud();sfx('open');return
 }
 if(id.startsWith('hdTab'))hdTab=+id.slice(5)
 if(id.startsWith('hdPick')){
 const k=+id.slice(6)
 if(hdTab===0)hdWeapon=k
 if(hdTab===1)hdSkin=k
 if(hdTab===2){if(hdLoot.includes(k))hdLoot=hdLoot.filter(v=>v!==k);else hdLoot=[...hdLoot,k].slice(-3)}
 if(hdTab===5)hdScene=['hammer','lord1','lord2','lord3','lord4'][k]
 if(hdTab===3||hdTab===4){
 const mob=hdTab===4,code=mob?'zashjkrnde'[k]:k
 if(mob&&'ne'.includes(code))hdScene=code==='n'?'priest':'weaver'
 return modal('hdInfo',mob?E.names[code]:E.relics[k][0],'<div class="hdzoom">'+sprite(mob?'mob':'r',code)+'</div><p class="center">'+(mob?('ne'.includes(code)?'已选为试战场景':'小怪 · 待机姿势'):E.relics[k][1])+'</p>'+btn('hdTab'+hdTab,'返回试装'))
 }
 }
 let scroll=document.querySelector('.dialog').scrollTop;hdCatalog();document.querySelector('.dialog').scrollTop=0
 if(id.startsWith('hdPick'))document.querySelector('.dialog').scrollTop=scroll
}
function menuAction(id){
 if(id==='hdLab')hdTab=0;if(id.startsWith('hd'))return hdAction(id);
 if(id==='throne')return throneMenu()
 if(id.startsWith('throneDiff')){trialDifficulty=+id.slice(-1);return throneMenu()}
 if(id.startsWith('throne-'))return startThrone(id.slice(7))
 if(id==='voidGear'){meta.weapon=10;meta.skin=6;lastRoom=-1;save();close();toast('已换装');return}
 if(id==='guide')return depthGuide()
 if(id==='indexRelic')return modal('codex','遗物图鉴 · 28 件',E.relics.map(([n,t],i)=>goods('r',i,n,t,'',i>=21?'无尽专属':'')).join('')+btn('guide','返回'))

 if(id.startsWith('event-')&&g.event){
  const gift=g.event.gift
  if(E.settleEvent(g,id.slice(6))){if(id==='event-gift'&&!meta.seen.includes(gift))meta.seen.push(gift);advance()}
  return
 }


 if(/^drill[01]$/.test(id)){drillPage=+id.at(-1);return trialMenu()}
 if(id==='trialMenu'){trialMenu();return}
 if(id.startsWith('trial:')&&drills.some(([,list])=>list.some(([key])=>key===id.slice(6)))){
  if(!practice)practice={g,hot,best,meta,level};
  practice.hd=false;practice.scenario=id.slice(6);
  meta=E.copy(practice.meta);best=null;g=E.practiceScene(practice.scenario);onTitle=false;$('#home').hidden=true;hot=false;until=0;lastRoom=-1;fx=null;close();hud();sfx('open');return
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
 if(id==='armory')armory();if(id==='quest')quest();if(id==='forge'){forgeGroup=0;forge()};
 if(id.startsWith('equip')){let k=+id.slice(5);if(meta.unlocked.includes(k)){meta.weapon=k;save();if(screen==='arming')config(chosenMode,true);else armory()}}
 if(id.startsWith('group')){forgeGroup=+id.slice(5);forge();return}if(id.startsWith('buy')){let k=+id.slice(3),fee=talents[k][2];if(cash()>=fee&&!meta.up.includes(k)){meta.spent+=fee;meta.up.push(k);sfx('coin');save();forge()}}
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
 audioSnapshot=old;try{close()}finally{audioSnapshot=null} sfx('coin');commit(old,r)
}
$('#home').onclick=e=>{let id=e.target.closest('button')?.dataset.do;if(!id)return;sfx('tap');if(id==='skin')wardrobe();else if(id==='help')help();else menuAction(id)};
$('#pack').innerHTML=sprite('i',1);$('#pack').onclick=()=>{if(!fx)pack()};
$('#loadout').onclick=e=>{if(fx)return;let el=e.target.closest('button');if(el)pack()};

let audioSnapshot=null;
const mixer=()=>Mix.update(meta,audioSnapshot||(fx&&!fx.replay?fx.old:g),screen,onTitle);
function initSound(){mixer();Mix.init()}
function sfx(k){Mix.fx(k)}
function enemyVoice(kind){Mix.voice(kind,g.bossId??g.zone)}
function saveAudioPrefs(){
 if(g.throneTrial)return;
 if(!practice){save();return}
 for(const k of ['mute','music','vol','ambient','muteMusic','muteFx','muteAmbient'])practice.meta[k]=meta[k];
 practice.meta.active=practice.hot;
 if(typeof Vault!=='undefined')storage=Vault.write(key,{v:2,g:practice.g,meta:practice.meta,best:practice.best})
}
const embersInfo=['余焰','玩家踏入时，或回合结束时仍站在已有的余焰上，受 1 点伤害。每回合最多一次，小怪免疫。'];
const iceTrailInfo=['冰痕','沿进入方向多滑一格，落点可以是空地或冰面。'];
const temporaryRiftInfo=['临时裂隙',E.terrain.v[1]+'由裂隙织者生成，持续 5 步。'];
function terrainInfo(t){
 if(!t)return null;
 if(t.bossFire)return embersInfo;
 if(t.iceTrail)return iceTrailInfo;
 if(t.k==='v'&&t.riftPair!=null)return temporaryRiftInfo;
 return E.terrain[t.k];
}
let showTerrainHint=false;
function notify(s,ms=2400,terrain=false){message=s;until=performance.now()+ms;showTerrainHint=terrain;hint()}
function toast(s){let p=$('#pop');p.textContent=s;p.className='';void p.offsetWidth;p.className='show'}
const bossTips=['避锤后贴身踢击','踢桶撞阀或躲开炉压爆发','利用冰面走位，诱它撞柱碎甲','踢灭亮灯破盾','连续避开两轮／两次踢亮镜'];
function hint(){
 let t='',b=E.foes(g).find(q=>q.k==='b');
 const terrainHint=showTerrainHint&&performance.now()<until;
 if(!storage)t='存储不可用，进度仅在当前页面保留';
 else if(preview)t=preview.text;
 else if(fx?.replay)t='关键一脚 · 回放中';
 else if(g.timer&&g.phase==='clear')t=('已撑过 '+g.timer+' 步'+(g.survived?' · '+g.survived+' 名敌人撤退':''))+' · 旧币 +'+g.earned;
 else if(g.phase==='ritual')t='双使献祭 · 空间封锁'
 else if(g.royal?.won)t='虚界裁决者已击败 · 隐藏奖励 +500 旧币'
 else if(g.eclipse&&g.phase==='clear')t='蚀日君王已击败 · 额外奖励 200 旧币';
 else if(g.event)t='安全区域 · 点击下方按钮选择奖励';else if(g.relay&&g.phase==='clear')t='第一战完成 · 生命延续至下一战';else if(g.phase==='clear')t='房间清空　旧币 +'+g.earned+(g.camp?'　'+g.camp.kind:'');
 else if(g.phase==='lost')t='倒在了'+E.label(g);
 else if(g.phase==='won')t=practice?'挑战完成 · 无奖励':'封炉已破，长夜将尽';
 else if(performance.now()<until&&(showTerrainHint||message==='前方有阻挡'))t=message;
 else if(b?.judge)t=(b.act.skill||'裁决')+(b.act.count?' '+b.act.count+' 步':'')+(g.royal.gate?' · 增援 '+(g.royal.gate.due-g.local)+' 步':b.act.front?' · 绕至侧面':b.act.style?' · 转'+(b.act.style==='bow'?'远程':'近战'):'')
 else if(b?.king&&g.royal.gate)t='第 '+g.royal.gate.wave+' 波 · '+(g.royal.gate.due-g.local)+' 步后增援 · '+(b.act.skill||'休整')
 else if(b?.king&&b.sealed)t='原位踢击已被封锁 · 移动后再踢';else if(b?.king&&b.act?.counter)t='日蚀反击 · 下一步移开，踢击会被挡';else if(b?.king){
  if(!g.local&&b.wide)t='王冠后排可走 · 攻击两侧肩甲';else {const tactic=b.open?'六格皆可踢':!b.armor[0]?'攻右列':!b.armor[1]?'攻左列':'踢左右两列破甲'
  t=b.act.type==='rest'?'君王停顿 · '+tactic:b.act.skill+' '+b.act.count+' 步 · '+tactic}
 }
 else if((g.hammerV4||b?.upgraded)&&b&&!preview&&!fx){
   let status='';
   if(b.act.type==='summon')t='增援 '+b.act.cells.map(q=>E.names[q.k]).join('、')+' · 下一步';
   else if(b.open)t='弱点暴露 · 踢击反制';
   else if(b.hammerRest||b.specialRest)t=status+'闭甲休整 · 找准站位';
   else if(b.act.count)t=b.act.skill+' · '+(b.act.count===1?'下一步结算':'还可走 '+b.act.count+' 步')+(b.act.secondary?.length?' · 虚线第二束':'');
   else if(b.upgraded&&!g.hammerV4)t=status+(b.act.skill||bossTips[b.bossId])+' · '+(b.act.type==='aim'?'蓄力':'行动结算');
   else t=status+'观察预警';
   if(b.furnaceV2)t+=' · 炉温 '+(b.heat||0)+'/'+(b.hp*2<=b.maxHP?2:3);
   if(performance.now()<until&&message.includes('重锤命中'))t+=' · 命中未破甲';
   else if(performance.now()<until&&message.includes('火药打断'))t+=' · 打断成功';
   else if(performance.now()<until&&message.includes('召唤 '))t+=' · 增援休整';
   else if(performance.now()<until&&message.includes('召唤被阻止'))t+=' · 召唤受阻';
 }
 else if(g.timer&&g.phase==='play'){
   const next=g.arrivals[g.batch]
   t=!g.local?'坚持 '+g.timer+' 步 · '+g.arrivals.length+' 波增援 · 清场不跳关':
     g.timer-g.local===1?'最后一步 · 活下来即可过关':
     g.signals.length?'第 '+(g.batch+1)+' 波还有 '+(next-g.local)+' 步 · 靠近紫格阻援':
     g.waveMsg|| (next?'第 '+(g.batch+1)+' 波增援 · '+(next-g.local)+' 步后到达':'增援结束 · 守到倒计时归零')
 }

 else if(performance.now()<until)t=message;
 else if(E.foes(g).some(e=>e.act.skill==='空间牵引'))t='空间牵引 · 离开标记格或踢断织者';
 else if(E.foes(g).some(e=>e.act.skill==='空间换位'))t='空间换位 · 标记落点，阻断调动';
 else if(E.foes(g).some(e=>e.act.skill==='裂隙召唤'))t='裂隙召唤 · 占住一格可打断';
 else if(E.foes(g).some(e=>e.act.skill==='复生')){let m=E.foes(g).find(e=>e.act.skill==='复生');t='骸灯复生 · '+(m.act.count||1)+' 步 · 剩 '+(3-(m.raised||0))+' 次';}
 else if(!g.local&&g.intro&&!g.room)t='向右踢腐尸，让它落在地刺上';
 else if(!g.local&&g.rule)t='永夜 · '+g.rule+'　'+(g.kind||g.encounterName||'');else if(!g.local&&g.encounterName)t=g.encounterName+' · '+g.encounterTip;
 else if(g.freeze)t='停时生效 · 本次敌人暂停行动';
 else if(E.foes(g).some(e=>E.blocks(g,e)))t='金盾会挡踢 · 侧移后有 3 回合反击';
 else if(E.foes(g).some(e=>E.guardWait(g,e)&&E.near(e,g.units[0])===1))t='铁卫已放下盾牌 · 贴身可以踢击';
 else if(E.foes(g).some(e=>E.guardWait(g,e)===3))t='铁卫已放下盾牌 · 3 回合内不会格挡';
 else if(b)t=b.open?'弱点暴露 · 还可行动 '+b.open+' 次':(b.act.skill||'即将攻击')+' · '+bossTips[g.bossId??g.zone];
 else if(E.foes(g).some(e=>e.act.skill)){let m=E.foes(g).find(e=>e.act.skill);t=E.names[m.k]+' · '+m.act.skill+'　长按预览后果'}
 else if(E.foes(g).some(e=>e.act.type==='hit'))t='红色斜纹即将受击，也能伤到敌人';
 else if(g.mode)t=['地刺点燃相邻桶 · 长按预览','岩浆也会灼伤敌人','冰面前方有空地才会滑行','绿色毒沼会造成伤害','裂隙出口空闲时才会传送'][g.zone];else t=['点相邻格行动，长按可预览','借斧兵的刀，砍向它的同伴','让怪物挡在你和弩手之间','铁棺卫只能被踢退一格','远离爆炸，火药桶能连环引爆','穿过前哨，前方就是封炉祭坛'][g.room];
 const hintBox=$('#hint');
 hintBox.classList.toggle('terrain-details',terrainHint&&t===message);
 if($('#hintText').textContent!==t){
 $('#hintText').textContent=t;
 hintBox.dataset.state=preview?(t.includes('安全')?'ready':'warn'):b?.open||g.phase==='clear'?'ready':E.foes(g).some(u=>['hit','aim','summon'].includes(u.act?.type))?'warn':''
 }
}
function bossHud(){
 const b=E.foes(g).find(u=>u.k==='b'),panel=$('#bossHud');panel.hidden=!b;document.body.classList.toggle('boss-room',!!b);if(!b)return;
 $('#bossName').textContent=(b.king&&cv.clientWidth<285?'':bossTitle())+(b.king?(cv.clientWidth<285?'':' · ')+'第'+g.royal.wave+'波 ×'+E.foes(g).filter(v=>v.retinue).length:'');$('#bossHp').textContent=b.hp+'/'+(b.maxHP||b.hp);
 const count=b.act?.count??(b.lock?b.lock.delay+1:0);
 $('#bossState').textContent=b.judge?((b.phase2?'狂暴 · ':'')+(b.style==='bow'?'紫晶弓':'日蚀盾')+' · 召唤 '+g.royal.calls+'/4'):b.king?(b.act?.counter?'反击 · 立即移开':b.open?'狂暴 · 核心暴露':'左甲 '+b.armor[0]+'　右甲 '+b.armor[1]):(b.eyeV3&&b.hp*4<=b.maxHP?'III 阶段':b.phase2?'II 阶段':'I 阶段')+' · '+(b.open?'破甲 '+b.open+' 步':b.act?.type==='summon'?'增援 1 步':count?'预警 '+count+' 步':'闭甲');
 panel.dataset.open=String(!!b.open);$('#bossFill').style.width=100*b.hp/(b.maxHP||b.hp)+'%';
 const track=$('#bossTrack');track.setAttribute('aria-valuemin',0);track.setAttribute('aria-valuemax',b.maxHP||b.hp);track.setAttribute('aria-valuenow',b.hp);
}
function cost(id){return id===5?'自动':[0,6,7,8,9].includes(id)?'用 1 步':'免费'}
const shortItems=['赤焰弹','渡影','停时','铁皮','治疗','不灭石','幻影镜','碎岩钉','返风铃','诱饵','熄火砂']
function quickHud(){
 const el=$('#quick')
 const bag='<button class="chip quick-pack" data-quick="pack" aria-label="行囊 '+g.bag.length+'/'+g.cap+'">'+sprite('w',g.weapon)+'<span>行囊 '+g.bag.length+'/'+g.cap+'</span></button>'
 const relic='<button class="chip quick-relic" data-quick="relic">遗物 '+g.relics.length+'</button>'
 const items=g.bag.map((id,i)=>'<button class="chip quick-slot" data-quick="item'+i+'" aria-label="'+E.items[id][0]+' · '+cost(id)+'">'+sprite('i',id)+'<b>'+shortItems[id]+'</b><span class="'+(id===5?'auto':cost(id)==='免费'?'free':'step')+'">'+cost(id)+'</span></button>').join('')
 el.dataset.count=g.bag.length
 el.innerHTML=bag+items+relic+(g.bag.length?'':'<span class="emptyBag">暂无道具</span>')
}
function quickAction(id){
 if(fx||screen||held||!id)return;if(id==='pack')return pack();if(id==='relic')return modal('relics','本局遗物',g.relics.map(k=>goods('r',k,...E.relics[k],'',g.used[k]?'已用':'可用')).join('')+(g.relics.length?'':'<p class="center small">还没有获得遗物。</p>')+btn('back','回到战场'));
 if(id.startsWith('item')){const i=+id.slice(4),k=g.bag[i];if(k===undefined)return;modal('quickItem',E.items[k][0],goods('i',k,E.items[k][0],E.items[k][1],'',cost(k))+(k===5?'<p>自动触发，无需手动使用。</p>':btn('use'+i,(k>=7?'选择目标':'确认使用')+' · '+cost(k)))+'<p id="notice" role="status" class="center small"></p>'+btn('back',k===5?'返回':'取消','secondary'))}
}
$('#quick').onclick=e=>quickAction(e.target.closest('button')?.dataset.quick);
function hud(){
 g.outfit=meta.skin;
 bossHud();quickHud();
 mixer();
 document.body.classList.toggle('left',!!meta.left);soundIcon();
 document.body.dataset.zone=String(g.zone);
 $('#floor').textContent=['轻松','标准','险境'][g.diff]+' · '+String(g.room+1).padStart(2,'0')+' / '+['07','20','∞'][g.mode];
 $('#loadout').innerHTML='<button class="chip" title="'+E.weapons[g.weapon][0]+' · 打开行囊">'+sprite('w',g.weapon)+'</button>'+g.bag.map(k=>'<button title="'+E.items[k][0]+'" class="chip">'+sprite('i',k)+'</button>').join('');
 $('#pack').innerHTML=sprite('w',g.weapon);
 $('#title').textContent=g.practiceKind==='priest'?'骸灯祭司 · 演练':g.practiceKind==='weaver'?'裂隙织者 · 演练':E.label(g);if(g.mode===2){
 $('#floor').textContent=g.throneTrial?'试玩 · 第 200 层':g.timer&&g.phase==='play'?'第 '+(g.room+1)+' 层 · '+g.local+'/'+g.timer:g.stage+' · '+(g.room+1)+' / ∞'
 $('#title').textContent=g.timer&&g.phase==='clear'?'生存成功':g.timer&&g.phase==='play'?'生存 · 还剩 '+(g.timer-g.local)+' 步':g.relay?'双王 · 首战':g.second?'双王 · 终战':g.kind||E.label(g)
 }
 $('#money').textContent=g.coins;$('#turn').textContent=g.turn+' 步';
 $('#hearts').innerHTML=Array.from({length:g.max},(_,i)=>'<svg viewBox="0 0 16 15" style="stroke:none" shape-rendering="crispEdges"><path fill="#100e1b" d="M2 1h5v2h2V1h5v2h2v6h-2v2h-2v2h-2v2H6v-2H4v-2H2V9H0V3h2Z"/><path fill="'+(i<g.hp?'#a32437':'#3e4152')+'" d="M2 2h4v1h1v1h2V3h1V2h4v2h1v4h-2v2h-2v2H9v2H7v-2H5v-2H3V8H1V4h1Z"/>'+(i<g.hp?'<path fill="#f54646" d="M2 3h4v2h4V3h4v4h-2v2h-2v2H6V9H4V7H2Z"/><path fill="#ffbf90" d="M3 4h3v1H4v2H3Z"/>':'')+'</svg>').join('');
 $('#hearts').ariaLabel='生命 '+g.hp+'/'+g.max;$('#shield').textContent=g.shield||g.armor||g.used.guard?'盾 +'+(g.shield+Number(!!g.armor)+Number(!!g.used.guard)):'';
 $('#belt').innerHTML=g.relics.map(k=>'<button data-relic="'+k+'" title="'+E.relics[k][0]+'" class="chip '+(g.used[k]?'used':'')+'">'+sprite('r',k)+'</button>').join('');
 $('#go').style.display=g.phase==='clear'&&!fx?'block':'none';$('#go').textContent=g.event?g.kind+' ›':g.relay?'迎战第二位首领 ›':g.camp?g.camp.kind+'  ›':g.choices.length?'挑选遗物  ›':(g.mode?(g.room+2)%5===0:g.room===5)?'迎战首领  ›':'下一间  ›';hint()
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
// M3 warning layer: shape + line style + limited badges; independent of motion or audio.
function numberBadge(x,y,s,ink='#fff3c8',back='#24151c'){
 ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 10px monospace';
 pt(x-5,y-5,11,11,back);pt(x-5,y-5,11,1,ink);ctx.fillStyle=ink;ctx.fillText(s,x+.5,y+.5);ctx.restore()
}
function symbol(x,y,s,color){
 ctx.save();ctx.translate(x,y);ctx.strokeStyle=color;ctx.lineWidth=1.7;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();
 const L=(a,b,c,d)=>{ctx.moveTo(a,b);ctx.lineTo(c,d)};
 if(s==='claw'){for(let i=-4;i<=4;i+=4)L(i-2,4,i+2,-4)}
 else if(s==='axe'){L(-4,5,3,-4);ctx.moveTo(1,-5);ctx.quadraticCurveTo(7,-5,7,1);ctx.lineTo(2,0);ctx.closePath()}
 else if(s==='arrow'){L(-5,0,5,0);L(1,-4,5,0);L(5,0,1,4)}
 else if(s==='shield'){ctx.moveTo(-5,-4);ctx.lineTo(5,-4);ctx.lineTo(4,2);ctx.lineTo(0,5);ctx.lineTo(-4,2);ctx.closePath()}
 else if(s==='fire'){ctx.moveTo(0,-5);ctx.quadraticCurveTo(7,1,3,5);ctx.lineTo(-3,5);ctx.quadraticCurveTo(-7,1,-3,-2);ctx.lineTo(-1,1);ctx.closePath()}
 else if(s==='hook'){L(-5,-4,2,-4);ctx.moveTo(2,-4);ctx.quadraticCurveTo(8,5,0,5);ctx.lineTo(-3,1)}
 else if(s==='charge'){for(let i=-5;i<=1;i+=6){L(i,-4,i+4,0);L(i+4,0,i,4)}}
 else if(s==='raise'){ctx.arc(0,0,5,0,Math.PI*2);L(-5,0,5,0);L(0,-5,0,5)}
 else if(s==='wall'){ctx.rect(-5,-4,10,8);L(-5,0,5,0);L(-1,-4,-1,0);L(2,0,2,4)}
 else if(s==='swap'){ctx.moveTo(-2,0);ctx.arc(-2,0,3,0,Math.PI*2);ctx.moveTo(5,0);ctx.arc(2,0,3,0,Math.PI*2)}
 else if(s==='summon'){ctx.arc(0,0,5,0,Math.PI*2);L(-3,0,3,0);L(0,-3,0,3)}
 else if(s==='beam'){L(-6,-2,6,-2);L(-6,2,6,2)}
 else{L(-4,-4,4,4);L(-4,4,4,-4)}
 ctx.stroke();ctx.restore()
}
function drawWarnings(info,scene){
 const palette={fuse:['#f55a274d','#ffb47f'],hit:['#e74e3450','#ffbb99'],aim:['#ffc64a2b','#f4d095'],summon:['#a66ee244','#f3d6ff'],utility:['#ad89cb31','#e4d6fb'],secondary:['#669cdb17','#b6e2ff'],conditional:['#8da0c008','#9eb2c8']};
 for(let q of info.map.values()){
  const {kind,sign}=q.primary,[fill,edge]=palette[kind],x=pos(q.x),y=pos(q.y);
  pt(x-15,y-15,30,30,fill);
  ctx.save();ctx.strokeStyle=edge;ctx.lineWidth=kind==='fuse'?2.5:1.5;
  if(kind==='aim'||kind==='secondary'||kind==='conditional')ctx.setLineDash(kind==='conditional'?[1,4]:[4,3]);
  if(kind==='summon'||kind==='utility')ctx.setLineDash([1,2]);
  ctx.strokeRect(x-14,y-14,28,28);ctx.setLineDash([]);
  if(kind==='hit'||kind==='fuse'){
   ctx.beginPath();ctx.rect(x-13,y-13,26,26);ctx.clip();
   for(let i=-24;i<=24;i+=8){line(x-13,y+i,x+13,y+i-26,'#ffc3a349',1)}
  }
  ctx.restore();
  if(q.hasSecondary&&kind!=='secondary'){ctx.save();ctx.strokeStyle='#c9e7ff';ctx.setLineDash([2,3]);ctx.lineWidth=1.3;ctx.strokeRect(x-11,y-11,22,22);ctx.restore()}
  if(!E.at(scene,q))symbol(x,y,sign,edge);
 }
 // Committed space skills show a purple dashed route and a unique landing marker.
 for(const u of E.foes(scene))if(u.act?.destination&&u.act.cells?.length){
  const c=u.act.cells[0],d=u.act.destination,x=pos(c.x),y=pos(c.y),dx=pos(d.x),dy=pos(d.y),a=Math.atan2(dy-y,dx-x);
  ctx.save();ctx.strokeStyle='#d7a8ff';ctx.lineWidth=1.7;ctx.setLineDash([4,3]);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(dx,dy);ctx.stroke();ctx.setLineDash([]);ctx.beginPath();ctx.moveTo(dx-Math.cos(a-.5)*9,dy-Math.sin(a-.5)*9);ctx.lineTo(dx,dy);ctx.lineTo(dx-Math.cos(a+.5)*9,dy-Math.sin(a+.5)*9);ctx.stroke();ctx.restore();
 }
 // Draw short distinct directional paths. The thin dotted portion is only a potential
 // arrow path after the currently blocking character or wall has moved.
 for(let {u,active,conditional,sign,kind} of info.paths){
  ctx.save();ctx.strokeStyle=sign==='arrow'?'#f2e6cb':sign==='hook'?'#f6dcae':'#f9cfa5';
  ctx.lineWidth=sign==='charge'?2.2:1.3;ctx.setLineDash(sign==='arrow'?[3,3]:sign==='hook'?[2,3]:[]);
  let start={x:u.x,y:u.y};ctx.beginPath();ctx.moveTo(pos(start.x),pos(start.y));for(let c of active)ctx.lineTo(pos(c.x),pos(c.y));ctx.stroke();
  let last=active.at(-1);if(last){let dx=Math.sign(last.x-u.x),dy=Math.sign(last.y-u.y);if(sign==='hook'){dx=-dx;dy=-dy}
   const ex=pos(last.x)-dx*7,ey=pos(last.y)-dy*7;ctx.setLineDash([]);ctx.beginPath();ctx.moveTo(ex-dx*5+dy*4,ey-dy*5-dx*4);ctx.lineTo(ex,ey);ctx.lineTo(ex-dx*5-dy*4,ey-dy*5+dx*4);ctx.stroke();
   if(sign==='charge'){ctx.strokeRect(pos(last.x)-8,pos(last.y)-8,16,16)}
  }
  if(conditional.length&&last){ctx.strokeStyle='#adc5df80';ctx.lineWidth=1;ctx.setLineDash([1,4]);ctx.beginPath();ctx.moveTo(pos(last.x),pos(last.y));for(let c of conditional)ctx.lineTo(pos(c.x),pos(c.y));ctx.stroke()}
  ctx.restore()
 }
}
function drawWarningBadges(info){
 for(let q of info.map.values()){
  let x=pos(q.x),y=pos(q.y),p=q.primary;
  if(q.entries.some(e=>e.skill==='将燃烧'))numberBadge(x+10,y-9,'燃','#ffe1a5','#72351d');
  if(q.entries.some(e=>e.skill==='余焰 · 每步烧伤'))numberBadge(x-9,y-9,String(q.entries.find(e=>e.skill==='余焰 · 每步烧伤').count),'#ffd0a0','#692f21');
 if(q.entries.some(e=>e.skill==='转移落点'))numberBadge(x-9,y-9,'落','#f5dfff','#472b6c');
  if(q.sources>1)numberBadge(x+10,y+10,String(q.sources),'#fff1cf','#412026');
  else if(p.kind==='utility'||p.kind==='summon'){ctx.save();pt(x-15,y+5,12,12,'#151326eb');symbol(x-9,y+11,p.sign,'#efe3ff');ctx.restore()}
 }
 for(let u of info.fuses)numberBadge(pos(u.x)+10,pos(u.y)-10,String(u.fuse),'#fff1ca','#742b20')
}

function draw(t){
 let sceneBase=fx?.old||g,room=sceneBase.room,n=sceneBase.n,sz=(n+1)*32;if(lastRoom!==room||bg.width!==sz){const scale=2
 bg.width=bg.height=sz;cv.width=cv.height=sz*scale
 cv.style.imageRendering='pixelated';ctx.setTransform(scale,0,0,scale,0,0);ctx.imageSmoothingEnabled=false;makeArt(bg.getContext('2d')).floor(room,n,sceneBase.zone);lastRoom=room}
 let seq=fx,el=seq?t-seq.start:0,scene=seq?seq.old:g;
 let shake=0,show=seq?seq.actions.filter(a=>a.t<=el):[];
 for(let a of show){if(!a.played){a.played=true;if(a.type==='hurt'){if(!a.id)sfx('hit')}else if(a.type!=='walk'||a.id===0)sfx(a.type);if(a.type==='attack'&&a.kind)enemyVoice(a.kind)}
 if(!meta.quiet&&!meta.noShake&&el-a.t<80&&['blast','crash','kick','attack'].includes(a.type))shake=a.type==='blast'?2:1}
 ctx.save();if(shake)ctx.translate(Math.round(Math.sin(t)*shake),Math.round(Math.cos(t)*shake));
 ctx.drawImage(bg,0,0);A.flames(meta.quiet?0:t,!seq&&g.phase==='clear',scene.zone);
 for(let a of scene.tiles){
 if(show.some(e=>e.type==='break'&&e.id===a.id))continue;
 ctx.save();ctx.translate(pos(a.x),pos(a.y));A.terrain(a,meta.quiet?0:t);if(a.icePillar){ctx.fillStyle='#b5e9ff75';ctx.fillRect(-11,-14,22,27);ctx.strokeStyle='#c7efff';ctx.strokeRect(-10,-13,20,25);ctx.beginPath();ctx.moveTo(-7,7);ctx.lineTo(0,-11);ctx.lineTo(6,4);ctx.stroke()}ctx.restore()
 }
 if(scene.eclipse&&scene.phase!=='ritual'){
 const b=scene.units.find(v=>v.king)
 if(b&&!show.some(e=>e.id===b.id&&e.dead&&el-e.t>75)){
  const back=v=>v.y===b.y-1&&Math.abs(v.x-b.x)<=1
  const busy=scene.units.some(back)||scene.units.some(v=>v.act?.cells?.some(back))||g.units.some(back)||preview?.landing&&back(preview.landing)
  ctx.save();ctx.translate(pos(b.x),pos(b.y))
  if(!meta.quiet&&show.some(e=>e.id===b.id&&e.type==='hurt'&&el-e.t<75))ctx.globalAlpha=.5
  paintKing(ctx,b,meta.quiet?0:t,busy);ctx.restore()
 }
}
 let p=scene.units[0],warningsFront=null;if(!meta.quiet&&scene.zone){
 for(let i=0;i<18;i++){let x=19+((i*73+Math.sin(i+t*.001)*6)%(sz-38)),y=20+((t*.012+i*71)%(sz-40));pt(x,scene.zone===2?y:sz-y,i%3?1:2,2,['','#ffb969a1','#adf3ffe0','#d0ff7590','#db83ffa3'][scene.zone])}
 }
 if(!seq&&g.phase==='play'){
 for(let d of E.dirs){let q=E.add(p,d);if(E.pull(g,d))marks(E.add(p,d,2),'#dcab3633','#ffd867');if(!E.wall(scene,q))marks(q,'#9affee0d','#8bd2c999')}
 warningsFront=Threats.collect(E,scene);drawWarnings(warningsFront,scene);
 if(g.eclipse&&g.phase==='play'){
 const b=scene.units.find(u=>u.king)
 if(b)for(let i=0;i<2;i++)if(!b.open&&b.armor[i]){
  const xx=pos(b.x+(i?1:-1)),yy=pos(b.y)
  if(p.y===b.y+2||p.y===b.y-(b.wide?1:2)){const sy=p.y>b.y?1:-1;pt(xx-10,yy+(b.wide&&sy<0?-15:sy*46),20,2,'#fff4a9')}
 }
}
 if(g.royal)drawRoyalMarks(g)
 if(g.timer)for(const q of g.signals){
   const x=pos(q.x),y=pos(q.y),eta=g.arrivals[g.batch]-g.local
   marks(q,'#9d43ed64','#f0c4ff')
   if(!E.at(g,q)){
    ctx.save();ctx.translate(x,y);ctx.scale(.62,.62);ctx.globalAlpha=.8
    A.actor({k:q.k,hp:2,id:1},0);ctx.restore()
    numberBadge(x+8,y+8,String(eta),'#fff5ff','#6b28a3')
   }
 }
 if(preview)for(let e of preview.events){if(e.type==='blast')for(let x=e.x-1;x<=e.x+1;x++)for(let y=e.y-1;y<=e.y+1;y++)if(E.inside({x,y},g.n))marks({x,y},'#f7781d45','#ffa745',true);
 if(e.type==='fly'||e.type==='walk'&&!e.id){marks({x:e.tx,y:e.ty},'#43ffdb42','#acfff3');line(pos(e.x),pos(e.y),pos(e.tx),pos(e.ty),'#93ece0',2)}}
 if(!g.local&&g.room===0&&g.intro){
 marks({x:3,y:4},'#ffa52820','#ffcc58');let y=107+Math.round(Math.sin(t*.005)*2);
 for(let i=0;i<5;i++)pt(91+i,y+i,11-2*i,1,'#ffd577');glow(96,y,11,'#ffb92244');
 }
 }
 for(let u of scene.units){if(u.king||scene.phase==='ritual'&&u.k==='e')continue;
 let x=pos(u.x),y=pos(u.y),kick=0,face=u.face,dead=false,flash=false;
 for(let e of show){if(e.id!==u.id)continue;let age=el-e.t;
 if(e.type==='warp'){flash=true;if(age>e.dur/2){x=pos(e.tx);y=pos(e.ty)}}
 if(e.type==='walk'||e.type==='fly'){let h=Math.min(1,age/e.dur);if(e.type==="fly"&&!meta.quiet)h=Math.min(1,Math.max(0,(age-42)/Math.max(1,e.dur-42)));x=pos(e.x+(e.tx-e.x)*h);y=pos(e.y+(e.ty-e.y)*h)-(e.type==='fly'?Math.sin(h*Math.PI)*6:0)}
 if(e.type==='kick'&&age<170){face=Math.sign(e.tx-e.x)||face;let f=Math.sin(Math.PI*age/170);x+=f*(e.tx-e.x)*7;y+=f*(e.ty-e.y)*7;kick=Math.round(7*f)}
 if(e.type==='hurt'){if(e.dead&&age>75&&!seq.actions.some(a=>a.id===u.id&&a.type==='fly'&&a.t+a.dur>el))dead=true;flash=age<75}
 if(u.k==='o'&&e.type==='blast')dead=true;
 }
 if(dead||u.hp<=0)continue;
 ctx.save();ctx.translate(Math.round(x),Math.round(y));
 pt(-10,8,20,5,'#090d1799');pt(-8,7,16,7,'#090d1788');
 if(u.k==='p'){glow(0,-1,22,'#62f7ed33');pt(-9,13,18,1,'#88f9e7');pt(-7,14,14,1,'#2c9f98')}
 if(u.k==='p'&&meta.endless>=150){for(let j=0;j<12;j++){let ang=j*Math.PI/6+(meta.quiet?0:t*.002);pt(14*Math.cos(ang),12*Math.sin(ang),2,2,'#ffe480')}}
 if(flash&&!meta.quiet)ctx.globalAlpha=.5;
 A.actor(u,meta.quiet?0:t,meta.skin,kick,face,E.guardWait(scene,u)>0,scene.bossId??scene.zone);ctx.filter='none';ctx.globalAlpha=1;
 if(!seq&&!u.king&&!u.judge&&u.k!=='p'&&u.k!=='o'&&g.phase==='play'){
 let n=u.hp,top=u.k==='b'?12:-15,w=n>7?2:4;
 if(u.k==='b'){let full=26,fill=Math.max(1,Math.round(full*n/(u.maxHP||n)));pt(-14,top,28,4,'#0e0f19');pt(-13,top+1,full,2,'#473547');pt(-13,top+1,fill,2,u.open?'#ffe165':'#ff6851')}
 else{pt(-n*w/2-1,top,w*n+1,4,'#0e0f19');for(let i=0;i<n;i++)pt(-n*w/2+w*i,top+1,w-1,2,u.open?'#ffe165':'#ff6851')}
 if(u.elite){disk(-11,-8,4,'#321729');disk(-11,-8,3,'#ffbb42');pt(-12,-10,2,3,'#fffada')}if(u.summoned){pt(-13,10,4,4,'#b18aff');pt(-12,11,2,2,'#fff0ff')}
 let turns=E.guardWait(g,u);
 if(turns){
 pt(-10,10,20,5,'#081420');
 for(let i=0;i<3;i++)pt(-8+6*i,11,4,3,i<turns?'#74fadd':'#314459');numberBadge(-11,10,String(turns),'#d8fff2','#163530');
 }
 if(E.blocks(g,u)){
 let dx=E.D[u.act.d][0],dy=E.D[u.act.d][1];
 for(let i=-9;i<=9;i++){let reach=13-Math.floor(Math.abs(i)/4);pt(dx*reach+dy*i,dy*reach+dx*i,2,2,'#ffda51')}
 glow(0,0,17,'#ffbc182c')
 }
 if(['hit','aim','summon'].includes(u.act.type)){pt(10,-14,8,10,'#24151a');if(u.k==='b'&&u.act.count){ctx.font='bold 10px monospace';ctx.fillStyle='#ffe6aa';ctx.fillText(String(u.act.count),11,-6)}else{pt(11,-13,2,4,'#ffb36b');pt(11,-8,2,2,'#ffb36b')}}
 }
 ctx.restore()
 }
 if(warningsFront)drawWarningBadges(warningsFront);
 if(preview?.landing&&!seq){marks(preview.landing,preview.loss?'#f95c6533':'#65fff216',preview.loss?'#ffc4a6':'#f2ffe8');numberBadge(pos(preview.landing.x)-11,pos(preview.landing.y)+10,preview.loss?'!':'✓',preview.loss?'#ffddbb':'#dbfff4',preview.loss?'#742b20':'#124441')}
 for(let e of show){
 let age=el-e.t,h=age/340;if(h>1)continue;
 if(e.type==='kick'&&age>45&&age<170&&!meta.quiet){let dx=Math.sign(e.tx-e.x),dy=Math.sign(e.ty-e.y),f=(age-45)/125;ctx.globalAlpha=1-f;for(let j=-2;j<=2;j++){let l=12-Math.abs(j)*3,x=pos(e.x)+dx*(8+12*f)+dy*j*3,y=pos(e.y)+dy*(8+12*f)+dx*j*3;line(x,y,x+l*dx,y+l*dy,j?'#ffc961':'#fffddf',2)}ctx.globalAlpha=1}if(e.type==='attack'&&h<.4)for(let c of e.cells)marks(c,'#ff93256b','#ffdc85');
 if(e.judgeSkill||e.type==='warp')drawJudgeAction(e,age);
 if(e.type==='shatter'){
 const h=Math.min(1,age/310),x=pos(e.x),y=pos(e.y)
 ctx.save();ctx.globalAlpha=1-h
 glow(x,y,22,'#ffd45baf')
 for(let j=0;j<14;j++){let a=j*2.4,r=h*(22+j%4*6);pt(x+Math.cos(a)*r,y+Math.sin(a)*r+12*h*h,3,3,j%2?'#ffce73':'#fffbd0')}
 ctx.restore()
 }
 if(e.type==='summon'){let x=pos(e.x),y=pos(e.y);glow(x,y,28,'#ba7bff99');marks(e,'#a05eff66','#f1c9ff');ctx.save();ctx.translate(x,y);A.actor({k:e.kind,retinue:g.eclipse,id:e.id,hp:2,face:1},meta.quiet?0:t,meta.skin,0,1,false,g.bossId??g.zone);ctx.restore()}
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
 if(e.type==='kick'&&meta.endless>=75&&!meta.quiet){glow(x,y,28,'#79eaff88');for(let j=0;j<8;j++)pt(x+22*h*Math.cos(j*.785),y+22*h*Math.sin(j*.785),3,3,'#acffff')}if(fire&&h<.6){glow(x,y,55,'#ff8c1577');if(!meta.quiet)disk(x,y,Math.round(20*(1-h*1.6)),'#ffe17a')}
 ctx.globalAlpha=1-h;for(let j=0;j<(meta.quiet?4:fire?46:17);j++){let a=j*2.4,r=(fire?60:24)*h*(.5+.5*Math.sin(j*12));pt(x+Math.cos(a)*r,y+Math.sin(a)*r+8*h*h,1+j%3,2,j%2?'#fff9ac':'#ff772a')}ctx.globalAlpha=1
 }}
 ctx.restore();
 if(!seq&&g.phase==='ritual')ritualScene(t);
 if(seq&&el>=seq.end){fx=null;if(!seq.replay)Mix.resolve(seq.old,seq.result,g);hud();if(seq.replay){finish();return}if(g.timer&&g.phase==='clear'&&!meta.quiet)toast('生存成功');else if(seq.result.chain>=2)toast(seq.result.chain===2?'双　杀':seq.result.chain+' 连 杀');
 if(!practice&&g.royal?.won)showVoidReward();else if(['won','lost'].includes(g.phase)){finish()}}
}
function loop(t){
 let dt=t-last;last=t;if(!screen&&!document.hidden){if(g.phase==='play'&&dt<500)g.elapsed+=dt;time+=dt;draw(time);hint()}
 requestAnimationFrame(loop)
}
function animate(old,result,replay=false){
 let actions=[],cursor=0;
 for(let e of result.events){
 let dur=({warp:260,kick:92,fly:148,walk:e.id?65:115,wait:75,shatter:240,summon:150,spike:69,crash:66,attack:83,blast:106})[e.type]||0;
 if(e.judgeSkill)dur=210;actions.push({...e,t:cursor,dur});cursor+=dur}
 let rate=Math.min(1,780/(cursor||1));for(let a of actions){a.t*=rate;a.dur*=rate}
 fx={start:time,actions,old,result,replay,end:cursor*rate+(cursor>170?115:28)};$('#go').style.display='none'
}
function move(d){
 if(fx||screen||g.phase!=='play')return;
 preview=null;let old=E.copy(g),res=E.step(g,d);if(!res){notify('前方有阻挡',900);return}
 commit(old,res)
}
function commit(old,res){
 if(!practice&&g.royal?.won)unlockVoid();
 if(practice){if(res.notes.length)notify(res.notes.join(' · '));animate(old,res);return}
 let before=meta.total;meta.total+=res.earned;g.income=(g.income||old.coins)+res.earned;meta.barrels+=g.blasts-old.blasts;
 meta.hooked+=(g.hooked||0)-(old.hooked||0);meta.triples+=(g.triples||0)-(old.triples||0);
 if(['clear','won'].includes(g.phase)&&E.isBoss(g)&&!g.eclipse&&!meta.lords.includes(g.bossId??g.zone)){meta.lords.push(g.bossId??g.zone);if(meta.lords.length===5)toast('解锁 · 断冠骑士')}
 if(res.chain>=2)meta.doubles++;
 if(['clear','won'].includes(g.phase)){meta.cleared++;if(E.isBoss(g)&&!g.taken)meta.flawless=true}
 if(g.phase==='won'&&g.hp===1)meta.lastStand=true;
 meta.record=Math.max(meta.record,g.combo);
 if(res.events.length&&(!best||res.chain>best.result.chain||res.chain===best.result.chain&&res.events.length>best.result.events.length))best={old,result:res};
 if(g.phase==='lost'||g.phase==='won'){
 meta.plays++;meta.early=g.room<2?meta.early+1:0;
 if(g.phase==='won'){meta.wins++;meta.fast=Math.min(meta.fast||Infinity,g.elapsed);meta.steps=Math.min(meta.steps||Infinity,g.turn)}
 }
 if(res.notes.length){
   const passive=res.notes.find(s=>s.startsWith('永夜汲取')||s.startsWith('虚界裁决'))
   notify(passive||res.notes.join(' · '),passive?2200:1500,!!passive)
 }else until=0;
 price.forEach((v,i)=>{if(v>before&&v<=meta.total)toast('解锁 · '+skins[i])});
 unlock();save();animate(old,res)
}
let pending=null;
function advance(i,ready=false){
 if(fx||g.phase!=='clear')return;
 if(g.event){eventRoom();return}
 if(g.relay){let taken=g.taken,used=g.used;g.second=true;E.loadRoom(g);g.taken=taken;g.shield=0;g.used=used;delete g.used.tip;lastRoom=-1;close();save();toast('第二战 · '+bossTitle());return}
 if(g.camp){camp();return}if(g.choices.length&&i===undefined){pick();return}
 if(!ready&&g.mode===1&&g.room===13){
 pending={i};
 modal('fork','第十五层 · 选择路线','<p class="center small">选择后进入首领战，第十六层重新汇合。</p>'+
 goods('boss',2,'冰墓 · 霜铠守望者','侧移诱敌撞柱 · 滑行与破甲','route:ice','冰墓')+
 goods('boss',3,'骨殿 · 枯骨王','踢灭骨灯 · 拆解护盾','route:bone','骨殿')+btn('back','重新考虑','secondary'));return
 }
 if(!ready&&g.mode===2&&(g.room+1)%5===0){
 pending={i};modal('fork','深渊契约','<p class="center small">仅影响接下来五层，旧契约自动解除。</p>'+
 btn('route:','常规 · 保留地形')+btn('route:narrow','窄巷 · 少一名敌人，更多障碍','secondary')+btn('route:barrel','火药库 · 两根岩柱变为火药桶','secondary')+(g.room>=24?btn('route:hunt','狩猎 · 额外精英，精英房奖励 6 币','secondary'):''));return
 }
 if(!E.next(g,i))return;if(i==='pass')g.income=(g.income??g.coins-2)+2;
 meta.depth=Math.max(meta.depth,g.room+1);if(g.mode===2){let old=meta.endless;meta.endless=Math.max(meta.endless,g.room+1);for(let [f,title] of rewards)if(f>old&&f<=meta.endless)notify('获得 · '+title,2600)}unlock();
 if(E.isBoss(g)){
   const crown=!practice && meta.skin===4 && meta.lords.length>=5;
   if(crown)g.shield++;
   toast(bossTitle()+(crown?' · 断冠守护 盾 +1':''));
 }
 if(Number.isInteger(i)&&!meta.seen.includes(i))meta.seen.push(i);
 until=0;save();close();hud();sfx('open')
}
let focusFrom;
function close(){screen='';$('.shade').hidden=true;$('.dialog').innerHTML='';last=performance.now();hud();if(focusFrom?.isConnected)focusFrom.focus({preventScroll:true});focusFrom=null}
function btn(id,text,cls='primary'){return '<button class="'+cls+'" data-do="'+id+'">'+text+'</button>'}
function modal(id,title,body){
 if($('.shade').hidden)focusFrom=document.activeElement;clearHold();screen=id;$('.shade').hidden=false;$('.dialog').innerHTML='<h2>'+title+'</h2>'+body;$('.dialog').scrollTop=0;$('.dialog').dataset.screen=id;$('.dialog').tabIndex=-1;$('.dialog').focus({preventScroll:true});mixer()
}
function resume(){if(screen==='fork'&&pending){const p=pending;pending=null;if(g.mode===2){g.mod='';advance(p.i,true);return}}if(onTitle){home();return}
 if(g.phase==='lost'||g.phase==='won'){finish();return}close()
}
function pick(){modal('pick','选一件遗物','<p class="center small">此局生效 · 进入'+(g.mode?'第 '+(g.room+2)+' 层':E.rooms[g.room+1])+'</p>'+g.choices.map((k,i)=>btn('pick'+k,sprite('r',k)+'　'+E.relics[k][0]+'<small>'+E.relics[k][1]+'</small>','choice')).join('')+(g.choices.length<3?btn('skipGift','换取 2 枚局内旧币','secondary'):'')+btn('back','再看看棋盘','secondary').replace('class="','style="margin-top:16px" class="'))}
function clock(ms){return Math.floor(ms/60000)+'分'+String(Math.floor(ms/1000)%60).padStart(2,'0')+'秒'}
function finish(){
 if(g.throneTrial)return finishThrone()



 if(practice){modal('end',g.phase==='won'?'演练成功':'演练结束','<p class="center">本次 '+g.turn+' 步 · 剩 '+g.hp+' 心 · 不影响正式进度</p>'+btn(practice.hd?'hdRun':'trial:'+practice.scenario,'再次练习')+(practice.hd?btn('hdReturn','返回试装','secondary'):btn('trialMenu','选择样板战','secondary'))+btn('home','返回营地','secondary'));return}
 let won=g.phase==='won',n=price.findIndex(v=>v>meta.total);
 modal('end',won?'凯旋 · '+E.modes[g.mode]:'止步 · 第 '+(g.room+1)+' 层',
 '<div class="center">'+(won?'封炉熄灭，石门外传来风声。':'致命伤 · '+(g.reason==='b'?bossTitle():causes[g.reason]||E.names[g.reason]||'地牢机关'))+'</div><div class="tally">'+g.kills+' 击杀　'+g.combo+' 连杀　+'+(g.income??g.coins)+' 旧币</div><p class="center small">本局花费 '+((g.income??g.coins)-g.coins)+' · 余额 '+g.coins+'</p><p class="center">'+g.turn+' 步　·　'+clock(g.elapsed)+'</p><p class="center small">累计 '+meta.total+' 枚旧币　'+(n<0?(meta.lords.length===5?'已解锁断冠骑士':'断冠骑士 · 首领 '+meta.lords.length+'/5'):'距「'+skins[n]+'」还差 '+(price[n]-meta.total)+' 枚')+'</p>'+
 (meta.early>=2?'<label><input type="checkbox" id="assist" '+(meta.assist?'checked':'')+'> 加固护甲 · 下局抵消一次伤害</label>':'')+
 btn('restart','再来一局')+btn('home','返回营地')+'<div class="row">'+(best?btn('replay','回放关键一脚','secondary'):'')+btn('skin','外观与记录','secondary')+'</div>')
}
function wardrobe(){modal('skin','骑士服饰','<p class="center small">累计旧币 '+meta.total+'　通关 '+meta.wins+' / '+meta.plays+'　最高 '+meta.record+' 连杀<br>已见遗物 '+meta.seen.length+' 件'+(meta.fast?'<br>最快通关 '+clock(meta.fast)+'　最少 '+meta.steps+' 步':'')+'</p>'
 +[...skins,'断冠骑士','永夜领主',...(meta.voidWin?['虚界裁决者']:[])].map((name,i)=>{
 const locked=i===6?!meta.voidWin:i===5?meta.endless<100:i===4?meta.lords.length<5:meta.total<price[i],active=i===meta.skin
 const label=active?'已装备':!locked?'装备':i===5?'无尽 100 层':i===4?'首领 '+meta.lords.length+'/5':'累计 '+price[i]+' 旧币'
 return '<button class="choice look" data-do="wear'+i+'" aria-pressed="'+active+'" '+(locked?'disabled':'')+'><canvas width="30" height="30" aria-hidden="true"></canvas><span>'+name+(i===4?'<small class="crownBonus">进入首领房时护盾 +1</small>':i===5?'<small class="crownBonus">永夜汲取 · 每房一次<br>受伤时击杀敌人回复 1 心</small>':i===6?'<small class="crownBonus">虚界裁决 · 每位首领一次<br>首次有效踢击伤害 +2</small>':'')+'</span><small>'+label+'</small></button>'
 }).join('')+btn('back',onTitle?'返回营地':'返回游戏'))
 document.querySelectorAll('.look canvas').forEach((c,i)=>{if(i===6){c.width=c.height=64;const a=c.getContext('2d');a.translate(32,32);drawVoidJudge(a,0,false,64)}else{c.width=c.height=64;c.getContext('2d').drawImage(suitTile(i),0,0)}})
}
function audioRow(id,mute,label){
 return '<div class="audio-row"><label for="'+id+'">'+label+'</label><input aria-label="'+label+'音量" id="'+id+'" type="range" min="0" max="100" value="'+meta[id]+'"><label class="audio-mute"><input type="checkbox" id="'+mute+'" '+(meta[mute]?'checked':'')+'> 静音</label></div>'
}
function pause(){
 if(g.phase==='ritual')return;


 modal('pause','暂停 · '+E.label(g)+(g.mod==='barrel'?' · 火药库':g.mod==='narrow'?' · 窄巷':g.mod==='hunt'?' · 狩猎':''),'<div class="center small">'+(g.throneTrial?'试玩 · 满锻造 · 全遗物 · 无奖励':practice?'练习局不计入存档':storage?'本机进度已保存':'存储不可用，请勿刷新')+'　·　'+clock(g.elapsed)+'</div>'+
 '<div class="audio-panel"><h3>声音</h3><p class="small">音乐 · '+Mix.status()+'　'+(meta.mute?'总静音已开启':'三路独立控制')+'</p>'+audioRow('vol','muteFx','音效')+audioRow('music','muteMusic','音乐')+audioRow('ambient','muteAmbient','环境')+'</div>'+'<div class="row"><label><input type="checkbox" id="noShake" '+(meta.noShake?'checked':'')+'> 关闭震屏</label></div><div class="row"><label><input id="quiet" type="checkbox" '+(meta.quiet?'checked':'')+'> 减少动态效果</label><label><input id="left" type="checkbox" '+(meta.left?'checked':'')+'> 左手模式</label></div>'+
 '<div class="row">'+(practice?'':btn('skin','外观与记录','secondary'))+btn('help','玩法图鉴','secondary')+'</div><div class="row">'+(g.throneTrial?btn('throne-'+g.throneTrial,'重新挑战','secondary')+btn('throne','选择首领','secondary'):practice?btn(practice.hd?'hdRun':'trial:'+practice.scenario,'再次练习','secondary')+(practice.hd?btn('hdReturn','返回试装','secondary'):btn('trialMenu','切换练习','secondary')):btn('confirm','重新开局','secondary')+btn('teach','重玩教学','secondary'))+'</div>'+btn('back','继续游戏')+btn('home',g.throneTrial?'退出试玩':practice?'退出练习':'保存并返回营地'))
}
const guides={
 z:'贴身抓击。踢向墙角或地刺。',a:'正面横扫，侧移诱发友伤。',s:'直线射击，让怪物替你挡箭。',h:'金弧挡正面踢击，盾击后三回合可反击。',
 j:'点燃火药桶，及时踢开或用熄火砂。',k:'直线拉动目标，诱导敌人踏刺。',r:'沿预告冲撞，侧移引它撞墙。',n:'普通敌人在祭司存活时留下残骸。蓄力两步复活原种类、半血；每名祭司最多三次。占住残骸或踢断仪式。',d:'放置腐木，踢碎障碍打开通路。',e:'空间牵引标记玩家位置与落点；空间换位转移同伴；临时裂隙持续五步。施法后冷却两步，侧移或踢击可打断。'
};
const bookCards=()=>'<h3>五位首领</h3>'+E.lords.map((n,i)=>goods('boss',i,n,bossTips[i]+['。标准／险境下躲锤才破甲，半血时十字锤预警两步。','。熔浆喷发、环形火浪、焰墙横扫；场地余焰每步伤害玩家。正常炉温3满，半血2满，躲过炉压爆发或踢桶入阀破甲。','。冲锋路径留下4步滑冰面，预警后生成6步冰柱。半血折返，诱撞柱碎甲。','。亮灯轮转仍保留上次踢击进度，连续躲过两轮可反击。','。四种招式随战况和种子换序；半血追加追击射线，残血每轮双重攻击。连续完整躲过两轮，或踢亮镜两次立即破甲。'][i])).join('')+'<h3>十种敌人</h3>'+Object.keys(guides).map(k=>goods('mob',k,E.names[k],guides[k])).join('');
function help(){modal('book','地牢手册',(onTitle?btn('trialMenu','进入样板战'):'')+bookCards()+'<h3>标准与险境</h3><p>铁棺卫面前的金弧表示它会格挡正面踢击。盾击后，脚下的青色短条表示还有几回合不能格挡。第一回合它会休整，后两回合能移动和普通攻击。斧兵也能打到正前方第二格，后期一击扣两颗心。</p><p>远征和无尽的首领有护卫，击破首领即可过关。弱点暴露时每脚基础伤害两点。补给点原地治疗一点，治疗药剂仍能恢复两点。轻松模式沿用旧版节奏。</p><h3>深渊远征</h3><p>远征共 20 层，无尽模式没有终点。每 5 层一场首领战。打开右侧行囊或顶部武器图标使用道具。道具的回合消耗可在行囊查看。第 14 层结束后可选冰墓或骨殿。沿途的商店只花局内旧币。成就解锁开局武器，营地锻造永久提升能力。</p><h3>行动</h3><p>点相邻格或按方向键走一步。遇到敌人就踹飞两格，自己留在原地。按空格或沙漏等待。长按方向或相邻格预览，松手取消。电脑也可按住 Shift 加方向键。</p><h3>活下来</h3><p>斜纹实框是本步攻击或引信爆炸；虚框是蓄力，蓝色虚线是第二束或弩箭目前被挡后的潜在线路；点框是召唤、点火、复生、筑障、空间转移或裂隙。格角数字表示当前重叠的预警来源数，不等于伤害。弩箭当前遮挡物可能被踢走，长按确认实际结算。踢走怪物可打断它。普通小怪互相误伤，首领直接攻击不伤小怪；火药桶爆炸与原有地形伤害仍然有效。每回合最多损失两颗心。</p><h3>地形</h3>'+[E.terrain.f,embersInfo,E.terrain.i,iceTrailInfo,E.terrain.v,temporaryRiftInfo].map(([name,info])=>'<p><strong>'+name+'</strong>　'+info+'</p>').join('')+'<h3>制造连锁</h3><p>撞墙和撞怪都能追加伤害。地刺能点燃相邻的桶，桶碰到障碍会爆炸，波及周围八格。金色裂墙藏着两枚旧币。</p><h3>敌人</h3><p>腐尸贴身抓击。斧兵横扫三格。弩箭会被前方物体拦截。铁棺卫只能被踢退一格。标准与险境中，铸刑官落空才露出炉心，蓄力时可用桶爆炸打断。首领血量跨过 75%、50%、25% 会排队召唤援军，紫格提前预告，援军登场后休整一步。轻松档只在半血召唤一次。</p><p class="small">第 2、4、6 室后选择遗物。清空六室，击倒铸刑官。旧币自动解锁外观。点击远处的怪物或机关查看详情。</p>'+btn('back','知道了'))}
$('.dialog').onclick=e=>{
 let id=e.target.closest('button')?.dataset.do;if(!id)return;sfx('tap');
 menuAction(id);if(id==='back')resume();if(id==='help')help();if(id==='skin')wardrobe();
 if(id.startsWith('wear')){lastRoom=-1;meta.skin=+id.slice(4);save();wardrobe()}
 if(id.startsWith('pick'))advance(+id.slice(4));if(id==='skipGift')advance('pass');
 if(id==='replay'&&best){close();animate(best.old,best.result,true)}

 if(id==='confirm'||id==='teach')modal('confirm','结束当前冒险？','<p>已经获得的旧币和外观会保留。当前房间进度将被覆盖。</p><div class="row">'+btn('back','取消','secondary')+btn(id==='teach'?'tutorial':'restart','确认开始')+'</div>');
 if(id==='tutorial'||id==='restart'){level=g.diff;reset(id==='tutorial',id==='tutorial'?0:g.mode)}
};
$('.dialog').oninput=e=>{let el=e.target;meta[el.id]=el.type==='checkbox'?el.checked:+el.value;mixer();if(['vol','music','ambient','muteMusic','muteFx','muteAmbient'].includes(el.id))saveAudioPrefs();else save()};
$('#go').onclick=()=>advance();$('#pause').onclick=()=>{if(!fx){save();pause()}};$('#book').onclick=()=>{if(!fx)help()};
$('#sound').onclick=()=>{meta.mute=!meta.mute;mixer();if(!meta.mute)initSound();soundIcon();saveAudioPrefs();notify(meta.mute?'已静音':'声音已恢复',1000)};
$('#belt').onclick=e=>{let k=e.target.closest('button')?.dataset.relic;if(k!==undefined&&!fx)modal('relic',E.relics[k][0],'<p>'+E.relics[k][1]+'</p>'+(g.used[k]?'<p class="small">本房已触发</p>':'')+btn('back','返回'))};
function clearHold(){if(held){clearTimeout(held.timer);held.el?.removeAttribute('aria-pressed')}held=null;preview=null;hint()}
function inspect(d){
 let sim=E.copy(g),r=E.step(sim,d);if(!r){preview={events:[],text:'预览 · 前方有阻挡 · 松开取消'};hint();return}
 let n=sim.kills-g.kills,b=E.foes(sim).find(u=>u.k==='b'),p=sim.units[0],extra='';
 if(g.hammerV4&&b?.lock?.kind==='cross'&&b.act.count===1&&!r.hammerHit)
   extra=b.lock.cells.some(q=>E.eq(q,p))?' · 仍在十字内':' · 已离开十字';
 if(r.hammerHit)extra=' · 锤击命中';else if(r.bossHit)extra=' · 首领命中';
 if(r.notes.some(t=>t.includes('火药打断')))extra=' · 可打断';
 if(r.events.some(e=>e.type==='summon'))extra=' · 召唤 '+r.events.filter(e=>e.type==='summon').length+' 怪';

 const q=p,threat=Threats.collect(E,g).map.get(Threats.key(q));
 if(threat?.sources>1)extra+=' · 原预警 '+threat.sources+' 源';
 preview={landing:{x:p.x,y:p.y},loss:r.loss,events:r.events.filter(e=>e.type!=='walk'||!e.id),text:'预览 · '+(r.notes.some(t=>t.includes('挡下'))?'此踢会被挡　':'')+(n?'击杀 '+n+'　':'')+(r.loss?'失去 '+r.loss+' 心':'本回合安全')+extra+' · 松开取消'};hint()
}
function press(e){
 if(fx||screen||held||!e.isPrimary||e.button!==0)return;
 let d=e.currentTarget.dataset.d,q;
 if(!d){let rect=cv.getBoundingClientRect();q={x:Math.floor((e.clientX-rect.left)*(g.n+1)/rect.width+.5),y:Math.floor((e.clientY-rect.top)*(g.n+1)/rect.height+.5)};
 if(!E.inside(q,g.n))return;d=E.dirs.find(d=>E.eq(E.add(g.units[0],d),q)||(E.pull(g,d)&&E.eq(E.add(g.units[0],d,2),q)))}
 if(g.phase!=='play')return;
 e.currentTarget.setPointerCapture(e.pointerId);
 held={d,q,x:e.clientX,y:e.clientY,id:e.pointerId,peek:false,el:e.currentTarget};if(d&&e.currentTarget!==cv)e.currentTarget.setAttribute('aria-pressed','true');
 if(d)held.timer=setTimeout(()=>{if(held){held.peek=true;inspect(d)}},230)
}
function release(e){
 if(!held||held.id!==e.pointerId)return;
 let {peek,d,q}=held;clearHold();if(peek)return;
 if(d)move(d);else if(q){
 const signal=g.signals?.find(a=>E.eq(a,q))
 if(signal&&g.timer&&!E.at(g,q)){notify('增援 · '+E.names[signal.k]+' · '+(g.arrivals[g.batch]-g.local)+' 步后到达，距此格两步内可阻止',3200,true);return}
 const t=E.tile(g,q),info=terrainInfo(t);
 if(info){notify(info.join(' · '),5200,true);return}
 let u=E.at(g,q)||t;if(u?.judge){notify('虚界裁决者 · '+u.act.skill+' · 召唤 '+g.royal.total+'/10',3000,true);return}
 if(u?.retinue){notify(u.k==='e'?'蚀空使徒 · 干扰空间，踢击打断施法':u.k==='n'?'冥冠祭司 · 复生 '+(u.raised||0)+'/2，踩住残骸可阻止':u.k==='h'?'曜盾卫 · 双肩破碎后失去格挡':'暮弓手 · 君王狂暴后可斜射',3000,true);return}if(u?.king){notify(u.open?'核心暴露 · 四面均可攻击':q.x===u.x?'核心封印 · 先破坏左右肩甲':(q.x<u.x?'左':'右')+'肩甲 · 剩余 '+u.armor[Number(q.x>u.x)],2600,true);return}if(u)notify((u.k==='b'?bossTitle():u.icePillar?'临时冰柱':E.names[u.k])+' · '+(({g:'把桶踢入炉阀',q:'新深渊之眼：踢亮镜两次折射光线',l:'踢两次熄灭骨灯',y:(u.corpseKind?E.names[u.corpseKind]+'残骸 · ':'')+'占住残骸阻止复生'})[u.k]||{p:'点身旁的格子移动或踢击',o:'碰撞爆炸，波及八格',t:'刺伤目标，点燃相邻桶',w:'把怪物踢到墙上',c:'击碎可得 2 枚旧币'}[u.k]||(u.hp+' 生命 · '+(E.guardWait(g,u)?'格挡冷却 '+E.guardWait(g,u)+' 回合':E.blocks(g,u)?'正面格挡':({hit:'即将攻击',rest:'正在休整',walk:'准备移动',aim:'正在蓄力',open:'炉心暴露'})[u.act.type]))),2400);else notify('只能走到相邻的格子',1000)}
}
for(let el of [cv,...document.querySelectorAll('.pad button')]){
 el.onpointerdown=press;el.onpointerup=release;el.onpointercancel=clearHold;el.onlostpointercapture=clearHold;el.oncontextmenu=e=>e.preventDefault();
 if(el!==cv)el.onclick=e=>{if(e.detail===0&&!held&&!screen&&!fx)move(el.dataset.d)};
 el.onpointermove=e=>{if(held&&(Math.hypot(e.clientX-held.x,e.clientY-held.y)>16||e.clientX<el.getBoundingClientRect().left||e.clientX>el.getBoundingClientRect().right||e.clientY<el.getBoundingClientRect().top||e.clientY>el.getBoundingClientRect().bottom))clearHold()}
}
window.addEventListener('pointerdown',initSound,true);
const map={ArrowUp:'u',ArrowDown:'d',ArrowLeft:'l',ArrowRight:'r',KeyW:'u',KeyS:'d',KeyA:'l',KeyD:'r',Space:'x'};
window.addEventListener('keydown',e=>{
 if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;initSound();
 if(!screen&&e.code==='Space'&&document.activeElement?.matches('.pad button'))return;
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
window.onkeyup=e=>{if(!held&&(e.key==='Shift'||!e.shiftKey)){preview=null;hint()}};window.addEventListener('blur',clearHold);window.addEventListener('resize',clearHold);window.addEventListener('orientationchange',clearHold);
function suspend(){clearHold();save();if(!screen&&g.phase==='play'){fx=null;pause()}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else last=performance.now()});window.addEventListener('pagehide',suspend);
if(!g)g=E.create(0,12,0,[],1,true);
if(g.timer&&g.phase==='play'&&!g.arrivals){E.prepareSurvival(g);if(!g.local)E.plan(g)}hot=resumed&&!!meta.active;level=g.diff;if(resumed&&(restored||migrated))save();hud();draw(0);home();if(g.phase==='ritual'){onTitle=false;$('#home').hidden=true;close()}requestAnimationFrame(loop)
})();
