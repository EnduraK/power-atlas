/* The globe: every country is a tower. One mesh, one draw call. Heights and colours live in a small data texture. */
const Globe=(()=>{
const D=Math.PI/180,cv=document.getElementById('gl'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const dir=(lo,la)=>{const c=Math.cos(la*D);return[c*Math.sin(lo*D),Math.sin(la*D),c*Math.cos(lo*D)]};
let ok=false,ren,scene,cam,tex,arr,ids=[],ix={},shapes={},cen={},onPick=()=>{},onHover=()=>{},W=1,H=1,oMat;
const goal=[],cur=[];                                   // per country: r,g,b,h
const st={lo:-60,la:30,d:6,tlo:4,tla:6,td:3.7,vx:0,vy:0,ox:0,oy:0,tox:0,toy:0,spin:!still,ease:4.2};
const vs=`attribute float t;attribute float c;attribute vec3 nn;uniform sampler2D data;uniform float n;varying vec3 vN;varying vec3 vC;varying float vT;varying vec3 vP;varying float vW;
void main(){vec4 d=texture2D(data,vec2((c+.5)/n,.5));vec3 p=position*(1.0015+t*d.a);vN=normalize(nn);vC=d.rgb;vT=t;vW=dot(vN,position)<.5?1.:0.;vP=(modelViewMatrix*vec4(p,1.)).xyz;vN=normalMatrix*vN;gl_Position=projectionMatrix*vec4(vP,1.);}`;
const fs=`varying vec3 vN;varying vec3 vC;varying float vT;varying vec3 vP;varying float vW;
void main(){vec3 N=normalize(vN),V=normalize(-vP),L=normalize(vec3(-.55,.75,.6));float l=max(dot(N,L),0.);float rim=pow(1.-max(dot(N,V),0.),3.);
vec3 k=vC*(vW>.5?mix(.3,.86,vT)*(.6+.55*l):(.64+.5*l));if(vW>.5)k*=mix(vec3(1.05,.55,.62),vec3(1.05,.86,.84),vT);k+=vec3(1.,.42,.32)*rim*.28*(1.-vW);gl_FragColor=vec4(k,1.);}`;
const split=(tri,m,out)=>{const[a,b,c]=tri,l=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])>m,x=l(a,b),y=l(b,c),z=l(c,a),h=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2];
 if(!x&&!y&&!z){out.push(a,b,c);return}const ab=h(a,b),bc=h(b,c),ca=h(c,a);let r;
 if(x&&y&&z)r=[[a,ab,ca],[ab,b,bc],[ca,bc,c],[ab,bc,ca]];
 else if(x&&y)r=[[a,ab,c],[ab,bc,c],[ab,b,bc]];else if(y&&z)r=[[b,bc,a],[bc,ca,a],[bc,c,ca]];else if(z&&x)r=[[c,ca,b],[ca,ab,b],[ca,a,ab]];
 else if(x)r=[[a,ab,c],[ab,b,c]];else if(y)r=[[b,bc,a],[bc,c,a]];else r=[[c,ca,b],[ca,a,b]];
 for(const s of r)split(s,m,out)};
const edge=(a,b,m,o)=>{if(Math.hypot(a[0]-b[0],a[1]-b[1])>m){const h=[(a[0]+b[0])/2,(a[1]+b[1])/2];edge(a,h,m,o);edge(h,b,m,o)}else o.push([a,b])};
function decode(w){const T=w.transform,A=w.arcs.map(a=>{let x=0,y=0;return a.map(p=>[(x+=p[0])*T.scale[0]+T.translate[0],(y+=p[1])*T.scale[1]+T.translate[1]])});
 const ring=r=>{let o=[];for(const i of r){const a=i<0?A[~i].slice().reverse():A[i];o=o.concat(o.length?a.slice(1):a)}return o};const S={};
 for(const g of w.objects.countries.geometries){if(!g.arcs)continue;const P=(g.type==='Polygon'?[g.arcs]:g.arcs).map(p=>p.map(ring)).filter(p=>p[0].length>3);if(P.length)S[g.id]=(S[g.id]||[]).concat(P)}return S}
const area=r=>{let s=0;for(let i=0,j=r.length-1;i<r.length;j=i++)s+=(r[j][0]-r[i][0])*(r[j][1]+r[i][1]);return Math.abs(s/2)};
const inR=(r,x,y)=>{let q=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])q=!q}return q};
function build(w,known,centres){
 shapes=decode(w);ids=[...new Set([...Object.keys(shapes),...known])];ids.forEach((a,i)=>ix[a]=i);
 const P=[],T=[],C=[],N=[];const v=(p,t,c,n)=>{const d=dir(p[0],p[1]);P.push(...d);T.push(t);C.push(c);N.push(...(n||d))};
 const wall=(a,b,i)=>{const A=dir(...a),B=dir(...b),n=[(B[1]-A[1])*A[2]-(B[2]-A[2])*A[1],(B[2]-A[2])*A[0]-(B[0]-A[0])*A[2],(B[0]-A[0])*A[1]-(B[1]-A[1])*A[0]],k=Math.hypot(...n)||1,m=n.map(x=>x/k);v(a,0,i,m);v(b,0,i,m);v(b,1,i,m);v(a,0,i,m);v(b,1,i,m);v(a,1,i,m)};
 for(const a of ids){const i=ix[a];let big=0;if(!shapes[a])shapes[a]=[];
  for(const poly of shapes[a]){const ar=area(poly[0]);if(ar>big)big=ar;
   const fl=[],ho=[];poly.forEach((r,k)=>{if(k)ho.push(fl.length/2);r.slice(0,-1).forEach(p=>fl.push(p[0],p[1]))});
   const e=earcut(fl,ho),g=k=>[fl[2*k],fl[2*k+1]],o=[];for(let k=0;k<e.length;k+=3)split([g(e[k]),g(e[k+1]),g(e[k+2])],5,o);o.forEach(p=>v(p,1,i));
   for(const r of poly)for(let k=0;k<r.length-1;k++){const s=[];edge(r[k],r[k+1],5,s);s.forEach(q=>wall(q[0],q[1],i))}}
  cen[a]=centres[a];const small=known.includes(a)&&big<1.6&&cen[a];
  if(small){const[lo,la]=cen[a],R=.62,k=12,c=Math.cos(la*D)||.1,pt=j=>[lo+R*Math.sin(j/k*6.2832)/c,la+R*Math.cos(j/k*6.2832)],rg=[];for(let j=0;j<k;j++){v([lo,la],1,i);v(pt(j+1),1,i);v(pt(j),1,i);wall(pt(j),pt(j+1),i);rg.push(pt(j))}rg.push(pt(0));shapes[a]=shapes[a].concat([[rg]])}
  for(const p of shapes[a]){const xs=p[0].map(q=>q[0]),ys=p[0].map(q=>q[1]);p.bb=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]}}
 const g=new THREE.BufferGeometry(),f=(n,a,s)=>g.setAttribute(n,new THREE.BufferAttribute(new Float32Array(a),s));f('position',P,3);f('t',T,1);f('c',C,1);f('nn',N,3);
 arr=new Float32Array(ids.length*4);tex=new THREE.DataTexture(arr,ids.length,1,THREE.RGBAFormat,THREE.FloatType);tex.minFilter=tex.magFilter=THREE.NearestFilter;
 ids.forEach((a,i)=>{goal[i]=[.23,.09,.14,.004];cur[i]=[.23,.09,.14,.001]});
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{data:{value:tex},n:{value:ids.length}},vertexShader:vs,fragmentShader:fs,side:THREE.DoubleSide}));m.frustumCulled=false;scene.add(m)}
function init(){try{ren=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:false,powerPreference:'high-performance'})}catch(e){return false}
 ren.outputEncoding=THREE.LinearEncoding;ren.setClearColor(0x17060d);scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(38,1,.1,40);
 oMat=new THREE.ShaderMaterial({vertexShader:`varying vec3 n,p,o;void main(){o=position;n=normalMatrix*normal;p=(modelViewMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*vec4(p,1.);}`,
  fragmentShader:`varying vec3 n,p,o;void main(){vec3 N=normalize(n),V=normalize(-p);float f=1.-max(dot(N,V),0.);float la=asin(clamp(o.y,-1.,1.))*57.2958,lo=atan(o.x,o.z)*57.2958;
  vec2 g=vec2(lo,la)/15.;vec2 w=fwidth(g);w.x=min(w.x,.2);vec2 l=1.-smoothstep(vec2(0.),w*1.4,abs(fract(g+.5)-.5));float k=max(l.x*step(abs(la),75.5),l.y)*.10;
  vec3 c=mix(vec3(.155,.045,.085),vec3(.27,.075,.125),max(dot(N,normalize(vec3(-.55,.75,.6))),0.));c+=k*vec3(1.,.72,.66);c+=pow(f,3.2)*vec3(.95,.24,.2)*.75;gl_FragColor=vec4(c,1.);}`,extensions:{derivatives:true}});
 scene.add(new THREE.Mesh(new THREE.SphereGeometry(1,96,64),oMat));
 scene.add(new THREE.Mesh(new THREE.SphereGeometry(1.22,64,48),new THREE.ShaderMaterial({side:THREE.BackSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:`varying vec3 n,p;void main(){n=normalMatrix*normal;p=(modelViewMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*vec4(p,1.);}`,fragmentShader:`varying vec3 n,p;void main(){float f=max(dot(normalize(n),normalize(p)),0.);gl_FragColor=vec4(vec3(.95,.2,.17)*pow(f,3.4)*1.5,1.);}`})));
 const s=[];for(let i=0;i<900;i++){const a=Math.random()*6.283,z=Math.random()*2-1,r=6+Math.random()*9,q=Math.sqrt(1-z*z);s.push(r*q*Math.cos(a),r*z,r*q*Math.sin(a))}
 const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(s),3));scene.add(new THREE.Points(sg,new THREE.PointsMaterial({color:0xffb9a4,size:.022,transparent:true,opacity:.55})));
 return true}
/* shock waves */
const waves=[];
function wave(a,big){if(!ok||!cen[a])return;const d=new THREE.Vector3(...dir(...cen[a])),h=(cur[ix[a]]||[])[3]||0,gr=new THREE.Group();
 const mk=(c)=>new THREE.MeshBasicMaterial({color:c,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
 const r=new THREE.Mesh(new THREE.RingGeometry(.9,1,64),mk(big?0xffd9c0:0xff6a55));gr.add(r);
 if(big){const b=new THREE.Mesh(new THREE.CylinderGeometry(.004,.011,1.1,8,1,true),mk(0xfff0e0));b.rotation.x=Math.PI/2;b.position.z=.55;gr.add(b)}
 gr.position.copy(d).multiplyScalar(1.01+h);gr.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),d);scene.add(gr);waves.push({gr,r,t:0,big});if(waves.length>30)kill(waves.shift());
 const c=cur[ix[a]];if(big){c[0]=1.5;c[1]=1.35;c[2]=1.2}}
const kill=w=>{scene.remove(w.gr);w.gr.children.forEach(m=>{m.geometry.dispose();m.material.dispose()})};
/* input */
const ptr=new Map();let moved=0,pinch=0;
const ray=(x,y)=>{const v=new THREE.Vector3(x/W*2-1,1-y/H*2,.5).unproject(cam);const o=cam.position,d=v.sub(o).normalize();const R=1.75,b=o.dot(d),q=b*b-o.lengthSq()+R*R;if(q<0)return null;let t=Math.max(-b-Math.sqrt(q),0);const p=new THREE.Vector3();
 for(let i=0;i<220;i++,t+=.008){p.copy(o).addScaledVector(d,t);const r=p.length();if(r<1)break;const lo=Math.atan2(p.x,p.z)/D,la=Math.asin(p.y/r)/D;const a=at(lo,la,r);if(a)return a}
 const r=p.length();if(r>1.02)return null;return near(Math.atan2(p.x,p.z)/D,Math.asin(p.y/r)/D)};
const at=(lo,la,r)=>{for(const a of ids){if(1.004+cur[ix[a]][3]<r)continue;for(const p of shapes[a]){const b=p.bb;if(lo<b[0]||lo>b[2]||la<b[1]||la>b[3])continue;if(inR(p[0],lo,la)&&!p.slice(1).some(h=>inR(h,lo,la)))return a}}return null};
const near=(lo,la)=>{let m=2.4*st.d/3,b=null;for(const a of ids){const c=cen[a];if(!c||!Globe.known(a))continue;const d=Math.hypot((((c[0]-lo+540)%360)-180)*Math.cos(la*D),c[1]-la);if(d<m){m=d;b=a}}return b};
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);if(ptr.size===1)moved=0;pinch=0;st.vx=st.vy=0;st.tlo=st.lo;st.tla=st.la;onHover(null)});
cv.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p){if(e.pointerType==='mouse'&&ok)onHover(ray(e.clientX,e.clientY),e.clientX,e.clientY);return}
 const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;
 if(ptr.size===2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoom(pinch/d);pinch=d;moved=99;return}
 moved+=Math.abs(dx)+Math.abs(dy);const k=.13*(st.d-1)/2*(800/H);st.spin=false;st.vx=-dx*k;st.vy=dy*k;st.lo=st.tlo=st.lo+st.vx;st.la=st.tla=Math.max(-80,Math.min(80,st.la+st.vy))});
const up=e=>{if(!ptr.has(e.pointerId))return;ptr.delete(e.pointerId);if(e.type==='pointerup'&&moved<7&&ok&&!ptr.size)onPick(ray(e.clientX,e.clientY))};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('pointerleave',()=>onHover(null));
const zoom=f=>{st.td=Math.max(1.75,Math.min(5.5,st.td*f))};
cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(Math.max(-60,Math.min(60,e.deltaY))*.0022))},{passive:false});
cv.addEventListener('keydown',e=>{const k={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,10],ArrowDown:[0,-10]}[e.key];if(k){st.spin=false;st.tlo+=k[0];st.tla=Math.max(-80,Math.min(80,st.tla+k[1]));e.preventDefault()}else if(e.key==='+'||e.key==='=')zoom(.85);else if(e.key==='-')zoom(1.18)});
let hold=[],hT=0,tune=null;function size(){W=innerWidth;H=innerHeight;ren.setSize(W,H,false);cam.aspect=W/H}
let last=0;
function frame(t){requestAnimationFrame(frame);const dt=Math.min((t-last)/1000,.05);last=t;if(document.hidden)return;tune&&tune(t);hT+=dt;Globe.tick(dt);
 if(st.spin)st.tlo+=dt*3.2;else if(!ptr.size&&Math.abs(st.vx)+Math.abs(st.vy)>.01){st.tlo+=st.vx;st.tla=Math.max(-80,Math.min(80,st.tla+st.vy));st.vx*=.93;st.vy*=.93}
 const e=1-Math.exp(-dt*(still?60:st.ease));st.lo+=(st.tlo-st.lo)*e;st.la+=(st.tla-st.la)*e;st.d+=(st.td-st.d)*e;st.ox+=(st.tox-st.ox)*e;st.oy+=(st.toy-st.oy)*e;
 const f=W/H<.8?1.5:1,c=dir(st.lo,st.la);cam.position.set(c[0],c[1],c[2]).multiplyScalar(1+(st.d-1)*f);cam.lookAt(0,0,0);cam.setViewOffset(W,H,st.ox*W,st.oy*H,W,H);cam.updateMatrixWorld();
 const h=1-Math.exp(-dt*(still?60:3.4));for(let i=0;i<ids.length;i++){const a=cur[i],g=goal[i];if(hold[i]>hT)continue;for(let k=0;k<4;k++){a[k]+=(g[k]-a[k])*h;arr[i*4+k]=a[k]}}tex.needsUpdate=true;
 for(let i=waves.length;i--;){const w=waves[i];w.t+=dt/(w.big?1.7:.9);if(w.t>=1){kill(w);waves.splice(i,1);continue}const q=1-(1-w.t)**3,s=(w.big?.34:.09)*q+.004;w.r.scale.set(s,s,1);w.gr.children.forEach(m=>m.material.opacity=(1-w.t)*(w.big?1:.7))}
 ren.render(scene,cam)}
return{tick(){},known:()=>true,cen,st,wave,
 start(w,known,centres){if(!init())return false;build(w,known,centres);ok=true;ren.setPixelRatio(Math.min(devicePixelRatio||1,2));size();addEventListener('resize',size);requestAnimationFrame(frame);return true},
 set(a,rgb,h){const g=goal[ix[a]];if(g){g[0]=rgb[0];g[1]=rgb[1];g[2]=rgb[2];g[3]=h}},
 ids:()=>ids,fly(a,d,t=-14){const c=cen[a];if(!c)return;st.spin=false;st.vx=st.vy=0;const g=c[0];st.tlo=st.lo+((g-st.lo+540)%360+360)%360-180;st.tla=Math.max(-60,Math.min(66,c[1]+t));if(d)st.td=d},
 turn(a){const c=cen[a];if(!c||ptr.size)return;const d=((c[0]-st.tlo+540)%360+360)%360-180;st.tlo+=d*.55;st.tla+=(Math.max(-20,Math.min(28,c[1]-8))-st.tla)*.4},
 tuned(f){tune=f(ren,size)},ripple(a){if(still||!cen[a])return;const c=dir(...cen[a]);ids.forEach((b,i)=>{const q=cen[b];if(!q){hold[i]=0;return}const e=dir(...q);hold[i]=hT+Math.acos(Math.max(-1,Math.min(1,c[0]*e[0]+c[1]*e[1]+c[2]*e[2])))*.42})},view(o){Object.assign(st,o)},pick(f){onPick=f},hover(f){onHover=f}}})();
