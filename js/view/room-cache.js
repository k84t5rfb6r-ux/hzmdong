// 房间背景的缓存。大部分画面在两帧之间没有变化，只重画变了的部分
'use strict'
// Floor and walls never change. The background adds everything behind the
// movable objects and is redrawn only when backgroundKey() changes.
const shell=new Uint32Array(W*H),background=new Uint32Array(W*H)
let shellReady=false,backgroundDrawn=''
function drawShell(){
 if(shellReady){world.set(shell);return}
 world.fill(0);floorboards();walls()
 shell.set(world);shellReady=true
}
// Every value the background art reads. Returns '' while something in it
// moves on every frame. New state used by that art must be added here.
function backgroundKey(s,t,ms,days,sun){
 if(s.wiggle||s.tap||s.hot||s.pan==='egg')return ''
 const curtain=s.curtain??(s.blind?1:0)
 let inside=''
 if(s.cab===3){
  if(g.music&&stowed('radio'))return ''
  inside=JSON.stringify([g.tumbler.full,
   stowable.map(k=>stowed(k)&&!lift(k)&&!reading(k)&&g.layout[k]),
   dishes.map(k=>g[k].where==='drawer'&&!lift(k)&&[g[k],lift(servingKey(k))])])
 }
 return [round(t/1000)%180,round((1-curtain)*1.5*sin(t/1800)),curtain,sun.night,sun.even,sun.knob,sun.auto,
  drag?.k==='dial'&&!panel,floor(ms/1000),s.ring,days,s.cal,s.picture,s.lamp,
  s.glassOnShelf,s.glassLevel,s.noKnife,s.cab,s.noPan,s.pan,
  s.ovenOpen,s.bake>0,s.oven,s.bakedHeld,s.chill,s.soap,s.noCloth,s.noCoral,
  s.drawer,s.paperAvailable,s.booksGone,s.chair,s.angle,inside].join('|')
}
function drawBackground(s,t,ms,days,inside,sun){
 const key=backgroundKey(s,t,ms,days,sun)
 if(key&&key===backgroundDrawn){world.set(background);return}
 drawShell()
 around(105,52,()=>{windowView(s,t,sun.night,sun.even);picture(s.picture);calendar(days,s.cal)})
 finishings(s,t);clock(ms,s.ring);drawDial(sun)
 T(8,5,132,38,0,'ddab78')
 T(13,42,53,4,0,'d5a174')
 L([14,43,0],[65,43,0],'b47c51')
 shelf(s,t);kitchen(s,t,inside);wallKnife(s)
 // Solid wall posts always cover the floor shadow, including with the door open.
 around(11,5,()=>divider(t))
 refrigerator(s,t);washroom(s,t)
 balcony(s,t,ms)
 for(const k of mats)furnitureArt(k,...loc(k,s),s,t)
 around(105,52,()=>{desk(s,t);chair(s)})
 if(key)background.set(world)
 backgroundDrawn=key
}
