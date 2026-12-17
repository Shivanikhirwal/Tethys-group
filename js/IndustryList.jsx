import React from 'react';

export function IndustryList({items}) {
  return <div className="use-list">
    {items.map(({title,description,image,alt,href,product}) =>
      <a className="use-row" key={title} href={href}>
        <img loading="lazy" src={image} alt={alt} />
        <h3>{title}</h3>
        <p>{description}</p>
        <span>{product}<b aria-hidden="true">→</b></span>
      </a>
    )}
  </div>;
}
