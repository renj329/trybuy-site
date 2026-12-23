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

// One burst per gesture. Offset the entry burst to meet the flying garment.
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
 const [top,bottom]=group(id)==='Tops'?[.2,.45]:group(id)==='Bottoms'?[.42,.84]:[.2,.78]
 const horizontal=axis==='x'
 const size=Math.min(w/390,h/700)
 const width=Math.min(w*.64,h*.37),height=h*(bottom-top)
 const star=new Path2D('M0 -1 Q.09 -.08 .76 0 Q.09 .08 0 1 Q-.09 .08 -.76 0 Q-.09 -.08 0 -1')
 const halo=ctx.createRadialGradient(0,0,0,0,0,1)
 halo.addColorStop(0,'#fffefa')
 halo.addColorStop(.28,'#fff0ca99')
 halo.addColorStop(1,'#ffc28600')
 const dots=Array.from({length:90},(_,i)=>{
  const along=Math.random()-.5,cross=(Math.random()+Math.random()-1)*.6
  return {along,cross,delay:100*(along+.5)+Math.random()*48,
   life:245+Math.random()*165,speed:.55+Math.random()*.6,
   drift:(Math.random()-.5)*.28,r:i%10===0?6+Math.random()*4:1+Math.random()*1.7,
   glint:i%10===0,angle:Math.random()-.5}
 })
 const start=performance.now()+delay
 function draw(now){
  if(!layer.isConnected)return
  const age=now-start
  if(age<0){requestAnimationFrame(draw);return}
  if(age>560||room.hidden||reduce.matches){layer.remove();return}
  ctx.clearRect(0,0,w,h)
  for(const d of dots){
   const t=(age-d.delay)/d.life
   if(t<=0||t>=1)continue
   const progress=1-(1-t)**2
   const a=dir*(d.along*.68-.17+progress*.47*d.speed)
   const b=d.cross*(.8+.42*progress)+d.drift*progress+.09*Math.sin(d.along*5+t*2)
   const x=w/2+(horizontal?a:b)*width
   const y=h*top+(.5+(horizontal?b:a))*height
   const light=Math.sin(Math.PI*t)
   const alpha=light*Math.min(1,(y/h-.175)*26,(.91-y/h)*20)
   if(alpha<=0)continue
   const r=d.r*size*(.55+.45*light)
   ctx.save()
   ctx.translate(x,y)
   ctx.globalAlpha=alpha*.75
   ctx.save()
   ctx.scale(r*1.9,r*1.9)
   ctx.fillStyle=halo
   ctx.fillRect(-1,-1,2,2)
   ctx.restore()
   ctx.globalAlpha=alpha
   ctx.fillStyle=d.angle>0?'#fff':'#ffe4af'
   if(d.glint){
    ctx.rotate(d.angle+dir*t*.52)
    ctx.scale(r,r)
    ctx.fill(star)
   }else{
    ctx.beginPath()
    ctx.arc(0,0,r*.65,0,Math.PI*2)
    ctx.fill()
   }
   ctx.restore()
  }
  requestAnimationFrame(draw)
 }
 requestAnimationFrame(draw)
}
