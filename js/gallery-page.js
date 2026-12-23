// Gallery page: filter buttons and a photo viewer.
const filters = document.querySelectorAll('.gl-filter button')
const items = document.querySelectorAll('.gl-grid li')
for (const button of filters) button.addEventListener('click', () => {
  for (const other of filters) other.setAttribute('aria-pressed', String(other === button))
  const show = button.dataset.show
  for (const item of items) item.hidden = show !== 'all' && item.dataset.tag !== show
})

const box = document.querySelector('.gl-box')
const photo = box.querySelector('img'), caption = box.querySelector('p')
let opener = null
for (const button of document.querySelectorAll('.gl-grid button')) button.addEventListener('click', () => {
  const img = button.querySelector('img')
  photo.src = button.dataset.full
  photo.alt = img.alt
  caption.textContent = button.querySelector('span').textContent
  opener = button
  box.showModal()
})
box.querySelector('.gl-close').addEventListener('click', () => box.close())
box.addEventListener('click', e => { if (e.target === box) box.close() })
box.addEventListener('close', () => opener && opener.focus())
