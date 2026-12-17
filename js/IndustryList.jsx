import React,{useState,useRef} from 'react';

export function IndustryList({items}) {
  const [index,setIndex]=useState(0);
  const strip=useRef(null);
  const {title,description,image,alt,href,product,meta}=items[index];
  function select(i){
    const next=(i+items.length)%items.length;
    setIndex(next);
    const rail=strip.current, button=rail.children[next];
    rail.scrollLeft+=button.getBoundingClientRect().left-rail.getBoundingClientRect().left-(rail.clientWidth-button.clientWidth)/2;
  }
  return <div className="sector-film">
    <div className="sector-strip" ref={strip} role="group" aria-label="Choose an industry">
      {items.map((entry,i)=><button key={entry.title} type="button" aria-pressed={i===index} onClick={()=>select(i)}>
        <img src={entry.image} alt="" />{entry.title}
      </button>)}
    </div>
    <div className="sector-feature">
      <div className="sector-photo"><img key={image} src={image} alt={alt}/></div>
      <div className="sector-info">
        <div className="sector-controls">
          <span>{meta} / {String(items.length).padStart(2,'0')}</span>
          {[-1,1].map(d=><button key={d} type="button" aria-label={d<0?'Previous industry':'Next industry'} onClick={()=>select(index+d)}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path transform={d<0?'rotate(180 12 12)':undefined} d="M3 12h17M13 5l7 7-7 7"/>
            </svg>
          </button>)}
        </div>
        <div aria-live="polite" aria-atomic="true">
          <h3>{title}</h3><p>{description}</p>
          <a href={href}>{product} <span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </div>
  </div>;
}
