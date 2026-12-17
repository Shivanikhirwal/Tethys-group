(()=>{
 const video=document.querySelector('.ab-photo video')
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let visible=false
 function update(){
  if(!visible||motion.matches||document.hidden)video.pause()
  else video.play().catch(()=>{})
 }
 new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting
  update()
 }).observe(video)
 motion.addEventListener('change',update)
 document.addEventListener('visibilitychange',update)
})()

;(()=>{
 const topics=document.querySelector('.plant-stories')
 if(!topics)return
 const links=[...topics.querySelectorAll('a')]
 const images=links.map(link=>link.querySelector('img'))
 const stack=document.createElement('div')
 stack.className='photo-stack'
 stack.setAttribute('aria-hidden','true')
 const motion=matchMedia('(min-width:801px) and (min-height:600px) and (prefers-reduced-motion:no-preference)')
 let current=-1
 function select(i){
  if(current===i)return
  current=i
  links.forEach((link,j)=>{
   link.classList.toggle('current',i===j)
   images[j].style.zIndex=images.length-j
   images[j].style.setProperty('--depth',Math.max(0,j-i))
   images[j].classList.toggle('past',j<i)
  })
 }
 function track(){
  if(!motion.matches)return
  const mid=(innerHeight+document.querySelector('.mast').offsetHeight)/2
  const index=links.findIndex(link=>link.getBoundingClientRect().bottom>=mid)
  select(index<0?links.length-1:index)
 }
 function layout(){
  topics.classList.toggle('stacked',motion.matches)
  if(motion.matches){
   topics.prepend(stack)
   stack.append(...images)
   track()
  }else{
   stack.remove()
   current=-1
   links.forEach((link,i)=>{link.prepend(images[i]);link.classList.remove('current');images[i].removeAttribute('style');images[i].classList.remove('past')})
  }
 }
 links.forEach((link,i)=>{
  for(const type of ['pointerenter','focus'])link.addEventListener(type,()=>{if(motion.matches)select(i)})
 })
 topics.addEventListener('pointerleave',track)
 motion.addEventListener('change',layout)
 addEventListener('scroll',track,{passive:true})
 addEventListener('resize',track)
 layout()
})()


;(()=>{
 const area=document.querySelector('#our-purpose')
 if(!area)return
 const surface=area.querySelector('.vision-surface')
 const trail=area.querySelector('#plant-trail')
 const reduced=matchMedia('(prefers-reduced-motion:reduce)')
 const photos=['line','about-pitch','tanks','vision-water','yard','quality-analyst'].map(name=>{
  const photo=new Image()
  photo.alt=''
  photo.src='images/'+name+'.webp'
  trail.append(photo)
  return photo
 })
 let previousX=0,previousY=0,number=0
 function reveal(x,y,click){
  const photo=photos[number++%photos.length]
  const angle=number%2?8:-8
  const inset=photo.offsetWidth*.58
  photo.style.left=Math.max(inset,Math.min(area.clientWidth-inset,x))+'px'
  photo.style.top=Math.max(inset,Math.min(area.clientHeight-inset,y))+'px'
  photo.style.zIndex=number
  photo.getAnimations().forEach(animation=>animation.cancel())
  const resting='translate(-50%,-50%) rotate('+angle+'deg)'
  if(reduced.matches){
   photo.style.transform=resting
   photo.style.opacity='1'
   clearTimeout(photo.hideTimer)
   photo.hideTimer=setTimeout(()=>photo.style.opacity='',2300)
   return
  }
  photo.animate([
   {opacity:0,transform:'translate(-50%,-35%) scale(.64)'},
   {opacity:1,transform:resting,offset:.18},
   {opacity:1,transform:resting,offset:click?.77:.48},
   {opacity:0,transform:'translate(-50%,-78%) rotate('+angle*1.5+'deg) scale(.9)'}
  ],{duration:click?2100:950,easing:'ease-out'})
 }
 area.addEventListener('pointermove',event=>{
  if(reduced.matches||event.pointerType!=='mouse')return
  const bounds=area.getBoundingClientRect()
  const x=event.clientX-bounds.left,y=event.clientY-bounds.top
  if(Math.hypot(x-previousX,y-previousY)<95)return
  previousX=x;previousY=y
  reveal(x,y,false)
 })
 surface.addEventListener('click',event=>{
  const rect=area.getBoundingClientRect()
  const x=event.detail?event.clientX-rect.left:rect.width/2
  const y=event.detail?event.clientY-rect.top:rect.height/2
  const mobile=rect.width<800
  reveal(x,Math.abs(y-rect.height/2)<100?rect.height*.21:y,true)
  reveal(rect.width*(mobile?.28:.23),rect.height*(mobile?.18:.25),true)
  reveal(rect.width*(mobile?.72:.77),rect.height*(mobile?.82:.75),true)
 })
})()

