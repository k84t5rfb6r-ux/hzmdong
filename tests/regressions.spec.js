const {test,expect,watch,tap,read,until,moveIn}=require('./helpers')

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
