// 长按显示的名牌
'use strict'
// Hold until the name bubble appears.
const TAG_HOLD=5000, TAG_LINGER=3000
const genderGlyph=[
 ['......#####','.........##','........###','.......##.#','..####.##.#','.##..###...','##....##...','##....##...','##....##...','.##..##....','..####.....'],
 ['..####..','.##..##.','##....##','##....##','##....##','.##..##.','..####..','...##...','.######.','.######.','...##...','...##...']
]
function isNamed(){
 return live()&&typeof g.name==='string'&&g.name.length>0&&(g.gender===0||g.gender===1)
}
function tagPosition(x,y,u,w,h){
 const width=62*u, height=31*u
 const left=round(cap(x-width/2,5,max(5,w-width-5)))
 const under=y-height<4
 const top=round(cap(under?y+max(30,35*screenScale)+6:y-height,4,max(4,h-height-4)))
 return {left,top,width,height,under,tip:round(cap((x-left)/u,9,53))}
}
function paintTag(el,pos,u){
 const {width,height,under,tip}=pos
 const key=[g.name,g.gender,u,under,tip].join('|')
 if(el._key===key)return
 el._key=key
 // Native resolution for CJK names. Snap the cream border, pointer and
 // gender glyph to a coarser grid so they match the rest of the pixel art.
 const scale=4
 el.width=62*scale;el.height=31*scale
 const ctx=el.getContext('2d')
 const rect=(a,b,w,h,c)=>{
  ctx.fillStyle=c;ctx.fillRect(a*scale,b*scale,w*scale,h*scale)
 }
 const edge='#775e49',paper='#fffae9',rim='#efc892'
 const yy=under?6:0
 const outline=(x,y,w,h,c)=>{
  rect(x+5,y,w-10,h,c);rect(x+3,y+1,w-6,h-2,c)
  rect(x+1,y+3,w-2,h-6,c);rect(x,y+5,w,h-10,c)
 }
 outline(0,yy+1,62,24,'#7d573c45')
 outline(0,yy,62,24,edge);outline(1,yy+1,60,22,rim);outline(1,yy+1,60,20,paper)
 rect(6,yy+1,49,1,'#fffffa')
 for(let i=0;i<6;i++){
  const off=under?yy-i:yy+23+i
  rect(tip-5+i,off,11-i*2,1,edge)
  if(i<5)rect(tip-4+i,off,9-i*2,1,i<3?paper:rim)
 }
 if(!under){rect(tip-4,yy+21,9,2,paper);rect(tip-5,yy+21,11,1,paper)}
 const glyph=genderGlyph[g.gender]
 const color=g.gender?'#c85a5b':'#327d99'
 for(let i=0;i<glyph.length;i++)for(let j=0;j<glyph[i].length;j++)
  if(glyph[i][j]==='#')rect((g.gender?45:44)+j,yy+6+i,1,1,color)
 ctx.fillStyle='#523f32'
 ctx.font='600 '+(13*scale)+'px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'
 ctx.textBaseline='middle';ctx.textAlign='center'
 ctx.fillText(g.name,22*scale,(yy+11.7)*scale,32*scale)
}
function placeTag(el,x,above,u,w,h,time,state){
 const pos=tagPosition(x,above,u,w,h)
 const alpha=min(1,max(.45,(time-state.start)/100),cap((state.end-time)/250))
 paintTag(el,pos,u)
 el.style.left=pos.left+'px';el.style.top=pos.top+'px'
 el.style.width=pos.width+'px';el.style.height=pos.height+'px'
 el.style.opacity=alpha
 el.hidden=false
}
const nameTag=$('nameTag')
let nameState=null
function hideName(){
 nameState=null;nameTag.hidden=true
 if(nameTag._key){nameTag.width=1;nameTag._key=''}
}
function canShowName(inFridge){
 return isNamed()&&!away&&!appAway&&!document.hidden&&(inFridge?panel==='fridge'&&pet.hidden:!panel&&!pet.hidden)
}
function revealHold(d,ms){
 if(!d||!d.forName||d.moved||d.pan||d.revealed||ms-d.started<TAG_HOLD||!canShowName(d.k==='peek'))return
 d.revealed=true
 nameState={start:ms,end:Infinity,inFridge:d.k==='peek',generation:g.generation}
}
function followName(){
 revealHold(drag,t)
 if(!nameState)return
 const inside=nameState.inFridge
 if(!canShowName(inside)||g.generation!==nameState.generation||t>=nameState.end||
    (nameState.end===Infinity&&!drag?.revealed)){hideName();return}
 const rect=(inside?paperView:canvas).getBoundingClientRect()
 const s=rect.width/(inside?464:W)
 const x=rect.left+(inside?174:pet.x+100)*s
 const head=inside?90:pet.y+8-(petOnChair()?26:34)-(pet.move?pet.arc||0:0)
 const y=rect.top+head*s-max(5,3*s)
 const u=cap(s*.94,1.36,2.7)
 placeTag(nameTag,x,y,u,window.innerWidth,window.innerHeight,t,nameState)
}
function cancelNameGesture(){
 if(fromDish(drag?.k)){
  fingers.delete(drag.id);drag=null;sky.style.cursor='default';room.mealAt=t+3000
 }
 if(drag?.forName&&!drag.moved){
  fingers.delete(drag.id);drag=null;sky.style.cursor='default'
 }
 hideName()
}
