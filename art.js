'use strict';
function makeArt(ctx){
const C=ctx,pt=(x,y,w,h,c)=>{C.fillStyle=c;C.fillRect(Math.round(x),Math.round(y),w,h)},line=(x,y,a,b,c,w=1)=>{let n=Math.max(Math.abs(a-x),Math.abs(b-y),1);for(let i=0;i<=n;i++)pt(x+(a-x)*i/n,y+(b-y)*i/n,w,w,c)};
function disk(x,y,r,c){for(let j=-r;j<=r;j++){let z=Math.floor(Math.sqrt(r*r-j*j));pt(x-z,y+j,2*z+1,1,c)}}
function glow(x,y,r,c){let g=C.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'transparent');pt(x-r,y-r,r*2,r*2,g)}
let pal={k:'#090c16',d:'#222336',s:'#45506a',a:'#77869b',v:'#acbcc6',w:'#f6f7e3',i:'#ffeb93',y:'#e8ab48',g:'#99612f',r:'#ae322c',o:'#fd6240',b:'#6d222e',n:'#330f1e',t:'#98fbea',h:'#5fa496',e:'#265456',m:'#915073',p:'#562d5d'};
function stamp(x,y,rows,P={}){rows.forEach((r,j)=>{for(let i=0;i<r.length;i++){let q=r[i];if(q!=='.')pt(i+x,j+y,1,1,P[q]||pal[q])}})}
const knight=[
'..........kkkkk.......',
'........kkroorrkk.....',
'......kkroorrbrrk.....',
'....kkrombbrkkbbk.....',
'...krrbbkkgygkkkk.....',
'...krbkkavwwvvak......',
'..kbkkavwwvvvaaak.....',
'..kk.kvwwvvyvvvask....',
'....kavwvavyavvaask...',
'....ksavavvyvvvvask...',
'....kyyyyiiyyyyyygk...',
'....ksdkkkkkkkkkksk...',
'....kaaskktttkkttkk...',
'.....ksasakaaaavsk....',
'....kkdsavkakakvsk....',
'...kbbrbkskakakask....',
'..kbrrorrbbbbkkkkk....',
'..krbbbrroorrbbaavk...',
'.krbbkasarrbbkaavvsk..',
'.kbbrkvvakvvakgssask..',
'krbbkassskasaakkkdk...',
'kbbkkksdgkyyyggkak....',
'kbk.ksaskkggggkaskk...',
'kk.kkdddskkdkdsddsk...',
'...kavvaskk.kavvaakk..',
'..ksassadkk.kssasavak.',
'..kdddddkk..kdddddddk.',
'..kkkkkkk...kkkkkkkkk.'];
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
function actor(u,time,skin=0,kick=0,face=1,lowered=false){
 let bob=Math.sin(time*.003+u.id*2)>0?1:0;
 C.save();C.scale(face,1);
 if(u.k==='p'){
 let P=[{},{r:'#d62420',o:'#ff9c51',b:'#9b1825'},{a:'#b78e4b',s:'#745538',v:'#f9d586'},{v:'#9b8497',a:'#66516f',w:'#f5b76a',s:'#49334d',t:'#ff7020',r:'#ff6a29',b:'#ac2914'}][skin];
 stamp(-11,-15+bob,knight,P);
 if(kick){C.translate(7+kick,6);stamp(-4,-3,['kkggkk.....','kvvayk.....','kvvaykkkk..','ksssgvvvak.','ksgggaavvak','kdddddddddk','kkkkkkkkkkk'])}
 }else if(u.k==='o'){stamp(-8,-8,barrel);glow(2,-8,6,'#ff83258c');pt(3,-9-bob,1,2,'#ffdf80')}
 else if(u.k==='b'){
 glow(0,-3,21,u.open?'#ff6118cf':'#ff4b202b');
 pt(-10,-6,20,18,pal.k);pt(-9,-4,18,13,pal.b);
 for(let s of [-1,1]){C.save();C.scale(s,1);stamp(6,-16+bob,['.....kgk','....kgik','....kygk','..kkygk.','kkgygk..','kgkkk...','kk......']);stamp(5,-6+bob,['..kkkkkk..','.kgyyyygk.','kgavvaasgk','kysssasdgk','kgddddddgk','.kggggggk.','..kasssk..','..ksaadk..','..kggggk..']);stamp(2,7,['.kkkkkk..','.kasaask.','kgaggggk.','ksdssddsk','kdddddddk','kkkkkkkkk']);C.restore()}
 stamp(-7,-15+bob,['....kkkkkkk....','..kkgyyyyggkk..','.kgvaavaaassgk.','kgvaaasgasssdgk','kysssgyyygsssgk','kggggggyggggggk','.kkiookgkooikk.','..kdkkkykkkdk..','..kgdkgygkdgk..','...kkgkykgkk...','.....kkkkk.....']);
 disk(0,1,6,pal.k);disk(0,1,5,pal.g);disk(0,1,4,u.open?pal.o:pal.d);disk(0,1,2,u.open?pal.i:pal.r);if(u.open)glow(0,1,12,'#ffb600c0');
 }else{
 let P={z:{},a:{h:'#b09c84',t:'#ffe0b4',e:'#765249'},h:{h:'#8794a3',t:'#bcc8cf',e:'#475467'},s:{h:'#b9afcf',t:'#f5daf8',e:'#695880'}}[u.k];
 stamp(-9,-10+bob,corpse,P);
 if(u.k==='a'){
 stamp(-12,-13+bob,['...kkk......kkk.','...kykkakkakkgk.','...kgvvsaaavvgk.','....kgaassssgk..','.....kyyyyyyk...']);
 line(4,11,11,-11,pal.k,3);line(5,11,12,-11,pal.g);
 stamp(6,-11,['...kkk..kk','..kvvakkvk','.kvvaasavk','kvaaaassvk','kvassssavk','kvakkkksvk','kak....kkk','kk........'])
 }
 if(u.k==='s'){
 stamp(-10,-14+bob,['......kkkkkkk......','....kkmmpppmkk.....','...kmmpmpppppkk....','..kmmppkkkpppppk...','.kmmpkkdddkkpppk...','.kmpkk.....kkpppk..','kmpk.........kppk..','kpk..........kppk..','kk............kkk..']);
 line(-4,8,12,-1,pal.k,3);line(-4,9,13,0,pal.y);line(3,-2,10,7,pal.g,2);line(4,-2,11,7,pal.v);pt(13,-2,2,2,pal.i)
 }
 if(u.k==='h'){C.save();if(lowered){C.translate(6,4);C.rotate(Math.PI/2);C.scale(.72,.6)}stamp(-3,-5,['.kkkkkkkkkkk.','kgyyyyyyyyygk','kgsassssasdgk','kysdddgsdddyk','kgsssgygssdgk','kgsdgyiygddgk','kgsddyiydddgk','kysdddyddddyk','kgsdddyddddgk','kgsdddyddddgk','kgsdddgddddgk','kgsddddddddgk','kgyyyyyyyyygk','.kkkkkkkkkkk.'],lowered?{y:'#708098',g:'#39475e',i:'#a6bcc6'}:{});C.restore();pt(-6,-10,12,2,pal.s);pt(-5,-11,10,1,pal.v)}
 }
 C.restore();
}
function block(x,y,w,h,a,b,c){
 pt(x+1,y,w-2,h,'#0c111d');pt(x,y+1,w,h-2,'#0c111d');pt(x+1,y+1,w-2,h-3,b);pt(x+2,y+1,w-4,1,a);pt(x+1,y+2,1,h-5,a);pt(x+2,y+h-3,w-3,2,c);pt(x+w-2,y+2,1,h-4,c)
}
function terrain(t,time){
 if('fmiv'.includes(t.k)){
 let col={f:'#ff692a',m:'#95d353',i:'#75e8ff',v:'#cf7fff'}[t.k];
 block(-13,-12,26,24,col,'#182333','#172038');
 glow(0,0,15,col+'88');
 if(t.k==='v'){for(let i=0;i<30;i++){let r=i/3,theta=i*.53;pt(Math.cos(theta)*r,Math.sin(theta)*r,2,2,col)}}
 else if(t.k==='i'){for(let i=0;i<3;i++)line(-9+i*4,8,-1+i*4,-8,col,2)}
 else if(t.k==='m'){for(let [x,y] of [[-5,3],[4,2],[0,-5]]){disk(x,y,3,col);disk(x+1,y,2,'#3e5b31')}}
 else for(let j=-1;j<=1;j++){line(-9,6*j,0,j*6-3,col,2);line(0,j*6-3,8,j*6+1,'#ffbf56')}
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
 let alpha=(Math.max(Math.abs(i-(n-1)/2),Math.abs(j-(n-1)/2))===(n-1)/2?.19:.025);pt(x,y,32,32,'rgba(5,10,24,'+alpha+')')
 }
 for(let i=0;i<4;i++){
 C.save();C.translate(mid,mid);C.rotate(i*Math.PI/2);C.translate(-mid,-mid);
 for(let j=0;j<n*2;j++){let x=16+j*16;block(x,1,16,14,'#5e6572',['#343b4b','#384151','#454854'][r(3)],'#1c2230');pt(x+3+r(8),3+r(6),3,1,'#262c38')}
 pt(5,0,size-10,1,'#a38250');pt(14,14,size-28,1,'#846b46');
 block(0,0,18,18,'#d1a96b','#504537','#241c21');block(2,2,14,14,'#9c815f','#36323a','#191620');
 stamp(4,4,['....ii....','...iyyg...','..iyggy g..'.replace(' ',''),'.iygddgyg.','iygdaadgyg','iygdaadgyg','.gygddgyg.','..gyggyg..','...gyyg...','....gg....']);
 for(let x of [46,mid-18,mid+14,size-50]){pt(x,3,4,9,'#161820');pt(x,3,1,8,'#a5855c');pt(x+3,3,1,8,'#775b41');pt(x+1,6,2,2,pal.y)}
 C.restore()
 }
 if(zone)pt(16,16,size-32,size-32,['','#b4412138','#228cca42','#44873750','#8945ae45'][zone]);block(mid-14,0,28,16,'#b1926a','#4a4650','#282330');pt(mid-11,3,22,12,pal.k);for(let j=0;j<5;j++){pt(mid-9+j*4,3,2,11,pal.s);pt(mid-9+j*4,3,1,11,pal.a)}
}
function flames(time,open){let size=C.canvas.width,mid=size/2;
 for(let x of [8,size-9])for(let y of [54,size-51]){
 glow(x,y,38,'#ff781c50');pt(x-2,y,5,10,pal.k);pt(x-3,y+2,7,3,pal.g);pt(x-3,y+2,7,1,pal.y);
 for(let i=0;i<9;i++){let z=Math.round(1.7*Math.sin(time*.012+y+i*.45)),w=4-(i>>1);pt(x-w+z,y-i*1.3,2*w+1,2,i>4?pal.o:'#ff942d');if(i<6)pt(x-w+2+z,y-i,2*w-2,2,'#fff3a2')}
 for(let i=0;i<3;i++)pt(x+Math.sin(i*3+time*.003)*5,y-10-(time*.022+i*6)%16,1,1,pal.y);
 }
 if(open){pt(mid-11,3,22,12,'#fff4b0');glow(mid,8,33,'#ffe158aa')}
}
return {pt,line,disk,stamp,glow,actor,terrain,floor,flames,block}
}

