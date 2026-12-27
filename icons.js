'use strict';
// Transparent 24 × 24 inventory sprites with a hand-built palette.
const sprite=(()=>{
const cache=new Map();
return (type,index)=>{
 let key=type+index;if(cache.has(key))return cache.get(key);
 let c=document.createElement('canvas');c.height=c.width=24;
 let t=c.getContext('2d'),{pt,disk,line,stamp,block}=makeArt(t);
 let gold='#f5bb59',white='#fff7ce',metal='#97bfd5',dark='#111322',shine='#e7f3ff';
 let color=['#cedbe5','#ff7c40','#e3aeff','#6eeeff','#68c798','#ffb444','#dd5669'][index%7];
 if(type==='w'){
 if(index===0||index===1){stamp(2,3,['..kkkkkkkk.....','..kgyyyygk.....','..kavvvvak.....','..ksaasask.....','..kgiyyygk.....','..ksaaavsk.....','..ksasavak.....','..kgyyyygk.....','..kaaaasavkk...','..ksassaaavvkk.','..ksasssaavvvkk','..kdssdssaasavk','..kgggggggggggk','..kkkkkkkkkkkkk'],index?{s:'#a03826',a:'#ef581b',v:'#ffc155'}:{});if(index)for(let i=0;i<3;i++)line(7+i*4,18,5+i*4,21-i,'#ff6725',2)}
 if([2,3,6].includes(index)){
 line(3,20,16,7,dark,4);line(4,20,17,7,'#b0713e',2);line(5,20,18,7,gold);
 if(index===2){stamp(7,1,['..kk..........','..kak.........','.kvvak........','kvavvak.......','ksavvvakk.....','.ksayyygkk....','..ksgyigyakk..','...ksgyyavvak.','....kksavvvvak','......kkavvask','........kasak.','.........kak..','..........k...'],{a:'#9865ce',v:'#dec4ff'});line(7,5,2,10,color);line(2,10,5,10,white);line(5,10,2,15,color)}
 else if(index===3){stamp(5,1,['...k.........kk..','..kvk.......kvk..','.kvavk.....kvak..','kvvaskk...kaavvk.','kvaassakkkaavvvk.','kassavvygyvvsaak.','.kkkssgiyigssskk.','....kkaygyaakk...','.......kakvvk....','........kavvvk...','.........kavvvk..','..........kkvvvk.','............kkkk.'],{v:'#aeffff',a:'#4cc4e6'})}
 else{stamp(2,2,['....kkkkkkkkkk....','..kkvvvvvvvvvvkk..','.kvvvvvvvaaaaavvkk','kvvvvakkkskkkvvsak','kvvakk.....kkssssk','kvak..........krkk','kak.............rk','kk...............k'],{v:'#ff99a6',a:'#cf3759'})}
 }
 if(index===4){for(let j=0;j<4;j++){let x=5+j*4,y=18-j*4;disk(x,y,4,dark);disk(x,y,3,metal);disk(x,y,2,dark);pt(x-2,y-2,2,1,shine);line(x,y,x+3,y-3,color)}}
 if(index===5){for(let i=0;i<4;i++)block(2+i*5,3+i%2,6,9,white,'#e68c28','#852823');block(4,10,16,8,gold,'#b44024','#682335');block(5,16,14,6,white,'#7b8696',dark);disk(12,12,3,gold);disk(12,12,1,white)}
 }else if(type==='i'){
 if(index===0){disk(11,14,8,dark);disk(11,14,6,'#455165');disk(10,13,4,'#637389');pt(7,10,4,2,shine);line(12,7,16,3,gold,2);disk(17,3,2,'#ff5628');pt(17,3,1,1,white)}
 if(index===1){block(5,3,14,19,white,'#c59b62','#81431d');block(3,2,17,5,white,gold,dark);block(4,17,17,5,white,gold,dark);disk(12,12,4,'#98293e');pt(11,10,2,4,gold)}
 if(index===2){for(let j=0;j<7;j++)for(let s of [-1,1]){pt(5+j,11+s*j,15-j*2,1,'#5389af');pt(11-j,11+s*j,j*2+1,1,j>3?gold:'#27546f');pt(11-j,11+s*j,1,1,shine)}for(let y of [1,18])block(3,y,19,5,white,'#d18f41',dark)}
 if(index===3||index===4){disk(12,15,7,metal);disk(12,15,6,index===3?'#2295c9':'#ca2948');pt(9,6,7,6,metal);pt(10,7,5,4,index===3?'#184774':'#63233c');pt(8,12,2,4,white);block(8,2,9,6,white,gold,'#784930');pt(13,17,3,1,shine)}
 if(index>=5){for(let j=-9;j<=9;j++){let w=Math.floor((9-Math.abs(j))*.8);pt(12-w,12+j,w*2+1,1,index===5?'#23bd85':'#8c74e6');pt(12-w,12+j,w+1,1,index===5?'#95ffbe':'#d7a2ff')}pt(11,7,2,6,white)}
 }else{
 let h=index*47%360;
 for(let j=0;j<8;j++){let w=j<4?j*2:7;pt(12-w,j+3,2*w+1,1,'hsl('+h+' 50% 55%)');pt(12-w,20-j,2*w+1,1,'hsl('+h+' 50% 38%)')}
 for(let j=0;j<3;j++){let a=j*2.09+index*.7;line(11,11,11+Math.cos(a)*5,11+Math.sin(a)*5,white,2)}disk(12,12,2,gold)
 }
 let out='<img alt="" class="spr" src="'+c.toDataURL()+'">';cache.set(key,out);return out
}
})();
