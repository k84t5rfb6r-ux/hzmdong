#pragma once

// WebView2 runs this in the local game's main document after it has loaded.
static constexpr wchar_t RoomBridge[]=LR"webview(
(() => {
  'use strict'
)webview"
#include "rhythm.h"
LR"webview(
  const api=window.chrome.webview
  const post=msg=>api.postMessage(msg)
  if(typeof canTravel!=='function'||typeof jelly!=='function'||typeof takeOutside!=='function'||
     typeof backHome!=='function'||typeof paintTag!=='function'||!Array.isArray(miniKinds)||
     typeof W!=='number'||W<176||typeof g!=='object')return 'unsupported'
  const width=88,height=108,sheet=new Uint32Array(W*height)
  const rows=Array.from({length:height},(_,y)=>sheet.subarray(y*W,y*W+width))
  const tag=document.createElement('canvas')
  let shared,origin=0,lastCheckAt=-1000,fromPointer=false,tagKey=''
  let rhythm=null,status='quiet',iconUntil=0
  const normalReturn=backHome,normalTrip=takeOutside
  function drawJelly(x,y,j){
    const scale=1.72
    jelly(x,y,j,scale)
    if(!j.leftEar&&!j.wink)return
    // The page draws a lowered left ear for mood 2 and both closed eyes
    // for a blink. Render that alternate pose in unused columns, then take
    // just the requested ear or eye. Keep the room's colours and silhouette.
    const sx=scale*(1+j.squash*.13-j.stretch*.1)
    const sy=scale*(1-j.squash*.21+j.stretch*.12)
    const row=b=>round(y+(b-27)*sy)
    const eye=x+round((j.look+6*j.wink)*sx)
    const copy=(first,last,left,right)=>{
      for(let b=row(first);b<row(last);b++)
        sheet.copyWithin(b*W+left,b*W+width+left,b*W+width+right)
    }
    if(j.leftEar)for(let b=row(0);b<row(8);b++)sheet.fill(0,b*W+width,b*W+width+x)
    jelly(width+x,y,{...j,mood:j.leftEar?2:j.mood,blink:true},scale)
    if(j.leftEar)copy(0,8,0,x)
    if(j.wink)copy(15,18,eye-5,eye+6)
  }
  function speaker(on){
    const x=65,y=12,c=on?'347d70':'b85a4c'
    box(x,y,21,17,'fff9df','8a715b',4)
    R(x+4,y+6,4,5,c)
    for(let i=0;i<4;i++)R(x+7+i,y+6-i,1,5+2*i,c)
    if(on){
      R(x+12,y+7,1,3,c);R(x+15,y+6,1,5,c)
      dot(x+14,y+5,c);dot(x+14,y+11,c)
    }else for(let i=0;i<5;i++){dot(x+12+i,y+6+i,c);dot(x+12+i,y+10-i,c)}
  }
  // The original page still owns the clock, inventory, saved game and colours.
  function frame({tick='frame',audio='quiet',levels=null}={}){
    if(away!=='winD'||!shared)return
    t=performance.now();now=Date.now()
    if(t-lastCheckAt>=220){lastCheckAt=t;check()}
    if(away!=='winD')return
    const old=pixels,a=ox,b=oy,ms=t-origin,phase=ms%12000
    const held=tick!=='frame',sick=ill(g,now)
    if(status!==audio){
      status=audio
      iconUntil=audio==='quiet'?0:t+1000
    }
    if(status!=='on'||held||sick)rhythm=null
    else if(levels){
      rhythm??=createRhythm()
      rhythm.sample(levels,t)
    }
    const pose=rhythm?.pose(t)
    const jump=pose?round(pose.jump):!held&&!sick&&phase<700?round(9*abs(sin(phase*PI/350))):0
    try{
      pixels=sheet;ox=oy=0
      for(const row of rows)row.fill(0)
      drawJelly(44+(pose?round(pose.x):0),91-jump,{
        hue:g.hue,blink:ms%3850<155,look:held?0:round(.8*sin(ms/1650)),
        mood:sick?2:pose?.smile?1:0,ear:sin(ms/400)>.91?1:0,
        squash:sick ? .55 : .16*sin(ms/450),stretch:jump>3 ? .22 : 0,dirt:darkness(g,now),sick,...pose
      })
      if(t<iconUntil&&!held)speaker(status==='on')
      const clock=focusPhase(g,now)
      if(clock.remaining){
        box(24,94,40,12,'fffbea','ad8159',3)
        const c=clock.mode==='break'?'2c836f':'af5540'
        showTime(clock.remaining).split('').forEach((v,i)=>{
          if(v===':'){dot(44,98,c);dot(44,101,c)}
          else num(30+7*i,97,+v,c,1)
        })
      }
      for(let y=0;y<height;y++)shared.set(rows[y],y*width)
    }finally{pixels=old;ox=a;oy=b}
    const showName=tick==='name'&&isNamed()
    if(showName){
      const key=g.name+'|'+g.gender
      if(key!==tagKey){
        paintTag(tag,{width:124,height:62,under:false,tip:31},2)
        const d=tag.getContext('2d').getImageData(0,0,248,124)
        shared.set(new Uint32Array(d.data.buffer),width*height)
        tagKey=key
      }
    }
    post(showName?'named':'frame')
  }
  api.addEventListener('sharedbufferreceived',event=>{
    shared=new Uint32Array(event.getBuffer())
    if(shared.length!==width*height+248*124){shared=null;post('failed');return}
    miniKinds.push('winD')
    const preview=!!event.additionalData?.preview
    // The page has already loaded its save. Later generations also start at 'start'.
    if(preview&&g.stage==='start'&&g.generation===0){
      now=Date.now();t=performance.now();g.stage='name';g.gender=1;g.name='桃冻'
      g.hue=4;g.music=false;arrive(g,now);show('');settle('rug',true)
      pet.untilWake=now+3600000;pet.nextAct=t+3600000;pet.nextTalk=t+3600000
      save(g);redraw()
    }
    // A pointer release and a key press use the same original canTravel() rules.
    window.addEventListener('pointerup',()=>{
      fromPointer=true
      setTimeout(()=>{fromPointer=false},0)
    },true)
    function beginTrip(reason){
      if(!shared)return normalTrip()
      if(!canTravel())return false
      cancelNameGesture();wake();stopActivity()
      pet.move=null;pet.at='rest';away='winD';++trip
      origin=performance.now();lastCheckAt=-1000
      rhythm=null;status='quiet';iconUntil=0
      post(reason)
      frame()
      return true
    }
    takeOutside=()=>beginTrip(fromPointer?'drop':'out')
    window.addEventListener('keydown',e=>{
      const toggle=e.code==='KeyR'
      if(!toggle&&e.code!=='KeyD'&&e.key?.toLowerCase()!=='d')return
      if(toggle&&away!=='winD')return
      e.stopImmediatePropagation()
      if(!e.isTrusted||e.repeat||e.isComposing||e.keyCode===229||composing||drag||pinch||
         e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||e.target?.isContentEditable||
         e.target?.matches?.('input,textarea,select'))return
      e.preventDefault()
      if(away==='winD'){if(toggle)post('toggle');else backHome();return}
      now=Date.now();t=performance.now();check()
      if(!panel)beginTrip('music')
    },true)
    backHome=function(close=true){
      const native=away==='winD'
      normalReturn(close)
      if(native){
        rhythm=null
        last=-1000
        post('home')
      }
    }
    api.addEventListener('message',e=>{
      try{
        if(e.data==='home'){if(away==='winD')backHome();else post('home')}
        if(e.data?.tick)frame(e.data)
      }catch(err){if(away==='winD')backHome();post('failed')}
    })
    post('ready')
  },{once:true})
  return 'loaded'
})()
)webview";
