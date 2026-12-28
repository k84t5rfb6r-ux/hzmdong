// 指针手势：按下、拖动、抬起、双指缩放
'use strict'
const fingers=new Map()
let pinch=null;
function gesture(){
 const [a,b]=[...fingers.values()]
 return {x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,d:max(1,dist(...a,...b))}
}
function onDown(ev){
 if(ev.button!==0||panel==='name')return
 ev.preventDefault();t=performance.now();now=Date.now();check();beginSound()
 hideName()
 sky.setPointerCapture(ev.pointerId)
 fingers.set(ev.pointerId,[ev.clientX,ev.clientY])
 if(fingers.size>=2){
  if(!panel){pinch=gesture();drag=null}
  else if(drag?.forName)drag=null
  return
 }
 if(drag||pinch)return;
 mouse=point(ev);let [x,y]=mouse,k=hit(x,y)
 // Only pick a grip for a new interaction. Dropping the pet on food
 // still targets the complete plate as before.
 if(!panel&&(!carry||fromDish(carry)===k))k=dishGrip(k,x,y)
 if(panel==='fridge'&&t-pouring<700)return
 if(k==='draw'){if(marks.length>=150)return;marks.push([]);inkAt(x,y)}
 if(k==='pan'&&g.pan)k=g.fry?'cooking':'fried'
 const denied=k==='pet'&&g.refuses&&!carry&&!tuckedIn()

 dragMap=null
 drag={k,id:ev.pointerId,x,y,started:t,px:x,py:y,pt:t,moved:false,v:0,from:panel,client:[ev.clientX,ev.clientY],taken:false}
 if((k==='pet'||k==='peek')&&isNamed()){
  drag.forName=true;drag.denied=denied;drag.touch=ev.pointerType==='touch'||ev.pointerType==='pen'
 }else if(denied){drag=null;refusedTouch();return}
 if(k==='dial')startDial(x,y)
}
function onMove(ev){
 t=performance.now()
 if(fingers.has(ev.pointerId))fingers.set(ev.pointerId,[ev.clientX,ev.clientY])
 if(pinch){
  if(fingers.size>=2){let a=gesture();changeZoom(zoom*a.d/pinch.d,pinch.x,pinch.y,a.x-pinch.x,a.y-pinch.y);pinch=a}
  return
 }
 mouse=point(ev);let [x,y]=mouse
 if(!drag){let hover=hit(x,y);sky.style.cursor=hover==='dial'?'ns-resize':hover&&hover!=='floor'&&hover!=='basin'&&hover!=='desk'&&hover!=='inside'&&hover!=='porch'&&hover!=='rug'?movable(hover)?'grab':'pointer':zoom>1?'move':'default';return}
 if(ev.pointerId!==drag.id)return
 if(drag.k==='dial'){moveDial(x,y);return}
 if(drag.k==='draw'){inkAt(x,y);return}
 let d=dist(x,y,drag.x,drag.y)
 if(!drag.moved&&fromDish(drag.k)&&ev.pointerType==='touch'&&dist(ev.clientX,ev.clientY,...drag.client)<=5)return
 if(drag.forName&&!drag.moved){
  revealHold(drag,t)
  if(drag.revealed)return
  if(drag.touch&&!g.heatAt&&dist(ev.clientX,ev.clientY,...drag.client)<=8)return
  if(d>4&&drag.denied){drag=null;refusedTouch();return}
 }
 if(!panel&&zoom>1&&!movable(drag.k)&&(d>4||drag.pan)){
  drag.pan=true;viewX+=ev.clientX-drag.client[0];viewY+=ev.clientY-drag.client[1];drag.client=[ev.clientX,ev.clientY];camera();return
 }
 if(!panel&&d>4&&fixedProps.includes(drag.k)){drag.stationary=true;return}
 if(!drag.moved&&!panel&&d>4&&t-drag.started>=450){
  if(edible(drag.k)&&zoneOf(drag.k)==='board')drag.k='board'
 }
 if(d>4&&movable(drag.k)&&(!panel||panel==='fridge')){
  if(!drag.moved){
   if(carry&&carry!==drag.k)carry=null
   if(drag.k==='ball'){if(room.volley)restBall(...ballPos());room.volley=null;drag.ballOrigin=ballPos();g.layout.ball=drag.ballOrigin}
   if(drag.k==='pet'&&tuckedIn()){now=Date.now();wake()}
   if(drag.k==='pet'&&g.heatAt){now=Date.now();check();if(!drag)return;panOff()}
   drag.moved=true;sky.style.cursor='grabbing';
   if(drag.k==='glass'){if(room.filling)faucet(false);sound('dish')}
   if(fromDish(drag.k))pauseServing(drag.k)
   if(isDish(drag.k)){if(room.rinse&&drag.k===basinDish())faucet(false);if(room.mealMove===drag.k){stopActivity();pet.move=null;pet.at='rest'}}
  }
  let dt=t-drag.pt
  if(dt>=12){drag.vx=(x-drag.px)/dt;drag.vy=(y-drag.py)/dt;drag.v=dist(drag.px,drag.py,x,y)/dt;drag.px=x;drag.py=y;drag.pt=t}
  if(panel==='fridge'&&[...shelfKeys,'peek'].includes(drag.k)&&d>12){
   tapFridge();mouse=point(ev);drag.taken=true;
   if(drag.k==='peek'){settle('door',true);drag.k='pet'}else noticeMeal()
  }
 }
}
function onUp(ev){
 fingers.delete(ev.pointerId);if(fingers.size<2)pinch=null;
 if(!drag||ev.pointerId!==drag.id)return;
 now=Date.now();t=performance.now();check();if(!drag)return
 mouse=point(ev);let [x,y]=mouse,D=drag,k=D.k;drag=null;sky.style.cursor='default'
 if(D.forName&&!D.moved){
  revealHold(D,t)
  if(D.revealed){
   if(nameState)nameState.end=t+TAG_LINGER
   if(g.heatAt)panOff()
   followName()
   return
  }
  if(D.denied){refusedTouch();return}
 }
 if(k==='dial'){dropDial(D,x,y);return}
 if(k==='draw'||D.pan||D.stationary||!panel&&fixedProps.includes(k)&&dist(x,y,D.x,D.y)>4)return
 if(D.moved){
  if(panel==='fridge'){
   if(k==='cup'){
    if(!g.filled&&(g.tray?dist(x,y,215,314)<62:dist(x,y,176,118)<61))pour()
    else {g.cup=y>=247;sound('tap')}
   }else if(k==='tray'){
    if(g.elapsed>=CHILL){hatch();return}
    g.tray=y>255;sound('tap')
   }
   save(g);return
  }
  if(k===carry)carry=null
  if(k==='pet'){const outside=travelZone(x,y);dragMap=null;if(outside&&takeOutside())return}
  let speed=dist(x,y,D.x,D.y)/max(18,t-D.started),fast=speed>.66||D.v>.85&&t-D.pt<100
  putDown(k,x,y,fast&&dist(x,y,D.x,D.y)>55,D);return
 }
 if(k==='ball'&&room.volley){restBall(...ballPos());room.volley=null;room.ballRest=t+85000;save(g);sound('tap');return}
 press(k,x,y)
}
