const $=s=>document.querySelector(s),home=$('#home'),room=$('#room'),overlay=$('#overlay'),main=$('main'),out=$('output')
const assets=["658ac195e2fbcc1c.png","9cee0d88d7fb1d70.png","0f3e9b6e73eee9dd.png","26c4770fd0613d81.png","0a5272e9da76c2e4.png","fd3db4bb942ff82f.png","005c13ee15a06438.png","2b5012b77e6a9da8.png","d7643dcc4d3a7a2e.png","52cacbe28715752e.png","c8b6982f082c4f91.png","eb56a5968a916f1b.png","ff6747ca822c7202.png","4e632d84f811f0c1.png","0c259552c6f003ec.png","bb53d1ec79bd931c.png","4a63a3825d026950.png","b496c10df70ffbf1.png","7a9f4a495db0d788.png","36c9d7777045e49a.png","fcd9bcb50ef36579.png","41cca0c106fe09cc.png","5943d7f60209eda9.png","4d61b8788283b999.png","3ea1106d957b0b87.png","c69e45dc9ea63118.png","1abbca501afcd0ac.png"]
const pic=k=>'a/'+assets.find(x=>x.startsWith(k))
const products=[
['Studio Bomber','658ac',628,'Tops','52cac','Charcoal'],
['Petal Mini','9cee0',890,'Dresses',0,'Blush'],
['Satin Halter','0f3e9',560,'Dresses',1,'Pistachio'],
['Marina Polo','26c47',420,'Tops',2,'Sky blue'],
['Denim Overshirt','0a527',640,'Tops',3,'Ink'],
['Rose Tie Top','0c259',380,'Tops',4,'Dusty pink'],
['Crochet Mini','4e632',770,'Dresses',5,'Ivory'],
['Pleated Trouser','c8b69',520,'Bottoms','36c9d','Black']]
let saved=JSON.parse(localStorage.tbSaved||'[]'),page='Closet',filter='All',current=0,zoom=0,cam=false,query='',timer,run=0,stream,photo='',size='M',favOnly=false,origin=0,source='',customURL='',front=true
const cat=['All','Tops','Dresses','Bottoms','Saved'],icon=n=>'<i data-lucide="'+n+'"></i>',icons=()=>lucide.createIcons({attrs:{'aria-hidden':'true'}})
const btn=(act,n,label,cls='round')=>'<button class="'+cls+'" aria-label="'+label+'" data-a="'+act+'">'+icon(n)+'</button>'
const img=k=>'<img alt="" src="'+pic(k)+'">',primary=(a,t)=>'<button class=primary data-a="'+a+'">'+t+'</button>',avatar=()=>photo||pic('fd3db')
function toast(t){clearTimeout(timer);out.innerText=t;timer=setTimeout(()=>out.innerText='',1900)}
function list(){return products.map((_,i)=>i).filter(i=>(page==='Profile'||filter==='Saved'?saved.includes(i):filter==='All'||products[i][3]===filter)&&products[i].join(' ').toLowerCase().includes(query.toLowerCase().trim()))}
function cards(ids){return (customURL&&page==='Closet'&&filter==='All'?'<div class=product><button data-a=custom><img src='+customURL+'><b>My item</b><small>Photo preview</small></button></div>':'')+ids.map(i=>{let [name,k,price]=products[i];return `<div class=product><button data-a="try:${i}">${img(k)}<b>${name}</b><small>¥${price}</small></button>${btn('fav:'+i,saved.includes(i)?'check':'plus',saved.includes(i)?'Remove from saved':'Save item','round '+(saved.includes(i)?'dark':''))}</div>`}).join('')||'<div class="empty stack"><h2>'+(query?'No matches':'No saved looks yet')+'</h2>'+primary('all','Explore closet')+'</div>'}
function render(scroll=0){home.hidden=false;room.hidden=true;stop();home.innerHTML=`<div class=scroll><header>${page==='Search'?`<label class=field>${icon('search')}<input placeholder="Search for items" type=search></label>${btn('all','x','Cancel')}`:`<h1>${page==='Profile'?'Profile':'Try <em>&</em> Buy'}</h1><div class=closetTitle>${btn('add','plus','Add clothing')}${btn(page==='Profile'?'login':'camera',page==='Profile'?'user-round-cog':'camera',page==='Profile'?'Account':'Camera')}</div>`}</header>
${page==='Profile'?`<div class=profile><div class=avatar style="background-image:url(${avatar()})"></div><h2>${localStorage.tbUser?'My wardrobe':'Guest'}</h2><button class=glass data-a=model>My model</button> <button class=glass data-a=login>${localStorage.tbUser?'Account':'Sign in'}</button></div><h2 style="margin:0 16px 22px">Saved items · ${saved.length}</h2>`:`<div class=tabs>${cat.map(c=>'<button class="'+(filter===c?'active':'')+'" data-a="filter:'+c+'">'+c+'</button>').join('')}</div>`}
<div class=grid>${cards(list())}</div></div><div class="dock row"><nav>${['Closet','Search','Profile'].map((c,i)=>btn('page:'+c,['house','search','user-round'][i],c,page===c?'on':'')).join('')}</nav><button class=avatar data-a=resume aria-label="Fitting room" style="background-image:url(${avatar()})"></button></div>`;icons();$('.scroll').scrollTop=scroll;if($('.tabs .active'))$('.tabs').scrollLeft=Math.max(0,$('.tabs .active').offsetLeft-130);if(page==='Search'){let q=$('input[type=search]');q.value=query;q.oninput=()=>{query=q.value;$('.grid').innerHTML=cards(list());icons()};q.focus()}}
function stop(){stream?.getTracks().forEach(t=>t.stop());stream=null}
function model(i){let v=products[i][4];return typeof v==='string'?img(v):'<div class=sprite style="--pos:'+([18,269,519,771,1020,1271][v]/1286*100)+'%"></div>'}
function closeSheet(){overlay.hidden=true;overlay.innerHTML=''}
function sheet(body){overlay.innerHTML='<article><button aria-label="Close" data-a=close class=handle></button><div class=stack>'+body+'</div></article>';overlay.hidden=false;icons()}
function actions(){return ['Buy','Save','Share'].map((s,i)=>`<button data-a="${s}" class="${i===1&&saved.includes(current)?'liked':''}"><span class=round>${icon(['shopping-bag','heart','share'][i])}</span>${i===1&&saved.includes(current)?'Saved':s}</button>`).join('')}
function fit(i,rect){let token=++run;current=i;size='M';closeSheet();home.hidden=true;room.hidden=false;let d=products[i];room.innerHTML=`<div class=stage><div class="model ${['','upper','lower'][zoom]}">${rect&&i===0?'<img src=a53a6.png>':model(i)}</div></div><div class=bar>${btn('back','chevron-left','Back')}${btn('camera','camera','Camera')}</div><div class=actions>${actions()}</div><div class="zoom glass">${['Full','Upper','Lower'].map((v,j)=>'<button data-a="zoom:'+j+'" class="'+(j===zoom?'on':'')+'">'+v+'</button>').join('')}</div><div class=rail>${[[d[1],d[0],'¥'+d[2],'Buy'],['26c47','Select','Tops','pick:Tops'],['c8b69','Select','Bottoms','pick:Bottoms'],['9cee0','Select','Dresses','pick:Dresses']].map(([k,n,t,a])=>`<button class=chip data-a="${a}">${img(k)}<span>${n}<small>${t}</small></span>${icon('chevron-right')}</button>`).join('')}</div>`;icons()
let m=$('.model');if(rect){let el=new Image();el.src=pic(d[1]);el.className='fly';let b=main.getBoundingClientRect();Object.assign(el.style,{left:rect.left-b.left+'px',top:rect.top-b.top+'px',width:rect.width+'px',height:rect.height+'px'});room.append(el);let dx=b.left+b.width/2-rect.left-rect.width/2,dy=b.top+b.height*.37-rect.top-rect.height/2;el.animate([{opacity:1},{transform:'translate('+dx+'px,'+dy+'px) scale(.55)',opacity:0}],{duration:590,easing:'cubic-bezier(.2,.7,.3,1)',fill:'forwards'}).finished.then(()=>el.remove());if(i===0)setTimeout(()=>{if(run===token){m.innerHTML=model(i);m.firstChild.classList.add('intro')}},530)}
m.animate([{opacity:0},{opacity:1}],{duration:350});let beam=document.createElement('div');beam.className='scan';m.after(beam);beam.onanimationend=()=>beam.remove();if(cam)cameraView()}
async function cameraView(){stop();room.insertAdjacentHTML('afterbegin','<img class=photo src="'+pic('b496c')+'">');$('.stage').hidden=true;$('.zoom').hidden=true;$('.bar').innerHTML=btn('back','chevron-left','Back')+btn('camera','shirt','Fitting room');$('.bar').insertAdjacentHTML('beforeend',btn('live','video','Live camera'));icons();toast('Camera preview')}
async function live(){if(stream){stop();$('.photo').outerHTML='<img class=photo src="'+pic('b496c')+'">';return}let t=run;try{let s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:false});if(run!==t||!cam||room.hidden){s.getTracks().forEach(t=>t.stop());return}stream=s;$('.photo').outerHTML='<video class=photo muted autoplay playsinline style="transform:scaleX(-1)"></video>';$('.photo').srcObject=s}catch{toast('Camera unavailable · Preview mode')}}
function save(i){saved=saved.includes(i)?saved.filter(x=>x!==i):[i,...saved];localStorage.tbSaved=JSON.stringify(saved);toast(saved.includes(i)?'Saved to profile':'Removed from saved');if(!room.hidden){$('.actions').innerHTML=actions();icons()}else render($('.scroll').scrollTop)}
function buy(){let [n,k,p,c,v,color]=products[current];sheet(`<img class=hero src="${pic(k)}"><div class="row between"><h2>${n}</h2><b>¥${p}</b></div><p>${color} · ${c}</p><div class=choice>${['XS','S','M','L','XL'].map(s=>'<button class="'+(size===s?'dark':'glass')+'" data-a="size:'+s+'">'+s+'</button>').join('')}</div>${primary('order','Buy Now')}`)}
function row(a,ic,t,s=''){return `<button class="sheetrow glass row" data-a="${a}">${icon(ic)}<b>${t}<small>${s}</small></b>${icon('chevron-right')}</button>`}
function share(){sheet('<div class=portrait><div class=model>'+model(current)+'</div></div><div class="row between"><h2>'+products[current][0]+'</h2>'+btn('download','download','Download look')+'</div>'+primary('send','Share look'))}
async function download(){const canvas=document.createElement('canvas');canvas.width=900;canvas.height=1350;let ctx=canvas.getContext('2d'),im=new Image(),v=products[current][4];im.src=typeof v==='number'?'looks.png':pic(v);await im.decode();ctx.fillStyle='#fff';ctx.fillRect(0,0,900,1350);let w=typeof v==='number'?250:im.width,h=im.height,z=Math.min(880/w,1220/h);ctx.drawImage(im,typeof v==='number'?[18,269,519,771,1020,1271][v]:0,0,w,h,(900-w*z)/2,20,w*z,h*z);ctx.fillStyle='#191d17';ctx.font='bold 34px DM';ctx.textAlign='center';ctx.fillText('Try & Buy   /   '+products[current][0],450,1300);let a=document.createElement('a');a.href=canvas.toDataURL('image/jpeg',.94);a.download='TryBuy-look.jpg';a.click()}

function login(){if(localStorage.tbUser)return sheet('<h2>My account</h2>'+row('model','user','My model')+primary('logout','Sign out'));sheet('<div class=welcome></div><h2>Try & Buy</h2><label class=field><input id=email type=email placeholder="Email address"></label><label class=field><input id=code inputmode=numeric maxlength=6 placeholder="Verification code"><button data-a=get>Get code</button></label><p id=hint>Demo access</p><button class=primary disabled data-a=verify>Continue with email</button>'+row('guest','user-round','Continue as guest'));let valid=()=>{$('[data-a=verify]').disabled=!$('#email').value||!$('#email').validity.valid||!/^\d{6}$/.test($('#code').value)};$('#code').oninput=$('#email').oninput=valid}
function profile(){sheet('<h2>My model</h2><div class=portrait><div class=model>'+model(current)+'</div></div>'+row('upload','image','Choose profile photo','Local preview only')+primary('measure','Model preferences'))}
let uploading=false
$('#upload').onchange=e=>{let file=e.target.files[0];if(!file)return;let url=URL.createObjectURL(file);if(uploading){sheet('<h2>Clothing preview</h2><img class=hero src="'+url+'">'+primary('import','Add to closet'));source=url}else{photo=url;render();profile()}e.target.value=''}
function openLook(i,r){if(!home.hidden){origin=$('.scroll').scrollTop;history.pushState({},'','#look-'+i)}else history.replaceState({},'','#look-'+i);zoom=0;fit(i,r)}
function leave(){closeSheet();run++;cam=false;stop();history.replaceState({},'',location.pathname+location.search);render(origin)}
window.onpopstate=leave
document.onclick=async e=>{if(e.target===overlay)return closeSheet();let b=e.target.closest('[data-a]');if(!b)return;let [a,v]=b.dataset.a.split(':'),i=+v,d=products[current];switch(a){
case 'page':case 'all':case 'guest':closeSheet();page=v||'Closet';filter='All';query='';render();break
case 'filter':filter=v;render();break
case 'fav':save(i);break
case 'try':cam=false;openLook(i,b.querySelector('img').getBoundingClientRect());break
case 'resume':openLook(current);break
case 'finish':case 'back':leave();break
case 'close':closeSheet();break
case 'camera':cam=!cam;if(!cam)stop();openLook(current);break
case 'live':await live();break
case 'Save':save(current);break
case 'zoom':zoom=i;$('.model').className='model '+['','upper','lower'][i];document.querySelectorAll('.zoom button').forEach((n,j)=>n.classList.toggle('on',i===j));break
case 'pick':sheet('<div class="row between"><h2>'+v+'</h2>'+btn('add','plus','Add clothing')+'</div><div class=grid style="padding:0 0 16px">'+products.map((p,j)=>p[3]===v?'<div class=product><button data-a="wear:'+j+'">'+img(p[1])+'<b>'+p[0]+'</b><small>¥'+p[2]+'</small></button></div>':'').join('')+'</div>');break
case 'wear':cam=false;stop();openLook(i,b.querySelector('img').getBoundingClientRect());break
case 'Buy':buy();break
case 'size':size=v;document.querySelectorAll('.choice button').forEach(n=>n.className=n===b?'dark':'glass');break
case 'order':sheet('<h2>Order preview</h2><div class=row><img class=thumb src="'+pic(d[1])+'"><div><b>'+d[0]+'</b><p>'+d[5]+' · '+size+'</p></div></div><div class="row between"><b>Total</b><h2>¥'+d[2]+'</h2></div><p>Demo checkout · No payment</p>'+primary('done','Confirm preview'));break
case 'done':sheet('<h2>Look saved</h2><p>Demo complete · No order placed</p>'+primary('finish','Back to closet'));if(!saved.includes(current))save(current);break
case 'Share':share();break
case 'download':download().catch(()=>toast('Could not save image'));break
case 'send':{let url=location.href;try{if(navigator.share)await navigator.share({title:'Try & Buy',url});else{await navigator.clipboard.writeText(url);toast('Link copied')}}catch(err){if(err.name!=='AbortError')toast('Sharing unavailable')}break}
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
let start;main.addEventListener('pointerdown',e=>{start=[e.clientX,e.clientY,e.target.closest('.stage,.handle,.photo')]})
main.addEventListener('pointerup',e=>{if(!start?.[2])return;let [x,y,n]=start,dx=e.clientX-x,dy=e.clientY-y;start=null;if(n.matches('.handle')){if(dy>38)closeSheet();return}if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)){if(cam){cam=false;stop()}openLook((current+(dx>0?products.length-1:1))%products.length);$('.stage').animate([{transform:'translateX('+(-Math.sign(dx)*55)+'px)'},{transform:'none'}],{duration:380,easing:'ease-out'})}else if(dy< -60)buy();else if(dy>74)leave()})
document.onkeydown=e=>{if(e.key==='Escape'){if(!overlay.hidden)closeSheet();else if(!room.hidden)leave()}}
render();let match=location.hash.match(/^#look-([0-7])$/);if(match)fit(+match[1]);for(let src of ['looks.png','a53a6.png',pic('52cac')]){let pre=new Image();pre.src=src}

