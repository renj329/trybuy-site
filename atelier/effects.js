const effects=document.createElement('div')
effects.id='effects'
const sparkle='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9ZM19 1v7m-3.5-3.5h7"/></svg>'
effects.innerHTML=`<button id="fx-toggle" aria-label="Effects" aria-controls="fx-panel">${sparkle}</button>
<div id="fx-panel" role="group" aria-label="Try-on effects">
<div class="fx-head">${sparkle}Effects<button id="fx-close" aria-label="Collapse effects"><svg viewBox="0 0 20 20"><path d="M4 4L16 16M16 4L4 16"/></svg></button></div>
<div class="fx-options">${['Crystal','Orbit'].map(name=>`<button class="fx-choice" data-effect="${name}"><canvas aria-hidden="true" width="300" height="270"></canvas>${name}</button>`).join('')}</div>
</div>`
document.body.append(effects)
const fxPanel=effects.querySelector('#fx-panel'),fxToggle=effects.querySelector('#fx-toggle')
const compactFX=matchMedia('(max-width:1010px)')
let effectChoice=localStorage.getItem('tbEffect')==='Orbit'?'Orbit':'Crystal'
function markChoice(){
 for(const b of effects.querySelectorAll('[data-effect]'))b.setAttribute('aria-pressed',b.dataset.effect===effectChoice)
}
function layoutEffects(){
 if(!compactFX.matches)return
 const box=main.getBoundingClientRect()
 const motion=home.hidden?null:home.querySelector('.motion-entry')
 const anchor=motion||room.querySelector('.bar .round')
 if(!anchor)return
 const r=anchor.getBoundingClientRect()
 const edge=innerWidth-box.right+16
 effects.style.setProperty('--fx-edge',edge+'px')
 effects.style.setProperty('--fx-right',(motion?innerWidth-r.left+10:edge)+'px')
 effects.style.setProperty('--fx-top',(motion?Math.max(r.top,16):r.bottom+12)+'px')
}
function expandEffects(open){
 fxPanel.hidden=!open
 fxToggle.setAttribute('aria-expanded',open)
 layoutEffects()
}
markChoice()
expandEffects(!compactFX.matches)
compactFX.addEventListener('change',()=>expandEffects(!compactFX.matches))
window.addEventListener('resize',layoutEffects)
const observeFX=new MutationObserver(()=>{if(compactFX.matches)expandEffects(false)})
for(const page of [home,room])observeFX.observe(page,{childList:true,attributes:true,attributeFilter:['hidden']})
home.addEventListener('scroll',()=>{
 if(compactFX.matches&&!home.hidden)expandEffects(false)
},true)
effects.addEventListener('click',event=>{
 const button=event.target.closest('button')
 if(!button)return
 if(button===fxToggle){expandEffects(true);return}
 if(button.id==='fx-close'){expandEffects(false);fxToggle.focus({preventScroll:true});return}
 effectChoice=button.dataset.effect
 localStorage.setItem('tbEffect',effectChoice)
 markChoice()
 if(compactFX.matches)expandEffects(false)
 if(!room.hidden&&!cam)scatterFabric(playback?.selection??current,'y',-1)
})
document.addEventListener('pointerdown',e=>{
 if(compactFX.matches&&!effects.contains(e.target))expandEffects(false)
},true)
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!fxPanel.hidden&&(compactFX.matches||effects.contains(e.target))){
  e.stopImmediatePropagation();expandEffects(false);fxToggle.focus()
 }
},true)
for(const tile of effects.querySelectorAll('canvas')){
 const ctx=tile.getContext('2d')
 const ice=tile.parentElement.dataset.effect==='Crystal'
 const bg=ctx.createRadialGradient(150,145,0,150,145,200)
 bg.addColorStop(0,ice?'#3c4565':'#5c422c');bg.addColorStop(1,ice?'#0c0e1d':'#171212')
 ctx.fillStyle=bg;ctx.fillRect(0,0,300,270)
 if(ice){
  ctx.translate(150,-14);ctx.scale(1.18,.95);ctx.translate(-150,0)
  crystalRenderer(ctx,300,300,'Suits')(.46,.56)
 }else{
  ctx.translate(150,131);ctx.rotate(-.18)
  ctx.shadowColor='#f4b564';ctx.shadowBlur=9
  for(let i=0;i<4;i++){
   const r=[73,106,101,64][i],y=(i-1.5)*39
   const g=ctx.createLinearGradient(-r,0,r,0)
   g.addColorStop(0,'#d39d5f66');g.addColorStop(.48,'#ffdb9e');g.addColorStop(1,'#fff8ed')
   ctx.strokeStyle=g;ctx.lineWidth=2.7
   ctx.beginPath();ctx.ellipse(0,y,r,24,0,-.45+i*.28,4.1+i*.4);ctx.stroke()
   for(let j=0;j<17;j++){
    ctx.fillStyle='#ffefd7';ctx.beginPath();ctx.arc(r*Math.cos(j*7+i),y+28*Math.sin(j*4.1),j%8?1.6:4,0,7);ctx.fill()
   }
  }
 }
}
