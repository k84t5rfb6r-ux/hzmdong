// 存档：新建、读取、迁移旧版本、写回 localStorage
'use strict'
function fresh(){
 return house({stage:'start',hue:Math.floor(Math.random()*jellyPalettes.length),tray:false,cup:false,filled:false,elapsed:0,since:0,
 day:0,stock:{},pan:'',fry:0,meal:0,drink:0,bath:0,ill:0,until:0,death:0,sleepAt:0,wakeAt:0,
 layout:{},dishDrawerOpen:false,letters:[],outbox:[],lastReplyDay:0,paper:null,lastNote:0,blind:false,music:true,lamp:true,picture:0,chair:false,gender:null,name:''})
}
function restoreFittings(g){
 // 2.10 stored anchors in screen pixels. The two dishes have separate positions.
 const bed=g.furn.bed, tub=g.furn.tub
 if(bed||tub||g.furn.rack||g.furn.mat||g.chair)restoredHomes.add(g)
 if(shelfBooks.some(k=>g.layout[k])||g.layout.pillow||typeof g.pillowInside!=='boolean')restoredShelf.add(g)
 g.pillowInside=g.pillowInside===true
 delete g.layout.pillow;delete g.surfaces.pillow
 if(bed){
  const dx=450-bed[0],dy=298-bed[1]
  for(const [key,p] of Object.entries(g.layout)){
   if(g.surfaces[key]==='nest'){p[0]+=dx;p[1]+=dy}
  }
  for(const key of dishes){
   const dish=g[key]
   if(dish?.where==='room'&&dish.surface==='nest'){dish.x+=dx;dish.y+=dy}
  }
 }
 if(Array.isArray(g.illPos)){
  const [x,y]=g.illPos
  if(bed&&Math.hypot(x-bed[0],y-bed[1])<36)g.illPos=[445,308]
  else if(tub&&Math.hypot(x-tub[0],y-tub[1])<30)g.illPos=[53,289]
 }
 if(g.chair){
  for(const [key,p] of Object.entries(g.layout))if(g.surfaces[key]==='chair')g.layout[key]=seatCenter(false)
  for(const key of dishes)if(g[key]?.surface==='chair')[g[key].x,g[key].y]=seatCenter(false)
 }
 g.chair=false
 for(const key of Object.keys(g.furn))if(!portableProps.includes(key))delete g.furn[key]
 for(const key of fixedProps){delete g.layout[key];delete g.surfaces[key]}
}
function pantry(g){
 g.surfaces??={};g.foods??={};g.nextFood??=0
 if(!g.furn||typeof g.furn!=='object'||Array.isArray(g.furn))g.furn={}
 for(const [key,p] of Object.entries(g.furn)){
  if(!Array.isArray(p)||p.length!==3||!Number.isInteger(p[0])||!Number.isInteger(p[1])||
   p[0]<-70||p[0]>529||p[1]<102||p[1]>456||!['floor','desk','top','counter'].includes(p[2])&&
   !(key==='lamp'&&p[2]==='stand'&&p[0]===446&&p[1]===244))delete g.furn[key]
 }
 g.angle=(g.angle|0)&3
 restoreFittings(g)
 if(!Number.isInteger(g.hue)||g.hue<0||g.hue>=jellyPalettes.length)g.hue=0
 g.extra??={};g.oven??='';g.bake??=0;g.ovenOpen??=false;g.scribble??=null
 g.soaked??=false;g.canvas??={progress:0}
 if(g.canvas.subject==='kettle')g.canvas.subject='board'
 if(!g.kitchen22){
  if(g.stage==='live'){
   const batch=harvest()
   // Move legacy stock to its own shelf, including a piece left out in the room.
   const previous=g.stock.solid,onFloor=g.layout.solid
   delete g.layout.solid
   if(g.pan==='fried')g.fry=0
   if(!g.pan&&previous){
    const slot={egg:'egg2',apple:'fruit',pear:'fruit',toast:'loaf'}[previous]
    if(slot){
     if(onFloor)g.layout[slot]=onFloor
     if(slot!=='egg2')batch[slot]=previous
    }
   }
   if(g.stock.liquid)batch.liquid=g.stock.liquid
   g.stock={...batch,egg0:'egg',egg1:'egg',egg2:'egg'}
   if(g.pan==='egg'&&!g.fry)g.fry=-4200
   if(g.paper&&!hasInk(g.paper.strokes||[])){
    const day=g.paper.day
    g.letters=g.letters.filter(l=>{let d=new Date(l.wake);d.setDate(d.getDate()-1);return calendarKey(d.getTime())!==day})
    if(g.lastNote===day)g.lastNote=0
    g.paper=null
   }
  }
  delete g.blocks;delete g.layout.blocks;g.canvas={progress:0}
  g.favorites=g.favorites.filter(k=>['read','toy','draw'].includes(k))
  g.kitchen22=true
 }
}
// Returns null when the text is damaged or is not one of our rooms.
function parseHouse(raw){
 try{
  const g=JSON.parse(raw)
  return ['start','name','live','gone'].includes(g?.stage)?house(g):null
 }catch{return null}
}
function stored(){
 for(const key of [SLOT,LEGACY_SLOT]){
  let raw;try{raw=localStorage.getItem(key)}catch{return null}
  const g=raw?parseHouse(raw):null
  if(g)return g
 }
 return null
}
function initial(){
 return stored()||fresh()
}
function save(g){
 let raw=JSON.stringify(g);
 try{
  // A damaged save must not stop every later save.
  let p=null;try{p=JSON.parse(localStorage.getItem(SLOT))}catch{}
  if(p&&((p.generation||0)>(g.generation||0)||((p.generation||0)===(g.generation||0)&&p.stage==='gone'&&g.stage!=='gone')))return
  localStorage.setItem(SLOT,raw)
 }catch{}
}

// Keep the old storage key so a first-generation puddle can still be carried.
function dockDish(p,where,x,y){
 const loc=where==='drawer'?(p.slot===1?SECOND_POS:SHELF_POS):where==='sink'?SINK_POS:[Math.round(x),Math.round(y)]
 p.where=where;[p.x,p.y]=loc;delete p.surface
}
function initDishes(g){
 const p=g.plate??={food:'',dirty:false,served:0}
 if(!p.where){
  // Retire the old automatic table location without losing meals or wash state.
  const vanishedTable=p.x===199&&p.y===232
  const where=p.sink||vanishedTable&&p.dirty?'sink':p.out&&!vanishedTable?'room':'drawer'
  dockDish(p,where,p.x,p.y)
 }
 delete p.out;delete p.sink
 p.slot=0
 const q=g.plate2??={where:'drawer',food:'',dirty:false,served:0}
 q.slot=1
 if(q.where==='drawer'||q.where==='sink'&&p.where==='sink')dockDish(q,'drawer')
 delete g.layout.plate;delete g.layout.plate2
}

function house(g){
 if(g.house!==2){
  for(const [k,p] of Object.entries(g.layout||{})){
   if(p[0]>242&&p[1]<288){p[0]+=105;p[1]+=52}
  }
  if(g.stage==='gone'&&!g.drop)g.drop=[240,270]
  g.house=2
 }
 g.favorites??=[];g.moves??=[];g.refuses??=false;g.generation??=0;
 // Counts from older rooms have no reliable time, so they start clean.
 if(!Number.isInteger(g.pricks)||g.pricks<=0||!Number.isFinite(g.lastPrickAt))clearPricks(g)
 initDishes(g);pantry(g)
 g.lastReplyDay??=0
 g.letters??=[]
 if(!Array.isArray(g.outbox)){
  // Keep unread mail in older rooms. Convert undelivered 2.6 letters
  // only once, so a scheduled sunrise cannot deliver a second copy.
  g.outbox=[]
  const upgrade=Date.now()
  g.letters=g.letters.filter(l=>{
   if(l.wake<=upgrade){
    g.lastReplyDay=Math.max(g.lastReplyDay,calendarKey(l.wake))
    return true
   }
   const post=new Date(l.wake)
   post.setDate(post.getDate()-1);post.setHours(0,0,0,0)
   if(g.lastNote&&calendarKey(post.getTime())<=g.lastNote)
    g.outbox.push({sent:post.getTime(),id:l.id})
   return false
  })
  // Previous versions opened the drawer automatically on first run.
  if(dishes.every(k=>g[k].where==='drawer'))g.dishDrawerOpen=false
 }
 g.dishDrawerOpen??=false
 g.napUntil??=0;g.restedUntil??=0
 g.tumbler??={sink:false,full:false}
 if(g.rinsing||dishes.some(k=>g[k].where==='sink'))g.tumbler.sink=false
 if(g.tumbler.sink)delete g.layout.glass
 // The old fridge potion stays independent from the one reusable tumbler.
 delete g.layout.water;delete g.cover
 g.habits??={bare:0,played:g.born||0,good:0};
 g.study??=null;g.heatAt??=0;g.rinsing??=false
 if(g.plate.where==='drawer')dockDish(g.plate,'drawer')
 return g
}
function newCup(old){
 if(old.stage!=='gone'||!old.rinsing)return old;
 let g=house(fresh());g.generation=1+(old.generation||0)
 for(let k of ['music','blind','picture','lamp','chair','study','angle','furn'])g[k]=old[k]
 for(let k of ['radio','potted','ball','duck','cloth','coral','knife','glass'])if(old.layout[k]){
  g.layout[k]=old.layout[k];g.surfaces[k]=old.surfaces?.[k]||'floor'
 }
 return g
}
