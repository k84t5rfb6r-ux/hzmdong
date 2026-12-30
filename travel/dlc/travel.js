// All timestamps and progress are milliseconds. No timers need to run offline.
const travel=(()=>{
 const duration=12*60*60*1000
 const ids=[50,30,20].flatMap((n,k)=>Array.from({length:n},(_,i)=>'ABC'[k]+String(i+1).padStart(2,'0')))
 const count=(album,k)=>album.filter(id=>id[0]===k).length
 function need(album){
  const missing=Number(!album.includes('C01'))+Number(!album.includes('C19'))
  return Math.max(0,10-count(album,'A'))+Math.max(0,8-count(album,'B'))+Math.max(missing,6-count(album,'C'))
 }
 function candidates(album){
  const left=need(album),n=album.length
  const b=count(album,'A')>=10,c=b&&count(album,'B')>=8
  // Old saves already past the guarantee take the shortest possible route.
  const budget=Math.max(30-n,left)-1
  return ids.filter(id=>!album.includes(id)&&(id[0]==='A'||(id[0]==='B'?b:c))&&
   (!left||need([...album,id])<=budget))
 }
 function record(d,id){
  if(!d.album.includes(id)){
   d.album.push(id)
   if(id[0]==='A'&&count(d.album,'A')===10)d.inserts.push('P10')
   if(id[0]==='B'&&count(d.album,'B')===8)d.inserts.push('P18')
  }
  d.pending=id
  if(!need(d.album)&&!d.ending&&!d.inserts.includes('E01'))d.inserts.push('E01')
  if(d.album.length===100&&!d.complete&&!d.inserts.includes('E02'))d.inserts.push('E02')
 }
 function restore(raw={}){
  const album=[...new Set((Array.isArray(raw.album)?raw.album:[]).filter(x=>ids.includes(x)))]
  const d={introSeen:!!raw.introSeen||album.length>0,album,ending:raw.ending===true,complete:raw.complete===true,
   inserts:[...new Set((Array.isArray(raw.inserts)?raw.inserts:[]).filter(x=>['P10','P18','E01','E02'].includes(x)))],
   pending:null,flight:null,
   chores:album.length&&album.length<100?['bath','meal'].filter(k=>Array.isArray(raw.chores)&&raw.chores.includes(k)):[],
   rev:Number.isSafeInteger(raw.rev)?raw.rev:0}
  const f=raw.flight
  if(ids.includes(raw.pending)){
   record(d,raw.pending)
   d.introSeen=true
  }else if(f&&ids.includes(f.id)&&!album.includes(f.id)&&[f.start,f.at,f.progress].every(Number.isSafeInteger)&&
   f.start>0&&f.at>=f.start&&f.progress>=0&&f.progress<=duration){
   d.flight={id:f.id,start:f.start,at:f.at,progress:f.progress,waiting:!!f.waiting,
    best:Number.isSafeInteger(f.best)&&f.best>0?f.best:0}
   d.chores=[]
   d.introSeen=true
  }
  return d
 }
 function finishCare(d,kind){
  if(!d?.chores.includes(kind))return
  d.chores=d.chores.filter(k=>k!==kind)
  d.rev++
 }
 function start(d,ms,wake=0){
  if(d.flight||d.pending||d.inserts.length||d.chores.length)return false
  const pool=candidates(d.album)
  if(!pool.length)return false
  const start=Math.max(ms,wake||0)
  d.flight={id:pool[Math.floor(Math.random()*pool.length)],start,at:start,progress:0,best:0,waiting:start>ms}
  d.rev++
  return true
 }
 // Piecewise integration also gives the exact arrival time when a tab was suspended.
 function project(f,study,ms){
  const stop=Math.max(f.at,ms)
  let at=f.at,left=duration-f.progress
  function segment(end,speed){
   if(end<=at||left<=0)return
   const used=Math.min(left,(end-at)*speed)
   left-=used;at+=used/speed
  }
  if(study&&Number.isFinite(study.start)){
   segment(Math.min(stop,study.start),1)
   segment(Math.min(stop,study.start+FOCUS),2)
  }
  segment(stop,1)
  return {left,at:Math.ceil(at)}
 }
 function advance(state,ms){
  const d=state.dlc,f=d.flight
  if(!f||f.waiting)return false
  const {at,left}=project(f,state.study,ms)
  f.progress=duration-left;f.at=at
  if(left)return false
  // Preserve care age at departure. Any offline time after arrival still counts.
  const elapsed=at-f.start
  for(const k of ['meal','drink','bath','ill','until'])if(state[k]>0)state[k]+=elapsed
  if(state.habits?.played>0)state.habits.played+=elapsed
  d.flight=null;record(d,f.id)
  d.chores=d.album.length<ids.length?['bath','meal']:[]
  d.rev++
  return true
 }
 return {restore,start,finishCare,advance,project,candidates,need,duration}
})()


// The game also has a companion mini-window. A trip shares its absence
// guards, but is persistent and cannot be dismissed with the D shortcut.
function leaveForTrip(){
 if(away==='travel')return
 if(away)backHome()
 hideName();stopActivity()
 if(drag?.k==='pet')drag=null
 if(room.volley)room.volley.catching=false
 pet.hidden=false;pet.move=null;pet.at='travelling'
 pet.jump=pet.arc=pet.talk=pet.smile=0
 room.heart=null
 away='travel'
}
function checkTrip(ms){
 const d=g.dlc,f=d.flight
 if(!live())return
 let changed=false
 if(f?.waiting){
  if(g.napUntil&&ms<f.start)return
  // A completed nap still earns its normal reply before the trip starts.
  if(g.napUntil)endNap(g,f.start)
  f.at=f.start=Math.min(f.start,ms);f.waiting=false
  d.rev++;changed=true
 }
 if(f){
  leaveForTrip()
  if(travel.advance(g,ms))changed=true
 }
 if(!d.flight&&away==='travel'){
  away=null;stopActivity()
  if(sleeping()||g.napUntil>ms)snuggle()
  else{
   settle(ill(g,ms)?'still':'bed',true,place('bed'))
   pet.nextAct=t+12000;pet.nextTalk=t+18000
  }
 }
 if(changed)save(g)
}
function tripPaper(d,t){
 if(d.flight){
  const dx=g.study&&!g.study.rest&&!d.flight.waiting&&!matchMedia('(prefers-reduced-motion: reduce)').matches?round(sin(t/450)):0
  ln(520,277,515+dx,282,'906642')
  ln(520,277,523+dx,283,'906642')
  around(519+dx,282,()=>{
   poly([[-7,-1],[6,0],[6,12],[-7,11]],'fff5be','986741')
   ln(-4,2,3,3,'c69868');ln(-4,5,0,5,'c69868')
   poly([[1,11],[6,7],[6,12]],'f5cd77','bc864d')
   R(-2,0,3,2,'d86849')
  })
 }else if(d.pending||d.inserts.length){
  around(521,284,()=>{
   poly([[-9,0],[5,-4],[7,9],[-7,13]],'fff9e8','956751')
   poly([[-7,1],[4,-2],[5,5],[-6,8]],'7cb7b5')
   poly([[-6,8],[-2,3],[1,4],[5,1],[5,5]],'69945b')
   R(0,0,2,2,'ffeb8a')
  })
 }
}
// Native pixel art, in basket coordinates. No hit target of its own.
function xiaomanDoll(){
 const seam='745660'
 shadow(0,3,12,4,'ad7953',.36)
 E(0,-3,8,8,'526487',seam)
 for(const i of [-1,1]){
  E(i*6,3,4,3,'604c51',seam)
  E(i*8,-4,3,4,'fff1d8',seam)
  E(i*8,-2,2,2,'f6bd9a')
 }
 E(0,-16,12,11,'bfb3bc',seam)
 E(-9,-12,4,6,'b6acb9',seam);E(10,-12,4,6,'b6acb9',seam)
 E(0,-14,9,7,'ffdbb7',seam)
 for(const i of [-1,1]){
  R(i*4,-15,2,3,'493e49');R(i*6,-11,2,1,'eb9379')
 }
 ln(-1,-10,1,-10,'b36c61')
 E(-4,-21,6,5,'cfc5c7');E(4,-21,6,5,'cfc5c7')
 poly([[-3,-20],[1,-23],[4,-16],[0,-17],[0,-14]],'ccc3c8')
 path([[-9,-19],[-7,-22],[-4,-23]],'f9e5d9')
 path([[9,-19],[10,-15],[8,-11]],'8ce3b5')
 for(const [x,y] of [[8,-24],[11,-21]]){
  E(x,y,2,2,'cc3b42','882d3a');dot(x,y-1,'fff4c0')
 }
 R(-6,-6,13,8,'604a44');R(-5,-5,11,6,'76a990');R(-3,-4,6,2,'ffedbc');R(4,-5,1,7,'e2b773')
}
