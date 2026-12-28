// 用餐、水槽、杯盘、煎烤
'use strict'
function hot(active){
 room.stove=active;
 if(active)flowSound('sizzle',3850);else stopSound('sizzle')
}
function panOff(){
 g.heatAt=0;hot(false)
 if(live()&&pet.at==='pan'){settle('rug');if(ill(g,now))g.illPos=[pet.x,pet.y]}
 save(g)
}
function onPan(){
 if(!live()||away||listening()||g.pan||g.layout.pan||g.heatAt||g.refuses)return
 stopActivity();wake();settle('pan',true);g.heatAt=now;hot(true);sulk();save(g)
}
function noticeMeal(){
 if(!g.refuses||!free()||listening()||tuckedIn())return
 room.curious=t+7200;pet.lines=0;happy(false);talk()
}
function getFood(k){
 const food=kind(k)
 if(!food)return ''
 const source=fromDish(k)
 if(source){
  const p=g[source]
  p.food='';p.served=0
  if(room.mealMove===source)room.mealMove=false
  carry=null
  return food
 }
 if(baskets.includes(k)){
  g.stock[k]=g.extra[k]?.shift()||null
 }else if(k==='fried'){g.pan='';g.fry=0;hot(false)}
 else if(k==='baked'){g.oven='';g.bake=0}
 delete g.foods[k];dropLayout(k);carry=null;return food
}
function mouth(food,served){
 if(!live()||!food)return
 eat(g,now,food);wake();stopActivity();room.curious=t+3900;pet.lines=0;sound('plop');
 flare(pet.x,pet.y-8,['water','juice','milk'].includes(food)?'bubble':'crumb',6)
 if(!['water','juice','milk'].includes(food))care(g,now,served?'plate':'hand')
 if(ill(g,now)){
  pet.move=null;g.illPos=[pet.x,pet.y];pet.at='still';pet.jump=pet.smile=0
 }else if(!listening()){pet.at='rest';pet.move=null;happy()}
 save(g)
}
function feed(k){
 if(!live()||away||pet.hidden||g.heatAt||!edible(k))return
 mouth(getFood(k),false)
}
function serve(k,which){
 const p=g[which]
 if(!dishVisible(which)||p.where==='sink'||!live()||!kind(k)||['water','juice','milk'].includes(kind(k)))return false
 if(p.dirty||p.food)return false
 const food=getFood(k);if(!food)return false
 p.food=food;p.served=now;room.mealMove=false;room.mealAt=t+3000
 sound('plop');save(g);return true
}
function eatPlate(which){
 const p=g[which]
 if(!p||!live()||away||g.heatAt||!p.food||pet.hidden)return
 const food=p.food
 p.food='';p.dirty=true;p.served=0
 if(carry===which)carry=null
 room.mealMove=false;mouth(food,true)
}
function cupboardTap(){
 room.cab=room.cab<0?3:-1;g.dishDrawerOpen=room.cab===3
 sound(room.cab===3?'open':'shut')
}
function dishVisible(k){return g[k].where!=='drawer'||room.cab===3}
function dishScale(k){
 const p=g[k]
 if(p.surface==='desk'&&tightDesk())return .65
 return p.where==='drawer'?.56:p.where==='sink'?.77:
  ['board','counter','top','shelf'].includes(p.surface)?.62:
  ['stand','chair','desk','nest'].includes(p.surface)?.76:1
}
function dishAt(x,y,except){
 let closest=null,d=Infinity
 for(const k of dishes){
  const p=g[k];if(!dishVisible(k)||k===except||lift(k))continue
  const a=dishScale(k),dx=abs(p.x-x),dy=y-p.y
  if(p.where==='sink'&&y<158)continue
  if(dx>round(20*a)+2||dy<-(p.food?25:9)*a-2||dy>10*a+2)continue
  let score=dx+abs(dy)*1.15
  if(score<d){closest=k;d=score}
 }
 return closest
}
function basinDish(){return dishes.find(k=>g[k].where==='sink')}
// Only pressing the faucet opens the valve. The bowl is a drop target.
function tapControl(x,y){
 // The original curved metal spout and its base, with a little touch padding.
 // End above the rim of the inserted glass, and above either plate.
 if(y<=149&&dist(x,y,157,148)<=11.5)return true
 if(x>=146&&x<=156&&y>=145&&y<=161)return true
 return x>=158&&x<=168&&y>=144&&y<=(g.tumbler.sink?151:155)
}
function inBasin(x,y){
 const [u,v]=plane(x,y,46)
 return u>=67&&u<=102&&v>=10&&v<=32||abs(x-163)<11&&y>139&&y<=171
}
const FILL_TIME=950
function waterline(){
 if(g.tumbler.full)return 1
 return room.filling?cap((t-room.filling)/FILL_TIME):0
}
function returnGlass(){
 if(room.filling)faucet(false)
 g.tumbler.sink=false;dropLayout('glass')
 if(carry==='glass')carry=null
}
function clearSink(forKey){
 const k=basinDish()
 if(g.rinsing&&forKey!=='puddle')return false
 if(k&&k!==forKey){
  const p=g[k]
  if(p.dirty&&forKey!=='puddle')return false
  const spot=moveSpot(k,153,258,{used:true})
  if(!spot)return false
  dockDish(p,'room',spot[0],spot[1]);p.surface=spot[2]
 }
 if(forKey!=='glass'&&g.tumbler.sink){
  returnGlass()
  putHere('glass',150,263,{used:true})
 }
 if(room.tap)faucet(false)
 return true
}
function wateredPot(x,y){
 let [a,b]=g.layout.potted||[146,384]
 if(abs(x-a)<=18&&y>=b-36&&y<=b+6)return ['herb',a,b]
 const [u,v]=loc('flowers');if(abs(x-u)<=17&&y>=v-40&&y<=v+6)return ['daisy',u,v]
 return null
}
function glassDrop(x,y,onPet,target){
 carry=null
 const cup=g.tumbler
 const plant=cup.full&&wateredPot(x,y)
 if(plant){
  const [which,a,b]=plant
  if(cup.sink&&room.tap)faucet(false)
  cup.sink=false;cup.full=false
  if(which==='herb')room.lastHerb=t
  else room.lastDaisy=t
  // A full tumbler gives one drink. The empty glass remains in reach.
  let done=false
  const prefer=a<230?1:-1
  for(const [dx,dy] of [[prefer*28,2],[prefer*35,6],[-prefer*31,1],[0,-23]]){
   const p=moveSpot('glass',a+dx,b+dy,{used:true})
   if(!p||p[2]!=='floor'||abs(p[0]-a)<24&&abs(p[1]-b)<23||
      !pet.hidden&&live()&&abs(pet.x-p[0])<29&&abs(pet.y-p[1])<24)continue
   flatLayout('glass',...p);done=true;break
  }
  if(!done)parkBy('glass',a,b)
  sound('pour')
 }else if(inBasin(x,y)||tapControl(x,y)){
  if(!clearSink('glass')){sound('tap');return}
  dropLayout('glass');cup.sink=true
  sound('dish')
 }else if(onPet&&cup.full&&live()&&!pet.hidden&&!away&&!g.heatAt&&!g.refuses){
  if(cup.sink&&room.tap)faucet(false)
  cup.sink=cup.full=false
  parkBy('glass',pet.x,pet.y)
  mouth('water',false);return
 }else if(onPet){
  if(cup.sink)faucet(false)
  cup.sink=false;parkBy('glass',pet.x,pet.y);sound('tap')
 }else if(abs(x-142)<=13&&abs(y-114)<=15){
  returnGlass();sound('dish')
 }else{
  const spot=moveSpot('glass',x,y,{target})
  if(spot){
   if(cup.sink&&room.tap)faucet(false)
   cup.sink=false;flatLayout('glass',...spot);sound('dish')
  }else sound('tap')
 }
 save(g)
}
function faucet(on){
 room.tap=on;room.rinse=0;room.rinseKey=null;room.filling=0;room.unmaking=0;
 if(!on){stopSound('tapWater');return}
 flowSound('tapWater',2450)
 const k=basinDish()
 if(g.stage==='gone'&&g.rinsing)room.unmaking=t||1
 else if(k&&g[k].dirty){room.rinseKey=k;room.rinse=t||1}
 else if(g.tumbler.sink&&!g.tumbler.full)room.filling=t||1
}
function flush(){
 if(g.stage!=='gone'||!g.rinsing||!room.tap)return;
 const lightDial=g.lightDial;g=newCup(g);if(lightDial!=null)g.lightDial=lightDial;room.cab=-1;g.dishDrawerOpen=false;room.drawer=false;g.pillowInside=false;room.rinse=0;room.mealMove=false;room.mealAt=0;
 stopActivity();faucet(false);wash(false);hot(false);drag=carry=null;pet.lines=0;pet.smile=0;pet.hidden=false;
 burst=[];show('');pouring=-5000;save(g);sound('chime');flare(164,164,'bubble',9);flare(107,186,'twinkle',6)
}
function checkWaterTarget(){
 if(room.filling&&(!g.tumbler.sink||g.tumbler.full)||
    room.rinse&&(basinDish()!==room.rinseKey||!g[room.rinseKey]?.dirty))faucet(false)
}
function sinkTap(){
 if(room.tap){faucet(false);sound('tap');return}
 faucet(true);sound('plop')
}
function dishDrop(which,x,y,onPet,target){
 const p=g[which]
 if(!dishVisible(which))return
 carry=null
 const from=p.where
 if(onPet&&p.food&&live()&&!g.heatAt){
  const loc=moveSpot(which,pet.x,pet.y,{beside:true})
  if(loc){dockDish(p,'room',loc[0],loc[1]);p.surface=loc[2]}
  eatPlate(which);return
 }
 if((inBasin(x,y)||tapControl(x,y))&&!p.food&&!g.rinsing){
  if(!clearSink(which)){sound('tap');return}
  dockDish(p,'sink')
  sound('dish')
 }else if(target==='cab'&&!p.food&&!p.dirty){
  if(from==='sink')faucet(false)
  dockDish(p,'drawer');room.cab=3;g.dishDrawerOpen=true;sound('dish')
 }else{
  const spot=moveSpot(which,x,y,{target})
  if(!spot){sound('tap');return}
  if(from==='sink')faucet(false)
  dockDish(p,'room',spot[0],spot[1]);p.surface=spot[2]
  if(p.food)room.mealAt=t+2000
  sound('dish')
 }
 room.mealMove=false
 save(g)
}
function cook(k){
 const a=kind(k),raw=uncut[a]||a
 if(!edible(k)||!panMenu[raw]||g.pan||g.layout.pan||g.heatAt||!live())return false
 g.pan=getFood(k);g.fry=now+(uncut[a]?2800:recipeTime.fry);hot(true);room.steam=t;save(g);return true
}
function bake(k){
 const raw=kind(k)
 if(!edible(k)||!ovenMenu[uncut[raw]||raw]||g.oven||!live())return false
 const ingredient=getFood(k)
 g.oven=uncut[ingredient]||ingredient;g.bake=now+recipeTime.bake;g.ovenOpen=false;carry=null;sound('shut');save(g);return true
}
function ovenTap(){
 g.ovenOpen=!g.ovenOpen
 if(g.bake>0)g.bake=-max(1,g.bake-now)
 else if(g.bake<0&&!g.ovenOpen)g.bake=now-g.bake
 sound(g.ovenOpen?'open':'shut');save(g)
}
function stoveTap(){
 if(g.heatAt){panOff();sound('tap');return}
 if(g.fry>0){g.fry=-max(1,g.fry-now);hot(false)}
 else if(g.fry<0){g.fry=now-g.fry;hot(true)}
 else if(!g.pan)hot(!room.stove)
 sound('tap');save(g)
}
function cartonDock(k,x,y){
 if(kind(k)!=='egg'||!live()||!rackHit(x,y))return false
 const holes=eggs.filter(q=>q===k||!g.stock[q]||g.layout[q])
 if(!holes.length)return false
 function delta(q){const [a,b]=eggSpot(eggs.indexOf(q));return dist(a,b-4,x,y)}
 const q=holes.sort((a,b)=>delta(a)-delta(b))[0]
 if(k===q)dropLayout(k)
 else if(eggs.includes(k)){
  // Reassign the displaced slot without teleporting another loose egg.
  g.stock[k]=g.stock[q]||null
  if(g.layout[q])flatLayout(k,...g.layout[q],zoneOf(q))
  else dropLayout(k)
 }else{
  // Yesterday's loose eggs have their own IDs. Preserve an occupied surface.
  if(g.layout[q]&&g.stock[q])parcel(g,g.stock[q],...g.layout[q],zoneOf(q))
  getFood(k)
 }
 g.stock[q]='egg';dropLayout(q);carry=null;room.docked=q;room.dockedAt=t
 sound('dish');save(g);return true
}
