// Google Analytics 4 + lead tracking.
// Paste the GA4 measurement ID (looks like G-XXXXXXXXXX) below. While it is empty, nothing is loaded or sent.
const GA_ID = ''

;(() => {
  if (!GA_ID || navigator.doNotTrack === '1') return
  window.dataLayer = window.dataLayer || []
  const gtag = window.gtag = function () { dataLayer.push(arguments) }
  gtag('js', new Date())
  gtag('config', GA_ID, { anonymize_ip: true })
  const tag = document.createElement('script')
  tag.async = true
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID
  document.head.append(tag)

  // Leads: every way a buyer can reach the team is recorded as an event.
  const page = location.pathname.split('/').pop() || '/'
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]')
    if (!a) return
    const href = a.getAttribute('href')
    let method = ''
    if (href.startsWith('tel:')) method = 'phone'
    else if (href.includes('wa.me/')) method = 'whatsapp'
    else if (href.startsWith('mailto:')) method = 'email'
    else if (href.includes('doc=tds')) method = 'tds_request'
    else if (href.includes('/contact-us?product=') || href === '#enquiry') method = 'quote_click'
    if (method) gtag('event', method === 'quote_click' || method === 'tds_request' ? method : 'generate_lead', { method, page, link_text: a.textContent.trim().slice(0, 60) })
  }, { capture: true })
  document.addEventListener('submit', e => {
    const form = e.target
    gtag('event', 'generate_lead', { method: 'form', form_id: form.id || 'form', page, product: form.elements.product?.value || '' })
  }, { capture: true })
})()
