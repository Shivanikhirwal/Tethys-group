(()=>{
 const buttons=[...document.querySelectorAll('.applications button')]
 const panels=[...document.querySelectorAll('#applications article')]
 buttons.forEach((btn,i)=>btn.addEventListener('click',()=>{
  buttons.forEach(b=>b.setAttribute('aria-pressed',b===btn))
  panels.forEach((panel,j)=>{
   const rank=(j-i+panels.length)%panels.length
   panel.hidden=rank>2
   panel.style.order=rank
   if(!panel.hidden&&!matchMedia('(prefers-reduced-motion:reduce)').matches)
    panel.animate([{opacity:.3,translate:'0 8px'},{opacity:1,translate:'0 0'}],{duration:320})
  })
 }))
 const rail=document.querySelector('.material-track')

 const originals=[...rail.children]
 const reduced=matchMedia('(prefers-reduced-motion:reduce)')
 let x=0,velocity=0,down,moved=false,visible=false,last=0,hold=0
 rail.style.cssText='scroll-snap-type:none;touch-action:pan-y;cursor:grab;user-select:none'
 for(const a of originals){
  const clone=a.cloneNode(true)
  clone.setAttribute('aria-hidden','true');clone.tabIndex=-1;rail.append(clone)
 }
 const span=()=>rail.children[6].offsetLeft-rail.children[0].offsetLeft
 function paint(){
  const width=span()
  if(!width)return
  x=(x%width+width)%width;rail.scrollLeft=x
 }
 new IntersectionObserver(([entry])=>visible=entry.isIntersecting).observe(rail)
 function frame(now){
  requestAnimationFrame(frame)
  const dt=Math.min(40,now-last);last=now
  if(!visible||down||rail.querySelector(':focus-visible'))return
  if(Math.abs(velocity)>.15){x+=velocity;velocity*=.925}
  else if(!reduced.matches&&now>hold&&!rail.matches(':hover'))x+=.048*dt
  else return
  paint()
 }
 requestAnimationFrame(frame)
 rail.ondragstart=e=>e.preventDefault()
 rail.onpointerdown=e=>{down=e;moved=false;velocity=0}
 rail.onpointermove=e=>{
  if(!down)return
  const dx=down.clientX-e.clientX
  if(!moved&&Math.abs(dx)<5)return
  moved=true;rail.setPointerCapture(e.pointerId);velocity=dx;x+=dx;down=e;paint()
 }
 function release(){if(!down)return;down=null;hold=performance.now()+1300;if(reduced.matches)velocity=0}
 window.addEventListener('pointerup',release);rail.onpointercancel=release
 rail.addEventListener('click',e=>{if(moved&&e.detail)e.preventDefault()},true)
 rail.onfocusin=e=>{if(e.target.matches(':focus-visible')){x=e.target.offsetLeft-rail.children[0].offsetLeft;paint()}}
 document.querySelectorAll('.rail-nav button').forEach((btn,i)=>btn.onclick=()=>{
  velocity=0;hold=performance.now()+2200
  x+=(i?1:-1)*span()/originals.length;paint()
 })
})()
