'use strict';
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
  return {key:roomKey(g),score:b?.judge?'judge':b?.king?'king':'',kind:ended?'ended':b?'boss':threat?'combat':'explore',zone:z,bossId:b?.bossId??g.bossId??z,half:!!b&&b.hp*2<=(b.maxHP||b.hp),critical:!!b&&b.hp*4<=(b.maxHP||b.hp),open:!!b?.open,combat:threat,safe:0,turn:g.turn,local:g.local,phase:g.phase}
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
   if(next.phase!=='play')cues.push(next.phase==='lost'?'lost':next.phase==='won'&&!g.sample?'won':boss(old)?'defeated':'clear');
   else if(next.kind==='boss'){
    const before=boss(old),after=boss(g);
    if(before&&after){
     const max=after.maxHP||after.hp,wasHalf=before.hp*2<=max,wasCritical=before.hp*4<=max;
     // One bridge, even when a single blow crosses both thresholds.
     if(!wasCritical&&next.critical)cues.push('critical');
     else if(!wasHalf&&next.half)cues.push('phase2');
     const broken=!before.open&&after.open || result?.notes?.some(s=>s.includes('破甲')&&s.includes('次行动'));
     if(broken)cues.push('armor');
     if(!broken&&next.bossId===1&&(after.heat||0)>(before.heat||0))cues.push('heat');
    }
   }
  }
  return {state:next,cues}
 }
 return {newState,advance,direct,base}
})();
const Mix=(()=>{
 if(typeof window==='undefined'||typeof document==='undefined')return null;
 const channel={music:['music','muteMusic',42],fx:['vol','muteFx',65],ambient:['ambient','muteAmbient',24]};
 const groups=['bed','detail','cue','ambient'];
 const instruments={
  lute:   {harm:[1,.53,.35,.17,.12,.06],cut:2100,close:530,a:.009,hold:.24},
  reed:   {harm:[1,.15,.46,.04,.19,.06],cut:1140,close:490,a:.046,hold:.72},
  glass:  {harm:[1,.035,.36,.01,.16,.01,.09],cut:2800,close:1150,a:.008,hold:.32},
  wood:   {harm:[1,.18,.31,0,.04,0,.12],cut:1800,close:440,a:.008,hold:.19},
  mist:   {harm:[1,.13,.06],cut:1500,close:740,a:.09,hold:.55},
  brass:  {harm:[1,.6,.51,.32,.19,.1,.07,.046],cut:1630,close:590,a:.037,hold:.76},
  strings:{harm:[1,.42,.29,.23,.16,.12,.09,.076,.044],cut:2260,close:830,a:.045,hold:.81},
  guitar: {harm:[1,.79,.55,.38,.26,.17,.14,.1,.055],cut:1740,close:410,a:.012,hold:.49},
  choir:  {harm:[1,.28,.66,.43,.17,.08,.15,.04],cut:1900,close:1100,a:.135,hold:.81},
  lead:   {harm:[1,.48,.14,.27,.12,.115,.05],cut:2060,close:1060,a:.016,hold:.73},
  boot:   {harm:[1,.39,.235,.19,.065,.09,.034],cut:2180,close:1300,a:.019,hold:.82}
 };
 const bossMode=s=>s.kind==='boss'?'boss-'+(s.score||s.bossId):s.kind==='title'?'title':'zone-'+s.zone;
 let ac,duckGain,noise,mode='',step=0,next=0,entry=false,background=false,pending=null,arrangement;
 let m={},screen='',title=true,state=AudioDirector.newState(),duckUntil=0,duckFloor=1;
 const active=new Set(),buses={},outputs={},waves={},targets={},resolved=new WeakSet();
 const now=()=>ac.currentTime;
 function enabled(name){return !m.mute&&!document.hidden&&!background&&!m[channel[name][1]]&&Number(m[channel[name][0]]??channel[name][2])>0}
 function volume(force=false){
  if(!ac)return;
  for(const [name,[slider,,fallback]] of Object.entries(channel)){
   let level=enabled(name)?Math.min(100,Math.max(0,Number(m[slider]??fallback)))/100:0;
   if(screen&&!title)level*=name==='music'?.36:name==='ambient'?.70:1;
   if(force||targets[name]!==level){
    buses[name].gain.setTargetAtTime(level,now(),.024);targets[name]=level;
    if(!level&&name!=='fx')cancel(name==='music'?groups.slice(0,3):['ambient']);
   }
  }
 }
 function track(node,amp,filter,group,t){
  const v={node,amp,group,t,stopping:false};active.add(v);
  node.onended=()=>{active.delete(v);node.disconnect();amp.disconnect();if(filter)filter.disconnect()};
 }
 function cancel(names,fade=.065){
  if(!ac)return;
  const t=now();
  for(const v of active)if(!v.stopping&&names.includes(v.group)){
   v.stopping=true;
   const gain=v.amp.gain;
   if(v.t>=t||!fade){v.node.stop(t);continue}
   if(gain.cancelAndHoldAtTime)gain.cancelAndHoldAtTime(t);else gain.cancelScheduledValues(t);
   gain.setTargetAtTime(.00001,t,fade/5);v.node.stop(t+fade);
  }
 }
 function playVoice(freq,t,d,v,options){
  const {group,attack,hold=0,fall=1,wave,type='sine',isNoise=false,filter,cut,close}=options;
  if(!ac||!enabled(['bed','detail','cue'].includes(group)?'music':group))return;
  t=Math.max(t,now());d=Math.max(.025,d);
  const a=ac.createGain(),n=isNoise?ac.createBufferSource():ac.createOscillator();
  let fl;
  if(filter){
   fl=ac.createBiquadFilter();fl.type=filter;fl.Q.value=isNoise?.68:.33;n.connect(fl);fl.connect(a);
   fl.frequency.setValueAtTime(Math.max(16,cut),t);
   if(close)fl.frequency.exponentialRampToValueAtTime(Math.max(16,close),t+d*.73);
  }else n.connect(a);
  if(isNoise){n.buffer=noise;n.loop=true}
  else{
   if(wave)n.setPeriodicWave(wave);else n.type=type;
   n.frequency.setValueAtTime(Math.max(16,freq),t);
   if(fall!==1)n.frequency.exponentialRampToValueAtTime(Math.max(16,freq*fall),t+d);
  }
  const peak=t+Math.max(.003,Math.min(d*.32,attack));
  a.gain.setValueAtTime(.00001,t);a.gain.linearRampToValueAtTime(v,peak);
  if(hold)a.gain.exponentialRampToValueAtTime(v*hold,t+d*.64);
  a.gain.exponentialRampToValueAtTime(.00001,t+d);
  a.connect(outputs[group]);track(n,a,fl,group,t);n.start(t);n.stop(t+d+.008);
 }
 function tone(kind,n,t,d,v,group='bed'){
  const p=instruments[kind],f=440*2**((n-69)/12),cut=Math.max(p.cut,f*2.05);
  playVoice(f,t,d,v,{group,attack:p.a,hold:p.hold,wave:waves[kind],filter:'lowpass',cut,close:Math.max(p.close,f*1.62)});
 }
 function noiseAt(t,d,v,cut,close,group,filter='bandpass',attack=.004){
  playVoice(0,t,d,v,{group,attack,isNoise:true,filter,cut,close});
 }
 const oscillator=(f,t,d,v,group,fall,attack=.004)=>playVoice(f,t,d,v,{group,attack,fall});
 function drum(kind,t,v,group='bed'){
  switch(kind){
   case 'kick':
   case 'furnace-kick':
   case 'frost-kick':
    oscillator(126,t,.205,.47*v,group,.29);oscillator(184,t,.074,.108*v,group,.45);
    if(kind==='furnace-kick')oscillator(382,t,.102,.145*v,group,.76);
    if(kind==='frost-kick')oscillator(350,t,.095,.145*v,group,.82);
    break;
   case 'snare':noiseAt(t,.16,.27*v,1900,1010,group);oscillator(215,t,.11,.145*v,group,.52);break;
   case 'anvil':oscillator(388,t,.29,.20*v,group,.89);oscillator(971,t,.16,.103*v,group,.81);noiseAt(t,.083,.17*v,1910,1350,group);break;
   case 'bone':oscillator(590,t,.096,.16*v,group,.64);noiseAt(t,.09,.15*v,1150,690,group);break;
   case 'rim':oscillator(429,t,.087,.11*v,group,.8);noiseAt(t,.075,.115*v,1360,1040,group);break;
   case 'hat':noiseAt(t,.075,.134*v,4400,2530,group);break;
   case 'vent':noiseAt(t,.31,.21*v,1430,810,group,'bandpass',.029);break;
  }
 }
 const audio={tone,drum,air:(cut,t,d,v,sweep)=>noiseAt(t,d,v,cut,cut*sweep,'ambient','bandpass',.44)};
 function pulse(f,to,dur,gain,delay=0,n=false){
  if(n)noiseAt(now()+delay,dur,gain,f,to,'fx','lowpass',.007);
  else oscillator(f,now()+delay,dur,gain,'fx',to/f,.007);
 }
 function fxNote(n,t,d,v){playVoice(440*2**((n-69)/12),t,d,v,{group:'fx',attack:.018,type:'triangle'})}
 function duck(level,duration){
  if(!ac||background||!enabled('music'))return;
  const t=now(),p=duckGain.gain;
  duckFloor=t<duckUntil?Math.min(duckFloor,level):level;duckUntil=Math.max(t+duration,duckUntil);
  p.cancelScheduledValues(t);p.setTargetAtTime(duckFloor,t,.012);p.setTargetAtTime(1,duckUntil,.055);
 }
 function recoverBed(){
  if(!ac)return;
  const t=now();duckUntil=t;duckGain.gain.cancelScheduledValues(t);duckGain.gain.setTargetAtTime(1,t,.028);
 }
 function effect(k){
  if(!ac||ac.state!=='running'||!enabled('fx'))return;
  if(['kick','crash','blast'].includes(k))duck(k==='blast'?.58:.70,k==='blast'?.22:.12);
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
   case 'unlock':[62,69,74].forEach((n,i)=>fxNote(n,now()+i*.12,.43,.10));break;
   case 'wait':clang(430,.038);break;
   default:pulse(1200,540,.06,.055)
  }
 }
 function voiceEnemy(kind,zone=0){
  if(!ac||!enabled('fx')||ac.state!=='running')return;
  const freq={j:180,k:870,r:1180,n:370,d:98,e:608,h:740,a:224,z:110,s:900,b:[180,92,1160,413,564][zone]}[kind];
  if(freq){pulse(freq,freq*.55,.20,.075);pulse(freq*1.5,freq*.77,.23,.045,.04)}
 }
 function sync(s,restart=false){
  if(!ac||s.kind==='ended')return;
  const key=bossMode(s);
  if(key===mode&&!restart)return;
  cancel(groups);recoverBed();pending=null;
  mode=key;arrangement=s;step=0;next=now()+.050;
  entry=s.kind==='boss'&&!s.half&&!s.critical&&s.local===0&&!background;
 }
 // Only decode the current encounter. Loop points are measured in seconds.
 let cacheKey='',pcm=null,failed=false,voice=null;
 const cuts={king:['踏碎日冕',96],judge:['折跃终裁',81.8181875]};
 function eclipseLoop(){
  const id=state.score;
  if(!id||!enabled('music'))return false;
  if(cacheKey!==id){
   cacheKey=id;pcm=null;failed=false;
   const data=document.getElementById('ost-'+id);
   if(!data){failed=true;return false}
   const raw=atob(data.textContent.trim());
   const bytes=Uint8Array.from(raw,c=>c.charCodeAt(0));
   ac.decodeAudioData(bytes.buffer).then(b=>{
    if(cacheKey===id)pcm=b;
   }).catch(()=>{if(cacheKey===id)failed=true});
  }
  if(failed)return false;
  if(!pcm)return true;
  if(!voice||voice.stopping){
   const n=ac.createBufferSource(),amp=ac.createGain(),f=ac.createBiquadFilter();
   n.buffer=pcm;n.loop=true;
   const len=cuts[id][1],padding=Math.max(0,pcm.duration-len);
   n.loopStart=padding>.022?1105/48000:0;
   n.loopEnd=Math.min(n.loopStart+len,pcm.duration);
   f.type='lowpass';f.Q.value=-3;
   n.connect(f);f.connect(amp);amp.connect(duckGain);
   const t=now()+.012;
   amp.gain.value=.83;
   voice={node:n,amp,filter:f,group:'bed',t,stopping:false};
   const v=voice;active.add(v);
   n.onended=()=>{active.delete(v);n.disconnect();amp.disconnect();f.disconnect();if(voice===v)voice=null};
   n.start(t,n.loopStart);
  }
  const color=state.critical?19500:state.half?14500:10000;
  if(voice.color!==color){
   voice.color=color;
   voice.filter.frequency.setTargetAtTime(color,now(),.095);
  }
  return true;
 }

 function tick(){
  if(!ac||ac.state!=='running'||document.hidden||background||state.kind==='ended')return;
  sync(state);
  if(eclipseLoop()){pending=null;entry=false;return}
  const t=now();
  if(m.mute){next=t+.035;return}
  if(next<t)next=t+.026;
  while(next<t+.10){
   if(entry){Music.enter(state,next,audio);entry=false}
   if(pending&&next>=pending.earliest&&(!pending.phase||step%8===0)){
    arrangement=state;
    Music.bridge(state,next,pending.phase,pending.armor,audio);pending=null;
   }
   const score=state.kind==='boss'?{...state,half:arrangement.half,critical:arrangement.critical}:state;
   next+=Music.play(score,next,step,audio);step++;
  }
 }
 function apply(s,cues=[]){
  const previous=state;
  state=s;
  if(!ac)return;
  const changed=s.key!==previous.key,rewound=!changed&&(s.turn<previous.turn||previous.kind==='ended'&&s.kind!=='ended');
  if(changed||rewound){pending=null;arrangement=s;cancel(['cue']);recoverBed()}
  if(s.kind==='ended'){
   if(previous.kind!=='ended'||changed){pending=null;entry=false;cancel(groups);recoverBed()}
   if(cues.length&&ac.state==='running'&&enabled('music'))Music.ending(cues[0],now()+.16,audio);
   return;
  }
  sync(s,rewound);
  if(previous.kind==='ended')next=now()+.05;
  const phase=cues.includes('critical')?'critical':cues.includes('phase2')?'phase2':null;
  const armor=cues.includes('armor'),audible=ac.state==='running'&&enabled('music');
  if(armor){effect('armor');duck(.40,.29);if([2,3,4].includes(s.bossId))cancel(['detail'],.035)}
  if(audible&&(phase||armor)){
   pending={phase:phase||pending?.phase,armor:armor||!!pending?.armor,earliest:Math.max(now()+(armor?.29:.035),pending?.earliest||0)};
  }else if(!pending||!audible)arrangement=s;
  if(audible&&cues.includes('heat')){
   tone('guitar',Music.selection(s).root+19,now()+.04,.28,.095,'detail');
  }
 }
 function update(meta,game,overlay,onTitle){
  m=meta;title=onTitle;screen=overlay;
  apply(AudioDirector.advance(state,game,onTitle).state);
  if(pending&&!enabled('music')){pending=null;arrangement=state}
  volume();
 }
 function resolve(old,result,game){
  if(result&&resolved.has(result))return;
  if(result)resolved.add(result);
  const r=AudioDirector.advance(state,game,false,old,result,true);
  apply(r.state,r.cues);
 }
 function init(){
  if(m.mute||document.hidden||background)return;
  try{
   if(!ac){
    ac=new (window.AudioContext||window.webkitAudioContext)();
    const limiter=ac.createDynamicsCompressor();limiter.threshold.value=-10;limiter.ratio.value=5;limiter.connect(ac.destination);
    for(const name of Object.keys(channel)){buses[name]=ac.createGain();buses[name].gain.value=0;buses[name].connect(limiter)}
    duckGain=ac.createGain();duckGain.connect(buses.music);
    Object.assign(outputs,{bed:duckGain,detail:duckGain,cue:buses.music,fx:buses.fx,ambient:buses.ambient});
    for(const [kind,{harm}] of Object.entries(instruments))waves[kind]=ac.createPeriodicWave(new Float32Array(harm.length+1),Float32Array.from([0,...harm]));
    noise=ac.createBuffer(1,Math.round(ac.sampleRate*1.25),ac.sampleRate);
    const data=noise.getChannelData(0);let seed=9713;
    for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=seed/2147483648-1}
    mode='';next=now()+.05;volume(true);setInterval(tick,27);
   }
   if(ac.state==='suspended'||ac.state==='interrupted')ac.resume().then(tick).catch(()=>{});
   tick();
  }catch{}
 }
 function suspend(){
  background=true;pending=null;entry=false;arrangement=state;
  if(!ac)return;
  cancel([...groups,'fx'],0);recoverBed();volume();ac.suspend().catch(()=>{});
 }
 function resume(){
  background=false;arrangement=state;
  if(!ac||document.hidden)return;
  next=now()+.05;volume();if(!m.mute)ac.resume().then(tick).catch(()=>{});
 }
 document.addEventListener('visibilitychange',()=>document.hidden?suspend():resume());
 window.addEventListener('pagehide',suspend);window.addEventListener('pageshow',resume);
 function status(){if(state.kind==='boss'&&state.score&&!failed)return '《'+cuts[state.score][0]+'》';return state.kind==='boss'?state.critical?'首领 · 残血':state.half?'首领 · 二阶段':'首领战':({title:'营地',explore:'探索',combat:'交战',ended:'战斗结束'})[state.kind]}
 return {init,update,resolve,fx:effect,voice:voiceEnemy,suspend,resume,status};
})();
if(typeof module!=='undefined')module.exports=AudioDirector;
