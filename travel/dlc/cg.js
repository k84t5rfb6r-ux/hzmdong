// Journal CGs use the current slot's palette. Load the masks only on first use.
const dlcCG=(()=>{
 const cache=new Map()
 const pendingMasks=new Map()
 let lastSource
 function original(name){
   if(lastSource?.name!==name){
     const job=image('dlc/cg/'+name+'.webp').catch(e=>{
       if(lastSource?.job===job)lastSource=null
       throw e
     })
     lastSource={name,job}
   }
   return lastSource.job
 }
 function regions(name){
   const masks=window.journalRegions ||= Object.create(null)
   if(masks[name])return Promise.resolve(masks[name])
   if(!pendingMasks.has(name)){
     const job=new Promise((resolve,reject)=>{
       const s=document.createElement('script')
       s.src='dlc/masks/'+name+'.js'
       s.onload=()=>Array.isArray(masks[name])?resolve(masks[name]):reject(Error('Invalid mask '+name))
       s.onerror=()=>reject(Error('Cannot load mask '+name))
       document.head.append(s)
     }).finally(()=>pendingMasks.delete(name))
     pendingMasks.set(name,job)
   }
   return pendingMasks.get(name)
 }
 async function image(src){
   const img=new Image()
   img.src=src
   await img.decode()
   return img
 }
 function tint(tile,palette){
   const stops=[0,70,129,194,220,241,255]
   const colors=[[0,0,0],...palette.slice(0,5).map(hex=>hex.match(/../g).map(x=>parseInt(x,16))),[255,255,255]]
   const lut=new Uint8ClampedArray(256*3)
   // Keep local lighting. Reflections only receive a small chromatic shift.
   const bias=tile.reflection?tile.middle-194:0
   for(let l=0;l<256;l++){
     const level=Math.min(255,l-bias)
     let hi=1
     while(stops[hi]<level)hi++
     const t=(level-stops[hi-1])/(stops[hi]-stops[hi-1])
     for(let c=0;c<3;c++)lut[l*3+c]=colors[hi-1][c]*(1-t)+colors[hi][c]*t+bias
   }
   return lut
 }
 async function render(name,hue){
   if(!/^(?:cg_[abc]|end_e)\d\d$/.test(name))throw Error('Unknown journal CG')
   const [src,masks]=await Promise.all([original(name),hue?regions(name):null])
   const canvas=document.createElement('canvas')
   canvas.width=src.width;canvas.height=src.height
   const ctx=canvas.getContext('2d',{willReadFrequently:true})
   ctx.drawImage(src,0,0)
   if(hue===0)return canvas
   for(const tile of masks){
     const layer=document.createElement('canvas')
     layer.width=tile.w;layer.height=tile.h
     const brush=layer.getContext('2d')
     brush.drawImage(await image(tile.png),0,0)
     const frame=brush.getImageData(0,0,tile.w,tile.h),p=frame.data
     const lut=tint(tile,jellyPalettes[hue])
     for(let k=0;k<p.length;k+=4){
       const i=p[k]*3
       p[k+3]=p[k+1];p[k]=lut[i];p[k+1]=lut[i+1];p[k+2]=lut[i+2]
     }
     brush.putImageData(frame,0,0)
     ctx.drawImage(layer,tile.x,tile.y)
   }
   return canvas
 }
 // Accept either an outing id or the cg field in outings.json.
 function load(id,hue=currentHue()){
   const name=id.toLowerCase().replace(/^([abc]\d\d)$/,'cg_$1').replace(/^(e\d\d)$/,'end_$1')
   if(!Number.isInteger(hue)||!jellyPalettes[hue])hue=0
   const key=name+':'+hue
   if(!cache.has(key)){
     if(cache.size>=3)cache.delete(cache.keys().next().value)
     const job=render(name,hue).catch(e=>{if(cache.get(key)===job)cache.delete(key);throw e})
     cache.set(key,job)
   }
   return cache.get(key)
 }
 return {load}
})()
