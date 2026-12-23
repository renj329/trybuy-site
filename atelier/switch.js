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
  satinSweep(ctx,tab,(ms%1250)/1250,axis,dir)
  ctx.restore()
 }
 t.frame=requestAnimationFrame(draw)
}

// A single soft reflection over the garment, feathered away from the face and UI.
function satinSweep(ctx,tab,phase,axis='x',dir=1){
 const [y,height]=tab==='Tops'?[395,275]:tab==='Bottoms'?[805,410]:[625,490]
 ctx.save()
 ctx.translate(360,y)
 ctx.scale(255,height)
 ctx.rotate(axis==='x'?-.38:1.25)
 const t=dir*(phase*2.9-1.45)
 ctx.translate(t,0)
 ctx.scale(.32,1)
 const g=ctx.createRadialGradient(0,0,0,0,0,1)
 g.addColorStop(0,'#fffdf678')
 g.addColorStop(.24,'#fffcf436')
 g.addColorStop(.65,'#e1eaff14')
 g.addColorStop(1,'#eef3ff00')
 ctx.fillStyle=g
 ctx.globalAlpha=Math.sin(Math.PI*phase)
 ctx.fillRect(-1,-1,2,2)
 ctx.restore()
}
