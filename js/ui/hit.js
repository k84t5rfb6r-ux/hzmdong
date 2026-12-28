// 点到了什么：把坐标换算成物件名
'use strict'
function carryPoint(){
 if(fromDish(carry))return pointOf(fromDish(carry))
 if(eggs.includes(carry))return g.layout[carry]||eggSpot(eggs.indexOf(carry))
 if(carry==='baked')return [241,188]
 if(shelfKeys.includes(carry)&&!g.layout[carry])return [148,239]
 if(carry==='puddle')return dropPoint()
 if(isDish(carry))return pointOf(carry)
 if(carry==='glass')return g.layout.glass||glassSpot(g.tumbler.sink)
 if(carry&&g.layout[carry])return g.layout[carry]
 if(carry==='cloth')return [-33,220]
 if(carry==='coral')return [-48,227]
 return ({solid:[147,231],liquid:[154,233],fried:HOB,knife:[HOOK[0],HOOK[1]+31],pan:HOB})[carry]||[227,242]
}
function rect(x,y,a,b,c,d){return x>=a&&x<=c&&y>=b&&y<=d}
function hit(x,y,ignore=false){
 const near=(a,b,c,d=c)=>abs(x-a)<=c&&abs(y-b)<=d;
 if(panel==='fridge'){
 if(g.stage==='start'){
 if(near(...(g.tray?[215,310]:[176,118]),44,30)||g.elapsed>=CHILL&&near(176,99,49,37))return 'tray';
 if(near(...(g.cup?[94,306]:[174,184]),30,35))return 'cup'
 }else if(live()){
 if(pet.hidden&&near(173,111,44,39))return 'peek'
 for(const [key,a,b] of fridgeSlots)if(g.stock[key]&&!g.layout[key]&&near(a,b-16,24,23))return key
 }
 if(x>268||x<65||y<37||y>360)return 'door';
 return 'inside'
 }
 if(panel==='paper')return near(382,83,21)?'close':near(117,324,21)?'undo':near(232,324,27,23)?'send':rect(x,y,92,101,370,278)?'draw':'outside'
 if(panel)return panel;
 if(!ignore&&onDial(x,y))return 'dial'
 if(!ignore){
  if(g.stage==='gone'&&g.rinsing&&near(161,155,23,21))return 'sink'
  if(g.stage==='gone'&&!g.rinsing&&near(...dropPoint(),33,15)&&!(carry==='puddle'&&inBasin(x,y)))return 'puddle'
  if(tapControl(x,y))return 'sink'
  const found=storedAt(x,y);if(found)return found
  const dk=dishAt(x,y)
  const glass=g.layout.glass
  if(glass&&!stowed('glass')&&!lift('glass')&&near(glass[0],glass[1]-10,8,11)&&(!dk||glass[1]>g[dk].y||y<g[dk].y-8))return 'glass'
  if(dk&&!(zoneOf(dk)==='counter'&&panArea(x,y)&&y<=131&&!isHeld('pan')))return dk
  const [bx,by]=ballPos()
  if(near(bx,by-7-ballHeight(),13,13)&&!(drag?.k==='ball'&&drag.moved))return 'ball'
  if(g.angle>=2&&onChairRail(x,y))return 'chair'
  if(live()&&!away&&!pet.hidden&&near(pet.x,pet.y-14-(pet.move?pet.arc||0:0),22,20)){
   if(live()&&g.lastNote<calendarKey(now)&&room.drawer&&near(354,245,16,9)&&!listening())return 'paper'
   return 'pet'
  }
  if(carry==='glass'&&inBasin(x,y)&&!g.tumbler.sink)return 'sink'
  if(!isHeld('glass')&&!g.tumbler.sink&&near(142,113,13,15))return 'glass'
  if(!isHeld('glass')&&g.tumbler.sink&&near(164,162,11,10))return 'glass'
  if(carry){
   let [a,b]=carryPoint()
   if(carry==='knife'&&g.layout.knife){
    if(abs(x-a)<17&&abs(y-b+(x-a)*.43)<5)return carry
   }else if(near(a,b-12,15,14))return carry
  }
  const keys=Object.keys(g.layout).filter(k=>!stowed(k)&&k!=='ball'&&!lift(k)&&!(k===room.fabric&&room.dry>t||reading(k))).sort((a,b)=>g.layout[b][1]-g.layout[a][1])
  if(zoneOf('knife')==='edge'&&g.layout.knife&&!lift('knife')){
   const [kx,ky]=g.layout.knife
   if(abs(x-kx)<17&&abs(y-ky+(x-kx)*.46)<6)return 'knife'
  }
  for(const k of keys){
   const [a,b]=g.layout[k]
   if(k==='knife'){if(abs(x-a)<17&&abs(y-b+(x-a)*.43)<6)return k;continue}
   if(k==='pan'){if(near(a,b-4,17,13)||panGrip(x,y,a,b-3))return k;continue}
   const r=widthFor(k,zoneOf(k))
   if(near(a,b-8,r+2,edible(k)?13:16))return k
  }
 }
 const furniture=decorHit(x,y,ignore)
 if(furniture)return furniture
 if(g.study&&!ignore){let b=clockBounds(screenScale);if(rect(x,y,b.left,b.top,b.left+b.width,b.top+b.height+4))return 'timer'}
 if(near(469,185,19,19))return 'calendar'
 if(near(507,196,16,19))return 'picture'
 if(near(...WALL_CLOCK,20))return 'clock'

 if(near(speakerHome[0],speakerHome[1]-10,16,15)&&!isHeld('radio'))return 'radio'
 if(g.pillowInside&&availableLetter()&&near(...pillowSpot(false),15,10))return 'letter'
 if(near(...pillowSpot(g.pillowInside),23,13))return 'pillow'
 if(g.furn.bed&&inNest(x,y))return 'bed'
 if(live()&&g.lastNote<calendarKey(now)&&room.drawer&&near(354,245,21,10)&&!ignore)return 'paper'

 const [cx,cy]=place('chair')
 if(onChairRail(x,y)||(ignore&&bySeat(x,y))||near(cx,cy+14,24,10)||abs(x-cx)+2*abs(y-cy)<26)return 'chair'
 if(deskAt(x,y,1)&&ignore)return 'desk'
 if(near(364,242,31,14)||near(392,251,17,16))return 'drawer'
 if(near(375,201,5,13))return 'pen'
 if(near(363,191,13,14)){
  const i=cap(round((x-354)/5),0,3),q=shelfBooks[i]
  if(!isHeld(q)&&!reading(q))return q
  return 'books'
 }
 if(bySeat(x,y))return 'chair'
 if(deskAt(x,y,1))return 'desk'
 if(inNest(x,y))return 'bed'
 if(near(-33,207,8,18)&&!isHeld('cloth'))return 'cloth'
 if(near(-48,214,8,18)&&!isHeld('coral'))return 'coral'
 if(near(6,194,18,13))return 'soap'
 if(near(...off('tub',77,297),12,10)&&!isHeld('duck'))return 'duck'
 if(near(...off('tub',41,231),17,15)||near(...off('tub',17,257),15,12)||near(...off('tub',18,236),9,22))return 'shower'
 if(!g.furn.tub&&(near(53,288,51,28)||near(67,320,30,17)))return 'tub'
 if(live()){
  const a=eggs.map((k,i)=>{let [u,v]=eggSpot(i);return [k,dist(x,y,u,v-6)]}).filter(([k,d])=>g.stock[k]&&!g.layout[k]&&d<13).sort((a,b)=>a[1]-b[1])
  if(a.length)return a[0][0]
 }
 if(near(146,372,20,18)&&!isHeld('potted'))return 'potted'
 if(near(94,198,46,50)||near(82,250,40,20))return 'fridge'
 if(hookHit(x,y,1)&&!isHeld('knife'))return 'knife'
 if(!isHeld('pan')&&panGrip(x,y))return !ignore&&(g.pan||g.heatAt)?'cooking':'pan'
 if(panArea(x,y)){
  if(isHeld('pan')&&ignore&&drag?.k!=='pan'||g.layout.pan)return 'stove'
  if(ignore)return 'pan'
  if(g.pan)return g.fry?'cooking':'fried'
  return 'skillet'
 }
 if(boardFace(x,y))return 'board'
 if(inBasin(x,y))return ignore||carry?'sink':'basin'
 if(isBench(x,y,1)&&x>140)return 'counter'
 const faceY=y+x*.5
 if(x>=209&&x<=268&&faceY>=278&&faceY<=312||g.ovenOpen&&near(247,199,27,13)){
  if(ignore)return 'oven'
  if(g.oven&&g.ovenOpen&&!g.bake)return 'baked'
  return 'oven'
 }
 if(x>=139&&x<=209&&faceY>=278&&faceY<=313||room.cab===3&&x>=140&&x<=243&&faceY>=310&&faceY<=352&&y-x*.5<=169&&y-x*.5>=94)return 'cab'
 if(near(142,114,13,15))return 'coaster'
 if(near(146,110,19,24)||near(122,136,28,11))return 'shelf'
 if(x>=344&&x<=453&&y>=81+(x-344)*.5&&y<=164+(x-344)*.5)return 'window'
 if(near(109,101,61,21)||near(60,121,22,16))return 'lights'

 if(near(343,342,9,15))return 'chime'

 for(const k of mats){
  const [a,b]=loc(k),[w,h]=foot[k]
  if(((x-a)/w)**2+((y-b)/h)**2<=.8)return k
 }
 if(abs(x-232)*.5+abs(y-309)<150)return 'floor'
 return ''
}
const loose=['knife','radio','duck','ball','potted','cloth','coral'];
const supplies=[...baskets,'fried','baked'];
function movable(k){return k==='pillow'||isDecor(k)||loose.includes(k)||edible(k)||isDish(k)||['cup','tray','pet','glass','plate','puddle','paper','peek','letter'].includes(k)}
function point(ev){
 let b=(panel?paperView:canvas).getBoundingClientRect()
 return panel?[round(464*(ev.clientX-b.left)/b.width),round(400*(ev.clientY-b.top)/b.height)]:[round(W*(ev.clientX-b.left)/b.width)-100,round(H*(ev.clientY-b.top)/b.height)-8]
}
