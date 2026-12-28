// 阳台：栏杆、盆栽、画本、风铃
'use strict'
// Shared isometric coordinates keep all four spaces on a single, draggable floor.
const blues=['ebffff','86bfc4','b7e1de','638e98'],terra=['ffd69b','c77751','ef9565','995441'];
// Rail endpoints are the centres of posts. Each corner has just one solid post.
// Beams end within the post and balusters stay between the sill and the handrail.
function railPost(u,v,height=24){
 B(u-2,v-2,5,5,0,height+5,wood,1)
 const [x,y]=P(u,v,height+5);R(x-2,y-1,5,1,'fff3cf')
}
function railSpan(u,v,U,V,height=24){
 const du=U>u?1:0,dv=V>v?1:0,len=U-u+V-v
 const span=(z,h,p,b=0)=>B(u-2+du*4,v-2+dv*4,du?len-4:4,dv?len-4:4,z,h,p,b)
 span(0,5,wood)
 const n=max(1,round(len/10)-1)
 for(let j=1;j<=n;j++){
  const k=round(j*len/(n+1))
  B(u-1+du*k,v-1+dv*k,3,3,5,height-7,cream)
 }
 span(height-2,4,oak,1)
}
function sketchpad(s){
 let [x,y]=[190,380],active=s.sketch?.active,subject=s.canvas?.subject
 // A little spiral book. Its illustration remains visible after it has been drawn.
 shadow(x+2,y+2,21,8)
 box(x-17,y-21,36,32,'519788','326f68',3)
 box(x-16,y-23,34,32,'fae2a6','9e7954',2)
 box(x-16,y-24,34,30,'fffbea','bc9162',2)
 if(!active&&!subject){box(x-16,y-24,34,30,'91c9ae','467865',2);blossom(x,y-10,4,'fffae3');R(x+10,y-24,2,30,'efbf77')}
 for(let i=-11;i<=11;i+=5)box(x+i,y-27,2,6,'a68b6b','785d49',1)
 if(subject){
  const rows=round(23*cap(s.canvas.progress)), save=[]
  const from=round(x+ox-15),base=round(y+oy-18)
  for(let j=rows;j<24;j++)save.push(pixels.slice((base+j)*W+from,(base+j)*W+from+31))
  miniArt(subject,x,y+2)
  for(let j=rows;j<24;j++)pixels.set(save[j-rows],(base+j)*W+from)
 }
 if(!active)littlePencil(x-16,y+5,x-21,y-13)
}
function rainOnPot(k,x,y,at){
 if(at==null)return
 const ms=t-at
 if(ms<0||ms>4200)return
 if(ms<925){
  for(let i=0;i<6;i++){
   const w=ms-i*92
   if(w<0||w>449)continue
   const q=w/450,u=x-7+(i*11)%15,v=y-45+q*q*29
   R(u,v-3,1,3,'338fba');E(u,v,2,2,'81def7','439cbf');dot(u-1,v-1,white)
  }
 }
 if(ms>350&&ms<2400){
  for(let i=0;i<3;i++){
   const q=cap((ms-350-200*i)/1450)
   if(q>0&&q<1)star(x+[-13,9,3][i],y-20-i*3-round(11*q),min(2,1+round(sin(q*PI))),i===1?'fff090':white)
  }
 }
 if(k==='herb'&&ms>420&&ms<4000){
  const f=min(cap((ms-420)/310),cap((4000-ms)/450))
  const top=y-23-round(10*f)
  ln(x,y-19,x+2,top,'4f8860');leafShape(x+1,top+3,6,-4)
  if(f>.48)blossom(x+2,top,round(2*f),'fff3b7')
 }
}
function balconyHerb(x,y){
 const a=room.lastHerb,ms=t-a
 plant(x,y,1.12+(ms>=0&&ms<1210?.06*sin(ms*.011):0),false,['ffe8bd','ce7955','f4ac75','935c46'])
 rainOnPot('herb',x,y,a)
}
function daisyPot(x,y,s,t){
 const ms=t-s.lastDaisy,dx=round(1.4*sin(t*.0018)+(ms>=0&&ms<1550?sin(ms*.013)*3*(1-ms/1550):0)),h=s.bloom?32:27
 cyl(x,y,10,4,11,mint);cyl(x,y-9,11,4,4,mint);E(x,y-13,9,3,'946749')
 ln(x,y-13,x+dx,y-h,'4a9169');leafShape(x,y-15,-12,-7);leafShape(x,y-19,10,-5)
 blossom(x+dx,y-h,4,'fffef0')
 if(s.bloom){ln(x,y-13,x-10,y-23,leaf);blossom(x-10,y-23,2,'ffcc86')}
}
function backRails(){
 railSpan(157,161,175,161)
 railSpan(157,161,157,179)
 railPost(157,161)
 railPost(175,161)
 railPost(157,179)
 railPost(157,237)
 railSpan(157,237,157,302)
 railPost(245,161)
 railSpan(245,161,302,161)
}
function behindRails(x,y){
 const [u,v]=plane(x,y)
 return u<157||v<161
}
function balcony(s,t,ms){
 for(let v=160;v<304;v+=12){
  T(156,v,148,12,1,v%24===4?'eab282':'ecb98a','bb7d59');L([157,v+1,1],[303,v+1,1],'ffdaa1')
  for(let u=170;u<298;u+=27)L([u,v+4,1],[u+9,v+4,1],'efca9d')
 }

 if(!s.sortedPorch)porchStillLife(s,t)
}
function porchStillLife(s,t){
 if(!s.noPlant)balconyHerb(146,384-(s.pot?2:0))
 daisyPot(301,386,s,t);rainOnPot('daisy',301,386,s.lastDaisy)
 sketchpad(s)
 // The soft ball is always safe to return.
 if(!s.noBall&&!s.volley){shadow(271,406,11,4);ball(271,406)}
}
function frontGarden(t,s){
 B(160,297,4,4,0,83,wood);B(274,297,5,4,0,76,wood)
 for(let i=0;i<118;i++){
 let [x,y]=P(161+i,299,81-9*sin(i/117*PI)-i*.054)
 dot(x,y,'896849');if(i%17===9){R(x-1,y,2,4,'866b4f');E(x,y+5,3,4,s.lamp?'fff4ac':'efb076','ad7350');if(s.lamp)E(x,y+4,1,2,white)}
 }
 let f=sin(t/(s.breeze?117:724))*(s.breeze?9:2)
 let [x,y]=P(188,299,73);
 ln(x,y,x+f,y+13,ink);E(x+f,y+14,6,6,'b2dcca','517d79');E(x+f,y+17,7,3,'edffea','5d9486');ln(x+f,y+18,x+2*f,y+28,'906746')
 box(round(x+2*f-2),y+26,6,13,'f9db99','ac8361');R(x+2*f,y+29,2,5,'dd8064')
 // The two tall outside posts also terminate the rear spans.
 railPost(157,302)
 railPost(302,161)
 railSpan(157,302,302,302,17)
 railSpan(302,161,302,302,17)
 railPost(302,302,17)
}
