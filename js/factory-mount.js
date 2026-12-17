function hairline(figure){
  const host=document.createElement('div'); document.querySelector('.factory-study').append(host);
  const root=host.attachShadow({mode:'open'});
  root.innerHTML='<style>'+HL.css(true)+' :host{display:block}svg{display:block;width:100%}section{display:flex;justify-content:space-between;padding:0 16px 12px;font:500 14px/1.5 Roboto,sans-serif;color:inherit}</style><div data-hairline="factory"><svg viewBox="0 0 400 320" aria-hidden="true"></svg></div><section>Play illustration ↗<output aria-live="off"></output></section>';
  figure.mount({stage:root.querySelector('div'),svg:root.querySelector('svg'),read:root.querySelector('output')},figure.range[1]);
}

