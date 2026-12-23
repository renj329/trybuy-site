const motionLooks=[
 {id:8,src:'8-10',label:'Everyday Tee',detail:'Tailored Shorts'},
 {id:3,src:'3-10',label:'Marina Polo',detail:'Tailored Shorts'},
 {id:3,src:'3-12',label:'Marina Polo',detail:'Satin Bias Skirt'},
 {id:1,src:'1',label:'Petal Mini',detail:'Blush'}
]
let playback=null
function endPlayback(){
 if(!playback)return
 clearInterval(playback.timer)
 playback.players.forEach(v=>v.pause())
 playback=null
 room.classList.remove('motion')
}
function playSelected(){
 if(!playback||document.hidden||playback.paused)return
 for(const v of playback.players){
  if(v!==playback.players[playback.index]&&v!==playback.players[playback.pending]){v.pause();continue}
  v.muted=true
  if(v.paused)v.play().catch(()=>{if(playback?.players[playback.index]===v&&v.paused)pauseMotion(true)})
 }
}
function pauseMotion(paused){
 playback.paused=paused
 if(paused)playback.players.forEach(v=>v.pause())
 else playSelected()
 const button=room.querySelector('[data-a=playback]')
 button.innerHTML=icon(paused?'play':'pause')
 button.setAttribute('aria-label',paused?'Play':'Pause')
 icons()
}
function syncMotion(){
 const s=playback
 if(!s||document.hidden)return
 const main=s.players[s.index],other=s.players[s.pending]
 if(!other)return
 if(!main.duration||!other.duration||main.seeking||other.seeking)return
 if(!s.paused&&s.pending!=null&&other.paused){playSelected();return}
 let drift=main.currentTime-other.currentTime
 if(Math.abs(drift)>main.duration/2)drift-=Math.sign(drift)*main.duration
 if(Math.abs(drift)>.055||main.paused&&Math.abs(drift)>.015){
  other.currentTime=main.currentTime%other.duration
  other.playbackRate=1
  return
 }
 other.playbackRate=Math.abs(drift)<.014?1:1+drift
 if(s.pending!=null&&other.readyState>=2&&Math.abs(drift)<.04)showMotion(s.pending)
}
function showMotion(index){
 const s=playback
 s.pending=null
 s.index=index
 s.players.forEach((v,j)=>{
  v.style.opacity=j===index?'1':'0'
  if(j===index)v.playbackRate=1
  else v.pause()
 })
 current=motionLooks[index].id
 size='M'
 const [top,bottom]=motionLooks[index].src.split('-').map(Number)
 if(bottom!=null)Object.assign(last,{Tops:top,Bottoms:bottom})
 else last.Suits=current
 history.replaceState({},'','#motion-'+index)
 room.querySelector('.actions').innerHTML=actions()
 room.querySelectorAll('.chip').forEach((el,j)=>el.setAttribute('aria-pressed',j===index))
 room.querySelector('.chip[aria-pressed=true]').scrollIntoView({block:'nearest',inline:'center',behavior:reduce.matches?'instant':'smooth'})
 icons()
}
function switchMotion(index){
 const s=playback
 if(index===s.index){s.pending=null;playSelected();return}
 s.pending=index
 playSelected()
 syncMotion()
}
function enterMotion(index=0){
 if(!home.hidden){
  origin=$('.scroll').scrollTop
  if(!location.hash.startsWith('#motion-'))history.pushState({},'','#motion-'+index)
 }
 ++run
 stop();closeSheet();endPlayback()
 zoom=0;cam=false;home.hidden=true;room.hidden=false
 room.classList.add('motion')
 room.innerHTML=`<div class="stage synced">${motionLooks.map(o=>`<video muted playsinline loop preload="auto" src="looks/${o.src}.mp4"></video>`).join('')}</div>
 <div class=bar>${btn('back','chevron-left','Back')}${btn('playback','pause','Pause')}${btn('still','layout-grid','Open wardrobe')}</div>
 <div class=actions></div><div class=rail>${motionLooks.map((o,j)=>`<button class=chip data-a="switch:${j}">${img(products[o.src==='3-12'?12:o.id][1])}<span>${o.label}<small>${o.detail}</small></span></button>`).join('')}</div>`
 const players=[...room.querySelectorAll('video')]
 playback={players,index,paused:false,pending:null,timer:setInterval(syncMotion,80)}
 showMotion(index)
 for(const v of players){
  v.addEventListener('error',()=>{
   if(playback?.players!==players)return
   if(v===players[playback.index])openLook(current)
   else if(v===players[playback.pending])playback.pending=null
   else return
   toast('Video unavailable')
  })
  v.addEventListener('seeked',()=>{if(playback?.players===players)syncMotion()})
 }
 playSelected()
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)playback?.players.forEach(v=>v.pause())
 else playSelected()
})
window.addEventListener('pagehide',()=>playback?.players.forEach(v=>v.pause()))
window.addEventListener('pageshow',playSelected)
