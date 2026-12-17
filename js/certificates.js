(()=>{
 const section=document.querySelector('#certificates')
 const stage=section.querySelector('.certificate-stage')
 const heading=section.querySelector('.certificate-heading')
 const note=section.querySelector('.certificate-note')
 const cards=[...section.querySelectorAll('.certificate-cards a')]
 const motion=matchMedia('(prefers-reduced-motion:no-preference)')
 const mix=(a,b,t)=>a+(b-a)*t
 let scheduled=false
 function draw(){
  scheduled=false
  if(!section.classList.contains('moving'))return
  const h=stage.clientHeight,w=stage.clientWidth
  const progress=(parseFloat(getComputedStyle(stage).top)-section.getBoundingClientRect().top)/(section.offsetHeight-h)
  function ease(start,end){
   const f=Math.max(0,Math.min(1,(progress-start)/(end-start)))
   return f*f*(3-2*f)
  }
  const portrait=w<h*1.22
  const top=note.offsetTop+note.offsetHeight+16
  const rowHeight=(h-top)/(portrait?3:2)
  const gap=Math.min(w*.93/(portrait?3:5),rowHeight*1.14)
  const size=Math.min(gap*.78,(rowHeight-(portrait?70:48))*.75)
  const fan=Math.min(w*(portrait?.36:.16),h*.33)
  heading.style.opacity=1-ease(.06,.29)
  heading.style.translate='0 '+(-ease(.06,.29)*46)+'px'
  note.style.opacity=ease(.28,.48)
  cards.forEach((card,i)=>{
   const n=i-4,delay=(4-Math.abs(n))*.042
   const lift=ease(.06+delay,.29+delay)
   const settle=ease(.29+delay,.62+delay)
   const row=portrait?Math.floor(i/3):Number(i>=5)
   const col=portrait?i%3-1:row?i-6.5:i-2
   const width=mix(fan,size,settle)
   const angle=mix(n*(portrait?12:8),0,settle)
   const x=mix(n*fan*.85,col*gap,settle)
   const y=mix(h*.64+n*n*fan*.054,top+row*rowHeight,settle)-(lift-settle)*h*.49
   card.style.width=width+'px'
   card.style.transform='translate(-50%,0) translate('+x+'px,'+y+'px) rotate('+angle+'deg)'
   card.style.opacity=1-lift+settle
   card.lastElementChild.style.opacity=ease(.55+delay,.62+delay)
  })
 }
 function update(){
  if(!scheduled){scheduled=true;requestAnimationFrame(draw)}
 }
 function setup(){
  const moving=motion.matches&&innerHeight>=620&&innerWidth>=320
  section.classList.toggle('moving',moving)
  if(!moving){
   for(const el of [heading,note,...cards,...cards.map(a=>a.lastElementChild)])el.removeAttribute('style')
  }
  update()
 }
 section.addEventListener('focusin',e=>{
  if(section.classList.contains('moving')&&e.target.matches('a:focus-visible')){
   const top=section.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(stage).top)
   scrollTo({top:top+.92*(section.offsetHeight-stage.offsetHeight),behavior:'instant'})
  }
 })
 addEventListener('scroll',update,{passive:true})
 addEventListener('resize',setup)
 motion.addEventListener('change',setup)
 document.fonts.ready.then(update)
 setup()
})()
;
function revealScan(){
 const section=document.querySelector('#certificates')
 if(!section.classList.contains('moving') || !/^#scan-[1-9]$/.test(location.hash))return
 const stage=section.querySelector('.certificate-stage')
 const top=section.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(stage).top)
 scrollTo({top:top+.92*(section.offsetHeight-stage.offsetHeight),behavior:'instant'})
}
addEventListener('hashchange',revealScan)
addEventListener('load',revealScan)
document.querySelectorAll('.cert-summary a').forEach(a=>a.addEventListener('click',()=>{if(a.hash===location.hash)requestAnimationFrame(revealScan)}));
(()=>{
 const viewer=document.querySelector('#scan-viewer')
 if(!viewer?.showModal)return
 const image=viewer.querySelector('img')
 for(const link of document.querySelectorAll('.certificate-cards a')){
  link.setAttribute('aria-haspopup','dialog')
  link.addEventListener('click',event=>{
   if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
   event.preventDefault()
   viewer.querySelector('h3').textContent=link.textContent.trim()
   viewer.querySelector('a').href=image.src=link.href
   viewer.showModal()
  })
 }
 viewer.querySelector('button').onclick=()=>viewer.close()
 viewer.onclick=event=>{
  if(event.target!==viewer)return
  const r=viewer.getBoundingClientRect()
  if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)viewer.close()
 }
})()
