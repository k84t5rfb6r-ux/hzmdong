// 把小冻画进房间
'use strict'
function appearance(){
 if(listening())return {hue:g.hue,dirt:darkness(g,now),look:0,mood:0,blink:false,ear:0,squash:.04*sin(t/800)}
 let asleep=pet.at==='sleep'&&!pet.move,sick=ill(g,now),jump=max(0,pet.jump-t);
 let taking=t<room.curious,lines=pet.lines>t||g.heatAt||g.refuses&&!taking&&t%14000<2800;
 return {hue:g.hue,dirt:darkness(g,now),sick,chat:t<pet.talk&&sin(t/47)>.05&&!asleep&&!lines,
 look:pet.move?Math.sign(pet.move.x-pet.move.sx):round(.66*sin(t/2670)),mood:asleep||sick?2:lines?3:pet.smile>t?1:0,
 blink:pet.blink>t,sleep:asleep,ear:sin(t/400)>.91?1:0,
 squash:asleep?.54+.17*sin(t/685):sick?.55:.17*sin(t/460)+((jump%400)>310?.24:0),stretch:jump?.49:0}
}
function dropPoint(){return g.rinsing?[163,163]:g.drop||[232,267]}
function displayPet(){
 if(g.stage==='gone'){
  if((drag?.k==='puddle'&&drag.moved)||carry==='puddle')return;
  let [x,y]=dropPoint(),u=cap((t-melt)/1150),v=room.unmaking?cap((t-room.unmaking)/2300):0;
  if(u<.98)jelly(x,y,{hue:g.hue,squash:u*4.3,sleep:true},1-u*.6)
  if(u>.12&&v<.99)puddle(x,y,{hue:g.hue},(.4+.6*u)*(g.rinsing?.48:1)*(1-v))
  if(g.rinsing&&room.tap){R(162,152,3,11,'9beaf3');R(162,153+floor(t/85)%7,1,3,white);if(v<.86)arc(164,163,9*(1-v),4*(1-v),t/170,t/170+3.7,white)}
  return
 }
 if(!live()||away||pet.hidden||(drag?.k==='pet'&&drag.moved))return;
 let j=appearance(),x=round(pet.x),y=round(pet.y),jump=max(0,pet.jump-t);
 let Y=y-round(pet.move?pet.arc||0:0)-round(jump?abs(sin(jump*PI/405))*17:0),at=pet.at;
 const inSeat=petOnChair()
 if(inSeat)shadow(x,y+2,14,3,'608857',.33)
 else if(at!=='bath')shadow(x,y-1,19,at==='sleep'?4:6,'895438',.33)
 if(!pet.move&&at==='dine')Y+=round(2*sin(t/72))
 if(g.heatAt){let a=cap((now-g.heatAt)/60000);j.squash=a*2+.1*sin(t/57);x+=round(1.5*sin(t/73))}
 const nestled=!pet.move&&(at==='sleep'||at==='bed'||at==='still'&&inNest(x,y))
 if(nestled&&at==='sleep')Y+=3
 const drawing=!pet.move&&at==='draw'&&room.running==='draw'
 if(drawing){
  j.look=loc('sketch')[0]<x?-1:1;j.chat=false
  x+=j.look*2;Y+=round(.8*sin(t/182));j.squash=.08+.1*sin(t/182);j.drawing=true
 }
 jelly(x,Y+(inSeat?3:0),j,inSeat?1:at==='pan'?.93:1.2)
 if(nestled)around(...off('bed',0,0),nestFront)
 if(pet.move)return;
 if(at==='read'||at==='study'){
  book(x,Y-6,at==='study')
  let turn=(t-pet.since)%7100
  if(turn>6450){let f=(turn-6450)/650,d=round(13*cos(PI*f))
   poly([[x,Y-5],[x+d,Y-8-6*sin(PI*f)],[x+d,Y+2-4*sin(PI*f)],[x,Y+4]],'fffce2','c7ad82')}
 }
 if(drawing){
  const [a,b]=loc('sketch'),d=j.look
  const mx=x+d*2,my=Y+(inSeat?-4:-8),f=cap(g.canvas.progress)
  let tip=a-d*11+round(sin(t/163)*2.6),end=b-9+round(f*12+cos(t/122)*1.6)
  // If the book is on a high shelf or far across the desk, work on a
  // loose sheet by the seat. Never stretch the pencil across the room.
  if(abs(a-pet.x)>42||abs(a-pet.x)<34||abs(b-pet.y)>10){
   const cx=mx+d*26,cy=my+3
   box(cx-9,cy-8,19,16,'f6d393','9e7954',2)
   box(cx-9,cy-10,19,16,'fff9e2','b58359',2)
   for(let i=0;i<4;i++)R(cx-6+4*i,cy-11,2,3,'99694c')
   if(f>.08)arc(cx,cy-2,4,4,0,TAU*f,'f5946b')
   tip=mx+d*22+round(sin(t/167)*2);end=cy-6+round(f*9+cos(t/144))
  }
  if(!j.sick)for(const side of [-1,1])R(x+side*11-1,Y+(inSeat?-5:-10),3,1,'ffa598')
  littlePencil(mx,my,tip,end)
 }
 if(g.soaked&&(!room.wet||pet.at!=='bath')&&!listening())for(let i of [-1,1])E(x+15*i,Y-12+((t/280+3*i+9)%10),1,2,'97d8df','65b4d0')
 if(room.dry>t)towelSprite(x+round(sin(t/64)*9),Y+5,room.fabric)
 if(at==='bath'&&!pet.move){
  if(room.wet)for(let i=0;i<7;i++)E(x-15+i*5,y-2+sin(i+t/190)*2,5,4,'f8fff9','c9f5ec')
  else E(x,y,15,2,'c9e5dc')
  if(!isHeld('duck'))duck(...off('tub',77,302+round(sin(t/380))))
 }
 if(at==='sleep'){
  const f=(t-pet.since)%4050/4050
  if(f<.84){
   const u=x+4+round(12*sin(f*1.9)),v=Y-8-round(10*f),r=round(1+2.2*sin(f*3.5))
   E(u,v,r,r,'bee5df','fafffb');dot(u-1,v-1,white)
  }
 }
 if(j.sick)for(let i=0;i<3;i++)arc(x-10+i*9+sin(t/270+i)*1.5,y-29-(t/130+i*4)%10,2,4,PI*.26,PI*1.2,'889d96')
}
