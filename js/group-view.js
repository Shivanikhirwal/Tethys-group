// three.js is fetched only when this section nears the viewport, and never on slow or data-saver connections.
let T,RoomEnvironment
const slowNet=!!navigator.connection?.saveData||/2g|3g/.test(navigator.connection?.effectiveType||'')

const canvas=document.querySelector('.group-model')
const section=canvas.closest('.group-view')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let renderFrame,active=false,frame=0,pan=0,tilt=0
function requestDraw(){
 if(active && !document.hidden && renderFrame && !frame) frame=requestAnimationFrame(renderFrame)
}
new IntersectionObserver(([entry],observer)=>{
 if(!entry.isIntersecting)return
 observer.disconnect()
 if(slowNet){canvas.hidden=true;return}
 Promise.all([import('./three.module.js'),import('./RoomEnvironment.js')]).then(([three,room])=>{
  T=three;RoomEnvironment=room.RoomEnvironment
  build();section.classList.add('gl-ready')
 }).catch(error=>{console.warn('Plant preview unavailable',error)})
},{rootMargin:'240px'}).observe(section)
new IntersectionObserver(([entry])=>{active=entry.isIntersecting;requestDraw()}).observe(section)
document.addEventListener('visibilitychange',requestDraw)
reduced.addEventListener('change',requestDraw)
section.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse')return
 const r=section.getBoundingClientRect()
 pan=((e.clientX-r.left)/r.width-.5)*.17
 tilt=((e.clientY-r.top)/r.height-.5)*.05
 requestDraw()
})
section.addEventListener('pointerleave',()=>{pan=tilt=0;requestDraw()})

function build(){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 const scene=new T.Scene(), camera=new T.OrthographicCamera(-10,10,5.1,-1.07,.1,80)
 const studio=new RoomEnvironment(), pmrem=new T.PMREMGenerator(renderer)
 scene.environment=pmrem.fromScene(studio,.04).texture
 studio.dispose?.();pmrem.dispose()
 scene.environmentIntensity=.74
 const key=new T.DirectionalLight(0xfff9eb,1.85)
 key.position.set(-5,10,5);scene.add(key,new T.HemisphereLight(0xf1f9ff,0x99a2bb,.91))
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
 key.castShadow=true;key.shadow.mapSize.set(2048,1024)
 Object.assign(key.shadow.camera,{left:-11,right:11,top:7,bottom:-7,near:.1,far:28})
 key.shadow.normalBias=.018
 const steel=0xbfc6da,white=0xf1f6fb,blue=0x1e3574,green=0x4d9543,dark=0x263254,leaf=0xa4bc38
 const half=Math.PI/2
 const shapes={box:new T.BoxGeometry(),tube:new T.CylinderGeometry(1,1,1,48),ball:new T.SphereGeometry(1,32,16)}
 const batches=new Map(), temp=new T.Object3D(),base=new T.Object3D()
 function part(shape,c,x,y,z,w,h,d,rx=0,rz=0){
  const id=shape+c
  if(!batches.has(id))batches.set(id,{shape,c,matrices:[]})
  temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(rx,0,rz);temp.updateMatrix()
  batches.get(id).matrices.push(temp.matrix.clone().premultiply(base.matrix))
 }
 const box=(c,...args)=>part('box',c,...args)
 const cyl=(c,x,y,z,r,h,rx=0,rz=0)=>part('tube',c,x,y,z,r,h,r,rx,rz)
 const pipe=(c,x,y,z,r,len)=>cyl(c,x,y,z,r,len,0,half)
 function platform(x,angle,color){
  base.position.x=x;base.rotation.y=angle;base.updateMatrix()
  for(const [y,h,c,w,d] of [[.1,.2,dark,7.36,3.5],[.23,.08,color,7.5,3.6],[.36,.18,white,7.52,3.62]]){
   box(c,0,y,0,w,h,d-.56);box(c,0,y,0,w-.56,h,d)
   for(const a of [-1,1])for(const b of [-1,1])cyl(c,a*(w/2-.28),y,b*(d/2-.28),.28,h)
  }
 }
 function tower(x,z,r,h,c){
  const top=h+.45
  cyl(steel,x,.45+h/2,z,r,h)
  part('ball',steel,x,top,z,r,.21,r)
  cyl(dark,x,.58,z,r+.07,.26)
  cyl(c,x,top-.32,z,r+.01,.36)
  for(let i=0;i<3;i++){
   const y=.93+(h-.78)*i/2
   cyl(dark,x,y,z,r+.14,.065)
   for(let j=0;j<14;j++){
    const a=j*Math.PI/7
    cyl(steel,x+Math.sin(a)*(r+.11),y+.13,z+Math.cos(a)*(r+.11),.012,.26)
   }
   const ring=new T.Mesh(new T.TorusGeometry(r+.11,.019,6,48),rail)
   ring.rotation.x=half;ring.position.set(x,y+.26,z);ring.updateMatrix()
   ring.applyMatrix4(base.matrix);scene.add(ring)
  }
  for(const a of [-.09,.09])cyl(dark,x+a,top/2+.23,z+r+.09,.018,h)
  for(let y=.6;y<top;y+=.16)pipe(steel,x,y,z+r+.09,.014,.2)
  cyl(steel,x,top+.22,z,.105,.22)
  pipe(steel,x+.29,top+.33,z,.077,.73)
  cyl(steel,x+.64,(top+.9)/2,z,.072,top-.24)
 }
 const rail=new T.MeshStandardMaterial({color:leaf,metalness:.28})
 platform(-4.9,-.28,blue)
 tower(-2.68,-.3,.42,2.48,blue)
 tower(-1.15,-.48,.55,3.81,blue)
 tower(.43,-.35,.47,3.04,blue)
 tower(2.19,-.48,.52,2.34,blue)
 for(const x of [-2.8,-1.4,0,1.4,2.8]){
  for(const z of [.66,1.3])box(dark,x,.93,z,.076,.98,.08)
  box(dark,x,1.42,.98,.12,.08,.88)
 }
 for(let i=0;i<3;i++)pipe([blue,steel,steel][i],0,1.55,.69+i*.28,.1,6.36)
 for(const x of [-3.12,3.12])cyl(steel,x,1,.69,.1,1.12)
 platform(4.9,.28,green)
 for(let i=0;i<3;i++){
  const x=-2.41+i*2.35,z=-.54,h=[2.44,3.25,2.72][i]
  cyl(steel,x,.45+h/2,z,.92,h)
  part('ball',white,x,h+.45,z,.93,.23,.93)
  cyl(dark,x,.54,z,.98,.18)
  cyl(green,x,h+.04,z,.929,.36)
  cyl(leaf,x,h-.21,z,.929,.065)
  cyl(steel,x,h+.72,z,.22,.17)
  for(let y=1;y<h+.4;y+=.53)cyl(steel,x,y,z,.94,.04)
  for(const a of [-.1,.1])cyl(dark,x+a,h/2+.51,z+.95,.02,h+.12)
  for(let y=.6;y<h+.55;y+=.16)pipe(steel,x,y,z+.95,.015,.21)
 }
 for(const x of [-1.78,1.78]){
  pipe(steel,x,1.04,1.12,.49,2.67)
  for(const a of [-1,1]){
   part('ball',steel,x+a*1.32,1.04,1.12,.21,.49,.49)
   pipe(green,x+a*.91,1.04,1.12,.505,.13)
   box(dark,x+a*.91,.62,1.12,.2,.34,.72)
  }
  cyl(steel,x,1.56,1.12,.14,.19)
 }
 base.position.x=0;base.rotation.y=0;base.updateMatrix()
 for(let i=0;i<3;i++){
  pipe([blue,steel,green][i],0,.74,-.32+i*.32,.12,4.25)
  for(const x of [-1.52,-.85,.85,1.52])pipe(dark,x,.74,-.32+i*.32,.148,.08)
 }
 for(const {shape,c,matrices} of batches.values()){
  const material=new T.MeshStandardMaterial({color:c,metalness:c===steel ? .78 : .27,roughness:c===steel ? .29 : .44})
  const mesh=new T.InstancedMesh(shapes[shape],material,matrices.length)
  matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.castShadow=mesh.receiveShadow=true
  scene.add(mesh)
 }
 const floor=new T.Mesh(new T.PlaneGeometry(28,16),new T.ShadowMaterial({opacity:.14}))
 floor.rotation.x=-half;floor.receiveShadow=true;scene.add(floor)
 canvas.hidden=false
 new ResizeObserver(requestDraw).observe(canvas)
 let yaw=0,pitch=0
 window.addEventListener("scroll",()=>{if(!reduced.matches)requestDraw()},{passive:true})
 renderFrame=()=>{
  frame=0
  if(!active || document.hidden)return
  const w=Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2))
  if(canvas.width!==w)renderer.setSize(w,Math.round(w/3.24),false)
  const offset=canvas.getBoundingClientRect().top/innerHeight-.25
  const target=T.MathUtils.clamp(pan+offset*.18,-.105,.105)
  yaw=reduced.matches?0:yaw+(target-yaw)*.12
  pitch=reduced.matches?0:pitch+(tilt-pitch)*.1
  camera.position.set(23*Math.sin(yaw),7.1+pitch*23,23*Math.cos(yaw));camera.lookAt(0,0,0)
  renderer.render(scene,camera)
  if(!reduced.matches && Math.abs(yaw-target)+Math.abs(pitch-tilt)>.0005)requestDraw()
 }
 requestDraw()
}
