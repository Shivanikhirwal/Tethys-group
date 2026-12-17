(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const mouse=matchMedia('(hover: hover) and (pointer: fine)')
 const cursor=document.createElement('div')
 cursor.className='tethys-pointer'
 cursor.setAttribute('aria-hidden','true')
 cursor.innerHTML='<i class="trail"></i><i class="point"></i>'
 const [trail,point]=cursor.children
 let frame=0,x=0,y=0,tx=0,ty=0,scale=1,wanted=1,last=0
 const move=(node,a,b,k=1)=>node.style.transform='translate3d('+a+'px,'+b+'px,0) scale('+k+')'
 function draw(now){
  const k=1-Math.exp(-Math.min(50,now-last)/65)
  last=now
  x+=(tx-x)*k;y+=(ty-y)*k;scale+=(wanted-scale)*k
  move(trail,x,y,scale)
  frame=Math.abs(x-tx)+Math.abs(y-ty)+40*Math.abs(scale-wanted)>.12?requestAnimationFrame(draw):0
 }
 function hide(){cursor.classList.remove('on');cancelAnimationFrame(frame);frame=0}
 function styleAt(el){
  if(!el||el.closest('input, textarea, select, [contenteditable=true], iframe'))return hide()
  const hot=!!el.closest('a,button,summary,label')
  cursor.classList.toggle('hot',hot)
  cursor.classList.toggle('is-dark',!!el.closest('#start,#lab,.operations,.materials,.people,.mast,.commitment,footer,.reach,.primary'))
  wanted=hot?1.32:1
  if(!frame){last=performance.now();frame=requestAnimationFrame(draw)}
 }
 function track(e){
  if(e.pointerType!=='mouse')return hide()
  tx=e.clientX;ty=e.clientY
  if(!cursor.classList.contains('on')){x=tx;y=ty;move(trail,x,y);cursor.classList.add('on')}
  move(point,tx,ty)
  styleAt(e.target)
 }
 function setup(){
  hide()
  if(mouse.matches&&!reduce.matches){
   document.body.append(cursor)
   window.addEventListener('pointermove',track,{passive:true})
  }else{cursor.remove();window.removeEventListener('pointermove',track)}
 }
 setup()
 mouse.addEventListener('change',setup)
 reduce.addEventListener('change',setup)
 document.documentElement.addEventListener('pointerleave',hide)
 window.addEventListener('blur',hide)
 document.addEventListener('keydown',hide)
 document.addEventListener('visibilitychange',hide)
 document.addEventListener('scrollend',()=>{if(cursor.classList.contains('on'))styleAt(document.elementFromPoint(tx,ty))})

 // Soften stepped desktop wheels, retaining native touch, trackpad and pinned scene control.
 let goal=0,scrollFrame=0,previous=0
 function stop(){cancelAnimationFrame(scrollFrame);scrollFrame=0}
 function smooth(now){
  goal=Math.max(0,Math.min(goal,document.documentElement.scrollHeight-innerHeight))
  const remaining=goal-window.scrollY
  const delta=Math.min(50,now-previous)
  previous=now
  if(Math.abs(remaining)<1.5){window.scrollTo({top:goal,behavior:'instant'});scrollFrame=0;return}
  const step=Math.sign(remaining)*Math.max(1,Math.abs(remaining)*(1-Math.exp(-delta/85)))
  window.scrollTo({top:window.scrollY+step,behavior:'instant'})
  scrollFrame=requestAnimationFrame(smooth)
 }
 function wheel(e){
  if(!e.cancelable||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey||e.deltaX||!e.deltaY||e.deltaMode===2||
     e.target.closest('textarea,input,select,iframe,nav,#start,#samples,[contenteditable=true]')||
     (e.deltaMode===0&&(Math.abs(e.deltaY)<80||!Number.isInteger(e.deltaY))))return stop()
  const delta=e.deltaY*(e.deltaMode===1?20:1)
  const current=window.scrollY
  const end=document.documentElement.scrollHeight-innerHeight
  if((current<=0&&delta<0)||(current>=end-1&&delta>0))return stop()
  e.preventDefault()
  if(!scrollFrame||Math.sign(goal-current)!==Math.sign(delta))goal=current
  goal=Math.min(end,Math.max(0,goal+delta))
  if(!scrollFrame){previous=performance.now();scrollFrame=requestAnimationFrame(smooth)}
 }
 function scrolling(){
  stop();window.removeEventListener('wheel',wheel)
  if(mouse.matches&&!reduce.matches)window.addEventListener('wheel',wheel,{passive:false})
 }
 scrolling()
 for(const pref of [mouse,reduce])pref.addEventListener('change',scrolling)
 for(const event of ['keydown','pointerdown','touchstart','resize','hashchange','blur'])window.addEventListener(event,stop,{passive:true})

 // Animate the corporate content only. No wrappers or transformed scrolling containers.
 if(!('IntersectionObserver'in window)||!Element.prototype.animate)return
 const running=new Set()
 const watch=new IntersectionObserver(items=>{
  for(const {target:el,isIntersecting} of items){
   if(!isIntersecting)continue
   if(!document.body.classList.contains('homepage'))watch.unobserve(el)
   if(reduce.matches||el.matches(':focus-within')||[...running].some(a=>a.effect.target===el))continue
   const media=el.matches('img,.mosaic,.gallery a,.people-row a,.material-track a')
   const title=el.matches('h1,h2')
   const frames=media?[{scale:'.89',opacity:0},{scale:'1',opacity:1}]:
    title?[{transform:'perspective(700px) rotateX(-72deg)',transformOrigin:'top',opacity:0},{transform:'perspective(700px) rotateX(0deg)',transformOrigin:'top',opacity:1}]:
    [{transform:'translateY(45px)',opacity:0},{transform:'translateY(0)',opacity:1}]
   const sequence=el.matches('article,.division,.foot>div,.partner-list button,.docs a,.gallery a,.office,.people-row a,.material-track a')
   const delay=sequence&&innerWidth>760?Math.min(4,[...el.parentElement.children].indexOf(el))*110:0
   const target=el.matches('.partner-list button')?el.querySelector('img'):el
   const animation=target.animate(frames,{duration:media?1150:title?980:830,easing:'cubic-bezier(.16,.68,.24,1)',delay,fill:'backwards'})
   running.add(animation)
   animation.finished.catch(()=>{}).finally(()=>running.delete(animation))
  }
 },{rootMargin:'0px 0px -7% 0px',threshold:0.08})
 document.querySelectorAll('.camp :is(h1,h2,.mosaic,.division,.feature,.sectors,.people-row a,.material-track a,.commitment>div,.commitment>img,.partner-list button,.client-feedback,article,.gallery a,.docs a,.office,.foot>div,.liaison>div,#business,#enquiry .pair>div)').forEach(el=>watch.observe(el))
 document.addEventListener('focusin',e=>{for(const anim of running)if(anim.effect.target.contains(e.target))anim.finish()})
 reduce.addEventListener('change',()=>{if(reduce.matches)for(const anim of running)anim.finish()})
})()

