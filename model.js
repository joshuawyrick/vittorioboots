// Ring loft, in illustrative millimetres. X points to the toe, Y is up, Z is across.
function bootGeometry(x){
 const tau=2*Math.PI, mix=(a,b,t)=>a+(b-a)*t, sat=t=>Math.max(0,Math.min(1,t)), smooth=t=>sat(t)**2*(3-2*sat(t))
 const [toe,heel,shaft]=['toe','heel','shaft'].map(k=>Math.max(0,choices[k].indexOf(x[k])))
 const [rise,rake,breast]=[[25,1,-56],[28,4,-56],[29,6,-59],[32,10,-62],[35,13,-65],[38,15,-67]][heel]
 const [length,power,taper]=[[149,.54,.07],[147,.21,.15],[149,.27,.29],[145,.15,.01],[155,.105,.66],[160,.32,.62],[139,.5,0]][toe]
 const [sin,cos,abs]=[Math.sin,Math.cos,Math.abs]
 const pow=(v,n)=>Math.sign(v)*Math.pow(abs(v),n)
 const base=X=>rise*(1-smooth((X+69)/119))+9*Math.pow(sat((X-65)/91),2)
 const verts=[],indices=[]
 function grid(n,m,point,material,loop=true){
  const offset=verts.length/9
  const points=Array.from({length:m+1},(_,j)=>Array.from({length:n+1},(_,i)=>point(i===n&&loop?0:i/n,j/m)))
  const p=(i,j)=>points[Math.max(0,Math.min(j,m))][loop?(i+n)%n:Math.max(0,Math.min(i,n))]
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const u=i/n,v=j/m,a=p(i,j),l=p(i-1,j),r=p(i+1,j),b=p(i,j-1),t=p(i,j+1)
   const A=t[0]-b[0],B=t[1]-b[1],C=t[2]-b[2],D=r[0]-l[0],E=r[1]-l[1],F=r[2]-l[2]
   let nx=B*F-C*E,ny=C*D-A*F,nz=A*E-B*D
   const d=Math.hypot(nx,ny,nz)||1
   verts.push(...a.slice(0,3),nx/d,ny/d,nz/d,a[3]??u,a[4]??v,material)
   if(i<n&&j<m){const k=offset+j*(n+1)+i;indices.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)}
  }
 }
 // Profile at the welt. Rounded back, narrow waist, broad ball, variable toe box.
 function outline(u){
  const a=tau*u, c=cos(a), s=sin(a), t=(1+c)/2
  const X=mix(-142,length,t)
  const w=39+15*smooth((X+53)/103)-taper*54*smooth((X-57)/115)
  const z=Math.sign(s)*w*Math.pow(sat((X+142)/39)*(2-sat((X+142)/39)),.5)*Math.pow(1-sat((X-length+62)/62)**2,power)
  return [X,z]
 }
 function body(u,v){
  const a=tau*u,[X,Z]=outline(u),c=cos(a),s=sin(a)
  const foot=base(X)+13
  const roll=abs(s),peak=rise+103+27*Math.pow(roll,4)
  const profiles=[
   [X,foot,Z],[X*1.007,foot+6,Z*1.018],[X*.995,foot+15,Z*.99],
   [X-9*smooth((X-55)/92),foot+22,Z*.945],
   [X-33*smooth((X-27)/109),foot+26,Z*.82],
   [mix(X,-57+85*c,.46),mix(foot+31,rise+30,.33),mix(Z,40*s,.32)],
   [-55+86*c,rise+47-19*c,42*s],
   [-72+69*c,rise+69-15*c,44*s],
   [-80+62*c,rise+90-6*c,45*s],
   [-82+62*c,peak,46*s],
   [-80+65*c,rise+169,49*s],
   [-82+77*c,rise+269,56*s],
   [-84+84*c,rise+345-[38,45,33,40][shaft]*Math.pow(abs(c),[4,3,5,4][shaft]),59*s]
  ]
  const q=Math.min(v*12,11.999999),k=Math.floor(q),f=q-k
  const xyz=[0,1,2].map(i=>{
   const A=profiles[Math.max(k-1,0)][i],B=profiles[k][i],C=profiles[k+1][i],D=profiles[Math.min(k+2,12)][i]
   return B+.5*f*(C-A+f*(2*A-5*B+4*C-D+f*(3*(B-C)+D-A)))
  })
  return xyz
 }
 // The extended vamp climbs the front of the shaft.
 const join=u=>.75+(shaft===3?.207*Math.pow(Math.max(0,cos(tau*u)),2):0)
 grid(120,60,(u,v)=>{
  const [X,Y,Z]=body(u,v*join(u))
  return [X,Y,Z,(X+160)/210,(Y-20+Z*.64)/155]
 },0)
 grid(120,26,(u,v)=>[...body(u,mix(join(u),1,v)),u*2,v],1)
 // Hollow lining, rolled top, piping and interior.
 const inside=(u,v)=>{
  const a=body(u,.73+.27*v)
  return [a[0]-3*cos(tau*u),a[1]-.5,a[2]-3*sin(tau*u)]
 }
 grid(96,22,inside,2)
 grid(96,4,(u,v)=>inside(u,0).map((e,i)=>mix(e,[-82,58,0][i],v)),7)
 function piping(fn,r,mat){
  grid(128,8,(u,v)=>{
   let [X,Y,Z]=fn(u),t=cos(v*tau)*r
   return [X+t*cos(u*tau),Y+r*sin(v*tau),Z+t*sin(u*tau)]
  },mat)
 }
 piping(u=>body(u,1),2.7,3)
 if(shaft===2)piping(u=>body(u,.984),1.05,3)
 if(shaft===1)piping(u=>body(u,.99),.82,8)
 piping(u=>body(u,join(u)),1.8,3)
 piping(u=>body(u,join(u)-.012),.58,8)
 // Pull loops with front and rear faces and a rounded crown.
 for(const side of [.25,.75]){
  grid(36,14,(u,v)=>{
   const theta=tau*u, a=side+(v-.5)*.051
   const [X,Y,Z]=body(a,1-.097*Math.max(0,-cos(theta)))
   return [X,Y+17*Math.max(0,cos(theta)),Z+sin(side*tau)*(6*sin(theta)-1),v,u]
  },4)
  grid(6,24,(u,v)=>{
   const a=side+(u-.5)*.009,p=body(a,mix(join(a),1,v))
   return [p[0],p[1],p[2]+1.2*sin(side*tau),u,v]
  },4,false)
 }
 const welt=(u,v)=>{
  const [X,Z]=outline(u),edge=[3,6,6,5,6,6,4,1][Math.round(v*7)]
  return [X+edge*cos(tau*u),base(X)+v*13.6,Z+edge*sin(tau*u)]
 }
 grid(144,7,welt,5)
 grid(144,4,(u,v)=>{
  const [X,,Z]=welt(u,1),[A,B]=outline(u)
  return [mix(X,A,v),base(A)+13.6,mix(Z,B,v)]
 },9)
 // Underside follows the arch even when the model is turned over.
 grid(132,42,(u,v)=>{
  const [X,,Z]=welt(u,0),a=X*(1-v)
  return [a,base(a),Z*(1-v),a/300,Z/110]
 },6)
 const block=(u,v)=>{
  const left=-144+rake*(1-v),right=breast-2*(1-v),a=tau*u
  return [mix(left,right,(1+pow(cos(a),.53))/2),v*(rise+4),pow(sin(a),.6)*(35+v*4)]
 }
 grid(92,6,block,10)
 grid(92,3,(u,v)=>block(u,0).map((a,i)=>mix(a,[-99,0,0][i],v)),7)
 return {vertices:new Float32Array(verts),indices:new Uint16Array(indices)}
}

const bootVertex=`
attribute vec3 position,normal,info;
uniform vec4 camera;
varying vec3 n,p,uv;
void main(){
 float c=cos(camera.x),s=sin(camera.x),a=cos(camera.y),b=sin(camera.y);
 mat3 R=mat3(c,-s*b,s*a, 0.,a,b, -s,-c*b,c*a);
 vec3 q=R*(position-vec3(-8.,196.,0.));
 float w=1.-q.z/1490.;
 gl_Position=vec4(q.x*camera.z,q.y*camera.w,-q.z/620.,w);
 n=R*normal;p=position;uv=info;
}`
const bootFragment=`
precision highp float;
uniform sampler2D hideMap,shaftMap,stampMap;
uniform vec3 tint;
uniform vec4 finishData;
varying vec3 n,p,uv;
float hash(vec2 a){return fract(sin(dot(a,vec2(41.741,26.651)))*12618.532);}
void main(){
 float m=floor(uv.z+.5);
 vec3 N=normalize(n);
 if(N.z<0.)N=-N;
 vec3 col=tint;
 float shine=finishData.w, power=45.;
 float noise=hash(floor(uv.xy*420.))-.5;
 vec2 t=uv.xy;
 if(m<1.5){
  bool upper=m>.5;
  vec2 side=vec2(abs(fract(t.x)*2.-1.),1.-t.y);
  vec2 st=upper?side:t;
  vec3 tex=upper?texture2D(shaftMap,st).rgb:texture2D(hideMap,st).rgb;
  float blend=upper?finishData.y:finishData.x;
  col=mix(tint,tex,blend);
  if(upper && finishData.z>2.5)col=mix(texture2D(hideMap,st).rgb,tex,smoothstep(.24,.28,t.y+.46*side.x));
  float h=tex.r;
  float dx=(upper?texture2D(shaftMap,st+vec2(.003,0.)).r:texture2D(hideMap,st+vec2(.003,0.)).r)-h;
  float dy=(upper?texture2D(shaftMap,st+vec2(0.,.003)).r:texture2D(hideMap,st+vec2(0.,.003)).r)-h;
  N=normalize(N+vec3(dx,-dy,0.)*.75*blend+noise*.032);
  col*=.96+.09*noise;
  if(upper){
   col*=.68+.32*smoothstep(0.,.16,t.y);
   if(t.y>.988||side.x>.982)col*=.33;
   if(abs(t.y-.98)<.002&&fract(t.x*80.)<.64)col=vec3(.69,.48,.27);
  }
 }else if(m<2.5){
  col=vec3(.69,.32,.12)*(.21+.79*smoothstep(.32,1.,t.y));shine=.1;
 }else if(m<4.5){
  col=finishData.z==1.?vec3(.093,.055,.036):tint*.83;
  if(m==4.&&finishData.z==2.)col=vec3(.29,.083,.036);
  if(m==4.&&min(t.x,1.-t.x)<.075)col*=1.86;
 }else if(m==5.){
  col=vec3(.105,.059,.039);
  if(t.y<.24)col=vec3(.045,.033,.024);
  if(abs(t.y-.63)<.048)col=vec3(.34,.16,.058);
  shine=.42;
 }else if(m==6.){
  vec2 stamp=vec2(.5-p.z/73.,.5-(p.x-60.)/55.);
  vec3 leather=texture2D(stampMap,stamp).rgb;
  float mask=1.-smoothstep(.47,.5,max(abs(stamp.x-.5),abs(stamp.y-.5)));
  col=vec3(.54,.238,.104)*(.96+.15*noise)*(.82+.18*sin(.047*p.x));
  float ink=1.-smoothstep(.32,.55,leather.r); col*=1.-.87*ink*mask;shine=.19;
 }else if(m==7.){col=vec3(.062,.051,.05);shine=.1;}
 else if(m==8.||m==9.){
  col=vec3(.14,.065,.028);
  if(fract(t.x*160.)<.67&&(m==8.||abs(t.y-.45)<.17))col=vec3(.69,.48,.26);
  shine=.22;
 }else{
  col=vec3(.31,.153,.08)*(.68+.29*sin(p.y*3.));
  if(p.y<5.)col=vec3(.047,.034,.025);
  float u=abs(p.x+101.),v=p.y-9.;
  if(v>0.&&v<12.&&abs(u-v*.54)<.9&&abs(p.z)>31.)col=vec3(.8,.57,.33);
  shine=.37;
 }
 vec3 L=normalize(vec3(-.46,.82,.55)),V=vec3(0,0,1);
 vec3 R=reflect(-V,N);
 vec3 key=vec3(1.,.94,.86)*(.32+.8*max(dot(L,N),0.));
 vec3 fill=vec3(.91,.93,1.)*(.20+.24*max(dot(N,normalize(vec3(.82,.43,.31))),0.));
 float rim=pow(1.-abs(N.z),3.);
 float spec=.17*exp(-pow(abs(R.x+.54)*4.,2.))*smoothstep(-.8,.7,R.y)+pow(max(dot(reflect(-L,N),V),0.),power)*.44;
 spec+=.27*exp(-pow(abs(R.x-.65)*6.,2.))*smoothstep(.02,.5,R.y+.48);
 spec+=.15*pow(max(0.,R.y),10.);
 float ao=.69+.31*smoothstep(0.,40.,p.y);
 gl_FragColor=vec4((col*(key+fill)+shine*(vec3(spec)+rim*vec3(.57,.42,.24)))*ao,1.);
}`
function bootMaterial(x){
 const hide=choices.finishes[x.leather]?.[x.color],shaft=choices.shaft.indexOf(x.shaft)
 const idx=({'calf-0.webp':0,'calf-1.webp':0,'0.webp':1,'8.webp':2,'4.webp':3,'11.webp':4,'9.webp':5,'6.webp':6,'2.webp':6,'1.webp':7,'10.webp':8})[hide]
 const c=({Black:[.062,.055,.053],Chocolate:[.25,.111,.052],Cognac:[.59,.262,.109],Brown:[.34,.11,.043],Espresso:[.235,.1,.054],Natural:[.55,.32,.18]})[x.color]||[.36,.31,.27]
 const blend=idx===undefined?0:idx===0?.19:idx===6&&x.color==='Black'?.13:1
 return {tint:c,params:[blend,shaft?1:0,shaft,x.leather==='Roughout'?.12:x.leather==='Crocodile'?.94:.79],
 files:['hide'+(idx??0)+'.webp',['hide0.webp','vittorio-lion-mane-stitch-detail.webp','vittorio-scroll-piping-detail.webp','panel2.webp'][shaft],'vittorio-leather-sole-stamp.webp']}
}

// One reusable WebGL context with event-driven redraws.
let viewer=null,orbit=[.52,.145,1],webglFailed=false
function createOrbitViewer(){
 const canvas=document.createElement('canvas')
 canvas.tabIndex=0
 canvas.setAttribute('aria-label','3D boot. Drag or use arrows to rotate, plus and minus to zoom, Home to reset.')
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true})
 if(!gl)return null
 const program=gl.createProgram()
 for(const [type,src] of [[gl.VERTEX_SHADER,bootVertex],[gl.FRAGMENT_SHADER,bootFragment]]){
  const shader=gl.createShader(type)
  gl.shaderSource(shader,src);gl.compileShader(shader)
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
  gl.attachShader(program,shader);gl.deleteShader(shader)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST)
 const loc=k=>gl.getUniformLocation(program,k)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
 ;['position','normal','info'].forEach((k,i)=>{
  const a=gl.getAttribLocation(program,k)
  gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,36,12*i)
 })
 let count=0,geometryKey='',frame=0
 function draw(){
  frame=0
  if(!canvas.isConnected||!canvas.clientWidth||!canvas.clientHeight)return
  const ratio=Math.min(2,window.devicePixelRatio||1)
  const w=Math.round(canvas.clientWidth*ratio),h=Math.round(canvas.clientHeight*ratio)
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  gl.viewport(0,0,w,h)
  const scale=Math.min(w/397,h/464)*2*orbit[2]
  gl.uniform4f(loc('camera'),orbit[0],orbit[1],scale/w,scale/h)
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0)
 }
 function redraw(){if(!frame)frame=requestAnimationFrame(draw)}
 const textures=new Map()
 function use(file,i){
  const bind=tex=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex)}
  if(!textures.has(file)){
   const tex=gl.createTexture();textures.set(file,tex);bind(tex)
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([67,42,27,255]))
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
   const im=new Image()
   im.onload=()=>{
    gl.activeTexture(gl.TEXTURE0+i)
    const prev=gl.getParameter(gl.TEXTURE_BINDING_2D)
    bind(tex)
    const tile=document.createElement('canvas');tile.width=tile.height=512
    tile.getContext('2d').drawImage(im,0,0,512,512)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tile)
    gl.generateMipmap(gl.TEXTURE_2D);bind(prev);redraw()
   }
   im.src=source(file)
  }
  bind(textures.get(file))
  gl.uniform1i(loc(['hideMap','shaftMap','stampMap'][i]),i)
 }
 function update(x){
  const key=[x.toe,x.heel,x.shaft].join('/')
  if(key!==geometryKey){
   const mesh=bootGeometry(x)
   gl.bufferData(gl.ARRAY_BUFFER,mesh.vertices,gl.STATIC_DRAW)
   gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.indices,gl.STATIC_DRAW)
   count=mesh.indices.length;geometryKey=key
  }
  const mat=bootMaterial(x)
  gl.uniform3fv(loc('tint'),mat.tint);gl.uniform4fv(loc('finishData'),mat.params)
  mat.files.forEach(use);redraw()
 }
 function move(dx,dy,mag=1){
  orbit=[orbit[0]+dx,Math.max(-1.571,Math.min(1.571,orbit[1]+dy)),Math.max(.66,Math.min(2.8,orbit[2]*mag))]
  redraw()
 }
 const pointers=new Map()
 const distance=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})}
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>pointers.delete(e.pointerId)
 canvas.onpointermove=e=>{
  const old=pointers.get(e.pointerId);if(!old)return
  const before=pointers.size===2?distance():0
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(before)move(0,0,distance()/before)
  else move((old.x-e.clientX)*.012,(e.clientY-old.y)*.011)
 }
 canvas.onkeydown=e=>{
  const input={ArrowLeft:[.2,0],ArrowRight:[-.2,0],ArrowUp:[0,.15],ArrowDown:[0,-.15],'+':[0,0,1.15],'-':[0,0,.87]}[e.key]
  if(input){e.preventDefault();move(...input)}
  if(e.key==='Home'){e.preventDefault();orbit=[.52,.145,1];redraw()}
 }
 const observer=new ResizeObserver(redraw);observer.observe(canvas)
 canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault();webglFailed=true;observer.disconnect()
  if(canvas.isConnected){angle='full';drawDesign(Object.fromEntries(new FormData($('#pair'))),true)}
 })
 return {canvas,update,redraw,move}
}
function showOrbit(x){
 if(webglFailed||!window.WebGLRenderingContext)return false
 try{
  viewer??=createOrbitViewer()
  if(!viewer)return false
  const host=$('#spin')
  if(viewer.canvas.parentNode!==host)host.prepend(viewer.canvas)
  viewer.update(x)
  return true
 }catch(err){webglFailed=true;console.warn('Boot preview fallback',err);return false}
}
