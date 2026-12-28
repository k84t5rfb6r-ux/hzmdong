// 全屏面板的画面：冰箱内部、信纸、起名牌、日历
'use strict'
const fridgeSlots=[['solid',120,207],['veg',174,207],['loaf',228,207],['fruit',142,259],['liquid',211,259]]
function openFridge(x,y,g,m,t){
 // Cutaway with a pull-out work board. The shelves serve as the interaction surfaces.
 box(67,42,204,255,'51756e','44695f',20);box(70,39,200,253,'91c5ae','3c685e',18)
 box(76,39,201,250,'caf0d1','426f64',17);box(80,42,193,241,'ecffed','e9fff4',13)
 box(87,49,179,227,'94c0b4','649184',10);box(95,54,163,216,'a9d0ca','7db1a8',9)
 box(102,57,148,208,'d3e8d9','8bbab2',7);box(102,59,148,85,'b6cfd0','7e9e9e',7)
 box(108,63,136,79,'e2f3ec',null,5);box(150,57,53,7,'fffce1','95bcb4',3)
 for(let i=0;i<9;i++)box(147+i*7,72,3,9,'bbdbd8',null,1)
 for(let y of [147,218,267]){
 poly([[90,y],[104,y-10],[249,y-10],[262,y]],'f0fdf3','74a69f');box(90,y,173,6,'a1cdc6','61958d');R(93,y,166,2,'f7fff6')
 }
 box(94,231,165,31,'bcdfd1','9ab9ab',4);box(146,234,59,7,'93b8ad','e1f5e5',3)
 // Open door and shelves
 poly([[274,51],[373,74],[378,81],[378,307],[373,312],[274,281]],'91c8b1','487d71')
 poly([[278,55],[366,77],[370,83],[370,299],[365,302],[278,278]],'f4fff0','72a595')
 poly([[287,68],[360,87],[360,289],[287,267]],'cce7d5','9ac4af')
 for(let y of [124,185,245]){
 poly([[282,y],[353,y+19],[360,y+13],[294,y-4]],'f4ffef','85b9aa')
 poly([[282,y-14],[353,y+6],[353,y+20],[282,y+1]],'abd8c7','719d91')
 ln(284,y-13,351,y+6,white)
 }
 for(let y of [66,252]){box(269,y,12,17,'c7d6bb','668a7b');R(272,y+1,3,15,'fff8cf')}
 box(376,128,9,62,'eec479','845f45',4);R(378,133,2,51,'fff2c0')
 // Counter ledge
 poly([[67,286],[270,286],[297,349],[297,358],[40,358],[40,349]],'d39764','946545')
 poly([[67,286],[270,286],[297,349],[40,349]],'ffe1ad','a67649')
 R(43,349,251,2,'fff0c4')
 for(let y of [296,319,336]){let u=round((y-286)*.4);R(68-u,y,202+u*2,1,'f6c987');R(67-u,y+1,202+u*2,1,'ffeabd')}
 if(g.stage==='start'){
 let ready=g.elapsed>=CHILL;
 let cupPos=g.cup?[94,333]:[174,212],trayPos=g.tray?[215,334]:[176,142];
 if(!m.dragTray){
 shadow(...trayPos,33,4,'598887',.18);
 mold(...trayPos,g,t,g.filled,ready,m.level)}
 if(!m.dragCup){shadow(...cupPos,24,5,'548a81',.24);snack(...cupPos,g.filled?'glass':'potion',2.13)}
 if(g.elapsed&&g.filled&&!g.tray){
 let n=rng(82);for(let i=0;i<g.elapsed/3100;i++){let x=round(114+n()*120),y=round(96+n()*43);if(abs(x-176)>36)star(x,y,i%2+1,white)}
 }
 }else if(g.stage==='live'){
 // Four fresh foods and a drink. A second silhouette shows bonus stock.
 for(let [n,x,y] of fridgeSlots){
  const food=g.stock[n]
  if(!food||g.layout[n]||m.held===n)continue
  const more=min(2,g.extra[n]?.length||0)
  shadow(x,y+1,17,4,'679e94',.26)
  for(let i=more;i>=0;i--) snack(x+4*i,y-4*i,food,1.5,t)
 }
 if(m.hidden){shadow(174,141,35,6);jelly(174,141,m.appearance,1.85)}
 }
 if(m.dragCup&&!m.pouring)snack(x,y+15,'potion',2)
 if(m.dragTray)mold(x,y+24,g,t,g.filled,g.elapsed>=CHILL)
}
function pageArt(x,y,w,h,color='fff8dc'){
 box(x+4,y+7,w,h,'635b55','685545',4);box(x+2,y+4,w,h,'d4bd92','9d7b61',4);box(x,y,w,h,color,'8b7058',4)
 R(x+4,y+2,w-9,2,white);R(x+2,y+5,2,h-10,white);R(x+5,y+h-3,w-9,1,'f1dcad')
 poly([[x+w-18,y+h-1],[x+w-1,y+h-18],[x+w-1,y+h-1]],'b3845e','9c7450')
 poly([[x+w-18,y+h-1],[x+w-1,y+h-18],[x+w-18,y+h-18]],'efd6a0','b89362')
}
function notePage(k,strokes){
 pageArt(80,84,304,211)
 if(k==='paper'){
 for(let j=123;j<280;j+=19)R(98,j,261,1,'e8dac0')
 for(let a of strokes){
 if(!a.length)continue;
 if(a.length===1)R(...a[0],2,2,ink);
 else {path(a,'666353');path(a.map(([x,y])=>[x,y+1]),'827966')}}
 for(let i=0;i<4;i++)R(350+i*4,96,2,3,'b5b496')
 // Close keeps the draft. Only the wax seal can send a letter.
 const ready=hasInk(strokes)
 E(232,324,19,19,ready?'dc7655':'c8c3ae',ready?'8b5949':'a19b86')
 E(232,324,15,15,ready?'e79067':'e1daca',ready?'bb583d':'ada794')
 envelope(232,323,.78)
 if(!ready)R(230,321,5,4,'bdb5a1')
 E(382,83,14,14,'fff3ce','996f56')
 for(let i=-1;i<=1;i++){ln(376,77+i,388,89+i,'9b6751');ln(376,89+i,388,77+i,'9b6751')}
 if(strokes.length){
  E(117,324,14,14,'fff3ce','996f56')
  arc(116,326,7,6,-PI*.6,PI*.59,'986e53');arc(116,326,8,7,-PI*.6,PI*.59,'986e53')
  poly([[108,319],[116,315],[116,323]],'996750')
 }

 }else{
 blossom(232,119,6,'ffd479');leafShape(221,123,-8,-4);leafShape(243,123,8,-4);
 R(145,228,175,1,'ecdcbc');R(182,232,101,1,'eddcc2')
 }
}
function veiling(a=.43){
 // Same result as mix() for every pixel, with each channel looked up once.
 const table=[0,8,16].map(shift=>Uint32Array.from({length:256},(_,i)=>round(i*(1-a)+(col('233c4b')>>shift&255)*a)<<shift>>>0))
 const px=pixels,[red,green,blue]=table
 for(let i=0;i<px.length;i++){
  const v=px[i]
  if(v)px[i]=0xff000000|red[v&255]|green[v>>8&255]|blue[v>>16&255]
 }
}

function namePlate(){
 pageArt(141,117,182,177);
 jelly(232,183,{hue:g.hue,mood:1,squash:.17*sin(t/410),blink:t%4300<140},1.65)
 box(193,198,37,34,'fffef2','d0bb94',5);R(197,230,29,2,focused?'6a997c':'a89776')
 for(let j=0;j<2;j++){
 let x=178+j*48,p=g.gender===j?j?'ffbdad':'a5d9ee':'f9ebc8',k=j?'a95247':'3d7a97';
 box(x-18,248,37,32,p,g.gender===j?k:'ccae7d',7)
 E(x-1,261+j,7,7,p,k);arc(x-1,261+j,6,6,0,TAU,k)
 if(j){R(x-2,268,3,8,k);R(x-6,271,11,2,k)}
 else {for(let d=0;d<2;d++)ln(x+4,256+d,x+10,250+d,k);R(x+5,250,7,2,k);R(x+10,250,2,8,k)}
 }
 let c=g.gender!==null&&given.value?'659e78':'b5bb9e';box(267,248,38,31,c,'809276',7);
 for(let j=0;j<4;j++)path([[276,261+j],[282,267+j],[294,255+j]],'fff7da')
}
function showOverlay(){
 if(!panel)return
 let [x,y]=mouse;
 if(panel==='fridge'){
 let mixCup=t-pouring;
 openFridge(x,y,g,{pouring:mixCup<705,level:mixCup<705?cap((mixCup-105)/493):undefined,hidden:pet.hidden,held:drag?.moved?drag.k:null,dragCup:drag?.k==='cup'&&drag.moved||mixCup<705,
 dragTray:drag?.k==='tray'&&drag.moved,appearance:appearance()},t)
 if(mixCup<705){
 let u=cap(mixCup/680);let n=tinted(g);let h=round(sin(PI*u)*9)
 // The liquid leaves the tipped glass and spreads into a single pool.
 poly([[138,251-h],[160,227-h],[191,253-h],[174,278-h]],'e6fcf2','568390')
 let a=cap(u/.83),p=round(30*a);
 poly([[142+p,251-h+round(22*a)],[158+p,232-h+round(21*a)],[188,253-h],[173,274-h]],n[2])
 ln(143,249-h,157,234-h,white)
 ln(174,277-h,190,254-h,'649daa')
 const top=round(269-h),bottom=309,flow=cap(u*6.4),tail=cap((u-.8)*6);
 if(tail<flow){
  for(let i=0;i<5;i++)ln(179+i+round(34*tail),top+round((bottom-top)*tail),179+i+round(34*flow),top+round((bottom-top)*flow),i===0?n[1]:i<3?n[3]:n[2]);
  if(flow===1){let r=round(3+4*abs(sin(PI*u*4)));E(215,309,r,2,n[3]);R(215-r,308,r-1,1,white)}
 }
 }
 }else if(panel==='name')namePlate()
 else if(panel==='paper'||panel==='reply')notePage(panel,marks)
 else if(panel==='seal'){envelope(232,196+round(sin(t/400)*3),5.4)}
 else if(panel==='calendar'){
 pageArt(166,124,132,126)
 R(167,125,130,29,'ef9675')
 for(let i=0;i<5;i++)box(182+i*23,116,6,18,'92795c','644737')
 let a=age(g,now);num(232,180,a,'795640',a<1000?7:4)}
}
