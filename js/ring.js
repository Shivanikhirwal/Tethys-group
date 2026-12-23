// The CMS photo grid is also the accessible, non-WebGL gallery.
(() => {
  const dialog = document.querySelector('#ring')
  const start = document.querySelector('#ring-start')
  if (!dialog?.showModal || !window.WebGL2RenderingContext) return
  const [canvas,overlay] = dialog.querySelectorAll('canvas')
  const ink = overlay.getContext('2d')
  const get = q => dialog.querySelector(q)
  const close = get('#ring-close'), front = get('#ring-front'), theme = get('#ring-theme')
  const detail = get('.ring-detail'), caption = get('output')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const photos = [...document.querySelectorAll('.gl-grid button')].map(button => ({
    src: button.dataset.full, title: button.querySelector('span').textContent.trim().replace(/\s+/g,' '),
    description: button.querySelector('img').alt
  }))
  const N=photos.length, tau=2*Math.PI
  if (!N) return
  const wrap = n => (n%N+N)%N
  const short = n => wrap(n+N/2)-N/2
  const clamp = (x,a=0,b=1) => Math.min(b,Math.max(a,x))
  const mix = (a,b,t) => a+(b-a)*t
  const smooth = x => clamp(x)**2*(3-2*clamp(x))
  const number = i => String(i+1).padStart(2,'0')
  let gl,program,fade,darkness,vao,buffer,anisotropy
  let W,H,S,R,D,ratio,frame=0,last=0,selected=-1,displayed=0
  let position=2,goal=2,spin=0,pitch=0,tilt=0,opening=0,sway=0,bend=0
  let drag,stopTimer,hits=[],pending=null,soak=1,origin=.5
  const vertices = new Float32Array(18*2*19*4)
  function shader(kind,source){
    const s=gl.createShader(kind)
    gl.shaderSource(s,source)
    gl.compileShader(s)
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s))
    gl.attachShader(program,s)
    gl.deleteShader(s)
  }
  function init(){
    gl=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:false})
    if(!gl)return false
    program=gl.createProgram()
    shader(gl.VERTEX_SHADER,`#version 300 es
      layout(location=0) in vec4 v;
      out vec2 uv;
      void main(){gl_Position=vec4(v.xy,0.,1.);uv=v.zw;}`)
    shader(gl.FRAGMENT_SHADER,`#version 300 es
      precision highp float;
      in vec2 uv;
      uniform sampler2D photo, nextPhoto;
      uniform float opacity, light, progress, origin, focal;
      uniform vec2 crop;
      out vec4 color;
      void main(){
        vec2 st=uv*crop+(1.-crop)*vec2(focal,.5);
        vec3 a=texture(photo,st).rgb;
        float d=length(uv-vec2(origin,1.06))+.012*sin(uv.x*72.)*sin(uv.y*83.);
        float f=1.-smoothstep(progress*1.85-.35,progress*1.85,d);
        vec3 c=mix(a,texture(nextPhoto,st).rgb,f);
        color=vec4(c*(light+.025*cos(uv.x*3.14)),opacity);
      }`)
    gl.linkProgram(program)
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))return false
    gl.useProgram(program)
    vao=gl.createVertexArray()
    gl.bindVertexArray(vao)
    buffer=gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
    gl.bufferData(gl.ARRAY_BUFFER,vertices.byteLength,gl.DYNAMIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0)
    fade=gl.getUniformLocation(program,'opacity')
    darkness=gl.getUniformLocation(program,'light')
    gl.uniform1i(gl.getUniformLocation(program,'nextPhoto'),1)
    anisotropy=gl.getExtension('EXT_texture_filter_anisotropic')
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
    for(const photo of photos){
      const texture=photo.texture=gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D,texture)
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([30,53,116,255]))
      for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
      const image=new Image()
      image.onload=()=>{
        if(gl.isContextLost()||photo.texture!==texture)return
        photo.aspect=image.width/image.height;photo.pixelWidth=image.width
        gl.activeTexture(gl.TEXTURE0)
        gl.bindTexture(gl.TEXTURE_2D,texture)
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image)
        gl.generateMipmap(gl.TEXTURE_2D)
        if(anisotropy)gl.texParameterf(gl.TEXTURE_2D,anisotropy.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))
        request()
      }
      image.src=photo.src
    }
    return true
  }
  function layout(){
    W=dialog.clientWidth; H=dialog.clientHeight
    ratio=Math.min(2,devicePixelRatio)
    for(const el of [canvas,overlay]){el.width=W*ratio;el.height=H*ratio}
    gl.viewport(0,0,canvas.width,canvas.height)
    ink.setTransform(ratio,0,0,ratio,0,0)
    S=Math.min(H*.56/504,W/(W<=H?520:1180))
    R=790*S*N/14
    D=H/2/Math.tan(Math.PI/12)
    request()
  }
  function render(){
    gl.clear(gl.COLOR_BUFFER_BIT)
    ink.clearRect(0,0,W,H)
    const night=dialog.classList.contains('night')
    ink.fillStyle=night?'#e3e9f8':'#14244f'
    ink.font='600 13px Roboto,Arial'
    const P=smooth(opening), angle=pitch*(1-P), cos=Math.cos(angle), sin=Math.sin(angle)
    const rail=H/2-250*S*cos
    const distance=Math.max(R+D, (2*R*Math.abs(sin)+504*S*cos)*D/(H*.82),2*R*Math.abs(sin)*D/(W*.88))
    const tall=W<=H
    const step=tau*R/N,flat=P*P
    const targetX=tall?W*.5:W*.27
    const targetY=tall?H*.11:H*.2
    // Project from the paper's top edge. Bend increases towards the loose hem.
    function project(x,down,u){
      const k=(1-flat)/R
      const a=k*x
      const z=k<1e-6?R:R-(1-Math.cos(a))/k
      const flare=Math.min(130,spin*spin*6)*S*down*down
      const depth=z+flare*Math.cos(a)
      const lateral=(k<1e-6?x:Math.sin(a)/k)+Math.sin(a)*flare
      const scale=D/(distance-depth*cos+u*sin)
      const y=H*.5+((rail-H*.5)+u*cos+(depth-R*cos)*sin)*scale
      return [W/2+lateral*scale+(targetX-W/2)*P,y+(targetY-rail)*P]
    }
    hits=[]
    const list=photos.map((photo,i)=>{
      const delta=short(i-position),x=delta*step
      return {photo,i,delta,x,face:Math.cos(delta*tau/N)}
    }).sort((a,b)=>a.face-b.face)
    for(const {photo,i,x,face,delta} of list){
      const chosen=i===selected
      const roll=chosen?0:smooth((opening-.025*Math.abs(delta))/.79)
      if(roll>=1)continue
      const expanded=chosen?P:0
      const source=expanded?photos[displayed]:photo
      const aspect=source.aspect||1.5
      const openWidth=Math.min(W*(tall?.86:.43),H*(tall?.39:.6)*aspect,source.pixelWidth||W)
      const width=mix(step*(.79+.11*Math.sin(2*i+1)),openWidth,expanded)
      const height=mix(S*[396,310,454,366,490,342][i%6],openWidth/aspect,expanded)*(1-roll)
      const paperY=mix(13,0,expanded)*S
      function point(u,v){
        const wave=(1-P)*v*v
        const xy=project(x+(u-.5)*width+sway*wave*S,v,paperY+height*v-12*S*wave*Math.abs(spin)*.1)
        if(expanded)xy[1]+=expanded*((tall?.31:.5)*H-targetY-openWidth/aspect/2)
        return xy
      }
      let j=0
      for(let row=0;row<18;row++){
        for(let col=0;col<=18;col++){
          for(let edge=0;edge<2;edge++){
            const u=(row%2?18-col:col)/18,v=(row+edge)/18
            const [px,py]=point(u,v)
            vertices[j++]=2*px/W-1;vertices[j++]=1-2*py/H
            vertices[j++]=u;vertices[j++]=v
          }
        }
      }
      gl.bufferSubData(gl.ARRAY_BUFFER,0,vertices)
      const visible=smooth((face+.1)/.5)
      gl.uniform1f(gl.getUniformLocation(program,'focal'),source.src.includes('quality-lab')?.95:.5)
      gl.uniform1f(fade,(.16+.84*visible)*(1-roll))
      gl.uniform1f(darkness,.88+.12*Math.max(0,face))
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D,source.texture)
      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D,chosen&&pending!==null?photos[pending].texture:source.texture)
      gl.uniform1f(gl.getUniformLocation(program,'progress'),chosen?soak:0)
      gl.uniform1f(gl.getUniformLocation(program,'origin'),origin)
      const aspectRatio=width/Math.max(1,height)/aspect
      gl.uniform2f(gl.getUniformLocation(program,'crop'),Math.min(1,aspectRatio),Math.min(1,1/aspectRatio))
      gl.drawArrays(gl.TRIANGLE_STRIP,0,j/4)
      if(face>.15){
        const [left,top]=point(0,0),[right,bottom]=point(1,1)
        hits.push({i,left,right,top,bottom})
        if(Math.abs(angle)<.7 && top>90 && left>0 && left<W-28){
          ink.globalAlpha=(1-P)*(.45+.55*face)
          ink.fillText(number(i),left+2,top-24)
        }
      }
    }
    ink.globalAlpha=.52*(1-P)
    for(let i=0;i<460;i++){
      const [x,y]=project((i/460-.5)*R*tau,0,0)
      if(hits.some(h=>x>=h.left&&x<=h.right&&y>h.top&&y<h.bottom))continue
      ink.fillRect(x,y,1.6,1.6)
    }
    ink.globalAlpha=1-P
    ink.strokeStyle=ink.fillStyle;ink.lineWidth=3
    ink.strokeRect(W/2-6,project(0,0,0)[1]-6,12,12)
    ink.globalAlpha=1
    const current=selected<0?wrap(Math.round(position)):pending??displayed
    const text=number(current)+' / '+N+'   '+photos[current].title
    if(caption.textContent!==text)caption.textContent=text
  }
  function request(){
    if(dialog.open && !frame) frame=requestAnimationFrame(tick)
  }
  let expanded=false
  function tick(time){
    frame=0
    if(!dialog.open)return
    const dt=clamp((time-last)/1000,.004,.033);last=time
    const movement=expanded?1:0
    if(reduced.matches){
      position=goal; pitch=tilt; spin=bend=sway=0; opening=movement; soak=1
    }else{
      const w=drag?19:9
      const accel=(goal-position)*w*w-2*w*spin
      spin+=accel*dt
      position+=spin*dt
      bend+=(clamp(accel,-70,70)*135-46*sway-6*bend)*dt
      sway=clamp(sway+dt*bend,-90,90)
      pitch=mix(pitch,tilt,1-Math.exp(-6*dt))
      opening=clamp(opening+(expanded?1:-1)*dt/1.25)
      soak=clamp(soak+dt/.85)
    }
    if(!expanded && opening===0)selected=-1
    if(pending!==null && soak===1){displayed=pending;pending=null}
    render()
    if(Math.abs(goal-position)+Math.abs(spin)+Math.abs(tilt-pitch)>.0005 || Math.abs(sway)+Math.abs(bend)>.08 || opening!==movement || pending!==null)request()
  }
  function describe(i){
    get('.ring-detail h2').textContent=photos[i].title
    get('.ring-detail p').textContent=photos[i].description
    for(const button of get('.ring-detail>div').children)button.setAttribute('aria-pressed',String(+button.dataset.index===i))
  }
  function choose(i,slot){
    if((pending??displayed)===i)return
    if(pending!==null)displayed=pending
    origin=(slot+.5)/4
    pending=i;soak=0;describe(i);request()
  }
  function thumbs(i){
    const row=get('.ring-detail>div')
    row.replaceChildren()
    for(let k=0;k<4;k++){
      const index=wrap(i+k),image=new Image(),button=document.createElement('button')
      button.type='button';button.dataset.index=index
      image.alt=photos[index].title;image.src=photos[index].src
      button.append(image)
      button.onclick=()=>choose(index,k)
      row.append(button)
    }
  }
  function openPrint(i){
    clearTimeout(stopTimer)
    selected=displayed=i
    goal=position+short(i-position)
    expanded=true;spin=0;tilt=0;pending=null
    detail.hidden=false;front.hidden=true;close.textContent='Back to ring'
    thumbs(i);describe(i)
    if(!reduced.matches)detail.animate([{opacity:0,translate:'0 16px'},{opacity:1,translate:'0 0'}],{duration:440,delay:670,fill:'backwards'})
    request()
  }
  function back(){
    if(!expanded){dialog.close();return}
    expanded=false;detail.hidden=true;front.hidden=false;close.textContent='Close ×'
    pending=null;displayed=selected
    canvas.focus();request()
  }
  function step(sign){
    clearTimeout(stopTimer)
    if(expanded){
      const i=wrap((pending??displayed)+sign)
      if(!get('.ring-detail>div').querySelector('[data-index="'+i+'"]'))thumbs(i)
      choose(i,sign>0?3:0)
    }else{goal=Math.round(goal)+sign;request()}
  }
  canvas.addEventListener('wheel',e=>{
    if(e.ctrlKey||expanded)return
    e.preventDefault()
    const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY
    goal+=clamp(delta*(e.deltaMode===1?33:e.deltaMode===2?H:1)/(260*S),-2,2)
    clearTimeout(stopTimer)
    stopTimer=setTimeout(()=>{goal=Math.round(goal);request()},160)
    request()
  },{passive:false})
  canvas.onpointerdown=e=>{
    if(expanded||!e.isPrimary)return
    clearTimeout(stopTimer)
    canvas.setPointerCapture(e.pointerId)
    drag={x:e.clientX,y:e.clientY,start:position,tilt,moved:false}
  }
  canvas.onpointermove=e=>{
    if(!drag)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(!drag.moved&&Math.hypot(dx,dy)<6)return
    drag.moved=true
    goal=drag.start-dx/(320*S)
    tilt=clamp(drag.tilt+dy*Math.PI/640,-1.36,1.465)
    request()
  }
  canvas.onpointerup=e=>{
    if(!drag)return
    const moved=drag.moved;drag=null
    if(!moved){
      const hit=hits.slice().reverse().find(p=>e.clientX>=p.left&&e.clientX<=p.right&&e.clientY>=p.top&&e.clientY<=p.bottom)
      if(hit){openPrint(hit.i);return}
    }
    goal=Math.round(goal+clamp(spin*.21,-3,3));request()
  }
  canvas.onpointercancel=()=>{drag=null;goal=Math.round(goal);request()}
  dialog.onkeydown=e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft')step(e.key==='ArrowRight'?1:-1)
    else if(!expanded && ['ArrowDown','ArrowUp'].includes(e.key)){tilt=clamp(tilt+(e.key==='ArrowDown'?1:-1)*Math.PI/15,-1.36,1.465);request()}
    else if(!expanded && e.target===canvas && ['Enter',' '].includes(e.key))openPrint(wrap(Math.round(position)))
    else return
    e.preventDefault()
  }
  dialog.oncancel=e=>{e.preventDefault();back()}
  close.onclick=back
  front.onclick=()=>{tilt=0;request()}
  get('.ring-bar button:first-child').onclick=()=>step(-1)
  get('.ring-bar button:last-child').onclick=()=>step(1)
  theme.onclick=()=>{
    const {x,y,width,height}=theme.getBoundingClientRect()
    const night=dialog.classList.toggle('night')
    theme.textContent=night?'Light':'Dark'
    const drop=document.createElement('div')
    drop.style.cssText='position:absolute;inset:0;z-index:-1;background:'+(night?'#e3e9f8':'#0f1a3a')
    if(!reduced.matches){
      dialog.append(drop)
      const center=' at '+(x+width/2)+'px '+(y+height/2)+'px)'
      const reveal = dialog.animate([{clipPath:'circle(0px'+center},{clipPath:'circle(150vmax'+center}],{duration:720,easing:'ease-in-out',pseudoElement:'::before'})
      reveal.onfinish=()=>drop.remove()
    }
    request()
  }
  start.hidden=false
  start.onclick=()=>{
    if(!program&&!init()){start.hidden=true;document.querySelector('.gl-filter button').focus();return}
    dialog.showModal()
    layout();canvas.focus()
  }
  dialog.onclose=()=>{clearTimeout(stopTimer);drag=null;start.focus()}
  window.addEventListener('resize',()=>{if(dialog.open)layout()})
  canvas.onwebglcontextlost=e=>{e.preventDefault();dialog.close();start.hidden=true}
  canvas.onwebglcontextrestored=()=>{program=null;start.hidden=false}
})()
