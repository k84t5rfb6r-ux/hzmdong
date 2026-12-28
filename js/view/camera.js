// 视口、缩放、天空与粒子
'use strict'
let viewX=0,viewY=0,fit=1,modalScale=1,centerY=0;
function camera(){
 let w=window.innerWidth,h=window.innerHeight;
 screenScale=zoom*fit;
 let mx=max(0,(W*screenScale-w)/2+12),my=max(0,(H*screenScale-h)/2+12);
 viewX=cap(viewX,-mx,mx);viewY=cap(viewY,-my,my)
 canvas.style.left=(w*.5+viewX)+'px';canvas.style.top=(centerY+viewY)+'px';
 canvas.style.width=W*screenScale+'px';canvas.style.height=H*screenScale+'px';skyLast=-5000
}
function sizeGame(){
 let v=window.visualViewport,w=window.innerWidth,h=window.innerHeight,hh=focused&&v?min(v.height,h):h;
 centerY=h*.5;
 fit=min(w/(w<600?644:683),h/517);
 modalScale=min(w/(w<600?427:469),hh/(w<600?390:414))
 main.style.top=(hh*.5+(focused&&v?v.offsetTop:0))+'px'
 main.style.width=464*modalScale+'px';main.style.height=400*modalScale+'px';main.style.setProperty('--u',modalScale+'px');
 let unit=max(1.06,fit);sky.width=round(w/unit);sky.height=round(h/unit);camera()
}
function changeZoom(scale,x,y,dx=0,dy=0){
 if(panel)return
 let ratio=cap(scale,1,3.2)/zoom
 viewX+=(x-window.innerWidth*.5-viewX)*(1-ratio)+dx
 viewY+=(y-centerY-viewY)*(1-ratio)+dy
 zoom=cap(scale,1,3.2)
 if(zoom===1)viewX=viewY=0
 camera()
}
function colorCss(c){let n=col(c);return 'rgb('+(n&255)+','+(n>>8&255)+','+(n>>16&255)+')'}
function skyArt(){
 let {night:q,even:e}=roomLight(now,g),w=sky.width,h=sky.height;
 let top=mix(mix('acdff0','f4baa7',e),'313763',q),bottom=mix(mix('f4fbe8','fff0c4',e),'889bbe',q);
 let grad=bg.createLinearGradient(0,0,0,h);grad.addColorStop(0,colorCss(top));grad.addColorStop(.75,colorCss(mix(top,bottom,.83)));grad.addColorStop(1,colorCss(bottom));
 bg.fillStyle=grad;bg.fillRect(0,0,w,h)
 const square=(x,y,a,b,c)=>{bg.fillStyle=colorCss(c);bg.fillRect(round(x),round(y),round(a),round(b))}
 let n=rng(259);
 function cloud(x,y,z){
 let c=mix('fbffff','a4acd6',q),d=mix('d4f4f6','7a8aba',q)
 // One path per colour. The columns never overlap, so the alpha is unchanged.
 const top=new Path2D(),under=new Path2D()
 for(let a=0;a<62;a++){let ht=round(max(0,min(6,9-abs(a-15)*.4),min(14,18-abs(a-27)*.85),min(8,11-abs(a-41)*.6),min(4,8-abs(a-49)*.5)));let j=round((a+1)*z)-round(a*z);let v=round(a*z)
 top.rect(round(x+v),round(y-round(ht*z)),j,round(ht*z)+1);if(a>6&&a<55)under.rect(round(x+v),round(y),j,round(z*2))}
 bg.fillStyle=colorCss(c);bg.fill(top);bg.fillStyle=colorCss(d);bg.fill(under)
 square(x-7*z,y,12*z,z,c);square(x+53*z,y+5*z,16*z,z,c);square(x+57*z,y+3*z,5*z,z,c)
 }
 bg.globalAlpha=.62-q*.41;
 for(let j=0;j<10;j++){let x=([.1,.74,.005,.91,.2,.76,.89,.32,.05,.67][j]*w+(t/1000)*(.75+n()*.41))%(w+180)-52;
 let y=[.18,.1,.57,.41,.86,.89,.67,.04,.76,.51][j]*h;cloud(x,y,[1.7,1.2,2,1.5,1.3,2.1,.95,1,1.1,1.2][j])}
 bg.globalAlpha=1;
 for(let j=0;j<w*h/3200;j++){let x=n()*w,y=n()*h,k=n();let a=sin(.0014*t+j*4)*.45+.5;let r=k>.93?3:k>.84?2:k>.73?1:0;
 bg.globalAlpha=.25+a*.7;
 if(q>.6&&k>.97){square(x-1,y-1,3,3,'e1e6ff')}square(x-r,y,2*r+1,1,white);square(x,y-r,1,2*r+1,white)}
 bg.globalAlpha=1
 // The shadow sits below the cutaway, leaving a soft rim of sky.
 let z=screenScale/max(1.06,fit),x=w/2+viewX/max(1.06,fit),y=h/2+94*z+viewY/max(1.06,fit);
 bg.fillStyle=q>.6?'#1b2a5133':'#63a69e34';
 bg.beginPath();bg.moveTo(x-302*z,y-5*z);bg.lineTo(x,y-144*z);bg.lineTo(x+302*z,y-5*z);bg.lineTo(x,y+143*z);bg.closePath();bg.fill();
 if(panel){bg.fillStyle='rgba(31,46,63,.33)';bg.fillRect(0,0,w,h)}
}
function flare(x,y,k='twinkle',count=8){
 for(let i=0;i<count;i++)burst.push({x,y,k,at:t+rand(0,200),dx:rand(-26,26),dy:rand(13,42),d:rand(530,1220),size:round(rand(1,3))})
}
function particles(){
 burst=burst.filter(p=>t-p.at<p.d)
 for(let p of burst){let v=(t-p.at)/p.d;if(v<0)continue;let x=p.x+p.dx*v,y=p.y-p.dy*v;
 if(p.k==='bubble')E(x,y,(1-v)*5+1,(1-v)*5+1,'b9f0f1',white)
 else if(p.k==='steam')arc(x+sin(v*7)*3,y,2,4,.5,4.3,white)
 else if(p.k==='drop')E(x,y+v*v*54,2,2,tinted(g)[2],tinted(g)[1])
 else if(p.k==='crumb')R(x,y+v*v*39,2,2,'fff2b4')
 else star(x,y,max(1,p.size*(1-v)),p.size===2?'ffe78e':white)
 }
}
