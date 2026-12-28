// 小冻的生命规则：制冰、饮食、生病、睡眠、信件、情绪。不碰 DOM 和绘图
'use strict'
function freezeAmount(g,ms){return g.elapsed+(g.since?Math.max(0,ms-g.since):0)}
function openIce(g,ms){
 if(g.stage!=='start')return;
 g.elapsed=Math.min(CHILL,freezeAmount(g,ms));g.since=0
}
function closeIce(g,ms){
 if(g.stage==='start'&&g.filled&&!g.tray&&!g.since&&g.elapsed<CHILL)g.since=ms
}
function arrive(g,ms){
 if(g.stage!=='name')return;
 g.stage='live';g.habits.played=ms;g.born=g.bath=g.meal=g.drink=ms;g.sleepAt=22*60+Math.floor(Math.random()*80);g.wakeAt=6*60+Math.floor(Math.random()*95);stock(g,ms)
}
function parcel(g,food,x,y,surface='floor'){
 let k='food'+(++g.nextFood)
 g.foods[k]=food;g.layout[k]=[x,y];g.surfaces[k]=surface;return k
}
function harvest(){
 return {solid:'tomato',veg:pick(['carrot','squash']),loaf:'toast',fruit:pick(['apple','pear']),liquid:pick(['milk','juice'])}
}
function refill(g){
 const batch=harvest()
 for(const k of shelfKeys){
  const queue=g.extra[k]??=[]
  if(g.layout[k]){queue.push(batch[k]);continue}
  if(g.stock[k])queue.push(g.stock[k])
  g.stock[k]=batch[k]
 }
}
function stock(g,ms){
 let d=calendarKey(ms);if(g.day>=d)return
 // Food on a surface belongs to the room when the new stock arrives.
 for(const k of baskets)if(g.layout[k]&&g.stock[k])parcel(g,g.stock[k],...g.layout[k],g.surfaces[k])
 for(const k of baskets)delete g.surfaces[k]
 g.day=d;g.extra={};g.stock={...harvest(),egg0:'egg',egg1:'egg',egg2:'egg'}
 for(let k of baskets)delete g.layout[k]
}
function finishCooking(g,ms){
 if(g.fry>0&&ms>=g.fry){g.pan=panMenu[uncut[g.pan]||g.pan]||g.pan;g.fry=0}
 if(g.bake>0&&ms>=g.bake){g.oven=ovenMenu[g.oven]||g.oven;g.bake=0;g.ovenOpen=true}
}
function hasInk(lines){
 return lines.some(line=>line.length>=2&&line.some(([x,y])=>Math.hypot(x-line[0][0],y-line[0][1])>=4))
}
function die(g,ms,p=[230,274]){
 if(g.stage!=='live')return;
 g.napUntil=0;g.stage='gone';g.heatAt=0;g.rinsing=false;g.death=ms;g.drop=p;g.paper=null;g.letters=[];g.outbox=[];g.name='';g.gender=null;
}
function ill(g,ms){return g.ill>0&&g.until>ms}
function eat(g,ms,item){
 if(g.stage!=='live')return;
 if(['juice','milk','water'].includes(item))g.drink=ms;
 else {
 g.meal=ms;
 if(item==='egg'){
 if(!g.ill||g.until<ms){g.ill=ms;g.until=ms+DAY}
 else g.until+=DAY
 }}
}
function minutes(ms){let d=new Date(ms);return d.getHours()*60+d.getMinutes()}
function bedtime(g,ms){let m=minutes(ms);return m>=g.sleepAt||m<g.wakeAt}
// A reply belongs to a specific, completed, real-time nap. Changing
// daylight or crossing midnight never completes a nap or sends a draft.
function answerAfterNap(g,due){
 const d=calendarKey(due), note=g.outbox[0]
 if(g.stage!=='live'||!note||note.sent>=due||d<=g.lastReplyDay)return false
 let id=note.id??(note.hash+Math.floor(Math.random()*answers.length))%answers.length
 if(note.id==null&&id===g.oldReply)id=(id+1)%answers.length
 g.letters.push({wake:due,id});g.pillowInside=false
 g.outbox.shift()
 g.oldReply=id;g.lastReplyDay=d
 return true
}
function startNap(g,ms){
 if(g.stage!=='live')return
 g.napUntil=ms+NAP
}
function endNap(g,ms){
 if(!g.napUntil)return
 if(ms>=g.napUntil)answerAfterNap(g,g.napUntil)
 g.napUntil=0
 g.restedUntil=ms+NAP
 // After a nighttime nap, stay up until the normal morning instead of
 // falling straight back asleep on the next frame or a reload.
 if(bedtime(g,ms)){
  const morning=new Date(ms)
  if(minutes(ms)>=g.sleepAt)morning.setDate(morning.getDate()+1)
  morning.setHours(0,g.wakeAt,0,0)
  g.restedUntil=Math.max(g.restedUntil,morning.getTime())
 }
}
function darkness(g,ms){let d=(ms-g.bath)/DAY;return d<=1?0:Math.min(.92,.16+.45*(d-1))}
function age(g,ms){return g.born?Math.max(1,Math.floor(((g.death||ms)-g.born)/DAY)+1):0}
function writeNote(g,ms,strokes){
 let d=calendarKey(ms);
 if(g.stage!=='live'||g.lastNote>=d||!hasInk(strokes))return false;
 let hash=0;
 for(let line of strokes)for(let [x,y] of line)hash=(hash*31+x*11+y)>>>0;
 // Only a sealed, inked page can enter the queue. A draft has no effect.
 g.lastNote=d;g.paper={strokes,day:d}
 g.outbox.push({sent:ms,hash})
 return true
}
function tickLife(g,ms,where){
 // The stove and oven still finish what was on them after the jelly is gone.
 if(g.stage==='gone')finishCooking(g,ms)
 if(g.stage!=='live')return;
 expirePricks(g,ms)
 calmDown(g,ms)
 let neglected=Math.min(g.meal,g.drink)+3*DAY;
 let sickDeath=g.ill&&g.until-g.ill>3*DAY?g.ill+3*DAY:Infinity;
 let cooked=g.heatAt?g.heatAt+HEAT:Infinity,deadline=Math.min(neglected,sickDeath,cooked);
 if(ms>deadline){die(g,deadline,deadline===cooked?HOB.slice():where);return}
 if(g.ill&&ms>g.until)g.until=g.ill=0;
 stock(g,ms);
 finishCooking(g,ms);
 if(g.paper&&g.paper.day<calendarKey(ms))g.paper=null
}
function recent(g,ms){return g.moves.filter(m=>ms-m<120000&&ms>=m)}
function resistance(g,ms){
 let habits=g.habits,extra=(habits.bare>=3?1:0)+(ms-g.bath>DAY*1.5?1:0)+(ms-(habits.played||g.born)>DAY*2?1:0);
 return 18-extra
}
function disturb(g,ms){
 if(g.stage!=='live'||g.refuses)return false;
 g.moves=recent(g,ms);g.moves.push(ms);
 if(g.moves.length>=resistance(g,ms)){g.refuses=true;g.refusedAt=ms}
 return g.refuses
}
function calmDown(g,ms){
 // Older rooms have no time for the quarrel, so they are forgiven at once.
 if(g.refuses&&!(ms>=g.refusedAt&&ms-g.refusedAt<SULK)){g.refuses=false;g.refusedAt=null;g.moves=[]}
}
// Things the player does with a companion become more familiar when it is alone.
function rememberPlay(g,k){
 if(!g.refuses&&['read','toy','draw'].includes(k)){
  g.favorites.push(k);g.favorites=g.favorites.slice(-6)
 }
}
function care(g,ms,kind){
 if(kind==='hand'){g.habits.bare++;return}
 if(kind==='play')g.habits.played=ms
 if(kind==='plate'){g.habits.bare=0;g.habits.good++}
 if(!g.refuses)g.moves=recent(g,ms).slice(kind==='plate'?4:2)
}
function clearPricks(g){
 g.pricks=0;g.lastPrickAt=null
}
function expirePricks(g,ms){
 if(g.pricks>0&&(!Number.isFinite(g.lastPrickAt)||ms<g.lastPrickAt||ms-g.lastPrickAt>=KNIFE_GAP))clearPricks(g)
}
function poke(g,ms,where){
 if(g.stage!=='live')return;
 // Check again at contact even if the previous frame was suspended.
 expirePricks(g,ms)
 g.lastPrickAt=ms
 g.pricks++;if(g.pricks>=5)die(g,ms,where)
}
