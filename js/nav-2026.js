function staticUrl(href){
 if(!href.startsWith('/') || href.startsWith('//')) return href
 return href.replace(/^\/([a-z0-9-]*)/,(_,slug)=>(slug||'index')+'.html')
}
﻿(() => {
  const head = document.querySelector('.tg-head')
  const nav = head.querySelector('#tg-nav')
  const burger = head.querySelector('.tg-burger')
  const find = head.querySelector('.tg-find')
  const search = head.querySelector('#tg-search')
  const input = search.querySelector('input')
  const results = search.querySelector('.tg-results')
  const compact = matchMedia('(max-width: 1050px)')
  const productsLink = nav.querySelector('a[href="products-services.html"]')
  if (location.pathname.endsWith('/products-services.html')) productsLink?.setAttribute('aria-current','page')
  const groups = [...nav.querySelectorAll('.tg-group')]
  let current, timer, hoverPanel
  const expanded = (button, open) => button.setAttribute('aria-expanded',String(open))
  const companies = nav.querySelector('.tg-companies')
  const selector = companies.querySelector('.tg-choices')
  const choices = [...selector.querySelectorAll('button')]
  const triggerFor = group => group.querySelector('.tg-expand,button.tg-root')
  let selected
  function selectCompany(button) {
    selected = button
    companies.classList.toggle('tg-selected',!!button)
    choices.forEach(choice=>{
      expanded(choice,choice===button)
      document.getElementById(choice.getAttribute('aria-controls')).hidden = choice!==button
    })
    if(compact.matches && button){
      nav.scrollTop=0
      companies.querySelector('.tg-back').focus()
    }
  }
  choices.forEach(button=>button.addEventListener('click',()=>{
    selectCompany(selected===button ? null : button)
  }))
  function panel(group) {
    selectCompany(null)
    clearTimeout(timer)
    hoverPanel = null
    current = group
    groups.forEach(item => {
      const open = item === group
      item.querySelector('.tg-panel').hidden = !open
      expanded(triggerFor(item),open)
    })
    nav.classList.toggle('tg-sub',!!group)
    if(compact.matches) nav.scrollTop = 0
  }
  function close() {
    panel(null)
    search.hidden = true
    expanded(find,false)
    expanded(burger,false)
    burger.setAttribute('aria-label','Open menu')
    head.classList.remove('tg-open')
    document.documentElement.classList.remove('tg-lock')
  }
  function back() {
    if(selected){
      const previous=selected
      selectCompany(null)
      previous.focus()
      return
    }
    const button = current && triggerFor(current)
    panel(null)
    button?.focus()
  }
  function openPanel(group) {
    panel(group)
    if(compact.matches) group.querySelector('.tg-back').focus()
  }
  for(const group of groups) {
    const trigger = triggerFor(group)
    trigger.addEventListener('click',()=>{
      if(current===group && hoverPanel!==group)panel(null)
      else openPanel(group)
    })
    group.querySelector('a.tg-root')?.addEventListener('click',e=>{
      if(compact.matches){e.preventDefault();openPanel(group)}
    })
    group.querySelector('.tg-back').addEventListener('click',back)
    group.addEventListener('pointerenter',e=>{
      if(!compact.matches && e.pointerType==='mouse' && search.hidden){
        clearTimeout(timer)
        timer=setTimeout(()=>{if(current!==group){panel(group);hoverPanel=group}},90)
      }
    })
    group.addEventListener('pointerleave',e=>{
      if(!compact.matches && e.pointerType==='mouse'){
        clearTimeout(timer)
        timer=setTimeout(()=>{if(current===group && !group.contains(document.activeElement))panel(null)},180)
      }
    })
    group.addEventListener('keydown',e=>{
      if(e.key==='ArrowDown' && !e.target.closest('.tg-panel')){
        e.preventDefault()
        openPanel(group)
        if(!compact.matches)group.querySelector('.tg-choices button, .tg-col a').focus()
      }
    })
  }
  burger.addEventListener('click',()=>{
    const open = !head.classList.contains('tg-open')
    close()
    if(open){
      expanded(burger,true)
      burger.setAttribute('aria-label','Close menu')
      head.classList.add('tg-open')
      document.documentElement.classList.add('tg-lock')
    }
  })
  const entries = new Map([['/','Home'],['/privacy','Website privacy notice']])
  for(const a of head.querySelectorAll('.tg-col a, .tg-direct, a.tg-root, .tg-tools a:not(.tg-quote):not(.tg-admin)')){
    const href=a.getAttribute('href').replace(/^([a-z0-9-]+)\.html/,'/$1')
    if(!entries.has(href))entries.set(href,a.textContent.trim())
  }
  entries.set('/products-services','Products and services')
  entries.set('/ehs','Sustainability and EHS')
  entries.set('/gallery','Gallery')
  entries.set('/news','News and media')
  entries.set('/careers','Careers and opportunities')
  const aliases = {'/ehs':'environment health safety','/contact-us':'address phone email quote enquiry bhilai','/careers':'jobs work with us','/about-us':'company group overview','/products-services#process':'Tethys Chem','/products-services#hydrocarbon':'Tethys Hydrocarbon','/products-services#industries':'aluminium graphite rubber tyres paint foundry refractory','/laboratory-testing':'quality tds sds technical data test pitch oil sample astm laboratory lab','/coal-tar-pitch':'binder pitch softening point pencil granulated anode aluminium','/specialty-feedstock':'pitch oil feedstock carbon','/carbon-black-oil':'cbo oil carbon black tyre rubber','/anthracene-oil':'oil anthracene','/creosote-oil':'oil hco ato wood preservation','/naphthalene':'naphthalene flakes resin','/coal-tar-distillation':'pitch oil refinery distillation process refining','/grade-selection':'pitch grade softening point specification','/packaging-and-dispatch':'pitch drums bags tanker delivery logistics','/solid-pitch-melting':'pitch melting molten liquid','/molten-pitch-supply':'pitch molten liquid tanker delivery','/awards-certifications':'iso certificates certification zed sa 8000 17025 27001 quality','/leadership':'team founder proprietor director govind mandal','/company-history':'history 2001 2018 2022 udhyog','/our-clients':'customers bkt hindalco balco vedanta birla continental','/csr':'community social responsibility','/mission-vision':'mission vision values'}
  entries.set('/products-services#process','Tethys Chem')
  entries.set('/products-services#hydrocarbon','Tethys Hydrocarbon')
  function filter() {
    const query=input.value.trim().toLowerCase()
    const matches=[...entries].filter(([href,label])=>query.split(/\s+/).every(word=>(label+' '+(aliases[href]||'')).toLowerCase().includes(word)))
    search.querySelector('p').textContent=query ? matches.length ? matches.length+(matches.length===1?' matching page':' matching pages') : 'No matches. Try pitch, careers or testing.' : 'Browse pages'
    results.replaceChildren(...matches.map(([url,label])=>{
      const a=document.createElement('a')
      a.href=staticUrl(url)
      a.textContent=label
      return a
    }))
  }
  find.addEventListener('click',()=>{
    const open=search.hidden
    close()
    if(open){
      search.hidden=false
      expanded(find,true)
      input.value=''
      filter()
      input.focus()
    }
  })
  input.addEventListener('input',filter)
  input.addEventListener('keydown',e=>{
    if(e.key==='Enter')results.querySelector('a')?.click()
    if(e.key==='ArrowDown'){e.preventDefault();results.querySelector('a')?.focus()}
  })
  search.querySelector('button').addEventListener('click',()=>{close();find.focus()})
  head.addEventListener('click',e=>{if(e.target.closest('a')&&!e.defaultPrevented)close()})
  document.addEventListener('pointerdown',e=>{if(!head.contains(e.target))close()})
  document.addEventListener('focusin',e=>{
    if(!head.contains(e.target))close()
    else if(!search.hidden && !search.contains(e.target) && e.target!==find)close()
    else if(current && !current.contains(e.target))panel(null)
  })
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape')return
    if(current)back()
    else if(!search.hidden){close();find.focus()}
    else if(head.classList.contains('tg-open')){close();burger.focus()}
  })
  compact.addEventListener('change',close)
  const scroll=()=>head.classList.toggle('tg-scrolled',scrollY>12)
  window.addEventListener('scroll',scroll,{passive:true})
  scroll()
})()

/* Justified text everywhere: text that the design centres or right-aligns keeps that on its
   last line, everything else is justified (rule in css/type.css, switched on by html.tj). */
;(()=>{
  const root=document.documentElement
  document.querySelectorAll('p,li,dd,blockquote,figcaption').forEach(el=>{
    const a=getComputedStyle(el).textAlign
    if(a==='center')el.classList.add('tj-c')
    else if(a==='right'||a==='end')el.classList.add('tj-r')
  })
  root.classList.add('tj')
  // a column so narrow that a line holds only three or four words cannot be justified
  // without wide gaps: those few keep a straight left edge instead
  const els=[...document.querySelectorAll('p,li,dd,blockquote,figcaption')]
  const fit=()=>els.forEach(el=>{
    el.classList.remove('tj-n')
    const w=el.clientWidth;if(!w)return
    el.classList.toggle('tj-n',w/(parseFloat(getComputedStyle(el).fontSize)*.5)<24)
  })
  let t;addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(fit,200)})
  requestAnimationFrame(fit);addEventListener("load",()=>{fit();setTimeout(fit,1200)})
})()
