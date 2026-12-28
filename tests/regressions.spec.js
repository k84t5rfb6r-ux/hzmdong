const {test,expect,watch,tap,drag,read,until,moveIn}=require('./helpers')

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
