// 房间外壳：地板、墙、窗、挂钟、日历、画、灯串
'use strict'
const N=304,door=['fff4d9','cea37c','edc390','91684f'];
function floorboards(){
 let n=rng(94);B(0,0,N,N,-15,15,['ffdfac','c1835d','ebae79','845f51'])
 for(let v of [1,5,13]){
 L([N,0,-v],[N,N,-v],v===5?'ac7852':'e9ad73')
 L([0,N,-v],[N,N,-v],v===5?'cb875d':'ffd893')}
 for(let v=0;v<N;v+=14){
 let a=0;
 while(a<N){let b=min(N,a+(a===0?15+floor(n()*62):63+floor(n()*30))),w=b-a,h=min(14,N-v)
 T(a,v,w,h,0,['f5d39f','f8dbaa','fce1b2','f6d4a3','ffe4b6'][floor(n()*5)],'dfb582')
 L([a+1,v+1,0],[b-1,v+1,0],'fff0c6')
 for(let i=0;i<w/8;i++){let u=a+1+floor(n()*max(1,w-7)),p=v+3+floor(n()*(h-5));if(u<b-2)L([u,p,0],[min(u+floor(n()*10),b-1),p,0],i%2?'ebc28e':'ffedc2')}
 a=b}}
 for(let k=0;k<4;k++){
 L([N,1,-k],[N,N,-k],['996849','fff1c9','ffdda2','e8ab6f'][k])
 L([1,N,-k],[N,N,-k],['96654d','fff7d5','ffe6a9','f2b680'][k])}
 for(let i=0;i<107;i++){let a=round(n()*300),b=min(303,a+round(3+11*n())),v=6+floor(n()*7);if(i%2)L([N,a,-v],[N,b,-v],i%3?'b78059':'d29469');else L([a,N,-v],[b,N,-v],i%3?'e39c67':'f7c28e')}
}
function walls(){
 let edged='638a81'
 B(-8,-8,8,312,0,137,['fff9de','ffefcf','f8dbac',edged]);B(0,-8,304,8,0,137,['fff7d9','ddc18f','fffbdf',edged]);
 // Mint wainscoting with a fine frosted stripe
 side(0,0,304,0,135,'fff3d6');front(0,0,304,0,135,'fffbe0')
 for(let i=0;i<=303;i+=11){
 side(0,i,3,0,134,'ffedcf');front(i,0,3,0,134,'fff7d8')
 for(let j=58;j<128;j+=21){let [x,y]=P(0,i+5,j);dot(x,y,'f0dbb1');dot(x+1,y+1,'f0dbb1')}
 }
 for(let h=0;h<50;h+=10)for(let i=0;i<304;i+=10){
 front(i,0,min(10,304-i),h,10,(i+h)%20?'d5e8ce':'e4f1d8','f9fbde')
 side(0,i,min(10,304-i),h,10,(i+h)%20?'b6d6b9':'c4e0bc','ecf4cf')}
 for(let i of [0,1]){
 let m=i?side:front;m(0,0,304,0,6,i?'83af97':'a3c7aa',edged)
 m(0,0,304,50,4,i?'9ec5a7':'bddcc0',edged)
 m(0,0,304,53,1,i?'d0ebbd':'f1ffdf')
 m(0,0,304,131,6,i?'e4bb84':'f5ce91','a57957')
 m(0,0,304,136,1,'fff3bc')
 m(0,0,304,130,0,'ebd8a8')}
 B(-1,-1,3,3,0,134,oak);
 B(-9,303,10,3,0,138,oak);B(303,-9,3,10,0,138,wood)
 B(-9,-9,9,313,137,4,oak);B(0,-9,304,9,137,4,oak)
 L([-8,-7,141],[-8,304,141],white); L([1,-8,141],[303,-8,141],white)
 L([0,0,137],[0,303,137],'e5af76');L([1,0,137],[303,0,137],'eab577')
}
function windowView(s,t,light,warm){
 let n=rng(37),X=253,Y=46,w=85,h=62;
 const air=mix('77d5ee','efa889',warm*.74),horizon=mix('fffddd','ffdb8d',warm)
 side(1,15,99,48,80,'ebd3a7');side(2,15,98,52,78,'c48b5f','9b704d');side(3,17,94,54,74,'fff6d9','fbeacd')
 for(let i=0;i<=w;i++){
 let x=X+i,y=Y+floor(i/2);
 for(let j=0;j<h;j++){
 let c=mix(air,horizon,j/h);
 let q=i+round(t/1000)%180;
 if(j>16&&j<24&&sin(q*.18)+sin(q*.35)+sin(j*.4)>1.1)c=white
 if(j>37+6*sin(i*.083)+4*sin(i*.15))c='99d6cd'
 if(j>43+7*sin(i*.13))c='7ac6b0'
 if(j>51-6*sin(i*.08)+3*cos(i*.4))c='7fbf7a'
 if(j>53-6*sin(i*.08)+3*cos(i*.4)&&n()>.73)c='c3e589';
 dot(x,y+j,mix(c,'49578f',light*.7))
 }}
 // Fade the crescent and stars in without sampling outside the window.
 const twilight=cap((light-.36)/.5),stars=rng(85)
 if(twilight>0){
  const brighten=(x,y,c)=>dot(x,y,mix(pixels[x+ox+(y+oy)*W],c,twilight))
  for(let j=-7;j<=7;j++)for(let i=-7;i<=7;i++){
   if(i*i+j*j<=51&&(i-3)**2+(j+3)**2>37)brighten(311+i,88+j,'fff6bf')
  }
  for(let i=0;i<17;i++){
   const x=round(263+stars()*62),y=round(48+(x-X)*.5+stars()*26)
   if(abs(x-311)>9||abs(y-88)>8)brighten(x,y,white)
  }
 }
 for(let i=0;i<32;i++){let x=X+6+n()*70,y=Y+51+(x-X)/2+n()*5;R(x,y,round(n()*4)+1,2,i%2?'aecf75':'e2ed97')}
 side(4,64,4,55,71,'fffbe4','d5ad80');side(4,21,88,89,4,'fffdeb','ceac85');
 for(let a of [20,108])side(4,a,3,55,71,'fff7dc','d3ad77')
 for(let i of [54,125])side(4,18,94,i,3,'fffbdf','d7b183')
 const drawn=s.curtain??(s.blind?1:0)
 if(drawn>.96)side(5,18,94,54,73,'aacea3')
 B(1,13,8,102,51,4,oak,1)
 function curtain(x,y,dir){
 let e=drawn,sw=round((1-e)*1.5*sin(t/1800));
 let pt=(a,b)=>[x+a*dir,y+a*dir*.5+b]
 let colors=['69a999','91c5a3','c2e1b5','aad6ac','e1f1c7','bbdfb0']
 for(let i=5;i>=0;i--){
 let q=i*(5+e*3.65),d=i*(2+e*7.1),u=i*(4+e*5.1)+sw
 poly([pt(q,0),pt(q+6+e*4,0),pt(d+7+e*2,43),pt(u+6+e*5,74),pt(u+4,76),pt(u-1,75),pt(d-1,43)],colors[i],i===5?'69968b':colors[i])
 ln(...pt(q+1,1),...pt(d+1,42),i%2?'d6edc0':'8bbe9e')
 ln(...pt(d+1,45),...pt(u,73),i%2?'daefc7':'81ba9d')
 }
 if(e<.1){
 poly([pt(-1,42),pt(16,44),pt(15,48),pt(-2,46)],'feeab4','b58859')
 blossom(...pt(10,45),2)}
 }
 curtain(243,34,1);curtain(344,85,-1)
 ln(237,30,351,87,'795f47');ln(237,31,351,88,'976143');ln(237,32,351,89,'ebae6a')
 for(let [x,y] of [[236,30],[352,88]])E(x,y,3,3,'f6c67b','926644')
 for(let a of [2,8,14,20,26,80,86,92,98,104])R(238+a,31+a/2,2,6,'ffe8b6')
}
function clockTime(ms){
 const d=new Date(ms),sec=d.getSeconds(),m=d.getMinutes()+sec/60
 return [d.getHours()%12+m/60,m,sec]
}
function clock(ms,ring=false){
 const [x,y]=WALL_CLOCK
 if(ring)for(let i of [-1,1]){ln(x+i*20,y-10,x+i*23,y-12,'d4944f');ln(x+i*21,y-5,x+i*25,y-5,'e3a759')}
 E(x+2,y+3,17,18,'dcc499');E(x,y,17,18,'b5764e',ink);E(x,y-1,15,16,'ffcb7b');E(x,y,13,14,'fffada','96664c')
 for(let j=0;j<12;j++){let q=j/6*PI;R(x+10*sin(q),y-11*cos(q),j%3?1:2,2,'966349')}
 let [h,m,sec]=clockTime(ms)
 for(let [a,b,c] of [[sec/30,10,'e39567'],[h/6,7,ink],[m/30,10,ink]])ln(x,y,x+b*sin(a*PI),y-b*cos(a*PI),c)
 E(x,y,1,1,'d38442')
}
function calendar(day,j=0){
 let x=364,y=129+j;
 side(1,121,28,74-j,32,'e5c598');side(2,120,28,76-j,31,'fffefa','8b6953');side(2,120,28,100-j,7,'f08a67','9b5643')
 for(let a of [5,11,17,23]){let [X,Y]=P(2,120+a,106-j);box(X,Y-4,2,7,'816459');dot(X,Y-2,white)}
 num(x,y+1,day,'705147',day<1000?2:1,.5)
}
function picture(k){
 let v=158;
 side(2,v,25,82,31,'e7bb83','926550');side(3,v+2,21,84,27,'fffdde','bd8759')
 let [x,y]=P(3,v+12,97)
 if(k===0){E(x-3,y+1,5,6,'ea7750','b95c44');E(x+2,y+3,5,6,'f08a5c');R(x-4,y-2,2,2,white);ln(x,y-2,x-1,y-8,ink);leafShape(x,y-5,6,-3)}
 else if(k===1){ln(x,y+7,x,y-3,deep);leafShape(x,y+5,-5,-5);blossom(x,y-4,4,'ffb556')}
 else {E(x,y,7,8,'aadecf');E(x+2,y-2,4,4,'fff4a6');poly([[x-6,y+2],[x-2,y-4],[x+5,y+6],[x,y+7]],'61967f')}
}
// Both lamp pixels and their evening glow use the same wall anchors.
const kitchenLights=Array.from({length:9},(_,i)=>15+i*17)
function finishings(s,t){
 // Warm, low hanging lights.
 let v=[];
 for(let x=35;x<=199;x++)v.push([x,round(126-(x-35)*.5+16*abs(sin(PI*(x-35)/82)))])
 path(v,'8c996a')
 for(let j=0;j<9;j++){let [x,y]=v[kitchenLights[j]];R(x-1,y,3,4,'96764b');E(x,y+5,3,4,s.lamp?'ffe778':'efc97a','bf9552');E(x,y+5,2,3,s.lamp?'fffdd6':'ffebae');R(x-1,y+3,1,3,white)}
}
