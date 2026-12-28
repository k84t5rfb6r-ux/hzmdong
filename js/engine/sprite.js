// 离屏绘制与缩放贴图
'use strict'
// Render to a transparent temporary surface, measure opaque pixels only. Handles
// narrow glasses, domed loaves and flat pastries without hand-tuned offsets.
const spriteCache=new Map()
let isolatedPixels=null
function sprite(draw,tag){
 if(tag&&spriteCache.has(tag))return spriteCache.get(tag)
 const prev=pixels,X=ox,Y=oy
 const sheet=isolatedPixels??=new Uint32Array(W*H)
 for(let j=0;j<84;j++)sheet.fill(0,j*W,j*W+84)
 pixels=sheet;ox=42;oy=56
 try{draw()}finally{pixels=prev;ox=X;oy=Y}
 let l=84,r=-1,top=84,b=-1
 for(let j=0;j<84;j++)for(let i=0;i<84;i++)if(sheet[j*W+i]){
  l=min(i,l);r=max(i,r);top=min(j,top);b=max(j,b)
 }
 if(r<l)return null
 const w=r-l+1,h=b-top+1,px=new Uint32Array(w*h)
 for(let j=0;j<h;j++)px.set(sheet.subarray((j+top)*W+l,(j+top)*W+l+w),j*w)
 const art={w,h,px}
 if(tag)spriteCache.set(tag,art)
 return art
}
function stamp(a,x,y,w,h,slope=0,oven=0){
 if(!a)return
 w=max(1,round(w));h=max(1,round(h))
 const x0=round(x-(w-1)/2)
 for(let i=0;i<w;i++){
  const top=round(y-(h-1)/2+(i+x0-x)*slope)
  const col=floor((i+.5)*a.w/w)
  for(let j=0;j<h;j++){
   const c=a.px[floor((j+.5)*a.h/h)*a.w+col]
   if(!c)continue
   if(!oven){dot(x0+i,top+j,c);continue}
   const X=x0+i,Y=top+j,line=Y+X*.5
   if(oven===1?(line<292||line>304):(line<309.5||line>319))continue
   const blank=(u,v)=>u<0||u>=w||v<0||v>=h||!a.px[floor((v+.5)*a.h/h)*a.w+floor((u+.5)*a.w/w)]
   const rim=blank(i-1,j)||blank(i+1,j)||blank(i,j+1)||blank(i,j-1)
   dot(X,Y,rim?mix(c,'73381f',j>h*.58?.7:.53):c)
  }
 }
}
