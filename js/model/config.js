// 游戏数据：时间常量、菜谱、回信、固定位置。这里不放逻辑
'use strict'
const DAY=86400000,NAP=30*60000,CHILL=60000,LEGACY_SLOT=location.protocol==='file:'?'dew.home.first':'dew.play.room',SLOT=location.protocol==='file:'?'dew.home.room':'dew.play.room',pick=a=>a[Math.floor(Math.random()*a.length)];
const calendarKey=ms=>{let d=new Date(ms);return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
const answers=[
 '有些事，明天再想也来得及。','先去见一面吧。','我觉得，可以。','要不要再等一场雨？','先选那个让你松一口气的。','你已经偷偷选过一次了。','没有说完的那句话，我听见啦。','这一次，听自己的。','先试一小步就好。','可以再给它一点时间。','今天也可以什么都不决定。','有一扇窗忘了打开。','你可以改变主意。','绕一点路也没关系。','有些话，见了面再说吧。','要是累了，就来我这里坐一会儿。','我会把灯给你留着。','这次先别答应。','试试看，或许会很好玩。','别急着把这页翻过去。','你回来的时候，我很高兴。','明天早上，记得看看天。','没人规定你一定要喜欢。','把最想说的那句放在开头。','今天的风会帮你保密。','等心里安静一点，再选一次。','可以先把它放在这里。','那就从最小的那件事开始。','你想到谁了？','先睡一觉，醒来再看。','答案也许还在路上。','有一个人也在等你开口。','现在就很好。','还是会有下一次的。','不用勉强自己点头。','有一点点喜欢就够了。','我陪你再等一会儿。','今天就到这里吧。','那件小事，其实很重要。','不如先问问对方。','不是每个问题都要马上有答案。','别忘了你最开始想要什么。','你也可以留一份给自己。','今天的你有没有吃好饭？','那个念头值得再听一遍。','等到花开，或许就知道了。','明天我还想听你说。','你不欠谁一个完美的结局。','我把你的秘密藏好啦。','先别赶路，陪我看看窗外吧。','再靠近一点点就知道了。','想回头的话，也可以。','有些喜欢藏不住的。','我喜欢你刚才画的那一笔。','等一个不用猜的回答吧。','今晚的月亮也想知道。','不必为了今天忘掉昨天。','再想一次那个让你笑起来的名字。','去吧，我在这里等你。','慢一点，我跟得上。'
];
const portableProps=['lamp','timer','board','sketch','flowers']
const shelfBooks=['book0','book','book2','book3']
const fixedProps=['bed','tub','rug','mat','porch','rack','chair','pan','desk','books',...shelfBooks]
const restoredHomes=new WeakSet(),restoredShelf=new WeakSet()
const shelfKeys=['solid','veg','loaf','fruit','liquid'], eggs=['egg0','egg1','egg2']
const baskets=[...shelfKeys,...eggs]
const panMenu={egg:'fried',toast:'grilled',tomato:'rounds',carrot:'coins',squash:'greens',apple:'apples',pear:'pears',milk:'pancake'}
const ovenMenu={egg:'tart',toast:'roll',tomato:'gratin',carrot:'roast',squash:'boat',apple:'pie',pear:'pearPie',milk:'cake',juice:'orangeCake'}
const HOB=[238,128], BOARD=[201,148], WALL_CLOCK=[281,89]
const cuts={tomato:'sliceTomato',carrot:'sliceCarrot',squash:'sliceSquash',apple:'sliceApple',pear:'slicePear',toast:'sliceToast'}
const uncut=Object.fromEntries(Object.entries(cuts).map(([whole,sliced])=>[sliced,whole]))
const recipeTime={fry:4200,bake:8000}
const sketchChoices=[...new Set([...Object.keys(ovenMenu),...Object.values(panMenu),...Object.values(ovenMenu),'ball','duck','radio','book','pillow','potted','timer','flower','plate','board','clock','lamp','pan','envelope','towel','jelly','fridge','bed','chair','tub','window','oven','jar','calendar','bottle','knife','tap','bell','pencil'])]
const FOCUS=25*60000,BREAK=5*60000,HEAT=60000;
const SHELF_POS=[180,231],SECOND_POS=[205,218],SINK_POS=[164,165]
const dishes=['plate','plate2']
const KNIFE_GAP=60000
// How long the jelly refuses to play after being moved around too much.
const SULK=10*60000
