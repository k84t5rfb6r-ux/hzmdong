// 可以拿起来的小物件：杯子、盘子、书、毛巾、番茄钟等
'use strict'
function envelope(x,y,s=1){
 let w=round(32*s),h=round(21*s);x-=round(w/2);y-=round(h/2);
 box(x,y,w,h,'fff6d7','896451',2)
 ln(x+1,y+h-2,x+w-1,y+2,'cd9c72');ln(x+w-2,y+h-2,x+1,y+2,'cd9c72')
 poly([[x+1,y+1],[x+w-2,y+1],[x+w/2,y+h*.63]],'fffbec','c89a72');E(x+w/2,y+h*.6,round(3*s),round(3*s),'ef7e68','ab563e')
}
function glassSpot(atTap){return atTap?[164,169]:[142,125]}
function drinkingGlass(x,y,level=0,s=1){
 // Bright open lip, clear sides, visibly rising waterline.
 const px=(a,b,c,d,color)=>R(x+round(a*s),y+round(b*s),max(1,round(c*s)),max(1,round(d*s)),color)
 const oval=(a,b,w,h,col,edge)=>E(x+a*s,y+b*s,w*s,h*s,col,edge)
 const rim='457e88'
 oval(0,-2,8,3,'bcdfdc',rim)
 px(-8,-19,17,18,rim);px(-7,-19,15,17,'d8f2ec')
 px(-5,-18,10,17,'e8f4df');px(4,-18,3,17,'b7deda')
 oval(0,-2,7,2,'a3d3d8');oval(0,-3,6,1,'eefef7')
 if(level>0){
  const h=round(12*level)
  px(-7,-h-3,14,h+1,'61bfd7')
  px(-5,-h-2,10,h+1,'72def2')
  oval(0,-3,7,2,'66c9df');oval(-1,-3,5,1,'86e2ee')
  oval(0,-3-h,7,2,'adf5f6','72ceee')
  px(-3,-4-h,5,1,white)
 }
 oval(0,-20,8,3,'b4dce0',rim)
 oval(0,-20,7,2,'edfffc');oval(0,-20,5,1,'98c8c8')
 px(-5,-18,2,10,'ffffff');px(-5,-6,2,2,'ffffff');px(5,-12,1,7,'ecfffd')
 px(-4,-22,6,1,'fffef0');px(-3,-1,7,1,'e8fcf5')
}

function book(x,y,k=0){
 for(let i of [-1,1]){let pts=[[x,y],[x+8*i,y-3],[x+14*i,y-3],[x+13*i,y+8],[x+7*i,y+8],[x,y+10]]
 poly(pts.map(([a,b])=>[a+i,b+2]),k?'75b3a0':'e17b57',ink);poly(pts,i<0?'fff6d5':'fffde9',line)
 for(let j=0;j<3;j++)ln(x+3*i,y+1+j*2,x+10*i,y-1+j*2,'dbc5a4')}
}
function radio(x,y,on,t){
 box(x-15,y-24,30,17,'926446',ink,5);box(x-12,y-22,24,14,'cca56e',null,4)
 box(x-15,y-17,31,20,'ad6544',ink,4);box(x-14,y-16,29,17,'ee8e57','bd643d',3)
 box(x-12,y-14,16,13,'5e6462','ffe6a8',3)
 for(let i=0;i<4;i++)R(x-10,y-12+i*3,12,1,'ae9471')
 R(x+6,y-13,6,3,on?'fbfba6':'7d8069')
 E(x+9,y-5,3,3,'fcd391','965934');dot(x+9,y-7,white);
 if(on&&t%7000<1800){let z=t%7000/100;let a=round(x+6+4*sin(z/5));E(a,y-23-z,2,1,ink);R(a+2,y-29-z,1,7,ink);R(a+2,y-29-z,3,2,ink)}
}
function duck(x,y){E(x,y-3,8,5,'ffc453','a86636');E(x-4,y-8,5,5,'ffdd64','a86636');R(x-10,y-8,4,3,'ed8345');dot(x-5,y-9,ink);E(x+2,y-3,3,2,'ffe897');R(x-6,y-12,3,1,'fffad8')}
function ball(x,y){
 E(x,y-7,8,8,'e87b5b','964f3f');E(x-1,y-8,7,6,'ffa86d')
 arc(x-5,y-9,8,7,-1.2,1.45,'fff8c5');arc(x-4,y-9,8,7,-1.3,1.7,'fff8c5');R(x-5,y-12,3,2,'fffceb')
}
function towelSprite(x,y,tone){
 const c=tone==='coral'?'f39878':'fff5d9',line=tone==='coral'?'fddba7':'63b2ac'
 box(x-9,y-25,19,26,c,'936a55',2);R(x-7,y-24,2,22,'fff6cf');R(x+5,y-24,2,22,mix(c,'663943',.19))
 R(x-8,y-5,17,2,line);R(x-8,y-8,17,1,line)

}

function plate(x,y,dirty=false,food='',scale=1){
 const a=scale;
 E(x,y+2*a,20*a,8*a,'b0d0d2','5e8190')
 E(x,y,21*a,8*a,'fffef3','5d8493')
 E(x,y,19*a,7*a,'87cbd4');E(x,y,17*a,6*a,'ffffee');E(x,y+1,13*a,4*a,'e6ede2')
 R(x-10*a,y-3*a,9*a,1,white)
 if(dirty){E(x+4*a,y,6*a,2*a,'e9b670');E(x+8*a,y-1,3*a,2*a,'d0985d')
 for(let [i,j] of [[-10,-2],[-5,2],[-7,0],[2,-3],[11,3]])R(x+i*a,y+j*a,2*a,a+1,'b67e52')}
 if(food)dishServing(x,y,food,a)
}
function tomato(x,y,mode,ratio,bell=0,pulse=0){
 let a=mode==='break',running=!!mode;
 x+=round(sin(bell*.038)*min(2,bell/220));
 shadow(x,y,15,5);
 E(x,y-1,14,5,'f6bd79','94533f');
 E(x,y-10,15,12,a?'7bc997':'eb6352',a?'45745e':'93463d')
 E(x-2,y-12,12,9,a?'a8ddb1':'ff8261')
 R(x-11,y-16,3,5,white);R(x-8,y-18,4,2,white);
 E(x,y-21,5,2,'62a465','44755b');leafShape(x,y-20,-8,-4);leafShape(x,y-20,8,-5)
 R(x,y-26,2,6,'447e50')
 E(x+2,y-9,9,8,'fff8d8','985c43')
 for(let i=0;i<12;i++)dot(x+2+6*sin(TAU*i/12),y-9-6*cos(TAU*i/12),'b78a54')
 if(running){
  arc(x+2,y-9,7,6,-PI/2,-PI/2+ratio*TAU,a?'398e76':'e65c42')
  ln(x+2,y-9,x+2+7*sin(pulse*TAU),y-9-7*cos(pulse*TAU),a?'51b188':'f39868')
  if(pulse*60%2<1)R(x-12,y-8,3,3,'fffaba')
 }
 ln(x+2,y-9,x+2+6*sin(ratio*TAU),y-9-6*cos(ratio*TAU),'704c42')
 E(x+2,y-9,1,1,'805642')
 if(bell>0){star(x-17,y-22,3,'ffed8b');star(x+18,y-26,2)}
}
// Short, round-ended pencil. Project each pixel onto the stroke so the
// outline stays one pixel wide while the tip sweeps over the page.
function littlePencil(ax,ay,tx,ty){
 const length=Math.hypot(tx-ax,ty-ay)
 if(length<2)return
 const u=(tx-ax)/length,v=(ty-ay)/length
 for(let y=floor(min(ay,ty))-3;y<=max(ay,ty)+3;y++){
  for(let x=floor(min(ax,tx))-3;x<=max(ax,tx)+3;x++){
   const d=(x-ax)*u+(y-ay)*v,h=((y-ay)*u-(x-ax)*v)*(u<0?-1:1)
   const n=abs(h),left=length-d
   if(d<-.5||left<-.5||n>min(2.8,1.25+d, .65+left*.48))continue
   let c='ac8072'
   if(left<1.8)c='473c38'
   else if(d>.55&&n<min(1.82,.4+d,left*.48-.25)){
    if(left<5.5)c=h>.65?'dbaf8a':'f5d7ae'
    else c=h<-.46?'f4dbbd':h>.56?'daa88f':'eec7a7'
   }
   dot(x,y,c)
  }
 }
 dot(tx,ty,'473c38')
}
function miniArt(k,x,y){
 if(ovenMenu[k]||Object.values(ovenMenu).includes(k)||Object.values(panMenu).includes(k))return snack(x,y,k,.83)
 if(k==='jelly')return jelly(x,y,{hue:currentHue()},.73)
 if(k==='timer')return tomato(x,y+2,'',0)
 if(k==='plate')return plate(x,y-7,false,'',.6)
 if(k==='flower')return blossom(x,y-9,5,'f7977d')
 if(k==='clock'){E(x,y-9,9,9,'fff9d4','9a6a49');ln(x,y-8,x-3,y-14,ink);ln(x,y-8,x+5,y-9,ink);return}
 if(k==='potted')return plant(x,y,.72)
 if(k==='pan'){E(x-3,y-10,10,6,'51646b',ink);ln(x+2,y-7,x+12,y,ink);return}
 if(k==='towel')return towelSprite(x,y+2,'coral')
 if(k==='board'){box(x-12,y-14,25,13,'ffce87','965c38');R(x-8,y-10,4,2,'9e6b43');R(x-2,y-6,8,1,'edaa66');return}
 if(k==='envelope')return envelope(x,y-10,.74)
 if(k==='pillow'){box(x-12,y-16,25,15,'fbeed2','bc856b',3);return}
 if(k==='radio'){box(x-12,y-17,25,16,'ef9955',ink,2);box(x-10,y-13,13,10,'725a47');E(x+7,y-8,3,3,'ffe092',ink);return}
 if(k==='lamp'){R(x-1,y-15,2,14,ink);E(x,y-2,7,2,'ffbc4b',ink);poly([[x-5,y-18],[x+5,y-18],[x+10,y-8],[x-10,y-8]],'ffcb61',ink);return}
 if(k==='chair'){box(x-8,y-19,16,13,'edb877',ink);box(x-10,y-10,20,5,'a9d594',ink);for(let a of [-7,6])R(x+a,y-6,2,6,ink);return}
 if(k==='tub'){box(x-11,y-12,23,10,'bcddcf',ink,4);E(x,y-13,13,4,'fffacb',ink);E(x,y-13,10,2,'82dbe5');return}
 if(k==='bed'){
  E(x,y-5,14,7,'92d0af','578672');E(x,y-9,14,7,'caf0c2','578672')
  E(x,y-9,11,5,'ffe09b','7ba783');box(x,y-17,11,7,'fffce0','ac8d69',2)
  R(x-3,y-4,5,3,white);return
 }

 if(k==='pencil')return littlePencil(x+7,y-18,x-7,y-3)
 if(k==='knife'){for(let i=0;i<4;i++)ln(x-8+i,y-3,x+4+i,y-16,'809590');for(let i=0;i<3;i++)ln(x+4+i,y-16,x+8+i,y-20,ink);return}
 if(k==='tap'){arc(x,y-10,7,6,PI,TAU,ink);R(x-8,y-10,3,9,'64858a');E(x+7,y-4,2,3,'78bce3');return}
 if(k==='bell'){E(x,y-13,7,7,'a2dcc4',ink);R(x-8,y-11,17,3,'ffdf8c');R(x,y-8,1,7,ink);return}
 if(['fridge','window','oven','jar','calendar','bottle'].includes(k)){
  const d={fridge:'a3debf',window:'99dfe9',oven:'f1ac74',jar:'f8d5ae',calendar:'fffce3',bottle:'a6dbde'}
  box(x-8,y-18,17,18,d[k],ink)
  if(k==='window'){R(x-7,y-10,15,2,white);R(x-1,y-17,2,16,white)}
  if(k==='fridge'){R(x-7,y-11,15,1,ink);R(x-5,y-8,2,4,'fffced')}
  if(k==='oven')box(x-6,y-12,13,9,'775c4c')
  if(k==='calendar'){R(x-7,y-17,15,4,'f39364');blossom(x,y-7,2,'ffba86')}
  if(k==='jar'||k==='bottle'){R(x-6,y-20,13,4,'bd8758');R(x-5,y-12,11,7,white)}
  return
 }
 drawItem(k,x,y,0,{})
}
function drawItem(k,x,y,t,j,amt=1){
 if(k==='cloth'||k==='coral')towelSprite(x,y,k)
 else if(k==='ball')ball(x,y)
 else if(k==='duck')duck(x,y)
 else if(k==='pan')pan(x,y-7,j.pan,t)
 else if(k==='radio')radio(x,y,j.music,t)
 else if(k==='potted')balconyHerb(x,y,t)
 else if(k==='letter')envelope(x,y-10)
 else if(k==='paper')box(x-16,y-24,32,24,'fff5d9','91765a',2)
 else if(k==='pet')jelly(x,y,j,amt)
 else snack(x,y,k,amt,t)
}
