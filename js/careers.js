(() => {
  const root = document.querySelector('#careers')
  const form = root.querySelector('#career-apply')
  const status = form.querySelector('[role="status"]')
  root.querySelectorAll('[data-team]').forEach(link => {
    link.addEventListener('click', () => {
      form.elements.team.value = link.dataset.team
      status.textContent = ''
      form.elements.applicant.focus({preventScroll:true})
    })
  })
  form.addEventListener('input', () => { status.textContent = '' })
  form.addEventListener('submit', async event => {
    event.preventDefault()
    const fields = new FormData(form)
    if (window.TethysEnquiry?.endpoint) {
      const button = form.querySelector('[type=submit]')
      if (button.disabled) return
      button.disabled = true
      const result = await window.TethysEnquiry.submit(Object.fromEntries(fields))
      button.disabled = false
      if (result.ok) {
        status.textContent = 'Thank you. Your enquiry is in our careers inbox. Please email your CV separately.'
        form.reset()
      } else status.textContent = 'We could not confirm receipt. Please email '+window.TethysEnquiry.email+'.'
      return
    }
    const subject = 'Career enquiry — ' + fields.get('team')
    const body = ['Hello Tethys team,', '', 'I am interested in ' + fields.get('team') + '.', fields.get('experience'), '', fields.get('applicant'), fields.get('email')].join('\n')
    status.textContent = 'If your email app did not open, send your CV to info@tethyschem.com.'
    location.href = form.action + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body)
  })

  const cards = [...root.querySelectorAll('#career-slides article')]
  const dots = root.querySelector('.job-dots')
  const narrow = matchMedia('(max-width:760px)')
  function setupTips() {
    const perSlide = narrow.matches ? 1 : 3
    const pages = Math.ceil(cards.length / perSlide)
    function show(index) {
      cards.forEach((card,i) => { card.hidden = Math.floor(i / perSlide) !== index })
      Array.from(dots.children).forEach((dot,i) => dot.setAttribute('aria-pressed',String(i === index)))
    }
    dots.replaceChildren()
    for (let i=0;i<pages;i++) {
      const dot = document.createElement('button')
      dot.type = 'button'
      dot.setAttribute('aria-label','CV tips ' + (i+1) + ' of ' + pages)
      dot.setAttribute('aria-controls','career-slides')
      dot.addEventListener('click', () => show(i))
      dots.append(dot)
    }
    show(0)
  }
  narrow.addEventListener('change',setupTips)
  setupTips()
})()
