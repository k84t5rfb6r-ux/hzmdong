// 小物件能放在哪里：支撑面、避让、找空位、收纳
'use strict'
// In addition to the floor footprint reserve the visible post, handrail
// and upright silhouette in screen space. A plate and its topping travel together.
let railCoverage
function fixtureMask(){
 if(railCoverage)return railCoverage
 const prev=pixels,X=ox,Y=oy
 const surface=new Uint32Array(W*H)
 try{
  pixels=surface;ox=100;oy=8
  bathReturn();bathFront();backRails();frontGarden(0,{lamp:true})
  around(11,5,()=>B(62,100,6,7,0,71,wood,1))
  B(192,46,8,6,0,72,oak,1)
  // Full travel of the wind chime in a breeze.
  for(const i of [-1,1])frontGarden(i*182,{breeze:true,lamp:true})
 }finally{pixels=prev;ox=X;oy=Y}
 const a=new Uint32Array((W+1)*(H+1))
 for(let j=0;j<H;j++){
  let n=0
  for(let i=0;i<W;i++){
   if(surface[j*W+i])n++
   const b=j*(W+1)+i+1
   a[b+W+1]=a[b]+n
  }
 }
 railCoverage=a
 return a
}
function awayFromRails(x,y,w,h,base=3){
 const a=fixtureMask(),l=cap(floor(x-w+99),0,W),r=cap(Math.ceil(x+w+102),0,W)
 const top=cap(floor(y-h+7),0,H)*(W+1),bottom=cap(Math.ceil(y+base+10),0,H)*(W+1)
 return a[bottom+r]-a[bottom+l]===a[top+r]-a[top+l]
}
function itemClear(k,x,y,r){
 if(k==='pet')return true
 if(edible(k))return awayFromRails(x,y,15,26,3)
 return awayFromRails(x,y,r,isDish(k)?10:k==='knife'?8:k==='potted'?32:23,isDish(k)?11:k==='knife'?8:3)
}
function isDish(k){return dishes.includes(k)}
function edible(k){return !!fromDish(k)||supplies.includes(k)||Object.prototype.hasOwnProperty.call(g.foods,k)}
function lift(k){return drag?.k===k&&drag.moved||carry===k}
function dropLayout(k){
 delete g.layout[k];delete g.surfaces[k]
}
function flatLayout(k,x,y,surface){
 if(fixedProps.includes(k)||k==='pillow')return
 g.layout[k]=[round(x),round(y)];g.surfaces[k]=surface
}
function zoneOf(k){return isDish(k)?g[k].surface||g[k].where:g.surfaces[k]||'floor'}
function placedKeys(){return Object.keys(g.layout).filter(k=>!stowed(k)).concat(dishes.filter(k=>g[k].where==='room'))}
function pointOf(k){return isDish(k)?[g[k].x,g[k].y]:g.layout[k]}
function onBoard(x,y){const [a,b]=loc('board');return abs(x-a)+1.85*abs(y-b+1)<27}
function boardFace(x,y){
 const [a,b]=off('board',0,0),[u,v]=plane(x-a,y-b,48)
 return onBoard(x,y)||(u>=35&&u<=64&&v>=7&&v<=33)
}
// A flat knife runs along the sloping rim. Use its diagonal, rather
// than the rectangular exclusion zone of an upright item on the bench.
function knifeCrossesBoard(x,y,a=loc('board')[0],b=loc('board')[1]){
 // Separating axes of the two rasterized shapes, with a pixel of clearance.
 // Board spans [-23,26],[-16,11],[-19,13],[-16.5,13] on X,Y,U,V.
 // Knife spans [-15,15],[-7,7],[-12,13],[-3.5,5], including the handle.
 const dx=x-a,dy=y-b,u=dy-dx*.5,v=dy+dx*.5
 return dx>=-39&&dx<=42&&dy>=-24&&dy<=19&&u>=-33&&u<=26&&v>=-22.5&&v<=17.5
}
function knifeRest(x=loc('board')[0],y=loc('board')[1]){return [x+11,y+13]}
function knifeBesideBoard(x,y,sf){
 if(sf==='edge')return true
 const [bx,by]=loc('board')
 return sf==='counter'&&!onBoard(x,y)&&y>=by&&y-by+(x-bx)*.45>=6
}
function deskAt(x,y,pad=0){
 const [u,v]=plane(x,y,38,337,209)
 return u>=5-pad&&u<=48+pad&&v>=11-pad&&v<=110+pad
}
function boardKey(){
 return Object.keys(g.layout).find(k=>zoneOf(k)==='board'&&edible(k))
}
function panArea(x,y){return ((x-238)/18)**2+((y-127)/13)**2<=1.12}
function panGrip(x,y,cx=HOB[0],cy=HOB[1]){
 const d=x-cx
 return d>=12&&d<=37&&abs(y-(cy+d*.5-3))<=5
}
function isBench(x,y,pad=0){
 const [u,v]=plane(x,y,45)
 return u>=4-pad&&u<=142+pad&&v>=1-pad&&v<=44+pad
}
function bySeat(x,y){
 const [a,b]=place('chair');return abs(x-a)+abs(y-b)*1.45<33
}
function deskCupboard(x,y){
 return x>413&&x<477&&y>222&&y<259
}
function widthFor(k,sf){
 const compact=sf==='nest'||sf==='desk'||sf==='chair'||sf==='stand'||sf==='board'||sf==='counter'||sf==='top'
 if(isDish(k))return sf==='counter'||sf==='board'||sf==='top'||sf==='shelf'?13:compact?16:21
 if(k==='pillow')return 19
 if(k==='pet')return 19
 if(k==='pan')return 22
 if(k==='knife')return sf==='nest'?15:13
 if(['radio','potted'].includes(k))return 14
 if(k==='glass'||k==='ball')return 8
 return 11
}
function boundsFree(k,x,y,sf,solid,keepAway=false){
 const w=widthFor(k,sf)
 if(keepAway&&live()&&!away&&!pet.hidden&&abs(pet.x-x)<w+21&&abs(pet.y-6-y)<23)return false
 for(const [a,b,r,h,q] of solid){
  if(sf==='desk'&&q==='radio'&&abs(x-a)<w+16&&abs(y-b)<(isDish(k)?15:23))return false
  if(sf==='floor'&&q&&abs(x-a)<w+r&&abs(y-b)<(k==='potted'||q==='potted'?31:22))return false
  if(q==='knife'&&sf==='board'&&edible(k)&&knifeBesideBoard(a,b,zoneOf(q)))continue
  if(k==='knife'&&q&&edible(q)&&zoneOf(q)==='board'&&knifeBesideBoard(x,y,sf))continue
  if(q&&((k==='glass'&&y>b&&isDish(q))||(isDish(k)&&y<b&&q==='glass'))&&abs(x-a)<w+r-4&&abs(y-b)<22)return false
  if(abs(x-a)<w+r+1&&abs(y-b)<w*.36+h+1)return false
 }
 return true
}
// Retain every existing position until items no longer fit. If needed, reflow
// small objects on this desktop only. The two wider end seats accept plates.
function radioAtDesk(){
 return g.layout.radio?.[0]===415&&g.layout.radio[1]===225&&zoneOf('radio')==='desk'
}
function deskPlan(k,x,y){
 if(solids.some(q=>g.furn[q]&&support(q)==='desk'))return null
 const swap=radioAtDesk()&&k!=='radio'
 const keys=placedKeys().filter(q=>q!==k&&zoneOf(q)==='desk'&&(!swap||q!=='radio'))
 if(keys.length>3||!keys.length)return null
 const any=q=>isDish(q)||q==='glass'||q==='knife'||edible(q)||q==='ball'
 if(!any(k)||!keys.every(any))return null
 const slots=swap?[[355,215],[386,232],[389,214],[311,202]]:[[356,215],[401,237],[393,217],[376,225]]
 let best=null,cost=Infinity,plan=[]
 const all=[k,...keys]
 function propose(i,used,total){
  if(total>=cost)return
  if(i===all.length){best=plan.slice();cost=total;return}
  const key=all[i],big=isDish(key)||key==='knife'
  const [x0,y0]=i?pointOf(key):[x,y]
  for(let j=0;j<slots.length;j++){
   if(used&(1<<j)||big&&j>=2)continue
   if(swap&&j===3&&key!=='glass')continue
   if(!swap&&key==='glass'&&j===3&&all.some(edible))continue
   const [a,b]=slots[j]
   if(key==='knife'&&knifeCrossesBoard(a,b))continue
   plan[i]=j
   propose(i+1,used|(1<<j),total+((a-x0)**2+2*(b-y0)**2)*(i?1:1.35))
  }
 }
 propose(0,0,0)
 if(!best)return null
 for(let i=1;i<all.length;i++){
  const q=all[i],[a,b]=slots[best[i]]
  if(isDish(q)){g[q].x=a;g[q].y=b}
  else flatLayout(q,a,b,'desk')
 }
 return [...slots[best[0]],'desk']
}
function tightDesk(){
 let n=0
 for(const k of placedKeys())if(zoneOf(k)==='desk'&&++n>=4)return true
 return false
}
function balconyClear(k,x,y,r){
 if(!itemClear(k,x,y,r))return false
 if(y<264)return true
 const [u,v]=plane(x,y)
 const jelly=k==='pet',ball=k==='ball'
 const m=jelly?13:ball?8:max(6,r*.51)
 // The footprint cannot straddle a fence, but bodies behind the fence
 // may be partially visible through its openings.
 if(abs(u-157)<m+2&&v>162-m&&v<304+m&&(v<181+m||v>235-m))return false
 if(abs(v-161)<m+2&&u>155-m&&u<304+m&&(u<177+m||u>243-m))return false
 if(!behindRails(x,y)){
  if(max(u,v)>min(296-m,ball?279:287))return false
  if((ball||jelly||k==='glass')&&max(u,v)>276)return false
 }
 for(const [a,b,h] of [[253,444,76],[369,388,83]]){
  if(abs(a-x)<r+4&&abs(b-y)<m+5)return false
  // A stationary ball should never disappear behind a post. Leave a
  // strip of cover for a jelly walking past or standing behind it.
  if(!jelly&&abs(x-a)<=r+5&&y>=b-h-4&&y<b+15)return false
 }
 return true
}
function moveSpot(k,x,y,options={}){
 if(fixedProps.includes(k)||k==='pillow')return null
 if(!options.beside&&rearGap(x,y))return besideNest(k)
 const force=!!options.beside,sub=!!options.used
 const isPlate=isDish(k),key=boardKey()
 const [cx,cy]=place('chair')
 const fixed=[]
 for(const q of placedKeys()){
  if(q===k||q===options.except)continue
  const [a,b]=pointOf(q),r=widthFor(q,zoneOf(q))
  fixed.push([a,b,r,r*.39+1,q])
 }
 // Each candidate must fit on its support and leave the other objects reachable.
 function freeAt(a,b,sf,other){
  if((sf==='nest'||sf==='board')&&(edible(k)||isDish(k))&&!itemClear(k,a,b,widthFor(k,sf)))return false
  return clearOfDecor(k,a,b,sf)&&boundsFree(k,a,b,sf,fixed,force||k==='knife'&&sf==='floor')&&(!other||boundsFree(k,a,b,sf,other))
 }
 function find(sf,px,py,r,valid,other){
  // Search outwards in the two-to-one projection. No per-frame physics.
  for(let n=0;n<=r;n+=2){
   for(let dy=-n/2;dy<=n/2;dy++)for(let i=0;i<=(dy===0&&n===0?0:1);i++){
    const dx=n-abs(dy)*2
    const a=round(px+(i?-dx:dx)),b=round(py+dy)
    if(valid(a,b)&&freeAt(a,b,sf,other))return [a,b,sf]
   }
  }
 }
 const near=(a,b,w,h)=>abs(a-x)<=w&&abs(b-y)<=h
 const makeDesk=()=>{
  const r=widthFor(k,'desk'),m=r*.60
  let blockers=[[375,204,5,3]]
  if(!g.furn.timer)blockers.push([333,200,15,6])
  if(!g.furn.lamp)blockers.push([416,225,8,3])
  blockers.push([362,196,13,6])
  // A narrow free spot to the left of the timer only fits a tumbler.
  if(k==='glass'&&x<339&&freeAt(311,202,'desk'))return [311,202,'desk']
  const point=find('desk',cap(x,310,435),cap(y,183,244),148,(a,b)=>{
   let [u,v]=plane(a,b,38,337,209)
   return u>=6+m&&u<=47-m&&v>=12+m&&v<=110-m&&a>=(g.furn.timer?313:max(356,348+r*.55))&&(k!=='pan'||a<=380)
  },blockers)
  return point
 }
 let p
 if(!force){
  if(k==='knife'&&(boardFace(x,y)||knifeCrossesBoard(x,y))){
   const rest=knifeRest()
   if(itemClear('knife',...rest,15)&&!placedKeys().some(q=>isDish(q)&&zoneOf(q)==='board')&&
      !placedKeys().some(q=>q!==key&&q!=='knife'&&dist(...pointOf(q),...rest)<20))return [...rest,'edge']
  }
  if(k!=='knife'&&(edible(k)?boardFace(x,y):onBoard(x,y))&&(!key||key===k)&&freeAt(...loc('board'),'board'))return [...loc('board'),'board']
  if(deskAt(x,y,8)||near(383,222,49,16)||deskCupboard(x,y)&&!g.layout.radio){
   p=makeDesk()
   if(options.target!==undefined){
    const others=placedKeys().filter(q=>q!==k&&zoneOf(q)==='desk')
    const overlaps=p&&others.some(q=>{
     const [a,b]=pointOf(q)
     const wt=widthFor(k,'desk')+widthFor(q,'desk')
     return abs(p[0]-a)<wt-1&&abs(p[1]-b)<(k==='glass'||q==='glass'?21:17)
    })
    if(!p||overlaps&&(others.length>=3||radioAtDesk()))p=deskPlan(k,x,y)||p
   }
   if(p)return p
   if(k!=='pet'&&options.target!==undefined)return moveSpot(k,cap(x,315,393),285,{beside:true})
  }
  if(deskCupboard(x,y)&&g.layout.radio&&standVacant()&&k!=='radio'&&freeAt(440,243,'stand'))return [440,243,'stand']
  if(bySeat(x,y)&&!petOnChair()&&freeAt(cx,cy,'chair'))return [cx,cy,'chair']
  if(inNest(x,y)){
   if(!['sleep','bed'].includes(pet.at)){
    const [l,r,a,b]=cushionLimits(k)
    p=find('nest',cap(x,l,r),cap(y,a,b),r-l+2*(b-a)+2,(u,v)=>u>=l&&u<=r&&v>=a&&v<=b)
    if(p)return p
   }
   // Never fall through to an inferred patch of floor behind a full bed.
   return besideNest(k)
  }
  const [uu,vv]=plane(x,y,102)
  if(uu>=138&&uu<=195&&vv>=3&&vv<=54&&y<=166){
   p=find('top',x,y,65,(a,b)=>{
    let [u,v]=plane(a,b,102),m=widthFor(k,'top')*.53
    return u>=143+m&&u<=190-m&&v>=(g.furn.rack?5+m:30+m*.55)&&v<=50-m
   });if(p)return p
  }
  if(near(118,131,15,9)&&k!=='pan'&&k!=='pillow'&&k!=='pet'&&freeAt(119,132,'shelf'))return [119,132,'shelf']
  if(isBench(x,y,5)&&x>=137&&x<=275){
   const r=widthFor(k,'counter'),m=r*.52
   p=find('counter',x,y,182,(a,b)=>{
    let [u,v]=plane(a,b,45)
    return a>141+r&&u>=5+m&&u<=137-m&&v>=1+m&&v<=44-m&&
      !panArea(a,b)&&!panGrip(a,b)&&!inBasin(a,b)&&!onBoard(a,b)&&
      (a+r<250||b>156)&&(a<222||b>=(k==='glass'?157:isPlate?147:edible(k)?151:146))&&
      (!isPlate||a<220||a>=234&&b>=143)&&
      (g.furn.board||abs(a-201)>r+11||b>148||abs(b-148)>16)
   },[[163,159,16,6],[238,131,15,7]])
   if(p)return p
   if(!g.furn.board&&k!=='knife'&&!key&&freeAt(...BOARD,'board'))return [...BOARD,'board']
   // A full counter can still release a cooked portion onto an open patch below it.
   if(k!=='pet')return moveSpot(k,cap(x+9,150,269),cap(y+92,239,283),{beside:true})
  }
 }
 const r=k==='pet'?19:widthFor(k,'floor')
 function clearFloor(a,b){
  if(hiddenFloor(a,b,r)||!balconyClear(k,a,b,r))return false
  const [u,v]=plane(a,b)
  const inset=max(9,r*.69)
  if(u<inset||v<inset||u>298-inset||v>298-inset)return false
  if(u<145&&v<48+inset*.50||u>=142&&u<=196&&v<56+inset*.55)return false
  if(u>195&&v<144){
   if(b<273&&a>8)return false
   if(b>342&&a>118)return false
  }
  if(a>=281-r&&a<=293+r&&b<250)return false
  if(b>=354&&b<=396&&a<105)return false
  if(abs(u-198)<5+r*.4&&v>106&&v<154||abs(v-145)<5+r*.45&&(u>190&&u<222||u>264&&u<304))return false
  if(abs(b-311)<14&&abs(a-234)<r+25&&k!=='ball'||abs(b-307)<14&&abs(a-168)<r+13)return false
  if(b>=280&&b<=323&&abs(a-232)<r+25&&b<295)return false
  if(a>309&&b<246+(a-322)*.46&&a<479)return false
  if(abs(a-cx)<r+18&&b<cy+23&&b>=cy-25)return false
  if(b>341&&abs(a-232)*.5+b>=449-r*.42)return false
  if(!g.furn.sketch&&b>340&&abs(a-190)<r+14&&abs(b-378)<16)return false
  if(!g.furn.flowers&&b>340&&abs(a-301)<r+10&&abs(b-382)<14)return false
  if(b>340&&!g.layout.potted&&k!=='potted'&&abs(a-146)<r+10&&abs(b-382)<13)return false
  if(k!=='ball'&&!g.layout.ball&&abs(a-271)<r+8&&abs(b-406)<(k==='pet'?13:9))return false
  if(a>=132&&a<=244&&b+a*.5<357+r*.19&&b+a*.5>299&&b-a*.5<174+r*.32)return false

  if(a>206&&a<278&&b+a*.5<334+r*.4)return false
  if(a<142&&a>46&&b<268&&abs(a-96)<46)return false
  if(a>=99&&a<=142&&b<269&&b+a*.5<321)return false
  if((a<174||a>276)&&b>=333&&b<357&&abs(a-231)*.5+b<395)return false
  return true
 }
 if(!force&&(abs(x-232)*.5+abs(y-309)>153||y<171||y<209&&x<141))return null
 if(!force&&!sub){
  if(['clock','window','shower','picture','calendar','shelf'].includes(options.target))return null
  if(options.target==='fridge'&&y<263||options.target==='cab'||options.target==='oven')return null
 }
 if(force&&!options.floorOnly){
  const sign=x>320?-1:1
  for(const [a,b] of [[x+sign*(23+r),y+7],[x-sign*(23+r),y+6],[x,y+22],[x,y-30]]){
   if(clearFloor(a,b)&&freeAt(a,b,'floor'))return [round(a),round(b),'floor']
  }
 }
 p=find('floor',x,y,force?175:72,clearFloor)
 // At a crowded edge, find the nearest free floor tile instead of snapping home.
 if(!p&&!force&&['porch','floor','rug','desk','counter','board','chair','bed','stand'].includes(options.target))
  p=find('floor',x,y,220,clearFloor)
 if(!p&&options.floorOnly)p=find('floor',242,302,275,clearFloor)
 else if(!p&&(force||sub))p=makeDesk()||find('floor',228,281,170,clearFloor)
 return p||null
}
function putHere(k,x,y,options){
 const p=moveSpot(k,x,y,options)
 if(!p)return false
 flatLayout(k,...p);return true
}
function parkBy(k,x,y){
 if(putHere(k,x,y,{beside:true}))return
 for(const [a,b] of [[216,265],[320,312],[211,365],[125,308]])if(putHere(k,a,b,{beside:true}))return
}
function petOnChair(){
 return live()&&!away&&!pet.hidden&&!pet.move&&dist(pet.x,pet.y,...place('chair'))<5
}
function manualHome(k,x,y,target){
 const near=(a,b,w=15,h=14)=>abs(x-a)<=w&&abs(y-b)<=h
 return k==='knife'&&hookHit(x,y,4)||k==='pan'&&(panArea(x,y)||panGrip(x,y))||
  k==='potted'&&near(146,376,15,20)||
  k==='duck'&&near(...off('tub',77,298))||k==='radio'&&standVacant()&&!pairClips(loc('lamp'),speakerHome)&&near(speakerHome[0],speakerHome[1]-10,19,17)||
  k==='cloth'&&near(-33,207,10,18)||k==='coral'&&near(-48,214,10,18)
}
function makeSpace(sf,x,y){
 // A pet sitting down must not cover an object already on the cushion.
 for(const q of placedKeys().filter(q=>zoneOf(q)===sf)){
  const pos=moveSpot(q,x,y,{beside:true})
  if(!pos)continue
  if(isDish(q)){dockDish(g[q],'room',pos[0],pos[1]);g[q].surface=pos[2]}
  else flatLayout(q,...pos)
  save(g)
 }
}
function moveSeat(){
 const here=placedKeys().filter(k=>zoneOf(k)==='chair')
 g.angle=(g.angle+1)%4
 g.chair=false
 for(const k of here){
  let [x,y]=place('chair')
  if(isDish(k)){g[k].x=x;g[k].y=y}
  else g.layout[k]=[x,y]
 }
}
function cutAt(x,y){
 const k=boardKey()
 if(!k||(!boardFace(x,y)&&dist(x,y,...off('board',201,138))>15))return false
 const food=kind(k)
 if(!cuts[food])return false
 const next=cuts[food]
 if(baskets.includes(k))g.stock[k]=next
 else g.foods[k]=next
 // Leave the paring knife flat on the outer edge of the board.
 const edge=moveSpot('knife',...loc('board'))
 if(edge)flatLayout('knife',...edge)
 else parkBy('knife',...off('board',201,169))
 room.chop=t+330;carry=null;save(g);sound('cut');return true
}
function flatKnife(x,y){
 poly([[x-4,y],[x+10,y-7],[x+15,y-3],[x+2,y+4],[x-1,y+4]],'acc5c4','506668')
 ln(x+2,y+3,x+13,y-3,'f5fffa');ln(x+3,y,x+9,y-3,'c4dad6')
 poly([[x-15,y+4],[x-3,y-2],[x,y+1],[x-12,y+7]],'ae6541','633f36')
 dot(x-10,y+4,'ffda80');dot(x-5,y+1,'ffda80')
}

// Two independent back pockets leave both plate positions usable.
const cubbies=[[166,226],[191,213]]
const stowable=['glass','knife','cloth','coral','duck','radio']
function stowed(k){return g.surfaces[k]==='cab'&&!!g.layout[k]}
function storedAt(x,y){
 if(room.cab!==3)return ''
 return stowable.find(k=>stowed(k)&&!lift(k)&&abs(g.layout[k][0]-x)<=10&&abs(g.layout[k][1]-y-4)<=8)||''
}
function pocket(k,x,y){
 if(room.cab!==3||!stowable.includes(k))return false
 if(!(x>=141&&x<=230&&y+x*.5>=283&&y+x*.5<=348&&y-x*.5>=96&&y-x*.5<=164))return false
 const pos=cubbies.filter(([a])=>!stowable.some(q=>q!==k&&stowed(q)&&g.layout[q][0]===a))
   .sort(([a,b],[c,d])=>dist(x,y,a,b)-dist(x,y,c,d))[0]
 carry=null
 if(!pos){sound('tap');return true}
 if(k==='glass'){if(g.tumbler.sink&&room.tap)faucet(false);g.tumbler.sink=false}
 flatLayout(k,...pos,'cab');sound('shut');save(g);return true
}
