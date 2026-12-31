'use strict';
// Transparent 24 × 24 inventory sprites with a hand-built palette.
const sprite=(()=>{
const cache=new Map();
return (type,index)=>{
 let key=type+index;if(hdData[key])return '<img alt="" class="spr" src="'+hdData[key]+'">';if(cache.has(key))return cache.get(key);
 let c=document.createElement('canvas');c.height=c.width=24;
 if(type==='mob'||type==='boss'){
 c.width=c.height=32;const pen=c.getContext('2d');pen.translate(16,16);
 makeArt(pen).actor({k:type==='boss'?'b':index,bossId:type==='boss'?index:0,id:1},0);
 let out='<img alt="" class="spr" src="'+c.toDataURL()+'">';cache.set(key,out);return out
 }
 let t=c.getContext('2d'),{pt,disk,line,stamp,block}=makeArt(t);
 let gold='#f5bb59',white='#fff7ce',metal='#97bfd5',dark='#111322',shine='#e7f3ff';
 let color=['#cedbe5','#ff7c40','#e3aeff','#6eeeff','#68c798','#ffb444','#dd5669'][index%7];
 if(type==='w'){
 if(index===10){stamp(3,3,['.t..iyyyyyk','..t.kavask','tttpkaspsk','..ptkssptk','...pkggyygk','....kavsvsak','....kyyygsssyyg','....kpltpppppptk','....kggyyyyyyygk','....kkkkkkkkkkk'],{l:'#6835c7',p:'#a454eb',t:'#f3caff'})}
 if(index===9){stamp(4,3,['.....iy....','....iyyy...','....vyya...','..ttavva...','..twaass...','..ttaaas...','...vaayyg..','...viiyyyg.','...gyytvyyg','...gggggggg']);line(4,17,18,17,gold,2);line(3,19,20,19,metal,2)}if(index===0||index===1){stamp(2,3,['..kkkkkkkk.....','..kgyyyygk.....','..kavvvvak.....','..ksaasask.....','..kgiyyygk.....','..ksaaavsk.....','..ksasavak.....','..kgyyyygk.....','..kaaaasavkk...','..ksassaaavvkk.','..ksasssaavvvkk','..kdssdssaasavk','..kgggggggggggk','..kkkkkkkkkkkkk'],index?{s:'#a03826',a:'#ef581b',v:'#ffc155'}:{});if(index)for(let i=0;i<3;i++)line(7+i*4,18,5+i*4,21-i,'#ff6725',2)}
 if([2,3,6].includes(index)){
 line(3,20,16,7,dark,4);line(4,20,17,7,'#b0713e',2);line(5,20,18,7,gold);
 if(index===2){stamp(7,1,['..kk..........','..kak.........','.kvvak........','kvavvak.......','ksavvvakk.....','.ksayyygkk....','..ksgyigyakk..','...ksgyyavvak.','....kksavvvvak','......kkavvask','........kasak.','.........kak..','..........k...'],{a:'#9865ce',v:'#dec4ff'});line(7,5,2,10,color);line(2,10,5,10,white);line(5,10,2,15,color)}
 else if(index===3){stamp(5,1,['...k.........kk..','..kvk.......kvk..','.kvavk.....kvak..','kvvaskk...kaavvk.','kvaassakkkaavvvk.','kassavvygyvvsaak.','.kkkssgiyigssskk.','....kkaygyaakk...','.......kakvvk....','........kavvvk...','.........kavvvk..','..........kkvvvk.','............kkkk.'],{v:'#aeffff',a:'#4cc4e6'})}
 else{stamp(2,2,['....kkkkkkkkkk....','..kkvvvvvvvvvvkk..','.kvvvvvvvaaaaavvkk','kvvvvakkkskkkvvsak','kvvakk.....kkssssk','kvak..........krkk','kak.............rk','kk...............k'],{v:'#ff99a6',a:'#cf3759'})}
 }
 if(index===4){for(let j=0;j<4;j++){let x=5+j*4,y=18-j*4;disk(x,y,4,dark);disk(x,y,3,metal);disk(x,y,2,dark);pt(x-2,y-2,2,1,shine);line(x,y,x+3,y-3,color)}}
 if(index===7||index===8){
 let fire=index===7;stamp(1,2,['....kkkkkkkkk...','...kyyyyyyyygk..','...kavvvvvvak...','...kvavvaavak...','...kgyyyyyygk...','...kavasvavak...','..kgavvvvvagk...','..kavvvavaavgkk.','..kavsssggaaavvk','..kassssasasssak','..kyyyyyyyyyyyyk','..kggggggggggggk','..kkkkkkkkkkkkkk'],fire?{a:'#c4431a',v:'#ff9728'}:{a:'#297b6c',v:'#88d9b6'});
 if(fire){line(10,18,20,9,dark,3);line(11,19,21,9,metal);line(10,17,20,20,dark,3);line(11,18,21,21,metal);disk(12,18,2,gold)}else for(let i of [5,11,17])stamp(i,15,['kvak','kvak','kavk.k','kavvvk','.kkkk.'])
 }
 if(index===5){for(let i=0;i<4;i++)block(2+i*5,3+i%2,6,9,white,'#e68c28','#852823');block(4,10,16,8,gold,'#b44024','#682335');block(5,16,14,6,white,'#7b8696',dark);disk(12,12,3,gold);disk(12,12,1,white)}
 }else if(type==='i'){
 if(index===0){disk(11,14,8,dark);disk(11,14,6,'#455165');disk(10,13,4,'#637389');pt(7,10,4,2,shine);line(12,7,16,3,gold,2);disk(17,3,2,'#ff5628');pt(17,3,1,1,white)}
 if(index===1){block(5,3,14,19,white,'#c59b62','#81431d');block(3,2,17,5,white,gold,dark);block(4,17,17,5,white,gold,dark);disk(12,12,4,'#98293e');pt(11,10,2,4,gold)}
 if(index===2){for(let j=0;j<7;j++)for(let s of [-1,1]){pt(5+j,11+s*j,15-j*2,1,'#5389af');pt(11-j,11+s*j,j*2+1,1,j>3?gold:'#27546f');pt(11-j,11+s*j,1,1,shine)}for(let y of [1,18])block(3,y,19,5,white,'#d18f41',dark)}
 if(index===3||index===4){disk(12,15,7,metal);disk(12,15,6,index===3?'#2295c9':'#ca2948');pt(9,6,7,6,metal);pt(10,7,5,4,index===3?'#184774':'#63233c');pt(8,12,2,4,white);block(8,2,9,6,white,gold,'#784930');pt(13,17,3,1,shine)}
 if(index===7){
 line(2,21,16,7,dark,4);line(3,21,17,7,metal,2);line(5,19,16,8,shine);
 line(11,2,21,12,dark,3);line(11,2,21,12,gold,2);line(13,2,21,10,white);disk(15,8,3,'#be6a39');disk(15,8,1,shine)
 }
 if(index===8){disk(12,5,4,gold);disk(12,5,2,dark);for(let j=0;j<12;j++){let w=3+Math.floor(j*j*.04);pt(12-w,6+j,2*w+1,1,'#af6333');pt(13-w,6+j,w,1,gold);pt(13-w,6+j,1,1,white)}disk(12,19,3,gold);block(2,16,21,5,white,gold,dark)}
 if(index===9){stamp(2,2,['.......kkkkkk.....','....kkkvvvvaak....','...kvvwvvvvvaak...','..kvvwvvagvvaask..','.kvvavvvagvvaaask.','kaaggggggygggggggk','kyyyyyyyyiyyyyyyyk','kkaddddddddddddkkk','kvassddkkkktkkkk..','kvvaskkssddssdk...','kavaskakaskakak...','.kasskakaskakak...','..ksdkakaskakak...','...kkkkkkkkkkk....']);line(10,16,10,22,gold,2)}
 if(index===10){disk(12,14,9,dark);disk(12,14,7,'#3d998d');disk(11,13,5,'#9ee4c7');pt(7,5,11,4,'#539684');block(6,2,13,5,white,gold,dark);for(let i=0;i<4;i++)line(12,10,8+i*3,17,shine)}
 if(index===5||index===6){for(let j=-9;j<=9;j++){let w=Math.floor((9-Math.abs(j))*.8);pt(12-w,12+j,w*2+1,1,index===5?'#23bd85':'#8c74e6');pt(12-w,12+j,w+1,1,index===5?'#95ffbe':'#d7a2ff')}pt(11,7,2,6,white)}
 }else{
 let h=index*47%360;
 for(let j=0;j<8;j++){let w=j<4?j*2:7;pt(12-w,j+3,2*w+1,1,'hsl('+h+' 50% 55%)');pt(12-w,20-j,2*w+1,1,'hsl('+h+' 50% 38%)')}
 if(index>=15){
 const motif=[
 ['.....vv..','....vva..','...vva...','..vva....','.vva..vvv','vva....vv','va.....vv','a....vv..','...vv....'],
 ['..i....i.','.iii..ii.','..i..ii..','.....i...','..aa.....','.aaaa..v.','..aa..vvv','.......v.'],
 ['....yo...','...oyi...','....i....','...vvv...','..vgggv..','.vgggggv.','.vgggggv.','..vgggv..','...vvv...'],
 ['ttttttttt','thhhihhht','thhiiihht','thiihiiht','thhhh hhht'.replace(' ',''),'.thhi hht.'.replace(' ',''),'..thhht..','...tht...','....t....'],
 ['i...i...i','..iiiii..','.i.....i.','.i..i..i.','ii.iii.ii','.i..i..i.','.i.....i.','..iiiii..','i...i...i'],
 ['...yyy...','..ygggy..','..ygggy..','.ygggggy.','.ygggggy.','yyyyyyyyy','....y....','..wwww...']
 ,...['001001207f3e1c08','08182c54667e3c18','3c7e7e1818181818','081c3e3e3e7f0008','7e243c18183c247e','7e7c707c40404040','183c7e425a427e18'].map(code=>code.match(/../g).map(pair=>parseInt(pair,16).toString(2).padStart(8,'0').replaceAll('0','.').replaceAll('1','i')))
 ][index-15];
 disk(12,12,7,dark);stamp(8,8,motif||['iy','yi'])
  }else{
 disk(12,12,7,dark);
 const rune=[
 ['.vvv...','.vav...','.gyg...','.vaavv.','.vvvvvv','.gygygy','..i.i.i'],
 ['...vvv.','..v..v.','.v..vv.','.v.v.v.','.vv..v.','.v..v..','.vvv...'],
 ['..vvv..','.vwwwv.','vvvwvvv','vk vvvkv'.replace(' ',''),'.vvkvv.','..vvv..','..v.v..'],
 ['...o...','..oio..','..oio..','...y...','.gyyyg.','.gyyyg.','..ggg..'],
 ['.vvyvv.','vvvyvvv','sssysss','vksyskv','svsysvs','.vsy sv.'.replace(' ',''),'..vyv..'],
 ['.a...i.','aa..i..','.ai...i','..iaai.','.aaava.','aaava..','aaa....'],
 ['y.....y','yy.y.yy','yg.g.gy','gy...yg','.gyyyg.','..ggg..','.gg.gg.'],
 ['o.....o','.o...o.','..o.o..','...i...','..o.o..','.o...o.','o.....o'],
 ['....gg.','...gyyg','..v.gy.','.vvv.g.','.vva...','vva....','va.....'],
 ['..yyy..','...v...','..vvv..','.vrrrv.','vriirrv','vrorrrv','.vvv v v.'.replaceAll(' ','')],
 ['.ww..w.','.vvvwv.','.v..vv.','.v..vv.','.v..vv.','.vvvwv.','.w..w..'],
 ['..ygy..','...g...','..yyy..','.ygygy.','yg ygygy'.replace(' ',''),'ygygygy','.ggggg.'],
 ['...o...','..oyo..','.oyiyo.','.oyiyo.','..oio..','.vvyvv.','...y...'],
 ['y.....y','.y...y.','..y.y..','..gyg..','.yttty.','.ythty.','..ygy..'],
 ['.....vv','....vv.','.vvvvv.','vvvvv..','.vvv...','vv.....','v......']
 ][index];
 stamp(9,9,rune||['iy','yi'])
 }
 }
 let out='<img alt="" class="spr" src="'+c.toDataURL()+'">';cache.set(key,out);return out
}
})();
