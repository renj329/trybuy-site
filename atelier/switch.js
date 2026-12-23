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
 if(chip)t.chip=chip.animate(reduce.matches?[{outline:'2px solid #c0aa8d'},{outline:'2px solid #c0aa8d'}]:[
  {boxShadow:'inset 0 0 0 1px white,0 3px 18px #916c4214'},
  {boxShadow:'inset 0 0 0 1.5px #fff,0 2px 22px #ca995562,inset 0 0 16px #ffdaa648'}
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
 const [lo,hi]=tab==='Tops'?[.225,.435]:tab==='Bottoms'?[.41,.815]:[.235,.79]
 const sign=axis==='x'?dir:1,scale=Math.min(w/390,h/700)
 const star=new Path2D('M0 -1 Q.06 -.08 .73 0 Q.06 .08 0 1 Q-.06 .08 -.73 0 Q-.06 -.08 0 -1')
 function draw(now){
  if(activeTrail!==t)return
  if(!stage.isConnected||room.hidden){stopTrail();return}
  const ms=now-t.start
  t.frame=requestAnimationFrame(draw)
  if(ms<85)return
  const time=(ms-85)/1000
  const strength=Math.min(1,time/.145)
  ctx.clearRect(0,0,w,h)
  const y0=h*((lo+hi)/2+(hi-lo)*.42*Math.sin(time*3.7)*(axis==='y'?dir:1))
  const radius=scale*(126+10*Math.sin(time*5))
  const point=(x,k)=>[w/2+x*radius*sign,y0+scale*(31*Math.sin(2.9*x+time*5.2)+x*19+k*(5+7*Math.cos(x*3-time*4)))]
  const grad=ctx.createLinearGradient(w/2-radius,0,w/2+radius,0)
  for(const [x,color] of [[0,'#ffcb8200'],[.18,'#ffdbab'],[.42,'#fffffa'],[.68,'#fff5e4'],[.86,'#f6cca1'],[1,'#ffdcad00']])grad.addColorStop(x,color)
  ctx.strokeStyle=grad
  for(const [k,width,alpha] of [[0,18,.09],[0,6,.24],[0,1.6,.98],[1,.85,.82],[-1,.6,.63]]){
   ctx.beginPath()
   for(let j=0;j<=64;j++)ctx.lineTo(...point(j/32-1,k))
   ctx.globalAlpha=strength*alpha;ctx.lineWidth=scale*width
   ctx.shadowColor='#ffc277';ctx.shadowBlur=width===1.6?10:0;ctx.stroke()
  }
  for(let i=0;i<53;i++){
   const p=(i*.618034+time*(.57+(i%4)*.09))%1
   const [x,y]=point(2*p-1,0)
   const pulse=Math.sin(Math.PI*p)*(.55+.45*Math.sin(i*41+time*9))
   const r=scale*(i%9===0?3+6*pulse:.65+1.1*pulse)
   ctx.save();ctx.translate(x,y+scale*Math.sin(i*31)*(6+39*p));ctx.scale(r,r)
   ctx.fillStyle=i%2?'#fff':'#ffe2ac';ctx.globalAlpha=strength*pulse
   if(i%9===0){ctx.shadowColor='#ffb870';ctx.shadowBlur=9;ctx.fill(star)}
   else{ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);ctx.fill()}
   ctx.restore()
  }
 }
 t.frame=requestAnimationFrame(draw)
}
