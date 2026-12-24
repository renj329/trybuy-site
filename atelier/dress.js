// Match the cut to the instant the moving garment covers the outfit.
let finishDress=null
let warmBase
let preview=document.getElementById('entry-preview')
// Keep an independently decodable copy for cold requests and rapid re-entry.
const previewURL=preview.src
function warmEntry(){
 if(!preview){
  preview=document.createElement('video')
  preview.muted=preview.defaultMuted=preview.playsInline=preview.loop=true
  preview.preload='auto'
  preview.src=previewURL
 }
 if(warmBase&&!warmBase.error)return
 warmBase=document.createElement('video')
 warmBase.muted=warmBase.defaultMuted=warmBase.playsInline=warmBase.loop=true
 warmBase.preload='auto'
 warmBase.src='looks/8-10.mp4'
}
// Start the selected request on press. Never preload the entire grid.
let pressedClip
function releasePress(){
 if(!pressedClip)return
 pressedClip.removeAttribute('src')
 pressedClip.load()
 pressedClip=null
}
document.getElementById('home').addEventListener('pointerdown',event=>{
 const card=event.target.closest('[data-a^="try:"]')
 if(!card||!event.isPrimary||event.button!==0)return
 releasePress()
 const key=videoKey(Number(card.dataset.a.split(':')[1]))
 if(key==='8-10'||!availableLooks.has(key))return
 const clip=pressedClip=document.createElement('video')
 clip.muted=clip.playsInline=true
 clip.preload='auto'
 clip.src='looks/'+key+'.mp4'
 setTimeout(()=>{if(pressedClip===clip)releasePress()},1500)
})
document.getElementById('home').addEventListener('pointercancel',releasePress)
function dressEntry(node,i){
 const key=videoKey(i),same=key==='8-10'
 warmEntry()
 const base=warmBase.readyState>=2||preview.error?warmBase:preview
 if(base===warmBase)warmBase=null
 else{
  preview=null
  base.removeAttribute('style')
  base.removeAttribute('id')
 }
 base.muted=true
 base.className='try-video'
 base.setAttribute('aria-hidden','true')
 node.append(base)
 node.classList.add('playing')
 const prepared=pressedClip?.getAttribute('src')==='looks/'+key+'.mp4'&&!pressedClip.error?pressedClip:null
 if(prepared)pressedClip=null
 else releasePress()
 const next=same?base:attachClip(node,i,key,prepared)
 if(!same)next.style.opacity='0'
 let raf,started,shown,done=false
 const began=performance.now()
 function ready(v){return v.isConnected&&!v.paused&&!v.seeking&&v.readyState>=2&&v.presented}
 const finish=()=>{
  if(done)return
  done=true;cancelAnimationFrame(raf)
  if(finishDress===finish)finishDress=null
  finishEntry?.()
  if(same)return
  if(started||ready(next)){
   next.style.removeProperty('opacity')
   if(!started)base.remove()
  }else{
   next.remove()
   if(node.isConnected&&!room.hidden&&current===i)swapLook(i)
  }
 }
 finishDress=finish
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
  }
  if(shown&&now-shown>15000)return finish()
  const elapsed=now-shown
  if(!started&&ready(next)){
   const dt=Math.abs(base.currentTime/base.duration-next.currentTime/next.duration)
   if(Math.min(dt,1-dt)>.013){
    next.currentTime=base.currentTime/base.duration*next.duration
   }else if(elapsed>=255||reduce.matches){
    if(reduce.matches)return finish()
    started=now
    next.style.removeProperty('opacity')
    if(!same&&!glowReveal(base,next))base.remove()
   }
  }
  if(started&&!finishEntry)return finish()
 }
 // Expose the decoded frame at t=0 before the playback clock advances.
 function firstFrame(){
  if(done||shown||!base.isConnected||base.readyState<2)return
  shown=performance.now()
  startTime=shown-base.currentTime*1000
 }
 base.addEventListener('loadeddata',firstFrame,{once:true})
 markFrame(base)
 firstFrame()
 base.play().catch(()=>{if(!done&&!document.hidden){entryCard=null;finish();render(origin);toast('Video unavailable')}})
 raf=requestAnimationFrame(tick)
}

