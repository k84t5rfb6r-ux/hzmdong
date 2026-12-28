// 昼夜光照与墙上的光线拨杆
'use strict'
// The apartment and the sky have independent pixel scales and clocks.
let illumination=null;
function timeOfDay(ms){
 let d=new Date(ms),h=d.getHours()+d.getMinutes()/60+d.getSeconds()/3600;
 return hourLight(h)
}
function hourLight(h){
 let dawn=cap(1-abs(h-6.9)/1.65),sunset=cap(1-abs(h-18.4)/1.85);
 return {h,night:cap(max((6.9-h)/1.7,(h-18.4)/1.8)),even:max(dawn*.75,sunset),sun:cap(min((h-6)/2.5,(19.6-h)/2.5))}
}
// The dial adjusts light only. The clock, animal, kitchen and Pomodoro all keep Date.now().
const DIAL_X=325,DIAL_Y=88,DIAL_LENGTH=34
const daylightStops=[[0,6.72],[.24,8.36],[.50,12.35],[.625,16.98],[.765,18.44],[1,20.40]]
let dialTween=null
function dialMap(value,inverse=false){
 const j=inverse?1:0,k=1-j
 for(let i=1;i<daylightStops.length;i++){
  const a=daylightStops[i-1],b=daylightStops[i]
  if(value<=b[j])return a[k]+(b[k]-a[k])*cap((value-a[j])/(b[j]-a[j]))
 }
 return daylightStops[daylightStops.length-1][k]
}
function dialLight(ms,dial){
 if(!Number.isFinite(dial)){
  let a=timeOfDay(ms)
  a.knob=a.h<5.55?1:dialMap(a.h,true)
  a.auto=true
  return a
 }
 const knob=cap(dial)
 return {...hourLight(dialMap(knob)),knob,auto:false}
}
function roomLight(ms,s){
 const preview=drag?.k==='dial'&&Number.isFinite(drag.preview)
 const out=dialLight(ms,preview?drag.preview:s.lightDial)
 if(dialTween&&!preview&&t<dialTween.end){
  let u=cap((dialTween.end-t)/340),f=u*u*(3-2*u)
  for(const name of ['h','night','even','sun','knob'])out[name]+=(dialTween.from[name]-out[name])*f
 }
 return out
}
function onDial(x,y){
 return x>=303&&x<=337&&y>=69&&y<=130
}
function dialValue(x,y,d,sliding){
 let a=cap((y+(sliding?d.pad:0)-DIAL_Y)/DIAL_LENGTH)
 if(!sliding&&d.x<=319){
  if(y<92)return 0
  if(y<108)return .50
  return 1
 }
 if(y<=DIAL_Y-2||a<.04)return 0
 if(y>=DIAL_Y+DIAL_LENGTH-1||a>.96)return 1
 if(abs(a-.5)<.04)return .5
 if(abs(a-.765)<.025)return .765
 return a
}
function startDial(x,y){
 const at=roomLight(now,g).knob
 const off=DIAL_Y+at*DIAL_LENGTH-y
 drag.pad=x<=319?5:(abs(off)<=4?off:0)

 sky.style.cursor='ns-resize'
}
function moveDial(x,y){
 if(!drag.sliding&&abs(y-drag.y)<(screenScale<1?4:2))return
 drag.sliding=true
 drag.preview=dialValue(x,y,drag,true)
 dialTween=null
 skyLast=-5000
}
function setDial(v,immediate=false){
 const from=roomLight(now,g)
 if(v==null)delete g.lightDial
 else g.lightDial=cap(v)
 dialTween=immediate?null:{from,end:t+340}
 skyLast=-5000
 save(g)
}
function dropDial(d,x,y){
 const scrub=d.sliding||abs(y-d.y)>=(screenScale<1?5:3)
 const v=dialValue(x,scrub?y:d.y,d,scrub)
 setDial(v,scrub)
 sound('tap')
}
// Ivory plate on the wall beside the curtain. Sunrise, noon and a crescent.
function drawDial(sun){
 const x=DIAL_X,y=DIAL_Y
 const faceplate=[[308,75],[310,74],[330,84],[331,86],[331,126],[329,128],[309,118],[308,116]]
 poly(faceplate.map(([u,v])=>[u+1,v+2]),'bb915f','cba473')
 poly(faceplate,'ffe4b5','956846')
 poly([[309,76],[310,75],[329,85],[330,87],[330,125],[329,126],[310,117],[309,115]],'fff4d1')
 ln(310,76,329,85,'fffff1');R(309,78,1,37,'fffbed')
 ln(310,117,329,126,'e5b476')
 const X=x-10,Y=y-5
 // Amber dawn on a horizon
 E(X,Y+1,3,3,'ffa35e','ce7141')
 R(X-4,Y+2,9,2,'fff4d1');R(X-5,Y+2,11,1,'b96944');R(X-3,Y+4,7,1,'ed9852')
 dot(X,Y-4,'c76c40');dot(X-4,Y-2,'dc8040');dot(X+4,Y-2,'dc8040')
 const cy=Y+17
 for(let i=0;i<8;i++){
  let a=TAU*i/8
  ln(X+4*cos(a),cy+4*sin(a),X+5*cos(a),cy+5*sin(a),'d58d39')
 }
 E(X,cy,3,3,'ffcb51','d78c37');R(X-1,cy-2,2,1,'fffbd5')
 const b=Y+31
 E(X,b,4,4,'6879a3')
 E(X+2,b-2,3,3,'fff4d1')
 dot(X+3,b-2,'7881a5')
 // Recess and porcelain slider. The little mint stud indicates clock sync.
 box(x-2,y-2,5,39,'b58a63','9c704c',2)
 R(x,y,1,35,'7c664c')
 for(const f of [.0,.5,.765,1])R(x-3,y+round(DIAL_LENGTH*f),1,1,'a06a43')
 const v=y+round(sun.knob*DIAL_LENGTH)
 const active=drag?.k==='dial'&&!panel
 box(x-5,v-2,11,8,'bd8253','835940',3)
 box(x-5,v-4,11,9,active?'ffd178':'ffd597','825940',3)
 box(x-4,v-3,9,6,active?'ffe59a':'fff9de',null,2)
 R(x-2,v-3,5,1,'fffef5')
 E(x,v,2,2,sun.auto?'73b5a4':'f4a452',sun.auto?'468379':'ce723e')
 dot(x-1,v-1,'fffee9')
}

// Precompute only geometry. Scrubbing the day never rebuilds the lighting field.
function glow(s){
 const [lx,ly]=loc('lamp',s);const key=[lx,ly,!!s.lamp,!!s.hot].join()
 if(illumination?.key===key)return illumination
 const plane=()=>new Float32Array(W*H)
 const l=illumination={key,lamp:plane(),local:plane(),depth:plane(),beam:plane(),shade:plane(),light:plane()}
 for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){
  const dst=(X,Y,a,b)=>max(0,1-((x-X)/a)**2-((y-Y)/b)**2)**2
  let lamp=s.lamp?dst(lx+100,ly-9,109,115)+.78*dst(lx+99,ly-12,54,55)+.53*dst(368,389,146,77):0
  let top=0
  if(s.lamp&&y<220&&x<344)for(let j=0;j<9;j++){
   let dx=kitchenLights[j]
   top+=dst(135+dx,139-dx*.5+16*abs(sin(PI*dx/82)),24,25)
  }
  const u=x-100,v=y-8,d=v-u*.50+31,fire=s.hot?dst(338,139,56,39):0
  const porch=cap(min((v+u*.5-430)/8,(v-u*.5-193)/8))
  l.local[i]=u+v*1.28-735
  l.depth[i]=v>224&&abs(d-132)>=3?cap(min((d-70)/15,(199-d)/32))*.76:0
  l.beam[i]=dst(484,172,116,118)*.36
  l.shade[i]=(1-porch)*(1-.7*cap(lamp+top*.72+fire*.5))
  l.light[i]=min(1,dst(332,258,312,209)*.56+lamp*.69+top*.7+fire*.48)
  l.lamp[i]=lamp*.9+top+.4*fire
 }
 return l
}
// While the light stays the same, a pixel with the same colour as last frame
// gets the same tint. Only changed pixels go through the arithmetic again.
const tintFrom=new Uint32Array(W*H),tintTo=new Uint32Array(W*H)
let tintKey=''
function tintScene(ms,s,state=roomLight(ms,s)){
 const l=glow(s),cover=s.curtain??(s.blind?1:0)
 const {h,night,even}=state,drift=(h-12)*5
 const lux=state.sun*(1-cover),shadeScale=(.14+(1-night)*.28)*cover
 const sunset=even*.58,bulb=.17+.59*night
 const px=pixels,key=[l.key,h,night,even,state.sun,cover].join('|')
 if(key!==tintKey){tintKey=key;tintFrom.fill(0)}
 for(let i=0;i<px.length;i++){
  const c=px[i];if(!c)continue
  if(c===tintFrom[i]){px[i]=tintTo[i];continue}
  let local=l.local[i]+drift,pattern=0
  if(l.depth[i]>0&&local>=0&&local<=145&&abs(local-71)>=3)
   pattern=l.depth[i]*min(1,local/16,(145-local)/16)
  const sun=lux*(pattern+l.beam[i]),shade=l.shade[i]*shadeScale
  const lit=l.light[i]*night,cool=night*.88-lit*.77,gold=min(1,sunset+l.lamp[i]*bulb)
  const r=min(255,(c&255)*(1-.54*cool-.04*gold-.16*sun-.84*shade)+cool*13+gold*44+lit*10+88*sun+22*shade)
  const green=min(255,((c>>8)&255)*(1-.54*cool-.17*gold-.21*sun-.78*shade)+cool*12+gold*20+lit*7+77*sun+32*shade)
  const b=min(255,((c>>16)&255)*(1-.39*cool-.26*gold-.22*sun-.53*shade)+cool*51+gold*5+lit*5+48*sun+69*shade)
  tintFrom[i]=c
  px[i]=tintTo[i]=(0xff000000|(b<<16)|(green<<8)|r)
 }
}
