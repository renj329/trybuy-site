// A projected twist of faceted glass, with a moving caustic and rising splinters.
function crystalRenderer(ctx,w,h,category){
 const scale=Math.min(w/390,h/700)
 const [top,base]=category==='Tops'?[.175,.48]:category==='Bottoms'?[.36,.92]:[.165,.93]
 const H=h*(base-top),W=Math.min(w*.34,h*.19,H*.4)
 const tau=Math.PI*2
 const flakes=Array.from({length:95},(_,i)=>({
  offset:Math.random(),theta:Math.random()*tau,depth:.38+.76*Math.random(),
  length:i%6===0?6+9*Math.random():.7+2*Math.random(),speed:.74+.49*Math.random()
 }))
 const prism=['#b1eaff','#e6dbff','#fff','#ffe2ca','#bddaff']
 const glow=ctx.createRadialGradient(0,0,0,0,0,1)
 glow.addColorStop(0,'#fff')
 glow.addColorStop(.14,'#f6faffeb')
 glow.addColorStop(.48,'#b2cafe62')
 glow.addColorStop(1,'#919dfa00')
 function flare(x,y,r,a){
  ctx.save()
  ctx.translate(x,y);ctx.globalAlpha=a
  ctx.scale(r*.68,r*.68)
  ctx.fillStyle=glow;ctx.fillRect(-1,-1,2,2)
  ctx.fillStyle='white'
  ctx.beginPath()
  ctx.moveTo(-.95,0);ctx.quadraticCurveTo(-.04,-.03,0,-.58)
  ctx.quadraticCurveTo(.04,-.03,.95,0);ctx.quadraticCurveTo(.04,.03,0,.58)
  ctx.quadraticCurveTo(-.04,.03,-.95,0);ctx.fill()
  ctx.restore()
 }
 function facet(a,b,c,fill,alpha){
  ctx.globalAlpha=alpha;ctx.fillStyle=fill
  ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.lineTo(...c);ctx.closePath();ctx.fill()
 }
 function ribbon(phase,extent,width,opacity,spin,reach){
  const points=[]
  for(let j=0;j<=36;j++){
   const u=j/36,v=u*reach
   const angle=phase+spin+v*5.7
   const envelope=Math.sin(Math.PI*u)
   const x=W*(Math.sin(angle)*.77*Math.pow(envelope,.72)+.15*v)
   const y=-H*v*extent
   const breadth=W*width*Math.pow(envelope,.76)*(.78+.24*Math.cos(angle*2.5))
   const edge=breadth*.82*Math.sin(angle*1.7)
   const slope=.68*Math.cos(angle)+.17
   points.push([[x-breadth,y-breadth*slope],[x+edge,y+edge*slope],[x+breadth,y+breadth*slope]])
  }
  for(let j=1;j<points.length;j++){
   const [a,b,c]=points[j-1],[d,e,f]=points[j]
   const shine=.5+.5*Math.sin(j*.74+spin*3+phase)
   const lit=opacity*(.18+shine**4*.63)
   facet(a,d,b,'#6379b9',opacity*.32)
   facet(d,e,b,prism[j%5],lit)
   facet(b,e,c,'#fff',lit*.94)
   facet(e,f,c,'#b4d2ff',opacity*.31)
  }
  for(const [edge,color,weight] of [[0,'#798ec5',1.8],[0,'#e1fbff',.8],[1,'#fff',1.25],[2,'#dbbcf9',2],[2,'#fff',.85]]){
   ctx.globalAlpha=opacity*(edge===1?.91:.72)
   ctx.lineWidth=weight*scale;ctx.strokeStyle=color
   ctx.beginPath()
   for(const point of points)ctx.lineTo(...point[edge])
   ctx.stroke()
  }
  const j=3+Math.floor(29*(.5+.5*Math.sin(spin+phase)))
  flare(...points[j][1],14*scale,opacity)
 }
 return (elapsed,t)=>{
  const a=Math.min(1,t*5,(1-t)*3.5)
  const reach=1-(1-Math.min(1,t*1.9))**3
  const spin=elapsed*3.6
  ctx.save();ctx.translate(w/2,h*base)
  // The beam and reflected pool stay local to the clothes.
  ctx.save();ctx.globalAlpha=a*.6
  ctx.scale(W*.86,H*reach*.39)
  ctx.fillStyle=glow;ctx.fillRect(-1,-1,2,2)
  ctx.restore()
  ctx.save();ctx.scale(W*1.15,12*scale);ctx.globalAlpha=a*.88
  ctx.fillStyle=glow;ctx.fillRect(-1,-1,2,2);ctx.restore()
  ctx.save();ctx.translate(0,-H*reach*.51);ctx.scale(23*scale,H*reach*.6)
  ctx.globalAlpha=a*.35;ctx.fillStyle=glow;ctx.fillRect(-1,-1,2,2);ctx.restore()
  ribbon(2.7,.82,.35,a*.75,spin,reach)
  ribbon(4.5,.65,.32,a*.81,spin,reach)
  ribbon(.3,1,.255,a,spin,reach)
  for(const d of flakes){
   const u=(d.offset+elapsed*.59*d.speed)%1
   const angle=d.theta+spin*.38
   const x=W*d.depth*Math.sin(angle)*(.46+.68*Math.sin(u*3))
   const y=-H*u*reach
   const k=a*Math.sin(u*Math.PI)*(.72+.28*Math.sin(angle*5))
   const r=d.length*scale
   if(d.length<5){
    ctx.globalAlpha=k;ctx.fillStyle=d.offset>.5?'#fff':'#b1c6ef'
    ctx.beginPath();ctx.arc(x,y,r*.59,0,tau);ctx.fill()
   }else{
    ctx.save();ctx.translate(x,y);ctx.rotate(angle+spin*.45)
    const tip=[0,-r],foot=[0,r*.74],left=[-r*.28,0],right=[r*.28,-r*.22]
    facet(tip,left,foot,'#7796d3',k*.67)
    facet(tip,right,foot,'white',k)
    facet(left,right,foot,'#d6eaff',k*.63)
    ctx.globalAlpha=k;ctx.strokeStyle='#fff';ctx.lineWidth=.85
    ctx.beginPath();ctx.moveTo(...left);ctx.lineTo(...tip);ctx.lineTo(...right);ctx.stroke()
    ctx.restore()
   }
  }
  const x=W*.19*Math.sin(spin),y=-H*.5*reach
  ctx.save();ctx.translate(x,y);ctx.rotate(-.62)
  const spectrum=ctx.createLinearGradient(-30,0,30,0)
  ;['#ffbc9500','#ffc393','#f8fcb2','#94f5ef','#89adff','#d49dff','#eba9ff00'].forEach((c,i)=>spectrum.addColorStop(i/6,c))
  ctx.globalAlpha=a*.64;ctx.fillStyle=spectrum
  ctx.beginPath();ctx.ellipse(0,0,31*scale,5*scale,0,0,tau);ctx.fill();ctx.restore()
  flare(x,y,39*scale,a);flare(0,0,27*scale,a)
  ctx.restore()
 }
}
