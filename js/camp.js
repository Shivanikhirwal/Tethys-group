const menu=document.querySelector('#menu'),nav=document.querySelector('#nav')
const home=document.body.classList.contains('homepage')
const toggles=[...nav.querySelectorAll('.expand')]
function showSubmenu(active){
 for(const toggle of toggles){
  const open=toggle===active
  document.getElementById(toggle.getAttribute('aria-controls')).hidden=!open
  toggle.setAttribute('aria-expanded',String(open))
 }
}
function mobileOpen(on){
 nav.classList.toggle('open',on)
 menu.setAttribute('aria-expanded',on)
}
for(const toggle of toggles)toggle.addEventListener('click',e=>{
 e.stopPropagation()
 showSubmenu(toggle.getAttribute('aria-expanded')==='false'?toggle:null)
})
menu.addEventListener('click',()=>{showSubmenu();if(!home||!menu.onclick)mobileOpen(!nav.classList.contains('open'))})
document.addEventListener('click',e=>{showSubmenu();if(!menu.contains(e.target))mobileOpen(false)})
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape')return
 const active=toggles.find(toggle=>toggle.getAttribute('aria-expanded')==='true')
 if(active){e.stopImmediatePropagation();showSubmenu();active.focus()}
 else if(nav.classList.contains('open')){mobileOpen(false);menu.focus()}
},true)
document.addEventListener('focusin',e=>{
 if(!e.target.closest('#nav'))showSubmenu()
 if(!e.target.closest('.mast'))mobileOpen(false)
})
const form=document.querySelector('#business')
if(form){
const field=form.elements,params=new URLSearchParams(location.search),draft=document.querySelector('#draft')
const query=(params.get('product')||'').toLowerCase()
if(query)for(const option of field.product.options)if(query===option.value.toLowerCase()||query.replaceAll('-',' ')===option.value.toLowerCase())option.selected=true
if(params.get('doc')==='tds'){
 field.subject.value='Technical data and safety sheets'
 field.message.value='Please send the TDS and SDS for '+field.product.value+'.'
}
form.addEventListener('input',()=>{draft.hidden=true;field.message.setCustomValidity('')})
form.addEventListener('submit',async e=>{
 e.preventDefault()
 e.stopImmediatePropagation()
 const d=Object.fromEntries(new FormData(form))
 if(!d.message.trim()){field.message.setCustomValidity('Please describe your requirement.');field.message.reportValidity();return}
 if(!d.subject)d.subject='Enquiry about '+d.product
 const api=window.TethysEnquiry
 if(api.endpoint){
 const response=await api.submit(d)
 if(response.ok){draft.parentElement.textContent='Thank you. Your enquiry was sent.';return}
 }
 draft.href=api.mailto(d);draft.hidden=false;draft.focus()
},true)
}
// Reveal each value once, keeping the actual figures and their spoken labels stable.
const figures=document.querySelector('.figures dl')
if(figures && 'IntersectionObserver' in window && Element.prototype.animate){
 const enter=new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting)return
  if(!home)enter.disconnect()
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
  Array.from(figures.children).forEach((cell,index)=>{
   const delay=index*90
   if(home&&index===0){
    const value=cell.querySelector('dd')
    const text=value.lastChild
    const final='84,000'
    value.setAttribute('aria-label',final)
    const start=performance.now()
    function count(now){
     const fraction=Math.min(1,Math.max(0,(now-start)/1450))
     if(fraction===1||matchMedia('(prefers-reduced-motion: reduce)').matches){text.nodeValue=final;return}
     text.nodeValue=Math.round(84000*(1-(1-fraction)**3)).toLocaleString('en-US')
     requestAnimationFrame(count)
    }
    requestAnimationFrame(count)
   }
   const timing={duration:620,delay,easing:'cubic-bezier(.2,.75,.25,1)',fill:'backwards'}
   cell.querySelector('dd').animate([
    {transform:'translateY(16px)',clipPath:'inset(0 0 100% 0)'},
    {transform:'translateY(0)',clipPath:'inset(0 0 0% 0)'}
   ],timing)
   cell.querySelector('dt').animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{...timing,delay:delay+130,duration:420})
   const path=cell.querySelector('path')
   const length=path.getTotalLength()
   path.animate([{strokeDashoffset:String(length),strokeDasharray:String(length)},{strokeDashoffset:'0',strokeDasharray:String(length)}],{...timing,delay:delay+120,duration:780})
  })
 },{threshold:.18})
 enter.observe(figures)
}
