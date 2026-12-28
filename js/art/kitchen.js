// 厨房：层架、刀钩、灶台、烤箱、抽屉、冰箱外观
'use strict'
function shelf(s,t){
 front(51,1,82,75,5,'e7d6a8')
 for(let a of [58,119])B(a,1,4,9,71,12,wood)
 B(50,0,85,14,81,4,oak)
 for(let a of [65,78]){
 let [x,y]=P(a,7,85);
 cyl(x,y,5,3,11,['fff7d1','cd995f','eabe7d','88634e']);cyl(x,y-11,6,3,2,wood);box(x-3,y-9,6,5,'fff0ce');R(x-3,y-10,1,3,white)}
 // The glass can leave the coaster. There is no second glass behind it.
 const [cx,cy]=glassSpot(false)
 E(cx,cy,11,4,'c18a55','9c6e49');E(cx,cy-1,10,3,'efc375')
 E(cx,cy-1,8,2,'f8dfa6')
 if(s.glassOnShelf)drinkingGlass(cx,cy-1,s.glassLevel,.91)
 L([61,4,69],[126,4,69],'805546');L([61,4,68],[126,4,68],'c98a56')
 for(let i=0;i<4;i++){
 let [x1,y1]=P(i===2?60:i===0?78:i===1?92:107,4,69),dx=round(sin(t*.008+i)*(s.wiggle?3:0));
 if(i===2)continue
 else if(i===3){box(x1-2,y1,5,10,'dda260',ink);box(x1-5,y1+7,11,15,'efbf83','996444',3);R(x1-3,y1+10,1,9,'ffda9e')}
 else {ln(x1,y1,x1+dx,y1+13,ink);ln(x1+1,y1+2,x1+1+dx,y1+14,'af794f');E(x1+dx,y1+14,3,4,i?'d19451':'b1cfca',i?'8c613f':'677c77');dot(x1+dx-1,y1+12,white)}
 }}
// A separate hook on the wall, clear of the top shelf and tile border.
const HOOK=[207,80]
function hookHit(x,y,slop=0){
 const [u,v]=HOOK
 return abs(x-u)<=8+slop&&y>=v-3-slop&&y<=v+30+slop
}
function wallKnife(s){
 const [x,y]=HOOK
 box(x-4,y-2,9,7,'ce9258','986237',2)
 R(x-2,y-1,5,2,'ffce87')
 if(s.noKnife){
  box(x-1,y+1,4,6,'b38754','755537',1)
  R(x,y+2,2,2,'ffdf94');return
 }
 // A notched cherrywood grip with a brass hanging eye.
 box(x-3,y+2,7,13,'aa593a','734333',2)
 R(x-2,y+4,1,9,'ed9862');R(x+2,y+4,1,9,'92462f')
 box(x-1,y+3,3,3,'ffe195','7a4931',1)
 R(x,y+3,2,2,'ffe4a2');dot(x,y+10,'ffd883')
 poly([[x-3,y+15],[x+5,y+15],[x+5,y+21],[x+4,y+25],[x+1,y+28],[x-3,y+30]],'a4c1c5','4e6266')
 R(x-2,y+16,2,12,'cde1dd')
 path([[x+4,y+16],[x+4,y+21],[x+3,y+24],[x,y+27],[x-2,y+28]],'fffef0')
 R(x+1,y+17,1,4,'e4f5ef')
 box(x-4,y+13,10,3,'ffcd86','80523b',1)
}
function kitchen(s,t,inside){
 // A continuous counter, its only fronts are a single pull-out and the oven.

 B(5,2,137,39,2,37,['fff4dd','b3b98d','ebc68f','a57856'])
 front(6,42,135,3,4,'b67c54','9b6e50')
 L([7,42,6],[140,42,6],'e7aa72')
 for(let u of [7,68,136])front(u,42,5,7,31,'f0bf82','a97651')
 for(let j of [0,1])L([8,43,37-j],[141,43,37-j],j?'daa469':'996949')
 // Sliding dish drawer.
 if(s.cab===3){
  front(74,43,61,7,29,'9e6847','805c40')
  front(76,43,57,9,26,'694834')
 }else{
  front(74,43,61,7,29,'fff7dd','9b754d')
  front(77,43,55,10,23,'f9eed2','e3c796')
  L([77,43,32],[132,43,32],white)
  cabinetHandle(104,44,25)
 }
 ovenFace(s,t)
 B(4,1,139,43,38,5,wood,1);B(4,1,139,43,43,2,oak,1)
 L([5,45,43],[141,45,43],'fff7ca')
 T(8,4,130,36,45,'fff0d2')
 B(65,9,39,25,45,1,steel,3);T(68,12,33,19,46,'668789','52686e');T(71,14,29,15,46,'93b8b7');T(75,18,20,8,46,'a7c9c0')
 let x=150,y=158; // large silver tap
 arc(x+7,y-10,8,8,PI,TAU,'50676e');arc(x+7,y-10,7,7,PI,TAU,'f1fcf1')
 for(let i=0;i<4;i++){arc(x+7,y-10,8-i,8-i,PI,TAU,['53656a','ecfcf6','a7c4c8','657876'][i])}
 box(x-1,y-11,5,13,'acccd0','586363');R(x,y-10,1,10,white);box(x+12,y-12,5,6,'dbeae0','536771')
 E(x+1,y+1,4,2,'abc2be',ink)
 if(s.tap){for(let i=0;i<13;i++)R(x+13,y-6+i,3,1,(i+floor(t/90))%3?'9be9f4':white);E(x+14,y+7,6+round(sin(t/120)),2,'b7e9e9',white)}
 B(6,8,26,32,45,2,steel,2)
 {const [x,y]=HOB
 E(x,y+3,14,8,'505b5e','434e51')
 if(s.hot){E(x,y+3,16,9,'ff9439','cd6032');E(x,y+2,14,8,'ffecac');for(let i=-1;i<=1;i++)E(x+i*9,y+8-2*abs(i),2,3+sin(i+t/104),'ffd06b')}
 if(!s.noPan)pan(x,y,s.pan,t)}
 if(s.cab===3)cupboard(inside)
}
function pan(x,y,k,t){
 cyl(x,y+3,15,8,5,['536069','40474a','7e8b8f','414549']);E(x,y-2,13,6,'434e58','99a7a1')
 {
  // Low profile connector and beech handle, clear of the chopping board.
  poly([[x+9,y+3],[x+13,y+1],[x+19,y+4],[x+17,y+9],[x+10,y+6]],'7c8582','444849')
  ln(x+12,y+2,x+16,y+4,'d3dad0')
  poly([[x+15,y+7],[x+16,y+4],[x+19,y+3],[x+35,y+11],[x+36,y+13],[x+34,y+17],[x+32,y+17],[x+15,y+9]],'a56340','684835')
  poly([[x+16,y+7],[x+18,y+4],[x+34,y+12],[x+35,y+13],[x+33,y+15],[x+31,y+15]],'dc9561')
  ln(x+18,y+5,x+32,y+12,'ffe0a1')
  dot(x+17,y+7,'ffe8b7');R(x+31,y+12,2,2,'744332')
  dot(x+32,y+14,'ffd195')
 }
 if(k){if(k==='egg'){E(x,y-2,10,4,'dbcba0','d49c5c');E(x-1,y-4,4,3,'ec9b27');R(x-3,y-5,2,1,white)}else snack(x,y-1,k,.78,t);if(k==='egg')for(let i=0;i<4;i++)dot(x+round(sin(i+t/170)*12),y+sin(t/190+i)*4,white)}
}
function refrigerator(s,t){
 let x=80,y=195;
 // The centre line of the bathroom wall is u=196. Keep even the
 // feathered outer edge of the contact shadow inside the kitchen.
 for(let d=3;d>=1;d--){
  const shade=['','ab8866','c9a47a','e3c193'][d]
  face([[145,47,0],[184,47,0],[189+d,6,0],[189+d,49,0],[184,54+d,0],[146,54+d,0],[142,52,0]],shade)
 }
 B(144,3,45,50,0,6,['b4bba6','67958b','809f89','586b60'],4)
 B(143,3,47,47,5,97,['edfff0','83bead','d2f4da','517a72'],4)
 L([190,9,8],[190,9,99],'b0dcca')
 for(let j=0;j<2;j++){
 let z=j?69:6,h=j?33:61;
 B(143,48,47,7,z,h,['eaffec','8ec8b5',j?'cdf3da':'baebcc','49776e'],2)
 front(146,55,41,z+3,h-6,j?'c9f0d6':'b2e5c7')
 for(let d=0;d<2;d++)L([147,55,z+h-2-d],[186,55,z+h-2-d],d?'daf4cb':'f3ffdb')
 L([187,55,z+4],[187,55,z+h-4],'eaffeb');L([186,55,z+5],[186,55,z+h-6],'dcf9d6')
 let a=j?76:43;
 B(178,55,4,5,a,17,['ffffee','b2905f','fff0ad','877553'],1)
 L([181,60,a+1],[181,60,a+15],'fffce4')}
 // bright apple magnet
 E(128,179,4,5,'e7785a','b35c46');E(132,177,4,5,'ee8160','b35c46');E(130,179,3,4,'eb6d50')
 ln(130,174,129,170,'705349');leafShape(130,173,5,-4);R(126,177,2,2,'ffe9ad')
 blossom(118,214,3,'fff7e0')
 if(s.chill){R(116,197,3,3,'58b5be');dot(117,197,white)}

}
function eggSpot(i){return off('rack',...P(179-i*12,20,108))}
function cabinetHandle(u,v,h){
 L([u-9,v,h],[u+9,v,h],'9a6a45')
 for(let j of [-8,8]){let [x,y]=P(u+j,v,h);E(x,y,2,2,'ad7242','875735')}
 for(let a=0;a<3;a++)L([u-9,v+2,h+a],[u+9,v+2,h+a],['87583b','d78b42','ffe19b'][a])
}
function ovenFace(s,t){
 const open=s.ovenOpen,heat=s.bake>0,food=s.oven&&!s.bakedHeld
 front(14,43,52,6,31,'c27b4e','8a563d')
 front(15,43,50,8,28,'f2ab72','fed097')
 front(17,44,46,9,21,open?'5b443e':heat?'984931':'5b6968','894e34')
 front(20,44,40,11,16,open?'503c38':heat?'dd7841':'364c50','e5ba87')
 if(!open){
  for(let i=0;i<2;i++)L([24,44,12+i],[33,44,22+i],heat?'ffcd71':'5a7270')
  for(let z of [15,25])L([21,44,z],[59,44,z],heat?'ffb452':'536668')
  cabinetHandle(38,46,28)
 }else{
  T(15,44,49,14,8,'ea9a67','884e3c')
  T(18,45,43,11,9,'57483b','fed6a9')
  for(let i=0;i<3;i++)L([21,47+4*i,10],[58,47+4*i,10],'a7937e')
  L([16,58,8],[64,58,8],'ffd393')
 }
 for(let a of [19,26,59]){let [x,y]=P(a,44,33);E(x,y,2,2,a===59?(heat?'ff5446':'875b45'):'ffedc3','885137');dot(x,y-1,'fffccc')}
 if(food){
  ovenServing(s.oven,open)
  if(!open)cabinetHandle(38,46,28)
 }
}
function cupboard(inside){
 // The back, bottom, contents, near side and fascia are distinct layers.
 B(76,45,54,37,7,5,wood)
 T(78,45,50,36,12,'f8daac','b58352')
 for(let j of [52,64,76])L([78,j,12],[128,j,12],'f3ce94')
 B(76,45,2,36,12,9,oak)
 inside?.()
 B(128,45,2,36,12,9,oak)
 B(76,81,54,3,7,14,cream)
 front(78,84,50,9,10,'fff8dc','e4cca6')
 L([77,84,20],[129,84,20],'fffdf0')
 cabinetHandle(103,85,14)
}
