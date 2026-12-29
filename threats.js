
'use strict';
// Presentation only. Never mutate a room or advance the random stream.
const Threats=(()=>{
 const key=c=>c.x+','+c.y;
 const utility={'空间折跃':'swap','盾卫折跃':'swap','空间互换':'swap','点火':'fire','复生':'raise','筑障':'wall','换位':'swap','空间牵引':'swap','空间换位':'swap','裂隙召唤':'swap','冰柱封锁':'wall'};
 const signs={z:'claw',a:'axe',s:'arrow',h:'shield',j:'fire',k:'hook',r:'charge',n:'raise',d:'wall',e:'swap',b:'boss'};
 function collect(E,g){
  const map=new Map(),paths=[],fuses=[];
  function put(c,u,kind,sign,count,skill){
   if(!E.inside(c,g.n))return;
   let q=map.get(key(c));if(!q){q={x:c.x,y:c.y,entries:[]};map.set(key(c),q)}
   if(!q.entries.some(e=>e.id===u.id&&e.kind===kind))q.entries.push({id:u.id,kind,sign,count,skill})
  }
  for(let u of E.foes(g)){
   let a=u.act;if(!a||!['hit','aim','summon'].includes(a.type))continue;
   let count=a.count??(u.k==='b'?(u.lock?.delay??(a.type==='aim'?1:0))+1:a.skill==='复生'&&!u.ritual?2:1);
   let mark=utility[a.skill],kind=a.type==='summon'?'summon':mark?'utility':a.type==='hit'?'hit':'aim';
   let sign=kind==='summon'?'summon':mark||signs[u.k]||'boss';
   if(u.k==='b'&&/冲撞|突进|折返/.test(a.skill||''))sign='charge';
   if(u.k==='b'&&/射线/.test(a.skill||''))sign='beam';
   if(u.k==='b'&&/熔浆|火浪|焰墙|炉压/.test(a.skill||''))sign='fire';
   let blocked=false,active=[],conditional=[];
   for(let c of a.cells||[]){
    if(!E.inside(c,g.n))continue;
    let qkind=blocked?'conditional':kind;
    put(c,u,qkind,sign,count,a.skill||E.names[u.k]);
    (blocked?conditional:active).push(c);
    if(u.k==='s'&&(E.wall(g,c)||E.at(g,c)))blocked=true
   }
   if(u.k==='e'&&mark==='swap')put(u,u,'utility','swap',count,a.skill);
   if(a.hotSeeds?.length)for(const c of a.hotSeeds)if(!E.tile(g,c)&&!E.eq(c,u))put(c,u,'utility','fire',count,'将燃烧');
   if(a.destination)put(a.destination,u,'utility','swap',count,'转移落点');
   if(a.secondary?.length)for(let c of a.secondary)put(c,u,'secondary','beam',count+1,'第二束射线');
   if(['arrow','hook','charge'].includes(sign)&&active.length)paths.push({u,active,conditional,sign,kind});
  }
  for(const t of g.tiles)if(t.bossFire&&t.expires>g.local)put(t,t,'hit','fire',t.expires-g.local,'余焰 · 每步烧伤');
  for(let u of g.units)if(u.k==='o'&&u.hp>0&&u.fuse){
   fuses.push(u);
   for(let x=u.x-1;x<=u.x+1;x++)for(let y=u.y-1;y<=u.y+1;y++)put({x,y},u,'fuse','fire',u.fuse,'火药桶引信')
  }
  const ranking={fuse:0,hit:1,aim:2,summon:3,utility:4,secondary:5,conditional:6};
  for(let q of map.values()){
   q.entries.sort((a,b)=>ranking[a.kind]-ranking[b.kind]);
   q.primary=q.entries[0];
   q.sources=new Set(q.entries.filter(e=>e.kind!=='conditional'&&e.kind!=='secondary').map(e=>e.id)).size;
   q.hasSecondary=q.entries.some(e=>e.kind==='secondary');
  }
  return {map,paths,fuses}
 }
 return {collect,key,signs}
})();
if(typeof module!=='undefined')module.exports=Threats;

