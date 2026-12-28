// 启动：主循环、多标签页同步、事件绑定。必须最后加载
'use strict'
function check(){
 miniClosed()
 let [old,day,cooked,wasIll,baking,priorPricks,sulking]=[g.stage,g.day,g.pan,g.ill,g.bake,g.pricks,g.refuses];
 tickLife(g,now,pet.hidden?[166,243]:[round(pet.x),round(pet.y)])
 if(old!==g.stage)endLife(now-g.death<2500)
 wakeOnTime()
 if(g.day!==day||g.pan!==cooked||g.ill!==wasIll||baking!==g.bake||g.pricks!==priorPricks||g.refuses!==sulking){
  if(cooked!==g.pan&&!g.fry){hot(false);sound('plop');flare(238,128,'steam',6)}
  if(baking>0&&g.bake===0){sound('chime');flare(240,185,'steam',6)}
  if(day!==g.day){if(baskets.includes(carry))carry=null;if(drag&&baskets.includes(drag.k))drag=null}
  if(wasIll&&!g.ill)pet.nextAct=t+1200
  save(g)
 }
 studyTick()
 checkWaterTarget()
 if(room.filling&&room.tap&&g.tumbler.sink&&t-room.filling>=FILL_TIME){
  g.tumbler.full=true;faucet(false);sound('dish');flare(164,155,'twinkle',3);save(g)
 }
 if(room.rinse&&t-room.rinse>=1950&&room.tap&&basinDish()){
  g[basinDish()].dirty=false;faucet(false);sound('dish');flare(164,164,'twinkle',4);save(g)
 }
 if(room.unmaking&&t-room.unmaking>=2300&&room.tap&&g.rinsing)flush()
}
let last=-1000,lastCheck=-1000,paused=0
function loop(frame){
 t=frame;now=Date.now();requestAnimationFrame(loop)
 if(document.hidden||t-last<(drag||dialTween||room.curtain!==(g.blind?1:0)||pet.move||pet.jump>t||room.volley||pet.talk>t||t-pouring<830||t-melt<1500||burst.length?32:68))return
 last=t;
 if(t-lastCheck>220){check();lastCheck=t}
 if(room.wet&&t-room.rub>360){room.rub=t;flare(...off('tub',54,279),'bubble',3)}
 if((g.fry>0||g.heatAt)&&t-room.steam>310){room.steam=t;flare(238,126,'steam',2)}
 routine();redraw()
}
function resume(){
 now=Date.now();t=performance.now()
 if(document.hidden){
  hideName();if(!paused)paused=now;music.pause();drag=null;fingers.clear();pinch=null;
  for(let k of runningSounds.keys())stopSound(k)
  return
 }
 if(hasTouched){beginSound();if(room.wet)flowSound('shower',1560);if(room.tap)flowSound('tapWater',2450);if(room.stove)flowSound('sizzle',3850)}
 check()
 if(paused&&now-paused>22000&&live()&&!panel&&!listening()&&!away&&!(pet.at==='bed'&&now<g.restedUntil)&&!tuckedIn()){carry=null;stopActivity();enter()}
 if(room.bellPending){room.bellPending=false;room.bell=t+4200;flare(...off('timer',332,186),'twinkle',9)}
 scheduleBell();paused=0
}
sky.addEventListener('pointerdown',onDown);sky.addEventListener('pointermove',onMove);sky.addEventListener('pointerup',onUp);
window.addEventListener('blur',cancelNameGesture)
window.addEventListener('pagehide',cancelNameGesture)
sky.addEventListener('lostpointercapture',ev=>{if(drag?.id===ev.pointerId)cancelNameGesture()})
sky.addEventListener('pointercancel',ev=>{hideName();fingers.delete(ev.pointerId);pinch=null;drag=null;sky.style.cursor='default'})
sky.addEventListener('wheel',ev=>{ev.preventDefault();changeZoom(zoom*Math.exp(-ev.deltaY*.0016),ev.clientX,ev.clientY)},{passive:false})
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',resume)
// next comes from parseHouse() or stored(), so it is already migrated.
function syncHouse(next){
 const anchor=({sleep:'bed',bed:'bed',bath:'tub',draw:'sketch',garden:'porch',mat:'mat'})[pet.at]
 const prior=anchor&&loc(anchor).join()
 let before=g.stage,gen=g.generation
 if(next.generation<gen||next.generation===gen&&before==='gone'&&next.stage!=='gone')return
 let onHeat=!!g.heatAt,wasCook=g.pan,wasFrying=g.fry>0,oldNap=g.napUntil;
 if(next.lightDial!==g.lightDial){dialTween=null;skyLast=-5000}
 // A second window may have eaten or replaced the serving during a drag.
 for(const k of [drag?.k,carry]){
  const q=fromDish(k)
  if(q&&(g[q].food!==next[q].food||g[q].served!==next[q].served||g[q].where!==next[q].where)){
   if(drag?.k===k)cancelNameGesture()
   if(carry===k)carry=null
  }
 }
 g=next;reconcileFixtures()
 if(!g.music)music.pause()
 if(anchor&&prior!==loc(anchor).join()&&!pet.move&&!away&&live())[pet.x,pet.y]=place(pet.at)
 if(typeof g.dishDrawerOpen==='boolean')room.cab=g.dishDrawerOpen?3:-1
 if(live()&&!away&&oldNap!==g.napUntil){
  stopActivity()
  if(g.napUntil){settle('sleep',true);pet.talk=pet.jump=pet.smile=0}
  else if(pet.at==='sleep')settle('bed',true)
 }
 if(onHeat&&!g.heatAt||wasCook!==g.pan&&!g.fry||wasFrying&&g.fry<=0)hot(false)
 if(g.fry>0&&!room.stove)hot(true)
 checkWaterTarget()
 if(g.heatAt&&!onHeat){stopActivity();settle('pan',true);hot(true)}
 if(onHeat&&!g.heatAt&&pet.at==='pan'&&live())settle('rug',true)
 if(g.stage!==before||g.generation!==gen){
  hideName()
  if(away)backHome()
  
  stopActivity();drag=carry=null;faucet(false);hot(false);wash(false)
  show(g.stage==='name'?'name':'');enter()
 }
 check();scheduleBell()
}
window.addEventListener('storage',e=>{const next=e.key===SLOT&&e.newValue?parseHouse(e.newValue):null;if(next)syncHouse(next)})
window.addEventListener('pageshow',e=>{const next=e.persisted?stored():null;if(next)syncHouse(next)})
window.addEventListener('resize',sizeGame);window.visualViewport?.addEventListener('resize',sizeGame)
window.visualViewport?.addEventListener('scroll',sizeGame);
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'){if(!panel&&miniKinds.includes(away)){backHome();return}cancelNameGesture();if(panel==='fridge')tapFridge();else if(panel==='paper')leaveLetter();else if(panel!=='name')show('');carry=null;if(zoom!==1)changeZoom(1,0,0)}})
let composing=false;
given.addEventListener('compositionstart',()=>composing=true);
given.addEventListener('compositionend',()=>{composing=false;given.value=oneChar(given.value)});
given.addEventListener('input',e=>{if(!e.isComposing&&!composing)given.value=oneChar(given.value)});
given.onfocus=()=>{focused=true;sizeGame()};given.onblur=()=>{focused=false;sizeGame()};
for(let j=0;j<2;j++)$(j?'girl':'boy').onclick=()=>{g.gender=j;sound('plop');save(g)}
form.onsubmit=ev=>{
 ev.preventDefault();if(composing||g.stage!=='name')return;
 let c=oneChar(given.value);if(!c){given.focus();return}if(g.gender==null){sound('tap');return}
 g.name=c+'冻';now=Date.now();arrive(g,now);show('');save(g);
 settle('rug',true);pet.untilWake=now+10*60000;pet.nextTalk=t+4200;happy(true,'name');sound('hop');flare(238,254)
}
window.addEventListener('focus',miniClosed)
window.addEventListener('pagehide',()=>backHome())

document.addEventListener('keydown',miniKey)

sizeGame()
reconcileFixtures()
if(g.layout.ball&&(!g.surfaces.ball||zoneOf('ball')==='floor'&&!balconyClear('ball',...g.layout.ball,8)))restBall(...g.layout.ball)
enter();check();show(g.stage==='name'?'name':g.stage==='start'&&g.open?'fridge':'')
if(g.fry>0)room.stove=true;
// Older rooms permitted small things over the dial and the new handle.
for(const key of placedKeys()){
 const [x,y]=pointOf(key),surface=zoneOf(key)
 if(surface==='floor'&&!itemClear(key,x,y,widthFor(key,'floor'))){
  const spot=moveSpot(key,x,y,{target:'floor',used:true})
  if(spot){
   if(isDish(key)){g[key].x=spot[0];g[key].y=spot[1];g[key].surface=spot[2]}
   else flatLayout(key,...spot)
  }
  continue
 }
 const nearTimer=!g.furn.timer&&surface==='desk'&&x<348&&!(key==='glass'&&x===311&&y===202)
 const overGrip=surface==='counter'&&x+widthFor(key,surface)>=250&&y<=156&&x<277
 if(!nearTimer&&!overGrip)continue
 const pos=moveSpot(key,x,y)
 if(!pos||pos[2]!==surface)continue
 if(isDish(key)){g[key].x=pos[0];g[key].y=pos[1]}else flatLayout(key,...pos)
}
room.cab=g.dishDrawerOpen?3:-1
save(g);scheduleBell();redraw();requestAnimationFrame(loop);
