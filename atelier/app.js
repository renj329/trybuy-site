const $=s=>document.querySelector(s),home=$('#home'),room=$('#room'),overlay=$('#overlay'),main=$('main'),out=$('output')
const assets=["658ac195e2fbcc1c.webp","9cee0d88d7fb1d70.webp","0f3e9b6e73eee9dd.webp","26c4770fd0613d81.webp","0a5272e9da76c2e4.webp","fd3db4bb942ff82f.webp","005c13ee15a06438.webp","2b5012b77e6a9da8.webp","d7643dcc4d3a7a2e.webp","52cacbe28715752e.webp","c8b6982f082c4f91.webp","eb56a5968a916f1b.webp","ff6747ca822c7202.webp","4e632d84f811f0c1.webp","0c259552c6f003ec.webp","bb53d1ec79bd931c.webp","4a63a3825d026950.webp","b496c10df70ffbf1.webp","7a9f4a495db0d788.webp","36c9d7777045e49a.webp","fcd9bcb50ef36579.webp","41cca0c106fe09cc.webp","5943d7f60209eda9.webp","4d61b8788283b999.webp","3ea1106d957b0b87.webp","c69e45dc9ea63118.webp","1abbca501afcd0ac.webp"]
const pic=k=>k.startsWith('collection/')?k:'a/'+assets.find(x=>x.startsWith(k))
const products=[
['Studio Bomber','658ac',628,'Tops','52cac','Charcoal'],
['Petal Mini','9cee0',890,'Suits',0,'Blush'],
['Satin Halter','0f3e9',560,'Suits',1,'Pistachio'],
['Marina Polo','26c47',420,'Tops',2,'Sky blue'],
['Denim Overshirt','0a527',640,'Tops',3,'Ink'],
['Rose Tie Top','0c259',380,'Tops',4,'Dusty pink'],
['Crochet Mini','4e632',770,'Suits',5,'Ivory'],
['Pleated Trouser','c8b69',520,'Bottoms','36c9d','Black'],
['Everyday Tee','ivory',320,'Tops','ivory','Ivory'],
['Tiered Mini','sky',780,'Suits','sky','Sky blue'],['Tailored Shorts','52cac',390,'Bottoms','52cac','Black']]
const additions=[
 ['Flare Jeans',620,'Indigo'],['Satin Bias Skirt',540,'Cocoa'],['Pleat Trousers',680,'Ivory'],['Wrap Mini',420,'Mocha'],['Wide Jeans',590,'Ice blue'],
 ['Pleated Maxi',650,'Rust'],['Leather Shorts',730,'Black'],['Botanical Midi',560,'Oat'],['Utility Cargo',590,'Olive'],['Fluted Mini',460,'Pearl'],
 ['Bubble Mini',980,'Black'],['Primrose Midi',860,'Butter'],['Linen Duo',1080,'Ivory'],['Ruffle Midi',920,'Mist blue'],['Square Neck Mini',620,'Black'],
 ['Rose Midi',880,'Blush'],['Satin Duo',1190,'Cream'],['Lace Corset Dress',980,'Rose'],['Eyelet Mini',790,'White'],['Drape Slip',890,'Champagne']
]
additions.forEach(([name,price,color],j)=>products.push([name,null,price,j<10?'Bottoms':'Suits',null,color]))
products.forEach((d,i)=>{
 if(i>=8)d[1]='collection/p'+i+'.webp'
 d[4]='collection/m'+(i===10?8:i)+'.webp'
})
const catalog=[0,1,2,3,...additions.map((_,j)=>11+(j%2)*10+Math.floor(j/2)),8,9,4,5,6,7,10]
let saved=JSON.parse(localStorage.tbSaved||'[]'),page='Closet',filter='All',current=8,zoom=0,cam=false,query='',timer,run=0,stream,photo='',size='M',favOnly=false,origin=0,source='',customURL='',front=true
const glyphs={house:'71e9e',search:'52b8d','user-round':'05dd2',camera:'f0cb6','chevron-left':'ab74a',plus:'1bf2a','shopping-bag':'bf061',heart:'af976',share:'6bdb0'}
const cat=['All','Tops','Bottoms','Shoes','Suits','Saved'],icon=n=>glyphs[n]?'<img class=glyph alt="" src="'+glyphs[n]+'.svg">':'<i data-lucide="'+n+'"></i>',icons=()=>lucide.createIcons({attrs:{'aria-hidden':'true'}})
const btn=(act,n,label,cls='round')=>'<button class="'+cls+'" aria-label="'+label+'" data-a="'+act+'">'+icon(n)+'</button>'
const img=k=>'<img alt="" src="'+pic(k)+'">',primary=(a,t)=>'<button class=primary data-a="'+a+'">'+t+'</button>',avatar=()=>photo||products[8][4]
function toast(t){clearTimeout(timer);out.innerText=t;timer=setTimeout(()=>out.innerText='',1900)}
function list(){return (filter==='Suits'||filter==='Bottoms'?choices(filter):catalog).filter(i=>(page==='Profile'||filter==='Saved'?saved.includes(i):filter==='All'||products[i][3]===filter)&&[products[i][0],products[i][3],products[i][5]].join(' ').toLowerCase().includes(query.toLowerCase().trim()))}
function cards(ids){
 if(filter==='Shoes'&&!ids.length)return '<div class=empty><h2>No shoes yet</h2><br>'+primary('add','Add clothing')+'</div>'
 const upload=customURL&&page==='Closet'&&filter==='All'?'<div class=product><button data-a=custom><img src='+customURL+'><b>My item</b><small>Photo preview</small></button></div>':''
 const items=ids.map(i=>{
  const [name,key,price,category,,color]=products[i]
  const added=bag.includes(i)
  return `<div class=product>
   <button data-a="try:${i}">${img(key)}<b>${name}</b><small>${color} · ${category}</small><strong class="price">¥${price}</strong></button>
   ${btn('room:'+i,added?'check':'plus',added?'Remove from fitting room':'Add to fitting room','round '+(added?'dark':''))}
  </div>`
 }).join('')
 return upload+items||'<div class="empty stack"><h2>'+(query?'No matches':'No saved looks yet')+'</h2>'+primary('all','Explore closet')+'</div>'
}
let storeTab='Model'
function savedPage(){let ids=storeTab==='Model'?saved:JSON.parse(localStorage.tbCamera||'[]').filter(i=>saved.includes(i));return `<header>${btn('all','chevron-left','Back')}${btn('login','settings','Account')}</header><div class=saved><div class=row><img src="${avatar()}"><div><h2>Saved Items</h2><small>Your favorite pieces, all in one place.</small></div></div><div class=choice><button class=glass data-a=model>My Model</button><button class=glass data-a=balance>Balance</button></div><div class="between row"><b>Saved items</b><small>Recent first</small></div><div class=tabs>${['Model','Camera'].map(t=>'<button class="'+(t===storeTab?'active':'')+'" data-a="store:'+t+'">'+t+' saves</button>').join('')}</div><div class=saved-grid>${ids.map(i=>'<button aria-label="'+products[i][0]+'" data-a="savedLook:'+i+'"><div class=model>'+model(i,snapshots[i]||{})+'</div></button>').join('')}</div>${!ids.length?primary('all','Explore closet'):'<b>One item. Your own preview.</b><p>Open an item to revisit its preview<br>or continue shopping.</p>'}</div>`}
const categories=['Tops','Bottoms','Suits']

const group=i=>products[i][3]
// Outwear has its own picker, but uses the same upper-body video slot as Top.
const stylingSlots=['Top','Bottom','Outwear','Suit']
function slot(i){
 if(i===0||i===4)return 'Outwear'
 return {Tops:'Top',Bottoms:'Bottom',Suits:'Suit'}[group(i)]
}
function slotItems(c){
 return [...new Set([...bag,...catalog])].filter(i=>slot(i)===c)
}
function slotSelection(c){
 const id=last[{Top:'Tops',Outwear:'Tops',Bottom:'Bottoms',Suit:'Suits'}[c]]
 return id!=null&&slot(id)===c?id:bag.find(i=>slot(i)===c)
}
const bag=JSON.parse(localStorage.tbRoom||'[]').filter(i=>products[i])
const last={}
function choices(c){
  return [...new Set([...bag,...catalog.filter(i=>i>=11),...catalog])].filter(i=>group(i)===c)
}
function target(c){
  return last[c]??bag.find(i=>group(i)===c)??({Tops:8,Bottoms:11,Suits:21})[c]
}
function categoryStep(dir){
  if(roomMode==='styling'&&!playback){
    const next=stylingSlots[(stylingSlots.indexOf(slot(current))+dir+stylingSlots.length)%stylingSlots.length]
    return slotSelection(next)??slotItems(next)[0]
  }
  return target(categories[(categories.indexOf(group(current))+dir+categories.length)%categories.length])
}
function adjacent(dir,axis='y'){
  // A leftward gesture advances the rail. Vertical gestures browse the active tab.
  if(axis==='x')return categoryStep(dir)
  const ids=roomMode==='styling'&&!playback?slotItems(slot(current)):choices(group(current))
  return ids[(ids.indexOf(current)+dir+ids.length)%ids.length]
}
let roomMode='try-on'
function modeButtons(){
  return `<div class="tabs room-modes" role="group" aria-label="Fitting mode">
    <button data-a="mode:try-on">Try-on</button>
    <button data-a="mode:styling">Styling</button>
  </div>`
}
function updateRail(){
  const rail=room.querySelector('.rail')
  last[group(current)]=current
  const modes=room.querySelector('.room-modes')
  if(modes){
    rail.onscroll=null
    rail.classList.remove('more-right')
    modes.dataset.mode=roomMode
    rail.classList.toggle('styling-rail',roomMode==='styling')
    for(const button of modes.children){
      const selected=button.dataset.a==='mode:'+roomMode
      button.classList.toggle('active',selected)
      button.setAttribute('aria-pressed',String(selected))
    }
  }
  const track=document.createElement('div')
  track.className='rail-track'
  rail.replaceChildren(track)
  if(modes&&roomMode==='try-on'){
    const [name,key,,,,color]=products[current]
    track.innerHTML=`<button class="chip item-summary" data-a="details" aria-haspopup="dialog">
      ${img(key)}<span>${name}<small>${color} · ${slot(current)}</small></span>${icon('chevron-right')}
    </button>`
    rail.scrollLeft=0
    return
  }
  if(modes){
    const placeholders={Top:8,Outwear:0}
    track.innerHTML=stylingSlots.map(c=>{
      const id=slotSelection(c)
      const photo=id!=null?img(products[id][1]):c==='Bottom'||c==='Suit'
        ?'<img alt="" src="'+(c==='Bottom'?'2b501':'d7643')+'.png">'
        :img(products[placeholders[c]][1])
      return `<button class="chip" data-a="pick:${c}" aria-haspopup="dialog" aria-pressed="${slot(current)===c}">
        ${photo}<span>${c}<small>${id==null?'Select':products[id][0]}</small></span>${icon('chevron-right')}
      </button>`
    }).join('')
    rail.onscroll=()=>{
      rail.classList.toggle('more-right',rail.scrollWidth-rail.scrollLeft-rail.clientWidth>4)
    }
    alignCategory()
    rail.onscroll()
    return
  }
  track.innerHTML=categories.map(c=>{
    const i=last[c]??bag.find(j=>group(j)===c)
    const thumb=i!=null?img(products[i][1]):c==='Tops'?img('658ac'):'<img alt="" src="'+(c==='Bottoms'?'2b501':'d7643')+'.png">'
    return '<button class=chip aria-pressed="'+(group(current)===c)+'" data-a="pick:'+c+'">'+thumb+'<span>'+c+'<small>'+(i!=null?products[i][0]:'Select')+'</small></span>'+icon('chevron-right')+'</button>'
  }).join('')
  alignCategory()
}
function alignCategory(){
  const rail=room.querySelector('.rail')
  const selected=rail?.querySelector('.chip[aria-pressed=true]')
  if(selected){
    if(rail.classList.contains('styling-rail')){
      const left=selected.previousElementSibling?.offsetLeft??16
      rail.scrollLeft=Math.max(left-16,selected.offsetLeft+selected.offsetWidth+16-rail.clientWidth)
    }else rail.scrollLeft=selected.offsetLeft-(rail.clientWidth-selected.offsetWidth)/2
  }
}
new ResizeObserver(alignCategory).observe(main)
function toggleRoom(i,b){
  const avatar=home.querySelector('.avatar'),add=!bag.includes(i)
  if(add)bag.unshift(i)
  else bag.splice(bag.indexOf(i),1)
  localStorage.tbRoom=JSON.stringify(bag)
  b.classList.toggle('dark',add)
  b.setAttribute('aria-label',add?'Remove from fitting room':'Add to fitting room')
  b.innerHTML=icon(add?'check':'plus')
  icons()
  const land=()=>{
    avatar.dataset.count=bag.length
    avatar.setAttribute('aria-label','Fitting room, '+bag.length+' items')
    pulse(avatar)
  }
  if(!add||reduce.matches)return land()
  const src=b.parentElement.querySelector('img'),r=src.getBoundingClientRect(),a=avatar.getBoundingClientRect()
  const x=r.left+r.width/2,y=r.top+r.height/2,dx=a.left+a.width/2-x,dy=a.top+a.height/2-y
  const ghost=src.cloneNode()
  ghost.className='room-flight'
  Object.assign(ghost.style,{left:x-48+'px',top:y-56+'px'})
  document.body.append(ghost)
  const frames=Array.from({length:31},(_,j)=>{
    const t=j/30
    return {transform:'translate('+dx*t+'px,'+(dy*t-4*Math.min(104,y*.48)*t*(1-t))+'px) rotate('+Math.sin(t*Math.PI)*12+'deg) scale('+(1-.84*t*t)+')',opacity:Math.min(1,(1-t)*6)}
  })
  ghost.animate(frames,{duration:560,easing:'cubic-bezier(.22,.48,.42,1)'}).finished.then(()=>{ghost.remove();land()})
}
function picker(c){
  sheet(`<div class=picker><header>${btn('close','chevron-left','Back')}<label class=field>${icon('search')}<input type=search placeholder="Search for items"></label>${btn('add','plus','Add clothing')}</header><div class=grid></div></div>`)
  const input=$('.picker input')
  input.setAttribute('aria-label','Search for items')
  const idsForSlot=stylingSlots.includes(c)?slotItems(c):choices(c)
  const grid=$('.picker .grid')
  const update=()=>{
    const query=input.value.trim().toLowerCase()
    const ids=idsForSlot.filter(i=>[products[i][0],products[i][5]].join(' ').toLowerCase().includes(query))
    input.closest('article').scrollTop=0
    grid.innerHTML=ids.map(i=>'<div class=product><button aria-pressed="'+(i===current)+'" data-a="wear:'+i+'">'+img(products[i][1])+'<b>'+products[i][0]+'</b><small>¥'+products[i][2]+'</small></button></div>').join('')||'<div class=empty>No matches</div>'
  }
  input.oninput=update
  update()
}
function closet(){
 return `<header><h1>Try <img src="bef2c.svg" alt="&"> Buy</h1></header>
 <label class="field closet-search">${icon('search')}<input aria-label="Search for clothing" placeholder="Search for clothing" type="search" autocomplete="off"></label>
 <div class="tabs categories">${cat.map(c=>`<button class="${filter===c?'active':''}" aria-pressed="${filter===c}" data-a="filter:${c}">${c}</button>`).join('')}
 <button data-a="motion" class="row">${icon('play')}Motion</button></div>
 <div class=grid>${cards(list())}</div>`
}
function render(scroll=0){
 warmEntry();endPlayback();home.hidden=false;room.hidden=true;stop()
 const profile=page==='Profile'
 home.innerHTML=`<div class="scroll ${profile?'':'closet'}">${profile?savedPage():closet()}</div>
 <div class="dock row"><nav>
 ${btn('page:Closet','house','Closet',profile?'':'on')}
 ${btn('camera','camera','Camera','')}
 ${btn('page:Profile','user-round','Profile',profile?'on':'')}
 </nav><button class=avatar data-count="${bag.length}" data-a=resume aria-label="Fitting room" style="background-image:url(${avatar()})"></button></div>`
 home.querySelector('nav .on').insertAdjacentHTML('afterbegin','<span class=selection></span>')
 icons()
 $('.scroll').scrollTop=scroll
 if(profile)return
 const field=home.querySelector('input[type=search]')
 field.value=query
 field.oninput=()=>{
  query=field.value
  home.querySelector('.grid').innerHTML=cards(list())
  icons()
 }
 const active=home.querySelector('.categories .active')
 if(active)home.querySelector('.categories').scrollLeft=Math.max(0,active.offsetLeft-130)
}
let cameraRequest=0
function stop(){
 ++cameraRequest
 endRecording()
 const control=room.querySelector('.recording')
 if(control){control.outerHTML=recordControl();icons()}
 stream?.getTracks().forEach(t=>t.stop())
 stream=null
 const video=room.querySelector('video.photo')
 if(video)video.srcObject=null
}
// Model sheet registration: width, waist, sole, left wrist, right wrist.
const anchors={
 7:[384,411,985,87,305],11:[298,401,969,45,250],12:[298,401,969,46,250],
 13:[298,402,969,45,250],14:[298,401,969,45,251],15:[298,401,969,45,250],
 16:[323,413,980,54,273],17:[287,419,980,31,244],18:[300,414,980,43,258],
 19:[298,418,980,42,259],20:[302,418,980,41,258]
}
// Follow each hem and both cuffs, leaving the lower garment and hands visible.
const hems={
 3:'M0 0H384V440H314Q307 419 293 419L282 421L275 402Q210 415 130 408L112 436L101 506Q85 501 72 507H0Z',
 0:'M0 0H384V440H311Q304 418 287 419L274 434L225 440V412L172 415L169 437L119 433L103 501Q86 494 69 502H0Z',
 4:'M0 0H384V450H324Q310 423 290 430L249 494Q211 517 110 492L99 532Q84 526 64 534H0Z',
 5:'M0 0H384V450H324Q310 423 290 430L284 426Q200 452 125 436L113 455L96 529Q84 523 64 530H0Z'
}
const snapshots=JSON.parse(localStorage.tbPairs||'{}')
function outfit(i,state=last){
 if(group(i)==='Suits')return {Suits:i}
 return {Tops:group(i)==='Tops'?i:state.Tops??8,Bottoms:group(i)==='Bottoms'?i:state.Bottoms??10}
}
function lookHash(i){
 const pair=outfit(i)
 return '#look-'+i+(pair.Suits!=null?'':'-'+(group(i)==='Tops'?pair.Bottoms:pair.Tops))
}
function layers(i,state){
 const {Tops:t,Bottoms:b}=outfit(i,state)
 if(t==null||t===8||b===10)return null
 const [w,waist,sole,left,right]=anchors[b],long=t===4||t===5
 const sx=((long?310:302)-85)/(right-left),sy=((long?1003:985)-(long?405:401))/(sole-waist)
 return [[b,85-left*sx,(long?405:401)-waist*sy,w*sx,1024*sy],[t,0,0,384,1024,hems[t]]]
}
function model(i,state=last){
 const pair=layers(i,state),look=outfit(i,state)
 if(pair)i=look.Tops
 else i=look.Suits??(look.Tops===8?look.Bottoms:look.Tops)
 const [top,end]=i<11?(i===1||i===2||i===9?[42,998]:[4,5,6].includes(i)?[39,1003]:[45,985]):
   [[69,969],[63,980],[57,968],[50,978]][Math.floor((i-11)/5)]
 const scale=94.5/(end-top)
 const style='--figure-top:'+(1.75-top*scale)+'%;--figure-height:'+1024*scale+'%'
 if(!pair)return '<img alt="" style="'+style+'" src="'+products[i][4]+'">'
 return '<svg class="outfit" viewBox="0 0 384 1024" style="'+style+'" aria-hidden="true">'+pair.map(([id,x,y,w,h,path])=>
  `<image href="${products[id][4]}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none" ${path?`style="clip-path:path('${path}')"`:''}/>`).join('')+'</svg>'
}
function closeSheet(){overlay.hidden=true;overlay.innerHTML='';home.inert=room.inert=false}
function sheet(body){home.inert=room.inert=true;overlay.innerHTML='<article><button aria-label="Close" data-a=close class=handle></button><div class=stack>'+body+'</div></article>';overlay.hidden=false;icons()}
function likeControl(){
 return `<button class="${saved.includes(current)?'liked':''}" data-a="Save"><span class=round>${saved.includes(current)?'<i data-lucide=heart></i>':icon('heart')}</span>${saved.includes(current)?'Liked':'Like'}</button>`
}
function refreshActions(){
 const bar=room.querySelector('.actions')
 // Keep the live thumbnail mounted when the selected garment or its Like state changes.
 if(!playback)bar.querySelector('[data-a="Save"]').outerHTML=likeControl()
 else bar.innerHTML=actions()
}
function actions(){
 if(!playback)return `<button data-a="Buy"><span class=round>${icon('shopping-bag')}</span>Buy</button>
 ${likeControl()}
 ${cam?recordControl():saveControl()}
 ${musicControl()}`
 return ['Buy','Save','Share'].map((s,i)=>`<button data-a="${s}" class="${i===1&&saved.includes(current)?'liked':''}"><span class=round>${i===1&&saved.includes(current)?'<i data-lucide=heart></i>':icon(['shopping-bag','heart','share'][i])}</span>${i===1&&saved.includes(current)?'Saved':s}</button>`).join('')}
// The catalog clips are silent. A local track plays only in the fitting room.
const soundtrack=new Audio()
soundtrack.loop=true
function musicControl(){
 const playing=!soundtrack.paused
 return `<button class="round room-music" data-a="music" aria-label="${playing?'Pause music':soundtrack.src?'Resume music':'Choose music'}" aria-pressed="${playing}">${icon('music')}${soundtrack.src&&!playing?'<span class="muted-slash"></span>':''}</button>`
}
function syncMusic(){
 const button=room.querySelector('.room-music')
 if(button){button.outerHTML=musicControl();icons()}
}
soundtrack.onplay=soundtrack.onpause=syncMusic
function clearMusic(){
 soundtrack.pause()
 if(soundtrack.src){URL.revokeObjectURL(soundtrack.src);soundtrack.removeAttribute('src')}
}
function toggleMusic(){
 if(!soundtrack.paused)return soundtrack.pause()
 const play=()=>soundtrack.play().catch(err=>{
  if(err.name==='AbortError')return
  clearMusic();syncMusic();toast('Could not play audio')
 })
 if(soundtrack.src)return play()
 const picker=document.createElement('input')
 picker.type='file'
 picker.accept='audio/*'
 picker.onchange=()=>{
  if(!picker.files[0]||room.hidden||playback)return
  soundtrack.src=URL.createObjectURL(picker.files[0])
  play()
 }
 picker.click()
}
let saving=null
function saveControl(){
 if(!saving)return '<button data-a="saveLook"><span class=round>'+icon('download')+'</span>Save</button>'
 return `<button class="saving" data-a="saveLook" aria-label="Cancel video download">
   <span class="save-ring" style="--progress:${saving.percent}%"><span style="background-image:url(${saving.avatar})"></span></span>
   <span role="status">${saving.percent}%</span></button>`
}
function renderSave(){
 const button=room.querySelector('[data-a="saveLook"]')
 if(button){button.outerHTML=saveControl();icons()}
}
function cancelSaving(){
 if(!saving)return
 clearTimeout(saving.timer)
 saving.request.abort()
 saving=null
 renderSave()
}
function saveLook(){
 if(saving)return cancelSaving()
 const key=videoKey(current)
 if(!availableLooks.has(key))return download().catch(()=>toast('Could not save image'))
 const link=document.createElement('a')
 link.download='TryBuy-'+products[current][0]+'.mp4'
 const url='looks/'+key+'.mp4'
 if(location.protocol==='file:'){link.href=url;link.click();return}
 const request=new XMLHttpRequest()
 const task=saving={request,avatar:products[current][4],percent:0}
 renderSave()
 function progress(n){
  if(task!==saving)return
  task.percent=n
  const ring=room.querySelector('.save-ring')
  if(!ring)return
  ring.style.setProperty('--progress',n+'%')
  ring.nextElementSibling.textContent=n+'%'
 }
 function finish(message){
  if(task!==saving)return
  saving=null
  renderSave()
  toast(message)
 }
 request.open('GET',url)
 request.responseType='blob'
 request.timeout=120000
 request.onprogress=e=>{
  if(e.lengthComputable&&e.total)progress(Math.min(99,Math.floor(100*e.loaded/e.total)))
 }
 request.onerror=request.ontimeout=()=>finish('Could not download video')
 request.onload=()=>{
  if(task!==saving)return
  if(request.status!==200||!request.response?.size)return finish('Could not download video')
  progress(100)
  link.href=URL.createObjectURL(request.response)
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),60000)
  task.timer=setTimeout(()=>finish('Video downloaded'),650)
 }
 request.send()
}
// Both product entry points resolve to the same clip and clock.
const availableLooks=new Set(motionLooks.map(o=>o.src))

function videoKey(i){
 const {Tops,Bottoms,Suits}=outfit(i)
 return Suits!=null?String(Suits):Tops+'-'+Bottoms
}
// Release detached decoders after swipe animations or page changes.
new MutationObserver(records=>{
 for(const record of records)for(const el of record.removedNodes){
  if(el.nodeType!==1||el.isConnected)continue
  for(const v of el.matches('video')?[el]:el.querySelectorAll('video[src]')){
   if(v.isConnected||!v.hasAttribute('src'))continue
   v.onerror=v.onloadedmetadata=v.onseeked=v.onplaying=v.ontimeupdate=null
   v.pause();v.removeAttribute('src');v.load()
  }
 }
}).observe(room,{childList:true,subtree:true})
// Stream only the requested look. The browser handles byte ranges and caching.
function attachClip(node,i,key=videoKey(i),prepared=null,leader=null){
 if(!availableLooks.has(key)||cam)return
 const v=prepared||document.createElement('video')
 v.muted=true
 v.defaultMuted=true
 v.playsInline=true
 v.loop=true
 v.preload='auto'
 v.className='try-video'
 v.setAttribute('aria-hidden','true')
 node.append(v)
 markFrame(v)
 function align(){
   if(!v.isConnected||v.seeking||v.readyState<2||v.paused)return
   if(!node.classList.contains('dressing'))node.classList.add('playing')
 }
 v.onerror=()=>{node.classList.remove('playing');v.remove()}
 v.onloadedmetadata=()=>{
   if(!v.isConnected||!Number.isFinite(v.duration)||!v.duration)return
   if(leader?.isConnected&&leader.duration){
    v.currentTime=(leader.currentTime/leader.duration%1)*v.duration
   }
   leader=null
   v.play().catch(()=>{if(v.isConnected)node.classList.remove('playing')})
 }
 v.onseeked=v.onplaying=align
 if(!prepared)v.src='looks/'+key+'.mp4'
 else if(v.readyState>=1)v.onloadedmetadata()
 return v
}

function fit(i,rect,reuse){room.classList.add('shelf-dragging');cancelLook();finishDress?.();finishEntry?.();endPlayback();let token=++run;current=i;for(const j of [adjacent(1),adjacent(-1),adjacent(1,'x'),adjacent(-1,'x')]){const pre=new Image();pre.src=products[j][4]}size='M';closeSheet();home.hidden=true;room.hidden=false;let d=products[i];room.innerHTML=`<div class=stage><div class="model ${['','upper','lower'][zoom]}">${rect?.shared?"":model(i)}</div></div><div class=bar>${btn('back','chevron-left','Back')}${btn('camera','camera','Camera')}</div><div class=actions>${actions()}</div><div class="zoom glass">${['Full','Upper','Lower'].map((v,j)=>'<button data-a="zoom:'+j+'" class="'+(j===zoom?'on':'')+'">'+v+'</button>').join('')}</div>${modeButtons()}<div class=rail></div>`;updateRail();icons()
if(rect&&!rect.shared&&!reduce.matches)room.querySelector('.model').animate([{opacity:0},{opacity:1}],{duration:200})
mountShelf(roomMode==='try-on')
if(cam)cameraView()
else if(rect?.shared)dressEntry(room.querySelector(".stage .model"),i)
else if(reuse)room.querySelector('.stage .model').replaceWith(reuse)
else attachClip(room.querySelector('.stage .model'),i)
}
// The selfie prototype previews camera frames without storing footage.
let recordingSince=null,recordTimer,cancelRecordPreview
function startRecordPreview(video){
 const canvas=room.querySelector('.record-face')
 const ctx=canvas.getContext('2d')
 canvas.style.transform=video.style.transform
 const useVideoFrames=typeof video.requestVideoFrameCallback==='function'
 let frame
 function draw(){
  const w=video.videoWidth,h=video.videoHeight,side=Math.min(w,h)
  if(side&&video.readyState>=2){
   ctx.drawImage(video,(w-side)/2,(h-side)/2,side,side,0,0,canvas.width,canvas.height)
  }
  frame=useVideoFrames?video.requestVideoFrameCallback(draw):requestAnimationFrame(draw)
 }
 cancelRecordPreview=()=>{
  if(useVideoFrames)video.cancelVideoFrameCallback(frame)
  else cancelAnimationFrame(frame)
 }
 draw()
}
function elapsed(){
 const total=Math.floor((performance.now()-recordingSince)/1000)
 return [Math.floor(total/60),total%60].map(n=>String(n).padStart(2,'0')).join(':')
}
function recordControl(){
 if(recordingSince===null)return `<button data-a="record" class="record"><span class=round>${icon('video')}</span>Record</button>`
 return `<button data-a="record" aria-label="Stop recording" class="record recording">
 <span class="record-avatar"><canvas class="record-face" width="108" height="108" aria-hidden="true"></canvas><span class="stop-mark"></span></span>
 <span class="record-time" role="timer">${elapsed()}</span></button>`
}
function endRecording(){
 cancelRecordPreview?.()
 cancelRecordPreview=null
 clearInterval(recordTimer)
 recordingSince=null
}
function toggleRecording(){
 const video=room.querySelector('video.photo[data-state="live"]')
 if(!cam||!video)return
 if(recordingSince!==null)endRecording()
 else{
  recordingSince=performance.now()
  recordTimer=setInterval(()=>{
   const time=room.querySelector('.record-time')
   if(time&&time.textContent!==elapsed())time.textContent=elapsed()
  },250)
 }
 room.querySelector('.record').outerHTML=recordControl()
 if(recordingSince!==null)startRecordPreview(video)
 icons()
}
// Both entrances share one garment list and selection.
function mountShelf(expanded){
 const ids=[...new Set([current,...bag,...catalog])]
 room.insertAdjacentHTML('beforeend',`
 <button data-a="expand" class="shelf-expand" aria-label="Show garments"></button>
 <div class="camera-shelf" role="region" aria-label="Garments">
  <button class="shelf-grip" data-a="collapse" aria-label="Collapse garments"></button>
  <div class="shelf-items">${ids.map(i=>{
   const [name,key]=products[i]
   return `<div class="shelf-piece">
    <button data-a="selectPiece:${i}" aria-pressed="${current===i}">
     <span class="shelf-image">${img(key)}<span class="shelf-tick">${icon('check')}</span></span>
     <b>${name}</b>
    </button>
    <button class="shelf-details" aria-label="Details for ${name}" data-a="pieceDetails:${i}">Details ${icon('chevron-right')}</button>
   </div>`
  }).join('')}</div>
 </div>`)
 icons()
 settleShelf(expanded,true)
 // Measure the final stage before the entry animation targets the garment.
 void room.offsetHeight
 room.classList.remove('shelf-dragging')
}
function selectPiece(i){
 if(i===current)return
 if(!cam){
  swapLook(i,'x',1)
  scatterFabric(i,'x',1)
  return
 }
 current=i
 size='M'
 syncShelf()
 refreshActions()
 updateRail()
 icons()
 history.replaceState({},'',lookHash(i))
}
function syncShelf(){
 const shelf=room.querySelector('.camera-shelf')
 if(!shelf)return
 shelf.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false')
 shelf.querySelector('[data-a="selectPiece:'+current+'"]').setAttribute('aria-pressed','true')
 if(!shelf.inert)revealSelected(shelf,true)
}
function revealSelected(shelf,animate){
 const chosen=shelf.querySelector('[aria-pressed=true]')
 const items=shelf.querySelector('.shelf-items')
 const left=chosen.offsetLeft-18,right=chosen.offsetLeft+chosen.offsetWidth+18-items.clientWidth
 const target=Math.max(right,Math.min(left,items.scrollLeft))
 items.scrollTo({left:target,behavior:animate&&!reduce.matches?'smooth':'instant'})
}
function settleShelf(expanded,initial=false){
 const shelf=room.querySelector('.camera-shelf')
 if(!shelf)return
 if(!initial)room.classList.remove('shelf-dragging')
 room.style.setProperty('--open',expanded?1:0)
 shelf.inert=!expanded
 if(expanded)revealSelected(shelf,false)
 for(const c of room.querySelectorAll('.rail,.room-modes,.shelf-expand'))c.inert=expanded
}
function dragShelf(g,dy){
 const shelf=room.querySelector('.camera-shelf')
 if(!shelf)return
 if(g.progress==null){
  const bounds=shelf.getBoundingClientRect()
  g.distance=bounds.height+parseFloat(getComputedStyle(shelf).bottom)+32
  g.progress=1-new DOMMatrixReadOnly(getComputedStyle(shelf).transform).m42/g.distance
  room.classList.add('shelf-dragging')
 }
 room.style.setProperty('--open',Math.min(1,Math.max(0,g.progress-dy/g.distance)))
}
function cameraView(){
 stop()
 room.insertAdjacentHTML('afterbegin',`
  <video class="photo" aria-label="Front camera preview" autoplay muted playsinline></video>
  <div class="camera-status" role="status"><span></span>
    <button class="glass" data-a="live" hidden>Try again</button>
  </div>`)
 room.querySelector('.stage').hidden=true
 room.querySelector('.zoom').hidden=true
 room.querySelector('.bar').innerHTML=btn('back','chevron-left','Back')+btn('camera','shirt','Fitting room')+btn('add','plus','Add clothing')
 icons()
 live()
}
function cameraMessage(message,retry=false){
 const status=room.querySelector('.camera-status')
 status.hidden=!message
 status.querySelector('span').textContent=message
 status.querySelector('button').hidden=!retry
}
async function live(){
 const video=room.querySelector('video.photo')
 if(!video||!cam||room.hidden||stream||video.dataset.state==='pending')return
 if(document.hidden){video.dataset.state='paused';return}
 const request=++cameraRequest
 const currentView=()=>request===cameraRequest&&video.isConnected&&cam&&!room.hidden
 function failed(message){
  if(!currentView())return
  stop()
  video.dataset.state='error'
  cameraMessage(message,true)
 }
 video.dataset.state='pending'
 cameraMessage('Starting camera…')
 if(!navigator.mediaDevices?.getUserMedia)return failed('Open this page in a browser with camera access.')
 try{
  const source=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:false})
  if(!currentView()){
   source.getTracks().forEach(track=>track.stop())
   return
  }
  stream=source
  const track=source.getVideoTracks()[0]
  if(!track||track.readyState==='ended')return failed('Camera disconnected.')
  track.onended=()=>failed('Camera disconnected.')
  video.muted=true
  video.playsInline=true
  video.style.transform=track.getSettings?.().facingMode==='environment'?'none':'scaleX(-1)'
  video.srcObject=source
  await video.play()
  if(!currentView())return
  video.dataset.state='live'
  cameraMessage('')
 }catch(error){
  failed(error.name==='NotAllowedError'
   ?'Allow camera access in your browser settings, then try again.'
   :error.name==='NotFoundError'?'No camera found.':'Camera unavailable. Check if another app is using it.')
 }
}
function suspendCamera(){
 soundtrack.pause()
 const video=room.querySelector('video.photo')
 if(!cam||room.hidden||!video||video.dataset.state==='error')return
 video.dataset.state='paused'
 stop()
}
function resumeCamera(){
 if(!document.hidden&&room.querySelector('video.photo[data-state="paused"]'))live()
}
window.addEventListener('pagehide',suspendCamera)
window.addEventListener('pageshow',resumeCamera)
document.addEventListener('visibilitychange',()=>document.hidden?suspendCamera():resumeCamera())
function save(i){if(saved.includes(i))delete snapshots[i];else snapshots[i]=outfit(i);localStorage.tbPairs=JSON.stringify(snapshots);saved=saved.includes(i)?saved.filter(x=>x!==i):[i,...saved];localStorage.tbSaved=JSON.stringify(saved);toast(saved.includes(i)?'Saved to profile':'Removed from saved');if(!room.hidden){refreshActions();icons();pulse($('[data-a=Save] .round'))}
else if(page==='Profile'||filter==='Saved')render($('.scroll').scrollTop)
}
function details(){let [n,k,p,c,v,color]=products[current];sheet(`<img class=hero src="${pic(k)}"><div class="row between"><h2>${n}</h2><b>¥${p}</b>${!cam&&compactFX.matches?btn('roomEffects','sparkles','Effects'):''}${btn('Share','share','Share look')}</div><p>${color} · ${c}</p><div class=choice>${['XS','S','M','L','XL'].map(s=>'<button class="'+(size===s?'dark':'glass')+'" data-a="size:'+s+'">'+s+'</button>').join('')}</div>${primary('order','Buy Now')}`)}
function row(a,ic,t,s=''){return `<button class="sheetrow glass row" data-a="${a}">${icon(ic)}<b>${t}<small>${s}</small></b>${icon('chevron-right')}</button>`}
function buy(){const [n,k]=products[current];sheet(`<div class="purchase stack"><img class=hero src="${pic(k)}"><div class="row between"><div><b>${n}</b><small>Price at retailer</small></div><button data-a=details>Details ›</button></div>${primary('details','Buy Now')}</div>`)}
function share(){sheet('<div class="sharing stack"><div class=portrait><div class=model>'+model(current)+'</div></div><div class="row" style="justify-content:center"><div style="text-align:center">'+btn('download','download','Download look')+'<small>'+('Save image')+'</small></div><div style="text-align:center">'+btn('send','share','Share look')+'<small>Share</small></div></div></div>')}
async function download(){const canvas=document.createElement('canvas');canvas.width=900;canvas.height=1350;let ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,900,1350)
 const look=outfit(current),single=look.Suits??(look.Tops===8?look.Bottoms:look.Tops)
 const pieces=layers(current)||[[single]]
 ctx.save();ctx.translate(450,20);ctx.scale(1220/1024,1220/1024);ctx.translate(-192,0)
 for(const [id,x,y,w,h,path] of pieces){
   const im=new Image();im.src=products[id][4];await im.decode()
   if(path)ctx.clip(new Path2D(path))
   ctx.drawImage(im,x??(384-im.width)/2,y??0,w??im.width,h??1024)
 }
 ctx.restore();ctx.fillStyle='#191d17';ctx.font='bold 34px DM';ctx.textAlign='center';ctx.fillText('Try & Buy   /   '+products[current][0],450,1300);let a=document.createElement('a');a.href=canvas.toDataURL('image/jpeg',.94);a.download='TryBuy-look.jpg';a.click()}

function login(){if(localStorage.tbUser)return sheet('<h2>My account</h2>'+row('model','user','My model')+primary('logout','Sign out'));sheet(`<div class=account>${btn('close','chevron-left','Back')}<div class=form><img src=login-logo.png alt="Try & Buy"><p id=hint>See how it looks on you.</p><label class=field><input id=email type=email placeholder="Email address"></label><label class=field><input id=code inputmode=numeric maxlength=6 placeholder="Verification code"><button data-a=get>Get code</button></label><button class=primary disabled data-a=verify>Continue with email</button><small>or</small><button class="row glass social" data-a=demo><img src=login-google.png>Continue with Google</button><button class="row glass social" data-a=demo><img src=login-apple.png>Continue with Apple</button><p>By signing in, you agree to the Terms of Use and Privacy Policy.</p></div></div>`);let valid=()=>{$('[data-a=verify]').disabled=!$('#email').value||!$('#email').validity.valid||!/^\d{6}$/.test($('#code').value)};$('#code').oninput=$('#email').oninput=valid}
function profile(){sheet('<h2>My model</h2><div class=portrait><div class=model>'+model(current)+'</div></div>'+row('upload','image','Choose profile photo','Local preview only')+primary('measure','Model preferences'))}
let uploading=false
$('#upload').onchange=e=>{let file=e.target.files[0];if(!file)return;let url=URL.createObjectURL(file);if(uploading){sheet('<h2>Clothing preview</h2><img class=hero src="'+url+'">'+primary('import','Add to closet'));source=url}else{photo=url;render();profile()}e.target.value=''}
// Animate the live fitting room from the product's actual on-screen bounds.
let entryCard=null,finishEntry=null
// Only the visible garment travels. Remove the connected studio backdrop
// from opaque thumbnails without keying out white details inside the garment.
function garmentLayer(img){
 const layer=document.createElement('canvas')
 const ratio=Math.min(1,480/Math.max(img.naturalWidth,img.naturalHeight))
 const w=layer.width=Math.round(img.naturalWidth*ratio),h=layer.height=Math.round(img.naturalHeight*ratio)
 if(!w||!h)return img.cloneNode()
 const ctx=layer.getContext('2d')
 ctx.drawImage(img,0,0,w,h)
 let frame
 try{frame=ctx.getImageData(0,0,w,h)}catch{return img.cloneNode()}
 const px=frame.data
 if(!px[3])return measureGarment(layer,px)
 const queue=new Uint32Array(w*h)
 let count=0
 function visit(n){
   const p=n*4
   if(!px[p+3]||Math.min(px[p],px[p+1],px[p+2])<225)return
   if(Math.max(Math.abs(px[p]-px[0]),Math.abs(px[p+1]-px[1]),Math.abs(px[p+2]-px[2]))>9)return
   px[p+3]=0
   queue[count++]=n
 }
 for(let y=0;y<h;y++){visit(y*w);visit(y*w+w-1)}
 for(let k=0;k<count;k++){
   const n=queue[k]
   if(n%w)visit(n-1)
   if(n%w<w-1)visit(n+1)
   if(n>=w)visit(n-w)
   if(n<w*(h-1))visit(n+w)
 }
 ctx.putImageData(frame,0,0)
 return measureGarment(layer,px)
}
// Exclude transparent margins and contain letterboxing from the flying silhouette.
function measureGarment(layer,px){
 const {width:w,height:h}=layer
 let left=w,right=0,top=h,bottom=0
 for(let y=0;y<h;y++){
   for(let x=0;x<w;x++){
     if(px[4*(y*w+x)+3]<=65)continue
     left=Math.min(left,x);right=Math.max(right,x+1)
     top=Math.min(top,y);bottom=y+1
   }
 }
 if(right>left&&bottom>top)layer.bounds={left,right,top,bottom}
 return layer
}
// Worn left, top, right, hem by product ID in the 120×213 reference frame
// at 320 ms. Include sleeves and distinguish mini, midi and full lengths.
const wornBounds=[
 [31,37,92,106],[34,38,88,119],[40,32,81,119],[35,37,89,107],
 [33,35,90,108],[35,40,88,108],[38,34,84,119],[38,84,83,204],
 [36,38,86,84],[36,33,86,117],[38,82,82,121],[39,79,84,204],
 [35,80,84,175],[38,85,84,194],[40,84,83,119],[39,82,86,204],
 [31,81,90,189],[39,81,83,118],[37,84,85,173],[39,84,84,201],
 [36,86,86,123],[33,37,91,124],[33,40,90,170],[33,37,88,171],
 [37,39,89,172],[35,37,88,121],[31,40,86,171],[30,40,89,191],
 [26,48,91,141],[36,38,87,127],[36,37,85,172]
]
// Waistband width as a fraction of each flat-lay's widest point. A flared
// hem alone is a poor guide to how far to open the garment at the waist.
const waistFraction={7:.66,10:.65,11:.57,12:.65,13:.59,14:.69,15:.56,16:.47,17:.61,18:.58,19:.65,20:.52}
function garmentFit(ghost,r,video,id){
 const [left,top,right,hem]=wornBounds[id]
 const b=ghost.bounds
 const unit=Math.min(r.width/ghost.width,r.height/ghost.height)
 const cx=r.width/2+(b?(b.left+b.right-ghost.width)*unit/2:0)
 const cy=r.height/2+(b?(b.top+b.bottom-ghost.height)*unit/2:0)
 const w=b?(b.right-b.left)*unit:r.width
 const h=b?(b.bottom-b.top)*unit:r.height
 // Match the video while still visible, before the last few percent fade out.
 const waist=waistFraction[id]
 const targetWidth=waist?Math.min((right-left)*1.10,Math.max(right-left,31/waist)):right-left
 const width=Math.max(1,targetWidth*video.width/120/w*(group(id)==='Tops'?1.10:1.04))
 const height=Math.max(1,(hem-top)*video.height/213/h*1.04)
 // The base model is still centered when the cutout begins fading.
 const x=video.left+video.width*.51-r.left-cx
 const y=video.top+video.height*(top+hem)/426-r.top-cy
 return {cx,cy,width,height,x,y}
}
function cardTransition(card,back=false){
 const img=card.querySelector('img')
 const box=main.getBoundingClientRect()
 const r=img.getBoundingClientRect()
 if(reduce.matches||!r.width||r.bottom<=box.top||r.top>=box.bottom)return false
 const ghost=garmentLayer(img)
 const style=getComputedStyle(img)
 ghost.className='fly'
 Object.assign(ghost.style,{left:r.left-box.left+'px',top:r.top-box.top+'px',width:r.width+'px',height:r.height+'px',clipPath:style.clipPath,filter:style.filter,objectFit:style.objectFit,objectPosition:style.objectPosition})
 main.append(ghost)
 img.style.visibility='hidden'
 home.inert=true
 const groupName=group(entryCard.id)
 const anchor={Tops:.345,Bottoms:.615,Suits:.475}[groupName]
 const scale=Math.min(1.5,box.width*(groupName==='Suits'?.54:.39)/r.width)
 const dx=box.left+box.width/2-r.left-r.width/2
 const dy=box.top+box.height*anchor-r.top-r.height/2
 const animations=[]
 function animate(el,frames,duration,delay=0,easing='cubic-bezier(.23,.82,.23,1)'){
   animations.push(el.animate(frames,{duration,delay,fill:'both',easing}))
 }
 const start={transform:'translate3d(0,0,0) scale(1)'}
 const end={transform:'translate3d('+dx+'px,'+dy+'px,0) scale('+scale+')'}
 const show=[{opacity:0},{opacity:1}],hide=show.slice().reverse()
 if(back){
   animate(ghost,[end,start],330,0,'cubic-bezier(.24,.72,.24,1)')
   animate(ghost,show,115,0,'ease-in-out')
 }else{
   // Match the garment to the live video's proportions, including short hems.
   const video=room.querySelector('.try-video').getBoundingClientRect()
   const {cx,cy,width,height,x,y}=garmentFit(ghost,r,video,entryCard.id)
   ghost.style.mixBlendMode='normal'
   ghost.style.transformOrigin=cx+'px '+cy+'px'
   animate(ghost,[{translate:'0px 0px'},{translate:x+'px '+y+'px'}],280,0,'cubic-bezier(.23,.1,.25,1)')
   animate(ghost,[{scale:'1 1'},{scale:width+' '+height}],350,0,'cubic-bezier(.24,.12,.32,1)')
   // Finish fading while the garment is still expanding, independent of buffering.
   scatterFabric(entryCard.id,'y',-1,150)
   animate(ghost,hide,140,210,'cubic-bezier(.4,0,.4,1)')
 }
 if(back){
   animate(home,show,155,165)
   animate(room,hide,155,0,'ease-in-out')
 }
 const finish=()=>{
   if(finishEntry!==finish)return
   finishEntry=null
   animations.forEach(a=>a.cancel())
   ghost.remove()
   img.style.visibility=''
   home.classList.remove('behind-room')
   home.inert=false
   if(back){
     endPlayback()
     room.hidden=true
     home.querySelectorAll('.product').forEach(item=>item.style.animation='none')
     home.hidden=false
     home.querySelector('.scroll').scrollTop=origin
     room.inert=false
     card.focus({preventScroll:true})
     entryCard=null
   }
 }
 finishEntry=finish
 const exit=back?animations[0]:animations.at(-1)
 exit.finished.then(finish,finish)
 return true
}
function fromCard(i,card){
 finishEntry?.()
 roomMode='try-on'
 entryCard={id:i,card}
 home.classList.add('behind-room')
 // Keep the old layout only for measuring the cutout, never for a painted frame.
 openLook(i,{shared:true})
 if(!cam)cardTransition(card)
 home.classList.remove('behind-room')
}
function openLook(i,r,keep=false,reuse){if(!home.hidden){origin=$('.scroll').scrollTop;history.pushState({},'',lookHash(i))}else history.replaceState({},'',lookHash(i));if(!keep)zoom=0;fit(i,r,reuse)}
function leave(){cancelSaving();clearMusic();room.querySelector(".swipe-dust")?.remove();warmEntry();cancelLook();finishDress?.();finishEntry?.();clearTimeout(timer);out.innerText="";closeSheet();run++;cam=false;stop();history.replaceState({},'',location.pathname+location.search)
 if(entryCard&&entryCard.id===current&&entryCard.card.isConnected&&!room.hidden&&!reduce.matches&&filter!=='Saved'&&!room.querySelector('.photo')){
   home.classList.add('behind-room')
   home.querySelector('.scroll').scrollTop=origin
   room.inert=true
   if(cardTransition(entryCard.card,true))return
   room.inert=false
   home.classList.remove('behind-room')
 }
 entryCard=null
 render(origin)
}
window.onpopstate=leave
function changePage(next){
 const from=home.querySelector('nav .selection')?.getBoundingClientRect()
 page=next
 filter='All'
 query=''
 render()
 const active=home.querySelector('nav .on')
 const pill=active.querySelector('.selection')
 if(!from||reduce.matches)return
 const dx=from.left-pill.getBoundingClientRect().left
 if(Math.abs(dx)>1) pill.animate([
   {transform:'translateX('+dx+'px)'},
   {transform:'translateX('+dx*.45+'px) scale(1.18,1.16)',offset:.32},
   {transform:'translateX('+(-Math.sign(dx)*3)+'px) scale(.96,1.08)',offset:.7},
   {transform:'none'}
 ],{duration:365,easing:'cubic-bezier(.3,.65,.34,1)'})
 active.querySelector('img').animate([{transform:'scale(.88)'},{transform:'scale(1.18)',offset:.52},{transform:'none'}],{duration:315,easing:'ease-out'})
}
document.onclick=async e=>{if(e.target===overlay)return dismiss();let b=e.target.closest('[data-a]');if(!b)return;finishEntry?.();let [a,v]=b.dataset.a.split(':'),i=+v,d=products[current];switch(a){
case 'page':case 'all':case 'guest':closeSheet();changePage(v||'Closet');break
case 'filter':filter=v;$('.scroll').scrollTop=0;home.querySelectorAll('.categories [data-a^="filter:"]').forEach(t=>{t.classList.toggle('active',t===b);t.setAttribute('aria-pressed',String(t===b))});b.scrollIntoView({behavior:'smooth',block:'nearest',inline:'nearest'});$('.grid').innerHTML=cards(list());icons();break
case 'room':toggleRoom(i,b);break
case 'mode':{
 if(v===roomMode)break
 roomMode=v
 updateRail()
 icons()
 if(!reduce.matches)room.querySelector('.rail-track').animate(
   [{opacity:.55,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],
   {duration:180,easing:'ease-out'})
 break
}
case 'savedLook':roomMode='try-on';if(snapshots[i])Object.assign(last,snapshots[i]);cam=storeTab==='Camera';openLook(i);break;case 'try':{
 cam=false
 fromCard(i,b)
 break
}
case 'motion':enterMotion();break
case 'playback':pauseMotion(!playback.paused);break
case 'switch':switchMotion(i);break
case 'still':openLook(current);break
case 'resume':cam=false;if(bag.length)openLook(bag[0]);else enterMotion();break
case 'finish':case 'back':leave();break
case 'close':dismiss();break
case 'collapse':settleShelf(false);break
case 'expand':settleShelf(true);break
case 'selectPiece':selectPiece(i);break
case 'pieceDetails':selectPiece(i);details();break
case 'camera':if(!home.hidden){roomMode='try-on';current=bag[0]??catalog[0];}cam=!cam;if(!cam)stop();openLook(current);break
case 'live':await live();break
case 'roomEffects':closeSheet();expandEffects(true);break
case 'music':toggleMusic();break
case 'saveLook':saveLook();break
case 'record':toggleRecording();break
case 'Save':save(current);if(cam){localStorage.tbCamera=JSON.stringify([...new Set([...JSON.parse(localStorage.tbCamera||'[]'),current])])}break
case 'zoom':zoom=i;room.querySelector('.stage .model').className='model '+['','upper','lower'][i];document.querySelectorAll('.zoom button').forEach((n,j)=>n.classList.toggle('on',i===j));break
case 'pick':picker(v);break
case 'store':storeTab=v;render();break;case 'balance':sheet('<h2>Balance</h2><p>¥0.00</p>'+primary('close','Done'));break;case 'wear':
 if(room.querySelector('.camera-shelf')&&!playback&&!room.hidden){
  selectPiece(i)
  closeSheet()
  break
 }
 if(i===current){closeSheet();break}
 stop();openLook(i,b.querySelector('img').getBoundingClientRect());break
case 'details':details();break;case 'Buy':buy();break
case 'size':size=v;document.querySelectorAll('.choice button').forEach(n=>n.className=n===b?'dark':'glass');break
case 'order':sheet('<h2>Order preview</h2><div class=row><img class=thumb src="'+pic(d[1])+'"><div><b>'+d[0]+'</b><p>'+d[5]+' · '+size+'</p></div></div><div class="row between"><b>Total</b><h2>¥'+d[2]+'</h2></div><p>Demo checkout · No payment</p>'+primary('done','Confirm preview'));break
case 'done':sheet('<h2>Look saved</h2><p>Demo complete · No order placed</p>'+primary('finish','Back to closet'));if(!saved.includes(current))save(current);break
case 'Share':share();break
case 'download':download().catch(()=>toast('Could not save image'));break
case 'send':{let url=location.href;try{if(navigator.share)await navigator.share({title:'Try & Buy',url});else{await navigator.clipboard.writeText(url);toast('Link copied')}}catch(err){if(err.name!=='AbortError')toast('Sharing unavailable')}break}
case 'demo':toast('Demo account');localStorage.tbUser='1';closeSheet();render();break
case 'login':login();break
case 'logout':delete localStorage.tbUser;closeSheet();render();break
case 'get':if(!$('#email').value||!$('#email').validity.valid)return toast('Enter a valid email');$('#hint').textContent='Demo code · 482916';$('#code').focus();b.textContent='Resend';break
case 'verify':if($('#code').value!=='482916')return toast('Incorrect code. Please try again.');localStorage.tbUser='1';render();profile();break
case 'add':sheet('<h2>Add clothing</h2>'+(localStorage.tbLink?row('visit','external-link','Saved retailer link'):'')+row('uploadItem','image','Choose from Photos')+row('link','link','Paste product link'));break
case 'link':sheet('<h2>Product link</h2><label class=field><input type=url placeholder="https://" id=url></label>'+primary('review','Review link'));break
case 'review':try{let u=new URL($('#url').value);if(!/^https?:$/.test(u.protocol))throw Error();localStorage.tbLink=u.href;sheet('<h2>Link saved</h2><p id=site></p>'+primary('visit','Open retailer'));$('#site').textContent=u.hostname}catch{toast('Enter a valid link')}break
case 'visit':window.open(localStorage.tbLink,'_blank','noopener');break
case 'upload':case 'uploadItem':uploading=a==='uploadItem';$('#upload').click();break
case 'import':closeSheet();if(!room.hidden)leave();page='Closet';filter='All';query='';customURL=source;render();break
case 'custom':sheet('<h2>My item</h2><img class=hero src="'+customURL+'">'+primary('close','Done'));break
case 'model':profile();break
case 'measure':sheet('<h2>Model preferences</h2><div class=row><label class=field><input type=number min=100 max=240 id=height value="'+(localStorage.tbHeight||170)+'">cm</label><label class=field><input type=number min=30 max=250 id=weight value="'+(localStorage.tbWeight||60)+'">kg</label></div>'+primary('models','Choose model'));break
case 'models':if(!$('#height').value||!$('#weight').value||!$('#height').checkValidity()||!$('#weight').checkValidity())return toast('Check your measurements');localStorage.tbHeight=$('#height').value;localStorage.tbWeight=$('#weight').value;sheet('<h2>Choose a look</h2><div class=choice>'+[0,7].map(j=>'<button class=glass data-a="wear:'+j+'">'+img(products[j][4])+'</button>').join('')+'</div>');break
}}

let lastTouch=0;main.addEventListener('click',e=>{if(playback||!e.target.closest('.stage'))return;const time=performance.now();if(lastTouch&&time-lastTouch<340){document.querySelectorAll('.zoom button')[(zoom+1)%3].click();lastTouch=0}else lastTouch=time});let drag
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
function pulse(el){if(el&&!reduce.matches)el.animate([{scale:.8},{scale:1.13,offset:.55},{scale:1}],{duration:285})}
function move(el,from,to,ms=300){
  el.style.translate=to
  if(!reduce.matches)el.animate([{translate:from},{translate:to}],{duration:ms,easing:'cubic-bezier(.2,.75,.2,1)'})
}
// Keep the displayed player attached until the new decoder has submitted a frame.
let pendingLook=null
function cancelLook(){
 stopTrail()
 if(!pendingLook)return
 pendingLook.abort()
 pendingLook=null
}
function trackLook(g,delta){
 const stage=g.n
 g.offset=18*Math.tanh(delta/130)
 stage.style.translate=g.axis==='x'?g.offset+'px 0':'0 '+g.offset+'px'
}
function swapLook(id,axis,dir){
 const stage=room.querySelector('.stage')
 if(!stage||cam)return openLook(id,null,true)
 finishDress?.()
 cancelLook()
 stage.querySelectorAll('[data-retiring]').forEach(el=>el.remove())
 stage.querySelector('.swipe-dust')?.finish?.()
 const old=stage.querySelector('.model')
 const key=videoKey(id)
 const previous=current,remembered={...last}
 current=id;size='M'
 function refresh(){
  history.replaceState({},'',lookHash(current))
  syncShelf()
  refreshActions()
  updateRail();icons()
 }
 refresh()
 if(old.querySelector('video')?.getAttribute('src')==='looks/'+key+'.mp4'&&old.classList.contains('playing'))return
 const next=document.createElement('div')
 next.className='model '+['','upper','lower'][zoom]
 next.style.opacity='0'
 next.innerHTML=model(id)
 stage.append(next)
 const leader=old.querySelector('video')
 const v=attachClip(next,id,videoKey(id),null,leader)
 let raf,deadline
 beginTrail(id,axis,dir)
 const task=pendingLook={abort(){clearTimeout(deadline);cancelAnimationFrame(raf);next.remove()}}
 function valid(){return pendingLook===task&&next.isConnected&&!room.hidden}
 function reveal(){
  if(!valid())return
  clearTimeout(deadline);cancelAnimationFrame(raf)
  pendingLook=null
  stopTrail(true)
  next.style.removeProperty('opacity')
  if(reduce.matches||!v?.isConnected||!leader?.isConnected||leader.error){old.remove();return}
  if(glowReveal(old,next))return
  old.dataset.retiring='true'
  v.playbackRate=1
  const fade=next.animate([{opacity:0},{opacity:1}],{duration:130,easing:'ease-out'})
  fade.finished.then(()=>old.remove(),()=>old.remove())
 }
 async function fallback(){
  if(!valid())return
  clearTimeout(deadline);cancelAnimationFrame(raf)
  v?.remove();next.classList.remove('playing')
  try{
   await Promise.all([...next.querySelectorAll('img,image')].map(el=>{
    if(el.tagName==='IMG')return el.decode()
    const im=new Image();im.src=el.href.baseVal;return im.decode()
   }))
   if(valid())raf=requestAnimationFrame(reveal)
  }catch{
   if(!valid())return
   cancelLook();current=previous
   for(const k of categories)if(k in remembered)last[k]=remembered[k];else delete last[k]
   refresh();toast('Video unavailable')
  }
 }
 function wait(){
  if(!valid())return
  if(!v?.isConnected||v.error)return fallback()
  if(next.classList.contains('playing')&&v.readyState>=2&&!v.seeking&&!v.paused&&v.presented){
    if(leader?.isConnected&&!leader.error&&!syncClips(leader,v)){raf=requestAnimationFrame(wait);return}
    reveal();return
  }
  raf=requestAnimationFrame(wait)
 }
 deadline=setTimeout(fallback,15000)
 wait()
}
main.addEventListener('click',e=>{
  if(e.target.closest('.stage,.handle,#room .rail,.camera-shelf,.shelf-expand,.room-modes')&&performance.now()<ignoreClickUntil)e.stopImmediatePropagation()
},true)
let ignoreClickUntil=0
main.addEventListener('pointerdown',e=>{
  const n=e.target.closest('.stage,.handle,.photo,#room .rail,.camera-shelf,.shelf-expand,#room .room-modes')
  if(!n||!e.isPrimary)return
  finishEntry?.()
  if(n.matches('.stage')){
    finishDress?.()
  }
  room.querySelectorAll('[data-retiring]').forEach(el=>el.remove())
  drag={n,x:e.clientX,y:e.clientY,id:e.pointerId,t:performance.now()}
  if(!playback&&!n.matches('.handle,.stage')){
    drag.shelf=room.querySelector('.camera-shelf')
    drag.expanded=drag.shelf&&!drag.shelf.inert
    drag.items=e.target.closest('.shelf-items,.styling-rail')
    drag.scroll=drag.items?.scrollLeft
  }
  if(n.matches('.stage,.handle,.photo'))n.setPointerCapture(e.pointerId)
})
main.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return
  const {n,x,y}=drag,dx=e.clientX-x,dy=e.clientY-y
  if(!drag.axis&&Math.max(Math.abs(dx),Math.abs(dy))>6)drag.axis=n.matches('.handle')||Math.abs(dx)<Math.abs(dy)?'y':'x'
  if(!drag.axis)return
  if(drag.shelf){
    if(drag.axis==='y'){
      n.setPointerCapture(e.pointerId)
      if(!reduce.matches)dragShelf(drag,dy)
    }else if(drag.items&&e.pointerType==='mouse'){
      n.setPointerCapture(e.pointerId)
      drag.items.scrollLeft=drag.scroll-dx
    }
    return
  }
  if(n.matches('.handle'))n.closest('article').style.translate='0 '+Math.max(0,dy)+'px'
  else if(n.matches('.rail')){n.setPointerCapture(e.pointerId);return}
  else if(playback)return
  else if(!cam&&!reduce.matches){
    trackLook(drag,drag.axis==='x'?dx:dy)
  }
})
function swipeLook(axis,dir){
  room.querySelector('.swipe-dust')?.finish?.()
  if(playback)browseMotion(axis,dir)
  else swapLook(adjacent(-dir,axis),axis,dir)
  scatterFabric(playback?.selection??current,axis,dir)
}
function release(e){
  if(!drag||drag.id!==e.pointerId)return
  const {n,x,y,t,axis}=drag,dx=e.clientX-x,dy=e.clientY-y,dt=performance.now()-t
  const g=drag
  drag=null
  if(!axis)return
  lastTouch=0
  ignoreClickUntil=performance.now()+100
  if(!n.isConnected)return
  let cancel=e.type==='pointercancel'
  if(n.matches('.handle')){
    let a=n.closest('article')
    if(!cancel&&(dy>76||dy>24&&dt<230)){dismiss();return}
    move(a,a.style.translate,'0 0');return
  }
  if(g.shelf){
    if(axis==='y'){
      const commit=!cancel&&(Math.abs(dy)>46||Math.abs(dy)>18&&dt<230)
      settleShelf(commit?dy<0:g.expanded)
    }else if(!g.items&&!cancel&&!g.expanded&&n.matches('.rail,.photo')&&(Math.abs(dx)>48||Math.abs(dx)>22&&dt<210)){
      if(cam)selectPiece(categoryStep(-Math.sign(dx)))
      else swipeLook('x',Math.sign(dx))
    }
    return
  }
  if(playback||n.matches('.rail')){
    const delta=axis==='x'?dx:dy
    if(cancel||!(Math.abs(delta)>40||Math.abs(delta)>20&&dt<210))return
    swipeLook(axis,Math.sign(delta))
    return
  }
  if(!cam){
    const delta=axis==='x'?dx:dy
    const commit=!cancel&&(Math.abs(delta)>(axis==='x'?48:58)||Math.abs(delta)>22&&dt<210)
    if(g.offset!=null)move(n,n.style.translate,'0 0',205)
    if(commit)swipeLook(axis,Math.sign(delta))
    return
  }
}
function dismiss(){
 const a=$('article')
 if(!a||reduce.matches||a.querySelector('.picker,.account'))return closeSheet()
 a.animate([{transform:'translateY(0)'},{transform:'translateY(105%)'}],{duration:210,easing:'ease-in',fill:'forwards'}).finished.then(()=>{if(a.isConnected)closeSheet()})
}
// Wheel and trackpad users can also move between the two resting positions.
let lastShelfWheel=0
room.addEventListener('wheel',e=>{
 if(!room.querySelector('.camera-shelf')||room.inert||e.ctrlKey||Math.abs(e.deltaY)<=Math.abs(e.deltaX))return
 const row=e.target.closest('.styling-rail,.shelf-items')
 if(row&&e.shiftKey){
   row.scrollBy({left:e.deltaY,behavior:reduce.matches?'instant':'smooth'})
   e.preventDefault()
   return
 }
 const now=performance.now()
 if(now-lastShelfWheel>170)settleShelf(e.deltaY<0)
 lastShelfWheel=now
 e.preventDefault()
},{passive:false})
main.addEventListener('pointerup',release)
main.addEventListener('pointercancel',release)
document.onkeydown=e=>{if(e.key==='Escape'){if(!overlay.hidden)closeSheet();else if(!room.hidden)leave()}}
if(location.hash==='#bottoms')filter='Bottoms'
if(location.hash==='#suits')filter='Suits'
render()
const motionLink=location.hash.match(/^#motion-([0-9]+)$/)
if(motionLink&&motionLooks[+motionLink[1]])enterMotion(+motionLink[1])
let match=location.hash.match(/^#look-([0-9]+)(?:-([0-9]+))?$/)
if(match&&products[+match[1]]){
 const other=Number(match[2])
 if(products[other]&&group(other)!==group(+match[1])&&group(other)!=='Suits')last[group(other)]=other
 fit(+match[1])
}
for(const i of [8,0,1,11,21]){let pre=new Image();pre.src=products[i][4]}
