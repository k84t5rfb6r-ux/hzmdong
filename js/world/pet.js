// 小冻的行为：去处、移动、活动、作息循环
'use strict'
function snuggle(){
 stopActivity();pet.move=null;pet.arc=pet.jump=pet.smile=pet.talk=pet.lines=0
 room.fluff=t+500
 settle('sleep',true);startNap(g,now)
 if(ill(g,now))g.illPos=place('sleep')
 save(g)
}
function wakeOnTime(){
 if(!live()||!g.napUntil||now<g.napUntil)return false
 const due=g.napUntil
 endNap(g,due)
 if(pet.at==='sleep'||!away&&!g.heatAt&&!pet.move){
  stopActivity()
  settle(ill(g,now)?'still':'bed',true,place('sleep'))
  pet.jump=pet.talk=pet.smile=0;pet.blink=t+125;pet.nextBlink=t+3600
  pet.nextAct=t+6500;pet.nextTalk=t+16000
 }
 save(g)
 return true
}
const spots={rug:[239,273],read:[341,333],bed:[445,308],sleep:[445,308],bath:[53,289],fridge:[172,141],chair:seatCenter(false),door:[162,253],wait:[235,267],pan:HOB,draw:[227,385],garden:[224,390],study:seatCenter(false),mat:[101,349],kitchen:[234,251]}

function place(k){
 if(k==='bed'||k==='sleep')return off('bed',445,308)
 if(k==='bath')return loc('tub')
 if(k==='mat')return off('mat',101,349)
 if(k==='read'&&g.furn.rug)return off('rug',341,333)
 if(k==='garden'&&g.furn.porch)return off('porch',224,390)
 if(k==='draw'&&g.furn.sketch)return artistSpot()
 if(k==='chair'||k==='study')return seatCenter(g.chair)
 if(k==='toy'&&g.surfaces.ball==='desk')return place('chair')
 if(k==='toy'){const [x,y]=ballPos();return clampBall(x+(x>240?-30:30),y-1)}
 return spots[k]||spots.rug
}
function listening(){return pet.at==='listen'&&live()&&!away}
function seated(){
 wake();stopActivity();settle('listen',true,place('chair'))
 pet.nextAct=t+15*60000;pet.listenUntil=now+15*60000;pet.talk=pet.smile=pet.blink=pet.lines=pet.jump=0;pet.nextTalk=pet.nextAct+14000
}
function finishListen(){
 if(!listening())return
 pet.nextTalk=t+rand(18000,48000);pet.untilWake=now+30000;settle('rug')
}
function zone(x,y){
 if(!behindRails(x,y))return 'porch'
 if(x<144&&y>261)return 'bath'
 if(x>=275&&y<363)return 'bed'
 return 'hall'
}
function settle(k,immediate=false,pt=null){
 let [x,y]=pt||place(k)
 const at=pet.at
 if(['toy','dine','rest','still'].includes(k)&&rearGap(x,y))[x,y]=besideNest('pet')||place('rug')
 if(Object.keys(g.furn).length&&['read','mat','garden','door','rug','wait','toy','dine'].includes(k)&&
    !bySeat(x,y)&&(!clearOfDecor('pet',x,y,'floor')||!balconyClear('pet',x,y,18))){
  const spot=moveSpot('pet',x,y,{beside:true,used:true})
  if(spot&&spot[2]==='floor')[x,y]=spot
 }
 if(['toy','dine','rest','still'].includes(k)&&y>269&&!balconyClear('pet',x,y,19)){
  const spot=moveSpot('pet',x,y,{used:true})
  if(spot&&spot[2]==='floor')[x,y]=spot
 }
 if(dist(x,y,...place('chair'))<5)makeSpace('chair',x,y)
 if(k==='sleep'||k==='bed')makeSpace('nest',x,y)
 if(k!=='sleep'&&g.napUntil&&pet.at==='sleep'){endNap(g,now);save(g)}
 pet.smile=0
 pet.hidden=k==='fridge';pet.at=k;pet.since=t;pet.arc=0;
 if(immediate||k==='fridge'||at==='fridge'){
  pet.x=x;pet.y=y;pet.move=null
 }else{
  let a=zone(pet.x,pet.y),b=zone(x,y),points=[];
  if(a!==b){
   // Walk through one of the two actual gaps. Both ways reverse the
   // same three waypoints, keeping even the landing hops clear of posts.
   const right=[[287,322],[284,340],[261,351]]
   const left=[[209,309],[188,343],[217,353]]
   if(a==='bath')points.push([124,285])
   if(a==='porch')points.push(...(b==='bed'||b==='hall'&&x>210?right:left).slice().reverse())
   if(a==='bed'&&b==='bath')points.push([267,269])
   if(b==='porch')points.push(...(a==='bed'||a==='hall'&&pet.x>210?right:left))
   if(b==='bath')points.push([124,285])
   if(b==='bed'&&a==='bath')points.push([252,273])
  }
  points.push([x,y]);hopTo(points)
 }
 pet.nextAct=t+rand(25000,65000)
}
function hopTo(points){
 let [x,y]=points.shift(),n=max(1,Math.ceil(dist(pet.x,pet.y,x,y)/39))
 pet.move={x,y,sx:pet.x,sy:pet.y,start:t,n,points}
}
function enter(){
 if(!live())return;
 pet.smile=0
 if(g.heatAt){settle('pan',true);room.stove=true}
 else if(wakeOnTime())return
 else if(g.napUntil>now){stopActivity();settle('sleep',true);pet.jump=pet.smile=pet.talk=0}
 else if(ill(g,now))settle('still',true,g.illPos||place('rug'))
 else if(sleeping())snuggle()
 else if(g.refuses)settle(pick(['garden','mat','wait','read']),true)
 else {
  const a=pick(['wait','wait','read','bath','garden','bed','fridge','rug','fridge','read','draw','mat'])
  if(a==='draw')activity('draw',true,true);else settle(a,true)
 }
 pet.nextTalk=t+rand(7200,24000)
}
function talk(){if(!live()||listening()||tuckedIn()||away||!hasTouched)return;pet.talk=t+speak();pet.nextTalk=t+rand(21000,69000)}
function happy(jump=true,occasion=''){
 pet.smile=occasion==='name'?t+2450:occasion==='ball'?t+1650:0;pet.jump=jump?t+810:0;pet.nextAct=t+rand(9300,23000)
}
function wake(){
 if(g.napUntil){endNap(g,now);save(g)}
 pet.smile=0;pet.untilWake=now+180000;
 if(pet.at==='sleep'){pet.at='bed';pet.nextAct=t+12000;pet.nextTalk=t+13000}
}
function sulk(){pet.lines=t+3400;pet.smile=0;pet.jump=0;pet.talk=0;sound('tap')}
function runOff(){
 sulk();room.running='';room.volley=null;room.mealMove=false;
 if(free()){settle(pick(['garden','mat','rug','wait'].filter(k=>k!==pet.at)));pet.nextAct=t+4700}
}
function bothered(){
 if(!live())return false;
 if(g.refuses||disturb(g,now)){runOff();save(g);return true}
 if(g.moves.length>=10)sulk()
 save(g);return false
}
function updateMotion(){
 if(!pet.move)return
 let m=pet.move,d=cap((t-m.start)/(290*m.n));
 pet.x=m.sx+(m.x-m.sx)*d;pet.y=m.sy+(m.y-m.sy)*d;pet.arc=abs(sin(d*m.n*PI))*13;
 if(d>=1){pet.arc=0;pet.move=null;if(m.points.length)hopTo(m.points);else pet.since=t}
}
function stopActivity(){
 room.running='';room.mealMove=false
}
function activity(k,auto=false,immediate=false){
 if(!free()||pet.hidden||listening()||!auto&&g.refuses)return
 if(!auto){wake();care(g,now,'play');rememberPlay(g,k)}
 stopActivity();room.running=k;settle(k,immediate)
 if(k==='draw'){
  const pool=sketchChoices.filter(a=>a!==g.canvas.subject)
  g.canvas={subject:pick(pool),progress:0};if(!auto)sound('rustle')
 }
 if(k==='read'&&!auto)sound('rustle')
 save(g)
}
function activityFrame(){
 if(pet.move||pet.at!==room.running)return
 const d=t-pet.since,k=room.running
 if(k==='draw'){
  g.canvas.progress=cap(d/7400)
  if(d>=7400){room.running='';pet.at='rest';happy(false);save(g)}
 }
 if(k==='toy'&&d>750&&!room.volley){
  const [x,y]=ballPos()
  room.running='';pet.at='rest'
  if(dist(pet.x,pet.y,x,y)<60){
   const dest=clampBall(x+(pet.x>x?-47:47),y+rand(-21,21))
   launchBall([x,y],dest,false);happy(false,'ball')
  }
 }
}
function approachPlate(){
 if(!free()||listening()||panel||drag||isDish(carry)||fromDish(carry)||t<room.mealAt||room.wet&&pet.at==='bath'||pet.at==='sleep')return false
 const chosen=dishes.filter(k=>g[k].food&&g[k].where==='room').sort((a,b)=>g[a].served-g[b].served)
 const k=chosen.includes(room.mealMove)?room.mealMove:chosen[0]
 if(!k){room.mealMove=false;return false}
 const p=g[k]
 if(k!==room.mealMove){
  stopActivity();wake();room.mealMove=k
  const sf=p.surface==='board'?support('board'):p.surface
  let x=p.x+(p.x>250?-34:34),y=p.y+(p.y>385?-9:13)
  if(sf==='desk'||sf==='stand'){
   const occupied=placedKeys().some(q=>zoneOf(q)==='chair')
   if(!occupied)[x,y]=place('chair')
   else [x,y]=[293,277]
  }else if(['board','counter','top','shelf'].includes(sf)){
   x=223;y=264
  }else if(sf==='nest'){[x,y]=off('bed',367,306);if(x<40)[x,y]=off('bed',516,310)}
  else if(sf==='chair'){x=293;y=280}
  else {
   let [a,b]=clampBall(x,y);x=a;y=b
   if(y<242)y=256
  }
  if(pet.hidden)settle('door',true)
  settle('dine',false,[x,y]);return true
 }
 if(!pet.move&&t-pet.since>=950){eatPlate(k);room.mealAt=t+2000}
 return true
}
function routine(){
 playBall()
 if(!live()||away)return
 if(drag?.k==='pet'||drag?.moved&&isDecor(drag.k))return
 if(listening()){if(t>=pet.nextAct||now>=pet.listenUntil)finishListen();return}
 if(t>pet.nextBlink){pet.blink=t+145;pet.nextBlink=t+rand(2300,5050)}
 if(tuckedIn()){
  wakeOnTime()
  return
 }
 if(ill(g,now)||g.heatAt){pet.move=null;pet.jump=0;return}
 if(panel==='fridge'&&pet.hidden)return
 updateMotion();activityFrame()
 if(pet.at==='sleep'&&!pet.move){snuggle();return}
 if(approachPlate()||pet.move)return
 if(panel||drag||(carry&&carry!=='glass'&&!g.refuses)||room.wet&&pet.at==='bath')return
 if(sleeping()){if(pet.at!=='sleep'&&t>=pet.nextAct){stopActivity();settle('sleep')}return}

 if(t>pet.nextTalk&&!pet.hidden)talk()
 if(t<=pet.nextAct||room.volley)return
 stopActivity()
 if(pet.hidden)settle('door')
 else if(!g.refuses&&g.study&&!g.study.rest&&!['bath','bed'].includes(pet.at)){
  if(!['sleep','bath','study'].includes(pet.at)){pet.at='study';pet.since=t}
  pet.nextAct=t+45000
 }else{
  let dest=pick(['rug','read','read','toy','bed','wait','garden','door','fridge','draw','mat','bath'])
  if(g.favorites.length&&Math.random()<min(.40,g.favorites.length*.08))dest=pick(g.favorites)
  if(dest==='fridge'&&(pet.at!=='door'||g.refuses))dest='door'
  if(dest==='toy'&&(t<room.ballRest||ballPos()[1]<225))dest='wait'
  if(dest===pet.at)dest='rug'
  if(['draw','toy','read'].includes(dest))activity(dest,true);else settle(dest)
 }
 if(g.refuses)pet.nextAct=t+rand(5800,14000)
}
function refusedTouch(){
 if(room.wet&&pet.at==='bath')wash(false);else runOff()
}
