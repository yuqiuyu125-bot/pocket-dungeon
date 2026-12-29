
'use strict';
const Vault=(()=>{
const int=(v,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
const ids=(v,n)=>Array.isArray(v)&&v.every(x=>int(x,n));
const ok=g=>g&&int(g.mode,2)&&int(g.room,[6,19,1e7][g.mode])&&int(g.diff,2)&&int(g.zone,4)&&[7,9,11,13,15].includes(g.n)&&
 int(g.hp,g.max)&&int(g.max,100)&&int(g.weapon,10)&&int(g.local)&&int(g.turn)&&int(g.coins)&&int(g.rng,4294967295)&&
 ['play','clear','won','lost','ritual'].includes(g.phase)&&Array.isArray(g.units)&&g.units[0]?.k==='p'&&g.units[0].hp===g.hp&&
 Array.isArray(g.tiles)&&g.units.length+g.tiles.length<=g.n*g.n*2&&
 [...g.units,...g.tiles].every(u=>u&&int(u.x)&&int(u.y)&&Dungeon.inside(u,g.n)&&int(u.id)&&typeof u.k==='string'&&u.k.length===1)&&
 new Set(g.units.map(u=>u.id)).size===g.units.length&&g.units.every(u=>int(u.hp,1000)&&'pzsahbojkrnde'.includes(u.k)&&(g.phase!=='play'||u.k==='p'||u.k==='o'||u.act&&Array.isArray(u.act.cells)))&&
 Array.isArray(g.route)&&g.route.length>=7&&g.route.every(a=>ids(a,3))&&g.used&&ids(g.relics,27)&&ids(g.bag,10)&&ids(g.choices,27)&&ids(g.up,11)&&
 (!g.camp||ids(g.camp.options,10)&&int(g.camp.loot,9)&&['流浪商人','遗忘祭坛','密室宝箱','深渊补给'].includes(g.camp.kind));
function clean(o){
 if(!o||typeof o!=='object')return;
 for(let k of Object.keys(o)){
 if(['__proto__','constructor','prototype'].includes(k))throw Error();
 if(typeof o[k]==='string'&&/[<>]/.test(o[k]) && !['notes'].includes(k))throw Error();
 clean(o[k])
 }}
function load(s){try{
 if(s?.v!==2||!ok(s.g))return null;
 let m=s.meta;if(!m||!ids(m.up,11)||!ids(m.unlocked,10)||!ids(m.seen,27)||!int(m.weapon,10)||!int(m.skin,6)||!int(m.total)||!int(m.spent,m.total))return null;
 if(s.best&&(!ok(s.best.old)||!Array.isArray(s.best.result?.events)))s.best=null;

 if(!ids(m.lords??[],4)||!int(m.triples??0)||!int(m.hooked??0)||!['vol','music','ambient'].every(k=>int(m[k]??0,100)))return null;
 const g=s.g;
 if(!int(g.bossId??g.zone,4)||!g.tiles.every(t=>'wctfimvglqy'.includes(t.k)))return null;
 if(g.bossId==null){
   g.bossId=g.zone;
   let boss=g.units.find(u=>u.k==='b');
   if(boss){boss.bossId=g.zone;boss.maxHP=boss.hp;
     if(g.zone===1||g.zone===2)delete boss.lock;
   }
 }
 clean(s);return s
 }catch{return null}}
let stale=false;
if(typeof window!=='undefined')window.addEventListener('storage',e=>{if(e.key==='ironboot-abyss-eclipse-01')stale=true});
function write(key,s){try{
 if(stale)return false;
 const data=JSON.stringify({...s,revision:3});
 if(!load(JSON.parse(data)))return false;
 const prev=localStorage.getItem(key);
 let valid=false;try{valid=prev&&load(JSON.parse(prev))}catch{}
 if(valid){if(!valid.revision&&!localStorage.getItem(key+'-v022'))localStorage.setItem(key+'-v022',prev);
 localStorage.setItem(key+'-bak',prev)}
 localStorage.setItem(key,data);return true
 }catch{return false}}
return {load,write}
})();
