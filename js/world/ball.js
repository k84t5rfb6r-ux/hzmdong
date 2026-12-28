// 小球：抛接、落点
'use strict'
function ballPos(){
 const v=room.volley
 if(!v)return g.layout.ball||[271,406]
 const q=cap((t-v.start)/v.duration)
 return v.from.map((p,i)=>p+(v.to[i]-p)*q)
}
function ballHeight(){
 const v=room.volley;if(!v)return 0
 const q=cap((t-v.start)/v.duration)
 return v.lift*(q<.77?sin(PI*q/.77):.22*sin(PI*(q-.77)/.23))
}
function clampBall(x,y){
 if(rearGap(x,y))return [370,306]
 // Keep the ball inside the diamond and within reach at the bottom rail.
 let u=cap(y-157-(x-232)/2,12,288),v=cap(y-157+(x-232)/2,12,288)
 const p=P(u,v)
 return rearGap(...p)?[370,306]:p
}
function restBall(x,y){
 let pos=moveSpot('ball',x,y,{target:hit(x,y,true)})
 if(!pos||pos[2]!=='floor'&&y<170)pos=moveSpot('ball',cap(x,15,439),cap(y,266,410),{used:true})
 if(pos){flatLayout('ball',...pos);return g.layout.ball}
 return g.layout.ball||[271,406]
}
function launchBall(from,to,catching=false,back=null){
 if(!catching)to=restBall(...to)
 else if(back)back=restBall(...back)
 const length=dist(...from,...to)
 room.volley={start:t,from,to,back,catching,duration:cap(260+length*1.55,340,780),lift:cap(10+length*.115,10,38)}
 g.layout.ball=(catching&&back?back:to).map(round)
 save(g);sound('tap')
}
function dropBall(x,y,fast,gesture){
 room.ballRest=t+85000
 let from=gesture?.ballOrigin||ballPos()
 const to=clampBall(x,y)
 if(free()&&!g.refuses&&!pet.hidden&&!listening()&&pet.at!=='sleep'&&dist(x,y,pet.x,pet.y-13)<37){
  const back=dist(...from,pet.x,pet.y)<52?clampBall(pet.x+(pet.x>248?-76:76),pet.y+24):from
  room.running='';room.mealMove=false;pet.move=null;pet.arc=0
  if(!['bath','bed'].includes(pet.at))pet.at='rest'
  pet.nextAct=t+18000
  launchBall([x,y+5],[pet.x,pet.y-7],true,back);return
 }
 if(fast&&gesture&&t-gesture.pt<100){
  const u=clampBall(x+cap(gesture.vx||0,-1,1)*54,y+cap(gesture.vy||0,-1,1)*54)
  if(dist(x,y,...u)>12){launchBall(to,u);return}
 }
 room.volley=null;restBall(...to);sound('tap');save(g)
}
function playBall(){
 const v=room.volley
 if(!v||t-v.start<v.duration)return
 room.volley=null
 if(v.catching&&pet.at!=='sleep'&&free()&&!listening()&&!pet.hidden&&drag?.k!=='pet'&&dist(pet.x,pet.y-7,...v.to)<38){
  care(g,now,'play');rememberPlay(g,'toy');happy(false,'ball');pet.jump=t+405
  launchBall(v.to,v.back);sound('plop')
 }else{restBall(...v.to);save(g);sound('tap')}
}
