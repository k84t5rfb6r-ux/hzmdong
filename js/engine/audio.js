// 背景音乐与 Web Audio 合成音效
'use strict'
const music=new Audio('assets/music.mp3');music.loop=true;music.volume=.54;
// Let the scripts and the first picture load first. Music cannot start before a tap anyway.
music.preload='none'
window.addEventListener('load',()=>{music.preload='auto'})
let ctx,master,hasTouched=false;
function beginSound(){
 hasTouched=true;
 if(!ctx)try{
 let AC=window.AudioContext||window.webkitAudioContext;ctx=new AC();master=ctx.createGain();master.gain.value=.38;master.connect(ctx.destination);
 let echo=ctx.createDelay(),gain=ctx.createGain();echo.delayTime.value=.137;gain.gain.value=.14;master.connect(echo);echo.connect(gain);gain.connect(ctx.destination)
 // The stove may already be on after a reload, before any sound was allowed.
 if(room.stove)flowSound('sizzle',3850)
 }catch{}
 if(ctx?.state==='suspended')ctx.resume().catch(()=>{});
 if(g.music&&music.paused&&!document.hidden)music.play().catch(()=>{})
}
function chirp(a,b,d=.18,gain=.12,start=0,type='sine',alert=false){
 if(!ctx||document.hidden&&!alert)return;
 let at=ctx.currentTime+start,n=ctx.createOscillator(),v=ctx.createGain();n.type=type;
 n.frequency.setValueAtTime(a,at);n.frequency.exponentialRampToValueAtTime(b,at+d*.73);
 v.gain.setValueAtTime(.0001,at);v.gain.linearRampToValueAtTime(gain,at+.012);v.gain.exponentialRampToValueAtTime(.0001,at+d)
 n.connect(v);v.connect(master);n.start(at);n.stop(at+d+.05)
}
function noise(d=.22,mag=.12,hz=1500){
 if(!ctx||document.hidden)return;
 let b=ctx.createBuffer(1,round(ctx.sampleRate*d),ctx.sampleRate),a=b.getChannelData(0);
 for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*mag*sin(PI*i/a.length);
 let n=ctx.createBufferSource(),f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=hz;n.buffer=b;n.connect(f);f.connect(master);n.start()
}
function sound(k){
 if(k==='tap')chirp(690,765,.085,.074);
 if(k==='plop'){chirp(350,795,.15,.24);chirp(750,1120,.14,.075,.045)}
 if(k==='open'){chirp(544,653,.13,.075);chirp(983,988,.19,.048,.064)}
 if(k==='shut'){chirp(985,991,.105,.054);chirp(786,784,.155,.068,.043);chirp(1573,1568,.082,.013,.044)}
 if(k==='dish'){chirp(1315,1319,.17,.055);chirp(1763,1760,.105,.018,.02)}
 if(k==='pour'){noise(.69,.13,1650);for(let i=0;i<8;i++)chirp(380+i*45,670+i*70,.19,.08,i*.075)}
 if(k==='hop'){chirp(490,930,.23,.14);chirp(460,980,.26,.19,.4)}
 if(k==='rustle')noise(.44,.075,2400);
 if(k==='cut'){noise(.07,.065,2600);chirp(710,375,.065,.07);chirp(803,490,.08,.06,.125)}
 if(k==='cook')noise(3.65,.053,4200)
 if(k==='melt'){noise(.6,.08,1900);chirp(620,100,1.3,.12);chirp(380,79,.88,.09,.17)}
 if(k==='chime')for(let i=0;i<3;i++)chirp([659,880,1108][i],[660,880,1109][i],.65,.09,i*.14)
}
function speak(){
 let base=(g.gender?530:444)+38*sin(g.hue),n=pick([2,2,3,4,5]),t=0;
 for(let i=0;i<n;i++){let b=base*pick([1,.91,1.16,1.34]),up=pick([1.26,1.07,.86,1.4]),d=pick([.106,.132,.18,.25]);
 chirp(b,b*up,d,.15,t,'triangle');chirp(b*2.01,b*2*up,d*.9,.052,t);chirp(b*.52,b*up*.5,d*.8,.035,t+.012);t+=d*.88+.034}
 return t*1000
}
const runningSounds=new Map();
function stopSound(key){
 let node=runningSounds.get(key);
 if(!node)return;
 runningSounds.delete(key);try{node.stop()}catch{}
}
function flowSound(key,hz){
 stopSound(key);if(!ctx||document.hidden)return
 const b=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate),arr=b.getChannelData(0);
 for(let i=0;i<arr.length;i++)arr[i]=(Math.random()*2-1)*(key==='sizzle'?.055:.108)*(.92+.08*Math.sin(6.283185*i/arr.length))
 const src=ctx.createBufferSource(),f=ctx.createBiquadFilter()
 src.buffer=b;src.loop=true;f.type='lowpass';f.frequency.value=hz;src.connect(f);f.connect(master)
 runningSounds.set(key,src);src.start()
}
function ringBell(done){
 for(let i=0;i<4;i++){let pitch=(done?[784,988,1175,1568]:[1319,1175,988,784])[i];chirp(pitch,pitch,.93,.19,.25*i,'sine',true)}
}
