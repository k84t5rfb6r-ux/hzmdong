const {test,expect,watch,tap,drag,read,until,moveIn,screen}=require('./helpers')

test('本地存档损坏后，新进度仍能保存',async({page})=>{
 await page.goto('./')
 await page.evaluate(()=>localStorage.setItem(SLOT,'{broken'))
 await moveIn(page)
 await page.reload()
 expect(await read(page,'g.stage')).toBe('live')
})

test('小冻离开后，锅和烤箱里的食物照常做完',async({page})=>{
 await moveIn(page,"g.stock.solid='tomato';g.stock.loaf='toast';cook('solid');bake('loaf')")
 await read(page,'spill(230,270)')
 expect(await read(page,'g.stage')).toBe('gone')
 await until(page,'[g.pan,g.oven,g.fry,g.bake,room.stove]',15000).toEqual(['rounds','roll',0,0,false])
})

test('浏览器禁用本地存储时，后退返回不会丢掉小冻',async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new Error('denied')}}))
 await moveIn(page)
 await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true})))
 expect(await read(page,'g.stage')).toBe('live')
})

test('在另一个标签页关掉音乐，这里也停',async({page,context})=>{
 await moveIn(page)
 await tap(page,232,300)
 await until(page,'!music.paused').toBe(true)
 const other=await context.newPage(),problems=[]
 watch(other,problems)
 await other.goto('./')
 await tap(other,446,233)
 expect(await read(other,'g.music')).toBe(false)
 await until(page,'music.paused').toBe(true)
 expect(problems).toEqual([])
})

test('其他标签页写入损坏的存档时忽略它',async({page})=>{
 await moveIn(page)
 await page.evaluate(()=>{
  for(const newValue of ['{bad','null','{"stage":"??"}'])window.dispatchEvent(new StorageEvent('storage',{key:SLOT,newValue}))
 })
 expect(await read(page,'g.stage')).toBe('live')
})

test('小冻被频繁拎动后会生气，十分钟后消气',async({page})=>{
 await page.clock.install()
 await moveIn(page,'g.moves=Array(15).fill(Date.now())')
 for(let i=0;i<6&&!await read(page,'g.refuses');i++){
  await page.clock.runFor(1000)
  await drag(page,await read(page,'[pet.x,pet.y-13]'),i%2?[239,262]:[300,345])
 }
 expect(await read(page,'g.refuses')).toBe(true)
 await page.clock.fastForward(9*60000)
 await page.clock.runFor(500)
 expect(await read(page,'g.refuses')).toBe(true)
 await page.clock.fastForward(65000)
 await page.clock.runFor(500)
 expect(await read(page,'[g.refuses,g.moves.length,JSON.parse(localStorage.getItem(SLOT)).refuses]')).toEqual([false,0,false])
})

test('旧存档里一直在生气的小冻会消气',async({page})=>{
 await moveIn(page,'g.refuses=true;delete g.refusedAt')
 await page.reload()
 await until(page,'g.refuses').toBe(false)
})

test('把画本拖出房间，画面不会卡住',async({page})=>{
 await page.setViewportSize({width:390,height:844})
 await moveIn(page,"g.canvas={subject:'apple',progress:.5}")
 await page.mouse.move(...await screen(page,190,370))
 await page.mouse.down()
 for(const [x,y] of [[195,60],[195,800],[2,420],[388,420],[2,60]]){
  await page.mouse.move(x,y,{steps:4})
  await page.waitForTimeout(120)
 }
 expect(await read(page,'drag?.k==="sketch"&&drag.moved')).toBe(true)
 await page.mouse.up()
})

for(const [name,raw] of [['不认识的阶段','{"stage":"??","generation":5}'],['缺少内容','{"stage":"live","generation":5}']]){
 test('读不出来的存档不会挡住新进度：'+name,async({page})=>{
  await page.goto('./')
  await page.evaluate(raw=>{window.save=()=>{};localStorage.setItem(SLOT,raw)},raw)
  await page.reload()
  await moveIn(page)
  await page.reload()
  expect(await read(page,'g.stage')).toBe('live')
 })
}

test('在另一个标签页暂停煎锅，这里的炉火也熄灭',async({page,context})=>{
 await moveIn(page,"g.stock.solid='tomato';cook('solid');g.fry=Date.now()+60000")
 expect(await read(page,'room.stove')).toBe(true)
 const other=await context.newPage()
 await other.goto('./')
 await read(other,'stoveTap()')
 await until(page,'[g.fry<0,room.stove]').toEqual([true,false])
 await read(other,'stoveTap()')
 await until(page,'[g.fry>0,room.stove]').toEqual([true,true])
})

test('煎东西时刷新，点一下后有煎锅声',async({page})=>{
 await moveIn(page,"g.stock.solid='tomato';cook('solid');g.fry=Date.now()+60000")
 await page.reload()
 expect(await read(page,'room.stove')).toBe(true)
 await tap(page,20,330)
 expect(await read(page,"runningSounds.has('sizzle')")).toBe(true)
})
