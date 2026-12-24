const motionLooks=["8-10", "3-10", "3-12", "1", "0-7", "0-10", "0-11", "0-12", "0-13", "0-14", "0-15", "0-16", "0-17", "0-18", "0-19", "0-20", "3-7", "3-11", "3-13", "3-14", "3-15", "3-16", "3-17", "3-18", "3-19", "3-20", "4-7", "4-10", "4-11", "4-12", "4-13", "4-14", "4-15", "4-16", "4-17", "4-18", "4-19", "4-20", "5-7", "5-10", "5-11", "5-12", "5-13", "5-14", "5-15", "5-16", "5-17", "5-18", "5-19", "5-20", "8-7", "8-11", "8-12", "8-13", "8-14", "8-15", "8-16", "8-17", "8-18", "8-19", "8-20", "2", "6", "9", "21", "22", "23", "24", "25", "26", "27", "28", "29", "30"].map(src=>({src,id:Number(src.split('-')[0])}))
function markFrame(v){
 if(v.requestVideoFrameCallback){
  v.requestVideoFrameCallback(()=>{v.presented=true})
 }else v.addEventListener('loadeddata',()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{v.presented=true})),{once:true})
}
function retainMotionPlayers(s){
 s.players.forEach((v,j)=>{
  if(j===s.index||j===s.pending)return
  delete s.players[j]
  v.pause();v.removeAttribute('src');v.load();v.remove()
 })
}
function loadMotionPlayer(s,i){
 retainMotionPlayers(s)
 const v=document.createElement('video')
 s.players[i]=v
 markFrame(v)
 v.muted=true;v.defaultMuted=true;v.loop=true;v.playsInline=true
 v.style.opacity=i===s.index?'1':'0'
 room.querySelector('.stage').append(v)
 v.onseeked=()=>{if(playback===s&&s.players[i]===v)syncMotion()}
 v.onerror=()=>{
  if(playback!==s||s.players[i]!==v)return
  if(s.index===i)openLook(current)
  else {stopTrail();s.pending=null;s.selection=null;retainMotionPlayers(s)}
  toast('Video unavailable')
 }
 v.src='looks/'+motionLooks[i].src+'.mp4'
 v.preload='auto'
}
let playback=null
function endPlayback(){
 if(!playback)return
 stopTrail()
 clearTimeout(playback.deadline)
 clearInterval(playback.timer)
 playback.players.forEach(v=>v.pause())
 playback=null
 room.classList.remove('motion')
}
function playSelected(){
 if(!playback||document.hidden||playback.paused)return
 for(const v of playback.players){
  if(!v)continue
  if(v!==playback.players[playback.index]&&v!==playback.players[playback.pending]){v.pause();continue}
  v.muted=true
  if(v.paused)v.play().catch(()=>{if(playback?.players[playback.index]===v&&v.paused)pauseMotion(true)})
 }
}
function pauseMotion(paused){
 room.querySelector('.swipe-dust')?.finish?.()
 playback.paused=paused
 if(paused)playback.players.forEach(v=>v.pause())
 else playSelected()
 const button=room.querySelector('[data-a=playback]')
 button.innerHTML=icon(paused?'play':'pause')
 button.setAttribute('aria-label',paused?'Play':'Pause')
 icons()
}
// The displayed clip is the clock, including after stalls and loop boundaries.
// Seek only while hidden. Once the wipe is visible, use small rate corrections.
function syncClips(a,b,visible=false){
 if(!a.duration||!b.duration||a.seeking||b.seeking||a.readyState<2||b.readyState<2)return false
 const ratio=b.duration/a.duration
 const target=a.currentTime*ratio
 let delta=target-b.currentTime
 if(Math.abs(delta)>b.duration/2)delta-=Math.sign(delta)*b.duration
 const gap=Math.abs(delta)
 // Decoding a seek takes time. Catch small gaps at speed instead of
 // repeatedly seeking to an already outdated frame.
 if(!visible&&gap>(a.paused ? .020 : .50)&&performance.now()-(b.lastCorrection??-Infinity)>900){
  b.lastCorrection=performance.now()
  b.currentTime=target%b.duration
  return false
 }
 const limit=visible ? .065 : .90
 const correction=gap<.006?0:Math.max(-limit,Math.min(limit,delta*(visible ? 4 : 10)))
 const rate=Math.max(.35,a.playbackRate*ratio+correction)
 if(Math.abs(rate-b.playbackRate)>.003)b.playbackRate=rate
 return gap<=(visible ? .040 : .024)&&a.paused===b.paused
}
function syncMotion(){
 const s=playback
 if(!s||document.hidden)return
 const main=s.players[s.index],other=s.players[s.pending]
 if(!other)return
 if(!main.duration||!other.duration||main.seeking||other.seeking)return
 if(!s.paused&&s.pending!=null&&other.paused){playSelected();return}
 if(other.presented&&syncClips(main,other))showMotion(s.pending)
}
function showMotion(index){
 stopTrail(true)
 const s=playback
 clearTimeout(s.deadline)
 s.pending=null
 if(index!==s.index&&glowReveal(s.players[s.index],s.players[index]))delete s.players[s.index]
 s.index=index
 retainMotionPlayers(s)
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
 const id=axis==='x'?(c==='Suits'?(last.Suits??1):c==='Tops'?t:b):ids[(ids.indexOf(active)-dir+ids.length)%ids.length]
 const key=c==='Suits'?String(id):c==='Tops'?id+'-'+b:t+'-'+id
 const index=motionLooks.findIndex(o=>o.src===key)
 if(index<0){openLook(id,null,true);return}
 s.selection=id
 if(index===s.index){showMotion(index);return}
 beginTrail(id,axis,dir)
 switchMotion(index)
}
function switchMotion(index){
 const s=playback
 if(index===s.index){s.pending=null;playSelected();return}
 s.pending=index
 clearTimeout(s.deadline)
 s.deadline=setTimeout(()=>{
  if(playback!==s||s.pending!==index)return
  stopTrail()
  s.pending=null
  s.selection=null
  retainMotionPlayers(s)
  toast('Video unavailable')
 },15000)
 loadMotionPlayer(s,index)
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
 room.innerHTML=`<div class="stage synced"></div>
 <div class=bar>${btn('back','chevron-left','Back')}${btn('playback','pause','Pause')}${btn('still','layout-grid','Open wardrobe')}</div>
 <div class=actions></div><div class=rail></div>`
 playback={players:[],index,paused:false,pending:null,timer:setInterval(syncMotion,80)}
 const pair=motionLooks[index].src.split('-').map(Number)
 if(pair.length===2&&(index===2||index>=8))playback.selection=pair[1]
 if(pair.length===1)Object.assign(last,{Tops:last.Tops??8,Bottoms:last.Bottoms??10})
 loadMotionPlayer(playback,index)
 showMotion(index)
 playSelected()
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)playback?.players.forEach(v=>v.pause())
 else playSelected()
})
window.addEventListener('pagehide',()=>playback?.players.forEach(v=>v.pause()))
window.addEventListener('pageshow',playSelected)
