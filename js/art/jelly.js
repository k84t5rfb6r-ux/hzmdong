// 小冻本体、融化后的水滩和制冰模具
'use strict'
const jellyPalettes=[
 ['286e62','3cae82','81e399','b0f8ac','e3ffa8','145f57'],
 ['744256','cd6882','ffa0aa','ffbfbd','ffdfaf','8a405a'],
 ['435488','588dbb','7cd6ec','9feef3','c6ffe7','315381'],
 ['925444','e68040','ffba54','ffd56f','fff2a4','934828'],
 ['5f467e','976bc5','cfa1f1','e8bdf6','ffdbed','754690'],
 ['884a3c','ec855e','ffa577','ffc68d','ffebaa','853f42'],
 ['497335','89bd49','bfdf6e','e4f99b','faffbe','416835'],
 ['556484','678ccc','9ab0ff','c4d5ff','d9f6ff','39477b'],
 ['87725c','d1b794','fff1d4','fff7e8','ffffff','694739'],
 ['206965','269d92','4adbc1','83f4d8','caffdf','184c52'],
 ['8f3d46','ce4145','ff6d60','ff9981','ffda98','702633'],
 ['503565','70419a','9360d0','c98cf0','ffd2fb','452050'],
 ['603d38','985b47','c58864','e4ad82','ffd7a5','482831'],
 ['38425e','586785','8999b3','b5c9da','ececee','252e47'],
 ['883d6c','cc4c92','fc81c3','ffa9d6','ffe1eb','702450'],
 ['907231','d8ad39','ffe565','fff39e','fffed1','70472a']
]
function tinted(j){let g=cap(j.dirt||0,0,.93);return jellyPalettes[j.hue].map((c,i)=>mix(c,i===5?'161420':'282432',g))}
const headEdge=[12,14,14,15,15,15,15,15,15,15,15,16,16,16,17,17,17,17,17,17,17,16,16,15,13,11,8],earGap=[7,6,5,5,5,4,3];
function jelly(x,y,j,S=1){
 let [ol,shade,main,shine,lit,face]=tinted(j),hl=mix(white,main,(j.dirt||0)*.7)
 let squash=j.squash||0,stretch=j.stretch||0;
 let sx=S*(1+squash*.13-stretch*.1),sy=S*(1-squash*.21+stretch*.12);
 let h=(j.mood===2?1:0),f=j.look||0,dy=j.ear||0
 function r(a,b,w,d,c){let X=round(x+a*sx),Y=round(y+(b-27)*sy);R(X,Y,max(1,round(x+(a+w)*sx)-X),max(1,round(y+(b+d-27)*sy)-Y),c)}
 function pix(a,b,c){r(a,b,1,1,c)}
 // The clear silhouette is drawn scanline by scanline so the ear indent stays transparent.
 
 let lo=earGap;
 for(let b=0;b<27;b++){
 let edge=headEdge[b]
 if(b<7){
 for(let i of [-1,1]){
 let z=i<0?-edge:lo[b],w=edge-lo[b]+1,b0=b+(i===1?dy:h)
 r(z,b0,w,1,ol)
 if(b>0){r(z+1,b0,w-2,1,b<=1?lit:shade);if(b>1)r(z+2,b0,w-4,1,b<4?shine:main)}
 }
 }else{
 r(-edge,b,edge*2+1,1,ol)
 if(b===26)continue
 let k=b>=24?1:0;r(1-edge+k,b,2*(edge-k)-1,1,b===25?lit:shade)
 if(b===7){r(-13,b,27,1,main);r(-4,b,9,1,ol);continue}
 if(b<24){let w=edge-3-(b===23?1:0);r(-w,b,w*2+1,1,b>21?shine:main)
 if(b>14&&b<22){let a=min(w,round(7+(b-15)*1.4));r(-a,b,2*a,1,mix(shine,main,.37))}}
 if(b<21)r(-edge+1,b,1,1,lit);
 if(b>=20&&b<24)r(edge-2,b,1,1,shine)
 }
 }
 r(-5,8,11,1,lit);r(-12,2+h,4,1,lit);r(-13,3+h,2,4,lit)
 r(8,2+dy,3,1,hl);r(9,3+dy,3,2,hl);r(11,5+dy,2,1,lit);r(-10,4+h,2,2,hl)
 r(10,10,3,1,hl);r(11,11,3,2,hl);r(13,13,2,1,hl);r(14,15,1,2,hl)
 r(-14,12,2,3,lit);r(-15,18,2,2,lit);r(-14,20,3,2,lit);r(-12,22,3,1,lit)
 let a=f,b=j.drawing?13:15,drowsy=j.sleep||j.sick||j.mood===2;
 for(let i of [-1,1]){
 let z=i*6+a;
 if(drowsy||j.blink)r(z-1,b+2,4,1,face);
 else if(j.mood===1){r(z-1,b+1,3,1,face);pix(z-2,b+2,face);pix(z+2,b+2,face)}
 else r(z-1,b,2,3,face);
 if(j.mood===1||drowsy)r(z-2,b+4,4,1,mix(main,'ff907f',.65))
 }
 if(j.drawing){r(a-1,18,3,2,face);pix(a,19,'fc9c86')}
 else if(j.chat&&!j.sleep){r(a-1,b+2,3,3,face);r(a,b+4,1,1,'ff9c8b')}
 else if(j.mood===1&&!drowsy){r(a-1,b+4,3,1,face);pix(a-2,b+3,face);pix(a+2,b+3,face)}
 else if(drowsy)r(a-1,b+4,3,1,face)
 else {r(a-2,b+3,2,1,face);r(a+1,b+3,2,1,face);pix(a,b+2,face)}
 if(j.mood===3&&!j.sleep){
  for(let [z,m] of [[-13,4],[-10,6],[-7,3]]){r(z,5,1,m,'454453');r(z+1,5,1,m-1,mix(shade,'454453',.26))}
 }
}
function puddle(x,y,j,a=1){
 let [ol,shade,m,shine,lit]=tinted(j);
 for(let [dx,dy,w,h] of [[0,1,21,6],[-16,3,11,4],[16,0,8,4],[25,7,3,1],[-26,-5,4,2]]){
 let z=x+round(dx*a);E(z,y+dy*a,w*a,h*a,shade,ol);E(z-1,y+dy*a-1,(w-2)*a,(h-1)*a,m)}
 E(x-2*a,y-2*a,14*a,3*a,shine);R(x-9*a,y-4*a,7*a,1,white);R(x+13*a,y+a,4*a,1,lit);R(x-21*a,y+2*a,4*a,1,white)
}
function mold(x,y,j,t,filled=false,ready=false,level=filled?1:0){
 x=round(x);y=round(y);
 // Same ear gap and rounded cheeks as the pet, seen from slightly above.
 const [ol,shade,main,shine,lit]=tinted(j);
 function shell(rx,top,depth,border,paint){
  function profile(row){
   if(row<0||row>=depth)return [0,rx+1];
   let i=round(26*row/(depth-1));
   return [round(headEdge[i]*rx/17),i<7?round(earGap[i]*rx/17):0]
  }
  for(let row=0;row<depth;row++){
   const [side,gap]=profile(row),Y=y+top+row;
   const [prevSide,prevGap]=profile(row-1),[nextSide,nextGap]=profile(row+1);
   const inner=max(prevGap,nextGap,gap?gap+1:0),outer=min(prevSide,nextSide,side-1);
   for(let sign of [-1,1]){
    R(x+(sign<0?-side:gap),Y,side-gap+1,1,border);
    if(inner<=outer)R(x+(sign<0?-outer:inner),Y,outer-inner+1,1,paint)
   }
  }
 }
 // A continuous rounded silicone wall, with one pale lip.
 const body=(pts,c,o)=>poly(pts.map(([a,b])=>[x+a,y+b]),c,o);
 body([[-35,-21],[35,-21],[31,-8],[27,-4],[21,-2],[14,0],[-14,0],[-21,-2],[-27,-4],[-31,-8]],'7dbdc9','427482')
 body([[-33,-20],[29,-20],[25,-6],[20,-4],[14,-2],[-14,-2],[-22,-4],[-28,-7]],'a8dedd')
 body([[-30,-16],[-25,-15],[-23,-6],[-27,-8]],'d4f5e9')
 body([[21,-14],[30,-16],[27,-7],[20,-5]],'91ced0')
 R(x-17,y-8,4,2,'e3fff4');R(x-11,y-7,18,2,'c5f3e6')
 shell(36,-47,37,'497d89','daf6ed')
 shell(34,-45,33,'f5fffa','effff9')
 shell(29,-43,30,'568c9a','80b6bf')
 shell(26,-39,24,'9bced0','bfe3e0')
 R(x-19,y-34,5,1,'e2fbf2');R(x-22,y-32,3,2,'def7ef')
 R(x-14,y-19,10,1,'dafff4');R(x+16,y-22,4,1,'ddf8f1')
 if(ready){
  shadow(x,y-20,23,5,'588c93',.34);
  jelly(x-.5,y-15,{hue:j.hue,blink:t%4000<160,squash:.16*sin(t/310)},1.55);
 }else if(level>0){
  let f=cap(level),s=Math.sqrt(f),r=round(26*s);
  if(f<.76){
   E(x,y-25,r,round(10*s),main,shade);E(x-2,y-25,max(1,r-4),round(6*s),shine)
  }else{
   let q=(f-.76)/.24;
   shell(round(24+3*q),-34-round(7*q),20+round(7*q),shade,main)
   E(x-1,y-23,17,5,mix(shine,main,.41));
   if(q>.55){R(x+13,y-38,5,2,lit);R(x-18,y-37,4,1,shine)}
   R(x-21,y-29,5,2,white);R(x-23,y-27,2,2,lit);
   R(x+18,y-23,3,2,lit);R(x-13,y-18,12,1,shine)
  }
 }
}
