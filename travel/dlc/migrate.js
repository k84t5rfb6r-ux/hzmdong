// The original and travel edition may share an origin. Only ever read the old keys.
;(()=>{
 const $=id=>document.getElementById(id)
 const dialog=$('transfer'),file=$('petFile'),copy=$('copyPet'),error=$('transferProblem')
 const flag=SLOT+'.asked'
 const keys=location.protocol==='file:'?['dew.home.room','dew.home.first','dew.play.room']:['dew.play.room']
 function oldRoom(){
  for(const key of keys){
   try{
    const raw=localStorage.getItem(key),data=JSON.parse(raw)
    if(data?.layout&&['live','name','gone'].includes(data.stage))return {raw,data}
   }catch{}
  }
 }
 function eligible(){
  return g.stage==='start'&&!panel
 }
 function open(){
  if(!eligible()||dialog.open)return
  const old=oldRoom()
  error.textContent=''
  copy.hidden=!old
  $('transferHint').textContent=old?
   '发现了'+(old.data.dlc?.album?.length?'旧版旅行进度':'一间原版小屋')+'。复制后，两边会分别保存。原来的小屋仍会计时。':
   '在原来的小屋导出 JSON 存档，再选中它。文件只在本机读取，旅行版会单独保存。'
  if(old?.data.stage==='gone')copy.textContent='复制原来的小屋'
  else if(old)copy.textContent=old.data.name?'带'+String(old.data.name).slice(0,8)+'出门':'带它出门'
  const started=g.filled||g.elapsed||g.tray||g.since
  $('newPet').textContent=started?'继续当前进度':'重新领养'
  dialog.showModal()
 }
 function restore(raw){
  if(!dialog.open||!eligible())return
  if((g.filled||g.elapsed||g.tray||g.since)&&!confirm('这会替换旅行版正在制作的小冻。继续吗？'))return
  try{
   const current=JSON.parse(localStorage.getItem(SLOT))
   if(current&&(current.stage!=='start'||current.generation!==g.generation)){
    error.textContent='另一个窗口的进度变了，请刷新后再试。';return
   }
   if(!HzmSave.load(raw))throw Error()
   dialog.close()
   redraw()
  }catch{error.textContent='没能读入。请检查文件是否为完整的小冻存档，以及浏览器是否允许保存。'}
 }
 $('bringPet').onclick=open
 $('newPet').onclick=()=>dialog.close()
 copy.onclick=()=>{
  const old=oldRoom()
  if(old)restore(old.raw)
  else error.textContent='原存档发生了变化，请重新打开。'
 }
 $('loadPet').onclick=()=>file.click()
 file.onchange=async()=>{
  const f=file.files[0]
  file.value=''
  if(!f)return
  if(f.size>8*1024*1024){error.textContent='文件不能超过 8 MB。';return}
  try{restore(await f.text())}catch{error.textContent='文件无法读取，请重新选择。'}
 }
 dialog.addEventListener('close',()=>{try{localStorage.setItem(flag,'1')}catch{}})
 window.addEventListener('storage',ev=>{if(ev.key===SLOT&&dialog.open&&!eligible())dialog.close()})
 try{
  if(new URLSearchParams(location.search).has('import')||(!localStorage.getItem(flag)&&oldRoom()&&!g.tray&&!g.filled&&!g.elapsed&&!g.since))open()
 }catch{}
})()
