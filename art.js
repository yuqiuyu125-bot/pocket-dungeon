
'use strict';
function makeArt(ctx){
const C=ctx,pt=(x,y,w,h,c)=>{C.fillStyle=c;C.fillRect(Math.round(x),Math.round(y),w,h)},line=(x,y,a,b,c,w=1)=>{let n=Math.ceil(Math.max(Math.abs(a-x),Math.abs(b-y),1));for(let i=0;i<=n;i++)pt(x+(a-x)*i/n,y+(b-y)*i/n,w,w,c)};
function disk(x,y,r,c){for(let j=-r;j<=r;j++){let z=Math.floor(Math.sqrt(r*r-j*j));pt(x-z,y+j,2*z+1,1,c)}}
function glow(x,y,r,c){let g=C.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'transparent');pt(x-r,y-r,r*2,r*2,g)}
let pal={k:'#090c16',d:'#222336',s:'#45506a',a:'#77869b',v:'#acbcc6',w:'#f6f7e3',i:'#ffeb93',y:'#e8ab48',g:'#99612f',r:'#ae322c',o:'#fd6240',b:'#6d222e',n:'#330f1e',t:'#98fbea',h:'#5fa496',e:'#265456',m:'#915073',p:'#562d5d'};
function stamp(x,y,rows,P={}){rows.forEach((r,j)=>{for(let i=0;i<r.length;i++){let q=r[i];if(q!=='.')pt(i+x,j+y,1,1,P[q]||pal[q]||pal.k)}})}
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
function actor(u,time,skin=0,kick=0,face=1,lowered=false,zone=0){
 let bob=Math.sin(time*.003+(u.id||0)*2)>0?1:0;
 C.save();C.scale(face===-1?-1:1,1);
 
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
 let P=[{},{r:'#d62420',o:'#ff9c51',b:'#9b1825'},{a:'#b78e4b',s:'#745538',v:'#f9d586'},{v:'#9b8497',a:'#66516f',w:'#f5b76a',s:'#49334d',t:'#ff7020',r:'#ff6a29',b:'#ac2914'},{s:'#31574e',a:'#738e76',v:'#9bf0c0',r:'#7a3e6c',b:'#421c43',t:'#eaff9e'}][skin];
 stamp(-11,-15+bob,knight,P);if(skin===4)stamp(-8,-14+bob,['i.....y.....i..','yg...i......yg.','gyyyigy..gggyi.','ggygggyyyyyyggg','gggyygiigyygggg']);
 if(kick){C.translate(7+kick,6);stamp(-4,-3,['kkggkk.....','kvvayk.....','kvvaykkkk..','ksssgvvvak.','ksgggaavvak','kdddddddddk','kkkkkkkkkkk'])}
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


