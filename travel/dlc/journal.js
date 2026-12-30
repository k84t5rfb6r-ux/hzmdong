let journalData
async function openJournal(key){
 const box=document.getElementById('journalBox')
 if(box.open||!live())return
 let album=key==='photos'
 const gen=g.generation,phone=matchMedia('(max-width:700px)')
 const valid=()=>box.open&&live()&&gen===g.generation
 function el(parent,tag,cls='',text=''){
  const node=document.createElement(tag)
  node.className=cls;node.textContent=text.replaceAll('x冻',()=>g.name||'x冻')
  parent.append(node);return node
 }
 function btn(parent,label,fn,cls='soft'){
  const node=el(parent,'button',cls,label)
  node.setAttribute('aria-label',node.textContent)
  node.onclick=()=>valid()?fn():box.close()
  return node
 }
 const left=()=>active(false),right=()=>active(true)
 let L,R,prev,next,zoom
 const resetChoices=()=>{phone.onchange=null}
 function active(isRight){
  L.classList.toggle('active',!isRight);R.classList.toggle('active',isRight)
  if(phone.matches)(isRight?R:L).scrollTop=0
 }
 function spread(title,heading=title,single=false){
  box.classList.toggle('singleNote',single)
  resetChoices();box.replaceChildren();prev=next=zoom=null
  const cover=el(box,'div','binding'),pages=el(cover,'div','spread')
  L=el(pages,'section','leaf active')
  R=null
  if(!single){
   R=el(pages,'section','leaf right turn')
   const rings=el(pages,'div','rings')
   for(let i=0;i<10;i++)el(rings,'i')
  }
  const h=el(L,'h2','',heading);h.id='journalHeading'
  if(heading===title){const pet=journalArt('pet');pet.className='petMark';h.prepend(pet)}
  btn(cover,'×',()=>box.close(),'closeBook').setAttribute('aria-label','合上')
 }
 function tag(parent,text){return el(parent,'div','tag',text)}
 function copy(parent,text,cls='copy'){return el(parent,'p',cls,text)}
 const footer=parent=>el(parent,'footer')
 function art(scene,caption){
  const card=el(R,'figure','photo')
  card.append(journalArt(scene))
  el(card,'figcaption','',caption)
 }
 function photo(e){
  const card=el(R,'figure','photo')
  const view=btn(card,'正在洗照片…',()=>{},'')
  view.disabled=true;view.setAttribute('aria-label','放大照片')
  el(card,'figcaption','',e.alias||e.title)
  if(e.id==='A01')el(card,'i','clockDoodle').setAttribute('aria-label','补画的十二点钟')
  dlcCG.load(e.id).then(c=>{
   if(!view.isConnected||!valid())return
   view.replaceChildren(c);view.disabled=false
   view.onclick=()=>{
    const full=el(box,'button','zoom')
    const back=()=>{view.append(c);full.remove();zoom=null;view.focus({preventScroll:true})}
    zoom=back;full.onclick=back;full.append(c);el(full,'span','','收起照片');full.focus()
   }
  }).catch(()=>{view.textContent='照片没洗出来，点这里重试';view.disabled=false
   view.onclick=()=>{const after=card.nextSibling;card.remove();photo(e);R.insertBefore(R.lastChild,after)}})
 }
 spread('x冻的手账')
 box.showModal()
 box.oncancel=ev=>{if(zoom){ev.preventDefault();zoom()}}
 box.onkeydown=ev=>{
  if(!valid()||zoom)return
  const fn=ev.key==='ArrowLeft'?prev:ev.key==='ArrowRight'?next:null
  if(fn){ev.preventDefault();fn()}
 }
 box.onclose=()=>{if(box.open)return;resetChoices();box.onkeydown=box.oncancel=null;box.replaceChildren()}
 try{
  if(!journalData)journalData=new Promise((ok,fail)=>{
   const script=document.createElement('script')
   script.src='dlc/stories.js'
   script.onload=()=>ok(window.journalStories)
   script.onerror=fail
   document.head.append(script)
  })
  const {places,extras}=await journalData
  if(!valid())return
  const regions=[...new Set(places.map(e=>e.region))]
  const known=id=>g.dlc.album.includes(id)&&id!==g.dlc.pending
  const count=k=>g.dlc.album.filter(id=>id.startsWith(k)).length
  const unlocked=k=>k==='A'||(k==='B'?count('A')>=10:count('B')>=8)
  const labels={A:'出去玩',B:'有些暧昧了',C:'很可能是约会！'}
  const captions=['墨尔本的叮叮车','会发光的树','山那边就是海']
  let region=regions[0],level='A',index=0
  function list(){
   spread('CG 收藏册')
   const nav=el(L,'nav','regions')
   for(const r of regions)btn(nav,r,()=>{region=r;index=0;list()},'').setAttribute('aria-pressed',region===r)
   const grades=el(L,'div','grades')
   for(const k of 'ABC'){
    const b=btn(grades,k,()=>{level=k;index=0;list()},'')
    b.setAttribute('aria-pressed',level===k);b.title=labels[k]
   }
   el(grades,'small','','已收集 '+g.dlc.album.length+' / 100')
   const rows=el(L,'div','rows'),foot=footer(L)
   const items=places.filter(e=>e.region===region&&e.id[0]===level)
   if(!unlocked(level)){
    const [need,n]=level==='B'?['A',10]:['B',8]
    copy(rows,'这一页还夹着书签。\n收集 '+n+' 个不同的 '+need+' 地点后翻开。','memo')
    el(rows,'small','',count(need)+' / '+n)
    btn(foot,'去翻 '+need+' 页',()=>{level=need;index=0;list()})
    tag(R,'夹页')
    art('cover','下次再翻开')
    btn(foot,'看看夹页',right,'soft phone');btn(R,'返回',left,'soft phone')
    return
   }
   const start=Math.floor(index/6)*6
   function jump(n){index=n;list()}
   prev=start?()=>jump(start-6):null;next=start+6<items.length?()=>jump(start+6):null
   btn(foot,'‹ 上一页',prev).disabled=!prev
   el(foot,'small','',String(1+start/6).padStart(2,'0')+'  /  '+String(Math.ceil(items.length/6)).padStart(2,'0'))
   btn(foot,'下一页 ›',next).disabled=!next
   const inserts=['P00',...(count('A')>=10?['P10']:[]),...(count('B')>=8?['P18']:[]),...(g.dlc.ending?['E01']:[]),...(g.dlc.complete?['E02']:[])]
   if(g.dlc.introSeen)btn(foot,'夹页',()=>{
    spread('手账夹页')
    for(const id of inserts)btn(L,extras[id].title,()=>insert(id),'choice')
    btn(footer(L),'返回目录',list);art('cover','夹在本子里的小事')
   })
   function focus(i,show){
    index=i
    const e=items[i],r=regions.indexOf(region)
    Array.from(rows.children).forEach((b,j)=>b.setAttribute('aria-pressed',i===start+j))
    R.replaceChildren();R.scrollTop=0;R.classList.add('preview')
    tag(R,e.region+'　/　'+e.id)
    if(known(e.id))photo(e);else art(r,captions[r])
    el(R,'h3','',known(e.id)?e.alias:e.id===g.dlc.pending?'刚带回来的照片':'还没去过')
    if(known(e.id))copy(R,e.diary,'hand')
    else if(e.id===g.dlc.pending)copy(R,'小满把照片夹在了门缝里。','memo')
    else copy(R,'这页还空着。\n下一次，小满会带我去哪儿呢？','memo')
    if(known(e.id)&&e.afterthought)copy(R,e.afterthought,'late')
    const f=footer(R)
    btn(f,'‹ 返回',left,'soft phone')
    if(e.id===g.dlc.pending)btn(f,'翻开手账',()=>{album=false;outing()},'mainAction')
    if(known(e.id))btn(f,'翻看这页',()=>read(e),'mainAction')
    if(show)right()
   }
   items.slice(start,start+6).forEach((e,j)=>{
    btn(rows,known(e.id)?e.alias:e.id+(e.id===g.dlc.pending?'　待读':'　未收集'),()=>focus(start+j,true),known(e.id)?'done':'')
   })
   focus(index,false)
  }
  function careList(){
   spread('再出门之前',undefined,true)
   const todo=g.dlc.chores
   copy(L,todo.length===2?'路上沾了一身灰，肚子也咕咕叫。':todo[0]==='meal'?'洗得香香的了。厨房里有什么呀？':'吃饱啦。耳朵上还沾着一点灰。','memo')
   for(const [key,line] of [['bath','到浴缸里冲个澡'],['meal','吃点东西，喝的可不算']]){
    const done=!g.dlc.chores.includes(key)
    el(L,'p',done?'checked hand':'hand',(done?'✓　':'□　')+line)
   }
   btn(footer(L),'回小屋',()=>box.close(),'mainAction')
  }
  async function puzzle(){
   const flight=g.dlc.flight
   if(!flight)return outing()
   spread('拼照片',undefined,true)
   const page=L,album=g.dlc.album
   const status=copy(page,'正在找照片……','hand')
   status.setAttribute('aria-live','polite')
   const grid=el(page,'div','pieces')
   const foot=footer(page)
   btn(foot,'回纸条',outing)
   const previous=album[Math.floor(Math.random()*album.length)]
   const src=previous?await dlcCG.load(previous).catch(()=>journalArt('cover')):journalArt(Math.floor(Math.random()*3))
   if(!valid()||!page.isConnected)return
   const preview=btn(foot,'看原图',()=>{
    const showing=src.parentNode===page
    if(showing)src.remove()
    else grid.before(src)
    grid.hidden=!showing
    preview.textContent=showing?'看原图':'接着拼'
    preview.setAttribute('aria-label',preview.textContent)
   })
   const order=Array.from({length:9},(_,i)=>i)
   do{
    for(let i=8;i;i--){
     const j=Math.floor(Math.random()*(i+1))
     ;[order[i],order[j]]=[order[j],order[i]]
    }
   }while(order.every((id,i)=>id===i))
   let selected=-1,moves=0,solved=false
   const tiles=order.map((_,i)=>{
    const tile=btn(grid,'',()=>swap(i),'piece')
    tile.setAttribute('aria-label','第 '+(i+1)+' 块')
    const c=el(tile,'canvas');c.width=320;c.height=180
    return tile
   })
   function paint(){
    tiles.forEach((tile,i)=>{
     const k=order[i],w=src.width/3,h=src.height/3
     const ctx=tile.firstChild.getContext('2d')
     ctx.imageSmoothingEnabled=src.width>160
     ctx.drawImage(src,k%3*w,Math.floor(k/3)*h,w,h,0,0,320,180)
     tile.setAttribute('aria-pressed',String(i===selected))
     tile.disabled=solved
    })
    status.textContent=solved?'拼好啦！一共用了 '+moves+' 步。':'依次点两块交换位置。已走 '+moves+' 步。'
   }
   function swap(i){
    if(solved)return
    if(selected<0)selected=i
    else{
     if(selected!==i){
      ;[order[i],order[selected]]=[order[selected],order[i]]
      moves++
     }
     selected=-1
    }
    solved=order.every((k,j)=>k===j)
    paint()
    if(!solved)return
    preview.remove()
    grid.classList.add('solved')
    const f=g.dlc.flight
    if(f&&f.start===flight.start&&f.id===flight.id&&(!f.best||moves<f.best)){
     f.best=moves;g.dlc.rev++;save(g)
    }
    if(f)btn(foot,'再拼一张',puzzle,'mainAction')
    else status.textContent+=' 我回来啦！'
   }
   paint()
  }
  function note(){
   spread('门把上的纸条',undefined,true)
   const d=g.dlc
   if(!d.flight)return
   const slip=copy(L,'','memo')
   const remaining=el(L,'h3')
   const pace=copy(L,'','hand')
   const bar=el(L,'progress','route')
   bar.max=travel.duration
   bar.setAttribute('aria-label','旅行进度')
   const foot=footer(L)
   btn(foot,'收好纸条',()=>box.close(),'mainAction')
   const play=btn(foot,'拼照片',puzzle)
   const best=el(L,'small')
   foot.before(best)
   function update(){
    if(!valid()||!bar.isConnected)return
    const f=g.dlc.flight
    if(!f){
     slip.textContent='我回来啦。';pace.textContent='门缝里夹着这次的照片。'
     remaining.textContent='';bar.remove();play.remove();best.remove()
     btn(L,'翻开手账',outing,'mainAction')
     return
    }
    best.hidden=!f.best
    if(f.best)best.textContent='本趟拼图最佳　'+f.best+' 步'
    const ms=Date.now(),v=travel.project(f,g.study,ms)
    const work=focusPhase(g,ms).mode==='work'
    const mins=Math.ceil(v.left/60000)
    slip.textContent=f.waiting?'睡醒就跟小满出门。':'我跟小满出门啦。'
    remaining.textContent=f.waiting?'还在睡觉':'还差 '+Math.floor(mins/60)+' 小时 '+mins%60+' 分钟'
    pace.textContent=f.waiting?'睡醒后开始计时。':(work?'正在专注，旅行计时 ×2。':'番茄钟专注时，进度翻倍。')+'\n剩余时间按普通速度计算。'
    bar.value=travel.duration-v.left
    setTimeout(update,1000)
   }
   update()
  }
  function outing(){
   now=Date.now();check()
   if(!valid()){box.close();return}
   const d=g.dlc
   if(d.flight)return note()
   if(d.pending)return depart(places.find(e=>e.id===d.pending))
   if(d.inserts.length)return insert(d.inserts[0],true)
   if(d.album.length===places.length){album=true;list();return}
   if(d.chores.length)return careList()
   function go(){
    now=Date.now();check()
    if(!valid()||g.dlc!==d||d.flight||d.pending||d.inserts.length){box.close();return}
    if(away)backHome()
    if(g.heatAt)panOff()
    if(travel.start(d,now,g.napUntil)){
     checkTrip(now);save(g);redraw()
    }
    box.close()
   }
   if(tuckedIn()){
    spread('小满的字')
    copy(L,'还睡着呢。\n等你醒了，我们再走吧。','memo')
    btn(footer(L),'睡醒再走',go,'mainAction')
    art('cover','x冻的手账')
   }else go()
  }
  function depart(e){
   spread(e.title,e.alias)
   tag(L,e.region+'　/　'+e.id);copy(L,e.opening)
   const f=footer(L)
   tag(R,'我想……');art(regions.indexOf(e.region),captions[regions.indexOf(e.region)])
   for(const c of e.choices)btn(R,c.label,()=>{
    if(g.dlc.pending!==e.id){box.close();return}
    reveal(e,c)
   },'choice')

   // Keep choices beside the opening on wide displays and beneath it on phones.
   const choices=[...R.querySelectorAll('.choice')]
   phone.onchange=()=>{
    for(const b of choices)phone.matches?L.insertBefore(b,f):R.append(b)
   }
   phone.onchange()
  }
  async function reveal(e,c){
   const cover=box.querySelector('.binding')
   cover.inert=true
   const stage=el(box,'div','reveal')
   const open=()=>valid()&&stage.isConnected
   const label=el(stage,'p','','正在洗照片……')
   const cancel=()=>{cover.inert=false;stage.remove();zoom=null}
   zoom=cancel
   const cancelButton=btn(stage,'返回',cancel,'dismiss')
   cancelButton.focus()
   let canvas
   try{canvas=await dlcCG.load(e.id)}
   catch{
    if(!open())return
    label.textContent='照片没洗出来。'
    btn(stage,'再试一次',()=>{cancel();reveal(e,c)},'mainAction')
    return
   }
   if(!open())return
   if(g.dlc.pending!==e.id){box.close();return}
   g.dlc.pending=null;g.dlc.rev++;save(g)
   stage.replaceChildren()
   const frame=el(stage,'div','still')
   frame.append(canvas)
   const diary=copy(frame,e.diary,'caption')
   const toggle=btn(stage,'隐藏手账',()=>{
    diary.hidden=!diary.hidden
    toggle.textContent=diary.hidden?'显示手账':'隐藏手账'
    toggle.setAttribute('aria-label',toggle.textContent)
   },'toggleDiary')
   const finish=()=>{
    if(!open())return
    read(e,c,g.dlc.inserts)
    box.querySelector('.closeBook').focus({preventScroll:true})
   }
   zoom=finish
   const done=btn(stage,'继续 ›',finish,'dismiss')
   canvas.onclick=finish
   done.focus({preventScroll:true})
  }
  function read(e,c,queue=[]){
   spread(e.title,e.title)
   tag(L,e.region+'　/　'+e.id)
   if(c)copy(L,c.reply+'\n'+e.continuation)
   else copy(L,e.opening)
   const ticket=el(L,'aside','ticket')
   el(ticket,'b','',e.id)
   el(ticket,'span','',e.alias)
   ticket.append(journalArt('pet'))
   tag(R,'我的手账');photo(e);copy(R,e.diary,'hand')
   if(e.id==='B22'){
    const trio=el(R,'div','trio')
    for(let i=0;i<3;i++)trio.append(journalArt('pet'))
    el(trio,'b','','？')
   }
   if(e.afterthought)copy(R,e.afterthought,'late')
   const f=footer(L)
   if(album)btn(f,'回到收藏册',list)
   btn(f,'看照片 ›',right,'mainAction phone')
   if(c&&g.dlc.chores.length)copy(L,'下次出门前，记得'+g.dlc.chores.map(k=>k==='meal'?'吃饭':'洗澡').join('、')+'。','careHint')
   const end=footer(R)
   btn(end,'‹ 前一页',left,'soft phone')
   if(queue.length)btn(end,'翻开夹页 ›',()=>insert(queue[0],true),'mainAction')
   else btn(end,album?'回到收藏册':'回家',album?list:()=>box.close(),'mainAction')
  }
  function insert(id,earned=false){
   const e=extras[id]
   spread(e.title,e.title)
   tag(L,id==='P00'?'扉页':id[0]==='E'?'最后的折页':'手账夹页')
   copy(L,e.opening)
   art('cover','x冻的手账')
   const a=btn(footer(L),e.action,()=>{
    a.parentNode.remove();R.replaceChildren()
    if(id==='P00'&&!album){g.dlc.introSeen=true;g.dlc.rev++;save(g)}
    if(earned){
     if(g.dlc.inserts[0]!==id){box.close();return}
     g.dlc.inserts.shift()
     if(id==='E01')g.dlc.ending=true
     if(id==='E02')g.dlc.complete=true
     g.dlc.rev++;save(g)
    }
    const queue=earned?g.dlc.inserts:[]
    copy(L,e.body)
    if(id.startsWith('E'))photo(e);else art('cover','x冻的手账')
    const d=copy(R,e.diary,id.startsWith('E')?'hand':'memo')
    if(id==='E02')el(d,'span','seal').setAttribute('aria-label','一枚小圆印')
    if(id==='P00'&&!album)copy(R,'旅行需要 12 小时，离线也计时。番茄钟专注期间，旅行进度翻倍。','hand')
    const f=footer(R)
    btn(f,'‹ 前一页',left,'soft phone')
    if(queue.length)btn(f,'翻开夹页 ›',()=>insert(queue[0],true),'mainAction')
    else if(album)btn(f,'回到收藏册',list,'mainAction')
    else if(id==='P00')btn(f,'和小满出门 ›',outing,'mainAction')
    else btn(f,'回家',()=>box.close(),'mainAction')
    const turn=btn(footer(L),'下一页 ›',right,'mainAction phone')
    if(phone.matches)turn.scrollIntoView({block:'nearest'})
   },'mainAction')
  }
  if(album)list()
  else if(!g.dlc.introSeen)insert('P00')
  else outing()
 }catch(err){
  journalData=null
  if(valid())copy(L,'手账暂时打不开，请检查 DLC 文件后重试。')
  console.error(err)
 }
}

// Small pixel illustrations for the journal, drawn at native game resolution.
// Numeric scene identifiers are regional postcards. The cover uses a separate still life.
function journalArt(scene){
 const c=document.createElement('canvas'),ctx=c.getContext('2d')
 c.width=scene==='pet'?24:160;c.height=scene==='pet'?20:90
 const rect=(x,y,w,h,color)=>{ctx.fillStyle='#'+color;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
 const line=(x,y,u,v,color)=>{
  const n=Math.max(1,Math.abs(x-u),Math.abs(y-v))
  for(let i=0;i<=n;i++)rect(x+(u-x)*i/n,y+(v-y)*i/n,1,1,color)
 }
 const oval=(x,y,w,h,color)=>{
  for(let i=-h;i<=h;i++){
   const r=Math.round(w*Math.sqrt(1-i*i/(h+.3)**2))
   rect(x-r,y+i,r*2+1,1,color)
  }
 }
 const jelly=(x,y)=>{
  const [edge,dark,base,light,shine]=jellyPalettes[g.hue]||jellyPalettes[0]
  const rows=['  ###       ###  ',' #+++##   ##+++# ',' #+*++#   #+*++# ',' #+++=#####=+++# ',' #+===========+# ','#++=============#','#*+=============#','#++=============#','#===============#','#===============#','#---------------#',' #-------------# ','  #############  ']
  rows.forEach((row,j)=>[...row].forEach((s,i)=>{
   if(s!==' ')rect(x+i,y+j,1,1,[edge,dark,base,light,shine]['#-=+*'.indexOf(s)])
  }))
  rect(x+5,y+6,1,2,edge);rect(x+11,y+6,1,2,edge);rect(x+8,y+8,1,1,edge)
 }
 if(scene==='pet'){jelly(3,4);return c}
 const leaf=(x,y)=>{
  oval(x,y,6,7,'51866b');oval(x-1,y-3,5,5,'80ae68');oval(x-2,y-5,3,3,'b2ca69')
  rect(x-1,y+5,2,6,'795749')
 }
 const flower=(x,y)=>{
  rect(x-1,y-3,3,7,'fffbe9');rect(x-3,y-1,7,3,'fffbe9');rect(x-1,y-1,3,3,'edaa41')
 }
 const cream='fff3ca',ink='564950',green='368375',gold='edb255'
 if(scene==='cover'){
  rect(0,0,160,90,'f0c08b')
  for(let i=0;i<90;i+=13){rect(0,i,160,1,'d99b68');rect(0,i+1,160,1,'ffdaa2');rect(i,4+i,35,1,'eab17e')}
  rect(47,12,69,76,'c18d61');rect(44,7,69,78,ink);rect(45,9,67,75,cream);rect(45,81,67,1,'d5af77')
  rect(44,6,69,74,ink);rect(45,7,67,72,'81b49a');rect(47,8,4,71,green)
  for(let y=12;y<76;y+=8){rect(42,y,7,3,ink);rect(42,y,6,1,gold)}
  rect(95,7,6,78,'c16346');rect(96,7,1,78,'ed9974')
  rect(58,18,32,18,'ba8c58');rect(59,19,30,16,cream);rect(64,25,20,1,'d5a774');rect(67,29,14,1,'d5a774')
  flower(61,63);flower(67,69);jelly(71,49)
  for(let i=0;i<52;i++)rect(124+Math.floor(i/4),16+i,5,1,'ffce73')
  line(124,16,137,68,'995c40');line(129,16,142,68,'995c40');rect(124,13,6,5,'cf6951');rect(125,18,5,2,cream)
  for(let i=0;i<5;i++)rect(137+Math.floor(i/2),68+i,5-i,1,i>=3?ink:cream)
  for(let i=0;i<5;i++){line(0,90,10+i*5,49+i*6,green);oval(10+i*5,49+i*6,4,6,'77a663');flower(9+i*5,48+i*6)}
  return c
 }
 const tint=scene===1?['896eb0','b98cb8','edafab','ffd497']:['73bce0','8bcfe5','a6e2ed','ffeac2']
 tint.forEach((v,i)=>rect(0,i*16,160,16,v))
 oval(123,22,10,10,'fff0af');oval(123,22,8,8,'fff8ca')
 for(const [x,y] of [[5,17],[77,9],[103,29],[38,30],[139,12]]){
  rect(x,y,28,3,cream);rect(x+6,y-3,15,3,cream);rect(x+11,y-5,7,3,cream);rect(x-4,y+5,11,1,cream)
 }
 for(let i=0;i<16;i++){
  const h=9+(i*13)%23
  rect(i*11,63-h,10,h,'799dad');rect(i*11,63-h,3,h,'93b5bb')
  for(let j=0;j<h-3;j+=4)rect(i*11+5,65-h+j,3,2,'c8d7c2')
 }
 rect(0,61,160,29,'86c6c7')
 for(let i=0;i<65;i++)rect(i*31%160,63+i*17%27,3+i%8,1,i%3?'b9e6d9':'65a5af')
 if(scene===0){
  rect(0,63,160,27,'cfaa88')
  for(let i=0;i<4;i++)rect(0,69+i*6,160,1,'95766a')
  rect(0,39,110,26,'c47845');rect(0,41,110,4,'f7bd69')
  for(let x=1;x<109;x+=9){
   rect(x,47,6,16,'965947');rect(x+1,49,4,14,'544d51');rect(x,48,6,1,'ffc775');rect(x+6,46,2,18,'fac675')
  }
  rect(20,30,32,35,'e7974e');oval(36,30,14,13,'366a66');oval(34,29,11,12,'55978a')
  rect(33,13,6,5,'48676a');rect(35,6,2,8,ink);rect(20,29,32,6,'f6c269');rect(18,34,36,2,'985538')
  oval(36,52,12,14,cream);oval(36,52,10,12,ink);rect(26,52,20,12,ink)
  for(let i=0;i<5;i++)oval(28+i*4,53,1,1,'ffdc94')
  oval(36,35,5,5,ink);oval(36,35,4,4,cream);line(36,35,36,32,ink);line(36,35,39,35,ink)
  leaf(9,57);leaf(60,56);leaf(153,56)
  line(0,23,159,35,ink);line(86,44,103,31,ink);line(104,44,96,36,ink)
  rect(68,44,66,35,ink);rect(71,42,60,3,ink);rect(72,43,58,3,'a7bfac')
  rect(69,46,64,30,green);rect(69,49,64,15,cream)
  for(let x=71;x<129;x+=9){rect(x,51,7,11,ink);rect(x+1,52,5,7,'79a6b6');line(x+1,56,x+4,53,'bedbd5')}
  rect(112,46,2,30,ink);rect(69,67,64,2,gold);oval(123,70,3,3,ink);oval(123,70,2,2,cream)
  for(const x of [76,102,121])oval(x,79,3,3,ink)
 }else if(scene===1){
  for(let x=86;x<141;x+=18){
   rect(x,30,13,30,'5e5880');rect(x,30,3,30,'f3b6a9')
   for(let j=33;j<59;j+=3)rect(x+4,j,7,1,'f6cf97')
  }
  for(let i=0;i<6;i++)rect(77+i*2,24+i,64-i*4,1,cream)
  for(const [x,y,w] of [[58,34,16],[26,20,21],[10,43,11]]){
   rect(x-3,y,7,60-y,'624969')
   for(let i=-w;i<=w;i+=4)line(x,50,x+i,y,'89537c')
   oval(x,y,w,5,'624569');oval(x,y-2,w-1,4,'e78caa')
   for(let i=-w;i<w;i+=4)rect(x+i,y,2,2,'ffec91')
  }
  for(let x=0;x<80;x+=8)leaf(x,56)
 }else{
  for(let x=0;x<160;x++){
   const h=Math.round(23+9*Math.sin(x/23)+3*Math.cos(x/7))
   rect(x,59-h,1,h,'65968c')
  }
  for(let x=35;x<126;x+=10){
   const h=x===95?42:10+x%21
   rect(x,61-h,8,h,'426d87');rect(x,61-h,3,h,'addada')
   for(let i=0;i<h-4;i+=4)rect(x+4,63-h+i,3,1,cream)
  }
  for(let i=0;i<19;i++)rect(99-Math.floor(i/5),4+i,1+2*Math.floor(i/5),1,'46738a')
  for(let x=0;x<160;x+=7)leaf(x,58)
  for(let x=0;x<160;x+=6)leaf(x,84+Math.round(5*Math.sin(x/19)))
 }
 for(let i=0;i<3;i++){line(55+i*8,14+i%2*4,57+i*8,16+i%2*4,ink);line(57+i*8,16+i%2*4,60+i*8,14+i%2*4,ink)}
 return c
}
