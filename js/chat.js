(()=>{const staticUrl=function(href){
 if(!href.startsWith('/') || href.startsWith('//')) return href
 return href.replace(/^\/([a-z0-9-]*)/,(_,slug)=>(slug||'index')+'.html')
};
(() => {
  const guide = window.tethysGuide || {}
  const phone = (guide.phone || '+91 95890 91647').replace(/[^0-9]/g,'')
  const products = window.tethysMaterials
  const aliases = {
    'coal-tar-pitch': /\b(pitch|ctp|binder|pencil|granulated|molten)\b/,
    'carbon-black-oil': /carbon black|\bcbo\b|tyres?|tires?|rubber/,
    'specialty-feedstock': /feed\s?stock|special(i)?ty|ls977/,
    'anthracene-oil': /anthracene|\bato\b/,
    'creosote-oil': /creosote|\bhco\b|\blco\b/,
    naphthalene: /naphthalene|napthalene|naphthalin/
  }
  // Local nearest-neighbour intent classifier. Examples train the vocabulary
  // and inverse document frequencies. Only approved replies reach the visitor.
  function train(examples) {
    const weights = new Map()
    function features(text) {
      const terms = new Set()
      for (const word of text.toLowerCase().match(/[a-z0-9]+/g) || []) {
        if (/^(i|am|a|an|the|can|for|do|does|of|and|you|your|me|my|to|in|is|are|it|this|that|how|what|please|some|want|need|we|us|have|would|like|could|tell|about|with|any|get|tethys)$/.test(word)) continue
        terms.add(word)
        const token = '^'+word+'$'
        for (let i=0; i+3<=token.length; i++) terms.add('#'+token.slice(i,i+3))
      }
      return terms
    }
    const corpus = Object.entries(examples).flatMap(([label,phrases]) =>
      phrases.split('|').map(phrase => ({label,terms:features(phrase)})))
    for (const {terms} of corpus) for (const t of terms) weights.set(t,(weights.get(t)||0)+1)
    for (const [t,n] of weights) weights.set(t,Math.log(1+corpus.length/n)**2*(t.startsWith('#') ? 1 : 3))
    function length(terms) {
      let sum = 0
      for (const t of terms) sum += weights.get(t) ?? 12
      return Math.sqrt(sum)
    }
    for (const example of corpus) example.norm = length(example.terms)
    return text => {
      const terms = features(text), norm = length(terms)
      if (!norm) return ''
      const scores = new Map()
      for (const {label,terms:sample,norm:size} of corpus) {
        let dot = 0
        for (const t of sample) if (terms.has(t)) dot += weights.get(t)
        scores.set(label,Math.max(scores.get(label)||0,dot/(norm*size)))
      }
      const [first,next] = [...scores].sort((a,b)=>b[1]-a[1])
      return first[1] >= .49 && first[1]-next[1] > .09 ? first[0] : ''
    }
  }
  const predict = train({
    quote:'how much|how much per tonne|what will it cost|price list|commercial offer|purchase|place an order|bulk purchase|how much does it sell for|send quotation|bulk rates|how much for one ton',
    docs:'technical documents|technical data sheet|safety data sheets|technical paperwork|analysis certificate|material datasheets',
    spec:'technical parameters|properties|chemical composition|typical values|technical details|specifications|test results|quality parameters',
    careers:'work for you|join your team|open positions|openings|applying for work|employment|are you hiring|send my resume|work opportunities|work with you|join the company',
    contact:'reach someone|reach your team|connect with sales|customer support|contact details|telephone number|talk to a person|speak with a representative|sales enquiry|speak with someone',
    address:'find your plant|factory directions|where are you based|where can I find you|locate your office|head office|factory address|plant location|where is your refinery',
    products:'products|what do you make|what do you sell|your offerings|catalogue|what do you produce|materials available|product list|what is available|product portfolio|what do you offer',
    services:'services|what else do you do|logistics|processing capabilities|freight|shipping options|transport|how do you deliver',
    history:'company background|your story|when did you begin|who are you|what do you do|what is your business|annual output|how old is the company',
    clients:'who buys from you|customers|who do you work with|buyers|who do you supply to',
    leadership:'who runs the company|management team|who is in charge|who leads the group',
    certificates:'certifications|recognition|quality credentials|quality standards|accreditation',
    ...Object.fromEntries(products.map(p => [p.slug,p.name+'|'+p.slug.replaceAll('-',' ')]))
  })
  const host = document.createElement('div')
  const ui = host.attachShadow({mode:'open'})
  ui.innerHTML = `
    <link rel="stylesheet" href="css/chat.css?v=2">
    <button id="launch" aria-label="Ask Tara, the Tethys website guide" aria-haspopup="dialog" hidden>
      <span class="invite">
        <span class="welcome">Hi, I’m Tara! <span aria-hidden="true">👋</span></span>
        <span class="question">How can I help?</span>
        <span class="action"><svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round">
          <path d="M4 20v-5a8 8 0 0 1 7-12h2a8 8 0 0 1 0 16H9l-5 2Z"/>
          <path stroke-linecap="round" stroke-width="2.5" d="M8 11h.1m3.9 0h.1m3.9 0h.1"/>
        </svg>Ask Tara</span>
      </span>
      <img src="images/tethys-guide.webp" alt="" width="128" height="192">
    </button>
    <dialog aria-labelledby="title">
      <header><div class="portrait"><img src="images/tethys-guide.webp" alt=""></div>
        <div><strong id="title">Tara</strong><small>Tethys website guide</small></div>
        <button id="reset" type="button">Start over</button><button id="close" aria-label="Close chat">×</button>
      </header>
      <div id="log" role="log" aria-label="Conversation" tabindex="0"></div>
      <div id="choices"></div>
      <form><input autofocus aria-label="Your question" placeholder="Ask Tara a question…" maxlength="500" autocomplete="off" required>
        <button aria-label="Send question"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 20V4m-7 7 7-7 7 7"/></svg></button>
      </form>
    </dialog>`
  const get = selector => ui.querySelector(selector)
  if (guide.welcome) get('.welcome').textContent = guide.welcome
  if (guide.prompt) get('.question').textContent = guide.prompt
  const launch = get('#launch'), panel = get('dialog'), log = get('#log'), input = get('input')
  get('#launch img').onerror = () => launch.classList.add('no-image')
  get('link').onload = () => { launch.hidden = false }
  document.body.append(host)
  launch.classList.add('compact')
  // Keep the floating guide clear of enquiry and application controls.
  const forms = [...document.querySelectorAll('main form')]
  if (forms.length) {
    const updateGuide = () => {
      const bounds = launch.getBoundingClientRect()
      const covered = forms.some(form => {
        const rect = form.getBoundingClientRect()
        return rect.bottom > bounds.top && rect.top < bounds.bottom && rect.right > bounds.left
      })
      launch.style.visibility = covered && !launch.matches(':focus') ? 'hidden' : ''
    }
    new ResizeObserver(updateGuide).observe(launch)
    window.addEventListener('scroll', updateGuide, {passive:true})
    window.addEventListener('resize', updateGuide)
  }
  const home = ['Products','Services','Get a quote','Contact us','Careers']
  const sales = ['Specifications','Get a quote','Request TDS','All products']
  const contact = ['Contact the team','/contact-us']
  const whatsapp = ['WhatsApp','https://wa.me/919589091647']
  const pageProduct = products.find(p => location.pathname.endsWith('/'+p.slug+'.html'))
  if (pageProduct) get('.question').textContent = 'Need help with a grade?'
  let current, pending
  const voice = window.speechSynthesis
  let reading
  function stopReading() {
    if (!reading) return
    reading.button.textContent = 'Listen'
    reading = null
    voice.cancel()
  }
  function listenButton(text) {
    const button = document.createElement('button')
    button.className = 'listen'
    button.textContent = 'Listen'
    button.onclick = () => {
      const isPlaying = reading?.button === button
      stopReading()
      if (isPlaying) return
      const speech = new SpeechSynthesisUtterance(text)
      const english = voice.getVoices().filter(v => /^en[-_]/i.test(v.lang))
      const choice = english.find(v => v.lang === 'en-IN') || english.find(v => v.localService) || english[0]
      if (choice) speech.voice = choice
      speech.lang = choice?.lang || 'en-IN'
      speech.rate = 0.96
      reading = {button,speech}
      button.textContent = 'Stop'
      speech.onend = speech.onerror = event => {
        if (reading?.speech !== speech) return
        reading = null
        button.textContent = event.type === 'error' ? 'Audio unavailable' : 'Listen'
      }
      voice.speak(speech)
    }
    return button
  }
  panel.addEventListener('close',stopReading)
  window.addEventListener('pagehide',stopReading)
  function bubble(text, links = [], user = false) {
    const message = document.createElement('div')
    message.className = user ? 'user' : 'reply'
    message.textContent = user ? text : text.replaceAll('+91 95890 91647',guide.phone || '+91 95890 91647').replaceAll('+91 82698 40893',guide.second || '+91 82698 40893').replaceAll('info@tethyschem.com',guide.email || 'info@tethyschem.com')
    const spoken = message.textContent
    for (const [label,href] of links) {
      const a = document.createElement('a')
      a.textContent = label
      a.href = staticUrl(href).replaceAll("919589091647",phone).replaceAll("info@tethyschem.com",guide.email || "info@tethyschem.com")
      if (href.startsWith('https:')) { a.target = '_blank'; a.rel = 'noopener' }
      message.append(a)
    }
    if (!user && voice && window.SpeechSynthesisUtterance) message.append(listenButton(spoken))
    log.append(message)
    return message
  }
  function reply(text, links = [], choices = home) {
    const message = bubble(text,links)
    get('#choices').replaceChildren(...choices.map(label => {
      const b = document.createElement('button')
      b.textContent = label
      b.onclick = () => ask(label)
      return b
    }))
    log.scrollTop = Math.min(log.scrollHeight, message.offsetTop - 65)
  }
  function list(intent) {
    current = null
    pending = intent
    reply(intent === 'spec' ? 'Sure! Which material would you like the specifications for?' : 'We supply six materials. Which one would you like to explore?', [['Explore the full range','/products-services']],
      [...products.map(p => p.name),'Contact us'])
  }
  function ask(text) {
    text = text.trim()
    if (!text) return
    stopReading()
    bubble(text,[],true)
    input.value = ''
    input.focus({preventScroll:true})
    const q = text.toLowerCase().replace(/[-_/]/g,' ')
    if (/^(hi|hello|hey|namaste|good (morning|evening|afternoon))( tara)?[!.,? ]*$/.test(q))
      return reply(current ? 'Hi! Would you like the specifications for '+current.name+' or a quote?' : 'Hello! Are you looking for a material, or would you like to speak to our team?',[],current ? sales : home)
    if (/^(how are you|how’s it going|how is it going)/.test(q))
      return reply('Thanks for asking! I’m ready to help. What are you working on today?')
    if (/who are you|your name|are you (a |an )?(bot|human|real|ai)/.test(q))
      return reply('I’m Tara, the website guide for Tethys Group. I can help with products and quotes, or put you in touch with someone in Tethys Group.',[contact,whatsapp])
    if (/^(thank you|thanks|thank u|thx)( very much| a lot| tara)?[.! ]*$/.test(q))
      return reply('You’re welcome! Is there anything else you’d like to know?',[],current ? sales : home)
    if (/^(bye|goodbye|no thanks|that’s all|no thank you)[.! ]*$/.test(q))
      return reply('Thanks for stopping by! I’ll be here if you need anything else.')
    if (current && /^(yes|sure|ok|okay|yes please)[.! ]*$/.test(q))
      return reply('What would help you most with '+current.name+'?',[],sales)
    const answer = guide.faq?.find(([question]) => question.split('|').some(phrase => {
      const key = phrase.toLowerCase().trim().replace(/[-_/]/g,' ').replace(/[?.!]+$/,'')
      return key && (q.replace(/[?.!]+$/,'') === key || (key.length >= 5 && q.includes(key)))
    }))
    if (answer) return reply(answer[1])
    const explicit = products.find(p => aliases[p.slug].test(q))
    const topic = predict(explicit ? q.replace(aliases[explicit.slug],'') : q)
    const found = explicit || products.find(p => p.slug === topic)
    const intent = /quote|quotation|price|cost|\brates?\b|buy|order|pricing|moq|minimum quantity/.test(q) ? 'quote'
      : /\b(tds|sds|msds|coa)\b|data sheet|datasheet/.test(q) ? 'docs'
      : /specification|\bspecs?\b|softening|density|purity|water content|ash content|bmci|coking|viscosity|crystalli|sulphur|\bqi\b/.test(q) ? 'spec'
      : ['quote','spec','docs'].includes(topic) ? topic : found ? pending : null
    pending = null
    if (found) current = found
    const p = current
    const form = '/contact-us?product='+(p?.slug || '')
    if (topic === 'careers' || /career|jobs?|vacanc|internship|resume|\bcv\b|hiring|recruit/.test(q))
      return reply('Our Tethys Group teams work in plant operations, quality control, maintenance and commercial support. See how to express interest in future openings or email your CV.',[['Careers','/careers'],['Email your CV','mailto:info@tethyschem.com?subject=Career%20enquiry']])
    if (topic === 'address' || /address|where (are|is)|located|location|visit|directions|map\b/.test(q))
      return reply('Both facilities are in Hathkhoj, Chhattisgarh, India.\n\nTethys Chem refinery — Plot 17/N, Heavy Industrial Area, 490026.\n\nTethys Hydrocarbon melting station — Plots 36 & 37, Engineering Park, Heavy Industrial Area, 490024.\n\nPlease call before visiting.',[['View locations','/contact-us#offices'],['Call the office','tel:+919589091647']])
    if (topic === 'contact' || /contact|whats\s?app|phone|call|email|e mail|human|talk|speak|sales team/.test(q))
      return reply('Reach the Tethys Group team on +91 95890 91647 or +91 82698 40893, or email info@tethyschem.com.',[whatsapp,['Call','tel:+919589091647'],['Email','mailto:info@tethyschem.com'],contact])
    if (intent === 'quote' || intent === 'docs') {
      const docs = intent === 'docs'
      return reply(docs ? 'Request technical and safety data sheets from the team. Include the grade and any other documents you need.' :
        'For a quote'+(p ? ' on '+p.name : '')+', share the grade, quantity, delivery destination and required date. The team will confirm pricing and availability.',
        [[docs ? 'Request documents' : 'Open enquiry form',form+(docs ? '&doc=tds' : '')+'#business'],whatsapp])
    }
    if (intent === 'spec') {
      if (!p) return list('spec')
      return reply(p.name+' — indicative industry ranges\n\n'+p.specs.join('\n')+'\n\nThese are typical ranges for this product class, not Tethys batch values. Each grade is confirmed on its technical data sheet.',[['Full specification','/'+p.slug]],sales.slice(1))
    }
    if (/melting|molten|liquid pitch/.test(q))
      return reply('Tethys Hydrocarbon melts solid pitch in Hathkhoj and schedules molten pitch deliveries around your unloading window. Contact the team to discuss your receiving setup.',[['Pitch melting','/solid-pitch-melting'],['Molten supply','/molten-pitch-supply']],sales)
    if (found || (p && /uses?|applications?|forms?|tell me more/.test(q)))
      return reply('We supply '+p.name+'. '+p.description+'\n\nWould you like the specifications or a quote?',[['View material','/'+p.slug]],sales)
    if (topic === 'products' || /product|materials?|catalog|range|sell|supply|manufacture|what do you make/.test(q)) return list(null)
    if (topic === 'services' || /services?|distill|lab\b|testing|grade|dispatch|packaging|shipping|delivery/.test(q))
      return reply('Tethys Chem refines coal tar, tests materials and helps select grades and arrange dispatch. Tethys Hydrocarbon melts pitch and supplies it in liquid form.',[['Services','/products-services'],['Testing','/laboratory-testing'],['Grades','/grade-selection'],['Dispatch','/packaging-and-dispatch']])
    if (topic === 'certificates' || /iso|certif|award|accredit/.test(q)) return reply('The awards and certificates page includes the company’s ISO certifications, certificate references and customer recognition.',[['View certificates','/awards-certifications']])
    if (topic === 'leadership' || /founder|owner|leadership|director|ceo/.test(q)) return reply('Govind Mandal is the founder and CEO. Meet the team behind Tethys Group.',[['Leadership','/leadership']])
    if (topic === 'clients' || /client|customers|partners/.test(q)) return reply('The website lists clients and industry partners including BKT, Hindalco and BALCO.',[['Our clients','/our-clients']])
    if (/csr|ehs|environment|sustainability|safety/.test(q)) return reply('Explore the group’s community, environmental and workplace safety initiatives.',[['Community','/csr'],['Environment and safety','/ehs']])
    if (topic === 'history' || /about|company|history|capacity|tethys|who are you|what do you do|started|established/.test(q))
      return reply('Tethys Group processes coal tar into carbon materials and specialty chemicals in Chhattisgarh, India. Operations began in 2001 as SS Udhyog. Tethys Chem acquired the operation in 2018. Tethys Hydrocarbon opened its melting station in 2022.',[['About us','/about-us'],['History','/company-history']])
    if (/^(hi|hello|hey|help|namaste)\b/.test(q)) return reply('Hello! What would you like to know about Tethys Group?')
    reply('I’m not sure I understood. Could you tell me a little more? You can also speak with our Tethys Group team directly.',[contact,whatsapp])
  }
  function reset() {
    stopReading()
    log.replaceChildren()
    current = pageProduct
    pending = null
    input.value = ''
    reply(current ? 'Hi, I’m Tara! Are you checking grades for '+current.name+' or looking for a quote?' : guide.greeting || 'Welcome to Tethys Group! I’m Tara, your website guide. Tell me what you’re looking for, or pick a topic below.',[],current ? sales : home)
  }
  launch.onclick = () => { panel.showModal(); launch.classList.add('visited'); if (!log.childElementCount) reset() }
  get('#close').onclick = () => panel.close()
  get('#reset').onclick = () => { reset(); input.focus() }
  get('form').onsubmit = event => { event.preventDefault(); ask(input.value) }
  panel.onclick = event => {
    const rect = panel.getBoundingClientRect()
    if (event.target === panel && (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom)) panel.close()
  }
})()



})()