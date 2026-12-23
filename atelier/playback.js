const motionLooks=[
 {id:8,src:'8-10',label:'Everyday Tee',detail:'Tailored Shorts'},
 {id:3,src:'3-10',label:'Marina Polo',detail:'Tailored Shorts'},
 {id:3,src:'3-12',label:'Marina Polo',detail:'Satin Bias Skirt'},
 {id:1,src:'1',label:'Petal Mini',detail:'Blush'},
 {id:0,src:'0-7',label:'Studio Bomber',detail:'Pleated Trouser'},
 {id:0,src:'0-10',label:'Studio Bomber',detail:'Tailored Shorts'},
 {id:0,src:'0-11',label:'Studio Bomber',detail:'Flare Jeans'},
 {id:0,src:'0-12',label:'Studio Bomber',detail:'Satin Bias Skirt'},
 {id:0,src:'0-13',label:'Studio Bomber',detail:'Pleat Trousers'},
 {id:0,src:'0-14',label:'Studio Bomber',detail:'Wrap Mini'},
 {id:0,src:'0-15',label:'Studio Bomber',detail:'Wide Jeans'},
 {id:0,src:'0-16',label:'Studio Bomber',detail:'Pleated Maxi'},
 {id:0,src:'0-17',label:'Studio Bomber',detail:'Leather Shorts'},
 {id:0,src:'0-18',label:'Studio Bomber',detail:'Botanical Midi'},
 {id:0,src:'0-19',label:'Studio Bomber',detail:'Utility Cargo'},
 {id:0,src:'0-20',label:'Studio Bomber',detail:'Fluted Mini'}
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
 current=s.selection??motionLooks[index].id
 s.selection=null
 size='M'
 const [top,bottom]=motionLooks[index].src.split('-').map(Number)
 if(bottom!=null)Object.assign(last,{Tops:top,Bottoms:bottom})
 else last.Suits=current
 history.replaceState({},'','#motion-'+index)
 room.querySelector('.actions').innerHTML=actions()
 updateRail()
 icons()
}
function browseMotion(axis,dir){
 const s=playback
 const active=s.selection??current
 const tab=group(active)
 const c=axis==='x'?categories[(categories.indexOf(tab)-dir+categories.length)%categories.length]:tab
 const pair=motionLooks[s.pending??s.index].src.split('-').map(Number)
 const t=pair.length===2?pair[0]:last.Tops??8,b=pair[1]??last.Bottoms??10
 const ids=motionLooks.map(o=>o.src.split('-').map(Number)).filter(([top,bottom])=>
   c==='Suits'?bottom==null:bottom!=null&&(c==='Tops'?bottom===b:top===t)
 ).map(parts=>parts[c==='Bottoms'?1:0])
 if(axis==='y'&&ids.length<=1){openLook(adjacent(-dir),null,true);return}
 const id=axis==='x'?(c==='Suits'?1:c==='Tops'?t:b):ids[(ids.indexOf(active)-dir+ids.length)%ids.length]
 const key=c==='Suits'?String(id):c==='Tops'?id+'-'+b:t+'-'+id
 const index=motionLooks.findIndex(o=>o.src===key)
 if(index<0){openLook(id,null,true);return}
 s.selection=id
 if(index===s.index){showMotion(index);return}
 switchMotion(index)
}
function switchMotion(index){
 const s=playback
 if(index===s.index){s.pending=null;playSelected();return}
 s.pending=index
 const v=s.players[index]
 if(v.preload==='none'){v.preload='auto';v.load()}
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
 room.innerHTML=`<div class="stage synced">${motionLooks.map((o,j)=>`<video muted playsinline loop preload="${j===index?'auto':'none'}" src="looks/${o.src}.mp4"></video>`).join('')}</div>
 <div class=bar>${btn('back','chevron-left','Back')}${btn('playback','pause','Pause')}${btn('still','layout-grid','Open wardrobe')}</div>
 <div class=actions></div><div class=rail></div>`
 const players=[...room.querySelectorAll('video')]
 playback={players,index,paused:false,pending:null,timer:setInterval(syncMotion,80)}
 if(index===2||index>=8)playback.selection=Number(motionLooks[index].src.split('-')[1])
 if(index===3)Object.assign(last,{Tops:8,Bottoms:10})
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
