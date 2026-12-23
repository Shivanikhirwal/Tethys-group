// Native scrolling, and a single short reveal as new content enters the viewport.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  if (reduce.matches || !window.IntersectionObserver || !Element.prototype.animate) return
  const active = new Set()
  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue
      observer.unobserve(target)
      if (reduce.matches || target.matches(':focus-within')) continue
      const sequence = [...target.parentElement.children].indexOf(target)
      const media = target.matches('.sv-figure, .purpose-image, .pf-hero img')
      const animation = target.animate(media
        ? [{clipPath:'inset(0 12% 0 0)',opacity:.7},{clipPath:'inset(0)',opacity:1}]
        : [{translate:'0 15px',opacity:.5},{translate:'0 0',opacity:1}],
        {duration:media?640:480,delay:innerWidth>760?Math.min(3,sequence)*55:0,
         easing:'cubic-bezier(.2,.74,.22,1)',fill:'backwards'})
      active.add(animation)
      animation.finished.catch(()=>{}).finally(()=>active.delete(animation))
    }
  },{rootMargin:'0px 0px -4% 0px'})
  document.querySelectorAll('main :is(.film-copy,.ab-hero h1,.pf-hero img,.sv-hero h1,.sv-cards>*,.sv-grid>a,.sv-figure,.triptych article,.updates article,.people-row>a,.team-list>div,.purpose-image,.gl-grid li,.unit)').forEach(el=>observer.observe(el))
  reduce.addEventListener('change',()=>{if(reduce.matches)for(const a of active)a.finish()})
  document.addEventListener('focusin',e=>{for(const a of active)if(a.effect.target.contains(e.target))a.finish()})
})()
