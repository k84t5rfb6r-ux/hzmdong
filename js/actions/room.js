// 洗澡、挪窝、生命终结与重新开始
'use strict'
function endLife(animate=true){
 hideName()
 if(away)backHome()
 
 pet.smile=0
 let [x,y]=dropPoint()
 room.wet=false;room.stove=false;room.rinse=0;room.running='';room.volley=null;room.mealMove=false;
 stopSound('shower');hot(g.fry>0);faucet(false);pet.hidden=false;pet.move=null;pet.jump=0;pet.at='';melt=animate?t:t-1300;drag=carry=null;
 show('');save(g);if(animate){sound('melt');flare(x,y,'drop',12)}
}
function spill(x,y){
 if(!live())return
 die(g,now,[round(x),round(y)]);endLife()
}
function bathed(){
 if(!live()||pet.at!=='bath')return
 g.bath=now;g.soaked=true;happy(false);care(g,now,'bath');save(g)
}
function wash(on=!room.wet){
 room.wet=on
 if(on){flowSound('shower',1560);sound('plop');bathed()}
 else stopSound('shower')
}
function moveHome(k,x,y){
 if(!live()||g.refuses)return
 if(k==='sleep'){snuggle();sound('rustle');return}
 if(k==='listen'&&!ill(g,now)){seated();sound('tap');save(g);return}
 if(k==='draw'&&!ill(g,now)){if(listening())pet.at='rest';activity('draw',false,true);return}
 wake();stopActivity();settle(k==='listen'?'chair':k,true,k==='rest'?[x,y]:null)
 pet.nextAct=t+rand(29000,51000)
 pet.jump=pet.talk=0

 if(ill(g,now))g.illPos=[pet.x,pet.y]
 if(k==='bath'&&room.wet)bathed()
 sound('plop');save(g)
}
