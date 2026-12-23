const home=document.body.classList.contains('homepage')
const form=document.querySelector('#business')
if(form){
const field=form.elements,params=new URLSearchParams(location.search),draft=document.querySelector('#draft')
const requested=(params.get('product')||'').toLowerCase().replaceAll('-',' ')
const aliases=new Map([['coal tar pitch','coal tar binder pitch'],['creosote oil','creosote oil (hco/lco)'],['creosote oil (hco/ato)','creosote oil (hco/lco)'],['naphthalene','refined naphthalene'],['pitch melting','solid pitch melting']])
const query=aliases.get(requested)||requested
if(query)for(const option of field.product.options)if(query===option.value.toLowerCase()||query.replaceAll('-',' ')===option.value.toLowerCase())option.selected=true
const details=field.product.closest('details')
const general='Other / not sure'
if(details && (query || params.get('doc')==='tds'))details.open=true
if(params.get('doc')==='tds'){
 field.subject.value='Technical data and safety sheets'
 const grade=params.get('grade')
 const gradeName=()=>field.product.value==='Creosote Oil (HCO/LCO)' && ['HCO','LCO'].includes(grade)
   ? (grade==='HCO'?'Heavy Creosote Oil (HCO)':'Light Creosote Oil (LCO)') : field.product.value
 const documentRequest=()=>field.product.value===general
   ? 'Please help me identify the right grade and share its technical and safety data sheets.'
   : 'Please send the TDS and SDS for '+gradeName()+'.'
 let template=documentRequest()
 field.message.value=template
 field.product.addEventListener('change',()=>{
  if(field.message.value===template)field.message.value=template=documentRequest()
 })
}
const api=window.TethysEnquiry
const sendDirect=!!api?.endpoint
const submit=form.querySelector('button:not([type=button])')
const status=document.createElement('span')
const copy=document.createElement('button')
copy.type='button'
copy.className='copy-draft'
copy.textContent='Copy email text'
draft.before(status)
draft.after(copy)
if(sendDirect){
 submit.textContent='Send enquiry'
 form.querySelector('[data-delivery]').textContent='Send your details to our business team.'
}
let revision=0
function resetDraft(){
 revision++
 draft.hidden=true
 draft.removeAttribute('href')
 field.message.setCustomValidity('')
 copy.hidden=true
 status.textContent=''
}
resetDraft()
form.addEventListener('input',resetDraft)
copy.addEventListener('click',async()=>{
 const mail=new URL(draft.href)
 const text='To: '+mail.pathname+'\nSubject: '+mail.searchParams.get('subject')+'\n\n'+mail.searchParams.get('body')
 try{
  await navigator.clipboard.writeText(text)
  status.textContent='Copied. Paste into your email app and send to '+api.email+'.'
 }catch{
  status.textContent=text
  const range=document.createRange()
  range.selectNodeContents(status)
  const selection=window.getSelection()
  selection.removeAllRanges()
  selection.addRange(range)
 }
})
form.addEventListener('submit',async e=>{
 e.preventDefault()
 if(submit.disabled)return
 const d=Object.fromEntries(new FormData(form))
 if(!d.message.trim()){field.message.setCustomValidity('Please describe your requirement.');field.message.reportValidity();return}
 if(!d.subject.trim())d.subject=d.product===general?'General enquiry':'Enquiry about '+d.product
 if(!api){
  draft.href=form.action
  draft.textContent='Email info@tethyschem.com directly and include your enquiry details.'
  draft.hidden=false
  draft.focus()
  return
 }
 if(sendDirect){
  const version=revision
  submit.disabled=true
  submit.textContent='Sending...'
  const response=await api.submit(d)
  submit.disabled=false
  submit.textContent='Send enquiry'
  if(response.ok){
   if(version===revision){form.reset();resetDraft()}
   status.textContent='Thank you. Your enquiry is in our inbox.'
   return
  }
  if(version!==revision)return
  status.textContent='Delivery could not be confirmed. You can use the email draft instead.'
 }else{
  status.textContent='Draft ready. Send it from your email app to '+api.email+'.'
 }
 draft.href=api.mailto(d)
 draft.hidden=false
 copy.hidden=false
 draft.focus()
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
    const final=text.nodeValue.trim()
    const amount=Number(final.replaceAll(',',''))
    if(!Number.isFinite(amount))return
    value.setAttribute('aria-label',final)
    const start=performance.now()
    function count(now){
     const fraction=Math.min(1,Math.max(0,(now-start)/1450))
     if(fraction===1||matchMedia('(prefers-reduced-motion: reduce)').matches){text.nodeValue=final;return}
     text.nodeValue=Math.round(amount*(1-(1-fraction)**3)).toLocaleString('en-US')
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
