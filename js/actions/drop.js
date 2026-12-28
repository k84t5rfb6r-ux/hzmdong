// 松手时：把拿着的东西放下
'use strict'
// A serving stays in its own dish until an accepted drop. The transient
// grip is never saved as a loose item, even if a drag is interrupted.
function fromDish(k){return k==='serving1'?'plate':k==='serving2'?'plate2':''}
function servingKey(dish){return dish==='plate'?'serving1':'serving2'}
function dishGrip(k,x,y){
 if(!isDish(k)||!g[k].food)return k
 const p=g[k],z=dishScale(k),dx=abs(x-p.x),dy=y-p.y
 // Reserve a rim at the sides and across the near edge, even in the drawer.
 const center=dx<=round(13.5*z)&&dy>=-round(9*z)&&dy<=round(5*z)
 return center?servingKey(k):k
}
function pauseServing(k){
 const source=fromDish(k)
 if(!source)return
 if(room.mealMove===source){stopActivity();pet.move=null;pet.arc=0;pet.at='rest'}
}
function kind(k){
 if(fromDish(k))return g[fromDish(k)].food
 if(Object.prototype.hasOwnProperty.call(g.foods,k))return g.foods[k]
 if(baskets.includes(k))return g.stock[k]
 if(k==='fried')return g.fry===0?g.pan:''
 if(k==='baked')return g.bake===0?g.oven:''
 return k
}
// Surface coordinates are on the same drawing grid as the room.
function putDown(k,x,y,fly=false,gesture=null){
 if(fixedProps.includes(k))return
 if(k==='pillow'){
  const next=pillowTarget(x,y,gesture)
  if(next!==g.pillowInside){g.pillowInside=next;sound('rustle');save(g)}
  return
 }
 const pair=exchangeAt(k,x,y)
 if(pair){swapPair(pair);return}
 if((k==='lamp'||k==='radio')&&!stowed('radio')&&overPair(k,x,y)){sound('tap');return}
 if(isDecor(k)){dropDecor(k,x,y);return}
 if(pocket(k,x,y))return
 const over=hit(x,y),target=hit(x,y,true),lit=live()&&!away&&!pet.hidden
 const onPet=lit&&!deskAt(x,y,1)&&dist(x,y,pet.x,pet.y-13)<(k==='pan'?29:23)
 if(k==='ball'){
  if(!onPet&&rearGap(x,y)){
   const dest=besideNest('ball')
   if(dest){room.volley=null;room.ballRest=t+85000;flatLayout(k,...dest);sound('tap');save(g)}
   return
  }
  if(y<110||abs(x-232)*.5+abs(y-309)>172){sound('tap');return}
  if(!onPet&&(deskAt(x,y,4)||bySeat(x,y)||onBoard(x,y)||inNest(x,y)||isBench(x,y)||!fly||gesture&&t-gesture.pt>85)){
   const spot=moveSpot(k,x,y,{target})
   if(spot){room.volley=null;room.ballRest=t+85000;flatLayout(k,...spot);sound('tap');save(g)}
   return
  }
  dropBall(x,y,fly,gesture);return
 }
 if(k==='puddle'){
  if(g.stage!=='gone')return
  carry=null
  if(inBasin(x,y)){
   if(!clearSink(k))return
   g.rinsing=true;g.drop=[163,163];faucet(false);sound('plop')
  }else{
   const spot=moveSpot(k,x,y,{target})
   if(spot){g.rinsing=false;g.drop=spot.slice(0,2);room.unmaking=0;sound('tap')}
  }
  save(g);return
 }
 if(k==='glass'){glassDrop(x,y,onPet,target);return}
 if(isDish(k)){dishDrop(k,x,y,onPet,target);return}
 if(k==='pet'){
  if(!live())return
  if(g.refuses&&tuckedIn())wake()
  if(g.refuses){runOff();return}
  if(g.heatAt)panOff()
  if(isDish(over)&&g[over].food){
   let p=g[over]
   if(p.surface==='desk')moveHome('chair',...place('chair'))
   else moveHome('rest',...clampBall(x+30,max(y+8,260)))
   eatPlate(over);return
  }
  if(['pan','skillet'].includes(target)&&!g.pan&&!g.layout.pan){if(listening())pet.at='rest';if(!bothered())onPan();return}
  if(rearGap(x,y)&&target!=='pillow'&&target!=='letter'){
   const p=besideNest('pet');if(p)moveHome('rest',p[0],p[1])
   return
  }
  let destination=['tub','duck','shower'].includes(target)?'bath':['bed','pillow','letter'].includes(target)?'sleep':
   target==='chair'?'listen':target==='sketch'?'draw':target==='fridge'&&!ill(g,now)?'fridge':['rug','floor','porch','flowers','ball','mat'].includes(target)?'rest':''
  if(destination){
   if(dist(pet.x,pet.y-12,x,y)>8&&bothered())return
   if(destination==='rest'){
    const pos=moveSpot('pet',x,y,{target})
    if(pos?.[2]==='floor'){x=pos[0];y=pos[1]}
    else if(target==='floor'||target==='porch')return
   }
   moveHome(destination,x,y)
  }else sound('tap')
  return
 }
 if(k==='paper'){openPaper();return}
 if(k==='letter'){if(availableLetter()){show('seal');sound('rustle')}return}
 if(edible(k)){
  if(!kind(k)||cartonDock(k,x,y))return
  const dish=dishAt(x,y)
  if(dish&&serve(k,dish))return
  // An occupied or original plate cannot accept a second portion.
  if(dish&&fromDish(k)){room.mealAt=t+3000;return}
  if(onPet&&!dish&&!boardFace(x,y)){feed(k);return}
  if(['skillet','pan','oven'].includes(target)){
   const ok=target==='oven'?bake(k):cook(k)
   if(ok)return
  }
  if(target==='fridge'&&baskets.includes(k)&&y>166){dropLayout(k);carry=null;sound('dish');save(g);return}
  let spot=moveSpot(k,x,y,{target})
  if(spot){
   if(fromDish(k)||['fried','baked'].includes(k))parcel(g,getFood(k),...spot)
   else flatLayout(k,...spot)
  }
  if(!spot&&fromDish(k))room.mealAt=t+3000
  carry=null;sound(spot?'plop':'tap');save(g);return
 }
 if(!loose.includes(k))return
 carry=null
 if(k==='knife'&&!hookHit(x,y,4)&&cutAt(x,y))return
 if(manualHome(k,x,y,target)){
  if(k==='knife')clearPricks(g)
  dropLayout(k)
  sound('shut');save(g);return
 }
 if(onPet){
  if(k==='knife'){
   parkBy(k,pet.x,pet.y);poke(g,now,[round(pet.x),round(pet.y)])
   if(g.stage==='gone'){endLife();return}
   sulk();flare(pet.x,pet.y-23,'steam',3);save(g);return
  }
  if(k==='cloth'||k==='coral'){
   if(pet.at==='bath'&&room.wet)wash(false)
   g.soaked=false;room.dry=t+1080;room.fabric=k
   if(!listening()&&!ill(g,now)&&!tuckedIn())happy(false)
   parkBy(k,pet.x,pet.y)
   flare(pet.x,pet.y-13,'twinkle',4);sound('rustle');save(g);return
  }
  if(k==='duck'){parkBy(k,pet.x,pet.y);sound('plop');if(!g.refuses&&!listening()&&!tuckedIn())happy();save(g);return}
  if(fly&&['radio','potted'].includes(k)){parkBy(k,pet.x,pet.y);spill(pet.x,pet.y);return}
 }

 putHere(k,x,y,{target})
 save(g);sound('tap')
}
