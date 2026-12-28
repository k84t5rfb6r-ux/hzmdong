// 像素画布与基础绘图原语：点、线、多边形、等距投影，以及共用配色
'use strict'
// Drawing surface. One game pixel is indivisible, including lighting and silhouettes.
const W=664,H=504,CX=232,CY=157,round=Math.round,abs=Math.abs,max=Math.max,min=Math.min,floor=Math.floor,sin=Math.sin,cos=Math.cos,PI=Math.PI,TAU=2*PI;
const cap=(x,lo=0,hi=1)=>min(hi,max(lo,x)), rng=n=>{let x=n|0;return ()=>((x=Math.imul(1664525,x)+1013904223>>>0)/4294967296)};
const world=new Uint32Array(W*H),modal=new Uint32Array(W*H),mem=new Map();
let pixels=world,ox=100,oy=8;
function around(dx,dy,draw){
 ox+=dx;oy+=dy;try{draw()}finally{ox-=dx;oy-=dy}
}
function rgb(r,g,b){return (0xff000000|(round(b)<<16)|(round(g)<<8)|round(r))>>>0}
function col(c){
 if(typeof c==='number')return c;
 if(mem.has(c))return mem.get(c);
 let k=parseInt(c,16),n=rgb(k>>16,(k>>8)&255,k&255);mem.set(c,n);return n
}
function mix(a,b,f){a=col(a);b=col(b);let p=1-f;return rgb((a&255)*p+(b&255)*f,((a>>8)&255)*p+((b>>8)&255)*f,((a>>16)&255)*p+((b>>16)&255)*f)}
function dot(x,y,c){x=round(x+ox);y=round(y+oy);if(x>=0&&x<W&&y>=0&&y<H)pixels[x+y*W]=col(c)}
function R(x,y,w,h,c){x=round(x+ox);y=round(y+oy);c=col(c);let a=max(0,x),b=min(W,x+round(w)),to=min(H,y+round(h));if(a>=b)return;for(let j=max(0,y);j<to;j++)pixels.fill(c,j*W+a,j*W+b)}
function ln(x,y,X,Y,c){
 x=round(x);y=round(y);X=round(X);Y=round(Y);c=col(c);let len=max(abs(X-x),abs(Y-y));
 if(!len){dot(x,y,c);return}
 for(let a=0;a<=len;a++)dot(x+(X-x)*a/len,y+(Y-y)*a/len,c)
}
function path(v,c,close=false){for(let i=1;i<v.length;i++)ln(...v[i-1],...v[i],c);if(close)ln(...v[0],...v[v.length-1],c)}
function poly(v,c,o){
 if(c!=null){let top=H-oy,bt=-oy-1; for(let p of v){top=min(p[1],top);bt=max(p[1],bt)}
 c=col(c);for(let y=max(-oy,Math.ceil(top));y<=min(H-1-oy,bt);y++){
 let xs=[];for(let i=0,j=v.length-1;i<v.length;j=i++){
 let a=v[i],b=v[j];if((a[1]>y)!=(b[1]>y))xs.push(a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]))}
 xs.sort((a,b)=>a-b);
 for(let j=0;j<xs.length;j+=2){let x=max(0,ox+round(xs[j])),X=min(W-1,ox+round(xs[j+1]));if(x<=X)pixels.fill(c,(y+oy)*W+x,(y+oy)*W+X+1)}
 }}
 if(o||c)path(v,o||c,true)
}
function E(x,y,a,b,c,o){
 x=round(x);y=round(y);a=round(a);b=round(b);c=col(c);
 for(let j=-b;j<=b;j++){let w=round(a*Math.sqrt(max(0,1-(j/(b+.16))**2)));R(x-w,y+j,w*2+1,1,o||c)}
 if(o&&a>0&&b>0)E(x,y,a-1,b-1,c)
}
function box(x,y,w,h,c,o,r=2){
 if(o){box(x,y,w,h,o,null,r);return box(x+1,y+1,w-2,h-2,c,null,max(0,r-1))}
 for(let j=0;j<h;j++){let d=max(0,r-min(j,h-1-j));let k=r-round(Math.sqrt(r*r-d*d));R(x+k,y+j,w-2*k,1,c)}
}
function arc(x,y,a,b,start,end,c){let v=[];for(let i=0;i<=30;i++){let t=start+(end-start)*i/30;v.push([round(x+a*cos(t)),round(y+b*sin(t))])}path(v,c)}
function P(u,v,z=0){return [round(CX+v-u),round(CY+(u+v)*.5-z)]}
function L(a,b,c){ln(...P(...a),...P(...b),c)}
function face(v,c,o){poly(v.map(p=>P(...p)),c,o)}
function T(u,v,w,d,z,c,o){face([[u,v,z],[u+w,v,z],[u+w,v+d,z],[u,v+d,z]],c,o)}
function front(u,v,w,z,h,c,o){face([[u,v,z],[u+w,v,z],[u+w,v,z+h],[u,v,z+h]],c,o)}
function side(u,v,w,z,h,c,o){face([[u,v,z],[u,v+w,z],[u,v+w,z+h],[u,v,z+h]],c,o)}
const ink='62544c',line='8a715b',wood=['ffe1a5','d49b67','f1bd81','946848'],oak=['ffedbd','dda871','f7cd91','aa7852'],cream=['fffef1','d2d4b8','f8f3dd','897966'],mint=['e4f9df','80bdac','bbe6c8','527d74'],steel=['e7fbf9','7a9b9f','b1cbcc','516677'],white='fffef0';
function B(u,v,w,d,z,h,p=wood,b=0){
 let [t,a,f,o]=p,Z=z+h;
 if(!b){side(u+w,v,d,z,h,a,o);front(u,v+d,w,z,h,f,o);T(u,v,w,d,Z,t,o);return}
 b=min(w/2,d/2,b);
 let vtx=[[u+b,v],[u+w-b,v],[u+w,v+b],[u+w,v+d-b],[u+w-b,v+d],[u+b,v+d],[u,v+d-b],[u,v+b]]
 face([...vtx.slice(1,4).map(([i,j])=>[i,j,z]),...vtx.slice(1,4).reverse().map(([i,j])=>[i,j,Z])],a,o)
 face([...vtx.slice(4,7).map(([i,j])=>[i,j,z]),...vtx.slice(4,7).reverse().map(([i,j])=>[i,j,Z])],f,o);
 face([3,4].map(i=>[...vtx[i],z]).concat([4,3].map(i=>[...vtx[i],Z])),mix(f,a,.36),o);
 face(vtx.map(([i,j])=>[i,j,Z]),t,o);
 L([u+w,v+d-b,z+1],[u+w,v+d-b,Z-1],mix(f,a,.33));
 L([u+w-b,v+d,z+1],[u+w-b,v+d,Z-1],mix(f,t,.45))
}
function cyl(x,y,a,b,h,p=cream){
 E(x,y,a,b,p[1],p[3]);R(x-a,y-h,2*a+1,h,p[3]);R(x-a+1,y-h,a*2-1,h,p[1]);R(x-a+2,y-h,round(a*1.34),h,p[2]);E(x-1,y-1,a-2,b-1,p[2]);E(x,y-h,a,b,p[0],p[3])
}
const gold='efae53',leaf='54815d',deep='396959',pale='d1ed86';
function star(x,y,s=2,c=white){ln(x-s,y,x+s,y,c);ln(x,y-s,x,y+s,c);if(s>=3)R(x-1,y-1,3,3,c)}
const digits=["75557","26227","71747","71717","55711","74717","74757","71111","75757","75717"];
function num(x,y,n,c,s=1,tilt=0){let a=String(n);x-=round(((a.length*4-1)*s)/2);for(let i=0;i<a.length;i++)for(let j=0;j<5;j++)for(let k=0;k<3;k++)if(Number(digits[+a[i]][j])&(4>>k))R(x+(4*i+k)*s,y+j*s+round((i*4+k)*tilt*s),s,s,c)}
function shadow(x,y,a,b,c='b68c68',f=.32){for(let j=-b;j<=b;j++){let w=round(a*Math.sqrt(1-(j/(b+.5))**2));for(let i=-w;i<=w;i++){let u=round(x)+ox+i,k=u+(round(y)+oy+j)*W;if(u>=0&&u<W&&pixels[k])pixels[k]=mix(pixels[k],c,f)}}}
