(()=>{
 const section=document.getElementById('clients')
 const slides=[...section.querySelectorAll('.client-slide')]
 const logos=[...section.querySelectorAll('.partner-list button')]
 const panel=section.querySelector('#client-panel'),play=section.querySelector('.loop-toggle')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let index=0,auto=!reduced.matches,visible=false,timer,x,y,animation
 function schedule(){
  clearTimeout(timer)
  panel.setAttribute('aria-live',auto?'off':'polite')
  play.textContent=auto?'Pause carousel':'Play carousel'
  if(auto&&visible&&!document.hidden)timer=setTimeout(()=>show(index+1),5500)
 }
 function show(next,user=false){
  const direction=next<index?-1:1
  index=(next+slides.length)%slides.length
  animation?.cancel()
  slides.forEach((s,i)=>{
   s.inert=i!==index
   s.setAttribute('aria-hidden',i!==index)
   logos[i].setAttribute('aria-pressed',i===index)
  })
  if(!reduced.matches)animation=slides[index].animate([{transform:'translateX('+direction*32+'px)',opacity:.5},{transform:'none',opacity:1}],{duration:340,easing:'ease-out'})
  schedule()
 }
 logos.forEach((button,i)=>button.onclick=()=>show(i,true))
 play.onclick=()=>{auto=!auto;schedule()}
 section.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault()
  show(index+(e.key==='ArrowLeft'?-1:1),true)
  logos[index].focus({preventScroll:true})
 }
 section.onfocusin=e=>{if(panel.contains(e.target)&&e.target.matches(':focus-visible')){auto=false;schedule()}}
 panel.ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY}
 panel.ontouchend=e=>{
  const dx=e.changedTouches[0].clientX-x
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-y))show(index+(dx<0?1:-1),true)
 }
 document.addEventListener('visibilitychange',schedule)
 reduced.onchange=()=>{auto=!reduced.matches;schedule()}
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule()},{threshold:.2}).observe(section)
 schedule()
})()

