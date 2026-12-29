
'use strict';
const suits=[
`
.......rrrrrooo
.....roooorrbbrr
....orrbb..brbbr
...rrb.....gyyg
...b.....avwwvvaa
.......avwwvvvvaas
......avwvvvvaaavss
......avvvaaaassass
.....gyyyyyyyyyyyyyg
....yiiiiyyyyyyyyyyyg
......ssdkttttkkttk
......asdkdddkdddsk
......savvakakakask
.......saaakakakss
.....sssgddsssssd
....avvvsyyyyyyggsaa
...avwaaskavvvvaakavv
...vvaasskvasggvaasaa
...sssssdksgggygasds
....saaakgyygaasskvs
...avvasksggyyyggkas
...aaasskdddgygddkss
....ssdksaasdkaaasd
.......svvask.svvas
......avvaas..savaa
.....avvaaass.savvvva
.....saassssd.ssaasss
.....dddddddd.ddddddd`,
`
...........ooorr
.........ooorrorrr
........orrbbbrroorr
.......orrbbbbbbbrorr
......orrbbrrrooorrbr
......rrbrrooiirooorrr
.....orrbroorkkkkkkrrr
.....rrbbrorkkkkkkkkrr
.....rbbbrkkkittkkitkr
.....rbbbrkkkkttkkktkr
.....brbbrkkddkkkkkkbr
......bbbrbkkdddddkrr
..or...bbrrrooooorrb
..rroorrooorrbbrrryg
...rrrbbrrroooorrgyi
....bbbrrooorrbbgsyg
..orrrrorrrbbdggaasa
.roorrbrrbbasgyaakaa
rrbrbbrrbksggssadkgg
b..brbrrbkgygddggksg
..brrbbrbksdgyygdkas
.rrbb.brbkassddsdkdd
rb.b..rrbkaadksas
...b..rbkgggs.kggg
......b.kassa.ksas
.......ggassd.kasggg
......gassssd.ksasssg
......ddddddd.ddddddd`,
`
...wwww
....vwwwww
......vvwwwiii
....wwwwviiiyyig
.....vvwiiyyyyyyg
.......iyyyygiiiyg
.....wiyggiiiyyyyyig
......vgykkttkgyyyyig
.......yggdkkk.gyyggg
.......gyyyggg..gg
........ggyyg
..tthh..httttthh
...httttthhhheeyg
.....heiyyygttgyyg
...htiyiiiygyiyggyg
..thhgyyygkgyygg.va
.thhe.ass..kyygk.ss
thhe.iyg..egggge.gy
he...yyg.ggyiyyg.gyg
e....sskgyghehgyg.ss
....he.gygtheehyg
...he.gyg.thhe.gyg
..he..yyg..he..syg
..e..iyg...e...iyg
.....yg........gyg
....iyg........syyg
...iyyyg.......gyyyig
...ggggg.......gggggg`,
`
...w..................w
...iv.................vi
...yiv.....o..i......viy
...gyia...or.ioo....aiyg
....gyya..roiorr...ayyg
.....gygssddodddsssgyg
......gsaasdddddaaasg
.......sasddssdddsas
.......ssdkkkkkkkkds
.......sdrooiiokkiio
.......dsddrookkoodd
....s...dsdkroirokd...s
...as..ssddkroirokds..sa
...vsasssddkkorokkdsassv
..asdddssskddrrrddkssddsa
.sssroooddkggyyyggkdooorso
.ddrrrbbdkdsroior sdkrbbbd
..dddddskdssroior sdkssddd
...sasddksdkrioirkdkddsas
..ssroodkddkroorkddkdoors
..srrbbdkgsggggggsgkdbrrs
..ddddddkssdsgsdssdkddddd
......dsasddk..dsasd
.....ssrodddk..ddoros
.....srrbbdd...dbbrrs
....sasdddds...dsddsas
...ssddrooos...sooordds
...ddddddddd...dddddddd`,
`
.............ww.............
.......i....iyyi....i.......
.......yi.i.yyyy.i.iy.......
........yyg.gttg.gyy........
.........g..iggi..g.........
w..........................w
tw........ssaaaass........wt
.hw......saayggyaas......wh.
.tth....gaayyyyyyaag....htt.
..htt...sygkkkkkkgys...tth..
.w.htth..gkttkkttkg..htth.w.
.tv.htth.sagkddkgas.htth.vt.
..ttheeh..asyggysa..heehtt..
...htthsgyygsggsgyygshtth...
..t.ehsiiyygawwagyyiishe.t..
..ht.esygsaywttwyasgyse.th..
...hteggsdaythhtyadsggeth...
.t..ehsa.dsgyhhygsd.ashe..t.
..htegyg..sggyyggs..gygeth..
...eeyys.gyyiggiyyg.syyee...
..ehess..gsaasssaag..ssehe
..hepm...saaasdaaas...mpeh
..epm...sgyys..syyga...mpe
.hepmp..saags...sygas.pmp eh
.empp...ssas....saags..ppme
.emp...gyaas....saaas...pme
.mp....aasssg...sgyyaag..pm
.p..............sssssss...p`
].map(s=>{
 const rows=s.trim().split('\n').map(r=>r.replaceAll(' ',''));
 const width=Math.max(...rows.map(r=>r.length));
 return Array.from({length:30},(_,j)=>Array.from({length:30},(_,i)=>{
 const x=i-Math.floor((30-width)/2),y=j-1;
 const at=(a,b)=>rows[b]?.[a]&&rows[b][a]!=='.'?rows[b][a]:null;
 return at(x,y)||([at(x-1,y),at(x+1,y),at(x,y-1),at(x,y+1)].some(Boolean)?'k':'.')
 }).join(''))
});
const dyes=[{}, {r:'#d33238',o:'#ff7051',b:'#791d36',a:'#816056',s:'#55383b'}, {y:'#ffc433',i:'#fff29b',g:'#af5e16',a:'#426878',s:'#213445',t:'#70ffdf',w:'#fffdf1',v:'#accaf2',h:'#10af9f',e:'#10505f'}, {s:'#5b506b',a:'#95869e',d:'#292339',o:'#ff731e',r:'#d63519',i:'#ffe99d'}, {h:'#8954ff',t:'#6ffaff',e:'#4d268e',p:'#301953',m:'#7935b8',a:'#9185bc',s:'#433865',d:'#201835',w:'#faffff',y:'#ffc354',g:'#99532c'}];

suits.push([
'..............i...............',
'.......w.....iti.....w........',
'.......vi...itwti...iv........',
'....t..vvi...iti...ivv..t.....',
'....ht..vvi..igi..ivv..th.....',
'.....ht..viyyyyyyyiv..th......',
'......ht..gytttttyg..th.......',
'.......he.gdkkkkkdg.eh........',
'..i.....hedktwk twkdeh.....i...'.replace(' ',''),
'..yi.....edkkktkkkde.....iy...',
'...yi.....gykktkkyg.....iy....',
'....gyi...egyytyyge...iyg.....',
'.....gyiyyssgggggssyyiyg......',
'......iyvvvayitiyavvvyi.......',
'.....iyvassagtwtgas-saviy......'.replace('-',''),
'....gyssddsygitigysddssyg.....',
'...gyddhhkksygigyskkhhddyg....',
'..yyddhiggkdsyyysdkggihddyy...',
'..yddehysgkgggtgggkgsyheddy...',
'.yddhehvgkgsyyyysgkgvheheddy..',
'.yddhehskgysassasygksheheddy..',
'.ddheh..gysddkkddsyg..hehdd...',
'.dheh...ysaag..gaasy...hehd...',
'.heh...gyyas....sayyg...heh...',
'.eh....ygas......sagy....he...',
'.h....gyyas......sayyg....h...',
'......yvvag......gavvy........',
'.....gyyyyg......gyyyyg.......',
'.....kkkkkk......kkkkkk.......',
'..............................'])
dyes.push({t:'#77fffc',v:'#fdf9ff',a:'#ac9bee',s:'#695598',h:'#3945a2',e:'#1f1b55',d:'#201536',y:'#ffcb64'})
// 蚀日君王 · 单格锚点 (0,0) · 底边 y=14
function drawEclipse(ctx,form=0,time=0,boss){
 const c=['#ff6840','#ac8fff','#66f9ff'][form],h=['#fff2ae','#fff4ff','#efffff'][form],m=['#b12736','#5824bc','#037aa6'][form]
 const pal={k:'#090815',d:'#19162c',s:'#35304d',a:'#62577d',v:'#aba2bc',g:'#914422',y:'#ed9c38',i:'#ffe396',w:'#fff9df',b:'#45102d',r:'#8b1637',p:'#ce3548',t:c,u:h,e:m}
 const grid=new Map(),put=(x,y,k)=>grid.set((y+48)*128+x+64,k)
 function sym(x,y,k){put(x,y,k);put(-x,y,k)}
 function half(x,y,lines){lines.forEach((row,j)=>[...row].forEach((k,i)=>{if(k!=='.')sym(x+i,y+j,k)}))}
 function diamond(x,y,r,k){for(let j=-r;j<=r;j++)for(let i=-r+Math.abs(j);i<=r-Math.abs(j);i++)sym(x+i,y+j,k)}
 const bob=Math.round(Math.sin(time*.002)),spread=form===0?0:2
 // Two broken orbits, a central star and fragments
 for(let y=-18;y<=18;y++)for(let x=0;x<=18;x++){
  const r=Math.hypot(x,y),a=Math.atan2(y,x)
  if(r>15&&r<17.5&&Math.abs(y)>1&&Math.abs(x)>2&&Math.abs(x-y)>2&&Math.abs(x+y)>2)
   sym(x,y-10,r>16.5?'g':r<15.6?'i':form===1?'t':'y')
  if(r>12.9&&r<14&&Math.cos(8*a+time*.001)>.36)sym(x,y-10,form?'t':'g')
 }
 for(let [x,y] of [[0,-27],[12,-22],[17,-10]]){
  diamond(x,y,2,'g');diamond(x,y,1,'i');sym(x,y,'w')
 }
 for(let j=0;j<4;j++)sym(0,-27-j,j===3?'w':'y')
 // Torn mantle
 half(0,-6,[
 'bbbbbbbbrpp','bbbbbbbbbrrrp','bbbbbbbbbbrrpp','bbrrrbbbbbbrrrpp','brrrbbbrbbbbrrrp',
 'rrrbbbbrrbbbbrrrp','rrbbbrbbrrbbbbrrr','rbbbrbbbbrrbbbbrrp','bbbrbbbbbbrrbbbbrrp','bbrbbbbbbbrpbbbbrrp',
 'brbbbbbbbbbrpbbbbrrp','bbbbbrbbbbbbrrbbbbrp','bbbbrbbbbbbbbrrbbbbrp','bbrbbbbbbbbbbbrpbbbrr',
 'brbbbbbbbrbbbbbrpbbbrr','dbbbbbbrbbbbbbbbrbbbbp','dbbbbbrbbbbbbbbbbrbbbr','dbbbbrbbbbbb..bbbbbbbr',
 '.bbb...bbbb....bb..bbb','..b.....bb......b...bb','.....................b'])
 // Leg greaves
 half(1,3,['.kssddssk','..kadssak','..kgyyyygk','...kvasask','...kaygssk','...kysisdk','...kdsysdk','...kdsysak','...kasagsak','..kiiyyygggk','..kssaaaasssk','..kkkkkkkkkkk'])
 // Hood and breastplate
 half(0,-15,[
 'kkkkkk','kaaaask','igasssdk','iygassdk','gyygggsk','kgiyyygk','kkkkkgsk','tttukgsk','kkkggsdk','ygyadsk','kyasdk','kgsdk',
 'gkddsaayiig','ygyysasggyiy','siigyygggysak','sdsyiiiyysdk','sssdkggyssdk','ddssdkysadk','ssddsgyasdk','gsyygyaadk','ygygygggk','iyyygggk','tggsdddk','gkasssd','dkasdk','ddsk'])
 // Crown prongs
 half(0,-23+bob,[
 '...........i','...........iy','..........iyg','i.........iyg','iy...i...iyyg','iyg..iy..iyg','iyg..iygiyyg','tyg.iygyyyg','utygyyygyg','tiyyyggyg','iyggggyg','ygddsgg','gkdddg'])
 half(0,-11+bob,['iyggggg','gyyyyg','kgggyg','tkttuk','gkkkkg','gygasg','kyask','kgsk','kkk'])
 // Layered pauldrons
 const plated=s=>boss.armor[Number(s>0)]>0
 function shoulder(x,y,rows){
  rows.forEach((row,j)=>[...row].forEach((k,i)=>{
   for(let s of [-1,1])if(k!=='.'&&plated(s))put(s*(x+i),y+j,k)
  }))
 }
 for(let s of [-1,1])if(!plated(s)){
  for(let i=0;i<8;i++){put(s*(7+i),-3+i%3,'g');put(s*(7+i),-2+i%3,'t');put(s*(7+i),-1+i%3,'s')}
  for(let j=0;j<5;j++)put(s*(10+j*2),-6-Math.round((time*.004+j*3)%8),j%2?'i':'t')
 }

 shoulder(form===2?7:5,form===2?-9:-12,[
 '...........i','..........iy','.........iyg','........iyyg','......iiyag','....iiyyaasg',
 'k.giyyaaassg','iyyyvvaasssyg','gyvaaaassssyyg','kyasssssddssiyg','kyssdddgyyyyggg','kgyyyyiigdddk',
 'kddagggdsssk','kddssasssdk','kdddddgggk','kddgggkk'])
 for(let side of [-1,1])if(plated(side)){
   const x=side*13
   for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(Math.abs(i)+Math.abs(j)<=2)put(x+i,-4+j,Math.abs(i)+Math.abs(j)===2?'y':i===0?'u':'t')
 }
 half(0,-6,['kgyg','igak','yks','gk'])
 half(2,9,['.iaayg','.yaygg','..ggss'])
 // Gauntlets
 half(11+spread,(form===1?-4:form===2?2:0)+bob,[
 '..kgyyggk','..kasvask','.kyaassdk','.kgsssddk','kiyygssdk','kagiyyggk','ksaggyyyk','kysddssdk','kgyssddk','.kgysdk','..kkk'])
 // Sovereign's floating shards
 for(let j=0;j<2;j++){
  const x=20+j*3+spread,y=-11+j*5+bob
  half(x,y,['..i','.iy','.ty','.teg','teg','eg','g'])
 }
 // Eclipse seal, split open in the third pose
 const cy=-1
 for(let y=-5;y<=5;y++)for(let x=0;x<=5;x++){
  const r=Math.hypot(x,y)
  if(r<=5.3)sym(x,cy+y,r>4.6?'k':r>3.7?(y<0?'i':'y'):r>2.8?'t':form===2?'t':'k')
 }
 if(form===0){half(0,cy-4,['i','iy','giy','kgyy','teegy','kgyy','giy','iy','i'])}
 if(form===1){diamond(0,cy,2,'t');half(0,cy-1,['u','uttttttt','u'])}
 if(form===2){diamond(0,cy,2,'w');half(4,cy-4,['...ti','..teyg','.teyg','teyg','tey','teyg','.teyg','..teyg','...ti'])}
 if(form===1)for(let j=0;j<3;j++){const y=-18+10*j;diamond(24,y,1,'t');sym(24,y,'w')}
 if(form===2)for(let j=0;j<4;j++){const x=5+4*j,y=-22+(j%2)*5;diamond(x,y,1,'t');sym(x,y,'w')}
 ctx.save()
 const glow=ctx.createRadialGradient(0,-6,2,0,-6,26);glow.addColorStop(0,c+'69');glow.addColorStop(1,c+'00');ctx.fillStyle=glow;ctx.fillRect(-26,-32,52,52)
 for(let [p,k] of grid){const x=p%128-64,y=Math.floor(p/128)-48;ctx.fillStyle=pal.k;ctx.fillRect(x-1,y,3,1);ctx.fillRect(x,y-1,1,3)}
 for(let [p,k] of grid){ctx.fillStyle=pal[k];ctx.fillRect(p%128-64,Math.floor(p/128)-48,1,1)}
 ctx.restore()
}



function paintKing(ctx,u,t,backBusy){
 const tint=u.open?'#65fbfc':u.act?.type==='aim'||u.act?.type==='hit'?'#c291ff':'#ffbb52'
 ctx.save()
 const top=u.wide?-15:-47
 ctx.fillStyle='#100c20c9';ctx.fillRect(-47,top,94,47-top)
 ctx.strokeStyle=tint;ctx.lineWidth=1;ctx.strokeRect(-46.5,top+.5,93,46-top)
 ctx.fillStyle='#d7a95655'
 for(let side of [-1,1])ctx.fillRect(16*side,top+1,1,46-top)
 ctx.fillRect(-46,16,92,1)
 function figure(y,h,alpha){
   ctx.save();ctx.beginPath();ctx.rect(-46,y,92,h);ctx.clip();ctx.globalAlpha*=alpha
   ctx.translate(0,11);ctx.scale(1.65,1.65)
   drawEclipse(ctx,u.open?2:u.lock?.delay<=1?1:0,t,u)
   ctx.restore()
 }
 if(u.wide&&backBusy){figure(-46,30,.21);figure(-16,62,1)}
 else figure(-46,92,1)
 for(let i=0;i<2;i++){
   let x=i?19:-44
   ctx.fillStyle='#0e0a18';ctx.fillRect(x-1,top+2,27,7)
   ctx.fillStyle=u.armor[i]?'#ffcb65':'#746781'
   for(let j=0;j<u.plating;j++)if(j<u.armor[i])ctx.fillRect(x+Math.floor(j*25/u.plating),top+3,Math.floor(25/u.plating)-1,4)
   if(!u.armor[i])ctx.fillRect(x+6,top+5,13,1)
 }
 ctx.restore()
}

// Draw in the same centered 32px tile as makeArt.actor. The caller controls facing.
function drawVoidModel(ctx, kind, time = 0, active = false) {
  const frame = Math.floor(time / 140) % 8
  const bob = [0,0,-1,-1,-1,-1,0,0][frame]
  const priest = kind === 'priest', judge = kind === 'judge'
  const P = {
    k:'#0a0917',d:'#21182f',s:'#443960',a:'#766895',v:'#b6aacf',
    g:'#995125',y:'#ffb631',i:'#ffeda6',w:'#fffcec',
    b:'#412278',l:'#8140de',p:'#c581ff',t:'#efd1ff',c:'#69ddff',
    e:'#154336',h:'#128165',j:'#3de999',m:'#adffd0',
    r:'#a01b35',o:'#ff5928',n:'#d9b486'
  }
  ctx.save()
  ctx.translate(-16,-16)
  function dot(x,y,key,w=1,h=1) {
    ctx.fillStyle=P[key]
    ctx.fillRect(x,y,w,h)
  }
  function stamp(x,y,rows) {
    rows.forEach((row,j)=>{
      for(let i=0;i<row.length;i++) if(row[i]!=='.') dot(x+i,y+j,row[i])
    })
  }
  function star(x,y,col) {
    dot(x-1,y,col,3);dot(x,y-1,col,1,3);dot(x,y,'w')
  }
  // Broken arcs remain legible against the purple stone tiles.
  function ring(x,y,rx,ry,colors,spin,tilt=0) {
    const arc=[]
    for(let i=0;i<96;i++){
      const f=(i+96+spin*3)%24
      if(f<4)continue
      const a=i*Math.PI/48,dx=Math.cos(a)*rx
      arc.push([Math.round(x+dx),Math.round(y+Math.sin(a)*ry+dx*tilt),colors[Math.floor((f-4)/5)]])
    }
    for(const [u,v] of arc) dot(u-1,v-1,'k',3,3)
    for(const cell of arc)dot(...cell)
  }
  if(kind==='apostle'){
    ring(14,13,10,10,'blpt',frame)
    ring(14,26,active?12:9,3,'blpc',-frame)
    stamp(6,3+bob,[
      '.........kkk',
      '......kkklyk',
      '....kkplbgk',
      '...kplbbsygk',
      '..kplbsdyiygk',
      '.klbssdygkgygk',
      '.kbdsgykkkksgyk',
      'kbsdygkkkkkkkgk',
      'ksgykktckkctkkk',
      '.kgdkkllkklbkk',
      '..kkgbkkkkbgk',
      '.kgyyygbbgyygk',
      'kylssgyptygslyk',
      'kgssddgplgddsgk',
      '.kkdbbgygbbkk',
      '..klbdykydblk',
      '.kplsdykydslbk',
      '.kbbsglklgsdbk',
      'klbsypbkbpysdbk',
      'kpsypldkdlpysbk',
      'kypldk.k.kdlpyk',
      'klbk...p...kbk',
      '.k..........l'
    ])
    stamp(2,16+bob,['.kgyk','kgysk','kyagk','.kkk'])
    stamp(19,16+bob,['.k..k','kyggykk','kasyygk','.kkkkk'])
    const rise=active?4:0
    if(active)ring(25,13+bob-rise,5,3,'lpct',frame,-.35)
    stamp(21,9+bob-rise,[
      '...kkk','..kpppk','.kptwcpk','kltwccplk','klpcpplbk',
      'kblplblbk','.kblbbbk','..klllk','...kkk'
    ])
    if(active)star(25,12+bob-rise,'c')
    star(4,7+[0,1,2,1][frame%4],'c')
    dot(25,22-frame%4,'p',2,2);dot(25,21-frame%4,'t')
    dot(12,27-frame%3,'c');dot(17,29-frame%3,'p')
  } else if(priest) {
    ring(12,12,9,8,'eghj',-frame)
    stamp(2,3+bob,[
      '..........i',
      '....i....iyi....i',
      '....yg..iyjyg..gy',
      '....gyggyjmjyggyg',
      '.....iyyygjgyyyi',
      '.....gygiyyyigyg',
      '.....kddsgygsddk',
      '.....kivnngnnvik',
      '.....kikkkkkkkik',
      '.....knjmkkmjknk',
      '......kngikignk',
      '...kkk.kniiink',
      '..kiyygkggnggkgyiik',
      '.kygjhyygyiygyyhjgyk',
      '.kggeskggjmjggkseggk',
      '..khdskddyjyddksdhk',
      '.kjhskyedgygdeykskhk',
      '.keskgyhdgigdhygksdk',
      '.ksk.kyedgjgdeyk.kgk',
      '....kyhedgjgdehyk',
      '....kgjedgigdejgk',
      '...kghjekgygkejhgk',
      '...kyhgkegigekghyk',
      '..kyggkdgyjygdkggyk',
      '..kkk.kgggkgggk.kkk',
      '......kkk...kkk'
    ])
    const lift=active?2:0
    stamp(24,11-lift,Array(18).fill('ygk'))
    stamp(23,25-lift,['gyyg','kyig','.gy','..g'])
    stamp(20,3-lift,[
      '.....m',
      '....mjh',
      '..j.jhj.j',
      '.ghjiiijhg',
      '.yiiwwwiiy',
      'gyiiniiniyg',
      '.gikkikkig',
      '.gnjjnjjng',
      '..kinknik',
      '...inini',
      '...gyyyg',
      '....gjg'
    ])
    stamp(21,18+bob,['.kgyyk','kynigk','kgggk','.kkk'])
    stamp(1,16+bob-lift,['....j','..j.mh','..jmwjh','.hmjjh','kggggyk','.kyigk','..kkk'])
    if(active) {
      ring(13,27,11,3,'ehjm',frame)
      star(5,8+frame%3,'j')
      star(20,12-frame%4,'m')
    }
    dot(28,6-frame%4,'j');dot(3,13-frame%4,'m')
  }
  ctx.restore()
}
// 虚界裁决者 · draw at the centre of a single tile, in the actor's local coordinates.
function drawVoidJudge(ctx, time=0, charged=false, size=32) {
  const f=Math.floor(time/140)%8
  const lift=[0,0,-1,-1,-1,-1,0,0][f]
  const pulse=[0,1,2,3,4,3,2,1][f]
  const ink={
    k:'#080712',d:'#1b162b',s:'#39324e',a:'#67587d',v:'#aaa1c2',
    g:'#8e4124',y:'#ed9332',i:'#ffdc83',w:'#fff9df',
    b:'#410f2b',r:'#8e1635',q:'#d43441',o:'#ff602c',
    l:'#492098',p:'#9953f6',t:'#d69aff',u:'#fff1ff',c:'#80eaff',
    z:charged?'#cc79ff':'#ff582b',h:charged?'#ffecff':'#fff0a1'
  }
  const n=size>=64?64:32, mid=n/2-1
  const grid=Array(n*n)
  function pair(x,y,c){
    if(x>mid||y<0||y>=n)throw Error('Judge outside tile')
    grid[n*y+mid+x]=grid[n*y+mid-x]=c
  }
  function half(x,y,lines){
    lines.forEach((line,j)=>{
      for(let i=0;i<line.length;i++)if(line[i]!=='.')pair(x+i,y+j,line[i])
    })
  }
  function line(x,y,X,Y,c){
    const m=Math.max(Math.abs(x-X),Math.abs(y-Y),1)
    for(let j=0;j<=m;j++)pair(Math.round(x+(X-x)*j/m),Math.round(y+(Y-y)*j/m),c)
  }
  function jewel(x,y,r,c){
    for(let j=-r;j<=r;j++)for(let i=0;i<=r-Math.abs(j);i++){
      pair(x+i,y+j,c)
      if(x>=i)pair(x-i,y+j,c)
    }
  }
  if(n===64){
    // The upper arc is a recurved bow. Both strings converge behind the shield.
    const pull=charged?3:0
    line(23,28,0,39+pull,charged?'t':'v')
    line(23,27,0,38+pull,charged?'l':'s')
    half(0,7,[
      '....gyyyyyg',
      '.gyyiiiiiiyyyg',
      'giiiygggggyyiiiyg',
      'iyggg......ggyyiiy',
      'gg...........gggyiy',
      '...............giyyg',
      '................giyyg',
      '.................giyg',
      '.................gyiyg',
      '..................giyg',
      '..................giyg',
      '..................giyg',
      '..................gyiy',
      '..................giyyg',
      '...................gyiy',
      '...................giyy',
      '...................gyiyg..i',
      '....................gyiygiy',
      '....................ggyiiyg',
      '.....................gywiy',
      '......................iyg',
      '.......................g'
    ])
    for(let j=0;j<4;j++){
      const [x,y]=[[4,12],[9,11],[14,13],[18,18]][j]
      jewel(x,y,1,j===pulse?'w':'g');pair(x,y,j===pulse?'w':'i')
    }
    const arrow=charged?0:1
    line(0,5,0,24,charged?'u':'w');line(1,6,1,22,charged?'p':'y')
    half(0,arrow,['w','hi','hiy','hziy','wzzyi','higygg','iyg','wg','wg','ig'])
    // Mantle and narrow greaves.
    half(0,32,[
      'bbbbbbbbbbbrrr',
      'bbbbbbbbbbrrrqq',
      'bbbbbbbbbbbrbrrq',
      'bbbbbbbbbbbrbbrrq',
      'bbbbbbbbbbbrbbrqr',
      'bbbbbbbbbbbrbbrrrq',
      'bbbbbbbbbbbrbbbrqr',
      'bbbbbbbbbbbrbbbrqr',
      'bbbbbbbbbbrbbbbbrrq',
      'bbbbbbbbbbrbbbbbrqr',
      'bbbbbbbbbbrbbbbrbrr',
      'bbbbbbbbbrbbbbbrbrrq',
      'bbbbbbbbbrbbbbbrbbrq',
      'bbbbbbbbbrbbbbrbbbrq',
      'bbbbbbbbrbbbbbrbbbrr',
      'bbbbbbbbrbbbbrbbbbrq',
      'bbbbbbbrbbbbbrbbbbrq',
      'bbbbbbbrbbbbrbbbbbr',
      'bbbbbbbrbbbbrbbbbbr',
      'bbbbbbbrbbbbrbbbbbr',
      'bbbbbbrbbbbbrbbbbr',
      'bbbbbbbbbbr.bbbr.r',
      'bbbbb..bbb..bb...r',
      'bb.b....b...b',
      '.b'
    ])
    half(0,40,[
      'ksssasyggygk','dgysdaaggyk','ygsggggyygk','giiyyyygggk','ygygyggsask',
      'gykgsssasdk','ikkyysvask','.kdgyyggyk','.kkaygyysk','..kgsyavak',
      '..kgasyssk','..kksgyask','...kddyyak','...kggyggyk','..kyvyggyygk',
      '..kiayddsssgk','.kyiyyggggyygk','.kssaavvaaaask','.kkkkkkkkkkkkk'
    ])
    // A high, swept crown frames the slotted visor.
    half(0,17,[
      '....k....i','...ky...iy','i..kyg..iyg','iy.iyg.iyy','iygiyggyyg',
      'izgyyyyyg','wzyiiyyg','hiyggggk','iygsassk','giyyyygk','ygdggggk',
      'kkkkkkgk','kzohhkgk','gkkgysk','ygsygsk','gyygdk','iygdk','gkkk'
    ])
    half(0,14,[
      '...........i','..........iy','.........iyg','.........iyy','........iyyg',
      '.......iyyyg','......iyygg','.....iyyyg','....iyyyg','...iyggg'
    ])
    half(0,15,['i','iy','iyg','iyg','izyg','hzyg','wziy','hiyg'])
    // High layered pauldrons and lowered fists.
    half(5,25,[
      '..........i','.........iy','........iyg','.......iyyg','.....iiyvyg',
      '...giiyaaay','kiiyyyvaasyg','gyvaaaasssyyg','gyaasssgggyiy',
      'gyssssyyyyggg','kgyyyigdddk','kddgggassk','ksskaavask','kddkgasssk',
      'kgskiyyggyk','kygkagiyyyk','kgkkssggygk','...kdysdsk','...kgyssk','....kkk'
    ])
    half(9,36,['.kygggk','.kasvask','kyvasssk','kgsssddk','kiyygssk','kagiyyyg','ksaggygk','kysddsk','kgyssk','.kgsk','..kk'])
    half(8,32,['.....i','....iyi','...gywyg','...ggigg','....gg'])
    // The chest itself is a kite shield with an eclipse boss.
    half(0,31,[
      'i','iiyg','yyiiiyg','igggyiiy','gssddgyg','syyysdyg','yiigykyg','idddykyg',
      'hzkdoyyg','idddykyg','yiigyky','syyysdy','gssdyig','iyggig','giyig','zyyg','iyg','yg','g'
    ])
    half(0,36,['i','iy','yzg','zhzg','whzq','zhzg','yzg','iy','i'])
    if(pulse>2)jewel(0,40,1,'w')
    // Paired suspended gates, each split into two gold-edged blades.
    const y=29+2*lift
    half(21,y,[
      '.....i','....iy','...iyg','..iyg','..yg.p','.yg.pt',
      '.yg.ptl','iyg.tul.g','yg.ptul.gy','g..tutl.gi','..lput.gy',
      '..lpt.gy','...l.gy','....gy','...gy','..gi','..i'
    ])
    jewel(25,y+8,charged?2:1,pulse>=3?'u':'t')
    pair(25,y+8,'w')
    if(charged){
      jewel(29,31+pulse,1,'p');pair(29,31+pulse,'u')
      jewel(22,46-pulse,1,'p');pair(22,46-pulse,'u')
    }
    pair(26,48-pulse,'p');pair(22,29-pulse,'t')
  }else{
    line(11,13,0,19,charged?'t':'v')
    half(0,3,['..gyyg','gyiiiyy','iygggyiyg','g......iyg','........iy','.........iy','.........iy','.........gy','.........gi','.........giy.i','..........giy','...........y'])
    half(0,0,['w','hi','hzy','iigg','wi','wg','ig','y'])
    half(0,15,['bbbbbbrr','bbbbbbrrq','bbbbbbbrq','bbbbbbbrq','bbbbbbbrq','bbbbbbbrrq','bbbbbbbbrq','bbbbbbbrbr','bbbbbbbrbr','bbbbbbbrbr','bbbbbbbrbr','bbbbbrbb.r','bbb.b.b..r','.b....b'])
    half(0,20,['kssayk','yggyyk','igyygk','ykavsk','.kgyyk','.kasyk','..kgyg','..kyasg','.kiyyyg','.kssaaak'])
    half(0,7,['.....i','i.i.iy','iyygiy','iziyg','wyyg','iyyg','kgkk','kzhk','gkkk','ygk'])
    half(3,12,['....i','...iy','..iyg','iyyaay','yaasyiy','gyyygg','kavsk','kyssk','kgyiy','ksayg','kgyg','kkk'])
    half(0,16,['i','yiiy','gsgy','iyky','hzoy','zykg','ygig','iyg','yg','g'])
    half(11,14+lift,['..i','.iy','.g.p','yg.t','g.tp','..ty','.yg','.i'])
    pair(13,18+lift,pulse>2?'w':'t')
    pair(12,24-pulse,'p')
  }
  ctx.save()
  ctx.scale(size/n,size/n)
  ctx.translate(-n/2,-n/2)
  ctx.fillStyle=ink.k
  grid.forEach((_,index)=>{
    const x=index%n,y=Math.floor(index/n)
    ctx.fillRect(Math.max(0,x-1),y,Math.min(n-1,x+1)-Math.max(0,x-1)+1,1)
    ctx.fillRect(x,Math.max(0,y-1),1,Math.min(n-1,y+1)-Math.max(0,y-1)+1)
  })
  grid.forEach((c,index)=>{
    ctx.fillStyle=ink[c]
    ctx.fillRect(index%n,Math.floor(index/n),1,1)
  })
  ctx.restore()
}

const voidFrames=new Map()
function paintVoid(c,time,power){
 const id=(power?8:0)+Math.floor(time/140)%8
 if(!voidFrames.has(id)){
  const img=document.createElement('canvas');img.width=img.height=64
  const art=img.getContext('2d');art.translate(32,32);drawVoidJudge(art,time,power,64)
  voidFrames.set(id,img)
 }
 c.drawImage(voidFrames.get(id),-16,-16,32,32)
}
function makeArt(ctx){
const C=ctx,pt=(x,y,w,h,c)=>{C.fillStyle=c;C.fillRect(Math.round(x),Math.round(y),w,h)},line=(x,y,a,b,c,w=1)=>{let n=Math.ceil(Math.max(Math.abs(a-x),Math.abs(b-y),1));for(let i=0;i<=n;i++)pt(x+(a-x)*i/n,y+(b-y)*i/n,w,w,c)};
function disk(x,y,r,c){for(let j=-r;j<=r;j++){let z=Math.floor(Math.sqrt(r*r-j*j));pt(x-z,y+j,2*z+1,1,c)}}
function glow(x,y,r,c){let g=C.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'transparent');pt(x-r,y-r,r*2,r*2,g)}
let pal={k:'#090c16',d:'#222336',s:'#45506a',a:'#77869b',v:'#acbcc6',w:'#f6f7e3',i:'#ffeb93',y:'#e8ab48',g:'#99612f',r:'#ae322c',o:'#fd6240',b:'#6d222e',n:'#330f1e',t:'#98fbea',h:'#5fa496',e:'#265456',m:'#915073',p:'#562d5d'};
function stamp(x,y,rows,P={}){rows.forEach((r,j)=>{for(let i=0;i<r.length;i++){let q=r[i];if(q!=='.')pt(i+x,j+y,1,1,P[q]||pal[q]||pal.k)}})}
const corpse=[
'.......kkkkkkk.....',
'.....kkhhhttthk....',
'....kehhththhhhk...',
'....khhtthhhehhk...',
'...kkhheeheeekek...',
'...kehkkkkeekkek...',
'...kehkookekookk...',
'....keekkhekekk....',
'....kkeehhkkhhk....',
'...khekkehhhehk....',
'..khhhekkkkkkk.....',
'.kethheeeedek.hk...',
'.keeeedhhehhkkhhk..',
'khekkhekkeeehkehkkk',
'keek.kehhehkk.kethk',
'khhk.keeekkdk..kkk.',
'khekksbrrbbbk......',
'.kkkdbbbdbdbk......',
'...khekeekhhk......',
'...keek..keek......',
'..kehhk..kehhhk....',
'..kkkkk..kkkkkk....'];
const barrel=[
'......kk..oi.....',
'.......kgky......',
'...kkkkkykkkkk...',
'.kkgryrygryrygkk.',
'kysaaaaaaaaaaasyk',
'kdssavvvaaavassdk',
'kgbrrrorrrorrrbgk',
'kyrorrrrrbrrrrogg',
'kgbrriiiiiiirrrgk',
'kgbriwwwwwwwirbgk',
'kgbriwkkwkkwirbgk',
'kgbrrwkkwkkwrrbgk',
'kgbrrriikiiirbbgk',
'kgbrrriiiiirrrbgk',
'kgbrrbrrbrrbbrbgk',
'kdasvvvaaaaavassk',
'kssaaaaasasssssdk',
'.kgbbrrrrrbbbbgk.',
'..kkkkkkkkkkkkk..'];
function retinue(u,time,lowered){
 const bow=u.k==='s',color=bow?'#db9fff':'#ff5728'
 const P={i:'#ffecac',v:'#a3a0cc',s:'#453e63',a:'#746a93',d:'#211931',t:color,h:bow?'#8c4bea':'#df2d15',g:'#a25921',y:'#ffb431',r:'#9e1641',b:'#4a1231'}
 const dy=time&&Math.sin(time*.005+u.id)>0?1:0
 for(let side of [-1,1])for(let i=0;i<10;i++){
  const angle=(i+1)*.275
  if(i===4||i===8)continue
  const x=Math.round(Math.sin(angle)*8)*side-2,y=Math.round(-Math.cos(angle)*7)-5+dy
  pt(x-1,y-1,3,3,'#100e19');pt(x,y,2,2,i%2?'#ffda78':P.g)
 }
 glow(-2,-4,12,color+'52')
 if(bow){
 stamp(-12,-12+dy,[
 '....i.....i....i','....yg...iy...yg','.....yggiyyygyg','......yiigggiy','.....gygdssgyg','.....kassssadk','.....kskttkttk','......kddhddk','.......sygys','....ggyitttg','...yysaghtgsyyg','..gyskdsgygkdasyg','..ggkssdyydskgsyg','...sksgtttgsk','..rdksdgtgdk','..brkdssyask','.brbkgydsdgyk','.brkassdkksask','brkkgsdk..kgsk','bk.ksadk..kasgk','..kgygk...kgyygk','..kdddk....kdddk'],P)
 const pull=u.act?.type==='hit'?3:0
 for(let s of [-1,1]){
  line(8,-1,11,-1+s*5,'#150d23',3);line(11,-1+s*5,7,-1+s*10,'#150d23',3)
  line(9,-1,12,-1+s*5,P.y,2);line(12,-1+s*5,8,-1+s*10,P.i,2)
  line(8,-1+s*10,6-pull,-1,P.t);pt(6,-2+s*10,2,3,P.h)
 }
 line(4-pull,-1,14,-1,P.t,2);pt(13,-2,2,4,P.i);pt(15,-1,1,2,'#fff')
 }else{
 stamp(-13,-12+dy,[
 '..i.....i......i','..iy...iyg....iy','...iyggiyigggiyg','...gyiyyyyyyiyg','....gyvaaaasyg','....kyyygiyyyg','....kskkttkttk','....kagygggygk','.....ksygygyk','..giiyygssgyyig','.iyvasayyygaiyyg','gyassssdsgysssyg','gggggkkatttykggg','.ksasdkshihskask','kgyyygksytyskygk','kyaasykdgygdkysdk','kgsssgkyyyyykyggk','.kdddkasddsskasdk','....kysak.ksaygk','...kgsygk.kysagk','...kyaask.kaasygk','..kyyyygk.kgyyyygk','..kdddddk.kddddddk'],P)
 const y=lowered?2:-3
 stamp(0,y,['......i','...iiyyyii','..iygggggyi','.iyssaaassyg','iyssyiiiysgyg','gysyghthgysyg','gydygtitgydyg','gydsyhthysdyg','.gydsyyysdyg','.gysdddddsyg','..gysdydsyg','...gygygyg','....gyyyg','.....gyg','......g'],P)
 }
}

function actor(u,time,skin=0,kick=0,face=1,lowered=false,zone=0){
 let bob=Math.sin(time*.003+(u.id||0)*2)>0?1:0;
 C.save();C.scale(face===-1?-1:1,1);
 
 if(u.judge){paintVoid(C,time,u.style==='bow');C.restore();return}
 if(u.retinue&&['n','e'].includes(u.k)){drawVoidModel(C,u.k==='n'?'priest':'apostle',time,u.act?.type==='aim');C.restore();return}
 if(u.retinue){retinue(u,time,lowered);C.restore();return}
 const ready=u.act?.type==='aim'||u.act?.type==='hit',b=u.bossId??zone;
 
 const ivory='#fff2c7',bone='#d4be98',jade='#87ffd0',violet='#d9abff',ice='#76ddff',cyan='#e4fdff';
 function mirror(draw){for(const d of [1,-1]){C.save();C.scale(d,1);draw();C.restore()}}
 function orb(x,y,r,c){disk(x,y,r,pal.k);disk(x,y,r-1,c);pt(x-1,y-1,2,2,pal.w)}
 function skull(x,y){stamp(x-6,y-5,['...kkkkkkk...','..kvwwwwvvk..','.kvwwvvvvvak.','.kvvvvavvvak.','.kvaavvvaaak.','.kkookakookk.','..kkkavakkk..','..kvvkakvak..','...kavvvak...','...kvkvkvk...','....kkkkk....'],{v:bone,w:ivory,a:'#9c8068',o:jade})}
 function lamp(x,y){
 glow(x,y,10,'#31ffc28a');stamp(x-4,y-5,['...kyk...','..kgygk..','.kyyyyyk.','kkgggggkk','.keeteek.','.kehtt e k.'.replaceAll(' ',''),'.khtwthk.','.khtwthk.','.kehhhek.','kkgggggkk','..kyyyk..','...kkk...'])
 }
 function ring(x,y,r,c){disk(x,y,r,pal.k);disk(x,y,r-1,c);disk(x,y,r-2,pal.d)}
 function mantle(h,c,shade){
 for(let i=0;i<h;i++){
 const w=3+Math.floor(i*.45);pt(-w,11-h+i,w*2+1,1,pal.k);pt(1-w,11-h+i,w*2-1,1,shade);
 for(let j=0;j<3;j++)pt(Math.round((w-2)*(j-1)),11-h+i,1+(i>8),1,c)
 }
 }
 
 if(u.k==='b'&&u.phase2){for(let j=-3;j<=3;j++){let x=j*4,y=-9-((time*.014+j*17+60)%7);pt(x,y,2,2,pal.o);pt(x+1,y-1,1,2,pal.i)}}
 if(ready&&u.k!=='b')glow(0,-4,16,'#ffd06560');
 if(u.k==='b'&&b===2){
 // Frost warden: faceted ice antlers, kite shield, long lance.
 mirror(()=>{stamp(3,-15+bob,['.........wk.','....t...kvk.','...kv..kavk.','...kvkkavk..','...kvatvak..','..kvtvvak...','.kvvvakk....','kvvakk......','kkk.........'],{t:ice,v:'#9cf3ff',a:'#4685cf'});stamp(2,4,['.kkkkkkk..','kavvsask..','kvsasssk..','ksvddsdk..','kvsggggk..','kvvaavvak.','kssddddssk','kkkkkkkkkk'])})
 stamp(-7,-12+bob,['....kkkwkkk....','..kkvvvwvvvkk..','.kvvvavwvavvvk.','kvvassvwvssavvk','kassskvvvksss ak'.replace(' ',''),'kddkkktwtkkkddk','.kttwtktktwttk.','.kdkkkktkkkkdk.','..ksdskvksdsk..','...kavktkvak...','....kkkvkkk....'],{v:ice,w:cyan});
 stamp(-14,-4,['.kkkkkkkkkkkkk.','kvvvvvvwvvvvvvk','kvtahhtwthhatvk','kvaasatwtasaavk','kvassstwtsssavk','kvsaastwt saasvk'.replace(' ',''),'.kvsavtw tv a svk.'.replaceAll(' ',''),'.kvssvtwtvssvk.','..kvssv w vssvk..'.replaceAll(' ',''),'..kvasvwvsavk..','...kvsswssvk...','....kvswsvk....','.....kvwvk.....','......kwk......','.......k.......'],{t:ice,v:'#648ad5',w:cyan,h:'#4063b6'});
 line(7,10,11,-9,pal.k,3);line(8,10,12,-9,ice);stamp(9,-15,['...w...','..tw...','..twv..','.ttwv..','attwvv.','katwvkk','.kavk..','..kk...'],{t:ice});orb(8,0,4,pal.a);
 if(u.open)orb(-6,1,5,pal.o);
 }else if(u.k==='b'&&b===3){
 mantle(19,'#388475','#123d45');
 mirror(()=>{stamp(3,-7+bob,['....kkky...','...kyyig...','..kyiggk...','.kgggkkk...','kyyiivvvakk','kaggggggaak','kkvkvkvkvkk','..kakakak..','..kkkkkkk..']);lamp(11,ready?-4:4+bob)});
 skull(0,-5+bob);
 stamp(-8,-15+bob,['y....y......y...i','gy..gig....ig..yg','kgiygiig..gigiygk','.kyyyggyyyyggyyk.','.kgiyygttgyyyygk.','..kgggyyygggggk..']);
 orb(0,3,4,u.open?pal.o:jade);
 }else if(u.k==='b'&&b===4){
 glow(0,-2,19,'#b24dff99');
 C.translate(0,bob-1);
 mirror(()=>{for(let i=0;i<3;i++){let a=5+i*4;line(3,2,a,8-i,pal.k,3);line(3,2,a,8-i,pal.m);line(a,8-i,a-2,11-i*2,pal.k,2);pt(a-2,11-i*2,1,1,violet)}
 stamp(2,-14,['..........kmk.','......kp.kvmk.','.....kmpkvpk..','....kvpkvpk...','...kvmvvpk....','..kmvpmpk..kk.','.kvmpppk.kmvk.','kvmppppkkvvpk.','kvppppppmmpk..','kmppppmmppk...'],{v:violet,m:'#9958c7'})})
 for(let j=-7;j<8;j++){let w=13-Math.floor(Math.abs(j)*1.32);pt(-w,j-1,2*w+1,1,pal.k);if(w>5)pt(2-w,j-1,2*w-3,1,j<-3?'#be97db':'#ffe7ef')}
 disk(0,-1,7,pal.k);disk(0,-1,6,u.open?pal.o:'#9334e0');disk(0,-1,4,u.open?pal.i:violet);pt(-1,-6,3,11,pal.k);pt(-3,-4,3,2,cyan);pt(2,2,1,1,ivory);if(ready)glow(0,0,11,'#ff5e598c')
 }else if(u.k==='k'){
 // Bolts, mail and a chain hook.
 stamp(-13,-8+bob,['..kkkkkk...kkkkkkkkkk.','kgassasak.kgavvvyvvask','kvyyyiiyk.kvaaasysassk','kaagggggkkkggyiyyygggk','kskakakaskkddkookkookk','kgggggggkkassssssssak.','.kaasaskgavvyvvaaask..','..kksskkkgsayassskk...','...kddkggkggggggyggk..','..kgggksskssssssssk...','..kaaakdkkasagsasak...','...kkkkdkkgggyggggk...','......kyyigggiggyik...','......kasskksakssk....','.....kvaaskkdssask....','.....ksssdk.ksssdk....','....kgvaask.kvaasak...','....kdddddk.kdddddk...','....kkkkkkk.kkkkkkk...']);
 for(let i=0;i<4;i++){let x=-7+i*5;disk(x,4-i,2,pal.k);pt(x-1,3-i,3,1,bone)}
 stamp(7,-8+(ready?-4:0),['..kkk....','.kvvak...','kvkkvak..','kk.kvak..','...kvak..','wk.kvak..','vvkkvak..','kvvvask..','.kvvsk...','..kkk....'])
 }else if(u.k==='r'){
 mirror(()=>{stamp(2,4,['..kkkkkk.','.kvaaaak.','ksssassk.','kaskvask.','kvskvaskk','kvvkvvvak','kkkkkkkkk'])});
 stamp(-14,-8+bob,['......w...w....w....w.......','.....vt..kwt..kwt..kt.......','....ktttkvtvkkvtvkkva.......','...kvttvkvvvvkvvvvktk...kkk.','..kvvvaavvaasaassvvaakktvvk.','.kvaassasssssssssssaaavvak..','kvvassdssddddddkkkkkkkkkk...','kaasssaasssssdkvatsvtavsak..','kasssaaaaaaaskvttvvtvvttvak.','kvvaakvvasaskvvaasaaaasavak.','.kvaskksask.kkkoookkkoookkk.','.kssk..kkk...kvkkvssavkvak..','..kk..........kwkkkddkkwk...','...............w..kkkk.w....'],{t:ice,v:'#72b5d8',a:'#42639b',o:pal.i});
 if(ready){line(8,7,15,7,cyan);line(9,-3,15,0,pal.k,3);line(9,-3,15,0,cyan);line(10,4,15,2,ice)}if(u.cracked){line(-6,-7,-3,-2,pal.k,2);line(-3,-2,-7,1,pal.k,2);line(-7,1,-3,4,pal.k,2)}
 }else if(u.k==='n'){
 mantle(17,'#67457c','#362650');stamp(-10,-12+bob,['....kkkkkkkkk.....','...kmpppgypppk....','..kmppppgygpppk...','.kmpkggggiggggk...','kmpkkkppgggpppkk..','kpkk..........kk..']);skull(0,-3+bob);line(9,10,10,-9,pal.k,3);line(10,10,11,-9,pal.y);lamp(10,ready?-10:-4+bob);if(ready)line(9,6,10,-8,bone,2);orb(-6,2,3,pal.g);
 }else if(u.k==='d'){
 stamp(-13,-11+bob,['...kkkkkkkkkkkkkkk..','..kigggggggggggggyk.','.kygrrrrbbbbbbbbbggk','kygyyyyyyyyyyyyyyygk','kggrbrrrbgygbrrbrbgk','kggrbrbgyyiyygbrbbgk','kygrrbrbbgygbrrbrbgk','kggrbrbbbgygbrrbbbgk','kggygggggggggggggggk','.kyyyyyyyyyyyyyyyyk.','..kkkkkkkkkkkkkkkk..'],{r:'#795139',b:'#53333a'});
 if(ready){line(-13,-2,-15,8,pal.k,3);line(-13,-2,-15,8,bone)}mantle(10,'#6b4c46','#362837');skull(5,-1+bob);orb(-7,1,4,bone);orb(8,7,3,pal.a)
 }else if(u.k==='e'){
 mantle(13,'#8953a2','#4d2957');
 mirror(()=>{ring(9,ready?-6:-1+bob,6,violet);orb(10,ready?-5:-1+bob,2,pal.m);stamp(1,-12+bob,['..kvk...','.kvmk...','kvmpkk..','kmpppmk.','kpppppk.','kpppppk.','kkkkkkk.'],{v:violet})})
 orb(0,-5+bob,5,'#73429e');pt(-1,-8+bob,2,7,cyan);pt(-2,3,4,2,violet)
 }else if(u.k==='j'){
 // Compact boiler, glass visor and long igniter.
 stamp(-13,-8+bob,['..kkkkkkk...','..kvaaask...','.kkgggggkk..','kyioooorbgk.','kyoorrbrbgk.','kyirbibbrgk.','kyrbiyrbbgk.','kassssssssk.','kvvaaaaaask.','kyrrbbbrggk.','kyrrbbbrbgk.','kgrrbbbrbgk.','.kgggggggk..','..kkkkkkk...']);
 stamp(-6,-11+bob,['....kkkkkkkk...','...kyyyyiiygk..','..kyiiyyyyyggk.','.kyyygyygyyggk.','kggyyyyyyyyyyyk','kkkkkkkkkkkkkkk','.kykkookkoookk.','.kgkaggssgask..','.kkkaagkgssak..','kavksagkgssk...','kaasyyyyyygkk..','kdsksgddgskvak.','kkkgygddgyksak.','.krrygddgygkk..','.kbbgggygggk...','..kggrrrbgk....','..kasskkask....','..kdsskkssk....','.kvaadkkaskk...','.kdddk.kssadk..','.kkkkk..kkkkk..']);
 let y=ready?-13:-4+bob;line(6,3,11,y,pal.k,3);line(7,4,12,y,pal.v);
 glow(12,y,8,'#ff571b99');stamp(10,y-3,['..o..','.oor.','roiio','royio','.rrr.']);
 }else if(u.k==='b'&&b===1){
 let H=ready?-1:bob;
 glow(0,-2,20,'#ff461863');
 for(let s of [-1,1]){
 C.save();C.scale(s,1);
 stamp(7,-14+H,['..yyyyyy.','..gsssgg.','..krrrbk.','..krrbbk.','.kyyygggk','kvavyaask','kassygsdk','ksdgydddk','kddggdddk','.kyyyyggk','.kassask.','.kddssdk.','kysasdasg','kgssddsdg','kgrbirrrg','kggoioogg','kyyyyyggg','.kkkkkkk.']);
 if(ready||bob)stamp(9,-16,['oor...','rooiro']);
 stamp(1,4,['.kkkkkkkkk..','kgssysssdgk.','kgdgyddsdgk.','kgggggggggk.','kasasssssdgk','kyyyyyyyyygk','kssddddddssk','kkkkkkkkkkkk']);
 C.restore()}
 stamp(-8,-12+H,['.....kkkkkkk.....','....kgyyiyygk....','...kgvvvyvvagk...','..kyassgygssayk..','.kyassygygyssayk.','kygyyyyiyiyyyyyyk','.kgkioookoooikgk.','.kykkgggggggkkyk.','..kkygygygygykk..','...kgggggggggk...']);
 block(-10,-3,20,12,pal.y,'#65312d','#2b1723');block(-8,-2,16,9,pal.g,u.open?'#ffc040':'#e94a25',pal.b);
 for(let i=-5;i<=5;i+=3)pt(i,-1,2,6,u.open?pal.o:pal.k);
 if(u.open){disk(0,1,4,pal.o);disk(0,1,3,pal.i);disk(0,1,1,pal.w);glow(0,1,15,'#ffee80aa')}
 }else if(u.k==='p'){

 if(skin===6){paintVoid(C,time,!!kick)}else if(skin===4 && time){
   const pulse=Math.sin(time*.003);
   const tint={...dyes[4],t:pulse>.45?'#ceffff':'#6ffaff',h:pulse<-.45?'#693ae1':'#8954ff'};
   stamp(-15,-10+bob,suits[4].slice(6),tint);
   stamp(-15,-16+bob-(pulse>.1?1:0),suits[4].slice(0,6),tint);
   for(let j=0;j<5;j++){
     const phase=(time*.00055+j*.2)%1;
     const x=[-12,-9,0,8,11][j];
     if(phase<.85)pt(x,-3-11*phase,1,1,phase<.4?'#fff5a6':'#95ebff')
   }
 }else stamp(-15,-16+bob,suits[skin],dyes[skin]);
 if(kick&&skin!==6){C.translate(7+kick,6);stamp(-4,-3,['kkggkk.....','kvvayk.....','kvvaykkkk..','ksssgvvvak.','ksgggaavvak','kdddddddddk','kkkkkkkkkkk'],dyes[skin])}
 }else if(u.k==='o'){stamp(-8,-8,barrel);if(u.fuse){glow(2,-6,17,'#ff5824cc');stamp(-1,-15+bob,['...o...','..oo.o.','..iooo.','.oiiyo.','oiwiior','riwiyrr','.ooorr.'])}glow(2,-8,6,'#ff83258c');pt(3,-9-bob,1,2,'#ffdf80')}
 else if(u.k==='b'){
 glow(0,-3,21,u.open?'#ff6118cf':'#ff4b202b');
 pt(-10,-6,20,18,pal.k);pt(-9,-4,18,13,pal.b);
 for(let s of [-1,1]){C.save();C.scale(s,1);stamp(6,-16+bob,['.....kgk','....kgik','....kygk','..kkygk.','kkgygk..','kgkkk...','kk......']);stamp(5,-6+bob,['..kkkkkk..','.kgyyyygk.','kgavvaasgk','kysssasdgk','kgddddddgk','.kggggggk.','..kasssk..','..ksaadk..','..kggggk..']);stamp(2,7,['.kkkkkk..','.kasaask.','kgaggggk.','ksdssddsk','kdddddddk','kkkkkkkkk']);C.restore()}
 stamp(-7,-15+bob,['....kkkkkkk....','..kkgyyyyggkk..','.kgvaavaaassgk.','kgvaaasgasssdgk','kysssgyyygsssgk','kggggggyggggggk','.kkiookgkooikk.','..kdkkkykkkdk..','..kgdkgygkdgk..','...kkgkykgkk...','.....kkkkk.....']);
 disk(0,1,6,pal.k);disk(0,1,5,pal.g);disk(0,1,4,u.open?pal.o:pal.d);disk(0,1,2,u.open?pal.i:pal.r);if(u.open)glow(0,1,12,'#ffb600c0');
 line(10,9,11,ready?-11:-5,pal.k,3);line(11,9,12,ready?-11:-5,pal.g);
 stamp(6,ready?-12:-6,['.kkkkkkkk.','kyyyyyyyyk','kvaasaaavk','kssgigsssk','kssgygsssk','kggaasaagk','.kkkkkkkk.']);
 
 }else{
 let P={z:{},a:{h:'#b09c84',t:'#ffe0b4',e:'#765249'},h:{h:'#8794a3',t:'#bcc8cf',e:'#475467'},s:{h:'#b9afcf',t:'#f5daf8',e:'#695880'}}[u.k];
 stamp(-9,-10+bob,corpse,P);
 if(u.k==='z'){C.translate(-1,1);stamp(-4,0+bob,['eetthhhh','ekehhhke','ehhheehe','ekehhkk.','eeehhe..']);if(ready)stamp(5,-3+bob,['...tttkk','..hhhehk','.hhee.kk','eeekk...']);if(ready){line(8,-1+bob,14,-3+bob,pal.k,3);for(let i=0;i<3;i++)line(11+i,-3+bob+i*2,15,-5+bob+i*2,ivory)}if(u.revived)orb(-2,2,3,jade);C.translate(1,-1)}
 if(u.k==='h'){stamp(-8,-9+bob,['.kavaaakk..','kaskkkksak.','kssasssssk.','ksskkkkyykk','ksakttkkkk.','ksaskkkkk..','kdassdsvk..','.kddasask..']);block(-11,-2,11,8,pal.v,pal.s,pal.d)}
 
 if(u.k==='a'){
 stamp(-12,-13+bob,['...kkk......kkk.','...kykkakkakkgk.','...kgvvsaaavvgk.','....kgaassssgk..','.....kyyyyyyk...']);
 if(ready)C.translate(-2,-3);line(4,11,11,-11,pal.k,3);line(5,11,12,-11,pal.g);
 stamp(4,-13,['...kkkk...kk','..kvvvakkavk','.kvvvaasavvk','kvvvvasssvvk','kvvasssssavk','kva kkkkksvk'.replace(' ',''),'kak.....kkkk','kk..........']);if(ready)C.translate(2,3)
 }
 if(u.k==='s'){
 stamp(-10,-14+bob,['......kkkkkkk......','....kkmmpppmkk.....','...kmmpmpppppkk....','..kmmppkkkpppppk...','.kmmpkkdddkkpppk...','.kmpkk.....kkpppk..','kmpk.........kppk..','kpk..........kppk..','kk............kkk..']);
 if(ready){C.translate(1,-4);line(2,4,13,4,pal.i)}line(-4,8,12,-1,pal.k,3);line(-4,9,13,0,pal.y);line(3,-2,10,7,pal.g,2);line(4,-2,11,7,pal.v);line(2,-6,11,-1,pal.k,2);line(11,-1,14,7,pal.k,2);line(2,-6,14,7,pal.v);pt(13,-2,2,2,pal.i);if(ready)C.translate(-1,4)
 }
 if(u.k==='h'){C.save();if(lowered){C.translate(5,2);C.rotate(Math.PI/2)}else if(ready){C.translate(1,-1)}stamp(-3,-5,['.kkkkkkkkkkk.','kgyyyyyyyyygk','kgsassssasdgk','kysdddgsdddyk','kgsssgygssdgk','kgsdgyiygddgk','kgsddyiydddgk','kysdddyddddyk','kgsdddyddddgk','kgsdddyddddgk','kgsdddgddddgk','kgsddddddddgk','kgyyyyyyyyygk','.kkkkkkkkkkk.'],lowered?{y:'#708098',g:'#39475e',i:'#a6bcc6'}:{});C.restore();pt(-6,-10,12,2,pal.s);pt(-5,-11,10,1,pal.v)}
 }
 C.restore();
}
function block(x,y,w,h,a,b,c){
 pt(x+1,y,w-2,h,'#0c111d');pt(x,y+1,w,h-2,'#0c111d');pt(x+1,y+1,w-2,h-3,b);pt(x+2,y+1,w-4,1,a);pt(x+1,y+2,1,h-5,a);pt(x+2,y+h-3,w-3,2,c);pt(x+w-2,y+2,1,h-4,c)
}
function terrain(t,time){
 
 if(t.k==='y'){
 for(let s of [1,-1]){line(-8,s*6,8,-s*6,pal.k,3);line(-7,s*6,9,-s*6,pal.a,2)}
 stamp(-5,-7,['..kkkkkkk..','.kvaavvvak.','kvvvvvvvvak','kvaasssaavk','kkhhkkkhhkk','.khhkvkhhk.','..kvkkkvk..','..kvkvkvk..','...kkkkk...']);
 }else if(t.k==='l'){
 block(-10,6,20,6,pal.g,pal.s,pal.k);
 stamp(-9,-13,['........kyk.......','.......kygyk......','......kygggyk.....','.....kyyyyyyyk....','...kkgggaagggkk...','.kgyyyyyyyyyyyygk.','kkkkkkkkkkkkkkkkkk','..kgkkeeee eekkgk..'.replace(' ',''),'..kgkeeethheekgk..','..kgkeeethheekgk..','..kgkeehhtheekgk..','..kgkethwtthek gk..'.replace(' ',''),'..kgketwwwthekgk..','..kgkettwtthekgk..','..kgkeetttheekgk..','..kgkkeeeeeekkgk..','.kyyyyyyyyyyyyyyk.','..kkggggggggggkk..','....kkkkkkkkkk....'],t.lit?{}:{t:pal.s,h:pal.s,w:pal.a,e:pal.d,g:pal.d,y:pal.a});
 if(t.lit)glow(0,0,15,'#4cffe982');
 for(let j=0;j<2;j++)pt(-5+j*6,8,4,2,t.hits>j?pal.k:pal.i)
 }else if(t.k==='q'){
 let ink=t.lit?'#edbbff':pal.a;
 block(-11,6,22,7,ink,pal.p,pal.k);
 for(let y=-10;y<=10;y++){let w=10-Math.floor(.64*Math.abs(y));pt(-w,y-3,w*2+1,1,pal.k);pt(-w+1,y-3,w*2-1,1,ink);pt(-w+2,y-3,w*2-3,1,t.lit?'#9459c8':pal.s)}
 line(-4,2,5,-8,ink,2);line(0,2,4,-2,ink);
 if(t.lit){glow(0,-1,17,'#ce5dff80');pt(-2,-5,5,1,pal.w);pt(0,-7,1,5,pal.w)}
 }else if(t.k==='c'&&t.id===90){
 for(let i=-1;i<2;i++){block(-13,i*8-4,26,9,'#a77246','#784637','#38222a');pt(-7,i*8-1,12,1,'#542f23');pt(7,i*8,3,1,'#b5774b')}
 for(let i of [-10,7]){block(i,-13,5,26,pal.a,pal.s,pal.k);pt(i+1,-10,2,2,pal.v);pt(i+1,8,2,2,pal.v)}
 }else if(t.k==='g'){
 block(-14,-13,28,26,pal.a,pal.d,pal.k);disk(0,0,11,pal.k);disk(0,0,10,pal.o);disk(0,0,8,pal.b);disk(0,0,7,pal.k);
 for(let i=0;i<6;i++){let x=Math.round(Math.cos(i*Math.PI/3)*9),y=Math.round(Math.sin(i*Math.PI/3)*9);line(-1,0,x-1,y,pal.r,3);line(0,0,x,y,pal.o);disk(x,y,1,pal.i)}
 disk(0,0,4,pal.g);disk(0,0,3,pal.y);disk(0,0,1,pal.w);glow(0,0,13,'#ff6c124d');
 }else if(t.k==='f'){
  if(t.bossFire){
   block(-13,-12,26,24,'#c35546','#351e2c','#261923');
   glow(0,5,13,'#af352e6b');
   for(const [x,y,h] of [[-7,6,7],[0,4,13],[7,7,8]]){
    line(x-2,y,x+2,y,'#ec6953',3);
    line(x,y,x+1,y-h,'#ff875b',2);
    pt(x+1,y-h,2,2,'#ffd2a0');
   }
   pt(-9,-8,2,2,'#ff9f67');pt(8,-7,2,2,'#ff9f67');
  }else{
   block(-13,-12,26,24,'#f3a054','#733124','#401f24');
   for(let j=-1;j<=1;j++){
    line(-10,j*6+1,-4,j*6-2,'#ff8742',2);
    line(-4,j*6-2,3,j*6+1,'#ffd57a',2);
    line(3,j*6+1,10,j*6-2,'#ff8742',2);
   }
  }
 }else if(t.k==='i'){
  block(-13,-12,26,24,'#79cae9','#244256','#1b293e');
  line(-10,8,-3,-8,'#62afcf',2);line(-3,8,4,-8,'#b5f2ff',2);line(4,8,11,-8,'#62afcf',2);
  if(t.iceTrail){pt(-10,-8,3,2,'#d4faff');pt(8,7,3,2,'#d4faff')}
 }else if(t.k==='v'){
  block(-13,-12,26,24,'#ab79e0','#251e3d','#1a172e');
  disk(0,0,9,'#986ad8');disk(0,0,6,'#15152d');disk(0,0,3,'#7046a8');
  pt(-2,-2,4,4,'#d6afff');
  for(const [x,y] of [[-10,-7],[8,-7],[-10,6],[8,6]])pt(x,y,3,2,t.riftPair!=null?'#f2d5ff':'#8f66ca');
 }else if(t.k==='m'){
  const col='#95d353';block(-13,-12,26,24,col,'#182333','#172038');
  glow(0,0,15,col+'88');
  for(const [x,y] of [[-5,3],[4,2],[0,-5]]){disk(x,y,3,col);disk(x+1,y,2,'#3e5b31')}
 }else if(t.k==='t'){
 block(-13,-10,26,21,'#866051','#3f2a30','#271d29');
 for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){let x=i*7,y=j*6+1;pt(x-3,y,7,3,pal.k);pt(x-2,y+1,5,1,pal.o);for(let k=0;k<6;k++){let q=Math.floor(k/2);pt(x-q,y-5+k,q+1,1,k<3?pal.w:pal.v);if(q)pt(x+1,y-5+k,q,1,pal.s)}}
 }else{
 let c=t.k==='c';for(let j=0;j<3;j++)block(-14,-8+j*7,28,9,c?'#93765c':'#687387',c?'#5f5046':'#414959','#212331');
 block(-15,-14,30,14,c?'#ccaa76':'#788598',c?'#786556':'#535f71','#232b3b');block(-12,-12,24,9,c?'#ab9169':'#697683',c?'#665347':'#3d4959','#323847');
 if(c){let pts=[[3,-14],[-2,-8],[2,-5],[-4,0],[1,4],[-4,12]];for(let i=1;i<pts.length;i++){line(...pts[i-1],...pts[i],pal.k,2);line(...pts[i-1],...pts[i],pal.y)}line(-3,0,-10,-3,pal.g);glow(0,0,10,'#f6ae3d38')}
 }
}
function floor(room,n=7,zone=0){let size=(n+1)*32,mid=size/2;
 const edge=['#c9a271','#e98640','#8fdbf3','#7eba92','#cc9eee'][zone],stones=['#434a60','#574340','#3e5a72','#394c47','#47355c'][zone];
 let seed=room*399+4113;let r=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
 pt(0,0,size,size,'#10141f');
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
 let x=i*32+16,y=j*32+16,k=r(4),warm=zone===1||room===6||room===4;
 let col=warm?['#42404b','#484450','#484550','#4b4650']:['#364153','#3d4759','#394658','#414c60'];
 block(x,y,32,32,warm?'#605765':'#566477',col[k],warm?'#322e39':'#283345');
 for(let n=0;n<40;n++){let a=r(28)+2,b=r(27)+2;pt(x+a,y+b,r(3)+1,1,r(2)?'#101a251f':'#a2baca14')}
 for(let n=0;n<5;n++){let a=r(2)?r(4):26+r(4),b=r(2)?r(4):25+r(4);pt(x+a,y+b,2+r(2),2,'#1a202f66')}
 if(!r(3)){let a=x+3+r(21),b=y+1;for(let n=0;n<5;n++){let z=a+r(7)-3;line(a,b,z,b+3,'#242b3a');a=z;b+=3}}
 if(!r(7)){let a=x+6+r(16),b=y+5+r(20);for(let f=0;f<4;f++){let q=r(8),z=r(7);pt(a+q,b+z,3,2,'#252c39');pt(a+q,b+z,2,1,'#727477')}}
 
 // Quiet, low-contrast marks in the empty stone, aligned to the tile grid.
 if(zone===1){
 if(i===2||i===n-3)for(let u of [4,24]){pt(x+u,y,4,32,'#15151d70');pt(x+u+1,y,1,32,'#e6b88640');pt(x+u+2,y+4,1,2,'#d19566aa')}
 if((i+j)%4===2){pt(x+4,y+25,23,2,'#1c101540');pt(x+6,y+26,18,1,'#ea733650')}
 }else if(zone===2){
 if(!r(3)){line(x+3,y+10,x+9,y+4,'#b6eaff29');line(x+7,y+10,x+12,y+5,'#b6eaff1b',2);pt(x+6,y+7,2,1,'#bbefff80')}
 }else if(zone===3){
 if(!r(2)){let a=x+5+r(6),b=y+8+r(10);pt(a,b,14,1,'#a0e7c23b');pt(a+2,b-2,9,1,'#23392966');pt(a+4,b+3,10,1,'#a0e7c22d')}
 }else if(zone===4){
 const centre=x+15;
 if((i+j)%2===0)for(let s of [-1,1])for(let t of [-1,1])line(centre+s*11,y+15,centre,y+15+t*11,'#deabff30');
 for(let k=0;k<3;k++)pt(x+3+r(25),y+4+r(22),1,1,'#f8deff70')
 }
 let alpha=(Math.max(Math.abs(i-(n-1)/2),Math.abs(j-(n-1)/2))===(n-1)/2?.19:.025);pt(x,y,32,32,'rgba(5,10,24,'+alpha+')')
 }
 for(let i=0;i<4;i++){
 C.save();C.translate(mid,mid);C.rotate(i*Math.PI/2);C.translate(-mid,-mid);
 for(let j=0;j<n*2;j++){let x=16+j*16;block(x,1,16,14,'#5e6572',['#343b4b','#384151','#454854'][r(3)],'#1c2230');pt(x+3+r(8),3+r(6),3,1,'#262c38')}
 
 pt(5,0,size-10,1,edge);pt(14,14,size-28,1,edge+'99');
 for(let x=29;x<size-19;x+=32){
 block(x-6,2,16,11,edge,stones,pal.k);
 if(zone===0){
 stamp(x-2,3,['..gggggg..','.gyggggyg.','.gygrrgyg.','.ggrrrrgg.','..gbrbbg..','...gbbg...','....gg....'])
 }else if(zone===1){
 for(let j=-3;j<=5;j+=3){pt(x+j,4,2,6,pal.k);pt(x+j,5,1,4,pal.o);pt(x+j,7,1,2,pal.i)}
 }else if(zone===2){
 for(let j=-4;j<=7;j+=4)for(let h=0;h<3;h++){let l=3+r(4);pt(x+j+h,4,1,l,h===1?'#a1dffc':'#649aad')}
 }else if(zone===3){
 for(let n=0;n<14;n++){let y=5+Math.round(Math.sin((n+x)*.5)*2);pt(x+n-5,y,1,4,'#1f2824');pt(x+n-5,y,1,1,edge);if(!r(4))pt(x+n-5,y+3,2,3,'#5f8d3d')}
 }else{
 stamp(x-2,3,['....v....','..asvsa..','.aapppa a.'.replace(' ',''),'vaaptpaav','.aapppaa.','..asvsa..','....v....'],{a:'#a17abb',v:'#f8d5ff',t:'#fff5e3'})
 }
 }
 block(0,0,18,18,'#d1a96b','#504537','#241c21');block(2,2,14,14,'#9c815f','#36323a','#191620');
 stamp(4,4,['....ii....','...iyyg...','..iyggy g..'.replace(' ',''),'.iygddgyg.','iygdaadgyg','iygdaadgyg','.gygddgyg.','..gyggyg..','...gyyg...','....gg....']);
 for(let x of [46,mid-18,mid+14,size-50]){pt(x,3,4,9,'#161820');pt(x,3,1,8,'#a5855c');pt(x+3,3,1,8,'#775b41');pt(x+1,6,2,2,pal.y)}
 C.restore()
 }
 if(zone)pt(16,16,size-32,size-32,['','#b4412138','#228cca42','#44873750','#8945ae45'][zone]);block(mid-14,0,28,16,'#b1926a','#4a4650','#282330');pt(mid-11,3,22,12,pal.k);for(let j=0;j<5;j++){pt(mid-9+j*4,3,2,11,pal.s);pt(mid-9+j*4,3,1,11,pal.a)}
}
function flames(time,open,zone=0){let size=C.canvas.width,mid=size/2;
 for(let x of [8,size-9])for(let y of [54,size-51]){
 let fire=['#ff942d','#ff5825','#50caff','#52d48b','#bf7dff'][zone],tip=['#fd6240','#ffb525','#c0eeff','#dcff93','#eec3ff'][zone];glow(x,y,38,fire+'60');pt(x-2,y,5,10,pal.k);pt(x-3,y+2,7,3,pal.g);pt(x-3,y+2,7,1,pal.y);
 for(let i=0;i<9;i++){let z=Math.round(1.7*Math.sin(time*.012+y+i*.45)),w=4-(i>>1);pt(x-w+z,y-i*1.3,2*w+1,2,i>4?tip:fire);if(i<6)pt(x-w+2+z,y-i,2*w-2,2,zone>1?'#f6fffa':'#fff3a2')}
 for(let i=0;i<3;i++)pt(x+Math.sin(i*3+time*.003)*5,y-10-(time*.022+i*6)%16,1,1,tip);
 }
 if(open){pt(mid-11,3,22,12,'#fff4b0');glow(mid,8,33,'#ffe158aa')}
}
return {pt,line,disk,stamp,glow,actor,terrain,floor,flames,block}
}


