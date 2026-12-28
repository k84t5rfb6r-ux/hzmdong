const {test:base,expect}=require('@playwright/test')
// 每个用例结束时检查：没有未捕获异常、没有控制台报错、没有加载失败的文件。
const test=base.extend({
 page:async({page},use)=>{
  const problems=[]
  watch(page,problems)
  await use(page)
  expect(problems).toEqual([])
 }
})
function watch(page,problems){
 page.on('pageerror',e=>problems.push(e.message))
 page.on('console',m=>{if(m.type()==='error')problems.push(m.text())})
 page.on('response',r=>{if(r.status()>=400)problems.push(r.status()+' '+r.url())})
}
// 房间坐标（与 js/ 里 hit() 使用的坐标相同）换算成屏幕坐标。面板打开时用面板坐标。
const screen=(page,x,y)=>page.evaluate(([x,y])=>{
 const b=(panel?paperView:canvas).getBoundingClientRect()
 return panel?[b.left+x/464*b.width,b.top+y/400*b.height]:[b.left+(x+100)/W*b.width,b.top+(y+8)/H*b.height]
},[x,y])
async function tap(page,x,y){
 await page.mouse.click(...await screen(page,x,y))
}
async function drag(page,from,to){
 await page.mouse.move(...await screen(page,...from))
 await page.mouse.down()
 const [a,b]=await screen(page,...to)
 await page.mouse.move(a,b,{steps:12})
 await page.waitForTimeout(150)
 await page.mouse.up()
}
const read=(page,expression)=>page.evaluate(expression)
const until=(page,expression,timeout=8000)=>expect.poll(()=>page.evaluate(expression),{timeout})
// 放一份已经住进小冻的存档，跳过制冰和起名。
async function moveIn(page,extra=''){
 await page.goto('./')
 await page.evaluate(`g.stage='name';g.name='小冻';g.gender=1;arrive(g,Date.now());g.sleepAt=1439;g.wakeAt=0;show('');settle('rug',true);pet.nextAct=pet.nextTalk=t+1e7;${extra};save(g)`)
}
module.exports={test,expect,watch,tap,drag,read,until,moveIn,screen}
