// 食材与成品菜，以及它们在盘子和烤箱里的样子
'use strict'
// Each baked dish has its own silhouette. The oven, plate, drawing pad and
// loose meals all go through snack(), including when a recipe is scaled down.
const bakedPixels={
 gratin:[
  {a:'8b3d2c',b:'be4133',c:'eb5538',d:'fc7550',e:'ff996c',f:'ffd37a',g:'fff0a4',h:'fffcd9',i:'d38736',j:'39634b',k:'5f994f',m:'a1c958'},
  [
   '..............jj.......',
   '.......jjj...jmj.......',
   '......jmmkj.jmkj.......',
   '.......jkkjjmkj.jjj....',
   '.....aaajjkkkjjjkmj....',
   '...aaefffjjjjjkkjjia...',
   '..aefhhgijjffijjffgia..',
   '.adfhgggggffgggggihfia.',
   '.afhggiffggggifghggfia.',
   'afggggfggghhggfggfffiba',
   'aefgfgggggggffffggficba',
   'addfdfgggfffidcifgicbba',
   'aeedddifiiddcccbficbbba',
   'adheddifidddcccbibbbbba',
   'adgedddidddccccccbbbbba',
   '.adedddddcccccccbbbbba.',
   '.acddddddccccccbbbcbba.',
   '..accccccbbbbbbbccbba..',
   '...abcccccccccbbbbba...',
   '....aabbbbbbbbbbbaa....',
   '......aaaaaaaaaaa......'
  ]
 ],
 boat:[
  {a:'365d42',b:'47804c',c:'72ac4e',d:'adda62',e:'d7ec86',f:'fff5a8',g:'ffcc59',h:'9d652d',i:'e76739',j:'fffdda',k:'659447',m:'8bbf53'},
  [
   '......................aaa..',
   '..................aaaakmca.',
   '................aadeedakba.',
   '..............aadeffgecab..',
   '............aadefjiifgecba.',
   '..........aadegjggifhgecba.',
   '........aadeffhggfffdeccba.',
   '......aadefjfgffkggedccaba.',
   '....aadefgiiigfffedcccbba..',
   '...adeggjggigffedcccbbba...',
   '..adefhhgfffgdecccbabba....',
   '.adeffgffkgedcccbbabba.....',
   '.aeefffgfedcccbabbbaa......',
   'adeefgeedcccbbabbaa........',
   'acdeeddcccbbabbaa..........',
   'abcdccccbbabbaa............',
   'abbbbbbbbbaaa..............',
   '.aaaaaaaaa.................'
  ]
 ],
 pie:[
  {a:'864527',b:'af5a2c',c:'d68139',d:'f2aa4e',e:'ffd477',f:'ffeda4',g:'fff8cb',h:'bf3d29',i:'e95336',j:'ff7945',k:'a93627'},
  [
   '........aaaaaaaaa........',
   '.....aaaffffeffffaaa.....',
   '...aaefedccdddccdefeaa...',
   '..aefecheefhiheefhcefea..',
   '.aefdihhheefeefjhiihdfda.',
   '.afcheefhhefeeihhheefcda.',
   'afdhjheefeeehefeieefihcda',
   'aeehhihefeeihheefefhhheea',
   'afdehheefeehjhhefeejiheda',
   'aefcheefiheefheefheefcdea',
   'abefdeejihheffefhjheedfda',
   'abcefdehhheefceefhhedfecb',
   '.acbefeedeefhihfeedefdba.',
   '.abcbefedeeeedeeedefbcba.',
   '..abcdbefffeeeefffebcba..',
   '..abcdbcdbdeeedbdcbdcba..',
   '...abcdbccdbccdbccdcba...',
   '....aabcdcdbccdbcdbaa....',
   '......aaabbbbbbbaaa......',
   '.........aaaaaaa.........'
  ]
 ],
 pearPie:[
  {a:'8e522e',b:'be7335',c:'ecaa50',d:'ffd375',e:'ffefa2',f:'fff8cf',g:'ffffea',h:'789433',i:'aecd4f',j:'dfea80',k:'ac8036',m:'547645',n:'6da05b'},
  [
   '..................aa.....',
   '...............mm.a......',
   '..............mnmka......',
   '...........aaamikaaaa....',
   '.........aaffhhijjhhdaa..',
   '.......aaffhhjffghijhdca.',
   '.....aaffhhjffgfhjfgjdca.',
   '....afghhjffghhijfggjdca.',
   '...afhhjffghhjffgggfjdca.',
   '..aghjffghhijfggffehddca.',
   '.ahjfgghhijfgffehhddedca.',
   'ahifghhjfggffehhdddeecba.',
   'aehhhjfffgehhdddeefefcba.',
   'adeeeehhhdddeeffffgeecba.',
   'abddddeeeffffeeekkeecba..',
   'acbeefgffeeekkeecccbbaa..',
   '.abeeeffekkedcccbbbaa....',
   '..ackkeedcccbbbaa........',
   '...abcccbbbaa............',
   '....abbaa................',
   '.....a...................'
  ]
 ]
}
function bakedDish(x,y,k,scale){
 const [colors,rows]=bakedPixels[k]
 const w=rows[0].length,h=rows.length
 const X=round(x-w*scale/2),Y=round(y-(h-1)*scale)
 const width=max(1,round(w*scale)),height=max(1,round(h*scale))
 for(let j=0;j<height;j++){
  const row=rows[min(h-1,floor((j+.5)*h/height))]
  for(let i=0;i<width;i++){
   const tone=colors[row[min(w-1,floor((i+.5)*w/width))]]
   if(tone)dot(X+i,Y+j,tone)
  }
 }
}
function snack(x,y,k,s=1,t=0){
 let e=(a,b,r,h,c,o)=>E(x+a*s,y+b*s,r*s,h*s,c,o),r=(a,b,w,h,c)=>R(x+a*s,y+b*s,max(1,w*s),max(1,h*s),c),b=(a,d,w,h,c,o,n)=>box(round(x+a*s),round(y+d*s),round(w*s),round(h*s),c,o,round(n*s)),l=(a,d,X,Y,c)=>ln(x+a*s,y+d*s,x+X*s,y+Y*s,c)
 if(uncut[k]){
  const [rim,middle,pale]=({sliceTomato:['c94235','fa7462','ffe7a1'],sliceCarrot:['d57124','ffae38','ffde73'],sliceSquash:['33794b','c2e580','fffec9'],sliceApple:['df5144','fff3cb','fffcdf'],slicePear:['99b049','fff4cb','fffdde'],sliceToast:['b57742','ffe6b8','fffad7']})[k]
  for(let i=2;i>=0;i--){
   let a=(i-1)*6,d=-3-i*3
   if(k==='sliceToast'){b(a-6,d-6,13,8,rim,'864b2a',2);b(a-5,d-6,11,6,middle,rim,2);r(a-3,d-5,6,1,pale);continue}
   e(a,d,7,4,rim,'8c5632');e(a,d-2,7,4,middle,rim);r(a-4,d-3,2,1,pale);r(a+1,d-4,2,1,pale)
   if(k==='sliceTomato'){e(a,d-2,3,2,'f05d43');r(a-2,d-2,2,1,pale);r(a+1,d-2,2,1,pale)}
   else e(a,d-2,1,1,k==='sliceApple'||k==='slicePear'?'a46c43':pale)
  }
 }else if(k==='tomato'){
 e(0,-8,11,9,'d55037','904329');e(-1,-10,10,8,'f4724e')
 e(-3,-10,6,6,'ff8765');r(-6,-13,3,3,'fff4cd')
 for(let i of [-1,1]){l(0,-17,i*6,-15,'416d48');l(0,-18,i*5,-16,'76a948');l(0,-17,3*i,-13,'588756')}
 r(0,-20,2,4,'508352')
 }else if(k==='carrot'){
 for(let i=0;i<17;i++){let x=-7+i*.67,y=-1-i*.82,d=1+floor(i*.31)
 e(x,y,d,d*.73,'af6030');e(x-.15,y-.3,d-.8,d*.67,'ff943c')}
 for(let i=0;i<3;i++){l(-3+3*i,-5-3*i,-1+3*i,-4-3*i,'d97126');r(-5+3*i,-6-3*i,2,1,'ffdc85')}
 for(let j=0;j<3;j++){l(5,-15,4+j*4,-22+j*2,'3e7e52');e(4+j*4,-21+j*2,2,3,'68aa5a','497c49')}
 }else if(k==='squash'){
 for(let i=0;i<6;i++)e(-6+i*2.5,-4-i*2.3,5,5,'42784c')
 for(let i=0;i<6;i++)e(-6+i*2.5,-4-i*2.3,4,4,'89c361')
 l(-8,-5,3,-16,'dcf593');l(-6,-3,7,-15,'558943');l(-3,-3,9,-13,'6ca34f');l(7,-16,9,-19,'51753b')
 }else if(['rounds','greens','coins','apples','pears'].includes(k)){
 const [skin,flesh,light]=({rounds:['cc5136','ff8a66','ffe4a1'],greens:['427d49','c7e382','fffac1'],coins:['cc7230','ffb747','ffe57b'],apples:['da654b','ffdd91','fff4bd'],pears:['9a9b3a','ffeaab','fff8ce']})[k]
 for(const [a,y] of [[-6,-5],[4,-8],[5,-2]]){
  e(a,y,7,4,skin,'8c5632');e(a,y-1,6,3,flesh,skin);l(a-3,y-2,a+3,y,light);l(a+3,y-2,a-2,y,light);e(a,y-1,1,1,'e99542')
 }
 }else if(k==='grilled'||k==='roll'){
 if(k==='roll'){e(0,-7,13,8,'bd6a38','85442c');e(0,-10,12,7,'e99b47');e(-1,-11,10,5,'f8b660')
 for(let i of [-6,0,6]){l(i+1,-16,i-2,-10,'bd6f33');l(i+2,-16,i-1,-10,'fff1b6')}}
 else{b(-10,-13,21,13,'bd702f','7a4c28',3);e(0,-12,11,5,'ecad55','93542d');b(-8,-13,17,11,'ffcd66',null,1)
 for(let i of [-5,0,5])l(i,-12,i-3,-5,'c87832');b(1,-10,6,4,'fff7aa','e9b443',1)}
 }else if(k==='tart'){
 e(0,-4,11,5,'be7239','8e5130');b(-10,-10,21,7,'e29747',null,2)
 for(let i=-8;i<10;i+=4)r(i,-8,2,6,'c67833')
 e(0,-10,12,6,'ffcc66','93582d');e(0,-10,10,5,'ffaf2e','d58935')
 e(-2,-11,7,3,'ffdc5e');r(-5,-12,4,2,'fff7af');r(4,-10,2,1,'b66a2b')
 }else if(Object.prototype.hasOwnProperty.call(bakedPixels,k)){
  bakedDish(x,y,k,s)
 }else if(k==='roast'){
 for(let i=-1;i<2;i++){
  b(i*6-3,-14+i,6,14,'df802e','98542f',2);r(i*6-2,-12+i,2,8,'ffb446')
  for(let j=0;j<2;j++)l(i*6-2,-9+4*j,i*6+1,-8+4*j,'b25f2e')
  e(i*6,-14+i,2,2,'7fa84b')
 }
 }else if(k==='pancake'){
 for(let y of [-4,-8,-12]){e(0,y,12,5,'a05f36','874e2c');e(0,y-2,12,5,'efb056','bc6b2c');e(0,y-2,10,4,'ffc569')}
 r(-7,-13,3,8,'bc662a');b(-4,-18,8,6,'fff29c','d29746',1)
 }else if(k==='cake'||k==='orangeCake'){
 let a=k==='cake'
 e(0,-4,11,4,'d28643','9e633c');b(-11,-14,23,11,'f8bd69','995931',1)
 r(-10,-9,20,3,'fff2c0');e(0,-14,11,5,'fff5cf','af6d3d');e(-1,-15,10,4,'fffde5')
 for(let i of [-8,-3,3,8])e(i,-12,3,3,'fff4d7')
 e(0,-18,4,4,a?'ec6854':'ffbc45',a?'b34435':'e68227');r(-2,-20,2,2,'fff7d7');e(3,-22,3,1,'6b9850')
 }else if(k==='apple'||k==='pear'){
 let p=k==='pear';e(0,-8,9,9,p?'c6d95e':'e95145',ink);e(-3,-12,6,6,p?'c0db65':'ff7351');e(4,-12,5,5,p?'d9ee72':'f97858');r(-5,-15,2,3,white);l(0,-15,-2,-21,ink);l(0,-15,-1,-20,ink);e(3,-19,4,2,'87b84d','477949');r(3,-20,3,1,'b9e868')
 }else if(k==='toast'){
 b(-9,-16,19,17,'d58945','874831',2);e(0,-16,11,6,'e29b50','924832');b(-7,-16,15,15,'ffe3a1',null,2);e(0,-15,9,5,'ffecb0');r(-5,-14,2,2,'efc683');r(4,-8,2,1,'eab77c')
 }else if(k==='egg'){e(0,-8,7,8,'debc93','8e644b');e(0,-11,6,8,'fff1d4','aa8063');e(-1,-8,6,7,'fff1d4');r(-3,-15,3,5,white);r(2,-6,2,1,'efcaaa')
 }else if(k==='fried'){e(0,-3,13,6,'fff4dd','a37143');e(4,-5,8,5,white);e(-2,-7,6,5,'ffb627','e67b23');r(-4,-10,4,2,'fff5a1')
 }else if(k==='milk'||k==='juice'||k==='water'||k==='glass'||k==='potion'){
 let p=k==='potion'?tinted({hue:currentHue()}):null,c=p?p[2]:k==='milk'?'fffbef':k==='juice'?'ffae31':'83dfea',d=p?p[1]:k==='milk'?'dedfca':k==='juice'?'e78131':'61b6cc'
 b(-8,-22,17,22,'cce5e4','528995',3);e(0,-21,8,2,'a9d8de','478897')
 if(k!=='glass'){b(-7,-16,15,15,d,null,2);r(-6,-16,11,14,c);e(0,-16,7,2,p?p[3]:mix(c,white,.43))}
 r(-6,-19,2,14,white);r(5,-10,1,5,white);r(-4,-22,9,1,white)
 if(k==='juice'){e(6,-19,4,4,'ffd75e','db8727');l(3,-21,8,-16,white);l(7,-22,5,-17,white)}
 }else if(k==='knife'){b(-3,-30,6,13,'a46641',ink,2);r(-1,-26,2,2,'ffc567');b(-3,-18,10,19,'a4c1c8','425666',2);r(3,-17,3,15,'edffff');r(0,-12,2,6,'c6e3e4')}
}
function portion(k){return sprite(()=>snack(0,0,k,1),'food.'+k)}
function ovenServing(k,open){
 const a=portion(k);if(!a)return
 // In screen space the glass centre line is y + x/2 = 298.
 // The rack, its shadow and the food all stay inside the inset.
 const x=open?242:236,y=open?193:180
 const f=min(.92,20/a.w,(open?10:12.4)/(a.h+(open?.08:.21)*a.w))
 if(open){
  for(let i=-9;i<=9;i++)R(x+i,round(y-i/2)+4,1,1,'947457')
 }else{
  L([27,44,13],[53,44,13],'ffcb7c')
 }
 stamp(a,x,y,a.w*f*(open?1.16:1.12),a.h*f,open?-.42:-.29,open?2:1)
}
function dishServing(x,y,k,z){
 const a=portion(k);if(!a)return
 const f=min(1.08,27/a.w,22/a.h)
 const w=round(a.w*f*z),h=round(min(13,a.h*f*.73)*z)
 E(x,y+2*z,round(w*.47),round(3*z),'d5c4a4')
 stamp(a,x,y-round(z),w,h)
}
