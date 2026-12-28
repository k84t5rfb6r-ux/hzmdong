// 运行时状态：g 是存档，room / pet / drag 等只活在当前页面。全局变量集中在这里
'use strict'
const $=id=>document.getElementById(id),canvas=$('home'),context=canvas.getContext('2d'),frameData=new ImageData(new Uint8ClampedArray(world.buffer),W,H),sky=$('sky'),bg=sky.getContext('2d'),main=document.querySelector('main'),form=$('name'),given=$('given'),answer=$('answer'),paperView=$('paperView'),paperCtx=paperView.getContext('2d'),overlayData=new ImageData(new Uint8ClampedArray(modal.buffer),W,H);
let g=initial(),now=Date.now(),t=performance.now(),panel='',drag=null,mouse=[-100,-100],zoom=1,screenScale=1,skyLast=-5000,modeStart=0;
const currentHue=()=>g.hue,rand=(a,b)=>a+(b-a)*Math.random(),dist=(x,y,a,b)=>Math.hypot(x-a,y-b);
let away=null,windowPet=null
let room={curtain:g.blind?1:0,curtainAt:0,wet:false,tap:false,stove:false,cal:0,wiggle:0,cab:-1,drawer:false,roll:0,pot:0,ring:0,rub:0,steam:0,bell:0,
 rinse:0,filling:0,unmaking:0,running:'',volley:null,soap:-1,soapAt:0,dry:0,breeze:false,bloom:false,chop:0,mealAt:0,mealMove:false,curious:0},
 pet={x:242,y:264,at:'rug',talk:0,jump:0,smile:0,blink:0,nextBlink:0,nextAct:0,nextTalk:0,untilWake:0,move:null,hidden:false,lines:0},
 carry=null,marks=[],burst=[],birthAt=-5000,pouring=-5000,melt=-5000,readAt=0,focused=false;
function live(){return g.stage==='live'}
function awake(){return !away&&live()&&pet.at!=='sleep'}
function free(){return !away&&live()&&!ill(g,now)&&!g.heatAt}
function guides(){return free()&&!g.refuses&&!pet.hidden}
function sleeping(){return live()&&bedtime(g,now)&&now>=max(pet.untilWake,g.restedUntil)}
function tuckedIn(){return live()&&pet.at==='sleep'&&!!g.napUntil}
