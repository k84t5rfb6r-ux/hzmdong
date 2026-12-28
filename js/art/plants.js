// 植物与小装饰
'use strict'
function blossom(x,y,r=2,c=white){for(let i=0;i<5;i++){let a=i*TAU/5-PI/2;E(x+r*cos(a),y+r*sin(a),round(r*.65),round(r*.65),c)}E(x,y,round(r*.55),round(r*.55),'f4b645')}
function leafShape(x,y,a,b,p=['365f59','55945e','94c763','ceea80']){
 let X=x+a,Y=y+b,n=Math.sqrt(a*a+b*b),m=max(.22,2.8/n)
 let v=[[x,y],[x+a*.36+b*m,y+b*.36-a*m],[x+a*.76+b*m*.69,y+b*.76-a*m*.69],[X,Y],[x+a*.63-b*m*.88,y+b*.63+a*m*.88],[x+a*.23-b*m*.67,y+b*.23+a*m*.67]]
 poly(v,p[1],p[0]);poly([v[0],v[1],v[2],v[3]],p[2]);ln(x+a*.5,y+b*.5,X,Y,p[3])
}
function plant(x,y,s=1,fl=false,p=cream){
 let a=round(8*s),h=round(10*s);E(x,y+1,a+2,a*.47,'ad976a');cyl(x,y,a-1,3,h,p);cyl(x,y-h+2,a,3,3,p);E(x,y-h-1,a-2,2,'8b6450')
 let k=0;for(let [i,j] of [[-8,-14],[4,-17],[12,-10],[-14,-7],[-4,-10],[7,-7],[-10,1],[3,-5],[10,1]])leafShape(x+(k++%3-1)*2,y-h,(i*s),j*s,k%2?undefined:['40755a','63a360','a8d762','e7f99a']);
 if(fl)for(let [i,j] of [[-7,-14],[5,-19],[9,-10]])blossom(x+i*s,y-h+j*s,2)
}
function vine(x,y,n=3,time=0){
 for(let k=0;k<n;k++){let len=3+(k*3)%5;let X=x+7*k;
 for(let j=0;j<len;j++){let dx=round(1.7*sin(j*2.3+k+time*.0006));ln(X,y+5*j,X+dx,y+5*j+5,deep);
 let d=(j+k)%2?-1:1;leafShape(X,y+5*j,d*(j%2?5:6)+dx,6);X+=dx}}
}
