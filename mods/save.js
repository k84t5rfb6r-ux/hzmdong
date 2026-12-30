// hzmdong save mod. Load once, after the game, as a classic script.
;(()=>{
 'use strict'
 if(window.HzmSave || document.getElementById('saveMenu'))return
 const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)
 const clone=v=>JSON.parse(JSON.stringify(v))
 const limit=8*1024*1024
 function connect(adapter){
  const {read,write,notify=()=>{},validate}=adapter
  if(typeof read!=='function'||typeof write!=='function')throw TypeError('Expected read and write')
  function pack(){
   const state=read()
   if(!record(state))throw Error('No active save')
   return JSON.stringify({app:'一颗小冻',format:'hzmdong-save',formatVersion:1,exportedAt:new Date().toISOString(),save:state})
  }
  function load(text){
   try{
    if(typeof text!=='string'||new Blob([text]).size>limit)throw Error()
    const parsed=JSON.parse(text.replace(/^\uFEFF/,''),(k,v)=>{
     if(k==='__proto__'||k==='prototype'||k==='constructor')throw Error()
     return v
    })
    if(!record(parsed))throw Error()
    if(parsed.format==='hzmdong-save'&&parsed.formatVersion!==1)throw Error()
    const data=parsed.save??parsed
    if(!record(data)||!['start','name','live','gone'].includes(data.stage)||!record(data.layout))throw Error()
    if(validate&&validate(data)===false)throw Error()
    const before=clone(read())
    try{
     if(write(data)===false)throw Error()
    }catch{
     try{write(before)}catch{notify('恢复失败，请先保留原存档');return false}
     notify('读取失败，请检查存档和浏览器存储空间')
     return false
    }
   }catch{notify('这不是一份可用的小冻存档');return false}
   notify('已读取 · 小冻回家了',true)
   return true
  }
  function download(){
   try{
    const name=String(read().name||'小冻').replace(/[\\/:*?"<>|\s]+/g,'_').slice(0,16)
    const url=URL.createObjectURL(new Blob([pack()],{type:'application/json'}))
    const link=document.createElement('a')
    link.href=url;link.download='一颗小冻-'+name+'-'+saveStamp(Date.now())+'.json'
    document.body.append(link);link.click();link.remove()
    setTimeout(()=>URL.revokeObjectURL(url),1500)
    notify('已导出 · 记得收好文件',true)
   }catch{notify('导出失败，请再试一次')}
  }
  function choose(){
   const input=document.createElement('input')
   input.type='file';input.accept='.json,application/json'
   input.onchange=async()=>{
    const file=input.files[0]
    if(!file)return
    if(file.size>limit){notify('文件太大了，最大支持 8 MB');return}
    try{load(await file.text())}catch{notify('文件打不开，再试一次吧')}
   }
   input.click()
  }
  return Object.freeze({pack,load,download,choose})
 }
 function saveStamp(ms){
 const d=new Date(ms),p=n=>String(n).padStart(2,'0')
 return d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())+'-'+p(d.getHours())+p(d.getMinutes())
}

 window.HzmSave={connect}
 // A fork with private state can call connect() from inside its own scope.
 if(document.currentScript?.hasAttribute('data-manual'))return
 function compatible(){
  try{
   return record(g)&&typeof fresh==='function'&&typeof save==='function'&&typeof syncHouse==='function'&&
    typeof show==='function'&&typeof showOverlay==='function'&&typeof press==='function'&&typeof hit==='function'&&
    typeof panel==='string'&&typeof pageArt==='function'&&typeof jelly==='function'&&typeof R==='function'&&
    typeof E==='function'&&typeof ln==='function'&&typeof rect==='function'&&typeof sound==='function'&&
    typeof t==='number'&&typeof sin==='function'&&typeof drag!=='undefined'&&
    typeof fingers.delete==='function'&&main instanceof HTMLElement&&sky instanceof HTMLCanvasElement
  }catch{return false}
 }
 if(!compatible())return
 const style=document.createElement('style')
 style.textContent="#saveMenu{position:absolute;inset:0;pointer-events:none;color:#624e3e;font-family:'PingFang SC','Microsoft YaHei','Noto Sans CJK SC',sans-serif;text-align:center}\n#saveMenu[hidden],#saveToast[hidden]{display:none}\n#saveMenu span{position:absolute;transform:translate(-50%,-50%);white-space:nowrap}\n#saveTitle{left:calc(var(--u)*232);top:calc(var(--u)*140);font-size:calc(var(--u)*19);font-weight:600;letter-spacing:calc(var(--u)*3)}\n#saveLead{left:calc(var(--u)*232);top:calc(var(--u)*162);font-size:calc(var(--u)*10);font-weight:500;color:#87715b}\n#saveExportLabel,#saveReadLabel{top:calc(var(--u)*208);font-size:calc(var(--u)*15);font-weight:600}\n#saveExportLabel{left:calc(var(--u)*187)}\n#saveReadLabel{left:calc(var(--u)*277)}\n#saveExportNote,#saveReadNote{top:calc(var(--u)*242);font-size:calc(var(--u)*9.5);font-weight:500;color:#8b735c}\n#saveExportNote{left:calc(var(--u)*187)}\n#saveReadNote{left:calc(var(--u)*277)}\n#saveToast{position:absolute;left:50%;top:calc(var(--u)*340);transform:translate(-50%,-50%);pointer-events:none;white-space:nowrap;background:#fff5d9;border:calc(var(--u)*2) solid #9d7b61;border-radius:calc(var(--u)*4);box-shadow:0 calc(var(--u)*2) 0 #b2855f;padding:calc(var(--u)*4) calc(var(--u)*10);color:#624e3e;font:600 calc(var(--u)*11) 'PingFang SC','Microsoft YaHei','Noto Sans CJK SC',sans-serif}\n\n"
 document.head.append(style)
 main.insertAdjacentHTML('beforeend',"<div id=\"saveMenu\" hidden>\n<span id=\"saveTitle\">存档</span>\n<span id=\"saveLead\">把这一颗小冻带在身边</span>\n<span id=\"saveExportLabel\">导出</span><span id=\"saveReadLabel\">读取</span>\n<span id=\"saveExportNote\">备份现在的家</span><span id=\"saveReadNote\">接回旧存档</span>\n</div>\n<div id=\"saveToast\" hidden aria-live=\"polite\"></div>\n")
 const menu=document.getElementById('saveMenu'),lead=document.getElementById('saveLead'),toast=document.getElementById('saveToast')
 let toastTimer,holdTimer
 const api=connect({
  read:()=>g,
  validate:data=>Number.isSafeInteger(data.generation??0)&&(data.generation??0)<Number.MAX_SAFE_INTEGER-2,
  write(data){
   const next=Object.assign(fresh(),data)
   for(const k of ['layout','stock','foods','surfaces','furn','extra'])if(!record(next[k]))next[k]={}
   for(const k of ['letters','outbox','favorites','moves'])if(!Array.isArray(next[k]))next[k]=[]
   if(!record(next.habits))next.habits={bare:0,played:0,good:0}
   next.generation=Math.max(g.generation||0,next.generation||0)+1
   syncHouse(next)
   save(g)
   if(typeof SLOT==='string'&&JSON.parse(localStorage.getItem(SLOT))?.generation!==next.generation)throw Error('Storage refused')
  },
  notify(message,success){
   toast.textContent=message;toast.hidden=false;clearTimeout(toastTimer)
   toastTimer=setTimeout(()=>toast.hidden=true,2400)
   sound(success?'chime':'tap')
  }
 })
 function savePlate(){
 pageArt(124,100,216,190)
 R(148,120,168,1.5,'e8d6ae')
 R(152,269,160,1.5,'e8d6ae')
 for(const [bx,bw] of [[151,72],[241,72]]){
  E(bx+bw/2,212,23,21,'f8eac9','b28a60',2)
  E(bx+bw/2,211,20,17,'fff7de')
 }
 jelly(232,187,{hue:g.hue,blink:t%4000<160,squash:.16*sin(t/310)},.44)
 E(330,110,10,10,'fff3ce','996f56')
 ln(326,106,334,114,'9b6751');ln(326,114,334,106,'9b6751')
}

 const prior={show,showOverlay,hit,press}
 show=function(p,...args){
  menu.hidden=p!=='save'
  if(!menu.hidden)lead.textContent='把这一颗'+(g.name||'小冻')+'带在身边'
  return prior.show.call(this,p,...args)
 }
 showOverlay=function(...args){
  if(panel==='save')return savePlate()
  return prior.showOverlay.apply(this,args)
 }
 hit=function(x,y,...args){
  if(panel!=='save')return prior.hit.call(this,x,y,...args)
  if(rect(x,y,146,190,228,226))return 'saveExport'
  if(rect(x,y,236,190,318,226))return 'saveRead'
  return 'saveClose'
 }
 press=function(k,...args){
  if(panel!=='save')return prior.press.call(this,k,...args)
  if(k==='saveExport')api.download()
  else if(k==='saveRead'){api.choose();sound('tap')}
  else{show('');sound('shut')}
 }
 function open(){
  if(panel||document.querySelector('dialog[open]'))return
  show('save');sound('open')
 }
 function cancel(){clearTimeout(holdTimer);holdTimer=0}
 // Observe the game's actual timer hit, including repositioned timers.
 sky.addEventListener('pointerdown',e=>{
  cancel()
  const d=drag
  if(!d||d.id!==e.pointerId||d.k!=='timer'||panel||fingers.size>1)return
  holdTimer=setTimeout(()=>{
   cancel()
   if(drag!==d||d.moved||d.taken||panel)return
   fingers.delete(d.id);drag=null;sky.style.cursor='default'
   open()
  },700)
 })
 sky.addEventListener('pointermove',e=>{
  if(!holdTimer||drag?.id!==e.pointerId)return
  if(drag.client&&Math.hypot(e.clientX-drag.client[0],e.clientY-drag.client[1])<=10)e.stopImmediatePropagation()
  else cancel()
 },true)
 for(const event of ['pointerup','pointercancel','lostpointercapture'])sky.addEventListener(event,cancel,true)
 window.addEventListener('blur',cancel)
 document.addEventListener('visibilitychange',cancel)
 Object.assign(window.HzmSave,api,{open})
})()
