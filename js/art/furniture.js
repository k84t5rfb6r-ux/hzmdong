// 起居区家具：地毯、书桌、椅子、床头柜、软窝
'use strict'
function rug(){
 let x=232,y=271;
 shadow(x,y+3,70,35)
 for(let [a,b,c] of [[68,34,'b77d58'],[67,33,'fff6db'],[62,31,'ecc786'],[60,30,'fef7d5'],[57,28,'efb264'],[55,27,'ffcf83'],[49,24,'ffe6a2'],[47,23,'ffda8c']])E(x,y,a,b,c)
 for(let i=0;i<48;i++){let a=TAU*i/48;ln(x+63*cos(a),y+31*sin(a),x+66*cos(a),y+32*sin(a),'e4b987')}
 for(let i=0;i<12;i++){let a=TAU*i/12;E(x+53*cos(a),y+26*sin(a),2,1,'ffefbf')}
 for(let i=0;i<8;i++){let a=TAU*i/8;E(x+17*cos(a),y+8*sin(a),11,6,'ffefb7')}
 E(x,y,10,5,'fac674')
}
function desk(s,t){
 // The far end of the top, apron, feet and shadow share the same extension.
 T(5,13,44,93,0,'c39a68')
 for(let [a,b] of [[7,16],[7,102],[40,16],[40,102]])B(a,b,5,5,0,34,wood)
 B(8,15,36,91,22,12,wood);B(5,11,43,99,34,4,oak,1)
 L([48,13,37],[48,108,37],'ffdfa3')
 L([7,12,38],[46,12,38],'fff6d1')
 L([47,13,38],[47,108,38],'fff5d4')
 let d=s.drawer?12:0;
 if(d){B(43,52,d,38,22,6,wood);T(44,55,d-2,31,28,'81513b');if(s.paperAvailable)B(45,58,d-4,24,28,1,cream)}
 side(44+d,51,40,22,11,'f3bd77','8e6243');side(44+d,53,36,24,7,'facd8d','df995e')
 let [x,y]=P(44+d,70,28);E(x,y,3,2,'a56a3e','734930');R(x-1,y-1,3,1,'ffe2a6')
 // books, pen cup and a soft lamp
 for(let i=0;i<4;i++){
 if(s.booksGone?.[i]||i===1&&!s.booksGone&&s.noBook)continue;
 let h=[14,17,13,16][i];B(8,36+i*5,13,5,38,h,['fff9db',['7fb39b','dc805e','e9b756','92b9c3'][i],'c99669','805849'])
 side(21,37+i*5,3,41,1,'fff1c5')}
 let X=270,Y=157;cyl(X,Y+3,5,3,9,cream)
 for(let i=-1;i<2;i++){ln(X+i*2,Y-4,X+5*i,Y-14-3*i,'665a54');ln(X+i*2+1,Y-4,X+5*i+1,Y-14-3*i,['df775b','efa73e','6a9188'][i+1])}


}
// Chair projection is the single source for the cushion, pet and pointer.
function seatCenter(pulled){
 const u=pulled?68:54,v=pulled?66:56
 return [337+v-u,round(209+(u+v)/2+14-23)]
}
function chair(s){
 const u=s.chair?68:54,v=s.chair?66:56
 const [x,y]=P(u+14,v+14,23)
 shadow(x,y+24,26,12)
 for(let i of [2,23])for(let j of [2,23])B(u+i,v+j,3,3,0,18,wood)
 if((s.angle||0)<2)chairRail(s)
 B(u,v,28,28,17,4,oak,3)
 B(u+1,v+1,26,26,21,2,['bce0ae','76ae87','82ba90','548163'],4)
 T(u+4,v+4,20,20,23,'a3d4a3','d7ebbb')
}
const railProfile={near:24,far:1,z:26,h:5,thickness:3,length:28}
function onChairRail(x,y){
 const [cx,cy]=place('chair'),{near,far,z,h,thickness,length}=railProfile
 const along=(g.angle%2?cx-x:x-cx),side=(g.angle>=2?near:far)+thickness*.5
 const top=cy+23-z-h-length*.5+side-along*.5
 return along>=side-length-1&&along<=side+1&&y>=top-1&&y<=top+h+1
}
function chairRail(s){
 const u=s.chair?68:54,v=s.chair?66:56,angle=s.angle||0
 const front=angle>=2,across=angle%2===0
 const {near,far,z,h,thickness,length}=railProfile,side=front?near:far
 const beam=(a,len,start,height,p=wood,r=0)=>B(u+(across?a:side),v+(across?side:a),across?len:thickness,across?thickness:len,start,height,p,r)
 for(const i of [far,near])beam(i,thickness,18,z+h-18,wood,1)
 beam(0,length,z,h,oak,1)
}
function chairFront(){
 if(g.angle>=2)around(105,52,()=>chairRail(g))
}
function bedside(s,t){
 T(3,108,32,24,0,'b88e68');B(5,109,27,24,2,28,wood,1);B(4,108,29,26,30,4,oak);side(32,111,20,10,16,'f5cc8d','9c6445')
 let [x,y]=P(32,121,18);E(x,y,2,2,'ab7243',ink)
 if(!s.noRadio)radio(speakerHome[0]-105,speakerHome[1]-52,s.music,t)
}
// A low fabric basket. Screen coordinates are shared by the cushion and its hit area.
const NEST_X=450,NEST_Y=298
function inNest(x,y){
 const [a,b]=loc('bed');return ((x-a)/56)**2+((y-b-1)/44)**2<=1.04
}
function pillowSpot(inside){return inside?[476,289]:[473,267]}
function pillowTarget(x,y,gesture){
 const current=g.pillowInside
 if(abs(x-463)>42||y<244||y>325)return current
 if(gesture&&abs(gesture.y-y)<5)return current
 return y>=279
}
function nestPillow(inside){
 const [x,y]=pillowSpot(inside)
 around(x,y,()=>{
  // A gently tilted little bolster, with its stitched ends still visible.
  const seam=[[-23,1],[-22,-5],[-19,-10],[-16,-11],[-11,-10],[-4,-10],[5,-8],[16,-4],[21,-4],[23,-1],[22,4],[19,10],[15,12],[9,11],[-2,9],[-10,7],[-18,7],[-22,5]]
  poly(seam.map(([u,v])=>[u,v+4]),'cfaa76','906b52')
  poly(seam.map(([u,v])=>[u,v+2]),'ffe5ae','b28d6b')
  poly(seam,'fff8da','ba9672')
  poly([[-19,-4],[-15,-8],[-5,-8],[6,-6],[14,-3],[20,-2],[17,5],[11,8],[3,7],[-7,4],[-16,4]],'fffef1')
  path([[-21,0],[-18,-6],[-15,-9],[-8,-9]],white)
  for(let i=0;i<7;i++)ln(-14+i*5,5+floor(i*.8),-12+i*5,5+floor(i*.8),'efd6a8')
  for(let i=0;i<2;i++){ln(-19,-8+3*i,-16,-5+2*i,'e4c792');ln(20,6-i*3,17,4-i*2,'e5cb99')}
  R(8,0,2,3,'f7cf79');R(7,1,4,1,'f7cf79')
 })
}
function nestFront(){
 around(NEST_X,NEST_Y,()=>{
  // A soft dipped opening edged with two lines of cotton piping.
  for(let x=-53;x<=53;x++){
   const v=Math.sqrt(max(0,1-(x/53.35)**2)),w=Math.exp(-(((x+12)/24)**2))
   let a=round(21*v-12+7*w),b=round(26*v+15-4*(1-v)),c=round(20*v+1+7*w)
   let d=x<=-48||x>=45?'6aa8a4':x<-33?'80bfb2':x>25?'87c7b8':'96d3ba'
   R(x,a,1,b-a+1,'537b77')
   if(abs(x)>=53)continue
   R(x,a+1,1,b-a-1,d)
   R(x,b-4,1,4,'67aaa2');R(x,b-1,1,1,'588d8b')
   R(x,c,1,2,'6fb3a7')
   R(x,c-1,1,1,'598e89')
   R(x,a+1,1,c-a-2,x<-40||x>44?'8ac6b6':'b3e4c3')
   R(x,a+1,1,2,'fff0ce')
   R(x,a+3,1,2,'d8f2c4')
   R(x,c-3,1,2,'97ceb1')
   if((x+53)%7<3)R(x,b-6,1,1,'e0f2cf')
   if([10,31,43,49].includes(abs(x))){R(x,c+2,1,max(1,b-c-7),'7ebfae');R(x,a+6,1,3,'9cceae')}
  }
  // The little front patch is sewn onto the rim.
  box(-20,21,17,11,'f8e3ae','8e9171',3)
  box(-19,22,15,8,'fffae0',null,3)
  R(-17,24,1,4,'ead3ad');R(-7,24,1,4,'ead3ad')
  R(-13,25,3,3,'e6a15b');R(-14,24,2,2,'eead60');R(-11,24,2,2,'eead60')
  for(const [x,y] of [[-37,13],[18,16],[33,11],[-27,17]]){
   E(x,y,2,1,'def2c7');dot(x,y-1,'fff6cf')
  }
 })
}
function nest(s,t){
 const puff=round(max(0,(s.fluff||0)-t)/500*2)
 around(NEST_X,NEST_Y,()=>{
  shadow(-1,19,57,28,'aa6d43',.29);shadow(0,21,52,23,'945b3e',.25)
  E(0,-9,53,29,'7bb4aa','537a74')
  E(0,-11,53,28,'9bd0b5','537a74')
  E(0,-11,52,27,'d6ebbf')
  E(0,-10,51,26,'fff6d8')
  E(0,-8,51,25,'bce7c6')
  E(0,-5,47,23,'89c3ab')
  E(0,-3,44,20,'609992','5d8b78')
  E(0,2,43,19,'82b8a8')
  for(let i=0;i<10;i++){
   let a=.2+2.72*i/9,x=round(45*cos(a)),y=round(-7-22*sin(a))
   ln(x,y,x*.96,y+4,'92c9b0');ln(x+1,y,x*.96+1,y+3,'c1e6b8')
  }
  E(-1,6,44,19,'ceab78','759885')
  E(-1,4-puff,43,18,'fff1c7')
  E(-1,4-puff,41,16,'fffbe0')
  for(let v=-14;v<=14;v++)for(let u=-40;u<=40;u++){
   if((u/41)**2+(v/15)**2>1)continue
   const a=floor((u+2*v+90)/10)%2,b=floor((2*v-u+90)/10)%2
   dot(u-1,v+4-puff,!a&&!b?'fffbdf':a&&b?'ffd690':'ffe9ac')
  }
  arc(-1,5-puff,41,16,PI+.2,TAU-.2,'fff4cd')
  arc(-1,6-puff,43,17,PI+.45,PI+1.9,'d4af79')
 })
 if(s.letter&&s.pillow)envelope(...pillowSpot(false),.82)
 nestPillow(s.pillow)
 // Contents belong between the back and the front lip regardless of screen Y.
 if(s.nestContents)for(const k of s.nestContents)drawPlaced(k)
 nestFront()
}
