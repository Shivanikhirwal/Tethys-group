const {Cam,fit,proj,facing,prism,rings,solid,put,mk,poly,fillet,rrect,reflect,disposer,register,pointer,spring,stepS,clamp}=HL;
function mount({stage,svg,read},value){
  const bag=disposer(), C=Cam(45,.5,1.85);
  fit(C,[[0,0,0],[116,68,0],[0,68,0],[116,0,0],[0,0,80],[94,12,95]],200,154);
  const P=proj(C),front=facing(C),g=mk('g',{},svg);
  function block(x,y,w,d,z,h,r,parent=g){
    const part=solid(parent);
    put(part,prism(P,front,...rings(x,y,x+w,y+d,r,1),z,z+h));
    return part;
  }
  const path=(parent,pts,cls)=>mk('path',{d:poly(pts),class:cls},parent);
  reflect(svg,g,P,front,rrect(0,0,116,68,6,6),0,12);
  block(0,0,116,68,0,4,6);
  block(5,5,106,58,4,27,3);
  for(let i=0;i<4;i++){
    const x=12+i*24;
    path(g,rrect(x,14,x+15,21,2,4).map(q=>P(q.u,63,q.v)),'nf');
  }
  path(g,rrect(23,5,45,23,1.5,4).map(q=>P(111,q.u,q.v)),'nf');
  for(const z of [10,14,18])path(g,rrect(25,z,43,z+.6,.3,3).map(q=>P(111,q.u,q.v)),'nf lo');
  block(85,12,19,19,31,58,4);
  block(84,11,21,21,88,5,4);
  block(88,15,13,13,93,1,3);
  for(const x of [13,51]){
    block(x,22,23,23,31,13,11);
    block(x-1,21,25,25,43,2,12);
    block(x+7,29,9,9,45,3,4);
  }
  const roofs=[];
  for(const x of [5,43]){
    const roof=mk('g',{},g);
    const profile=fillet([[x,31],[x+38,31],[x+38,34],[x,57]],[1,1,1,2]);
    const at=y=>profile.map(([u,z])=>P(u,y,z));
    path(roof,HL.hull([...at(5),...at(63)]),'sil');
    path(roof,at(63),'sil');
    roofs.push(roof);
  }
  const lift=spring(0);
  let reach=value,amount=0;
  const loop=register(stage,dt=>{
    const moving=stepS(lift,dt);
    for(const roof of roofs)roof.setAttribute('transform','translate(0 '+(-lift.x*C.S*Math.sqrt(.75))+')');
    read.textContent=lift.x===0?"rest":Math.round(100*lift.x/reach)+'% open';
    return moving;
  });
  function target(a){
    amount=a;
    lift.t=a*reach;
    for(const roof of roofs)roof.classList.toggle('hi',a>0);
    loop.wake();
  }
  bag.add(loop.unregister);
  bag.add(pointer(stage,{move:([x,y])=>target(clamp((250-y)/140,0,1)),leave:()=>target(0)}));
  bag.add(()=>svg.replaceChildren());
  target(0);
  return {set:v=>{reach=v;target(amount)},destroy:bag.dispose};
}
hairline({name:"factory",means:"Move up to lift the factory roof and reveal the two vessels inside.",rules:[1,3,7,8,9],range:[20,30,36],tour:[[175,218],[150,153],[214,87],null],mount});

