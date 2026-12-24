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
 const chip=room.querySelector('[data-a="pick:'+tab+'"]')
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

// Bake the soft, uneven edge and the longer trailing bloom once for all swipes.
// No video readback, so the light can keep moving while the next frame buffers.
function createGlowBand(){
 const band=document.createElement('canvas')
 band.width=320
 band.height=180
 const g=band.getContext('2d')
 const gradient=g.createLinearGradient(0,0,0,140)
 for(const [at,color] of [
  [0,'#dbe6ff00'],[.26,'#cfddff16'],[.5,'#e2ebff51'],
  [.66,'#ffe8e1a1'],[.745,'#fffaf6de'],[.78,'#fffffffa'],
  [.82,'#eef6ffdc'],[.9,'#dceaff60'],[1,'#dceaff00']
 ])gradient.addColorStop(at,color)
 g.fillStyle=gradient
 g.fillRect(0,0,1,140)
 const ramp=g.getImageData(0,0,1,140).data
 const pixels=g.createImageData(band.width,band.height)
 for(let i=0;i<band.width;i++){
  const x=i/band.width*2-1
  const wave=7*Math.sin(7*x)+3*Math.sin(14*x+.8)-15*x
  const alpha=Math.pow(1-x*x,1.65)*(.94+.04*Math.sin(37*x)+.02*Math.cos(55*x))
  for(let j=0;j<140;j++){
   const k=((j+Math.round(21+wave))*band.width+i)*4
   pixels.data[k]=ramp[j*4]
   pixels.data[k+1]=ramp[j*4+1]
   pixels.data[k+2]=ramp[j*4+2]
   pixels.data[k+3]=ramp[j*4+3]*alpha
  }
 }
 g.putImageData(pixels,0,0)
 return band
}
const glowBand=createGlowBand()
function fabricGlow(ctx,w,h){
 return (elapsed,t)=>{
  // Continue down the body on long waits, without freezing at the handoff.
  const phase=(elapsed<=1?elapsed:1+(elapsed-1)*.5)%1
  const y=h*(.014+phase*1.06)
  const x=w*(.5+.047*Math.sin(phase*6.28-1))
  ctx.save()
  ctx.globalAlpha=Math.min(1,phase*8,(1-phase)*9,(1-t)*6)
  ctx.drawImage(glowBand,x-w*.5,y-h*.20,w,h*.28)
  ctx.restore()
 }
}

// One orbit per gesture, timed to the garment flight and video handoff.
function scatterFabric(id,axis,dir,delay=0){
 const stage=room.querySelector('.stage')
 if(!stage||reduce.matches)return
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
 const drawGlow=fabricGlow(ctx,w,h)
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
  drawGlow(elapsed,t)
  const travel=t*(1.65-.65*t)
  const spin=axis==='x'?-dir:dir
  for(const ring of rings){
   const stagger=(.5+ring.level*(axis==='y'?dir:1))*.115
   const life=Math.min(1,Math.max(0,(t-stagger)/(1-stagger)))
   if(!life)continue
   const opacity=ring.power*Math.min(1,life*6)*Math.min(1,(1-life)*3.4)
   const rx=radius*ring.width*(.87+.16*travel)
   const cy=h*(center+span*(ring.level*1.25+(axis==='y'?dir:0)*(travel-.48)*.23))
   const head=ring.angle+spin*(travel+extra*rate)*.92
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
 requestAnimationFrame(draw)
}
