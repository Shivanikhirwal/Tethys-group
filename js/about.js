// Keep a single operation visible next to its image, including on older browsers.
(() => {
  const topics = [...document.querySelectorAll('.pf-copy details')]
  for (const topic of topics) {
    topic.querySelector('summary').addEventListener('click', event => {
      if (topic.open) event.preventDefault()
      else for (const other of topics) other.open = false
    })
    topic.addEventListener('toggle', () => {
      topic.querySelector('summary').setAttribute('aria-disabled', String(topic.open))
    })
  }
})()
