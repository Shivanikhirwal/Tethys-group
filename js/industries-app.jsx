import React from 'react';
import {createRoot} from 'react-dom/client';
import {SpineAccordion} from './SpineAccordion';

const section=document.querySelector('#industries');
const template=document.createElement('template');
template.innerHTML=INDUSTRY_MARKUP;
const clean=text=>text.replace(/\u2197/g,'').trim().replace(/\s+/g,' ');
const products=new Map(Array.from(template.content.querySelectorAll('.material-track a'),
  a=>[a.getAttribute('href'),clean(a.textContent)]));
const entries=Array.from(template.content.querySelectorAll('#applications article'));
const items=Array.from(section.querySelectorAll('details'),(detail,i)=>{
  const title=detail.querySelector('summary').textContent.trim();
  const article=entries.find(el=>clean(el.querySelector('h3').textContent)===title);
  const photo=article.querySelector('img');
  const href=article.querySelector('a').getAttribute('href');
  return {title,description:detail.querySelector('p').textContent.trim(),
    image:photo.getAttribute('src'),alt:photo.alt,href,product:products.get(href),
    meta:String(i+1).padStart(2,'0')};
});
const header=section.firstElementChild;
const mount=document.createElement('div');
section.classList.remove('pair','industries');
header.className='cap';
header.querySelector('.sectors').remove();
const title=document.createElement('div');
title.append(...header.childNodes);
header.append(title);
section.replaceChildren(header,mount);
createRoot(mount).render(<SpineAccordion className="sector-browser" aria-label="Industry applications"
  items={items} spine="clamp(52px,5vw,72px)"/>);
