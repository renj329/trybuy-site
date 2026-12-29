// One interruptible effect for both players. Media readiness controls its lifetime.
let activeTrail=null
function stopTrail(settle=false){
 const t=activeTrail
 if(!t)return
 activeTrail=null
 t.chip?.cancel()
 t.motion?.cancel()
 if(settle&&t.layer?.isConnected&&performance.now()-t.start>95){
  t.layer.animate([{opacity:1},{opacity:0}],{duration:165,fill:'forwards'}).finished.then(()=>t.layer.remove(),()=>t.layer.remove())
 }else t.layer?.remove()
}
function beginTrail(id,axis,dir){
 stopTrail()
 const stage=room.querySelector('.stage')
 if(!stage||!axis)return
 stage.querySelectorAll('.change-trail').forEach(el=>el.remove())
 const tab=group(id)
 const chip=room.querySelector('.item-summary, [data-a="pick:'+tab+'"]')
 const t=activeTrail={start:performance.now()}
 if(chip)t.chip=chip.animate(reduce.matches?[{outline:'2px solid #9699a4'},{outline:'2px solid #9699a4'}]:[
  {boxShadow:'inset 0 0 0 1px white,0 3px 18px #24253614'},
  {boxShadow:'inset 0 0 0 1.5px #fff,0 2px 22px #9095a852,inset 0 0 16px #ffffff86'}
 ],{duration:560,direction:'alternate',iterations:Infinity,easing:'ease-in-out'})
 if(reduce.matches)return
 if(!chip)return
 const line=t.layer=document.createElement('span')
 line.className='change-trail'
 line.setAttribute('aria-hidden','true')
 line.style.cssText='position:absolute;bottom:5px;left:35%;width:30%;height:2px;pointer-events:none;border-radius:2px;background:#2226'
 chip.append(line)
 const offset=axis==='x'?dir*40:0
 t.motion=line.animate([
  {transform:'translateX('+(-offset)+'%) scaleX(.2)',opacity:0},
  {transform:'scaleX(1)',opacity:1},
  {transform:'translateX('+offset+'%) scaleX(.2)',opacity:0}
 ],{duration:760,iterations:Infinity,easing:'ease-in-out'})
}

// Marina-Full-Glow, frames 78–126 at 30 fps. Heights in the 180×320
// analysis frame, left to right across the body, then peak light strength.
// Outside the silhouette extend the slope instead of copying the model.
const glowKeys=[
 [-12,-12,-14,-20,-28,0],
 [42,34,30,22,15,.46],
 [69,65,67,51,44,.87],
 [99,93,87,67,63,.89],
 [134,119,108,91,93,.88],
 [151,143,146,130,122,.89],
 [176,169,167,162,155,.90],
 [202,195,192,181,174,.81],
 [233,225,220,216,207,.79],
 [265,259,252,244,239,.75],
 [310,298,284,275,269,.61],
 [338,327,320,312,306,.50],
 [365,362,357,350,347,0]
]
function lightProfile(phase){
 // Six frames to the first peak, four between samples, two to exit.
 const frame=phase*48
 const f=frame<6?frame/6:frame<46?1+(frame-6)/4:11+(frame-46)/2
 const i=Math.floor(f)
 return glowKeys[i].map((v,k)=>v+(glowKeys[i+1][k]-v)*(f-i))
}
function lightY(p,x){
 const f=Math.min(3.999,Math.max(0,(x-.20)/.15))
 const i=Math.floor(f),t=f-i
 const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(4,i+2)]
 return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))
}
function paintLight(ctx,w,h,phase,changing){
 const p=lightProfile(phase)
 const band=ctx.createLinearGradient(0,-h*.19,0,h*.105)
 // The skirt reveal has a bright trailing edge and a short, soft leading edge.
 const skirt=changing&&phase>.4
 for(const [pos,color] of [[0,'#d3ddff00'],[.24,'#cedbff20'],[.37,'#c8daff50'],
  [.49,'#dbe5ff86'],[.57,skirt?'#ffe5e0c2':'#f2ecffc0'],[.644,'#fffaffff'],
  [.68,skirt?'#f6f7ff99':'#fffcfff0'],[.76,skirt?'#ebf3ff22':'#e8efff98'],
  [.87,skirt?'#ecf2ff00':'#edf2ff39'],[1,'#faf6ff00']])band.addColorStop(pos,color)
 ctx.save()
 ctx.fillStyle=band
 for(let x=0;x<w;x++){
  const u=(x+.5)/w
  const edge=Math.min(1,Math.min(u,1-u)/.235)
  ctx.globalAlpha=Math.min(1,p[5]*(changing?1.11:1))*edge*edge*(3-2*edge)
  const y=lightY(p,u)*h/320
  ctx.translate(0,y)
  ctx.fillRect(x,-.19*h,1,.295*h)
  ctx.translate(0,-y)
 }
 ctx.restore()
}
function glowReveal(old,next){
 const layer=room.querySelector('.swipe-dust')
 if(!old||!next||!layer?.reveal||old===next||reduce.matches)return false
 layer.reveal(old,next)
 return true
}
function runGlow(layer,ctx,w,h,delay){
 // Screen keeps the pale studio background neutral and lifts dark fabric.
 layer.style.mixBlendMode='screen'
 const texture=document.createElement('canvas')
 texture.width=180;texture.height=320
 const g=texture.getContext('2d')
 const duration=1050
 const start=performance.now()+delay
 let rushStart=0,rushDuration=0,skip=0
 function progressAt(now){
  const elapsed=Math.max(0,now-start)
  // Shorten only the remaining loading pass, keeping the reveal at normal speed.
  const advance=rushDuration?skip*Math.max(0,Math.min(1,(now-rushStart)/rushDuration)):0
  return (elapsed+advance)/duration
 }
 let old,next,cycle,leader,follower,ended=false
 function finish(){
  ended=true
  if(next)next.style.removeProperty('clip-path')
  if(follower)follower.playbackRate=1
  old?.remove()
  layer.remove()
 }
 layer.finish=finish
 layer.reveal=(previous,incoming)=>{
  old=previous;next=incoming
  leader=old.matches('video')?old:old.querySelector('video')
  follower=next.matches('video')?next:next.querySelector('video')
  const now=performance.now()
  const progress=progressAt(now)
  // If the light already crossed the garment, reveal on the following pass.
  cycle=Math.floor(progress)
  if(progress%1>.24){
   cycle++
   const remaining=(cycle-progress)*duration
   rushStart=now
   rushDuration=Math.min(remaining,200)
   skip=remaining-rushDuration
  }
  next.style.clipPath='inset(100% 0 0)'
 }
 function draw(now){
  if(ended)return
  if(!layer.isConnected||room.hidden||reduce.matches)return finish()
  const progress=progressAt(now)
  const waiting=finishDress||pendingLook||playback?.pending!=null
  if(cycle==null&&!waiting)cycle=Math.floor(progress)
  if(cycle!=null&&progress>=cycle+1)return finish()
  const phase=progress%1
  const changing=cycle!=null&&progress>=cycle
  // A native loop briefly reports seeking, even when both players wrap together.
  const atLoop=v=>v&&(v.currentTime<.065||v.duration-v.currentTime<.065)
  if(leader&&follower&&!syncClips(leader,follower,changing)&&
     !(changing&&atLoop(leader)&&atLoop(follower)&&(leader.seeking||follower.seeking))){
   // Never splice two poses if one decoder stalls during the reveal.
   if(changing&&phase>.06&&follower.readyState>=2&&!follower.seeking)return finish()
   next.style.clipPath='inset(100% 0 0)'
   if(changing)cycle++
  }else if(next&&changing){
   const p=lightProfile(phase)
   const points=['0% 0%','100% 0%']
   for(let i=24;i>=0;i--){
    const y=lightY(p,i/24)/320
    const edge=next.tagName==='VIDEO'?y:.01+.96*y
    points.push((100*i/24).toFixed(2)+'% '+(100*edge).toFixed(2)+'%')
   }
   next.style.clipPath='polygon('+points.join(',')+')'
  }
  g.clearRect(0,0,180,320)
  paintLight(g,180,320,phase,changing)
  ctx.clearRect(0,0,w,h)
  ctx.drawImage(texture,0,h*.01,w,h*.96)
  requestAnimationFrame(draw)
 }
 requestAnimationFrame(draw)
}

// One selected effect per gesture, timed to the garment flight and video handoff.
function scatterFabric(id,axis,dir,delay=0){
 const stage=room.querySelector('.stage')
 if(!stage||reduce.matches)return
 stage.querySelector('.swipe-dust')?.finish?.()
 stage.querySelector('.swipe-dust')?.remove()
 const layer=document.createElement('canvas')
 layer.className='swipe-dust'
 layer.setAttribute('aria-hidden','true')
 layer.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2'
 const w=stage.clientWidth,h=stage.clientHeight
 const ratio=Math.min(devicePixelRatio,2)
 layer.width=w*ratio;layer.height=h*ratio
 const ctx=layer.getContext('2d')
 if(!ctx)return
 stage.append(layer)
 ctx.scale(ratio,ratio)
 layer.dataset.effect=effectChoice
 if(effectChoice==='Glow')return runGlow(layer,ctx,w,h,delay)
 const render=fabricOrbit(ctx,w,h,id,axis,dir)
 const start=performance.now()+delay
 // Extend the middle of the sweep, preserving its velocity and the original fade.
 const hold=.64
 const rate=1.65-1.3*hold
 let released=null
 function draw(now){
  if(!layer.isConnected)return
  const elapsed=(now-start)/660
  const waiting=finishDress||pendingLook||playback?.pending!=null
  if(!waiting&&released===null)released=Math.max(hold,elapsed)
  const extra=Math.max(0,(released??elapsed)-hold)
  const t=elapsed-extra
  if(t>=1||room.hidden||reduce.matches){layer.remove();return}
  requestAnimationFrame(draw)
  if(t<=0)return
  ctx.clearRect(0,0,w,h)
  render(elapsed,t,extra*rate)
 }
 requestAnimationFrame(draw)
}

function fabricOrbit(ctx,w,h,id,axis,dir){
 const [center,span]=group(id)==='Tops'?[.335,.19]:group(id)==='Bottoms'?[.614,.31]:[.495,.37]
 const size=Math.min(w/390,h/700)
 const radius=Math.min(w*.37,h*.207)
 const turn=2*Math.PI
 const rings=[
  // elevation, radius, tilt, initial angle, intensity
  [-.44,.76,-.085,.17,.89],
  [-.15,1,.055,.64,.68],
  [.14,.96,-.065,.32,1],
  [.43,.71,.09,.83,.81]
 ].map(([level,width,tilt,angle,power])=>({
  level,width,tilt,angle,power,
  dust:Array.from({length:44},(_,i)=>({
   lag:Math.random(),dx:(Math.random()-.5)*17,dy:(Math.random()-.5)*29,
   r:i%12===0?2.1:.45+Math.random()*.95,phase:Math.random()*turn
  }))
 }))
 const glow=ctx.createRadialGradient(0,0,0,0,0,1)
 glow.addColorStop(0,'#fffef6')
 glow.addColorStop(.24,'#fff0ccbc')
 glow.addColorStop(1,'#dfa25e00')
 function spark(x,y,r,alpha){
  ctx.save()
  ctx.globalAlpha=alpha
  ctx.translate(x,y)
  ctx.scale(r*3.3,r*3.3)
  ctx.fillStyle=glow
  ctx.fillRect(-1,-1,2,2)
  ctx.fillStyle='#fffdf5'
  ctx.beginPath();ctx.arc(0,0,.28,0,turn);ctx.fill()
  ctx.restore()
 }
 // Project the orbit in depth. Fade the far arc where it runs behind the garment.
 return (elapsed,t,rotation)=>{
  const travel=t*(1.65-.65*t)
  const spin=axis==='x'?-dir:dir
  for(const ring of rings){
   const stagger=(.5+ring.level*(axis==='y'?dir:1))*.115
   const life=Math.min(1,Math.max(0,(t-stagger)/(1-stagger)))
   if(!life)continue
   const opacity=ring.power*Math.min(1,life*6)*Math.min(1,(1-life)*3.4)
   const rx=radius*ring.width*(.87+.16*travel)
   const cy=h*(center+span*(ring.level*1.25+(axis==='y'?dir:0)*(travel-.48)*.23))
   const head=ring.angle+spin*(travel+rotation)*.92
   function point(lag){
    const a=turn*(head-spin*lag*.86)
    const x=Math.cos(a),z=Math.sin(a)
    const depth=z>=0?1:.08+.74*Math.pow(x,6)
    return [w/2+x*rx,cy+rx*(z*.185+ring.tilt*x)+size*(lag-.5)*16,depth]
   }
   const reach=Math.min(1,life*4.8,(1-life)*3.6)
   const path=[]
   for(let j=0;j<=72;j++){
    const lag=j/72
    const [x,y,z]=point(lag*reach)
    path.push([x,y,z*Math.pow(1-lag,.72)])
   }
   ctx.lineCap=ctx.lineJoin='round'
   for(const [width,alpha,color] of [[9,.085,'#d99749'],[4,.24,'#e2af71'],[2,.9,'#e2bd88'],[.95,1,'#fffef9']]){
    ctx.strokeStyle=color
    for(let j=0;j<72;j+=3){
     const k=path[j+1][2]
     ctx.lineWidth=size*width*(.34+.66*k)
     ctx.globalAlpha=opacity*alpha*k
     ctx.beginPath()
     ctx.moveTo(path[j][0],path[j][1])
     for(let n=j+1;n<=j+3;n++)ctx.lineTo(path[n][0],path[n][1])
     ctx.stroke()
    }
   }
   spark(path[0][0],path[0][1],size*3.3,opacity*path[0][2])
   for(const d of ring.dust){
    if(d.lag>reach)continue
    const [x,y,z]=point(d.lag)
    const pulse=.63+.37*Math.sin(d.phase+15*elapsed)
    spark(x+d.dx*size,y+size*(d.dy-15*d.lag),d.r*size*pulse,opacity*z*(1-.6*d.lag))
   }
  }
 }
}
