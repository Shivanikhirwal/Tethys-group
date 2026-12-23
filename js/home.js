const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const hero=$('#start')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const film=hero.querySelector('video')
const toggle=hero.querySelector('button')
let visible=false, paused=reduced.matches || !!navigator.connection?.saveData
function syncFilm(){
 if(!visible || document.hidden || paused){
  film.pause()
  return
 }
 if(!film.hasAttribute('src'))film.src=film.dataset.src
 film.play().catch(error=>{
  if(error.name!=='AbortError') paused=true
 })
}
function showState(){
 toggle.setAttribute('aria-label',film.paused?'Play film':'Pause film')
 toggle.classList.toggle('playing',!film.paused)
}
film.addEventListener('play',showState)
film.addEventListener('pause',showState)
toggle.onclick=()=>{paused=!film.paused;syncFilm()}
reduced.addEventListener('change',()=>{paused=reduced.matches || !!navigator.connection?.saveData;syncFilm()})
document.addEventListener('visibilitychange',syncFilm)
showState()
new IntersectionObserver(([entry])=>{
 visible=entry.isIntersecting
 hero.classList.toggle('visible',visible)
 syncFilm()
}).observe(hero)
const samples=$('#samples')
if(samples)new IntersectionObserver(([entry],watch)=>{
 if(!entry.isIntersecting)return
 watch.disconnect()
 import('./samples.js?v=7').then(m=>m.initSamples())
},{rootMargin:'100% 0px'}).observe(samples)
const panels=all('.panel')
panels.forEach(p=>{
 const open=()=>panels.forEach(el=>{
  el.classList.toggle('open',el===p)
  el.querySelector('button').setAttribute('aria-expanded',el===p)
 })
 p.onpointerenter=e=>{if(e.pointerType==='mouse')open()}
 p.querySelector('button').onclick=open
 p.onfocusin=open
})
