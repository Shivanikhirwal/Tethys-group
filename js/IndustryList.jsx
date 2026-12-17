import React from 'react';
import {Layers, Zap, Droplet, Disc, PaintRoller, Factory, Flame, ArrowUpRight} from 'lucide-react';

const uses = {
  'Aluminium': [Layers, 'Pitch binds coke particles in carbon anodes for aluminium smelting.'],
  'Graphite electrodes': [Zap, 'Pitch binds carbon particles before electrodes are formed and baked.'],
  'Carbon black': [Droplet, 'Heavy coal tar fractions supply the feedstock for carbon black production.'],
  'Tyre & rubber': [Disc, 'Carbon black made from our feedstock reinforces tyre treads and rubber compounds.'],
  'Paint': [PaintRoller, 'Coatings manufacturers evaluate coal tar derivatives for industrial paints.'],
  'Foundry': [Factory, 'Foundries use hard pitch as a binder in their mixes.'],
  'Refractory': [Flame, 'Solid or powdered pitch bonds carbon materials in refractory products.']
};

export function IndustryList({items}) {
  return <div className="industry-grid">
    {items.map(({title,description,href,product})=>{
      const [Icon,copy]=uses[title] || [Factory,description];
      return <div key={title} className="industry-use">
        <Icon size={28} strokeWidth={1.4} aria-hidden="true"/>
        <h3>{title}</h3>
        <p>{copy}</p>
        <a href={href}>{product}<ArrowUpRight size={16} aria-hidden="true"/></a>
      </div>;
    })}
    <div className="industry-help">
      <h3>Unsure which grade fits?</h3>
      <p>Tell us about your process and the properties you need.</p>
      <a href="#enquiry">Ask our team <ArrowUpRight size={16} aria-hidden="true"/></a>
    </div>
  </div>;
}
