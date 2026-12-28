// 点按时：每个物件的反应
'use strict'
function press(k,x,y){
 if(panel==='fridge'){
 if(t-pouring<700)return;
 if(k==='door'){tapFridge();return}
 if(k==='tray'){
 if(g.elapsed>=CHILL){hatch();return}
 if(!g.filled&&g.cup){pour();return}
 g.tray=!g.tray;sound('tap')
 }else if(k==='cup'){
 if(g.tray&&!g.filled){pour();return}
 g.cup=!g.cup;sound('tap')
 }else if(k==='peek'){sound('plop');pet.blink=t+150}
 else if(shelfKeys.includes(k)&&g.stock[k]){tapFridge();carry=k;noticeMeal();save(g);sound('plop')}
 else if(k==='inside'&&g.tray&&y<158){g.tray=false;sound('tap')}
 save(g);return
 }
 if(panel==='paper'){
  if(k==='send')fileLetter()
  else if(k==='outside'||k==='close')leaveLetter()
  else if(k==='undo'){marks.pop();sound('tap')}
  return
 }
 if(panel==='seal'){if(availableLetter()){show('reply');sound('rustle')}else show('');return}
 if(panel==='reply'){if(t-readAt<500)return;g.letters.shift();g.pillowInside=false;save(g);show('');sound('rustle');return}
 if(panel==='name')return;
 if(panel){show('');sound('shut');return}
 if(k==='sink'&&g.rinsing){sinkTap();return}
 if(k==='sink'&&carry&&tapControl(x,y)&&(carry==='glass'&&g.tumbler.sink||carry===basinDish())){
  carry=null;sinkTap();return
 }
 if(carry){
  let old=carry;carry=null
  if(k===old){if(fromDish(k))room.mealAt=t+3000;sound(isDish(old)?'dish':'tap');return}
  putDown(old,x,y);return
 }
 if(!k)return
 if(stowed(k)){carry=k;sound('tap');return}
 if(g.layout[k]&&loose.includes(k)&&!['ball','radio'].includes(k)){carry=k;sound('tap');return}
 if(edible(k)){if(kind(k)){pauseServing(k);carry=k;sound('plop')}return}
 switch(k){
 case 'fridge':tapFridge();return
 case 'puddle':carry=k;sound('plop');break
 case 'plate':case 'plate2':
  if(!dishVisible(k))return
  if(g[k].where==='sink'&&g[k].dirty&&room.tap){faucet(false);sound('tap');break}
  carry=k;sound('dish');break
 case 'pet':
  if(listening()){finishListen();return}
  if(tuckedIn()){wake();pet.blink=t+125;room.fluff=t+500;sound('rustle');break}
  if(g.heatAt){panOff();sound('tap');break}
  if(room.wet&&pet.at==='bath'){wash(false);sound('tap');break}
  if(g.refuses){runOff();break}
  if(ill(g,now)){sound('tap');flare(pet.x,pet.y-18,'steam',2);break}
  wake();if(pet.move){pet.move=null;pet.at='rest';room.mealMove=false}
  happy();talk();break
 case 'lamp':case 'lights':g.lamp=!g.lamp;sound('tap');break
 case 'calendar':room.cal=t+540;show('calendar');sound('rustle');break
 case 'timer':toggleStudy();break
 case 'clock':if(g.lightDial!=null)setDial(null);room.ring=room.ring>t?0:t+860;sound('chime');break
 case 'window':g.blind=!g.blind;room.curtainAt=t;sound('rustle');break
 case 'picture':g.picture=(g.picture+1)%3;sound('tap');break
 case 'radio':g.music=!g.music;if(g.music)beginSound();else music.pause();sound('tap');break
 case 'chair':moveSeat();sound('tap');break
 case 'bed':
  if(tuckedIn()){wake();pet.blink=t+130}
  room.fluff=t+500;sound('rustle');break
 case 'pillow':g.pillowInside=!g.pillowInside;sound('rustle');break
 case 'letter':show('seal');sound('rustle');break
 case 'drawer':room.drawer=!room.drawer;sound(room.drawer?'open':'shut');break
 case 'paper':openPaper();break
 case 'book0':case 'book2':case 'book3':case 'book':case 'books':
  room.readBook=k==='books'?'book':k
  if(guides()&&!listening()&&!pet.move&&pet.at!=='bath'&&pet.at!=='sleep'&&!room.mealMove&&dist(pet.x,pet.y,339,265)<60){
   pet.at=pet.at==='read'?'rest':'read';pet.since=t;pet.nextAct=t+52000
   stopActivity();care(g,now,'play');rememberPlay(g,'read')
  }
  sound('rustle');break
 case 'sketch':
  if(room.running==='draw'&&pet.at==='draw'){stopActivity();pet.at='rest'}
  else if(!g.refuses&&free()&&!pet.hidden&&!listening()&&!pet.move&&dist(pet.x,pet.y,...place('draw'))<2)activity('draw',false,true)
  else {g.canvas={progress:0}}
  sound('rustle');break
 case 'pen':openPaper();break
 case 'ball':{
  if(room.volley){restBall(...ballPos());room.volley=null;sound('tap')}
  else if(free()&&!pet.hidden&&!listening()&&!g.refuses&&pet.at!=='sleep'&&!pet.move){
   const from=ballPos()
   launchBall(from,[pet.x,pet.y-7],true,from)
  }else {const [a,b]=ballPos();launchBall([a,b],clampBall(a>245?a-30:a+30,b+4))}
  break
 }
 case 'duck':case 'tub':case 'shower':wash();break
 case 'oven':ovenTap();break
 case 'soap':
  room.soap=cap(round((10-(x||0))/11),0,2);room.soapAt=t+600
  flare(...(room.wet?off('tub',51,280):[7,191]),'bubble',7);sound('plop');if(room.wet)bathed();break
 case 'cloth':case 'coral':carry=k;sound('rustle');return
 case 'pan':case 'skillet':case 'cooking':case 'stove':stoveTap();break
 case 'basin':break
 case 'sink':if(x==null||tapControl(x,y))sinkTap();break
 case 'glass':
  if(g.tumbler.sink&&room.filling){faucet(false);sound('tap');break}
  carry='glass';sound('dish');break
 case 'coaster':sound('tap');break
 case 'cab':cupboardTap();break
 case 'knife':carry='knife';sound('tap');return
 case 'shelf':room.wiggle=room.wiggle>t?0:t+1450;sound('tap');break
 case 'board':sound('tap');break
 case 'chime':room.breeze=!room.breeze;sound(room.breeze?'chime':'tap');break
 case 'flowers':room.bloom=!room.bloom;if(room.bloom)flare(x,y,'twinkle',6);sound('plop');break
 case 'potted':room.pot=room.pot>t?0:t+1450;sound('plop');if(room.pot)flare(x,y,'bubble',4);break
 case 'desk':case 'mat':case 'porch':case 'rug':case 'floor':return
 }
 save(g)
}
