// One interruptible effect for both players. Media readiness controls its lifetime.
let activeTrail=null
function stopTrail(settle=false){
 const t=activeTrail
 if(!t)return
 activeTrail=null
 t.chip?.cancel()
 cancelAnimationFrame(t.frame)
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
 const c=t.layer=document.createElement('canvas')
 c.className='change-trail'
 c.setAttribute('aria-hidden','true')
 c.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1'
 const w=stage.clientWidth,h=stage.clientHeight,dpr=Math.min(2,window.devicePixelRatio||1)
 c.width=w*dpr;c.height=h*dpr
 stage.append(c)
 const ctx=c.getContext('2d')
 ctx.scale(dpr,dpr)

 function draw(now){
  if(activeTrail!==t)return
  if(!stage.isConnected||room.hidden){stopTrail();return}
  t.frame=requestAnimationFrame(draw)
  const ms=now-t.start-85
  if(ms<0)return
  ctx.clearRect(0,0,w,h)
  ctx.save()
  ctx.translate(w/2,h*.01)
  ctx.scale(h*.96/1280,h*.96/1280)
  ctx.translate(-360,0)
  satinSweep(ctx,tab,(ms%940)/940,axis,dir)
  ctx.restore()
 }
 t.frame=requestAnimationFrame(draw)
}


// A curved satin highlight with a pearly core and cooler trailing edge.
function satinSweep(ctx,tab,phase,axis='x',dir=1){
 const [y,height]=tab==='Tops'?[405,238]:tab==='Bottoms'?[820,379]:[635,429]
 ctx.save()
 ctx.translate(360,y)
 ctx.scale(235,height)
 ctx.rotate(axis==='x'?.46:1.26)
 ctx.scale(dir,1)
 const t=phase*2.68-1.34
 ctx.translate(t,0)
 ctx.globalAlpha=Math.min(1,Math.sin(Math.PI*phase)*1.45)
 const sheen=ctx.createLinearGradient(0,-1,0,1)
 for(const [p,c] of [[0,'#e7f3ff00'],[.22,'#d2e7ff99'],[.48,'#fffefa'],[.7,'#ffe8d9ce'],[1,'#fff1ef00']])sheen.addColorStop(p,c)
 ctx.strokeStyle=sheen
 const peak=ctx.globalAlpha
 const bend=.22*Math.cos(phase*Math.PI)
 function stroke(offset,width,alpha){
  ctx.globalAlpha=peak*alpha
  ctx.lineWidth=width
  ctx.beginPath()
  ctx.moveTo(offset-.13,-1)
  ctx.bezierCurveTo(offset+.42+bend,-.3,offset-.4+bend,.25,offset+.14,1)
  ctx.stroke()
 }
 for(let j=24;j>=1;j--){
  const f=j/24
  stroke(-.08*f*f,.74*f*f+.014,.145*(1-f)+.006)
 }
 stroke(0,.015,.56)
 stroke(-.17,.014,.25)
 ctx.restore()
}
