// Match the cut to the instant the moving garment covers the outfit.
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
 let raf,started,shown,done=false,playing=false
 // On cold loads, start the lift immediately and reserve the flight for decoded frames.
 const thumb=entryCard?.card.querySelector('img')
 const lift=!same&&!reduce.matches&&thumb?.animate(
  [{scale:'1'},{scale:'1.08'}],{duration:1200,easing:'ease-out',fill:'forwards'})
 function playBase(){
  if(playing||done)return
  playing=true
  firstFrame()
  base.play().catch(()=>{if(!done&&!document.hidden){entryCard=null;finish();render(origin);toast('Video unavailable')}})
 }
 const began=performance.now()
 const reveal=()=>{
  if(!room.style.opacity)return
  room.style.removeProperty('opacity')
  room.inert=false
  const flying=!done&&entryCard?.card.isConnected&&cardTransition(entryCard.card)
  lift?.cancel()
  if(flying)return
  home.classList.remove('behind-room')
  home.inert=false
 }
 function ready(v){return v.isConnected&&!v.paused&&!v.seeking&&v.readyState>=2&&v.presented}
 const finish=()=>{
  if(done)return
  done=true;cancelAnimationFrame(raf)
  if(finishDress===finish)finishDress=null
  finishEntry?.()
  reveal()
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
 function tick(now){
  if(done)return
  if(!node.isConnected||room.hidden)return finish()
  if(base.error||now-began>15000&&!shown){
   entryCard=null;finish();render(origin);toast('Video unavailable');return
  }
  raf=requestAnimationFrame(tick)
  if(!playing){
   if(!same&&!next.error&&next.isConnected&&next.readyState<2&&now-began<1200)return
   playBase()
  }
  if(!shown){
   if(!ready(base))return
   shown=now
   startTime=now-base.currentTime*1000
   reveal()
  }
  if(shown&&now-shown>15000)return finish()
  const elapsed=now-shown
  if(!started&&ready(next)){
   const dt=Math.abs(base.currentTime/base.duration-next.currentTime/next.duration)
   if(Math.min(dt,1-dt)>.013){
    next.currentTime=base.currentTime/base.duration*next.duration
   }else if(elapsed>=278||reduce.matches){
    if(reduce.matches)return finish()
    started=now
    next.style.removeProperty('opacity')
    if(!same)base.remove()
   }
  }
  if(started&&!finishEntry)return finish()
 }
 // Expose the decoded frame at t=0 before the playback clock advances.
 function firstFrame(){
  if(!playing||done||shown||!base.isConnected||base.readyState<2)return
  shown=performance.now()
  startTime=shown-base.currentTime*1000
  reveal()
 }
 base.addEventListener('loadeddata',firstFrame,{once:true})
 markFrame(base)
 if(same||next.readyState>=2)playBase()
 raf=requestAnimationFrame(tick)
}

// Bend only the extracted fabric. The collar arrives first and the hem follows.
// Sample the same clock as the flight so dropped frames cannot delay the handoff.
function drapeFabric(layer,flight,category,side){
 if(!(layer instanceof HTMLCanvasElement))return
 const {width:w,height:h}=layer
 const source=document.createElement('canvas')
 source.width=w;source.height=h
 source.getContext('2d').drawImage(layer,0,0)
 const ctx=layer.getContext('2d')
 const waist={Tops:.78,Bottoms:.08,Suits:.42}[category]
 const smooth=value=>{
  const t=Math.min(1,Math.max(0,value))
  return t*t*(3-2*t)
 }
 function draw(){
  if(!layer.isConnected||flight.currentTime==null)return
  const t=flight.currentTime/380
  if(t>=1)return
  ctx.clearRect(0,0,w,h)
  const step=Math.max(1,Math.floor(h/150))
  for(let row=0;row<h;row+=step){
   const v=row/h
   const settle=smooth((t-.12-v*.28)/.5)
   const wave=Math.sin(Math.PI*settle)
   const taper=Math.exp(-Math.pow((v-waist)/.21,2))
   const width=w*(1-.115*taper*settle-.055*wave)
   const offset=side*w*.055*wave*Math.sin(4.6*v-t*4)
   ctx.drawImage(source,0,row,w,step,(w-width)/2+offset,row,width,step)
  }
  // A soft diagonal dissolve travels down the fabric, never across the model.
  if(t>.68){
   const edge=(t-.68)/.32*1.65-.36
   const fade=ctx.createLinearGradient(0,h*edge,w*.12,h*(edge+.32))
   fade.addColorStop(0,'transparent')
   fade.addColorStop(1,'black')
   ctx.globalCompositeOperation='destination-in'
   ctx.fillStyle=fade
   ctx.fillRect(0,0,w,h)
   ctx.globalCompositeOperation='source-over'
  }
  requestAnimationFrame(draw)
 }
 requestAnimationFrame(draw)
}
