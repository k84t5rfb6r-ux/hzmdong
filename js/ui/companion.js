// 带小冻出门：画中画、弹窗和页内小窗
'use strict'
// The room owns the pet and its clock. The companion has a separate render surface.
let trip=0,tearDown=null,dragMap=null
const miniKinds=['opening','pip','popup','inline']
function backHome(close=true){
 
 if(!away)return
 const prev=away,mini=windowPet
 
 ++trip;away=null;windowPet=null
 if(tearDown){tearDown();tearDown=null}
 
 if(close&&mini&&!mini.closed)try{mini.close()}catch{}
 if(live()){
  stopActivity();settle(ill(g,now)?'still':'rug',true,ill(g,now)?g.illPos:null)
  pet.nextAct=t+19000;pet.jump=0;pet.nextTalk=t+36000
  sound('plop')
 }
}
function canTravel(){
 return free()&&!g.refuses&&!pet.hidden&&!away&&!panel
}
function travelZone(x,y){
 if(panel||hit(x,y,true))return false
 const i=x+100,j=y+8
 if(i<0||i>=W||j<0||j>=H)return true
 const scene=dragMap||world
 // Ignore tiny gaps in the artwork, but accept the entire empty sky, even on a wide display.
 for(let v=max(0,j-2);v<=min(H-1,j+2);v++){
  for(let u=max(0,i-2);u<=min(W-1,i+2);u++)if(scene[u+v*W]>>>24>100)return false
 }
 return true
}
function miniName(win,c,root=win.document.body,embedded=false){
 const el=win.document.createElement('canvas')
 el.hidden=true
 el.style.cssText='position:fixed;pointer-events:none;image-rendering:auto'
 root.appendChild(el);if(embedded)el.style.position='absolute'
 let id=null,at=0,badge=null,blockClick=false,px=0,py=0
 function reset(){id=null;badge=null;el.hidden=true}
 function reveal(time){
  if(!badge&&id!==null&&time-at>=TAG_HOLD&&isNamed()){
   blockClick=true;badge={start:time,end:Infinity}
  }
 }
 c.addEventListener('pointerdown',e=>{
  if(e.button!==0||id!==null){reset();blockClick=true;return}
  reset();blockClick=false
  const r=c.getBoundingClientRect()
  let x=104*(e.clientX-r.left)/r.width,y=90*(e.clientY-r.top)/r.height
  if(x<22||x>82||y<12||y>70||!isNamed())return
  id=e.pointerId;at=win.performance.now();px=e.clientX;py=e.clientY
  c.setPointerCapture?.(id)
 })
 c.addEventListener('pointermove',e=>{
  if(e.pointerId===id&&!badge&&Math.hypot(e.clientX-px,e.clientY-py)>9){reset();blockClick=true}
 })
 c.addEventListener('pointerup',e=>{
  if(id!==e.pointerId)return
  let ms=win.performance.now();reveal(ms)
  if(badge)badge.end=ms+TAG_LINGER
  id=null
 })
 c.addEventListener('contextmenu',e=>e.preventDefault())
 c.addEventListener('pointercancel',reset);if(!embedded)win.addEventListener('blur',reset);else c.addEventListener('lostpointercapture',()=>{if(id!==null)reset()})
 c.addEventListener('click',()=>{if(!blockClick)backHome();blockClick=false})
 return ms=>{
  reveal(ms);if(!badge)return
  if(!isNamed()||ms>=badge.end){reset();return}
  const r=c.getBoundingClientRect()
  const w=embedded?root.offsetWidth:win.innerWidth,h=embedded?root.offsetHeight:win.innerHeight
  const u=cap(w/135,1.05,1.95)
  const y=embedded?r.top-root.getBoundingClientRect().top:r.top
  placeTag(el,w*.5,max(5+31*u,y+r.height*.23),u,w,h,ms,badge)
 }
}

function paintCompanion(win,c,root,sessionNo,embedded){
 const surface=new Uint32Array(W*94)
 const small=new ImageData(new Uint8ClampedArray(surface.buffer),W,94)
 const ctx=c.getContext('2d')
 const updateMiniTag=miniName(win,c,root,embedded)
 let next=0
 function frame(ms){
  if(sessionNo!==trip)return
  if(win.closed){backHome(false);return}
  if(ms>=next){
   next=ms+75;t=performance.now();now=Date.now();check()
   if(sessionNo!==trip)return
   const old=pixels,a=ox,b=oy
   try{
    pixels=surface;ox=oy=0;surface.fill(0)
    for(let j=0;j<90;j++)R(0,j,104,1,mix('c1e9f1','fff8d7',j/89))
   E(52,68,44,13,'ffce82','e6a672');E(52,68,41,11,'ffedae','fff7db')
   shadow(52,67,26,6,'b37044',.32)
   const phase=ms%12000
   jelly(52,66-(phase<700?round(9*abs(sin(phase*PI/350))):0),{hue:g.hue,blink:ms%3850<155,look:round(.8*sin(ms/1650)),mood:0,squash:.16*sin(ms/450),dirt:darkness(g,now),sick:ill(g,now)},1.72)
   const left=focusPhase(g,now)
   if(left.remaining){
    R(32,78,40,10,'fffbea')
    let color=left.mode==='break'?'2c836f':'af5540'
    showTime(left.remaining).split('').forEach((ch,j)=>{if(ch===':'){dot(52,81,color);dot(52,84,color)}else num(38+7*j,80,+ch,color,1)})
    }
    if(small.data&&small.data.buffer!==surface.buffer)small.data.set(new Uint8ClampedArray(surface.buffer))
    ctx.putImageData(small,0,0,0,0,104,90)
   }finally{pixels=old;ox=a;oy=b}
   updateMiniTag(ms)
  }
  if(sessionNo===trip)win.requestAnimationFrame(frame)
 }
 frame(win.performance.now())
}
function createMini(win,root,embedded,sessionNo){
 const c=win.document.createElement('canvas')
 c.width=104;c.height=90
 c.title='点一下回家 · 长按 5 秒看名字'
 c.style.cssText='display:block;position:relative;width:'+(embedded?'100%':'min(100vw,115vh,260px)')+';height:auto;image-rendering:pixelated;cursor:pointer;touch-action:none;-webkit-touch-callout:none'
 root.appendChild(c)
 paintCompanion(win,c,root,sessionNo,embedded)
}
function showSeparate(win,mode,sessionNo){
 if(!win||win===window||win.closed)throw Error('unavailable')
 if(sessionNo!==trip||!live()){win.close();return}
 try{
  if(mode==='popup')win.opener=null
  const doc=win.document
  doc.title='一颗小冻'
  doc.body.style.cssText='margin:0;height:100vh;display:grid;place-items:center;background:linear-gradient(#c1e9f1,#fff8d7);overflow:hidden'
  // Some browsers can only open a tab. Keep the companion small even then.
  if(win.innerWidth>400&&win.innerHeight>340){
   doc.body.style.background='#e4f4e9'
   const style=doc.createElement('style')
   style.textContent='@media (min-width:350px) and (min-height:300px){canvas:first-of-type{border:2px solid #946944;border-radius:18px;box-shadow:0 6px 0 #ab784b29,0 12px 30px #49362618}}'
   doc.head?.appendChild(style)
  }
  away=mode;windowPet=win
  win.addEventListener('pagehide',()=>{if(sessionNo===trip)backHome(false)},{once:true})
  win.addEventListener('keydown',e=>{
   if(sessionNo===trip&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&(e.key==='Escape'||e.key?.toLowerCase()==='d')){e.preventDefault();backHome()}
  })
  createMini(win,doc.body,false,sessionNo)
 }catch(e){
  if(sessionNo===trip)windowPet=null
  try{win.close()}catch{}
  throw e
 }
}
function inRoomMini(sessionNo){
 if(sessionNo!==trip)return
 if(!document.createElement||!document.body){backHome();return false}
 away='inline';windowPet=null
 const box=document.createElement('section'),bar=document.createElement('div')
 box.style.cssText='position:fixed;z-index:6;top:0;left:0;width:min(206px,83vw,83vh);border:2px solid #855939;border-radius:15px;box-shadow:0 5px 0 #8a5d4140,0 10px 22px #54372721;overflow:hidden;background:#fff5d9;touch-action:none'
 bar.style.cssText='display:flex;align-items:center;gap:6px;cursor:grab;padding:4px 6px 4px 10px;color:#875f40;font:bold 13px system-ui;line-height:1.2;touch-action:none;background:#fff1cb;border-bottom:1px solid #e2b883'
 const grip=document.createElement('span')
 grip.textContent='⠿ 小冻';grip.style.cssText='flex:1;white-space:nowrap;pointer-events:none'
 bar.appendChild(grip)
 function button(label,help,fn){
  const o=document.createElement('button')
  o.type='button';o.textContent=label;o.title=help;o.ariaLabel=help
  o.style.cssText='cursor:pointer;background:#fffaf0;border:1px solid #dbb891;border-radius:9px;color:#755031;font:600 12px system-ui;padding:4px 7px;white-space:nowrap;min-height:28px'
  o.addEventListener('click',fn);bar.appendChild(o);return o
 }
 const out=button('弹出小窗','尝试打开独立小窗',()=>{
  if(sessionNo!==trip)return
  const clean=tearDown
  const tryPopup=()=>{
   if(sessionNo!==trip)return
   out.disabled=false;out.textContent='弹出小窗'
   try{
   const win=window.open('','_blank','popup=yes,width=252,height=218,resizable=yes')
   if(!win||win.closed||win===window)throw Error('unavailable')
   tearDown=null;showSeparate(win,'popup',++trip)
   clean()
  }catch{
   if(sessionNo!==trip){clean();inRoomMini(++trip);return}
   out.textContent='已拦截';out.title='浏览器未允许弹窗，可以拖动这条标题栏'
   setTimeout(()=>{out.textContent='弹出小窗'},2200)
   }
  }
  try{
   const pip=window.documentPictureInPicture
   if(!pip?.requestWindow){tryPopup();return}
   out.disabled=true;out.textContent='正在打开'
   pip.requestWindow(miniSize()).then(win=>{
    if(sessionNo!==trip){win.close();return}
    tearDown=null
    try{showSeparate(win,'pip',++trip);clean()}
    catch{clean();inRoomMini(++trip)}
   }).catch(tryPopup)
  }catch{tryPopup()}
 })
 button('回家','让小冻回家',()=>{if(sessionNo===trip)backHome()})
 box.appendChild(bar);document.body.appendChild(box)
 let left=window.innerWidth-box.offsetWidth-18,top=45,grabbing=null
 function fitMini(){
  left=cap(left,0,max(0,window.innerWidth-box.offsetWidth))
  top=cap(top,0,max(0,window.innerHeight-box.offsetHeight))
  box.style.left=left+'px';box.style.top=top+'px'
 }
 bar.addEventListener('pointerdown',e=>{
  if(e.button!==0||e.target!==bar)return
  grabbing=[e.pointerId,e.clientX-left,e.clientY-top];bar.setPointerCapture(e.pointerId);bar.style.cursor='grabbing'
 })
 bar.addEventListener('pointermove',e=>{
  if(grabbing?.[0]!==e.pointerId)return
  left=e.clientX-grabbing[1];top=e.clientY-grabbing[2];fitMini()
 })
 bar.addEventListener('lostpointercapture',()=>{grabbing=null;bar.style.cursor='grab'})
 window.addEventListener('resize',fitMini)
 tearDown=()=>{window.removeEventListener('resize',fitMini);box.remove()}
 try{createMini(window,box,true,sessionNo);fitMini();return true}
 catch{backHome();return false}
}
function ordinaryMini(sessionNo){
 if(sessionNo!==trip)return
 if(window.innerWidth>=620&&window.innerHeight>=330){
  try{
   const win=window.open('','_blank','popup=yes,width=252,height=218,resizable=yes')
   showSeparate(win,'popup',sessionNo)
   return true
  }catch{}
 }
 return inRoomMini(sessionNo)
}
function miniSize(){return {width:236,height:204,preferInitialWindowPlacement:true}}
function takeOutside(){
 if(!canTravel())return false
 
 cancelNameGesture()
 
 if(!window.open&&!window.documentPictureInPicture?.requestWindow&&!document.createElement)return false
 wake();stopActivity();pet.move=null;pet.at='rest';away='opening'
 const sessionNo=++trip
 try{
  const pip=window.documentPictureInPicture
  if(pip?.requestWindow){
   pip.requestWindow(miniSize()).then(win=>showSeparate(win,'pip',sessionNo)).catch(()=>ordinaryMini(sessionNo))
   return true
  }
 }catch{}
 return ordinaryMini(sessionNo)
}
function miniKey(ev){
 if(panel||drag||ev.repeat||ev.isComposing||ev.ctrlKey||ev.altKey||ev.metaKey||(ev.key?.toLowerCase()!=='d'&&ev.code!=='KeyD'))return
 if(miniKinds.includes(away)){ev.preventDefault();backHome();return}
 
 if(canTravel()){ev.preventDefault();takeOutside()}
}
function miniClosed(){
 if((away==='pip'||away==='popup')&&windowPet?.closed)backHome(false)
}
