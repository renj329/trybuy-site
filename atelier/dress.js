// Reveal the second live video along two curved, expanding silk edges.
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
  if(ready(next)){
   next.style.removeProperty('opacity')
   base.remove()
  }else{
   next.remove()
   if(node.isConnected&&!room.hidden&&current===i)swapLook(i)
  }
 }
 finishDress=finish
 const draw=makeSilk(group(i))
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
   canvas.width=720;canvas.height=1280
   canvas.style.cssText='position:absolute;pointer-events:none;top:1%;height:96%;width:auto;max-width:none;left:50%;translate:-50% 0'
   node.append(canvas)
  }
  if(!started){
   // Begin the light sweep with the cutout fade, independent of network timing.
   const lead=.16*Math.sin(Math.max(0,elapsed-245)/175)
   const progress=elapsed<520?lead:.13+.03*Math.cos((elapsed-520)/155)
   if(ready(next)){
    const dt=Math.abs(base.currentTime/base.duration-next.currentTime/next.duration)
    if(Math.min(dt,1-dt)>.013){
     next.currentTime=base.currentTime/base.duration*next.duration
    }else if(elapsed>=245){
     if(reduce.matches)return finish()
     started=now-progress*620
    }
   }
   if(!started){
    if(canvas)draw(canvas.getContext('2d'),null,progress)
    return
   }
  }
  const u=Math.min(1,(now-started)/620)
  if(u>=1)return finish()
  draw(canvas.getContext('2d'),same?null:next,u)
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
function makeSilk(category){
 const center={Tops:410,Bottoms:695,Suits:538}[category]
 const sparks=Array.from({length:185},(_,i)=>({
  x:(Math.random()+Math.random()-1)*295,side:i%2?1:-1,
  lag:Math.random()*.14,r:Math.random(),phase:Math.random()*6.28
 }))
 const star=new Path2D('M0 -1 Q.045 -.06 .68 0 Q.045 .06 0 1 Q-.045 .06 -.68 0 Q-.045 -.06 0 -1')
 const clamp=t=>Math.min(1,Math.max(0,t))
 const flow=t=>{t=clamp(t/.85);return t*t*(3-2*t)}
 const mask=document.createElement('canvas')
 mask.width=72;mask.height=128
 const brush=mask.getContext('2d')
 return (ctx,video,u)=>{
  const p=flow(u),fade=Math.sin(Math.PI*u)
  const intensity=y=>clamp((y-205)/105)*clamp((1170-y)/170)
  const edge=(x,side,t=p)=>{
   const d=x/360
   return center+side*(t*(side>0?1480-center:center+200)-d*d*115)
    +Math.sin(t*6+d*3)*38+d*85
  }
  ctx.clearRect(0,0,720,1280)
  ctx.save();ctx.translate(360,0)
  if(video){
   // Composite live frames only within the transition. Feather the moving seam.
   ctx.drawImage(video,-360,0,720,1280)
   brush.clearRect(0,0,72,128)
   brush.beginPath()
   for(const s of [-1,1])for(let j=0;j<=48;j++){
    const x=s*(420-j*17.5),a=edge(x,1),b=edge(x,-1)
    brush.lineTo((x+360)/10-160,(a<b?(a+b)/2:s===1?a:b)/10)
   }
   brush.closePath()
   brush.shadowBlur=5;brush.shadowColor='#000';brush.shadowOffsetX=160
   brush.fill()
   ctx.globalCompositeOperation='destination-in'
   ctx.drawImage(mask,-360,0,720,1280)
   ctx.globalCompositeOperation='source-over'
  }
  const span=Math.min(325,Math.sqrt(p*1680/230)*350)
  const grad=ctx.createLinearGradient(-span,0,span,0)
  for(const [x,c] of [[0,'#efc29100'],[.23,'#ffe3bd'],[.48,'#ffffff'],[.7,'#fff1db'],[1,'#ecb1ad00']])grad.addColorStop(x,c)
  ctx.strokeStyle=grad
  for(const s of [-1,1]){
   for(const [width,alpha,offset] of [[38,.11,0],[15,.24,0],[3,.98,0],[1.25,.68,1],[.85,.52,2]]){
    ctx.beginPath()
    for(let j=0;j<=64;j++){
     const x=span*(j/32-1)
     ctx.lineTo(x,edge(x,s)+offset*(16*Math.sin(x/80+u*8)-13*s))
    }
    ctx.globalAlpha=alpha*fade*intensity(edge(0,s));ctx.lineWidth=width
    ctx.shadowBlur=width===3?18:0;ctx.shadowColor='#ffc482';ctx.stroke()
   }
  }
  ctx.shadowBlur=0
  for(const a of sparks){
   const q=flow(u-a.lag),x=a.x+Math.sin(a.phase+u*8)*15
   if(edge(x,1,q)<edge(x,-1,q))continue
   const y=edge(x,a.side,q)+Math.cos(a.phase)*27
   const glow=intensity(y)*fade*(.5+.5*Math.sin(18*u+a.phase))
   const size=a.r>.89?9+14*glow:1+a.r*3
   ctx.save();ctx.translate(x,y);ctx.globalAlpha=glow
   ctx.rotate(.22*Math.sin(a.phase+u*4));ctx.scale(size,size)
   ctx.fillStyle=a.r>.89?'white':'#ffe6b8'
   if(a.r>.89){ctx.shadowColor='#ffaf62';ctx.shadowBlur=10;ctx.fill(star)}
   else{ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);ctx.fill()}
   ctx.restore()
  }
  ctx.restore()
 }
}
