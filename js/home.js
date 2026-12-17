import {initSamples} from './samples.js?v=6'
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const hero=$('#start')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function appear(el){
 if(!reduced.matches)window.Motion?.animate(el,{opacity:[.25,1],transform:['translateY(18px)','translateY(0px)']},{duration:.65,ease:'easeOut'})
}
const observer=new IntersectionObserver(entries=>{
 for(const entry of entries)if(entry.isIntersecting){
  appear(entry.target)
  observer.unobserve(entry.target)
 }
})
all('main section:not(#start):not(#samples) h2,.history,.panels').forEach(el=>observer.observe(el))
const film=hero.querySelector('video')
const toggle=hero.querySelector('button')
const portrait=matchMedia('(max-width: 720px) and (orientation: portrait)')
let visible=false, paused=reduced.matches
function syncFilm(){
 if(!visible || document.hidden || paused){
  film.pause()
  return
 }
 if(!film.hasAttribute('src'))film.src=film.poster.replace('.webp','.mp4')
 film.play().catch(error=>{
  if(error.name!=='AbortError') paused=true
 })
}
function frameFilm(){
 film.pause()
 film.removeAttribute('src')
 film.poster=portrait.matches?'film/bhilai-phone.webp':'film/bhilai-cinema.webp'
 film.load()
 syncFilm()
}
function showState(){
 toggle.setAttribute('aria-label',film.paused?'Play film':'Pause film')
 toggle.classList.toggle('playing',!film.paused)
}
film.addEventListener('play',showState)
film.addEventListener('pause',showState)
toggle.onclick=()=>{paused=!film.paused;syncFilm()}
portrait.addEventListener('change',frameFilm)
reduced.addEventListener('change',()=>{paused=reduced.matches;syncFilm()})
document.addEventListener('visibilitychange',syncFilm)
frameFilm()
new IntersectionObserver(([entry])=>{
 visible=entry.isIntersecting
 hero.classList.toggle('visible',visible)
 syncFilm()
}).observe(hero)
initSamples()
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
function menu(open){
 $('#menu').setAttribute('aria-expanded',open)
 $('#nav').classList.toggle('open',open)
}
$('#menu').onclick=()=>menu(!$('#nav').classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
$('#business').oninput=()=>$('#draft').hidden=true
$('#business').onsubmit=e=>{
 e.preventDefault()
 const d=Object.fromEntries(new FormData(e.target))
 const draft=$('#draft')
 draft.href='mailto:info@tethyschem.com?subject='+encodeURIComponent('Enquiry about '+d.product)+'&body='+encodeURIComponent([d.name,d.email,d.product,d.message].join('\n'))
 draft.hidden=false
 draft.focus()
}

