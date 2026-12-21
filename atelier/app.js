const $=s=>document.querySelector(s),home=$('#home'),room=$('#room'),overlay=$('#overlay'),main=$('main'),out=$('output')
const assets=["658ac195e2fbcc1c.webp","9cee0d88d7fb1d70.webp","0f3e9b6e73eee9dd.webp","26c4770fd0613d81.webp","0a5272e9da76c2e4.webp","fd3db4bb942ff82f.webp","005c13ee15a06438.webp","2b5012b77e6a9da8.webp","d7643dcc4d3a7a2e.webp","52cacbe28715752e.webp","c8b6982f082c4f91.webp","eb56a5968a916f1b.webp","ff6747ca822c7202.webp","4e632d84f811f0c1.webp","0c259552c6f003ec.webp","bb53d1ec79bd931c.webp","4a63a3825d026950.webp","b496c10df70ffbf1.webp","7a9f4a495db0d788.webp","36c9d7777045e49a.webp","fcd9bcb50ef36579.webp","41cca0c106fe09cc.webp","5943d7f60209eda9.webp","4d61b8788283b999.webp","3ea1106d957b0b87.webp","c69e45dc9ea63118.webp","1abbca501afcd0ac.webp"]
const pic=k=>['sky','ivory'].includes(k)?k+'.jpg':'a/'+assets.find(x=>x.startsWith(k))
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
let saved=JSON.parse(localStorage.tbSaved||'[]'),page='Closet',filter='All',current=8,zoom=0,cam=false,query='',timer,run=0,stream,photo='',size='M',favOnly=false,origin=0,source='',customURL='',front=true
const glyphs={house:'71e9e',search:'52b8d','user-round':'05dd2',camera:'f0cb6','chevron-left':'ab74a',plus:'1bf2a','shopping-bag':'bf061',heart:'af976',share:'6bdb0'}
const cat=['All','Tops','Bottoms','Shoes','Suits','Saved'],icon=n=>glyphs[n]?'<img class=glyph alt="" src="'+glyphs[n]+'.svg">':'<i data-lucide="'+n+'"></i>',icons=()=>lucide.createIcons({attrs:{'aria-hidden':'true'}})
const btn=(act,n,label,cls='round')=>'<button class="'+cls+'" aria-label="'+label+'" data-a="'+act+'">'+icon(n)+'</button>'
const img=k=>'<img alt="" src="'+pic(k)+'">',primary=(a,t)=>'<button class=primary data-a="'+a+'">'+t+'</button>',avatar=()=>photo||pic('fd3db')
function toast(t){clearTimeout(timer);out.innerText=t;timer=setTimeout(()=>out.innerText='',1900)}
function list(){return [0,1,2,3,8,9,4,5,6,7,10].filter(i=>(page==='Profile'||filter==='Saved'?saved.includes(i):filter==='All'||products[i][3]===filter)&&[products[i][0],products[i][3],products[i][5]].join(' ').toLowerCase().includes(query.toLowerCase().trim()))}
function cards(ids){if(filter==='Shoes'&&!ids.length)return '<div class=empty><h2>No shoes yet</h2><br>'+primary('add','Add clothing')+'</div>';return (customURL&&page==='Closet'&&filter==='All'?'<div class=product><button data-a=custom><img src='+customURL+'><b>My item</b><small>Photo preview</small></button></div>':'')+ids.map(i=>{let [name,k,price]=products[i];return `<div class=product><button data-a="try:${i}">${img(k)}<b>${name}</b><small>¥${price}</small></button>${btn('room:'+i,bag.includes(i)?'check':'plus',bag.includes(i)?'Remove from fitting room':'Add to fitting room','round '+(bag.includes(i)?'dark':''))}</div>`}).join('')||'<div class="empty stack"><h2>'+(query?'No matches':'No saved looks yet')+'</h2>'+primary('all','Explore closet')+'</div>'}
let storeTab='Model'
function savedPage(){let ids=storeTab==='Model'?saved:JSON.parse(localStorage.tbCamera||'[]').filter(i=>saved.includes(i));return `<header>${btn('all','chevron-left','Back')}${btn('login','settings','Account')}</header><div class=saved><div class=row><img src="${photo||'fcd9b.png'}"><div><h2>Saved Items</h2><small>Your favorite pieces, all in one place.</small></div></div><div class=choice><button class=glass data-a=model>My Model</button><button class=glass data-a=balance>Balance</button></div><div class="between row"><b>Saved items</b><small>Recent first</small></div><div class=tabs>${['Model','Camera'].map(t=>'<button class="'+(t===storeTab?'active':'')+'" data-a="store:'+t+'">'+t+' saves</button>').join('')}</div><div class=saved-grid>${ids.map(i=>'<button aria-label="'+products[i][0]+'" data-a="savedLook:'+i+'"><div class=model>'+model(i)+'</div></button>').join('')}</div>${!ids.length?primary('all','Explore closet'):'<b>One item. Your own preview.</b><p>Open an item to revisit its preview<br>or continue shopping.</p>'}</div>`}
const categories=['Tops','Bottoms','Suits']
const videoLook=i=>i===8||i===9
const group=i=>products[i][3]
const bag=JSON.parse(localStorage.tbRoom||'[]').filter(i=>products[i])
const last={}
function choices(c){
  return [...new Set([...bag,...products.keys()])].filter(i=>group(i)===c)
}
function target(c){
  return last[c]??bag.find(i=>group(i)===c)??({Tops:8,Bottoms:7,Suits:9})[c]
}
function categoryStep(dir){
  return target(categories[(categories.indexOf(group(current))+dir+3)%3])
}
function adjacent(dir){
  const ids=choices(group(current))
  return ids[(ids.indexOf(current)+dir+ids.length)%ids.length]
}
function updateRail(){
  const rail=room.querySelector('.rail'),previous=rail.scrollLeft
  last[group(current)]=current
  rail.innerHTML=categories.map(c=>{
    const i=last[c]??bag.find(j=>group(j)===c)
    const thumb=i!=null?img(products[i][1]):c==='Tops'?img('658ac'):'<img alt="" src="'+(c==='Bottoms'?'2b501':'d7643')+'.png">'
    return '<button class=chip aria-pressed="'+(group(current)===c)+'" data-a="pick:'+c+'">'+thumb+'<span>'+c+'<small>'+(i!=null?products[i][0]:'Select')+'</small></span>'+icon('chevron-right')+'</button>'
  }).join('')
  const active=rail.querySelector('[aria-pressed=true]')
  rail.scrollLeft=previous
  rail.scrollTo({left:active.offsetLeft-(rail.clientWidth-active.offsetWidth)/2,behavior:reduce.matches?'instant':'smooth'})
}
function toggleRoom(i,b){
  const avatar=home.querySelector('.avatar'),add=!bag.includes(i)
  if(add)bag.unshift(i)
  else bag.splice(bag.indexOf(i),1)
  localStorage.tbRoom=JSON.stringify(bag)
  if(add)last[group(i)]=i
  else if(last[group(i)]===i)delete last[group(i)]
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
  const update=()=>{
    const ids=choices(c).filter(i=>products[i][0].toLowerCase().includes(input.value.trim().toLowerCase()))
    $('.picker .grid').innerHTML=ids.map(i=>'<div class=product><button aria-pressed="'+(i===current)+'" data-a="wear:'+i+'">'+img(products[i][1])+'<b>'+products[i][0]+'</b><small>¥'+products[i][2]+'</small></button></div>').join('')||'<div class=empty>No matches</div>'
  }
  input.oninput=update
  update()
}
function render(scroll=0){stopPair();home.hidden=false;room.hidden=true;stop();home.innerHTML=`<div class=scroll>${page==='Profile'?savedPage():`<header>${page==='Search'?`${btn('all','chevron-left','Back')}<label class=field>${icon('search')}<input placeholder="Search for items" type=search></label>`:'<h1>Try <img src="bef2c.svg" alt="&"> Buy</h1>'}</header>
${page==='Search'?'':`<div class=tabs>${cat.map(c=>'<button class="'+(filter===c?'active':'')+'" data-a="filter:'+c+'">'+c+'</button>').join('')}</div>`}
<div class=grid>${cards(list())}</div>`}</div><div class="dock row"><nav>${['Closet','Search','Profile'].map((c,i)=>btn(page==='Profile'&&i===1?'camera':'page:'+c,(page==='Profile'?['house','camera','user-round']:['house','search','user-round'])[i],page==='Profile'&&i===1?'Camera':c,page===c?'on':'')).join('')}</nav><button class=avatar data-count="${bag.length}" data-a=resume aria-label="Fitting room" style="background-image:url(${avatar()})"></button></div>`;icons();$('.scroll').scrollTop=scroll;if(page!=='Profile'&&$('.tabs .active'))$('.tabs').scrollLeft=Math.max(0,$('.tabs .active').offsetLeft-130);if(page==='Search'){let q=$('input[type=search]');q.value=query;q.oninput=()=>{query=q.value;$('.grid').innerHTML=cards(list());icons()};if(!scroll)q.focus({preventScroll:true})}}
function stop(){stream?.getTracks().forEach(t=>t.stop());stream=null}
// Source height and head-to-sole pixel bounds, including the terminal row.
const modelBounds={
  '52cac':[1390,24,1338],'36c9d':[1440,24,1423],base:[1440,26,1422],
  ivory:[1076,12,1060],sky:[1076,12,1056]
}
function framing(v){
  const [height,top,end]=modelBounds[v]||[1024,71,[962,962,962,963,963,964][v]]
  const scale=94.5/(end-top)
  return '--figure-height:'+height*scale+'%;--figure-top:'+(1.75-top*scale)+'%;'
}
function model(i){let v=products[i][4];return typeof v==='string'?'<img alt="" style="'+framing(v)+'" src="'+pic(v)+'">':'<div class=sprite style="'+framing(v)+'--pos:'+([18,269,519,771,1020,1271][v]/1286*100)+'%"></div>'}
function closeSheet(){overlay.hidden=true;overlay.innerHTML='';home.inert=room.inert=false}
function sheet(body){home.inert=room.inert=true;overlay.innerHTML='<article><button aria-label="Close" data-a=close class=handle></button><div class=stack>'+body+'</div></article>';overlay.hidden=false;icons()}
function actions(){return ['Buy','Save','Share'].map((s,i)=>`<button data-a="${s}" class="${i===1&&saved.includes(current)?'liked':''}"><span class=round>${i===1&&saved.includes(current)?'<i data-lucide=heart></i>':icon(['shopping-bag','heart','share'][i])}</span>${i===1&&saved.includes(current)?'Saved':s}</button>`).join('')}
// Both inline players stay mounted. Never reload or seek on a normal outfit change.
let pair=null,phase=0,phaseAt=0
function stopPair(){
  if(!pair)return
  phase=pair.players[0].currentTime
  phaseAt=performance.now()
  clearInterval(pair.timer)
  pair.players.forEach(v=>v.pause())
  pair=null
}
function startPair(i){
  const modelEl=room.querySelector('.stage .model')
  modelEl.innerHTML=['ivory','sky'].map(k=>`<video style="${framing(k)}" muted playsinline loop preload="auto" poster="${k}.jpg" src="${k}.mp4"></video>`).join('')
  const players=[...modelEl.children]
  if(phaseAt)players.forEach(v=>{v.currentTime=(phase+(performance.now()-phaseAt)/1000)%6.7})
  pair={players}
  // A still-loading destination follows the player already moving on screen.
  players.forEach((v,index)=>v.addEventListener('loadedmetadata',()=>{
    const other=players[1-index]
    if(pair?.players===players&&other.readyState>=2&&Math.abs(other.currentTime-v.currentTime)>.05)
      v.currentTime=other.currentTime
  },{once:true}))
  const state=pair
  players[i-8].style.zIndex=1
  function play(){
    if(pair!==state||document.hidden)return
    players.forEach(v=>{v.muted=true;if(v.paused)v.play().catch(()=>{})})
  }
  players.forEach(v=>v.addEventListener('error',()=>{if(pair===state)toast('Video unavailable')}))
  pair.play=play
  play()
  pair.timer=setInterval(()=>{
    if(document.hidden||players.some(v=>v.readyState<2||v.seeking))return
    const master=players[current-8],other=players[9-current]
    if(!master||!other)return
    if(master.paused||other.paused){if(!master.paused||!other.paused)play();return}
    let delta=master.currentTime-other.currentTime
    if(Math.abs(delta)>master.duration/2)delta-=Math.sign(delta)*master.duration
    if(Math.abs(delta)>.075)other.currentTime=master.currentTime
    else other.playbackRate=Math.abs(delta)<.024?1:1+delta*.8
  },140)
}
window.addEventListener('pageshow',()=>pair?.play())
document.addEventListener('visibilitychange',()=>{
  if(!pair)return
  if(document.hidden)pair.players.forEach(v=>v.pause())
  else pair.play()
})
function reveal(g,delta){
  if(!g.layer){
    const old=pair.players[current-8],next=pair.players[9-current]
    old.style.zIndex=0
    old.style.clipPath='none'
    next.style.zIndex=1
    g.layer=next
  }
  const percent=Math.max(0,100-100*Math.abs(delta)/(g.axis==='y'?g.n.clientHeight:g.n.clientWidth))
  g.edge=g.axis==='y'?(delta<0?0:2):(delta<0?3:1)
  g.inset=p=> 'inset('+[0,1,2,3].map(j=>(j===g.edge?p:0)+'%').join(' ')+')'
  g.layer.style.clipPath=g.inset(percent)
}
function finishReveal(g,delta,commit){
  reveal(g,delta)
  const v=g.layer,from=v.style.clipPath,to=g.inset(commit?0:100)
  v.style.clipPath=to
  if(!reduce.matches)v.animate([{clipPath:from},{clipPath:to}],{duration:commit?310:170,easing:'cubic-bezier(.22,.72,.22,1)'})
  if(!commit)return
  current=17-current
  size='M'
  history.replaceState({},'','#look-'+current)
  updateRail()
  room.querySelector('.actions').innerHTML=actions()
  icons()
}

function fit(i,rect){stopPair();room.classList.toggle("motion",videoLook(i)&&!cam);let token=++run;current=i;size='M';closeSheet();home.hidden=true;room.hidden=false;let d=products[i];room.innerHTML=`<div class=stage><div class="model ${['','upper','lower'][zoom]}">${rect&&i===0?'<img style="'+framing('base')+'" src=a53a6.webp>':model(i)}</div></div><div class=bar>${btn('back','chevron-left','Back')}${btn('camera','camera','Camera')}</div><div class=actions>${actions()}</div><div class="zoom glass">${['Full','Upper','Lower'].map((v,j)=>'<button data-a="zoom:'+j+'" class="'+(j===zoom?'on':'')+'">'+v+'</button>').join('')}</div><div class=rail></div>`;updateRail();icons()
let m=room.querySelector('.model');if(videoLook(i)&&!cam){startPair(i);return}if(rect){let el=new Image();el.src=pic(d[1]);el.className='fly';let b=main.getBoundingClientRect();Object.assign(el.style,{left:rect.left-b.left+'px',top:rect.top-b.top+'px',width:rect.width+'px',height:rect.height+'px'});room.append(el);let dx=b.left+b.width/2-rect.left-rect.width/2,dy=b.top+b.height*.37-rect.top-rect.height/2;el.animate([{opacity:1},{transform:'translate('+dx+'px,'+dy+'px) scale(.55)',opacity:0}],{duration:590,easing:'cubic-bezier(.2,.7,.3,1)',fill:'forwards'}).finished.then(()=>el.remove());if(i===0)setTimeout(()=>{if(run===token){const before=m.firstChild;m.insertAdjacentHTML('beforeend',model(i));const timing={duration:reduce.matches?0:400,easing:'ease-in-out',fill:'forwards'};m.lastChild.animate([{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0)'}],timing);before.animate([{clipPath:'inset(0)'},{clipPath:'inset(100% 0 0 0)'}],timing).finished.then(()=>before.remove())}},530)}
if(rect)m.animate([{opacity:0},{opacity:1}],{duration:280});let beam=document.createElement('div');beam.className='scan';m.after(beam);beam.onanimationend=()=>beam.remove();if(cam)cameraView()}
async function cameraView(){stop();room.insertAdjacentHTML('afterbegin','<img class=photo src="'+pic('b496c')+'">');$('.stage').hidden=true;$('.zoom').hidden=true;$('.bar').innerHTML=btn('back','chevron-left','Back')+btn('camera','shirt','Fitting room');$('.bar').insertAdjacentHTML('beforeend',btn('add','plus','Add clothing'));icons();$('.photo').style.pointerEvents='auto';$('.photo').onclick=live}
async function live(){if(stream){stop();$('.photo').outerHTML='<img class=photo src="'+pic('b496c')+'">';return}let t=run;try{let s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:false});if(run!==t||!cam||room.hidden){s.getTracks().forEach(t=>t.stop());return}stream=s;$('.photo').outerHTML='<video class=photo muted autoplay playsinline style="transform:scaleX(-1)"></video>';$('.photo').srcObject=s}catch{toast('Camera unavailable · Preview mode')}}
function save(i){saved=saved.includes(i)?saved.filter(x=>x!==i):[i,...saved];localStorage.tbSaved=JSON.stringify(saved);toast(saved.includes(i)?'Saved to profile':'Removed from saved');if(!room.hidden){$('.actions').innerHTML=actions();icons();pulse($('[data-a=Save] .round'))}
else if(page==='Profile'||filter==='Saved')render($('.scroll').scrollTop)
}
function details(){let [n,k,p,c,v,color]=products[current];sheet(`<img class=hero src="${pic(k)}"><div class="row between"><h2>${n}</h2><b>¥${p}</b></div><p>${color} · ${c}</p><div class=choice>${['XS','S','M','L','XL'].map(s=>'<button class="'+(size===s?'dark':'glass')+'" data-a="size:'+s+'">'+s+'</button>').join('')}</div>${primary('order','Buy Now')}`)}
function row(a,ic,t,s=''){return `<button class="sheetrow glass row" data-a="${a}">${icon(ic)}<b>${t}<small>${s}</small></b>${icon('chevron-right')}</button>`}
function buy(){const [n,k]=products[current];sheet(`<div class="purchase stack"><img class=hero src="${pic(k)}"><div class="row between"><div><b>${current===0?'Relaxed Oxford shirt':n}</b><small>Price at retailer</small></div><button data-a=details>Details ›</button></div>${primary('details','Buy Now')}</div>`)}
function share(){sheet('<div class="sharing stack"><div class=portrait><div class=model>'+model(current)+'</div></div><div class="row" style="justify-content:center"><div style="text-align:center">'+btn('download','download','Download look')+'<small>'+(videoLook(current)?'Save video':'Save image')+'</small></div><div style="text-align:center">'+btn('send','share','Share look')+'<small>Share</small></div></div></div>')}
async function download(){if(videoLook(current)){const a=document.createElement('a');a.href=products[current][1]+'.mp4';a.download=a.href.split('/').pop();a.click();return}const canvas=document.createElement('canvas');canvas.width=900;canvas.height=1350;let ctx=canvas.getContext('2d'),im=new Image(),v=products[current][4];im.src=typeof v==='number'?'looks.webp':pic(v);await im.decode();ctx.fillStyle='#fff';ctx.fillRect(0,0,900,1350);let w=typeof v==='number'?250:im.width,h=im.height,z=Math.min(880/w,1220/h);ctx.drawImage(im,typeof v==='number'?[18,269,519,771,1020,1271][v]:0,0,w,h,(900-w*z)/2,20,w*z,h*z);ctx.fillStyle='#191d17';ctx.font='bold 34px DM';ctx.textAlign='center';ctx.fillText('Try & Buy   /   '+products[current][0],450,1300);let a=document.createElement('a');a.href=canvas.toDataURL('image/jpeg',.94);a.download='TryBuy-look.jpg';a.click()}

function login(){if(localStorage.tbUser)return sheet('<h2>My account</h2>'+row('model','user','My model')+primary('logout','Sign out'));sheet(`<div class=account>${btn('close','chevron-left','Back')}<div class=form><img src=login-logo.png alt="Try & Buy"><p id=hint>See how it looks on you.</p><label class=field><input id=email type=email placeholder="Email address"></label><label class=field><input id=code inputmode=numeric maxlength=6 placeholder="Verification code"><button data-a=get>Get code</button></label><button class=primary disabled data-a=verify>Continue with email</button><small>or</small><button class="row glass social" data-a=demo><img src=login-google.png>Continue with Google</button><button class="row glass social" data-a=demo><img src=login-apple.png>Continue with Apple</button><p>By signing in, you agree to the Terms of Use and Privacy Policy.</p></div></div>`);let valid=()=>{$('[data-a=verify]').disabled=!$('#email').value||!$('#email').validity.valid||!/^\d{6}$/.test($('#code').value)};$('#code').oninput=$('#email').oninput=valid}
function profile(){sheet('<h2>My model</h2><div class=portrait><div class=model>'+model(current)+'</div></div>'+row('upload','image','Choose profile photo','Local preview only')+primary('measure','Model preferences'))}
let uploading=false
$('#upload').onchange=e=>{let file=e.target.files[0];if(!file)return;let url=URL.createObjectURL(file);if(uploading){sheet('<h2>Clothing preview</h2><img class=hero src="'+url+'">'+primary('import','Add to closet'));source=url}else{photo=url;render();profile()}e.target.value=''}
function openLook(i,r,keep=false){if(!home.hidden){phaseAt=0;origin=$('.scroll').scrollTop;history.pushState({},'','#look-'+i)}else history.replaceState({},'','#look-'+i);if(!keep)zoom=0;fit(i,r)}
function leave(){closeSheet();run++;cam=false;stop();history.replaceState({},'',location.pathname+location.search);render(origin)}
window.onpopstate=leave
document.onclick=async e=>{if(e.target===overlay)return dismiss();let b=e.target.closest('[data-a]');if(!b)return;let [a,v]=b.dataset.a.split(':'),i=+v,d=products[current];switch(a){
case 'page':case 'all':case 'guest':closeSheet();page=v||'Closet';filter='All';query='';render();break
case 'filter':filter=v;$('.scroll').scrollTop=0;document.querySelectorAll('.tabs button').forEach(t=>t.classList.toggle('active',t===b));b.scrollIntoView({behavior:'smooth',block:'nearest',inline:'nearest'});$('.grid').innerHTML=cards(list());icons();break
case 'room':toggleRoom(i,b);break
case 'savedLook':cam=storeTab==='Camera';openLook(i);break;case 'try':cam=false;openLook(i,b.querySelector('img').getBoundingClientRect());break
case 'resume':cam=false;openLook(bag[0]??current);break
case 'finish':case 'back':leave();break
case 'close':dismiss();break
case 'camera':cam=!cam;if(!cam)stop();openLook(current);break
case 'live':await live();break
case 'Save':save(current);if(cam){localStorage.tbCamera=JSON.stringify([...new Set([...JSON.parse(localStorage.tbCamera||'[]'),current])])}break
case 'zoom':zoom=i;room.querySelector('.stage .model').className='model '+['','upper','lower'][i];document.querySelectorAll('.zoom button').forEach((n,j)=>n.classList.toggle('on',i===j));break
case 'pick':picker(v);break
case 'store':storeTab=v;render();break;case 'balance':sheet('<h2>Balance</h2><p>¥0.00</p>'+primary('close','Done'));break;case 'wear':if(i===current&&!cam){closeSheet();break}if(pair&&videoLook(i)){closeSheet();if(current!==i)finishReveal({axis:'y',n:room.querySelector('.stage')},-1,true);break}cam=false;stop();openLook(i,b.querySelector('img').getBoundingClientRect());break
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

let lastTouch=0;main.addEventListener('click',e=>{if(!e.target.closest('.stage'))return;const time=performance.now();if(lastTouch&&time-lastTouch<340){document.querySelectorAll('.zoom button')[(zoom+1)%3].click();lastTouch=0}else lastTouch=time});let drag
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
function pulse(el){if(el&&!reduce.matches)el.animate([{scale:.8},{scale:1.13,offset:.55},{scale:1}],{duration:285})}
function move(el,from,to,ms=300){
  el.style.translate=to
  if(!reduce.matches)el.animate([{translate:from},{translate:to}],{duration:ms,easing:'cubic-bezier(.2,.75,.2,1)'})
}
function trackLook(g,dy){
  const stage=g.n
  if(!g.outgoing){
    g.span=stage.clientHeight+58
    g.outgoing=document.createElement('div')
    g.outgoing.className='look-slide'
    g.outgoing.append(stage.querySelector('.model'))
    g.preview=g.outgoing.cloneNode(false)
    g.preview.setAttribute('aria-hidden','true')
    stage.append(g.outgoing,g.preview)
  }
  const direction=dy<0?1:-1
  if(direction!==g.direction){
    g.direction=direction
    g.next=adjacent(direction)
    g.preview.innerHTML='<div class="'+g.outgoing.firstChild.className+'">'+model(g.next)+'</div>'
  }
  g.offset=Math.max(-g.span,Math.min(g.span,dy))
  g.outgoing.style.translate='0 '+g.offset+'px'
  g.preview.style.translate='0 '+(g.offset+direction*g.span)+'px'
}
function settleLook(g,commit){
  const {outgoing,preview,direction,span,offset}=g
  let target=preview
  if(commit){
    openLook(g.next,null,true)
    const stage=room.querySelector('.stage')
    stage.querySelector('.scan')?.remove()
    target=document.createElement('div')
    target.className='look-slide'
    target.append(stage.querySelector('.model'))
    stage.append(outgoing,target)
    const chip=room.querySelector('.chip[aria-pressed=true]')
    if(!reduce.matches)chip.animate([{opacity:.5,transform:'translateY('+direction*10+'px)'},{opacity:1,transform:'none'}],{duration:240})
  }
  const keep=commit?target:outgoing,discard=commit?outgoing:target
  const clean=()=>{
    discard.remove()
    if(keep.isConnected)keep.replaceWith(keep.firstChild)
  }
  if(reduce.matches)return clean()
  const opts={duration:commit?330:205,easing:'cubic-bezier(.2,.78,.22,1)',fill:'forwards'}
  const slide=(el,from,to)=>el.animate([{translate:'0 '+from+'px'},{translate:'0 '+to+'px'}],opts)
  slide(discard,commit?offset:offset+direction*span,(commit?-1:1)*direction*span)
  slide(keep,commit?offset+direction*span:offset,0).onfinish=clean
  keep.classList.add('settling')
}
main.addEventListener('click',e=>{
  if(e.target.closest('.stage,.handle')&&performance.now()<ignoreClickUntil)e.stopImmediatePropagation()
},true)
let ignoreClickUntil=0
main.addEventListener('pointerdown',e=>{
  const n=e.target.closest('.stage,.handle,.photo')
  if(!n||!e.isPrimary)return
  if(n.matches('.stage')){
    if(pair){pair.play();pair.players.forEach(v=>v.getAnimations().forEach(a=>a.finish()))}
    const keep=n.querySelector('.settling')
    if(keep){
      keep.getAnimations().forEach(a=>a.cancel())
      n.replaceChildren(keep.firstChild)
    }
  }
  drag={n,x:e.clientX,y:e.clientY,id:e.pointerId,t:performance.now()}
  n.setPointerCapture(e.pointerId)
})
main.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return
  const {n,x,y}=drag,dx=e.clientX-x,dy=e.clientY-y
  if(!drag.axis&&Math.max(Math.abs(dx),Math.abs(dy))>6)drag.axis=n.matches('.handle')||Math.abs(dx)<Math.abs(dy)?'y':'x'
  if(!drag.axis)return
  if(drag.layer&& !videoLook(categoryStep(-Math.sign(dx)))){
    drag.layer.style.clipPath='inset(100% 0 0 0)'
    drag.layer=null
  }
  if(n.matches('.handle'))n.closest('article').style.translate='0 '+Math.max(0,dy)+'px'
  else if(pair&&drag.axis==='x'&&dx&&videoLook(categoryStep(-Math.sign(dx)))){
    n.style.translate='0 0'
    reveal(drag,dx)
  }
  else if(!cam&&drag.axis==='y'){
    if(!reduce.matches)trackLook(drag,dy)
  }else if(!cam)n.style.translate=dx*.5+'px 0'
})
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
  if(g.layer && (cancel||!videoLook(categoryStep(-Math.sign(dx))))){
    finishReveal(g,dx,false)
    g.layer=null
    if(cancel)return
  }
  if(axis==='y'&&!cam){
    const commit=!cancel&&(Math.abs(dy)>58||Math.abs(dy)>22&&dt<210)
    if(g.outgoing){
      trackLook(g,dy)
      settleLook(g,commit)
    }else if(commit)openLook(adjacent(-Math.sign(dy)),null,true)
    return
  }
  if(!cancel&&axis==='x'&&(Math.abs(dx)>48||Math.abs(dx)>20&&dt<200)){
    const next=categoryStep(-Math.sign(dx))
    if(pair&&videoLook(next)){

      finishReveal(g,dx,true)
      move(n,n.style.translate||'0 0','0 0')
      return
    }
    if(cam){cam=false;stop()}
    openLook(next,null,true)
    move($('.stage'),-Math.sign(dx)*82+'px 0','0 0',380)
    pulse(room.querySelector('.chip[aria-pressed=true]'));return
  }
  if(g.layer&&!cancel)finishReveal(g,dx,false)
  move(n,n.style.translate||'0 0','0 0')
  if(!cancel&&axis==='y'){if(dy< -65)buy();else if(dy>90)leave()}
}
function dismiss(){
 const a=$('article')
 if(!a||reduce.matches||a.querySelector('.picker,.account'))return closeSheet()
 a.animate([{transform:'translateY(0)'},{transform:'translateY(105%)'}],{duration:210,easing:'ease-in',fill:'forwards'}).finished.then(()=>{if(a.isConnected)closeSheet()})
}
main.addEventListener('pointerup',release)
main.addEventListener('pointercancel',release)
window.addEventListener('pagehide',stop)
document.onkeydown=e=>{if(e.key==='Escape'){if(!overlay.hidden)closeSheet();else if(!room.hidden)leave()}}
render();let match=location.hash.match(/^#look-(10|[0-9])$/);if(match)fit(+match[1]);for(let src of ['looks.webp','a53a6.webp',pic('52cac')]){let pre=new Image();pre.src=src}

