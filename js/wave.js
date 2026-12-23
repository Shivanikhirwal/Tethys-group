// A shallow perspective mesh echoes the flow of material through the plant.
(()=>{
 const motion=matchMedia('(prefers-reduced-motion:no-preference)')
 const active=new Set()
 let task=0,last=0
 function animate(time){
  task=0
  if(document.hidden||!active.size)return
  if(time-last>55||!motion.matches){
   active.forEach(draw=>draw(motion.matches?time*.00023:0))
   last=time
  }
  if(motion.matches)start()
 }
 function start(){if(!task&&active.size&&!document.hidden)task=requestAnimationFrame(animate)}
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
   const draw=entry.target.drawMesh
   if(entry.isIntersecting)active.add(draw)
   else active.delete(draw)
  }
  start()
 })
 document.querySelectorAll('.markets,#updates,#companies,.inside-plant,#vision').forEach(section=>{
  const canvas=document.createElement('canvas')
  canvas.className='wave-mesh'
  canvas.setAttribute('aria-hidden','true')
  section.classList.add('wave-field')
  section.append(canvas)
  const ctx=canvas.getContext('2d')
  const right=section.matches('#vision,.inside-plant')
  let width,height,gradient
  function resize(){
   const dpr=Math.min(devicePixelRatio,1.5)
   width=canvas.clientWidth;height=canvas.clientHeight
   canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr)
   ctx.setTransform(dpr,0,0,dpr,0,0)
   gradient=ctx.createLinearGradient(0,0,width,0)
   gradient.addColorStop(0,'#4864b2')
   gradient.addColorStop(.5,'#79b370')
   gradient.addColorStop(1,'#89a133')
   if(!motion.matches)canvas.drawMesh(0)
   else if(active.has(canvas.drawMesh))start()
  }
  canvas.drawMesh=time=>{
   ctx.clearRect(0,0,width,height)
   ctx.strokeStyle=ctx.fillStyle=gradient
   const cols=Math.ceil(width/18)
   for(let row=0;row<23;row++){
    const depth=1/(1+row*.065)
    ctx.lineWidth=.85*depth+.25
    ctx.globalAlpha=.26*depth
    ctx.beginPath()
    for(let col=0;col<=cols;col++){
     const u=col/cols,x=u*width
     const phase=(right?1-u:u)*6.6+row*.085+time
     const wave=Math.sin(phase)*.19+Math.cos(phase*1.8-time*.56)*.064
     const y=height*(.14+depth*(.7+wave))
     if(!col)ctx.moveTo(x,y)
     else ctx.lineTo(x,y)
     if(row%4===0&&col%3===0){
      ctx.fillRect(x-1.4*depth,y-1.4*depth,2.8*depth,2.8*depth)
     }
    }
    ctx.stroke()
   }
  }
  resize()
  new ResizeObserver(resize).observe(canvas)
  observer.observe(canvas)
 })
 motion.addEventListener('change',start)
 document.addEventListener('visibilitychange',start)
})()
