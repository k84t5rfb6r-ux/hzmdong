// 浴室：浴缸、隔断、洗手区
'use strict'
function bath(s,t,pet){
 // Porcelain on brass feet with a little duck.
 for(let a of [149,195,209]){E(a,298+(a-149)*.5-(a>200?11:0),5,3,'9f7354');box(a-3,287+(a-149)*.5-(a>200?11:0),7,13,'d89f50',ink)}
 let x=172,y=267;
 let curve=[[127,248],[128,241],[134,238],[145,237],[158,240],[215,268],[222,275],[221,282],[212,289],[203,292],[191,291],[180,288],[134,265],[128,256]]
 let bottom=curve.map(([a,b])=>[x+(a-x)*.86,y+(b-y)*.86+30])
 poly([...curve.slice(5),...bottom.slice(5).reverse()],'cadece','618382')
 poly([[129,253],[135,261],[186,288],[202,291],[198,316],[187,315],[143,294],[137,286]],'b9d7cb')
 poly([[132,259],[148,269],[152,295],[142,290],[137,285]],'d6e7d6')
 poly([[159,275],[185,287],[185,312],[162,302]],'ebf0db')
 poly([[196,290],[217,285],[211,308],[205,313],[197,315]],'f7fae9')
 poly(curve.map(([a,b])=>[a,b+5]),'e1eede','6d9086');poly(curve,'fffdf0','79978b')
 let inset=k=>curve.map(([a,b])=>[x+(a-x)*k,y+(b-y)*k])
 poly(inset(.82),'93b2ab','75968b');poly(inset(.73),s.wet?'7dd3d7':'b6cfbf')
 poly([[141,254],[151,250],[164,252],[206,273],[206,278],[198,284],[185,282]],s.wet?'a2eced':'d4e2d0')
 if(s.wet){for(let i=0;i<19;i++){let ax=i*17%61;let X=143+ax+sin(i+t*.003)*2,Y=253+ax*.5+5*sin(i*2.5);E(X,Y,i%3+1,i%2,white)}}
 if(pet)pet()
 if(s.wet)for(let i=0;i<9;i++)E(155+i*4,266+i*2+sin(i+t*.005)*2,4,3,'f8fff9','c9f5ec')
 if(!s.noDuck)duck(199,282+round(sin(t/380)));
 // shower
 // Opaque bent pipe, including the steps along the arch above the wall trim.
 box(137,205,5,40,'a9c2c1','627f7c');R(138,206,1,36,white)
 const curvePipe=(a,b)=>Array.from({length:41},(_,i)=>{
  const k=PI+PI*i/40;return [round(150+a*cos(k)),round(206+b*sin(k))]
 })
 poly(curvePipe(13,14).concat(curvePipe(9,10).reverse()),'a9c2c1','56736e')
 path(curvePipe(12,13),white)
 E(161,206,6,5,'9ebcba','54736e');E(161,209,9,4,'d0dfd3','607a74');E(161,210,8,3,'9db4a9','54736e')
 for(let i=0;i<4;i++)dot(155+i*3,210,'546563')
 for(let i=0;i<2;i++){E(134+i*10,240+i*3,4,3,'97b6b2','527477');E(134+i*10,239+i*3,3,2,i?'f0997e':'a5e5e2')}
 if(s.wet)for(let i=0;i<27;i++){let y=(i*11+floor(t/26))%44;R(154+i%7*2+sin(i)*y/10,213+y,1,3,i%3?'75c6ce':'f3ffff')}
}
function bathReturn(){
 railPost(198,111)
 railSpan(198,111,198,145)
}
function bathFront(){
 railPost(198,145)
 railSpan(198,145,216,145)
 railPost(216,145)
 railPost(270,145,22)
 railSpan(270,145,302,145,22)
 railPost(302,145,22)
}
function washroom(s,t){
 const blue=['d6f5ed','a0d9d5','78bec3','668a91']
 for(let u=196;u<304;u+=12)for(let v=0;v<144;v+=12){
  let p=(u-196+v)%24;T(u,v,12,12,0,p?'c5e9e2':'ddf4e8','faffee');
  if(!p)T(u+4,v+4,3,3,0,'9dd4ca')
 }
 for(let u=196;u<304;u+=12)for(let z=0;z<130;z+=13)
  front(u,1,12,z,13,(u+z*12)%24===4?'bce7dc':'c6ecdf','f3fff0')
 // Stop both faces at the post. Draw the cap over the join, below the shower.
 B(193,0,6,6,0,132,oak,1)
 B(194,6,4,43,0,66,blue);B(193,6,6,43,66,4,oak)
 B(192,46,8,6,0,72,oak,1)
 // The soaps stand on the near edge of a dedicated shelf, clear of the towel rail.
 B(223,3,36,13,65,4,oak,1)
 for(let i=0;i<3;i++){
  const u=226+11*i,h=12+[4,0,2][i],a=s.soap===i?4:0
  B(u,7,8,8,69+a,h,[mint,terra,cream][i],2)
  B(u+2,9,4,4,69+a+h,3,wood,1)
  front(u+1,15,6,73+a,5,'fff8d7')
  if(i===0){B(u+2,10,3,2,72+a+h,3,steel);B(u,9,9,2,75+a+h,1,wood)}
 }
 L([264,6,108],[297,6,108],'95694e');L([264,6,109],[297,6,109],'fde19e')
 for(let i=0;i<2;i++){
  if(i?s.noCoral:s.noCloth)continue
  let u=266+15*i;front(u,7,13,76,34,i?'f3a487':'fff6d8','a38268')
  front(u+1,7,11,80,2,i?'ffe8a6':'68bbaf');front(u+1,7,11,83,1,i?'ffe8a6':'68bbaf')
  front(u+2,7,1,85,23,'fff3cd')
 }

}
function divider(t){
 B(0,101,66,5,0,62,cream);B(0,101,5,5,0,135,oak)
 B(0,100,67,7,62,4,oak);B(62,100,6,7,0,71,wood,1)
 for(let h=4;h<62;h+=10)front(4,106,57,h,8,'cde4c1','ebf3d2')
}
