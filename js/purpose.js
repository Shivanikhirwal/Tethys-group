// Paint short-lived squares directly over the image without covering captions.
(()=>{
 const motion=matchMedia('(prefers-reduced-motion:no-preference)')
 for(const area of document.querySelectorAll('[data-pixels]')){
  const layer=document.createElement('canvas')
  layer.className='pixel-layer'
  layer.setAttribute('aria-hidden','true')
  area.append(layer)
  const ctx=layer.getContext('2d')
  const tiles=new Map()
  let frame=0,size=0
  function resize(){
   layer.width=area.clientWidth
   layer.height=area.clientHeight
   size=Math.max(15,Math.round(layer.width/32))
   tiles.clear()
  }
  new ResizeObserver(resize).observe(area)
  function paint(now){
   ctx.clearRect(0,0,layer.width,layer.height)
   if(!motion.matches)tiles.clear()
   for(const [key,tile] of tiles){
    const age=(now-tile.time)/520
    if(age>=1){tiles.delete(key);continue}
    ctx.globalAlpha=tile.alpha*(1-Math.max(0,age))**2
    ctx.fillStyle=tile.color
    ctx.fillRect(tile.x*size,tile.y*size,size,size)
   }
   frame=tiles.size?requestAnimationFrame(paint):0
  }
  function burst(x,y){
   if(!motion.matches||!size)return
   const cx=Math.floor(x/size),cy=Math.floor(y/size)
   for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++){
    const distance=Math.hypot(dx,dy)
    if(distance&&Math.random()>.54/distance)continue
    const x=cx+dx,y=cy+dy
    tiles.set(x+','+y,{x,y,time:performance.now(),alpha:.75/(1+distance*.4),color:Math.random()<.22?'#a4bc38':'#09182e'})
   }
   if(!frame)frame=requestAnimationFrame(paint)
  }
  area.addEventListener('pointermove',event=>{
   if(event.pointerType==='touch')return
   const bounds=area.getBoundingClientRect()
   burst(event.clientX-bounds.left,event.clientY-bounds.top)
  })
  area.addEventListener('focusin',()=>burst(layer.width*.7,layer.height*.5))
  const observer=new IntersectionObserver(entries=>{
   if(entries[0].isIntersecting){
    resize()
    for(let i=0;i<5;i++)burst(Math.random()*layer.width,Math.random()*layer.height)
    observer.disconnect()
   }
  },{threshold:.2})
  observer.observe(area)
 }
})()
