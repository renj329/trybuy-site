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
