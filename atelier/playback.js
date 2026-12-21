// Keep the decoder pair mounted across changes. Only the visible player changes.
const motionLooks=[
 {id:8,src:'ivory',label:'Everyday Tee',detail:'Black trousers'},
 {id:9,src:'sky',label:'Tiered Mini',detail:'Sky blue'}
]
let playback=null
function endPlayback(){
 if(!playback)return
 clearInterval(playback.timer)
 playback.players.forEach(v=>v.pause())
 playback=null
 room.classList.remove('motion')
}
function playBoth(){
 if(!playback||document.hidden||playback.paused)return
 for(const v of playback.players){
  v.muted=true
  if(v.paused)v.play().catch(()=>{if(playback?.players[playback.index]===v&&v.paused)pauseMotion(true)})
 }
}
function pauseMotion(paused){
 playback.paused=paused
 if(paused)playback.players.forEach(v=>v.pause())
 else playBoth()
 const button=room.querySelector('[data-a=playback]')
 button.innerHTML=icon(paused?'play':'pause')
 button.setAttribute('aria-label',paused?'Play':'Pause')
 icons()
}
function syncMotion(){
 const s=playback
 if(!s||document.hidden)return
 const main=s.players[s.index],other=s.players[1-s.index]
 if(!main.duration||!other.duration||main.seeking||other.seeking)return
 if(!s.paused&&s.pending!=null&&other.paused){playBoth();return}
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
 })
 current=motionLooks[index].id
 size='M'
 if(index===0)Object.assign(last,{Tops:8,Bottoms:7})
 else last.Suits=current
 history.replaceState({},'','#motion-'+index)
 room.querySelector('.actions').innerHTML=actions()
 room.querySelectorAll('.chip').forEach((el,j)=>el.setAttribute('aria-pressed',j===index))
 icons()
}
function switchMotion(index){
 const s=playback
 if(index===s.index){s.pending=null;return}
 s.pending=index
 playBoth()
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
 room.innerHTML=`<div class="stage synced">${motionLooks.map(o=>`<video muted playsinline loop preload="auto" poster="${o.src}.jpg" src="${o.src}.mp4"></video>`).join('')}</div>
 <div class=bar>${btn('back','chevron-left','Back')}${btn('playback','pause','Pause')}${btn('still','layout-grid','Open wardrobe')}</div>
 <div class=actions></div><div class=rail>${motionLooks.map((o,j)=>`<button class=chip data-a="switch:${j}">${img(products[o.id][1])}<span>${o.label}<small>${o.detail}</small></span></button>`).join('')}</div>`
 const players=[...room.querySelectorAll('video')]
 playback={players,index,paused:false,pending:null,timer:setInterval(syncMotion,80)}
 showMotion(index)
 for(const v of players){
  v.addEventListener('error',()=>{if(playback?.players===players){openLook(current);toast('Video unavailable')}})
  v.addEventListener('seeked',()=>{if(playback?.players===players)syncMotion()})
 }
 playBoth()
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)playback?.players.forEach(v=>v.pause())
 else playBoth()
})
window.addEventListener('pagehide',()=>playback?.players.forEach(v=>v.pause()))
window.addEventListener('pageshow',playBoth)
