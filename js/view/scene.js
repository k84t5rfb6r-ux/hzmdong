// 每帧合成整个房间：层次、手持物、预览
'use strict'
function roomArt(s,t,ms,days,visit,after,living=true){
 world.fill(0);ox=100;oy=8;pixels=world
 const sunState=roomLight(ms,s),{night}=sunState
 floorboards();walls()
 around(105,52,()=>{windowView(s,t,night,sunState.even);picture(s.picture);calendar(days,s.cal)})
 finishings(s,t);clock(ms,s.ring);drawDial(sunState)
 T(8,5,132,38,0,'ddab78')
 T(13,42,53,4,0,'d5a174')
 L([14,43,0],[65,43,0],'b47c51')
 shelf(s,t);kitchen(s,t,visit?.inside);wallKnife(s)
 // Solid wall posts always cover the floor shadow, including with the door open.
 around(11,5,()=>divider(t))
 refrigerator(s,t);washroom(s,t)
 balcony(s,t,ms)
 for(const k of mats)if(!lift(k))furnitureArt(k,...loc(k,s),s,t)
 around(105,52,()=>{desk(s,t);chair(s);bedside(s,t)})

 if(visit?.post)visit.post(s)
 else {bathReturn();bathFront();backRails()}
 frontGarden(t,s)
 visit?.lifted?.(s)
 tintScene(ms,s,sunState)
 clockDisplay(s.timer,s.scale||2)
 for(let i=0;i<(s.blind?0:10);i++){
 let f=(t/80+i*71)%160,x=357+(i*31)%105-f*.44+cos(f/20+i)*7,y=171+f;
 if((i+round(f/15))%7===0&&living)star(x,y,1,'fff7ba')
 else if(i%3&&f>11&&f<146)dot(x,y,night>.5?'ffe5ae':'ffffef')}
 after?.()
}
// The clock's small flip display is only visible during a running session.
// Increase pixel size at portrait scale so the four digits remain legible.
function clockBounds(scale){
 const size=scale<.7?5:scale<.9?4:scale<1.22?3:2
 const width=size*17+12,height=size*5+10
 const [a,b]=loc('timer');const cx=cap(a-(scale<.8?7:0),width/2-94,557-width/2),cy=b-35-height/2
 return {left:round(cx-width/2),top:round(cy-height/2),width,height,size}
}
function showTime(seconds){
 const two=n=>String(n).padStart(2,'0')
 return two(floor(seconds/60))+':'+two(seconds%60)
}
function clockDisplay(timer,scale){
 if(!timer?.remaining)return
 const {left:x,top:y,width:w,height:h,size:z}=clockBounds(scale)
 const phase=timer.mode==='break'
 const rim=phase?'498773':'b65a45',color=phase?'265d50':'843e34'
 const text=showTime(timer.remaining)
 const tail=loc('timer')[0]
 box(x,y+2,w,h,'a27c56','8a715b',5)
 box(x,y,w,h,'fff9df',rim,5)
 R(x+5,y+1,w-10,1,white)
 poly([[tail-4,y+h-1],[tail,y+h+4],[tail+4,y+h-1]],rim)
 poly([[tail-3,y+h-2],[tail,y+h+2],[tail+3,y+h-2]],'fff9df')
 for(let i=0;i<5;i++){
  const start=x+6+[0,4,8,10,14][i]*z,top=y+5
  if(i===2){R(start,top+z,z,z,rim);R(start,top+z*3,z,z,rim);continue}
  for(let row=0;row<5;row++)for(let j=0;j<3;j++){
   if(Number(digits[Number(text[i])][row])&(4>>j))R(start+j*z,top+row*z,z,z,color)
  }
 }
}

function furnitureArt(k,x,y,s,t){
 const [a,b]=k==="lamp"?[311,175]:k==="rug"?[232,271]:homes[k]
 around(round(x-a),round(y-b),()=>{switch(k){
 case 'board':{
 // End-grain board and a separate burner share the same counter height.
 B(35,7,29,26,45,2,['edb56e','bf7747','d39151','99603c'],3)
 B(35,7,29,26,47,1,['f7ce8b','f6c383','efac61','ac7141'],3)
 T(37,9,25,22,48,'ffe7b9','cd8d54')
 T(38,10,23,20,48,'f9cf8f','f3b76d')
 for(const [u,v,w] of [[40,13,10],[53,16,6],[43,20,10],[41,24,5],[52,26,6]]){
  L([u,v,48],[u+w,v,48],'ecbc7f')
 }
 E(...P(58,12,48),2,2,'fce6af','c08042');E(...P(58,12,48),1,1,'975b35')

 break}
 case 'rack':{
 // A quiet exterior, with three individual wells on the lid.
 B(147,10,39,19,102,5,['fff0bd','b57e4a','efbd76','976138'],2)
 for(let i=0;i<3;i++){
  let [a,b]=P(179-i*12,20,108)
  E(a,b,6,3,'a77546','986840');E(a,b,4,2,'c89c64')
  if(s.stage!=='live'||(s.stock[eggs[i]]&&!s.layout[eggs[i]]&&s.eggHeld!==eggs[i]))snack(a,b-(s.docked===eggs[i]?round(2*sin(PI*cap((t-s.dockedAt)/220))):0), 'egg',.72)
  arc(a,b-1,6,3,0,PI,'ffda93')
 }

 break}
 case 'lamp':{
 E(311,175,9,4,'d99643',ink);E(311,174,7,3,'ffcd74');R(309,154,4,20,'846346');R(310,154,2,20,'ffdc94')
 E(311,155,4,4,s.lamp?'fffbac':'d6b885','a47543')
 poly([[298,153],[303,139],[307,137],[315,137],[319,139],[324,153],[318,156],[304,156]],s.lamp?'ffce63':'e9a95b','a96740')
 E(311,153,12,3,s.lamp?'fffce2':'ffedba','a96740');E(311,138,8,3,'ffdd88','a96740');R(306,136,7,2,'fff2b6')
 ln(305,141,302,150,'fff1a1')
 break}
 case 'tub':{
 shadow(53,318,50,15,'64a39d',.35)
 around(-122,20,()=>bath(s,t,null))

 break}
 case 'mat':{
 E(107,346,29,13,'82b4b3','629599');E(107,345,27,12,'fff4ce');E(107,345,24,10,'f7d299')
 for(let i of [-1,1]){E(106+i*7,345+i*3,5,3,'fefaed','bca97b');E(108+i*7,344+i*3,3,2,'d2b488')}
 break}
 case 'porch':{
 // Keep the rug free for the ball.
 for(let [r,c] of [[54,'b97c52'],[52,'fff0ba'],[49,'bd895d'],[47,'f7d79f'],[43,'ffedc6'],[41,'e9bd86'],[37,'f9d79b']])E(233,390,r,r*.49,c)
 for(let i=0;i<16;i++)E(233+round(46*cos(i*PI/8)),390+round(22*sin(i*PI/8)),2,1,'fffbde')

 break}
 case 'bed':{
 nest(s,t)
 break}
 case 'rug':{
 rug()
 break}
 case 'sketch':{
 sketchpad(s)
 break}
 case 'timer':{
 if(s.timer)tomato(333,202,s.timer.mode,s.timer.ratio,s.timer.bell,s.timer.pulse)
 break}
 case 'flowers':{
 daisyPot(301,386,s,t);rainOnPot('daisy',301,386,s.lastDaisy)
 break}
 }})
}
function reading(k){return k===(room.readBook||'book')&&!pet.move&&pet.at==='read'}
function isHeld(k){return drag?.k===k&&drag.moved||!!g.layout[k]||carry===k}
function held(k,x,y,s=1){
 if(k==='glass')drinkingGlass(x,y,g.tumbler.full?1:0,s)
 else if(k==='puddle')puddle(x,y,{hue:g.hue},.8)
 else if(isDish(k))plate(x,y,g[k].dirty,g[k].food)
 else drawItem(kind(k),x,y,t,k==='pet'?appearance():g,s)
}
function drawDish(k){
 const p=g[k],z=dishScale(k)
 if(!dishVisible(k)||lift(k))return
 shadow(p.x,p.y+2,round(19*z),round(7*z),'a38167',.31);plate(p.x,p.y,p.dirty,lift(servingKey(k))?'':p.food,z)
 if(p.where==='sink'&&room.rinse&&room.tap){
  R(162,152,3,11,'a8ebff');for(let i=0;i<6;i++)E(p.x+12*sin(i+t/170),p.y-3+3*cos(i+t/107),3,2,'bdf6f5',white)
 }
}
function insideCabinet(){
 for(const k of stowable)if(stowed(k)&&!lift(k)&&!reading(k)){
  const [x,y]=g.layout[k]
  const a=sprite(()=>k==='knife'?flatKnife(0,0):held(k,0,0))
  if(!a)continue
  const s=min(17/a.w,13/a.h,.72)
  shadow(x,y,8,3)
  stamp(a,x,y-4,a.w*s,a.h*s)
 }
}

function drawerPlates(){
 insideCabinet()
 for(let k of dishes)if(g[k].where==='drawer')drawDish(k)
}
function drawPlaced(k){
 if(lift(k)||room.volley&&k==='ball'||k===room.fabric&&room.dry>t||reading(k))return
 if(isDish(k)){drawDish(k);return}
 let [x,y]=g.layout[k],sf=zoneOf(k)
 if(k==='knife'){
  if(sf==='edge'&&t<room.chop){
   const n=(room.chop-t)/330
   snack(...off('board',202+round(n*6),146-round(abs(sin(n*2*PI))*9)),'knife',.86);return
  }
  if(sf!=='edge')shadow(x,y+1,12,3);flatKnife(x,y);return
 }
 if(k==='pan'){shadow(x,y+1,14,6);pan(x,y-3,'',t);return}
 const f=sf==='desk'&&(tightDesk()||x<320&&k==='glass')?.76:sf==='board'?.85:['chair','desk','counter','stand','top'].includes(sf)?.88:1
 shadow(x,y,round(10*f),3);held(k,x,y,f)
}
function actorLayer(s){
 if(g.tumbler.sink&&!isHeld('glass')){
  const [x,y]=glassSpot(true)
  shadow(x,y+1,10,3,'658679',.4)
  drinkingGlass(x,y+1,waterline(),.76)
  if(room.tap){
   R(162,152,3,4,'a8e8f3');R(162,152+floor(t/100)%3,1,2,'fffefa')
   for(let i=-1;i<2;i++)dot(x+i*3,155+round(sin(t/80+i)*2),'fffefa')
  }
 }
 for(const k of dishes)if(g[k].where==='sink')drawDish(k)
 // Sort by contact point, not jump height. A flying ball and its shadow
 // cross the same barrier. Anything held up by the player is in a later pass.
 const layers=[[],[],[],[]]
 const nestContents=[],onBoardItems=[]
 const props=Object.create(null)
 function prop(k,x,y,fn){add(k,[x,y]);props[k]=fn}
 if(s){
  if(s.angle>=2){const [a,b]=seatCenter(s.chair);prop('~chair',a,b+5,chairFront)}
  if(!s.noPlant)prop('~pot',146,384,()=>balconyHerb(146,384-(s.pot?2:0)))
  if(s.exchange){
   const [u,v]=s.exchange.speaker
   prop('~radio',u,v,()=>{if(s.exchange.speaker[2]!=='stand')shadow(u,v,9,3);radio(u,v,s.music,t)})
  }
  for(const k of solids){
   if(lift(k)&&!(s.exchange&&k==='lamp'))continue
   const [x,y]=loc(k,s)
   prop('~'+k,x,y-(k==='board'?1:0),()=>{
    furnitureArt(k,x,y,k==='bed'?{...s,nestContents}:s,t)
    if(k==='board')for(const q of onBoardItems)drawPlaced(q)
   })
  }
  if(!s.noBall&&!s.volley)prop('~ball',271,406,()=>{shadow(271,406,11,4);ball(271,406)})
 }
 function add(k,[x,y]){
  const [u,v]=plane(x,y)
  // The bathroom return lies behind its front panel. The porch is closer still.
  const layer=!behindRails(x,y)?3:v>=145?2:u<198?0:1
  const passing=(k==='*'||k==='@'&&g.stage==='gone'&&!g.rinsing)&&inNest(x,y)&&!rearGap(x,y)
  layers[layer].push([k,x,y,passing?max(NEST_Y+1,y):y])
 }
 // A linked object always shares its support's barrier layer. Its own
 // contact point orders it within that group only.
 for(const k of placedKeys()){
  if(movingWith(k)||s?.exchange&&k==='radio')continue
  if(s&&linked('bed',k))nestContents.push(k)
  else if(s&&linked('board',k))onBoardItems.push(k)
  else add(k,pointOf(k))
 }
 const frontLast=(a,b)=>pointOf(a)[1]-pointOf(b)[1]
 nestContents.sort(frontLast);onBoardItems.sort(frontLast)
 add('@',g.stage==='gone'?dropPoint():[pet.x,pet.y])
 if(room.volley&&!(drag?.k==='ball'&&drag.moved))add('*',ballPos())
 for(let i=0;i<layers.length;i++){
  if(i===1)bathReturn()
  if(i===2)bathFront()
  if(i===3)backRails()
  for(const [k,x,y] of layers[i].sort((a,b)=>a[3]-b[3])){
   if(k==='@'){if(!drag?.moved||!isDecor(drag.k)||!occupied(drag.k))displayPet()}
   else if(k==='*'){shadow(x,y,9,3);ball(x,y-ballHeight())}
   else if(props[k])props[k]()
   else drawPlaced(k)
  }
 }
}
function carriedLayer(s){
 if(drag?.k==='pet'&&drag.moved&&!dragMap)dragMap=world.slice()
 if(carry&&!drag?.moved){
  let [x,y]=carryPoint();shadow(x,y,16,5);held(carry,x,y-5+round(sin(t/310)*2),1.2)}
 if(panel)return
 if(drag?.moved&&movable(drag.k)&&drag.k!=='pillow'&&!s.exchange){
  let [x,y]=mouse
  if(isDecor(drag.k)){previewDecor(drag.k,x,y,s);return}
  if(drag.k==='radio'&&pairClips(loc('lamp'),[x,y+4])){
   const p=overPair('radio',x,y)&&!stowed('radio')?speakerAt():
    manualHome('radio',x,y)?speakerHome:moveSpot('radio',x,y)||speakerAt()
   if(p){radio(p[0],p[1],s.music,t);return}
   return
  }
  shadow(x,y+13,13,4);held(drag.k,x,y+4,1.2)
 }
}
function redraw(){
 if(dialTween&&t>=dialTween.end){dialTween=null;skyLast=-5000}
 const step=cap((t-room.curtainAt)/490),goal=g.blind?1:0;
 room.curtainAt=t
 room.curtain=room.curtain<goal?min(goal,room.curtain+step):max(goal,room.curtain-step)
 const exchange=drag?.moved?exchangeAt(drag.k,...mouse):null
 const state={...g,exchange,furn:exchange?{...g.furn,lamp:exchange.lamp}:g.furn,sortedPorch:true,scale:screenScale,curtain:room.curtain,tap:room.tap,wet:room.wet,cal:room.cal>t?round(sin((room.cal-t)/95)*4):0,wiggle:room.wiggle>t,cab:room.cab,
 glassOnShelf:!g.tumbler.sink&&!isHeld('glass'),glassLevel:g.tumbler.full?1:0,
 fluff:room.fluff||0,paperAvailable:live()&&g.lastNote<calendarKey(now),drawer:room.drawer,pillow:drag?.moved&&drag.k==='pillow'?pillowTarget(...mouse,drag):g.pillowInside,letter:availableLetter(),roll:0,pot:room.pot>t,ring:room.ring>t,
 docked:room.docked,dockedAt:room.dockedAt,noCloth:isHeld('cloth')||room.dry>t&&room.fabric==='cloth',noCoral:isHeld('coral')||room.dry>t&&room.fabric==='coral',soap:t<room.soapAt?room.soap:-1,eggHeld:drag?.moved?drag.k:carry,bakedHeld:isHeld('baked'),pan:isHeld('fried')?'':g.pan,
 booksGone:shelfBooks.map(k=>isHeld(k)||reading(k)),noPan:isHeld('pan'),noKnife:isHeld('knife'),noBook:isHeld('book')||pet.at==='read'&&!pet.move,noRadio:!!exchange||isHeld('radio'),noBall:isHeld('ball'),noDuck:isHeld('duck'),noPlant:isHeld('potted'),
 hot:!!g.heatAt||room.stove,chill:g.stage==='start'&&g.since,
 volley:room.volley,lastDaisy:room.lastDaisy,bloom:room.bloom||t-room.lastDaisy>430&&t-room.lastDaisy<6000,breeze:room.breeze,
 timer:{...focusPhase(g,now),pulse:g.study?(now-g.study.start)%60000/60000:0,bell:max(0,room.bell-t)},sketch:{active:live()&&!pet.move&&pet.at==='draw'&&room.running==='draw'},
 closed:panel==='fridge'};
 roomArt(state,t,now,age(g,now),{post:actorLayer,inside:drawerPlates,lifted:carriedLayer},particles,g.stage!=='gone')
 if(panel){
  veiling(panel==='fridge'?.34:.51);pixels=modal;ox=oy=0;modal.fill(0)
  try{
   showOverlay()
   if(overlayData.data&&overlayData.data.buffer!==modal.buffer)overlayData.data.set(new Uint8ClampedArray(modal.buffer))
   paperCtx.putImageData(overlayData,0,0,0,0,464,400)
  }finally{pixels=world;ox=100;oy=8}
 }
 context.putImageData(frameData,0,0)
 followName()
 if(t-skyLast>100||drag?.k==='dial'||dialTween){skyArt();skyLast=t}
}
