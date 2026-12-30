// Node-only simulated clock. Does not read or write browser storage.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const m=60000,h=60*m,start=1800000000000
const travel=vm.runInNewContext(fs.readFileSync('travel/dlc/travel.js','utf8')+'\ntravel',{FOCUS:25*m})
function trip(){
 const g={dlc:travel.restore(),meal:start,drink:start,bath:start,habits:{played:start},ill:start-h,until:start+h}
 assert(travel.start(g.dlc,start))
 return g
}
const step=(g,t)=>travel.advance(g,start+t)
let g=trip()
assert(!step(g,12*h-1))
assert(step(g,12*h))
assert(!step(g,24*h))
assert.equal(g.dlc.album.length,1)
for(const [first,second] of [['bath','meal'],['meal','bath']]){
 const d=travel.restore({...g.dlc,pending:null})
 assert(!travel.start(d,start))
 travel.finishCare(d,first)
 travel.finishCare(d,first)
 const saved=travel.restore(JSON.parse(JSON.stringify(d)))
 assert(!travel.start(saved,start))
 travel.finishCare(saved,second)
 assert(travel.start(saved,start))
}
assert.equal(g.meal,start+12*h)
assert.equal(g.ill,start+11*h)
assert.equal(g.until,start+13*h)
g=trip()
g.study={start:start-15*m}
assert(!step(g,30*m))
assert.equal(g.dlc.flight.progress,40*m)
step(g,15*m)
assert.equal(g.dlc.flight.progress,40*m)
g=trip()
g.study={start}
step(g,7*m)
g.study=null
step(g,30*m)
assert.equal(g.dlc.flight.progress,37*m)
g=trip()
for(let i=0;i<4;i++){
 g.study={start:start+i*30*m}
 step(g,(i+1)*30*m)
}
assert.equal(g.dlc.flight.progress,220*m)
assert(step(g,11*h))
assert.equal(g.meal,start+620*m)
g=trip()
g.study={start:start+710*m}
assert(step(g,770*m))
assert.equal(g.meal,start+715*m)
assert.equal(g.habits.played,g.meal)
g=trip()
g.dlc=travel.restore(JSON.parse(JSON.stringify(g.dlc)))
assert(!travel.start(g.dlc,start))
assert(step(g,13*h))
assert.equal(g.meal,start+12*h)
const migrated=travel.restore({introSeen:true,pending:'A09',album:['A01','A01']})
assert.equal(migrated.album.length,2)
assert.equal(migrated.pending,'A09')
const ctx={window:{}}
vm.runInNewContext(fs.readFileSync('travel/dlc/stories.js','utf8'),ctx)
const ids=ctx.window.journalStories.places.map(e=>e.id)
assert.equal(new Set(ids).size,100)
for(const id of [...ids,'E01','E02']){
 const stem=(id.startsWith('E')?'end_':'cg_')+id.toLowerCase()
 assert(fs.existsSync('travel/dlc/cg/'+stem+'.webp'),id)
 assert(fs.existsSync('travel/dlc/masks/'+stem+'.js'),id)
}
const old=ids.filter(id=>id.startsWith('A'))
assert(travel.candidates(old).every(id=>id.startsWith('B')))
assert.equal(travel.candidates(ids).length,0)
// Equivalent states differ only by the identities of ordinary locations.
let states=new Map([['',[]]]),ends=new Set(),visited=0
for(let n=1;n<=30;n++){
 const next=new Map()
 for(const a of states.values()){
  visited++
  const pool=travel.candidates(a)
  assert(pool.length>0)
  const seen=new Set()
  for(const id of pool){
   assert(!a.includes(id)&&ids.includes(id))
   const kind=['C01','C19'].includes(id)?id:id[0]
   if(seen.has(kind))continue
   seen.add(kind)
   const b=[...a,id]
   const [A,B,C]=[...'ABC'].map(l=>b.filter(i=>i[0]===l).length)
   assert(!B||A>=10);assert(!C||B>=8)
   const beach=b.includes('C01'),hill=b.includes('C19')
   if(A>=10&&B>=8&&C>=6&&beach&&hill){
    ends.add(n);assert.equal(travel.candidates(b).length,100-n)
   }else next.set([A,B,C,beach,hill].join(','),b)
  }
 }
 states=next
}
assert.equal(states.size,0)
assert.deepEqual([...ends],[24,25,26,27,28,29,30])
console.log('Travel clock, migration and guarantee OK:',visited,'reachable states')
