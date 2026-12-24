/* A small photographic studio for three.js: image light, soft contact shading, lens blur, bloom and a film curve. */
THREE.ColorManagement.legacyMode=false;
const Studio=(ren,scene,cam,o={})=>{
 const T=THREE,gl2=ren.capabilities.isWebGL2;ren.outputEncoding=T.LinearEncoding;ren.toneMapping=T.NoToneMapping;
 const P=Object.assign({ao:1,rad:10,dof:0,focus:100,range:60,bloom:0,bt:1,expo:1,vig:.22,grain:.018,sat:1,tint:new T.Color(1,1,1),aoc:new T.Color(.16,.18,.24),lift:0},o);
 const q=new T.Mesh(new T.PlaneGeometry(2,2)),qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1);q.frustumCulled=false;qs.add(q);
 const V='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',M=(f,u)=>new T.ShaderMaterial({vertexShader:V,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false});
 const lin='uniform float n,f;float L(float d){return n*f/(f-d*(f-n));}';
 let A,B,C,D1,D2,w=0,h=0,fr=0;const HF=T.HalfFloatType;
 const mAO=M(`precision highp float;varying vec2 v;uniform sampler2D d;uniform vec2 px;uniform mat4 ip;uniform float rad,sc,asp;${lin}
 vec3 P(vec2 u){float z=texture2D(d,u).x;vec4 c=ip*vec4(u*2.-1.,z*2.-1.,1.);return c.xyz/c.w;}
 void main(){float dd=texture2D(d,v).x;if(dd>.99999){gl_FragColor=vec4(1.,1.,0.,1.);return;}vec3 p=P(v);
 vec3 r=P(v+vec2(px.x,0.))-p,l=p-P(v-vec2(px.x,0.)),t=P(v+vec2(0.,px.y))-p,b=p-P(v-vec2(0.,px.y));
 vec3 N=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));
 vec2 m4=mod(floor(gl_FragCoord.xy),4.);float a=mod(m4.x*5.+m4.y*9.+floor(m4.x*.5)*2.,16.)/16.*6.2832,o=0.,o2=0.;
 for(int i=0;i<10;i++){float k=(float(i)+.5)/10.,s=sqrt(k);bool big=i-(i/2)*2==0;float R=big?rad:rad*.22;vec2 e=vec2(cos(a),sin(a))*s*R*sc/max(-p.z,.001);a+=2.39996;e.x*=asp;e=clamp(e,-.22,.22);vec3 q=P(v+e)-p;float D=dot(q,q),c=max(0.,dot(q,N)-.0015*-p.z)/(D+R*R*.02);float g=max(0.,1.-D/(R*R));float x=c*g*g*g*R;if(big)o+=x;else o2+=x;}
 gl_FragColor=vec4(clamp(1.-o*.87,0.,1.),clamp(1.-o2*.7,0.,1.),0.,1.);}`,{d:{value:null},px:{value:new T.Vector2()},ip:{value:new T.Matrix4()},rad:{value:1},sc:{value:1},asp:{value:1},n:{value:1},f:{value:2}});
 const mBl=M(`varying vec2 v;uniform sampler2D t,d;uniform vec2 px;${lin}
 void main(){float z=L(texture2D(d,v).x);vec3 s=vec3(0.);for(int x=-2;x<2;x++)for(int y=-2;y<2;y++){vec2 u=v+(vec2(float(x),float(y))+.5)*px;float k=max(.0001,1.-abs(L(texture2D(d,u).x)-z)/(z*.03));s+=vec3(texture2D(t,u).xy,1.)*k;}gl_FragColor=vec4(s.xy/s.z,0.,1.);}`,{t:{value:null},d:{value:null},px:{value:new T.Vector2()},n:{value:1},f:{value:2}});
 const mDn=M(`varying vec2 v;uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=vec3(0.);for(int x=0;x<2;x++)for(int y=0;y<2;y++)c+=min(vec3(6.),texture2D(t,v+(vec2(float(x),float(y))*2.-1.)*px).rgb);c*=.25;gl_FragColor=vec4(c,1.);}`,{t:{value:null},px:{value:new T.Vector2()},th:{value:1}});
 const mG=M(`varying vec2 v;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture2D(t,v).rgb*.196;c+=(texture2D(t,v+px*1.41).rgb+texture2D(t,v-px*1.41).rgb)*.297;c+=(texture2D(t,v+px*3.29).rgb+texture2D(t,v-px*3.29).rgb)*.0945;c+=(texture2D(t,v+px*5.18).rgb+texture2D(t,v-px*5.18).rgb)*.0104;gl_FragColor=vec4(c,1.);}`,{t:{value:null},px:{value:new T.Vector2()}});
 const mF=M(`precision highp float;varying vec2 v;uniform sampler2D t,a,b,d;uniform float ao,dof,focus,range,bloom,bt,expo,vig,grain,sat,time,lift,asp;uniform vec3 tint,aoc;${lin}
 vec3 film(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 void main(){vec3 c=texture2D(t,v).rgb;vec2 A=texture2D(a,v).xy;float k=mix(1.,A.x*A.y,ao);
 vec3 bl=texture2D(b,v).rgb;c*=mix(aoc,vec3(1.),k);
 if(dof>0.){float z=L(texture2D(d,v).x),q=smoothstep(0.,1.,(abs(z-focus)-range)/(range*1.3))*dof;c=mix(c,bl,q);}
 c+=max(vec3(0.),bl-bt)*bloom;c*=tint*expo;float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);
 vec2 u=(v-.5)*vec2(min(asp,1.4),1.);c*=1.-vig*smoothstep(.25,1.05,length(u)*1.25);
 c=film(c*.8);c=mix(c*12.92,1.055*pow(max(c,vec3(.0001)),vec3(1./2.4))-.055,step(.0031308,c));c+=lift*(1.-c);
 float g=fract(sin(dot(gl_FragCoord.xy+fract(time)*61.,vec2(12.9898,78.233)))*43758.5453)-.5;c+=g*grain;gl_FragColor=vec4(c,1.);}`,{t:{value:null},a:{value:null},b:{value:null},d:{value:null},time:{value:0},asp:{value:1},n:{value:1},f:{value:2},...Object.fromEntries(['ao','dof','focus','range','bloom','bt','expo','vig','grain','sat','tint','aoc','lift'].map(k=>[k,{value:P[k]}]))});
 const pass=(m,t)=>{q.material=m;ren.setRenderTarget(t);ren.render(qs,qc)};
 const size=()=>{const s=ren.getDrawingBufferSize(new T.Vector2()),W=s.x,H=s.y;if(W===w&&H===h)return;w=W;h=H;[A,B,C,D1,D2].forEach(x=>x&&(x.depthTexture&&x.depthTexture.dispose(),x.dispose()));const op={type:HF,depthBuffer:false};
  A=new T.WebGLRenderTarget(W,H,{type:HF,samples:gl2?(devicePixelRatio>=1.4?2:4):0});A.depthTexture=new T.DepthTexture(W,H,T.UnsignedIntType);
  const z=(k,p=op)=>new T.WebGLRenderTarget(Math.max(1,W/k|0),Math.max(1,H/k|0),p);const u8={depthBuffer:false};B=z(2,u8);C=z(2,u8);D1=z(4);D2=z(4)};
 return{P,render(t=0){size();ren.setRenderTarget(A);ren.clear();fr++;ren.shadowMap.autoUpdate=false;ren.shadowMap.needsUpdate=fr<3||fr%(P.every||1)===0;ren.render(scene,cam);
  const n=cam.near,f=cam.far;for(const m of[mAO,mBl,mF]){m.uniforms.n.value=n;m.uniforms.f.value=f}
  if(P.ao>0){const u=mAO.uniforms;u.d.value=A.depthTexture;u.px.value.set(1/w,1/h);u.ip.value.copy(cam.projectionMatrixInverse);u.rad.value=P.rad;u.asp.value=h/w;u.sc.value=.5*cam.projectionMatrix.elements[5];pass(mAO,B);mBl.uniforms.t.value=B.texture;mBl.uniforms.d.value=A.depthTexture;mBl.uniforms.px.value.set(2/w,2/h);pass(mBl,C)}
  mDn.uniforms.t.value=A.texture;mDn.uniforms.px.value.set(1/w,1/h);pass(mDn,D1);const g=mG.uniforms;const it=P.dof>0||P.bloom>0?2:0;for(let i=0;i<it;i++){g.t.value=D1.texture;g.px.value.set((1+i*1.2)*4/w,0);pass(mG,D2);g.t.value=D2.texture;g.px.value.set(0,(1+i*1.2)*4/h);pass(mG,D1)}
  const U=mF.uniforms;for(const k in P)if(U[k]&&k!=='rad')U[k].value=P[k];U.t.value=A.texture;U.a.value=C.texture;U.b.value=D1.texture;U.d.value=A.depthTexture;U.time.value=t/1000%7;U.asp.value=w/h;pass(mF,null)},
 /* light from a room: list of [direction, size, colour, strength] panels on a two-tone sky */
 room(top,mid,low,panels){const s=new T.Scene(),g=new T.SphereGeometry(50,32,16),m=new T.ShaderMaterial({side:T.BackSide,uniforms:{a:{value:top},b:{value:mid},c:{value:low}},vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;uniform vec3 a,b,c;void main(){float y=normalize(p).y;gl_FragColor=vec4(y>0.?mix(b,a,pow(y,.6)):mix(b,c,pow(-y,.4)),1.);}'});s.add(new T.Mesh(g,m));for(const[p,S,c,k]of panels){const b=new T.Mesh(new T.PlaneGeometry(S[0],S[1]),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));b.position.set(...p);b.lookAt(0,0,0);s.add(b)}const pm=new T.PMREMGenerator(ren),r=pm.fromScene(s,.02,.1,100).texture;pm.dispose();scene.environment=r;return r}}};
