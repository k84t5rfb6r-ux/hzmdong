// 读档后修正放不下或够不着的物件
'use strict'
// Return displaced objects one time only, without changing their contents.
function reconcileFixtures(){
 const moved=restoredHomes.delete(g),limited=restoredShelf.delete(g)
 if(!moved&&!limited){repairNook();return}
 const collision=(k,x,y,sf,w,h)=>{
  if(sf==='nest')return x+w>454
  if(sf==='desk')return shelfBooks.some((q,i)=>abs(x-357-i*5)<w+5&&abs(y-196-i*2.5)<h+3)
  if(!moved)return false
  if(sf==='top')return abs(x-85)<=27+w&&abs(y-143)<=18+h
  if(sf!=='floor')return false
  return ['bed','tub'].some(key=>{
   const [a,b]=homes[key],[u,v]=foot[key]
   return ((x-a)/(w+u+1))**2+((y-b)/(v+h+4))**2<1.05
  })||isDecor(k)&&abs(x-107)<w+6&&abs(y-345)<h+7
 }
 for(const k of Object.keys(g.furn)){
  const [x,y,sf]=g.furn[k]
  if(!collision(k,x,y,sf,...foot[k]))continue
  let pos
  for(const [a,b] of [homes[k],[208,266],[312,316],[271,368],[373,223],[160,289],[216,399],[327,370],[91,336]]){
   pos=findDecor(k,a,b)
   if(pos&&!collision(k,...pos,...foot[k]))break
   pos=null
  }
  const [a,b]=pos||homes[k]
  if(pos)g.furn[k]=pos
  else delete g.furn[k]
  for(const q of placedKeys())if(linked(k,q)){
   const [u,v]=pointOf(q)
   if(isDish(q)){g[q].x=u+a-x;g[q].y=v+b-y}
   else g.layout[q]=[u+a-x,v+b-y]
  }
 }
 for(const k of placedKeys()){
  const [x,y]=pointOf(k),sf=zoneOf(k),w=widthFor(k,sf)
  if(!collision(k,x,y,sf,w,Math.ceil(w*.45))&&!(moved&&sf==='floor'&&!clearOfDecor(k,x,y,sf)))continue
  let p
  if(sf==='nest')p=moveSpot(k,min(x,454-w),y)
  if(sf==='desk')p=moveSpot(k,388,max(y,221))
  if(!p)for(const dest of [[x,y],[222,260],[272,350],[346,318],[159,277],[229,400]]){
   p=moveSpot(k,...dest,{beside:true});if(p)break
  }
  if(!p)continue
  if(isDish(k)){g[k].x=p[0];g[k].y=p[1];g[k].surface=p[2]}
  else flatLayout(k,...p)
 }
 repairNook()
}
function repairNook(){
 previewKey=''
 for(const k of portableProps){
  if(!g.furn[k]||support(k)!=='floor'||!hiddenFloor(...loc(k),foot[k][0]))continue
  for(const [x,y] of [[369,308],[314,312],[221,267],[274,383],[150,290],homes[k]]){
   const p=findDecor(k,x,y)
   if(p){relocateProp(k,p);break}
  }
 }
 for(const k of placedKeys()){
  const [a,b]=pointOf(k),sf=zoneOf(k)
  if(sf==='nest'&&!cushionSpot(k,a,b)){
   const p=moveSpot(k,cap(a,427,446),cap(b,299,304))||besideNest(k)
   if(p)transport(k,p)
  }else if(sf==='floor'&&hiddenFloor(a,b,widthFor(k,'floor'))){
   const p=besideNest(k)
   if(p)transport(k,p)
  }
 }
 if(g.layout.knife&&!stowed('knife')){
  const [a,b]=pointOf('knife'),[x,y]=knifeRest(),sf=zoneOf('knife')
  if(sf==='edge'?a!==x||b!==y:sf==='board'||knifeCrossesBoard(a,b)){
   const pos=moveSpot('knife',...loc('board'))||moveSpot('knife',...loc('board'),{beside:true,floorOnly:true})
   if(pos)transport('knife',pos)
  }
 }
 if(!stowed('radio')&&pairClips(loc('lamp'),speakerAt())){
  if(standVacant()&&!pairClips(loc('lamp'),speakerHome))dropLayout('radio')
  else {
   const p=besideNest('radio')
   if(p)transport('radio',p)
  }
 }
 for(const key of ['illPos','drop'])if(Array.isArray(g[key])&&rearGap(...g[key])){
  const p=besideNest(key==='drop'?'puddle':'pet')
  if(p)g[key]=p.slice(0,2)
 }
}
