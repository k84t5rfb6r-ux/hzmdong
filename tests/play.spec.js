const path=require('path')
const {pathToFileURL}=require('url')
const {test,expect,tap,drag,read,until,moveIn,screen}=require('./helpers')

test('从冰箱制冰到起名入住，刷新后还在',async({page})=>{
 await page.clock.install()
 await page.goto('./')
 await tap(page,94,198)
 expect(await read(page,'panel')).toBe('fridge')
 await tap(page,174,184)                       // 拿出杯子
 await tap(page,176,118)                       // 点模具，倒进去
 expect(await read(page,'g.filled')).toBe(true)
 await page.clock.runFor(1000)
 await tap(page,215,310)                       // 模具放回冷冻格
 expect(await read(page,'g.tray')).toBe(false)
 await tap(page,30,200)                        // 关门
 expect(await read(page,'panel')).toBe('')
 await page.clock.runFor(61000)
 await tap(page,94,198)
 await tap(page,176,99)                        // 冻好了，脱模
 expect(await read(page,'g.stage')).toBe('name')
 await page.locator('#given').fill('小明')
 await page.locator('#girl').click()
 await page.locator('#ok').click()
 expect(await read(page,'[g.stage,g.name,g.gender]')).toEqual(['live','小冻',1])
 await page.reload()
 expect(await read(page,'[g.stage,g.name,panel]')).toEqual(['live','小冻',''])
})

test('煎蛋，装盘，小冻自己过来吃',async({page})=>{
 await moveIn(page)
 await drag(page,[73,140],[238,127])           // 鸡蛋盒 → 平底锅
 expect(await read(page,'g.pan')).toBe('egg')
 await until(page,'g.pan').toBe('fried')
 await tap(page,175,210)                       // 拉开碗柜
 expect(await read(page,'room.cab')).toBe(3)
 const plate=await read(page,'[g.plate.x-9,g.plate.y+3]')
 await drag(page,plate,[300,330])
 expect(await read(page,'g.plate.where')).toBe('room')
 await drag(page,[238,125],await read(page,'[g.plate.x,g.plate.y]'))
 expect(await read(page,'g.plate.food')).toBe('fried')
 await until(page,'g.plate.dirty',20000).toBe(true)
 expect(await read(page,'[g.plate.food,g.ill]')).toEqual(['',0])
})

test('接一杯水喂给小冻',async({page})=>{
 await moveIn(page,'g.drink-=36e5')
 await drag(page,[142,113],[165,166])
 expect(await read(page,'g.tumbler.sink')).toBe(true)
 await tap(page,152,150)
 await until(page,'g.tumbler.full').toBe(true)
 const before=await read(page,'g.drink')
 await drag(page,[164,162],await read(page,'[pet.x,pet.y-13]'))
 expect(await read(page,'g.drink')).toBeGreaterThan(before)
 expect(await read(page,'g.tumbler.full')).toBe(false)
})

test('写信、封信，睡醒后收到回信',async({page})=>{
 await page.clock.install()
 await moveIn(page)
 await tap(page,375,196)
 expect(await read(page,'panel')).toBe('paper')
 await drag(page,[150,150],[280,220])
 expect(await read(page,'hasInk(marks)')).toBe(true)
 await tap(page,232,324)
 expect(await read(page,'[panel,g.outbox.length]')).toEqual(['',1])
 await page.clock.runFor(1000)
 await drag(page,await read(page,'[pet.x,pet.y-13]'),[445,298])
 expect(await read(page,'tuckedIn()')).toBe(true)
 await page.clock.fastForward(31*60000)
 await page.clock.runFor(1000)
 expect(await read(page,'g.letters.length')).toBe(1)
 await read(page,"settle('rug',true)")
 await tap(page,473,262)                       // 挪开枕头
 await tap(page,473,267)
 expect(await read(page,'panel')).toBe('seal')
 await tap(page,232,196)
 await expect(page.locator('#answer')).toBeVisible()
 await expect(page.locator('#answer span')).not.toBeEmpty()
})

test('家具、灯、窗帘、日历、番茄钟都能操作',async({page})=>{
 await moveIn(page)
 await tap(page,416,200);expect(await read(page,'g.lamp')).toBe(false)
 await tap(page,400,150);expect(await read(page,'g.blind')).toBe(true)
 await tap(page,333,192);expect(await read(page,'!!g.study')).toBe(true)
 await tap(page,469,185);expect(await read(page,'panel')).toBe('calendar')
 await page.keyboard.press('Escape');expect(await read(page,'panel')).toBe('')
 await drag(page,[416,200],[300,350])
 expect(await read(page,'g.furn.lamp[2]')).toBe('floor')
})

test('小冻可以出门再回家',async({page,context})=>{
 // 去掉画中画，走弹窗这条路。无头浏览器里画中画窗口不可靠。
 await page.addInitScript(()=>{delete window.documentPictureInPicture})
 await moveIn(page)
 const opened=context.waitForEvent('page')
 await page.keyboard.press('d')
 const mini=await opened
 expect(await read(page,'away')).toBe('popup')
 await mini.locator('canvas').first().click()
 await until(page,'away').toBe(null)
 expect(mini.isClosed()).toBe(true)
})

test('弹窗被拦截时改用页内小窗',async({page})=>{
 await page.addInitScript(()=>{delete window.documentPictureInPicture;window.open=()=>null})
 await moveIn(page)
 await page.keyboard.press('d')
 expect(await read(page,'away')).toBe('inline')
 await page.getByRole('button',{name:'让小冻回家'}).click()
 expect(await read(page,'away')).toBe(null)
})

test('音乐能播放',async({page})=>{
 await moveIn(page)
 await tap(page,232,300)
 await until(page,'!music.paused&&music.currentTime>0').toBe(true)
})

test('直接双击打开 index.html 也能玩',async({page})=>{
 test.skip(!!process.env.BASE_URL,'只测本地文件')
 await page.goto(pathToFileURL(path.join(__dirname,'../index.html')).href)
 await tap(page,94,198)
 expect(await read(page,'panel')).toBe('fridge')
 expect(await read(page,"getComputedStyle(document.body).position")).toBe('fixed')
 await until(page,'!music.paused&&music.currentTime>0').toBe(true)
})

test.describe('手机',()=>{
 test.use({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
 test('竖屏触摸可以打开冰箱',async({page})=>{
  await page.goto('./')
  await page.touchscreen.tap(...await screen(page,94,198))
  expect(await read(page,'panel')).toBe('fridge')
 })
})
