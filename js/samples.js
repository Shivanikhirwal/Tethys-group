// three.js is fetched by initSamples, so the homepage does not download it up front.
let THREE, RoomEnvironment

export const PRODUCTS = [
 {name:'Coal tar pitch', page:'coal-tar-pitch.html', line:'Pencil · granulated · powder', kind:'pencils', glow:'#7d93b8', ink:'#c3d1e8',
  desc:'Solid pencil pitch for refractories and carbon electrodes.'},
 {name:'Specialty feedstock', page:'specialty-feedstock.html', line:'Selected coal tar fractions', kind:'oil', liquid:0x5a300c, glow:'#d0733f', ink:'#eba57e',
  desc:'Selected coal tar fractions for specific industrial requirements.'},
 {name:'Carbon black oil', page:'carbon-black-oil.html', line:'Carbon black feedstock', kind:'oil', liquid:0x0d0d10, glow:'#54b948', ink:'#9fd197',
  desc:'Feedstock for the carbon black used in tyres and rubber products.'},
 {name:'Anthracene oil', page:'anthracene-oil.html', line:'Coal tar distillation fraction', kind:'oil', liquid:0x2f2d0d, glow:'#9ab53a', ink:'#c6d981',
  desc:'A heavy oil fraction from coal tar distillation for industrial processing.'},
 {name:'Creosote oil', page:'creosote-oil.html', line:'HCO · LCO fractions', kind:'oil', liquid:0x381a0a, glow:'#a8552a', ink:'#e0956a',
  desc:'Specialty coal tar oil for industrial applications.'},
 {name:'Naphthalene', page:'naphthalene.html', line:'Refined flakes or powder', kind:'flakes', glow:'#dfe7f1', ink:'#f2f6fb',
  desc:'Refined naphthalene for resin and chemical manufacturing.'}
]

const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x
const seg = (t, a, b) => clamp((t - a) / (b - a))
const lerp = (a, b, t) => a + (b - a) * t
const easeOutCubic = t => 1 - (1 - t) ** 3
const easeInOutCubic = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
const easeOutBack = (t, s = 1.70158) => 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2

/* ---------- procedural sample jar ---------- */
function labelTexture(prod, renderer){
 const W = 2048, H = 1010, cv = document.createElement('canvas'); cv.width = W; cv.height = H
 const g = cv.getContext('2d')
 g.fillStyle = '#f6f3ec'; g.fillRect(0, 0, W, H)
 g.fillStyle = '#54b948'; g.fillRect(0, 0, W, 22)
 g.fillStyle = '#042447'; g.fillRect(0, H - 150, W, 150)
 g.textAlign = 'center'; g.fillStyle = '#042447'
 g.font = '700 54px Roboto, sans-serif'; g.letterSpacing = '18px'
 g.fillText('TETHYS CHEM', W / 2 + 9, 170)
 g.letterSpacing = '0px'
 let size = 168; g.font = `600 ${size}px Roboto, sans-serif`
 while (g.measureText(prod.name).width > 1080 && size > 80) { size -= 4; g.font = `600 ${size}px Roboto, sans-serif` }
 g.fillText(prod.name, W / 2, 420)
 g.fillStyle = '#54b948'; g.fillRect(W / 2 - 90, 480, 180, 6)
 g.fillStyle = '#1d2b50'; g.font = '600 66px Roboto, sans-serif'; g.fillText(prod.line, W / 2, 600)
 g.fillStyle = '#4a5573'; g.font = '500 54px Roboto, sans-serif'; g.fillText('Coal tar derived · Bhilai, India', W / 2, 700)
 g.fillStyle = '#ffffff'; g.font = '700 42px Roboto, sans-serif'; g.letterSpacing = '10px'
 g.fillText('TDS & SDS ON REQUEST', W / 2 + 5, H - 60)
 // fade the wrapped edges
 g.globalCompositeOperation = 'destination-out'
 const fade = g.createLinearGradient(0, 0, W, 0)
 fade.addColorStop(0, '#000'); fade.addColorStop(.06, '#0000'); fade.addColorStop(.94, '#0000'); fade.addColorStop(1, '#000')
 g.fillStyle = fade; g.fillRect(0, 0, W, H)
 const tex = new THREE.CanvasTexture(cv)
 tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
 return tex
}

function ribbedLid(){
 const geo = new THREE.CylinderGeometry(.292, .292, .135, 192, 1, false)
 const p = geo.attributes.position
 for (let i = 0; i < p.count; i++) {
  const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z)
  if (r > .29) { const a = Math.atan2(x, z), k = 1 + .014 * Math.max(0, Math.sin(a * 60)); p.setX(i, x * k); p.setZ(i, z * k) }
 }
 geo.computeVertexNormals()
 return geo
}

function rand(seed){ let s = seed; return () => (s = s * 16807 % 2147483647) / 2147483647 }

function buildJar(prod, renderer, i){
 
 const root = new THREE.Group(), spin = new THREE.Group(), lidGroup = new THREE.Group()
 root.add(spin); spin.add(lidGroup)

 // glass body
 const prof = [[0,-.5],[.3,-.5],[.335,-.475],[.345,-.44],[.345,.3],[.33,.335],[.3,.352],[.282,.362],[.282,.372]].map(a => new THREE.Vector2(...a))
 const glass = new THREE.Mesh(new THREE.LatheGeometry(prof, 96), new THREE.MeshPhysicalMaterial({
  color:0xffffff, roughness:.05, metalness:0, transparent:true, opacity:.16, clearcoat:1, clearcoatRoughness:.04,
  envMapIntensity:1.5, depthWrite:false, side:THREE.DoubleSide}))
 glass.renderOrder = 3
 spin.add(glass)

 const content=new THREE.Group()
 spin.add(content)
 // contents
 const R = rand(11 + i * 97)
 if (prod.kind === 'oil') {
  const liquid = new THREE.Mesh(new THREE.CylinderGeometry(.326, .326, .66, 96),
   new THREE.MeshPhysicalMaterial({color:prod.liquid, roughness:.08, metalness:0, clearcoat:1, clearcoatRoughness:.05, envMapIntensity:1.3}))
  liquid.position.y = -.47 + .33
  content.add(liquid)
 } else if (prod.kind === 'pencils') {
  const geo = new THREE.LatheGeometry([[0,-.3],[.036,-.3],[.042,-.292],[.042,.292],[.036,.3],[0,.3]].map(a => new THREE.Vector2(...a)), 18)
  const pts = []
  for (let x = -.3; x <= .3; x += .088) for (let z = -.3; z <= .3; z += .088) if (Math.hypot(x, z) < .27) pts.push([x, z])
  const inst = new THREE.InstancedMesh(geo, new THREE.MeshPhysicalMaterial({color:0x141318, roughness:.28, metalness:.1, clearcoat:.7, clearcoatRoughness:.2}), pts.length)
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler()
  pts.forEach(([x, z], k) => {
   e.set((R() - .5) * .08, R() * 6, (R() - .5) * .08); q.setFromEuler(e)
   m.compose(new THREE.Vector3(x + (R() - .5) * .012, -.47 + .3 + (R() - .5) * .04, z + (R() - .5) * .012), q, new THREE.Vector3(1, .9 + R() * .15, 1))
   inst.setMatrixAt(k, m)
  })
  content.add(inst)
 } else {
  const base = new THREE.Mesh(new THREE.CylinderGeometry(.326, .326, .5, 96),
   new THREE.MeshStandardMaterial({color:0xefece4, roughness:.85}))
  base.position.y = -.47 + .25
  content.add(base)
  const geo = new THREE.IcosahedronGeometry(.05, 0)
  const n = 260, inst = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({color:0xfbfaf6, roughness:.45, metalness:0}), n)
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler()
  for (let k = 0; k < n; k++) {
   const a = R() * Math.PI * 2, r = Math.sqrt(R()) * .3, y = -.2 + R() * .42 - r * .25
   e.set(R() * 3, R() * 3, R() * 3); q.setFromEuler(e)
   m.compose(new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r), q, new THREE.Vector3(1.2, .22, .9).multiplyScalar(.8 + R() * .7))
   inst.setMatrixAt(k, m)
  }
  content.add(inst)
 }

 // label band (front 150°, so the contents show at the sides)
 const lab = new THREE.Mesh(new THREE.CylinderGeometry(.349, .349, .46, 160, 1, true, -75 * Math.PI / 180, 150 * Math.PI / 180),
  new THREE.MeshStandardMaterial({map:labelTexture(prod, renderer), roughness:.86, metalness:0, transparent:true}))
 lab.position.y = -.03; lab.renderOrder = 2
 spin.add(lab)

 // lid
 const lid = new THREE.Mesh(ribbedLid(), new THREE.MeshPhysicalMaterial({color:0x121216, roughness:.36, metalness:.15, clearcoat:.5, clearcoatRoughness:.3}))
 lid.position.y = .4325
 const band = new THREE.Mesh(new THREE.TorusGeometry(.297, .006, 8, 120), new THREE.MeshStandardMaterial({color:0x54b948, roughness:.4}))
 band.rotation.x = Math.PI / 2; band.position.y = .372
 lidGroup.add(lid, band)

 return {root,spin,lidGroup,content,lab,band}
}

// Reversible product assembly and six-sample display.
export async function initSamples(){
 const sec=document.querySelector('#samples'), pin=sec.querySelector('.pin')
 const $=s=>pin.querySelector(s)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const stage=$('.assembly'), lineup=$('.lineup'), story=$('#storyUI')
 const names=PRODUCTS.map((p,i)=>{
  const link=document.createElement('a')
  link.href=p.page; link.textContent=p.name; link.title=p.desc
  lineup.append(link)
  return link
 })
 const slowNet=!!navigator.connection?.saveData||/2g|3g/.test(navigator.connection?.effectiveType||'')
 if(!slowNet)try{
  [THREE,{RoomEnvironment}]=await Promise.all([import('./three.module.js'),import('./RoomEnvironment.js')])
 }catch{}
 if(!THREE){sec.classList.add('static');return {goTo:i=>names[i].focus(),layout(){}}}
 let renderer
 try {renderer=new THREE.WebGLRenderer({canvas:$('#gl'),alpha:true,antialias:true})}
 catch {sec.classList.add('static');return {goTo:i=>names[i].focus(),layout(){}}}
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65))
 renderer.toneMapping=THREE.ACESFilmicToneMapping
 renderer.toneMappingExposure=1.15
 const scene=new THREE.Scene(), camera=new THREE.OrthographicCamera()
 camera.position.z=2000; camera.far=4000
 const env=new THREE.PMREMGenerator(renderer)
 scene.environment=env.fromScene(new RoomEnvironment(),.04).texture
 env.dispose()
 const light=new THREE.DirectionalLight(0xffffff,1.4)
 light.position.set(-3,6,5);scene.add(light)
 const jars=[], lines=[...stage.querySelectorAll('li')]
 const globe=createGlobe($('.sphere'),reduced)
 let w,h,mobile,unit,last=-1,ready=false,entered,pendingProduct
 function layout(){
  w=pin.clientWidth;h=pin.clientHeight;mobile=w<h*1.12
  unit=h
  Object.assign(camera,{left:-w/2,right:w/2,top:h/2,bottom:-h/2})
  camera.updateProjectionMatrix()
  renderer.setSize(w,h,false)
  sec.style.height=(reduced?3:6.6)*h+'px'
  sec.querySelector('#markets').style.top=(reduced?1:4)*unit+'px'
  sec.querySelector('#company').style.top=(reduced?2:5.4)*unit+'px'
  last=-1
 }
 function goTo(i){
  sec.querySelector('#markets').scrollIntoView({behavior:reduced?'instant':'smooth'})
  pendingProduct=names[i]
 }
 // Reserve normal page space for text that extends below the pinned canvas.
 function fitStory(){
  const extra=Math.max(0,story.offsetHeight-h)
  sec.style.marginBottom=extra+'px'
  pin.style.setProperty('--story-extra',extra+'px')
 }
 layout();fitStory()
 new ResizeObserver(fitStory).observe(story)
 addEventListener('resize',()=>{layout();fitStory()})
 const fade=(el,f)=>{
  el.style.opacity=f
  el.style.visibility=f>0?'visible':'hidden'
  el.inert=f<.5
 }
 function render(t){
  const ease=(a,b)=>easeInOutCubic(seg(t,a,b))
  const open=ease(1,1.85)-ease(2.28,2.98)
  const land=ease(3,3.95), end=ease(4.58,5.25)
  const intro=1-ease(1.02,1.2)
  fade($('.intro'),intro)
  fade($('.detail'),ease(1.2,1.4)-ease(2.56,2.94))
  fade($('.finish'),ease(2.94,3.08)-ease(3.24,3.42)) // no overlap with .detail or the lineup title
  fade(lineup,ease(3.42,3.97)*(1-ease(4.32,4.58)))
  if(pendingProduct && !lineup.inert){
   pendingProduct.focus({preventScroll:true})
   pendingProduct=null
  }
  pin.classList.toggle('reading',end===1)
  fade(story,end);fade($('.sphere'),end)
  $('#gl').style.opacity=t>4.58?end:1-ease(4.32,4.58)
  pin.style.setProperty('--end',end)
  lines.forEach((li,i)=>li.style.setProperty('--draw',ease(1.24+i*.14,1.55+i*.14)-ease(2.3,2.55)))
  const size=Math.min(h*(mobile?.36:.49),w*(mobile?.55:.32))
  const close=ease(2.42,3)*(1-land)
  jars.forEach((jar,i)=>{
   const {root,spin,lidGroup,content,lab,band,base}=jar
   const enter=i?ease(3.24+i*.05,3.75+i*.05):land
   root.visible=i===0||enter>0
   if(!root.visible)return
   const slot=[4,0,2,3,1,5][i], col=slot%3,row=Math.floor(slot/3)
   const x=w*(.5+(col-1)*(mobile?.314:row?.264:.226))
   const y=h*(row?.71:.315)
   const scale=Math.min(h*(row?.295:.235),w*(mobile?.263:.19))
   const heroSize=size*(1-.39*open+.16*close)
   const center=h*(mobile?.545:.53)+open*.048*h
   const s=i?scale*(.65+.35*enter):lerp(heroSize,scale,land)
   const px=i?x+(x-w/2)*.22*(1-enter):lerp(w/2,x,land)
   const py=i?y+h*.17*(1-enter):lerp(center,y,land)-Math.sin(Math.PI*land)*h*.09
   root.position.set(px-w/2,h/2-py,0);root.scale.setScalar(s)
   spin.rotation.x=.115;spin.rotation.y=i?(1-enter)*1.45:(1-ease(0,.88))*1.1+Math.sin(land*Math.PI)*.45
   base.visible=enter>0;base.scale.setScalar(enter)
   names[i].style.left=x+'px';names[i].style.top=(y+scale*.625+6)+'px'
   if(i)return
   const drop=(a,b)=>1-easeOutBack(seg(t,a,b),.55)
   // Keep the initial floating pieces below the mobile heading.
   const lift=mobile?Math.min(1,(.34*h/size-.52)/1.17):1
   lidGroup.position.y=drop(.48,.97)*1.17*lift+open*1.03
   band.position.y=.372-open*.33
   lab.position.y=-.03+drop(.29,.77)*.94*lift-open*.19
   content.position.y=drop(.04,.55)*.82*lift+open*.81
   content.rotation.y=open*.72
   const levels=[1.46,1.06,.65,-.21]
   lines.forEach((li,k)=>li.style.top=(center-levels[k]*heroSize)+'px')
  })
  if(t<=4.58)renderer.render(scene,camera)
 }
 function frame(now){
  requestAnimationFrame(frame)
  const rect=sec.getBoundingClientRect()
  if(rect.top>innerHeight||rect.bottom<0)return
  const pos=clamp((parseFloat(getComputedStyle(pin).top)-rect.top)/unit,0,5.5)
  if(rect.top>innerHeight*.82)entered=undefined
  if(ready&&rect.top<innerHeight*.42)entered??=now
  const dropTime=entered===undefined?0:clamp((now-entered)/3600)
  const t=reduced?(pos<.45?1:pos<1.45?4:5.5):Math.max(pos,dropTime)
  if(t!==last){render(t);last=ready?t:-1}
  if(t>4.58)globe.draw(renderer,w,h,mobile,now,(parseFloat(getComputedStyle(pin).top)-rect.top)/unit)
  else globe.reset()
 }
 requestAnimationFrame(frame)
 document.fonts.load('700 50px Roboto').catch(()=>{}).then(()=>{
  PRODUCTS.forEach((prod,i)=>{
   const jar=buildJar(prod,renderer,i)
   const base=new THREE.Group()
   for(const [radius,y,height,color] of [[.554,-.54,.085,0x253560],[.556,-.58,.009,0x7bbf71]]){
    const mesh=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,height,80),new THREE.MeshStandardMaterial({color,metalness:.48,roughness:.36}))
    mesh.position.y=y;base.add(mesh)
   }
   jar.spin.add(base); jar.base=base
   scene.add(jar.root);jars.push(jar)
  })
  ready=true;last=-1
 })
 return {layout,goTo}
}
// Curved photo tiles share the sample renderer and GPU context.
function createGlobe(el,reduced){
 const scene=new THREE.Scene(), camera=new THREE.OrthographicCamera(-1,1,1,-1,.1,20)
 camera.position.z=5
 const group=new THREE.Group();scene.add(group)
 let dirty=true, previous, start, last, yaw=0, pitch=0, velocity=0, pointer
 const loader=new THREE.TextureLoader()
 const photos='home-aerial vision-water home-lab home-entrance about-refinery home-carbon-oil quality-analyst home-creosote home-tanker about-pitch home-team home-flakes'.split(' ').map(name=>{
  const map=loader.load('images/'+name+'.webp',()=>dirty=true)
  map.colorSpace=THREE.SRGBColorSpace
  return map
 })
 const step=Math.PI/9
 ;[6,10,14,16,16,14,10,6].forEach((n,r)=>{
  const theta=Math.PI-(r+1)*step
  for(let i=0;i<n;i++){
   const arc=2*Math.PI/n
   const geo=new THREE.SphereGeometry(1,10,6,arc*(i+r*.37),arc*.94,theta-step*.465,step*.93)
   const material=new THREE.MeshBasicMaterial({map:photos[(i*5+r*3)%photos.length],transparent:true,toneMapped:false})
   material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 tileUV; varying float facing;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntileUV=uv; facing=(normalMatrix*normal).z;')
    shader.fragmentShader='varying vec2 tileUV; varying float facing;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec2 q=max(abs(tileUV-.5)-.422,0.);
     diffuseColor.a*= (1.-smoothstep(.065,.078,length(q)))*smoothstep(.0,.58,facing);
     #include <opaque_fragment>`)
   }
   const tile=new THREE.Mesh(geo,material)
   tile.userData.delay=(r+i/n)*.085;group.add(tile)
  }
 })
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);pointer=e;velocity=0}
 el.onpointermove=e=>{
  if(!pointer)return
  velocity=(e.clientX-pointer.clientX)*.008
  yaw+=velocity;pitch=clamp(pitch+(e.clientY-pointer.clientY)*.006,-.65,.65)
  pointer=e;dirty=true
 }
 el.onlostpointercapture=()=>pointer=null
 return {reset(){dirty=true},draw(renderer,w,h,mobile,now,pos){
  start??=now
  const t=reduced?1:clamp((now-start)/2400)
  if(previous!==pos||last!==w+'/'+h){
   if(!reduced)velocity+=clamp((pos-(previous??pos))*.52,-.05,.05)
   previous=pos;last=w+'/'+h;dirty=true
  }
  if(!pointer&&!reduced){
   yaw+=velocity;velocity*=.935;pitch*=.94
   if(Math.abs(velocity)+Math.abs(pitch)>.0002)dirty=true
  }
  if(t===1&&!dirty)return
  dirty=t<1
  const radius=Math.min(w*(mobile?.43:.226),h*(mobile?.223:.408))
  const x=w*(mobile?.5:.27), y=h*(mobile?.252:.5)
  Object.assign(camera,{left:-x/radius,right:(w-x)/radius,top:y/radius,bottom:(y-h)/radius})
  camera.updateProjectionMatrix()
  group.rotation.set(pitch-.1,yaw-2.4*(1-easeOutCubic(t)),.095)
  group.scale.y=.17+.83*easeOutCubic(t)
  group.children.forEach(tile=>tile.material.opacity=seg(t,tile.userData.delay,tile.userData.delay+.27))
  renderer.render(scene,camera)
 }}
}