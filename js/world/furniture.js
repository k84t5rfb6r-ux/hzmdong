// 家具的坐标、占地、碰撞与摆放，台灯与音箱互换
'use strict'
// The anchor is always the contact point on a support. Art, hit testing,
// attachments, lamps and the animal's action targets use this same coordinate.
const homes={bed:[450,298],tub:[53,289],rug:[337,323],porch:[233,390],mat:[107,345],
 timer:[333,202],lamp:[416,227],board:[201,148],rack:[85,143],sketch:[190,380],flowers:[301,386]}
const foot={bed:[55,36],tub:[51,34],rug:[68,34],porch:[54,27],mat:[29,13],
 timer:[15,6],lamp:[13,5],board:[27,14],rack:[27,14],sketch:[18,12],flowers:[13,7]}
const mats=['rug','porch','mat'],solids=['tub','bed','board','rack','timer','lamp','sketch','flowers']
const volumes={bed:56,tub:78,board:17,rack:23,lamp:40,timer:27,sketch:28,flowers:35}
const originals={board:'counter',rack:'top',lamp:'desk',timer:'desk'}
function isDecor(k){return portableProps.includes(k)}
function loc(k,s=g){return (isDecor(k)&&s.furn?.[k]?.slice(0,2))||homes[k]}
function support(k){return g.furn?.[k]?.[2]||originals[k]||'floor'}
function off(k,x,y,s=g){const [a,b]=loc(k,s),[u,v]=homes[k];return [x+a-u,y+b-v]}
function rackHit(x,y){
 const [a,b]=loc('rack')
 return abs(x-a)<=29&&abs(y-b+(x-a)*.5+4)<=16&&abs(y-b-(x-a)*.5+3)<=23
}
function decorHit(x,y,ignore){
 const near=(k,w,top,h)=>{const [a,b]=loc(k);return abs(a-x)<=w&&y>=b-top&&y<=b+h}
 if(rackHit(x,y)&&!lift('rack')){
  if(!ignore&&live()){
   const pick=eggs.map((k,i)=>{const [a,b]=eggSpot(i);return [k,dist(x,y,a,b-6)]})
     .filter(([k,d])=>g.stock[k]&&!g.layout[k]&&d<8.5).sort((a,b)=>a[1]-b[1])
   if(pick.length)return pick[0][0]
  }
  return 'rack'
 }
 if(!lift('board')&&boardFace(x,y))return 'board'
 for(const k of ['timer','lamp','sketch','flowers'].sort((a,b)=>loc(b)[1]-loc(a)[1])){
  if(lift(k))continue
  if(near(k,foot[k][0]+1,volumes[k],k==='sketch'?10:4))return k
 }
 if(g.furn.tub){
  const [dx,dy]=off('tub',0,0),a=x-dx,b=y-dy
  if(!isHeld('duck')&&abs(a-77)<12&&abs(b-297)<10)return 'duck'
  if((abs(a-41)<14&&abs(b-231)<15)||(abs(a-17)<9&&abs(b-242)<26))return 'shower'
  if(abs(a-53)<50&&abs(b-290-(a-53)*.45)<35)return 'tub'
 }
 return ''
}
function linked(k,q){
 const sf=zoneOf(q)
 return k==='board'&&(sf==='board'||sf==='edge')||k==='bed'&&sf==='nest'
}
function movingWith(q){return drag?.moved&&linked(drag.k,q)}
function artistSpot(){
 const [x,y]=loc('sketch')
 if(support('sketch')==='desk')return place('chair')
 if(['counter','top'].includes(support('sketch')))return [x+27,y+14]
 const s=x>332?-1:1
 for(const d of [s,-s]){
  const a=x+d*39,b=y+5
  if(abs(a-232)*.5+abs(b-307)<141&&balconyClear('pet',a,b,16)&&!hiddenFloor(a,b,19)&&!inNest(a,b)&&b>=222)return [a,b]
 }
 return moveSpot('pet',x,y+21,{beside:true})?.slice(0,2)||[227,385]
}
function onProp(k,q){
 return k==='bed'&&q==='nest'||k==='board'&&['board','edge'].includes(q)
}
// The wall, the back of the nightstand and the rim of the basket
// enclose two tiny slivers of floor. Test the full width, including
// the board and its contents. The cushion and stand are separate supports.
function hiddenFloor(x,y,r=0){
 return y<295&&x+r>=390||y<336&&x+r>=397||y<=342&&x+r>=419
}
function rearGap(x,y){
 if(x<389||x>545||y<219||y>338)return false
 if(y<259)return x>=469&&!deskCupboard(x,y)
 if(y>=294&&inNest(x,y)&&x<=501||x<397&&y>=295)return false
 // Use the visible inner ellipse for drops, not its much larger tap target.
 return ((x-450)/50)**2+((y-292)/30)**2>1
}
// Keep each footprint on the checked pad and clear of both pillow positions.
function cushionLimits(k){
 const dish=isDish(k),knife=k==='knife',r=widthFor(k,'nest')
 return [dish?434:knife?437:416+r,454-r,299,dish?301:knife?300:304]
}
function cushionSpot(k,x,y){
 const [l,r,a,b]=cushionLimits(k)
 return x>=l&&x<=r&&y>=a&&y<=b
}
function besideNest(k){
 return moveSpot(k,373,306,{beside:true,floorOnly:true,used:true})
}
function transport(k,p){
 if(isDish(k)){g[k].x=p[0];g[k].y=p[1];g[k].surface=p[2]}
 else flatLayout(k,...p)
}
function relocateProp(k,p){
 const [a,b]=loc(k),dx=p[0]-a,dy=p[1]-b
 if(p[0]===homes[k][0]&&p[1]===homes[k][1])delete g.furn[k]
 else g.furn[k]=p
 for(const q of placedKeys())if(linked(k,q)){
  const [u,v]=pointOf(q)
  transport(q,[u+dx,v+dy,zoneOf(q)])
 }
}
// Upgrade only inaccessible placements. Keep plate toppings, food IDs,
// water, knife offsets and the rest of each saved room intact.
function clearOfDecor(k,x,y,sf){
 const r=widthFor(k,sf)
 if(sf==='floor'&&hiddenFloor(x,y,r))return false
 if(k==='radio'&&pairClips(loc('lamp'),[x,y]))return false
 if(sf==='nest'&&!cushionSpot(k,x,y))return false
 if(k==='knife'&&sf!=='edge'&&knifeCrossesBoard(x,y))return false
 for(const q of solids){
  if(!g.furn[q]&&!['bed','tub','sketch','flowers'].includes(q)||onProp(q,sf))continue
  if(support(q)!==sf&&!(sf==='floor'&&['bed','tub'].includes(q)))continue
  const [a,b]=loc(q),[w,h]=foot[q]
  if(q==='bed'||q==='tub'){
   if(((x-a)/(w+r*.6))**2+((y-b)/(h+r*.55))**2<1.08)return false
  }else if(abs(x-a)<w+r&&abs(y-b)<h+r*.44+3)return false
  else if(abs(x-a)<max(w,r)&&abs(y-b)<(y>b?20:volumes[q]))return false
 }
 return true
}
function spaceFor(k,x,y,sf,ignorePet=false,except=''){
 const [w,h]=foot[k],flat=mats.includes(k)
 if(sf==='floor'&&hiddenFloor(x,y,w))return false
 if(k==='lamp'&&except!=='radio'&&pairClips([x,y],speakerAt()))return false
 if(k==='board'&&g.layout.knife&&!stowed('knife')&&!linked(k,'knife')&&knifeCrossesBoard(...pointOf('knife'),x,y))return false
 if(flat){
  // Leave a reachable section of fabric. Never bury a small bath mat
  // beneath another object or under the swivel chair.
  if(k==='mat'&&(!g.layout.potted&&abs(x-146)<24&&abs(y-384)<25||
    placedKeys().some(q=>abs(pointOf(q)[0]-x)<widthFor(q,zoneOf(q))+5&&abs(pointOf(q)[1]-y)<17)))return false
  if(k==='mat'&&(inNest(x,y)||abs(x-loc('tub')[0])<51&&abs(y-loc('tub')[1])<36||
    abs(x-337)<32&&y>=232&&y<292))return false
  if(k==='mat'&&solids.some(q=>abs(loc(q)[0]-x)<foot[q][0]+6&&abs(loc(q)[1]-y)<foot[q][1]+8))return false
 }
 if(!flat){
  if((k==='board'||k==='bed')&&placedKeys().some(q=>{
   if(!linked(k,q)||!edible(q)&&!isDish(q)&&q!=='knife')return false
   const [a,b]=pointOf(q),[u,v]=loc(k)
   if(q==='knife')return !itemClear(q,...knifeRest(x,y),15)
   return !itemClear(q,x+a-u,y+b-v,widthFor(q,zoneOf(q)))
  }))return false
  const [mx,my]=loc('mat')
  if(abs(mx-x)<w+5&&abs(my-y)<h+6)return false
  if(!ignorePet&&!occupied(k)&&live()&&!pet.hidden&&!away&&abs(x-pet.x)<w+18&&abs(y-pet.y)<max(h+12,y>pet.y?volumes[k]+3:31))return false
  if(g.stage==='gone'&&!g.rinsing&&dist(x,y,...dropPoint())<w+15)return false
  if(sf==='desk'&&((abs(375-x)<w+4&&abs(205-y)<h+4)||
   shelfBooks.some((q,i)=>abs(x-357-i*5)<w+5&&abs(y-196-i*2.5)<h+3)))return false
  for(const q of placedKeys()){
   if(q===except||linked(k,q))continue
   const [a,b]=pointOf(q),r=widthFor(q,zoneOf(q))
   if(abs(x-a)<w+r+1&&abs(y-b)<h+r*.45+4)return false
   if(w<43&&abs(x-a)<max(w,r)+2&&abs(y-b)<(y>b?volumes[k]:q==='potted'?32:23))return false
  }
  if(!g.layout.potted&&abs(x-146)<w+15&&abs(y-384)<h+11)return false
  if(!g.layout.ball&&abs(x-271)<w+9&&abs(y-406)<h+7)return false
 }
 for(const q of flat?mats:solids){
  if(k===q)continue
  const [a,b]=loc(q),[u,v]=foot[q]
  if(((x-a)/(w+u+1))**2+((y-b)/(h+v+(flat?0:4)))**2<1.035)return false
  if(flat||w>45||u>45)continue
  if(abs(x-a)<max(w,u)+3&&abs(y-b)<(y>b?volumes[k]:volumes[q])+3)return false
 }
 return true
}
function safeFloor(k,x,y){
 const [w,h]=foot[k],flat=mats.includes(k),big=k==='bed'||k==='tub'
 const [u,v]=plane(x,y),m=flat?Math.ceil(w*.70):big?45:Math.ceil(w*.67)+2
 if(big){
  // Large objects can stand behind a rail. Their base never crosses
  // the sill. Keep the entire left and right gates free for walking.
  if(k==='bed'&&min(u,v)>=203&&max(u,v)<=255&&abs(x-232)<=29&&y<=392&&y>=368)return true
  if(x>=4&&x<=78&&y>=278&&y<=316&&u<=261&&v>=31&&x+w<137&&y+x*.5<356)return true
  if(k==='bed'&&x>=231&&x<=241&&y>=263&&y<=269&&y+x*.5>381&&y-x*.5>139)return true
  if(x>=346&&x<=460&&y>=292&&y<=336&&v<=257&&y>=289+(x-346)*.055&&
   (x>=425||y<=306)&&x-w>290)return true
  return false
 }
 if(hiddenFloor(x,y,w)||min(u,v)<m+2||max(u,v)>300-m)return false
 // Counter run, partition, desk, fridge and connected fixed cabinetry.
 if(u<198&&v<50+m||u<68+m&&v<107+m)return false
 if(u>=193-m&&v<54+m&&u<201+m)return false
 if(x<145+w&&x>42-w&&y-h<271)return false
 if(x>283-w&&x<293+w&&y-h<250)return false
 if(x>302-w&&y-h<243+(min(x,465)-319)*.43&&x<472+w)return false
 if(flat){
  if(abs(u-198)<m&&v>111-m&&v<145+m||abs(v-145)<m&&u>198-m)return false
  if(abs(u-157)<m&&v>161-m&&(v<179+m||v>237-m)||abs(v-161)<m&&u>157-m&&(u<175+m||u>245-m))return false
  return true
 }
 if(abs(x-337)<w+26&&y>=232-h&&y<=289+h)return false
 if(x>133-w&&x<263+w&&y-h<246-(x-155)*.4+22)return false
 if(x>135-w&&x<230+w&&y+x*.5<354+volumes[k])return false
 if(x<128+w&&x>-60-w&&y-h<245)return false
 if(k==='board'){
  if(!awayFromRails(x,y,15,26,15)||!awayFromRails(x-15,y,12,9,10)||
     !awayFromRails(x+16,y,12,10,12)||!awayFromRails(x+6,y+11,10,5,7))return false
 }else if(!awayFromRails(x,y,w,volumes[k],h))return false
 return true
}
function findDecor(k,X,Y){
 if(!isDecor(k))return null
 if(rearGap(X,Y)){X=370;Y=307}
 if(k==='lamp'&&g.layout.radio&&standVacant()&&!pairClips(lampStand,speakerAt())&&abs(X-446)<17&&abs(Y-244)<14)return lampStand.slice()
 const x=round(X),y=round(Y),[a,b]=homes[k],[w,h]=foot[k]
 const flat=mats.includes(k),big=flat||k==='bed'||k==='tub'
 if(abs(x-a)<=(big?8:max(w*.60,14))&&abs(y-b)<=(big?7:max(13,h*.6))&&spaceFor(k,a,b,originals[k]||'floor'))return [a,b,originals[k]||'floor']
 if(y<100||y>456||x<-74||x>535)return null
 let sf='floor'
 if(!big){
  if(deskAt(x,y,9)||deskCupboard(x,y))sf='desk'
  else if(isBench(x,y,10)&&x>=139)sf='counter'
  else if(x>=42&&x<=138&&y>=117&&y<=168)sf='top'
 }
 if(sf==='floor'&&y<190)return null
 const valid=(A,B)=>{
  if(sf==='floor')return safeFloor(k,A,B)
  if(sf==='desk'){
   if(A>418&&B>222&&!g.layout.radio)return false
   const [u,v]=plane(A,B,38,337,209),m=w*.51
   return u>=5+m&&u<=48-m&&v>=11+m&&v<=110-m&&A>=310&&A<=427
  }
  if(sf==='counter'){
   const [u,v]=plane(A,B,45),m=w*.53
   const uSpan=k==='rack'?20:m
   return u>=6+uSpan&&u<=137-uSpan&&v>=2+m&&v<=44-m&&A>=139+w&&A<=225-w*.72&&
    (u+uSpan<=65||u-uSpan>=104||v-m>=34||v+m<=9)&&
    (B-volumes[k]>131||A-w>=183||A+w<172||k==='rack'&&B>143)
  }
  const [u,v]=plane(A,B,102),m=w*.49
  return u>=141+m&&u<=191-m&&v>=2+m&&v<=53-m&&A+w<135
 }
 for(let n=0;n<=(big?106:72);n+=2){
  for(let j=-n/2;j<=n/2;j++)for(const i of [1,-1]){
   const A=x+i*(n-2*abs(j)),B=y+j
   if(valid(A,B)&&spaceFor(k,A,B,sf))return [A,B,sf]
  }
 }
 return null
}
let previewKey='',previewPoint
function candidate(k,x,y){
 const key=[k,round(x),round(y),round(pet.x),round(pet.y),speakerAt(),support('lamp')].join()
 if(key!==previewKey){previewKey=key;previewPoint=findDecor(k,x,y)}
 return previewPoint
}
function atNewSpot(k,x,y,draw){
 const [a,b]=loc(k)
 around(round(x-a),round(y-b),draw)
}
function previewDecor(k,x,y,s){
 const p=k==='lamp'&&!stowed('radio')&&overPair(k,x,y)?null:candidate(k,x,y),[w,h]=foot[k]
 const [a,b]=p||(k==='lamp'&&pairClips([x,y],speakerAt())?loc(k):[round(x),round(y)])
 furnitureArt(k,a,b,s,t)
 atNewSpot(k,a,b,()=>{
  for(const q of placedKeys())if(linked(k,q))drawPlaced(q)
  if(occupied(k))displayPet()
 })
 const c=p?'3b946c':'b0503f'
 for(const j of [-1,1]){
  let i=a+j*w
  box(i-3,b+h-3,7,7,c,'fff9db',2)
  if(p)path([[i-2,b+h],[i-1,b+h+1],[i+2,b+h-2]],'fff9e1')
  else {ln(i-1,b+h-1,i+1,b+h+1,'fff9e1');ln(i+1,b+h-1,i-1,b+h+1,'fff9e1')}
 }
}
function occupied(k){
 if(!live()||away||pet.hidden)return false
 const [a,b]=loc(k)
 return k==='bed'&&(['bed','sleep'].includes(pet.at)||pet.at==='still'&&inNest(pet.x,pet.y))||
  k==='tub'&&pet.at==='bath'||k==='sketch'&&pet.at==='draw'||
  k==='mat'&&pet.at==='mat'||k==='porch'&&pet.at==='garden'||k==='rug'&&pet.at==='read'&&dist(pet.x,pet.y,a,b)<32
}
// Preview and commit share the very same contact points. The small table
// takes one object. A different object already there must never be covered.
const speakerHome=[446,245,'stand'],lampStand=[446,244,'stand']
function speakerAt(){return stowed('radio')?null:g.layout.radio||speakerHome}
// Projected outlines, not just the feet. Include the floating music note
// above the speaker, so switching it on cannot draw through a lampshade.
function pairClips(l,r){
 if(!r||abs(l[0]-r[0])>=30)return false
 return l[1]+5>=r[1]-25&&r[1]+4>=l[1]-41||
    l[0]>=r[0]-12&&l[1]+5>=r[1]-48&&l[1]-41<=r[1]-22
}
function standVacant(){
 return support('lamp')!=='stand'&&!placedKeys().some(q=>q!=='radio'&&zoneOf(q)==='stand')
}
function overPair(k,x,y){
 const [a,b]=k==='lamp'?g.layout.radio||speakerHome:loc('lamp')
 return abs(x-a)<=(k==='lamp'?16:14)&&y<=b+4&&y>=b-(k==='lamp'?24:40)
}
function exchangeAt(k,x,y){
 if(k!=='lamp'&&k!=='radio'||stowed('radio')||!overPair(k,x,y))return null
 const l=[...loc('lamp'),support('lamp')]
 const r=g.layout.radio?[...pointOf('radio'),zoneOf('radio')]:speakerHome
 // Free placement still works. Deliberate swaps use only supporting surfaces.
 if(![l,r].every(q=>['desk','stand','floor'].includes(q[2])))return null
 const home=l[0]===416&&l[1]===227,back=r[0]===415&&r[1]===225&&r[2]==='desk'
 const lamp=r[2]==='stand'?lampStand:back?[416,227,'desk']:r
 const speaker=l[2]==='stand'?speakerHome:home?[415,225,'desk']:l
 if(pairClips(lamp,speaker))return null
 if(lamp[2]==='floor'&&!safeFloor('lamp',lamp[0],lamp[1]))return null
 if(lamp[2]==='desk'&&!deskAt(lamp[0],lamp[1],0))return null
 if(speaker[2]==='desk'&&speaker[0]<383)return null
 if(lamp[2]!=='stand'&&!spaceFor('lamp',...lamp,false,'radio'))return null
 if(speaker[2]==='floor'&&(hiddenFloor(...speaker.slice(0,2),15)||!balconyClear('radio',speaker[0],speaker[1],14)))return null
 for(const q of placedKeys()){
  if(q==='radio')continue
  const [u,v]=pointOf(q),w=widthFor(q,zoneOf(q))
  if(abs(u-speaker[0])<w+15&&abs(v-speaker[1])<(isDish(q)?13:23))return null
 }
 return {lamp,speaker}
}
function swapPair(pair){
 const {lamp,speaker}=pair
 if(lamp[0]===416&&lamp[1]===227)delete g.furn.lamp
 else g.furn.lamp=lamp.slice()
 if(speaker[2]==='stand')dropLayout('radio')
 else flatLayout('radio',...speaker)
 previewKey='';save(g);sound('shut')
}
function dropDecor(k,x,y){
 if(!isDecor(k))return
 const p=findDecor(k,x,y);previewKey=''
 if(!p){sound('tap');return}
 const [a,b]=loc(k)
 if(p[0]===a&&p[1]===b)return
 const attached=occupied(k)
 relocateProp(k,p)
 if(attached){
  const pos=pet.at==='still'?place('bed'):place(pet.at)
  pet.move=null;pet.arc=0;[pet.x,pet.y]=pos
  if(ill(g,now))g.illPos=pos.slice(0,2)
 }
 save(g);sound('shut')
}
function plane(x,y,z=0,cx=232,cy=157){
 return [y-cy+z-(x-cx)/2,y-cy+z+(x-cx)/2]
}
