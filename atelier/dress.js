// Cut between complete poses under the fading garment, then finish the satin sweep.
let finishDress=null
let warmBase
function warmEntry(){
 if(warmBase)return
 warmBase=document.createElement('video')
 warmBase.muted=warmBase.defaultMuted=warmBase.playsInline=warmBase.loop=true
 warmBase.preload='auto'
 warmBase.src='looks/8-10.mp4'
}
function dressEntry(node,i){
 const key=videoKey(i),same=key==='8-10'
 warmEntry()
 const base=warmBase
 warmBase=null
 base.className='try-video'
 base.setAttribute('aria-hidden','true')
 node.append(base)
 node.classList.add('playing')
 const next=same?base:attachClip(node,i,key)
 if(!same)next.style.opacity='0'
 let raf,started,shown,canvas,done=false
 const began=performance.now()
 const reveal=()=>{
  if(!room.style.opacity)return
  room.style.removeProperty('opacity')
  room.inert=false
  if(!done&&entryCard?.card.isConnected&&cardTransition(entryCard.card))return
  home.classList.remove('behind-room')
  home.inert=false
 }
 function ready(v){return v.isConnected&&!v.paused&&!v.seeking&&v.readyState>=2&&v.presented}
 const finish=()=>{
  if(done)return
  done=true;cancelAnimationFrame(raf)
  if(finishDress===finish)finishDress=null
  finishEntry?.()
  canvas?.remove();reveal()
  if(same)return
  if(started||ready(next)){
   next.style.removeProperty('opacity')
   base.remove()
  }else{
   next.remove()
   if(node.isConnected&&!room.hidden&&current===i)swapLook(i)
  }
 }
 finishDress=finish
 const category=group(i)
 function tick(now){
  if(done)return
  if(!node.isConnected||room.hidden)return finish()
  if(base.error||now-began>15000&&!shown){
   entryCard=null;finish();render(origin);toast('Video unavailable');return
  }
  raf=requestAnimationFrame(tick)
  if(!shown){
   if(!ready(base))return
   shown=now
   startTime=now-base.currentTime*1000
   reveal()
  }
  if(shown&&now-shown>15000)return finish()
  const elapsed=now-shown
  if(!canvas&&!reduce.matches&&elapsed>=245){
   canvas=document.createElement('canvas')
   canvas.className='silk'
   canvas.setAttribute('aria-hidden','true')
   canvas.width=360;canvas.height=640
   canvas.getContext("2d").scale(.5,.5)
   canvas.style.cssText='position:absolute;pointer-events:none;top:1%;height:96%;width:auto;max-width:none;left:50%;translate:-50% 0'
   node.append(canvas)
  }
  if(!started&&ready(next)){
   const dt=Math.abs(base.currentTime/base.duration-next.currentTime/next.duration)
   if(Math.min(dt,1-dt)>.013){
    next.currentTime=base.currentTime/base.duration*next.duration
   }else if(elapsed>=335||reduce.matches){
    if(reduce.matches)return finish()
    started=now
    next.style.removeProperty('opacity')
    if(!same)base.remove()
   }
  }
  if(!canvas)return
  // Build the reflection before the cut and release it across the new outfit.
  const lead=t=>.38*Math.min(1,(t-245)/90)+.1*Math.sin(Math.max(0,t-335)/175)
  const phase=started ? lead(started-shown)+(now-started)/620 : lead(elapsed)
  if(phase>=1)return finish()
  const ctx=canvas.getContext('2d')
  ctx.clearRect(0,0,720,1280)
  satinSweep(ctx,category,phase)
 }
 // Expose the decoded frame at t=0 before the playback clock advances.
 function firstFrame(){
  if(done||shown||!base.isConnected||base.readyState<2)return
  shown=performance.now()
  startTime=shown-base.currentTime*1000
  reveal()
 }
 if(base.readyState>=2)firstFrame()
 else base.addEventListener('loadeddata',firstFrame,{once:true})
 markFrame(base)
 base.play().catch(()=>{if(!done&&!document.hidden){entryCard=null;finish();render(origin);toast('Video unavailable')}})
 raf=requestAnimationFrame(tick)
}

