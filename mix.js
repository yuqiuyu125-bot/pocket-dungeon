'use strict';
// Musical clock is independent of the simulation. All voices share a compressor.
const Mix=(()=>{
let ac,score,air,mode='',m={},g={},title=true,step=0,next=0,screen='',lastMove=0,prev=-1;
const themes=[
 [[0,7,12,15,14,7,10,5],[0,-5,-2,-7,0,3,-5,-2]],
 [[0,3,7,8,3,10,7,2],[0,0,-4,-5,-2,3,-5,-1]],
 [[0,2,7,14,12,10,5,7],[0,-2,-7,3,0,-5,3,-2]],
 [[0,1,7,3,10,6,5,1],[0,-6,-5,-2,0,-1,3,-5]]
];
function note(n,t,d,v,type='sine',bus=score,attack=.018,fall=0){
 let o=ac.createOscillator(),a=ac.createGain();o.type=type;
 let hz=440*2**((n-69)/12);o.frequency.setValueAtTime(hz,t);
 if(fall)o.frequency.exponentialRampToValueAtTime(hz*fall,t+d);
 a.gain.setValueAtTime(.00001,t);a.gain.linearRampToValueAtTime(v,t+attack);
 a.gain.exponentialRampToValueAtTime(.00001,t+d);o.connect(a);a.connect(bus);o.start(t);o.stop(t+d+.02)
}
function volume(){
 if(!ac)return;
 let t=ac.currentTime,silent=m.mute||document.hidden;
 score.gain.setTargetAtTime(silent?0:(m.music??48)/100*(screen&&!title?.32:1),t,.043);
 air.gain.setTargetAtTime(silent?0:(m.ambient??35)/100,t,.04)
}
function tick(){
 if(!ac||ac.state!=='running'||document.hidden||m.mute)return;
 let b=g.units?.find(x=>x.k==='b'),id=title?0:b?3:g.zone>=2?2:1,z=g.zone||0;
 let key=id+'-'+(b?.bossId??z),t=ac.currentTime;
 if(prev!==g.turn){lastMove=t;prev=g.turn}
 if(key!==mode){mode=key;step=0;next=t+.03;
 if(id===3)[0,7,1].forEach((q,i)=>note(42+q+2*(b.bossId??z),next+.14*i,1,.2,'triangle'))}
 if(next<t)next=t+.02;
 while(next<t+.16){
 const beat=[.42,.32,.35,.30][id],bar=step>>3,i=step%8,theme=themes[id],root=38+theme[1][bar%8],pitch=root+theme[0][(i+Math.floor(bar/4)*3)%8];
 if(!i){
 note(root,next,beat*11,.19,'triangle',score,.28);
 note(root+7,next,beat*9,.09,'sine',score,.38);
 note([74,43,87,58,80][z],next+.07,1.8,.105,'sine',air,.03,[.96,.4,1.01,.6,1.5][z])
 }
 if(i===0||i===3||i===6||id===3&&i===5){
 note(pitch+12,next,beat*5,.122,'triangle');
 note(pitch+24,next+.027,beat*2,.046);
 if(bar%4===3)note(pitch+19,next+.22,beat*3,.07)
 }
 if(id&&t-lastMove<8&&(i===0||i===5||id===3&&(i===3||b.hp<=4&&i%2===0)))note(48,next,.25,.27,'sine',score,.005,.22);
 step=(step+1)%192;next+=beat
 }
}
function init(){try{if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();let lim=ac.createDynamicsCompressor();lim.connect(ac.destination);
 score=ac.createGain();air=ac.createGain();score.connect(lim);air.connect(lim);volume();setInterval(tick,65)}
 if(!m.mute&&ac.state==='suspended')ac.resume().catch(()=>{});tick()}catch{}}
function update(meta,game,s,on){m=meta;g=game;title=on;screen=s;volume()}
function fx(k){
 if(!ac||m.mute||document.hidden)return;volume();let t=ac.currentTime;
 let cue={won:[50,57,62,65,69],lost:[53,48,42,38],unlock:[62,69,74],blast:[36],crash:[46],hit:[39]}[k];
 if(cue)cue.forEach((n,i)=>note(n,t+i*.24,cue.length===1?.32:1.45,.18,'triangle',score,.01,cue.length===1?.4:0))
}
document.addEventListener('visibilitychange',()=>{if(!ac)return;volume();if(document.hidden)ac.suspend().catch(()=>{});else init()});
return {init,update,fx}
})();
