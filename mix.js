
'use strict';
// The game already uses procedural WebAudio. Preserve its original motifs and
// make soundtrack transitions a function of committed board state, not idle time.
const AudioDirector=(()=>{
 const boss=g=>g?.units?.find(u=>u.k==='b'&&u.hp>0),unit=(g,id)=>g?.units?.find(u=>u.id===id);
 function direct(g){
  if(!g||g.phase!=='play')return false;
  const p=g.units[0];if(!p)return false;
  if(g.units.some(u=>u.k==='o'&&u.hp>0&&u.fuse&&Math.max(Math.abs(u.x-p.x),Math.abs(u.y-p.y))<=2))return true;
  // Archer lanes stop at the current blocker; a speculative preview must not count.
  if(typeof Threats!=='undefined'&&typeof Dungeon!=='undefined'){
   const q=Threats.collect(Dungeon,g).map.get(Threats.key(p));
   return !!q?.entries.some(e=>['hit','aim','fuse'].includes(e.kind))
  }
  return g.units.some(u=>u.hp>0&&u.k!=='p'&&['hit','aim'].includes(u.act?.type)&&!['点火','复生','筑障','换位'].includes(u.act.skill)&&u.act.cells.some(c=>c.x===p.x&&c.y===p.y))
 }
 const roomKey=g=>[g?.seed,g?.mode,g?.room,g?.zone,g?.bossId,g?.practiceKind||''].join('/');
 function newState(){return {key:'',kind:'title',zone:0,bossId:0,half:false,critical:false,open:false,combat:false,safe:0,turn:-1,phase:'title'}}
 function base(g,on){
  if(on||!g)return {key:'title',kind:'title',zone:0,bossId:0,half:false,critical:false,open:false,combat:false,safe:0,turn:-1,phase:'title'};
  const b=boss(g),z=g.zone||0,ended=g.phase!=='play',threat=direct(g);
  return {key:roomKey(g),kind:ended?'ended':b?'boss':threat?'combat':'explore',zone:z,bossId:b?.bossId??g.bossId??z,half:!!b&&b.hp*2<=(b.maxHP||b.hp),critical:!!b&&b.hp*4<=(b.maxHP||b.hp),open:!!b?.open,combat:threat,safe:0,turn:g.turn,phase:g.phase}
 }
 function advance(previous,g,on,old=null,result=null,actual=false){
  const next=base(g,on),cues=[];
  if(next.key!==previous.key||previous.turn>next.turn||next.kind==='title')return {state:next,cues};
  const advanced=next.turn>previous.turn;
  if(next.kind==='explore'||next.kind==='combat'){
   const events=result?.events||[],strike=events.find(e=>e.type==='kick'&&e.id===0),damage=events.filter(e=>e.type==='hurt'&&unit(old,e.id)&&!['p','o'].includes(unit(old,e.id).k));
   const struck=actual&&(!!result?.chain||damage.some(e=>strike&&unit(old,e.id).x===strike.tx&&unit(old,e.id).y===strike.ty)||damage.length>0&&events.some(e=>e.type==='blast'&&e.id===-1||e.type==='spike'&&e.id===0));
   if(direct(g)||struck){next.combat=true;next.safe=0}
   else if(previous.combat){next.safe=previous.safe+(advanced?1:0);next.combat=next.safe<2}
   next.kind=next.combat?'combat':'explore'
  }
  if(actual&&old&&old.phase==='play'&&previous.phase==='play'){
   if(next.phase!=='play')cues.push(next.phase==='won'?'won':next.phase==='lost'?'lost':'clear');
   else if(next.kind==='boss'){
    const before=boss(old),after=boss(g);
    if(before&&after){
     const max=after.maxHP||after.hp,wasHalf=before.hp*2<=max,wasCritical=before.hp*4<=max;
     // One bridge, even when a single blow crosses both thresholds.
     if(!wasCritical&&next.critical)cues.push('critical');
     else if(!wasHalf&&next.half)cues.push('phase2');
     const broken=!before.open&&after.open || result.notes?.some(s=>s.includes('破甲')&&s.includes('次行动'));
     if(broken&&after.open)cues.push('armor')
    }
   }
  }
  return {state:next,cues}
 }
 return {newState,advance,direct,base}
})();
const Mix=(()=>{
 if(typeof window==='undefined'||typeof document==='undefined')return null;
 let ac,lim,buses={},noise=null,clock=null,m={},g=null,title=true,screen='',state=AudioDirector.newState(),mode='',step=0,next=0,duckUntil=0;
 let started=false,background=false,playable=false,active=new Set(),resolved=new WeakSet();
 const channel={music:['music','muteMusic',42],fx:['vol','muteFx',65],ambient:['ambient','muteAmbient',24]};
 // Original four themes from the previous version. Zone and boss variants are
 // separate arrangements on the same synthesis engine, not sampled recordings.
 const themes=[
  [[0,7,12,15,14,7,10,5],[0,-5,-2,-7,0,3,-5,-2]],
  [[0,3,7,8,3,10,7,2],[0,0,-4,-5,-2,3,-5,-1]],
  [[0,2,7,14,12,10,5,7],[0,-2,-7,3,0,-5,3,-2]],
  [[0,1,7,3,10,6,5,1],[0,-6,-5,-2,0,-1,3,-5]]
 ];
 const bossThemes=[
  {root:38,mel:[0,1,7,3,10,6,5,1],bass:themes[3][1],beat:.30,voice:'triangle',metal:1},
  {root:36,mel:[0,7,1,0,6,5,3,1],bass:[0,0,-5,-6,0,3,-2,-6],beat:.29,voice:'sawtooth',metal:2},
  {root:43,mel:[0,7,14,10,12,5,2,7],bass:[0,-2,-5,3,-2,0,-7,-2],beat:.32,voice:'sine',metal:3},
  {root:39,mel:[0,3,10,6,7,3,1,6],bass:[0,-5,3,-2,0,-6,-5,-2],beat:.34,voice:'triangle',metal:4},
  {root:41,mel:[0,6,13,7,3,10,1,6],bass:[0,-6,-1,-5,2,-3,-6,-1],beat:.275,voice:'triangle',metal:5}
 ];
 const region=[
  {root:38,beat:.36,air:74,sweep:.85,filter:550},
  {root:36,beat:.33,air:43,sweep:.45,filter:240},
  {root:43,beat:.365,air:87,sweep:1.015,filter:1550},
  {root:39,beat:.38,air:58,sweep:.72,filter:410},
  {root:41,beat:.33,air:80,sweep:1.12,filter:760}
 ];
 const modeKey=s=>s.kind==='title'?'title':s.kind==='ended'?'ended':s.kind==='boss'?'boss-'+s.bossId:'zone-'+s.zone;
 const now=()=>ac.currentTime;
 function enabled(name){return !m.mute&&!document.hidden&&!background&&!m[channel[name][1]]&&Number(m[channel[name][0]]??channel[name][2])>0}
 function level(name){
  if(!enabled(name))return 0;
  let vol=Math.min(100,Math.max(0,Number(m[channel[name][0]]??channel[name][2])))/100;
  if(name==='music'){if(screen&&!title)vol*=.34;if(ac&&now()<duckUntil)vol*=.35}
  if(name==='ambient'&&screen&&!title)vol*=.7;
  return vol
 }
 let targets={};
 function volume(force=false){
  if(!ac)return;
  for(let name of Object.keys(channel)){
   const val=level(name);
   if(force||targets[name]!==val){buses[name].gain.cancelScheduledValues(now());buses[name].gain.setTargetAtTime(val,now(),.025);targets[name]=val}
  }
 }
 function track(node,amp,name){
  const v={node,amp,name};active.add(v);node.onended=()=>{active.delete(v);try{node.disconnect();amp.disconnect()}catch{}};
  return v
 }
 function cancel(names,immediate=false){
  if(!ac)return;let t=now();
  for(const v of active)if(names.includes(v.name)){
   try{const g=v.amp.gain;if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(t);else g.cancelScheduledValues(t);g.setTargetAtTime(.00001,t,.008);v.node.stop(t+(immediate?0:.04))}catch{}
  }
 }
 function voice(f,t,d,v,{type='sine',bus='music',attack=.018,fall=1,isNoise=false,filter='lowpass'}={}){
  if(!ac||!enabled(bus)||!Number.isFinite(f)||!Number.isFinite(t))return;
  t=Math.max(t,now());d=Math.max(.025,d);attack=Math.min(d*.35,Math.max(.003,attack));v=Math.max(.00002,Math.min(v,.85));
  const a=ac.createGain(),n=isNoise?ac.createBufferSource():ac.createOscillator();let p;
  if(isNoise){const fl=ac.createBiquadFilter();fl.type=filter;fl.Q.value=.7;n.buffer=noise;n.loop=true;n.connect(fl);fl.connect(a);p=fl.frequency}
  else{n.type=type;n.connect(a);p=n.frequency}
  p.setValueAtTime(Math.max(16,f),t);if(fall!==1)p.exponentialRampToValueAtTime(Math.max(16,f*fall),t+d);
  a.gain.setValueAtTime(.00001,t);a.gain.linearRampToValueAtTime(v,t+attack);a.gain.exponentialRampToValueAtTime(.00001,t+d);
  a.connect(buses[bus]);track(n,a,bus);n.start(t);n.stop(t+d+.012);
 }
 function note(n,t,d,v,type='triangle',bus='music',attack=.018,fall=1){voice(440*2**((n-69)/12),t,d,v,{type,bus,attack,fall})}
 function pulse(f,to,dur,gain,delay=0,n=false,bus='fx'){voice(f,now()+delay,dur,gain,{bus,attack:.007,fall:to/f,isNoise:n})}
 function drum(t,accent=1,metal=0){
  voice(100,t,.22,.20*accent,{bus:'music',attack:.004,fall:.32});
  if(metal===2||metal===1){note(46,t+.025,.18,.06*accent,'triangle');note(66,t+.032,.11,.035*accent,'triangle')}
  else if(metal===3){note(83,t+.025,.28,.035*accent,'sine');note(90,t+.064,.22,.022*accent,'sine')}
  else if(metal===4)note(53,t+.035,.3,.05*accent,'triangle');
  else if(metal===5){note(70,t+.026,.23,.036*accent,'sine');note(76,t+.07,.22,.025*accent,'sine')}
 }
 function airAt(s,t,b,bar,i){
  const reg=region[s.zone]||region[0];
  if(i===0){
   voice(reg.filter,t,b*12,.052,{bus:'ambient',attack:.55,isNoise:true,fall:s.zone===2?1.4:.7,filter:'bandpass'});
   note(reg.air,t+.12,b*8,.07,s.zone===1?'triangle':'sine','ambient',.19,reg.sweep)
  }
  if(i===5&&(bar%4===1||bar%4===3))note(reg.air+([12,-12,7,5,9][s.zone]),t,b*2.5,.031,'sine','ambient',.04);
 }
 function scoreAt(s,t,j){
  const z=s.zone||0,boss=s.kind==='boss',reg=region[z]||region[0];
  const bar=(j>>3)%32,i=j%8,phrase=Math.floor(bar/8),combat=boss||s.kind==='combat';
  const spec=boss?bossThemes[s.bossId]||bossThemes[0]:null;
  const theme=themes[s.kind==='title'?0:z>=2?2:1],beat=spec?.beat??(s.kind==='title'?.42:reg.beat);
  const bass=spec?.bass||theme[1],mel=spec?.mel||theme[0],root=(spec?.root??(s.kind==='title'?38:reg.root))+bass[bar%8];
  const offset=[0,2,0,4][phrase],motif=mel[(i+offset+(bar%2&&phrase===3?1:0))%8],pitch=root+motif;
  // 32 bars, four distinct eight-bar phrases. The threat layer alters rhythm
  // on the next scheduled eighth-note without restarting the musical clock.
  const density=[1,.88,.54,1.13][phrase],tone=spec?.voice||'triangle';
  if(i===0){note(root,t,beat*8.6,.15*density,'triangle','music',.17);note(root+7,t,beat*7.6,.049*density,'sine','music',.24)}
  if((phrase===2?[0,5]:phrase===1?[0,3,7]:[0,3,6]).includes(i)||boss&&phrase===3&&i===5){
   note(pitch+12,t,beat*(phrase===2?4.8:3.2),.098*density,tone,'music',.015);
   if(phrase!==2||bar%2===0)note(pitch+24,t+.028,beat*1.8,.027*density,'sine');
   if(boss&&s.bossId===2){note(pitch+19,t+beat*.8,beat*2.3,.023,'sine');note(pitch+24,t+beat*1.55,beat*1.5,.014,'sine')}
  }
  if(combat&&([0,4].includes(i)||i===6&&phrase!==2||boss&&s.half&&i===3||boss&&s.critical&&[1,2,5,7].includes(i))){
   drum(t,boss?(s.critical?.95:s.half?.85:.75):phaseAccent(i,phrase),spec?.metal||0);
   if(i!==0)note(root+((i===6||i===7)?7:0),t,beat*.85,.078,'triangle','music',.009)
  }
  if(combat&&([2,6].includes(i)||boss&&s.critical&&i%2===1)&&phrase!==2||boss&&s.critical&&i===5)
   voice(boss&&s.bossId===2?3300:2100,t,.09,.034,{bus:'music',attack:.005,isNoise:true,fall:.7,filter:'highpass'});
  if(boss&&s.critical&&i%2===0)note(root+12+mel[i],t,beat*.7,.051,'triangle','music',.007);
  if(s.kind!=='title')airAt(s,t,beat,bar,i);else if(i===0)note(62,t,beat*12,.045,'sine','ambient',.4);
  return beat
 }
 function phaseAccent(i,p){return i===0?.9:p===2?.5:.65}
 function changeTheme(){
  if(!ac)return;
  const key=modeKey(state);
  if(key===mode)return;
  cancel(['music','ambient']);mode=key;step=0;next=now()+.045;duckUntil=0;volume();
  if(state.kind==='boss'&&playable){
   const b=bossThemes[state.bossId]||bossThemes[0];
   [0,b.mel[1],b.mel[2]].forEach((q,i)=>note(b.root+12+q,next+i*.14,.74,.108,b.voice))
  }
 }
 function tick(){
  if(!ac||ac.state!=='running'||document.hidden||background||!started)return;
  volume();changeTheme();
  if(m.mute||state.kind==='ended'){next=now()+.035;return}
  let t=now();if(next<t-.08)next=t+.035;else if(next<t)next=t+.006;
  // Short lookahead: score state is read on every beat. No overlapping queues.
  while(next<t+.12){next+=scoreAt(state,next,step);step=(step+1)%256}
 }
 function bridge(kind){
  if(!ac||!playable||document.hidden||background||m.mute)return;
  const b=bossThemes[state.bossId]||bossThemes[0],t=Math.max(now()+.018,next-.015);
  const notes=kind==='critical'?[0,3,6,1]:[0,7,12,10];
  notes.forEach((q,i)=>note(b.root+12+q,t+i*.075,.23,.095,b.voice,'music',.008));
 }
 function effect(k){
  if(!ac||!playable||!enabled('fx')||ac.state!=='running')return;
  let hit=(freq,vol=.26,del=0)=>{pulse(freq,32,.24,vol,del);pulse(3200,90,.2,vol*.7,del,true)},clang=(f,v=.08,del=0)=>{pulse(f,f*.93,.24,v,del);pulse(f*1.63,f*1.51,.19,v*.5,del)};
  switch(k){
   case 'kick':pulse(1900,260,.08,.18,0,true);hit(178,.35,.05);clang(770,.095,.05);break;
   case 'walk':pulse(790,90,.14,.12,0,true);pulse(110,48,.09,.09);break;
   case 'fly':pulse(240,2000,.15,.10,0,true);break;
   case 'crash':hit(118,.31);pulse(2800,650,.35,.13,.035,true);break;
   case 'spike':clang(2370,.08);clang(1370,.08,.03);hit(145,.16);break;
   case 'blast':hit(95,.46);pulse(4000,80,.64,.40,0,true);pulse(70,24,.65,.23,.02);break;
   case 'break':for(let i=0;i<5;i++)pulse(1700+i*260,280,.14,.10,i*.035,true);break;
   case 'armor':pulse(3500,240,.28,.32,0,true);clang(1130,.17,.03);clang(620,.12,.13);break;
   case 'hit':hit(120,.27);break;
   case 'attack':pulse(320,3200,.17,.19,0,true);break;
   case 'coin':clang(1920,.065);clang(2400,.06,.03);break;
   case 'open':pulse(450,90,.5,.20,0,true);clang(350,.085,.1);break;
   case 'summon':pulse(170,430,.26,.13);clang(540,.085,.06);break;
   case 'clear':[50,57,62].forEach((n,i)=>note(n,now()+i*.12,.49,.12,'triangle','fx'));break;
   case 'won':[50,57,62,65,69].forEach((n,i)=>note(n,now()+i*.18,.66,.135,'triangle','fx'));break;
   case 'lost':[53,48,42,38].forEach((n,i)=>note(n,now()+i*.16,.57,.14,'triangle','fx'));break;
   case 'unlock':[62,69,74].forEach((n,i)=>note(n,now()+i*.12,.43,.10,'triangle','fx'));break;
   case 'wait':clang(430,.038);break;
   default:pulse(1200,540,.06,.055)
  }
 }
 function voiceEnemy(kind,zone=0){
  if(!ac||!playable||!enabled('fx')||ac.state!=='running')return;
  const freq={j:180,k:870,r:1180,n:370,d:98,e:608,h:740,a:224,z:110,s:900,b:[180,92,1160,413,564][zone]}[kind];
  if(freq){pulse(freq,freq*.55,.20,.075);pulse(freq*1.5,freq*.77,.23,.045,.04)}
 }
 function setState(s,cues=[],play=true){
  state=s;changeTheme();
  if(!play)return;
  for(const k of cues){
   if(k==='phase2'||k==='critical')bridge(k);
   else if(k==='armor'){if(ac){duckUntil=now()+.43;volume()}effect(k)}
   else effect(k)
  }
 }
 function update(meta,game,s,on){
  m=meta;g=game;title=on;screen=s;
  let r=AudioDirector.advance(state,g,on);
  setState(r.state,[],false);volume();
 }
 function resolve(old,result,game){
  if(result&&resolved.has(result))return;if(result)resolved.add(result);
  const r=AudioDirector.advance(state,game,false,old,result,true);
  setState(r.state,r.cues,true);
 }
 function init(){
  if(m.mute||document.hidden||background)return;
  try{
   if(!ac){
    ac=new (window.AudioContext||window.webkitAudioContext)();
    lim=ac.createDynamicsCompressor();lim.threshold.value=-13;lim.ratio.value=6;lim.connect(ac.destination);
    for(let name of Object.keys(channel)){buses[name]=ac.createGain();buses[name].gain.value=0;buses[name].connect(lim)}
    noise=ac.createBuffer(1,ac.sampleRate*1.5,ac.sampleRate);let z=noise.getChannelData(0),seed=9713;
    for(let i=0;i<z.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;z[i]=seed/2147483648-1}
    started=true;clock=setInterval(tick,65);mode='';next=now()+.035;volume(true)
   }
   playable=true;
   if(ac.state==='suspended')ac.resume().catch(()=>{});
   tick()
  }catch{}
 }
 function suspend(){
  background=true;if(!ac)return;cancel(['music','fx','ambient'],true);volume();ac.suspend().catch(()=>{})
 }
 function resume(){
  background=false;if(!ac||!playable)return;
  next=now()+.04;volume();if(!m.mute)ac.resume().catch(()=>{});tick()
 }
 document.addEventListener('visibilitychange',()=>document.hidden?suspend():resume());
 window.addEventListener('pagehide',suspend);window.addEventListener('pageshow',resume);
 function status(){return state.kind==='boss'?state.critical?'首领 · 残血':state.half?'首领 · 二阶段':'首领战':({title:'营地',explore:'探索',combat:'交战',ended:'战斗结束'})[state.kind]}
 return {init,update,resolve,fx:effect,voice:voiceEnemy,suspend,resume,status}
})();
if(typeof module!=='undefined')module.exports=AudioDirector;
