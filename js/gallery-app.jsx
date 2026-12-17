import InteractiveListPreview from './InteractiveListPreview';
import {SpineAccordion} from './SpineAccordion';
import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import {Theme} from '@astryxdesign/core/theme';
import {SegmentedControl,SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {themes,defaultThemeSlug} from './astryx-themes';

const section=document.querySelector('.materials');
const rail=section.querySelector('.material-track');
const products=Array.from(rail.children).slice(0,6).map(a=>({
  name:a.textContent.replace(/\u2197/g,'').trim().replace(/\s+/g,' '),
  href:a.href,src:a.querySelector('img').src,alt:a.querySelector('img').alt
}));
const nav=section.querySelector('.rail-nav');
const tools=document.createElement('div');
tools.className='product-tools';
nav.before(tools);
const host=document.createElement('div');
tools.append(host,nav);
const shadow=host.attachShadow({mode:'open'});
const style=document.createElement('style');
style.textContent=ASTRYX_CSS.replaceAll(':root',':host');
const controls=document.createElement('div');
controls.dataset.astryxTheme='neutral'; controls.dataset.astryxScheme='light'; shadow.append(style,controls);
const list=document.createElement('div');
list.className='bound product-index';
rail.after(list);
const rows=createRoot(list);
function Directory(){
  const [term,filter]=useState('');
  const matches=products.filter(p=>p.name.toLowerCase().includes(term.trim().toLowerCase()));
  return <>
    <div className="product-rows">
      <input aria-label="Search products" type="search" placeholder="Search products" value={term} onChange={e=>filter(e.target.value)}/>
      {!matches.length&&<p role="status">No products found. <button type="button" onClick={()=>filter('')}>Clear search</button></p>}
    </div>
    {matches.length>0&&<InteractiveListPreview key={matches.map(p=>p.href).join('|')}
      items={matches.map(p=>({client:p.name,img:p.src,href:p.href,alt:p.alt}))} duration={.42} smoothness={.18}/>}
  </>;
}
function Mode(){
  const [mode,set]=useState('Gallery');
  function change(value){
    set(value);
    section.classList.toggle('listing',value==='List');
    rows.render(value==='List'?<Directory/>:null);
  }
  React.useEffect(()=>{
    if(new URLSearchParams(location.search).get('view')==='list') change('List');
  },[]);
  return <Theme theme={themes[defaultThemeSlug]}>
    <SegmentedControl label="Product view" size="lg" value={mode} onChange={change}>
      <SegmentedControlItem label="Gallery" value="Gallery"/>
      <SegmentedControlItem label="List" value="List"/>
    </SegmentedControl>
  </Theme>;
}
createRoot(controls).render(<Mode/>);

const previous=document.querySelector('.markets .applications');
const industries=Array.from(previous.querySelectorAll('article'),(article,i)=>{
  const link=article.querySelector('h3 a'), photo=article.querySelector('img');
  return {
    title:link.textContent.replace(/\u2197/g,'').trim(),
    description:article.querySelector('p').textContent.trim().replace(/\s+/g,' '),
    image:photo.src,alt:photo.alt,href:link.href,
    product:products.find(p=>p.href===link.href)?.name || 'View product',
    meta:String(i+1).padStart(2,'0')
  };
});
const shelf=document.createElement('div');
previous.replaceWith(shelf);
createRoot(shelf).render(<SpineAccordion className="sector-browser" aria-label="Industry applications"
  items={industries} spine="clamp(52px,5vw,72px)"/>);
