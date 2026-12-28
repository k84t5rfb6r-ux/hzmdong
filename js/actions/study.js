// 番茄钟
'use strict'
function focusPhase(g,ms){
 let s=g.study;if(!s)return {mode:'',ratio:0}
 let passed=Math.max(0,ms-s.start);
 if(passed<FOCUS)return {mode:'work',ratio:passed/FOCUS,remaining:Math.ceil((FOCUS-passed)/1000)}
 if(passed<FOCUS+BREAK)return {mode:'break',ratio:(passed-FOCUS)/BREAK,remaining:Math.ceil((FOCUS+BREAK-passed)/1000)}
 return {mode:'done',ratio:1}
}
function advanceStudy(g,ms){
 let p=focusPhase(g,ms);
 if(p.mode==='done'){
  g.study=null
  if(g.stage==='live'){stock(g,ms);refill(g)}
  return 'done'
 }
 if(p.mode==='break'&&!g.study.rest){g.study.rest=true;return 'break'}
 return ''
}
let alarmHandle=0
function scheduleBell(){
 clearTimeout(alarmHandle)
 if(!g.study)return
 const due=g.study.start+FOCUS+(g.study.rest?BREAK:0)
 alarmHandle=setTimeout(()=>{
  now=Date.now();t=performance.now()
  if(document.hidden||appAway){
   if(appAway||!ctx||ctx.state!=='running')return
   if(advanceStudy(g,now)){ringBell(!g.study);save(g);room.bellPending=true}
  }else studyTick()
  scheduleBell()
 },max(50,due-Date.now()+5))
}
function toggleStudy(){
 room.bell=0
 if(g.study){
  g.study=null;if(pet.at==='study')pet.at='read'
  sound('shut')
 }else{
  g.study={start:now,rest:false};sound('plop')
  if(guides()&&!listening()&&!pet.move&&pet.at==='read')pet.at='study'
 }
 save(g);scheduleBell()
}
function studyTick(){
 const event=advanceStudy(g,now)
 if(!event)return
 scheduleBell()
 let done=event==='done'
 room.bell=t+4500;ringBell(done);flare(...off('timer',332,186),'twinkle',9)
 if(done&&live())flare(102,175,'twinkle',11)
 if(guides()&&!listening()&&pet.at!=='sleep'){
  talk();happy(false)
  if(!done)care(g,now,'play')
 }
 save(g)
}
