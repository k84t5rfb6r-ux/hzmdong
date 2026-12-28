// 面板的开关：冰箱、起名、日历、信件
'use strict'
function availableLetter(){return awake()&&g.letters.length>0&&g.letters[0].wake<=now}
function show(p){
 const switching=p!==panel
 if(switching)hideName()
 if(panel==='calendar'&&switching)room.cal=0
 panel=p;modeStart=t;skyLast=-5000;
 form.hidden=p!=='name';answer.hidden=p!=='reply';
 if(p==='name'){given.value='';birthAt=t;}
 if(p==='reply'){document.querySelector('#answer span').textContent=answers[g.letters[0].id];readAt=t}
 if(!p){document.querySelector('#answer span').textContent='';given.blur()}
 // Present each new panel and its veil together, independent of the animation throttle.
 if(switching){
  if(!p){modal.fill(0);paperCtx.clearRect?.(0,0,464,400)}
  redraw()
 }
 paperView.hidden=!p
}
function tapFridge(){
 if(panel==='fridge'){closeIce(g,now);g.open=false;show('');sound('shut')}
 else{openIce(g,now);g.open=g.stage==='start';show('fridge');sound('open')}
 save(g)
}
function pour(){
 if(g.filled)return;
 g.cup=true;g.tray=true;g.filled=true;pouring=t;sound('pour');save(g)
}
function hatch(){
 if(g.stage!=='start'||g.elapsed<CHILL)return;
 g.stage='name';g.open=false;show('name');save(g);sound('chime')
}
function oneChar(v){
 v=v.normalize('NFC').replace(/[\s\u0000-\u001f\u007f\u200b\u202a-\u202e\u2066-\u2069\ufeff]/gu,'');
 if(typeof Intl.Segmenter==='function'){let a=new Intl.Segmenter(undefined,{granularity:'grapheme'});return a.segment(v)[Symbol.iterator]().next().value?.segment||''}
 return Array.from(v)[0]||''
}
function openPaper(){
 if(!live()||g.lastNote>=calendarKey(now)){room.drawer=!room.drawer;sound('rustle');return}
 room.drawer=true;marks=g.scribble?.day===calendarKey(now)?g.scribble.lines:[];show('paper');sound('rustle')
}
function leaveLetter(){
 g.scribble=hasInk(marks)?{day:calendarKey(now),lines:marks}:null
 marks=[];show('');room.drawer=true;save(g);sound('shut')
}
function fileLetter(){
 if(!hasInk(marks)){leaveLetter();return}
 if(!writeNote(g,now,marks)){sound('tap');return}
 g.scribble=null;
 save(g);show('');room.drawer=false;marks=[];sound('rustle')
}
function inkAt(x,y){
 x=cap(round(x/2)*2,96,364);y=cap(round(y/2)*2,105,270);
 let a=marks[marks.length-1];if(!a)return;
 let p=a[a.length-1];if(p&&dist(...p,x,y)<2.8)return;
 if(a.length<850)a.push([x,y])
}
