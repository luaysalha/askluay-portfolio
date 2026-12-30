import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {Reflector} from 'three/addons/objects/Reflector.js';

// ---------- Units are metres. x: 0 headboard wall → W desk wall. z: 0 windows → D bathroom wall.
const W=4.2,D=4.2,H=2.9,HALL=2.65,BX=2.5,BZ=6.3,PI=Math.PI;
const $=s=>document.querySelector(s),V=(x,y,z)=>new T.Vector3(x,y,z);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const canvas=$('#gl');
let R;
try{R=new T.WebGLRenderer({canvas,antialias:true})}catch(e){$('#load span').textContent='This browser cannot show 3D. Try another browser or device.';throw e}
R.setPixelRatio(Math.min(devicePixelRatio,2));
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
R.toneMapping=T.ACESFilmicToneMapping;R.localClippingEnabled=true;
const S=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.05,80);cam.rotation.order='YXZ';
S.background=new T.Color('#f0ab2e');
S.environment=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(R),.04).texture;

// ---------- Textures
const lm=new T.LoadingManager(),tl=new T.TextureLoader(lm);
lm.onProgress=(u,a,b)=>{$('#load b i').style.width=a/b*100+'%'};
lm.onError=u=>{$('#load span').textContent='Part of the room did not load. Reload the page to try again.'};
const tex=(f,srgb=true)=>{const t=tl.load(f);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const wp=tex('wallpaper.jpg');wp.wrapS=wp.wrapT=T.RepeatWrapping;wp.repeat.set(1,1/2.75);
const fl=tex('floor.jpg');fl.wrapS=fl.wrapT=T.RepeatWrapping;fl.repeat.set(1/2,1/2);
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const tile=cv(256,256,(g,w)=>{g.fillStyle='#f3f2ee';g.fillRect(0,0,w,w);g.strokeStyle='#262a3c';g.lineWidth=5;g.beginPath();for(const k of[-w,0,w]){g.moveTo(k,0);g.lineTo(k+w,w);g.moveTo(k+w,0);g.lineTo(k,w)}g.stroke()});
tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.repeat.set(1/.2,1/.2);
const ftile=cv(256,256,(g,w)=>{g.fillStyle='#4c5468';g.fillRect(0,0,w,w);g.strokeStyle='#2f3444';g.lineWidth=5;g.strokeRect(0,0,w,w)});
ftile.wrapS=ftile.wrapT=T.RepeatWrapping;ftile.repeat.set(4,4);

// ---------- Materials
const mats=[],clip=new T.Plane(V(0,-1,0),9);
const M=(color,o={})=>{const {env=1,cut,...p}=o,m=new T.MeshStandardMaterial({color,roughness:.8,...p});m.userData.env=env;if(cut)m.clippingPlanes=[clip];mats.push(m);return m};
const m={
 wall:M('#fff',{map:wp,roughness:.95}),wallCut:M('#fff',{map:wp,roughness:.95,cut:1}),
 floor:M('#cfcbd0',{map:fl,roughness:.55}),navy:M('#1b1f2f',{roughness:.75}),navyCut:M('#1b1f2f',{roughness:.75,cut:1}),
 paint:M('#eeece4',{roughness:.5}),paintCut:M('#eeece4',{roughness:.5,cut:1}),white:M('#f4f3f0',{roughness:.4}),
 black:M('#15161a',{roughness:.5}),strap:M('#101014',{roughness:.6,side:T.DoubleSide}),linen:M('#f2f0ec',{roughness:.95,side:T.DoubleSide}),
 leather:M('#ece7d8',{roughness:.45,side:T.DoubleSide}),steel:M('#c9ccd0',{metalness:1,roughness:.22}),
 curtain:M('#1f2748',{roughness:.95,side:T.DoubleSide}),tile:M('#fff',{map:tile,roughness:.18}),tileCut:M('#fff',{map:tile,roughness:.18,cut:1}),
 ftile:M('#fff',{map:ftile,roughness:.5}),porcelain:M('#fbfaf7',{roughness:.12}),
 glass:M('#dff0ee',{transparent:true,opacity:.13,roughness:.05,depthWrite:false,side:T.DoubleSide}),
 screen:M('#0b0c10',{roughness:.12}),lead:M('#2a2c33',{roughness:.6})};
const all=new T.Group();S.add(all);
const add=(g,mat,x=0,y=0,z=0,o={})=>{const h=new T.Mesh(g,mat);h.position.set(x,y,z);if(o.r)h.rotation.set(...o.r);h.castShadow=o.cast!==false;h.receiveShadow=o.recv!==false;if(o.act)h.userData.act=o.act;if(o.stop)h.userData.stop=o.stop;(o.to||all).add(h);return h};
const box=(w,h,d,mat,x,y,z,o={})=>add(o.round?new RoundedBoxGeometry(w,h,d,4,o.round):new T.BoxGeometry(w,h,d),mat,x,y,z,o);
const cyl=(a,b,h,mat,x,y,z,o={})=>add(new T.CylinderGeometry(a,b,h,o.seg||28),mat,x,y,z,o);
// a leg or bar between two points
const bar=(a,b,r,mat,o={})=>{const d=b.clone().sub(a),h=cyl(r,o.r2||r,d.length(),mat,0,0,0,{seg:o.seg||12,to:o.to});h.position.copy(a).addScaledVector(d,.5);h.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return h};
const poly=p=>{const s=new T.Shape();p.forEach((q,i)=>i?s.lineTo(...q):s.moveTo(...q));s.closePath();return s};
const rect=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
const face=(pts,mat,x,y,z,r,holes=[],o={})=>{const s=poly(pts);holes.forEach(h=>s.holes.push(poly(h)));mat.shadowSide=T.DoubleSide;return add(new T.ShapeGeometry(s),mat,x,y,z,{r,...o})};

// ---------- Shell. Every wall is one-sided, so from outside you look straight in.
const floorA=face(rect(0,0,W,D),m.floor,0,0,D,[-PI/2,0,0]);floorA.userData.walk=1;
const floorB=face(rect(HALL,0,W,1.4),m.floor,0,0,5.6,[-PI/2,0,0]);floorB.userData.walk=1;
const bathF=face(rect(0,0,BX,BZ-4.2),m.ftile,0,.001,BZ,[-PI/2,0,0]);bathF.userData.walk=1;
face(rect(0,0,W,D),m.wall,0,H,0,[PI/2,0,0]);                     // ceiling
face([[W,3.1],[W,D],[HALL,D]],m.navy,0,H-.002,0,[PI/2,0,0]);     // navy paint, ceiling
face(rect(0,0,D,H),m.wall,0,0,D,[0,PI/2,0]);                     // headboard wall
face(rect(0,0,D,H),m.wall,W,0,0,[0,-PI/2,0]);                    // desk wall
face([[3.1,H],[D,H],[D,0],[3.72,0]].reverse(),m.navy,W-.003,0,0,[0,-PI/2,0]);
const win=[[.86,1.96],[2.66,3.56]],Y0=.84,Y1=2.66;
face(rect(0,0,W,H),m.wall,0,0,0,[0,0,0],win.map(([a,b])=>rect(a,Y0,b,Y1).reverse()));
const dx0=.6,dx1=1.5,dh=2.12;
face([[W-HALL,0],[W-dx1,0],[W-dx1,dh],[W-dx0,dh],[W-dx0,0],[W,0],[W,H],[W-HALL,H]],m.wallCut,W,0,D,[0,PI,0]);
face(rect(0,2.4,W-HALL,H),m.navyCut,W,0,D,[0,PI,0]);             // soffit above the hall
// hall
face(rect(HALL,D,W,5.6),m.navyCut,0,2.4,0,[PI/2,0,0]);
face(rect(0,0,1.4,2.4),m.navyCut,HALL,0,5.6,[0,PI/2,0]);
face(rect(0,0,1.4,2.4),m.navyCut,W,0,D,[0,-PI/2,0]);
face(rect(0,0,W-HALL,2.4),m.navyCut,W,0,5.6,[0,PI,0]);
box(.95,2.1,.05,m.navyCut,3.4,1.05,5.58);bar(V(3.02,1.05,5.52),V(3.16,1.05,5.52),.011,m.steel);

const spot=add(new T.CircleGeometry(.035,20),new T.MeshBasicMaterial({color:'#ffdf9e'}),3.4,2.386,4.8,{r:[PI/2,0,0],cast:false});
// bathroom shell
face([[0,0],[dx0,0],[dx0,dh],[dx1,dh],[dx1,0],[BX,0],[BX,2.5],[0,2.5]],m.tileCut,0,0,D+.1,[0,0,0]);
face(rect(0,0,2,2.5),m.tileCut,0,0,BZ,[0,PI/2,0]);face(rect(0,0,2,2.5),m.tileCut,BX,0,D+.1,[0,-PI/2,0]);
face(rect(0,0,BX,2.5),m.tileCut,BX,0,BZ,[0,PI,0]);
face(rect(0,D+.1,BX,BZ),m.paintCut,0,2.5,0,[PI/2,0,0]);
// skirting
const sk=(w,x,z,r,mat=m.paint)=>box(w,.1,.018,mat,x,.05,z,{r:[0,r,0]});
sk(D,.009,D/2,PI/2);sk(3.72,W-.009,1.86,PI/2);sk(W,W/2,.009,0);sk(.6,.3,D-.009,0,m.paintCut);sk(HALL-dx1,(HALL+dx1)/2,D-.009,0,m.paintCut);
// thickness of the cut wall, seen only from above
const caps=[[0,dx0],[dx1,HALL]].map(([a,b])=>box(b-a,.01,.1,m.navy,(a+b)/2,1,D+.05,{cast:false}));

// Soft corner shading: painted gradients stand in for bounced light
const grad=cv(4,128,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(20,22,40,0)');q.addColorStop(.6,'rgba(20,22,40,.10)');q.addColorStop(1,'rgba(20,22,40,.34)');g.fillStyle=q;g.fillRect(0,0,w,h)});
const blob=cv(128,128,g=>{const q=g.createRadialGradient(64,64,8,64,64,64);q.addColorStop(0,'rgba(10,11,20,.75)');q.addColorStop(.55,'rgba(10,11,20,.38)');q.addColorStop(1,'rgba(10,11,20,0)');g.fillStyle=q;g.fillRect(0,0,128,128)});
const aoM=new T.MeshBasicMaterial({map:grad,transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2}),blM=new T.MeshBasicMaterial({map:blob,transparent:true,depthWrite:false,toneMapped:false});
const aoC=aoM.clone();aoC.clippingPlanes=[clip];
// strip: centre, length, depth, basis (along, outward-from-corner)
const strip=(c,len,dep,along,out,cut)=>{const h=new T.Mesh(new T.PlaneGeometry(len,dep),cut?aoC:aoM),n=along.clone().cross(out);h.matrixAutoUpdate=false;h.matrix.makeBasis(along,out,n).setPosition(c.clone().addScaledVector(out,dep/2).addScaledVector(n,.004));all.add(h)};
const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1),nX=V(-1,0,0),nY=V(0,-1,0),nZ=V(0,0,-1);
strip(V(0,0,D/2),D,.5,nZ,Y);strip(V(0,H,D/2),D,.5,Z,nY);strip(V(0,H/2,0),H,.45,nY,Z);strip(V(0,H/2,D),H,.45,Y,nZ);
strip(V(W/2,H,0),W,.3,nX,nY);strip(V(0,H/2,0),H,.4,Y,nX.clone().negate());
strip(V(W,0,D/2),D,.4,Z,Y);strip(V(W,H,D/2),D,.4,nZ,nY);strip(V(W,H/2,0),H,.4,Y,Z);
strip(V(W/2,H,0),W,.6,X,Z);strip(V(0,H,D/2),D,.6,nZ,X);strip(V(W,H,D/2),D,.6,Z,nX);strip(V(HALL/2,H,D),HALL,.6,nX,nZ);
strip(V(HALL/2,H,D),HALL,.4,X,nY,1);strip(V(0,H/2,D),H,.35,nY,X,1);
strip(V(0,0,D/2),D,.5,Z,X);strip(V(W/2,0,0),W,.5,nX,Z);strip(V(W,0,D/2),D,.45,nZ,nX);
const shade=(w,d,x,z,y=.006)=>{const h=new T.Mesh(new T.PlaneGeometry(w,d),blM);h.rotation.x=-PI/2;h.position.set(x,y,z);all.add(h)};

// ---------- Windows
for(const [a,b] of win){const w=b-a,x=(a+b)/2,z=-.1,F=(ww,hh,xx,yy,d=.07)=>box(ww,hh,d,m.paint,xx,yy,z);
 box(w+.1,.03,.26,m.paint,x,Y0-.012,-.04);
 face(rect(0,Y0,.16,Y1),m.paint,a,0,0,[0,PI/2,0]);face(rect(0,Y0,.16,Y1),m.paint,b,0,-.16,[0,-PI/2,0]);face(rect(0,0,w,.16),m.paint,a,Y1,-.16,[PI/2,0,0]);
 const ty=2.04;F(.07,Y1-Y0,a+.035,(Y0+Y1)/2);F(.07,Y1-Y0,b-.035,(Y0+Y1)/2);F(w,.07,x,Y0+.035);F(w,.07,x,Y1-.035);F(w,.11,x,ty,.09);
 const g=.045;F(g,ty-Y0-.1,a+.09,(Y0+ty)/2);F(g,ty-Y0-.1,b-.09,(Y0+ty)/2);F(w-.14,g,x,Y0+.09);F(w-.14,g,x,ty-.075);
 for(let i=1;i<8;i++)box(.007,Y1-ty-.12,.008,m.lead,a+.07+(w-.14)*i/8,(Y1+ty)/2,z,{cast:false});
 for(let i=1;i<3;i++)box(w-.14,.007,.008,m.lead,x,ty+.055+(Y1-ty-.125)*i/3,z,{cast:false});
 box(w-.1,Y1-Y0,.004,m.glass,x,(Y0+Y1)/2,z,{cast:false,recv:false});
 box(.018,.13,.03,m.steel,b-.09,1.32,-.05);box(.018,.1,.018,m.steel,b-.09,1.27,-.035);
 for(const y of[Y0+.12,Y0+.3])bar(V(a,y,-.3),V(b,y,-.3),.014,m.steel);
}
box(W-.02,.02,.03,m.white,W/2,H-.012,.12,{cast:false});
// The square and the station, on a curved backdrop. One shader fades day into night.
const vd=tex('view.jpg',false),vn=tex('view-night.jpg',false),view=new T.Group();S.add(view);
const vm=new T.ShaderMaterial({side:T.BackSide,stencilWrite:true,stencilRef:1,stencilFunc:T.EqualStencilFunc,uniforms:{f:{value:0},k:{value:new T.Color()},a:{value:vd},b:{value:vn},t:{value:0}},vertexShader:'varying vec2 u;void main(){u=vec2((.5-uv.x)*1.7+.5,uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D a,b;uniform float t,f;uniform vec3 k;varying vec2 u;void main(){gl_FragColor=vec4(mix(k,mix(texture2D(a,u).rgb,texture2D(b,u).rgb,t),f),1.);}'});
{const r=14,sp=1.95,h=r*sp*932/1659,k=1.7,c=new T.Mesh(new T.CylinderGeometry(r,r,h,64,1,true,PI-sp*k/2+.72,sp*k),vm);for(const t of[vd,vn])t.wrapS=T.MirroredRepeatWrapping;c.position.set(2.1,1.6+h*.22,3);c.renderOrder=-2;view.add(c)}
// The backdrop is drawn only where a window opening is, so it never shows around the model
for(const [a,b] of win){const g=new T.Mesh(new T.PlaneGeometry(b-a,Y1-Y0),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,stencilWrite:true,stencilRef:1,stencilZPass:T.ReplaceStencilOp}));g.position.set((a+b)/2,(Y0+Y1)/2,-.12);g.renderOrder=-3;S.add(g)}
const ground=new T.Mesh(new T.PlaneGeometry(60,30),new T.MeshBasicMaterial({color:'#6f7069',toneMapped:false}));Object.assign(ground.material,{stencilWrite:true,stencilRef:1,stencilFunc:T.EqualStencilFunc});ground.renderOrder=-2;ground.rotation.x=-PI/2;ground.position.set(2,-2.6,-15.5);view.add(ground);

// ---------- Curtains
const cg=(()=>{const n=220,p=[],ix=[];for(let i=0;i<=n;i++){const u=i/n,z=.06*Math.sin(u*PI*22)+.012*Math.sin(u*PI*9);for(const y of[0,1]){p.push(u,y,z*(y?.7:1.15))}if(i<n){const k=i*2;ix.push(k,k+2,k+1,k+1,k+2,k+3)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g})();
const cL=add(cg,m.curtain,.02,.03,.17,{act:'curtains'}),cR=add(cg,m.curtain,W-.02,.03,.17,{act:'curtains'});

// ---------- Soft goods
const noise=(x,y)=>{let s=0,a=1,f=1;for(let i=0;i<4;i++){s+=a*Math.sin(x*f*3.1+1.7*Math.sin(y*f*2.3+i*2.1)+i)*Math.cos(y*f*2.7+1.3*Math.sin(x*f*1.9+i*1.3));a*=.55;f*=1.9}return s};
const pillow=(w,h,t,pt=0,n=26)=>{const p=[],ix=[],k=(i,j,s)=>(s*(n+1)+i)*(n+1)+j;for(const s of[1,-1])for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const u=i/n*2-1,v=j/n*2-1,e=(1-u**4)*(1-v**4);p.push(u*w/2*(1-.05*(1-v*v)),v*h/2*(1-.07*(1-u*u)),s*(t/2*Math.pow(e,.42)*(1+.06*noise(u*1.5+s,v*1.5))-pt*Math.exp(-(u*u*w*w+v*v*h*h)*60)))}
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){let a=k(i,j,0),b=k(i+1,j,0),c=k(i,j+1,0),d=k(i+1,j+1,0);ix.push(a,b,c,b,d,c);a=k(i,j,1);b=k(i+1,j,1);c=k(i,j+1,1);d=k(i+1,j+1,1);ix.push(a,c,b,b,c,d)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g};
const BZ0=.74,BZ1=2.54,bc=(BZ0+BZ1)/2;
box(2.06,.07,1.86,m.black,1.09,.3,bc,{round:.02});
for(const [x,z,a,b] of[[.2,BZ0+.05,0,-.06],[.2,BZ1-.05,0,.06],[2.0,BZ0+.05,.08,-.06],[2.0,BZ1-.05,.08,.06],[1.15,BZ1-.05,0,.06]])bar(V(x,.3,z),V(x+a,0,z+b),.042,m.black,{r2:.024,seg:4});
box(2.0,.24,1.8,m.linen,1.07,.45,bc,{round:.06,stop:'bed'});
{const hw=.77,hz=.94,drop=.2,r=.08,top=.625,n=110,p=[],ix=[],side=(t,h)=>{const s=Math.sign(t);t=Math.abs(t);if(t<h-r)return[s*t,0];const a=(t-h+r)/r;if(a<PI/2)return[s*(h-r+r*Math.sin(a)),r*(1-Math.cos(a))];return[s*h,r+(t-h+r-r*PI/2)]};
 for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const u=(i/n*2-1),v=(j/n*2-1);const [x,a]=u<0?[u*hw,0]:side(u*(hw+drop),hw),[z,b]=side(v*(hz+drop),hz);const w=noise(u*2.1+.4,v*2.4)*.016+Math.abs(noise(u*1.1+3,v*1.3+1))*.03+Math.abs(Math.sin(u*5+v*3.2+2.2*noise(u,v)))**6*.016,d=Math.max(a,b);p.push(1.31+x+(a>.04?w*.55:0),top+w*(d>.05?.3:1)-d+(u<-.93?-.03*(-u-.93)/.07:0),bc+z+(b>.04?Math.sign(z)*w*.55:0))}
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j;ix.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();add(g,m.linen,0,0,0,{stop:'bed'})}
for(const z of[1.17,2.11]){
 add(pillow(.74,.46,.19),m.linen,.3,.72,z,{r:[0,PI/2,0],stop:'bed'}).rotation.set(-1.0,PI/2,0,'YXZ');
 add(pillow(.78,.5,.17,.05),m.leather,.1,1.0,z,{r:[0,PI/2,0],stop:'bed'});
 for(const s of[-.27,.27]){const c=new T.CatmullRomCurve3([V(.008,1.42,z+s),V(.03,1.3,z+s),V(.175,1.19,z+s),V(.2,1.0,z+s),V(.17,.8,z+s),V(.02,.7,z+s)]),q=c.getPoints(30),p=[],ix=[];q.forEach((a,i)=>{p.push(a.x,a.y,a.z-.02,a.x,a.y,a.z+.02);if(i<30){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();add(g,m.strap);
  for(const y of[1.4,1.33])add(new T.SphereGeometry(.008,10,8),m.steel,.024,y,z+s)}
}
shade(2.7,2.5,1.15,bc);

// ---------- Droog Sticky Lamp by Chris Kabel
const bulbShape=(k=1)=>{const s=new T.Shape();s.moveTo(0,-.155*k);s.bezierCurveTo(.05*k,-.155*k,.062*k,-.12*k,.066*k,-.08*k);s.bezierCurveTo(.07*k,-.04*k,.115*k,-.02*k,.115*k,.045*k);s.bezierCurveTo(.115*k,.115*k,.06*k,.155*k,0,.155*k);s.bezierCurveTo(-.06*k,.155*k,-.115*k,.115*k,-.115*k,.045*k);s.bezierCurveTo(-.115*k,-.02*k,-.07*k,-.04*k,-.066*k,-.08*k);s.bezierCurveTo(-.062*k,-.12*k,-.05*k,-.155*k,0,-.155*k);return s};
const lamps={};
for(const [id,z] of[['lampL',2.86],['lampR',.5]]){
 const g=new T.Group();g.position.set(0,1.16,z);g.rotation.y=PI/2;all.add(g);
 const ring=bulbShape(1.13);ring.holes.push(bulbShape(.97));
 add(new T.ExtrudeGeometry(ring,{depth:.004,bevelEnabled:false}),m.black,0,0,.002,{to:g,act:id});
 const sm=M('#8a5f1c',{transparent:true,opacity:.6,roughness:.12,emissive:'#ff9d1a',emissiveIntensity:0,depthWrite:false});
 add(new T.ExtrudeGeometry(bulbShape(.9),{depth:.03,bevelEnabled:true,bevelThickness:.03,bevelSize:.012,bevelSegments:6}),sm,0,0,.006,{to:g,act:id,cast:false});
 const bm=new T.MeshBasicMaterial({color:'#7a6a50'});add(new T.SphereGeometry(.03,18,14),bm,0,.0,.05,{to:g,cast:false});cyl(.018,.021,.06,m.black,0,-.075,.05,{to:g});
 bar(V(.02,1.0,z),V(.02,.36,z+.05),.0035,m.black);
 const l=new T.PointLight('#ffb866',0,4.5,1.6);l.position.set(.32,1.17,z);S.add(l);lamps[id]={on:id==='lampL',l,sm,bm,p:.9};
}

const lampG=new T.Group();
// ---------- Ceiling lamp: five quilted panels
{const n=100,k=16,P=[],ix=[];for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){const t=j/k,th=i/n*2*PI,a=((th%(2*PI/5))+2*PI/5)%(2*PI/5)-PI/5,c=Math.abs(a)/(PI/5),pr=Math.cos(PI/5)/Math.cos(a);let r=(.17+.31*Math.pow(t,.8))*pr*1.12;r+=.05*Math.sin(PI*t)*(1-c*c)-.03*Math.exp(-((t-.5)**2)*40-a*a*30);r*=1+.05*t*c**4;const y=-.5*t-.07*t*t*c**5+.006*t*Math.sin(th*31);P.push(r*Math.cos(th),y,r*Math.sin(th));if(j<k&&i<n){const q=j*(n+1)+i;ix.push(q,q+1,q+n+1,q+1,q+n+2,q+n+1)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(ix);g.computeVertexNormals();
 const out=M('#dcd9d2',{roughness:.7,side:T.FrontSide,emissive:'#ff9d2a',emissiveIntensity:0}),inn=M('#4a3610',{roughness:.3,side:T.BackSide,emissive:'#ffa726',emissiveIntensity:0}),bm=new T.MeshBasicMaterial({color:'#fff'});
 const gp=lampG;gp.position.set(2.35,2.8,2.0);all.add(gp);
 add(g,out,0,0,0,{to:gp,act:'ceiling',cast:false});add(g,inn,0,0,0,{to:gp,act:'ceiling',cast:false});add(new T.CircleGeometry(.24,5),inn,0,-.02,0,{to:gp,r:[-PI/2,0,PI/5],cast:false});
 add(new T.SphereGeometry(.05,20,16),bm,0,-.16,0,{to:gp,cast:false});cyl(.03,.03,.1,m.white,0,.04,0,{to:gp,cast:false});
 const l=new T.PointLight('#ffd49a',0,9,1.4);l.position.set(2.35,2.42,2.0);l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.bias=-.002;l.shadow.normalBias=.03;l.shadow.radius=5;S.add(l);
 lamps.ceiling={on:true,l,sm:inn,out,bm,p:4.2}}

// ---------- Around the bed
const tri=(x,z,r,h,mat)=>{for(let i=0;i<3;i++){const a=i*2*PI/3+.5;bar(V(x+r*.6*Math.cos(a),h,z+r*.6*Math.sin(a)),V(x+r*Math.cos(a),0,z+r*Math.sin(a)),.013,mat,{seg:4})}};
cyl(.19,.19,.02,m.white,.42,.46,2.86,{seg:40});tri(.42,2.86,.19,.45,m.white);shade(.6,.6,.42,2.86);
cyl(.17,.17,.02,m.white,.24,.46,.42,{seg:40});tri(.24,.42,.17,.45,m.white);
box(.36,.24,.46,m.black,.2,.14,3.28,{round:.01,stop:'safe'});box(.004,.03,.09,m.steel,.383,.15,3.28);box(.004,.05,.12,m.screen,.383,.19,3.36);shade(.6,.8,.2,3.28);
const pic=(t,w,h)=>M('#fff',{map:t,roughness:.6});
add(new T.PlaneGeometry(.2,.25),pic(tex('safe.jpg')),.006,.62,3.3,{r:[0,PI/2,0],cast:false,stop:'safe'});
{const s=new T.Shape();const r=.19,a0=-.95;s.moveTo(-.2,-.44);s.lineTo(.2,-.44);s.lineTo(.145,-.12);s.quadraticCurveTo(.13,-.06,r*Math.cos(a0+.6),.0+.1+r*Math.sin(a0+.6));s.absarc(0,.1,r,a0+.6,PI-(a0+.6),false);s.quadraticCurveTo(-.13,-.06,-.145,-.12);s.closePath();
 const g=new T.Group();g.position.set(0,1.78,3.5);g.rotation.y=PI/2;all.add(g);add(new T.ExtrudeGeometry(s,{depth:.1,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,curveSegments:40}),m.navy,0,0,.004,{to:g,stop:'clock'});
 add(new T.CircleGeometry(.108,48),pic(tex('clock.jpg')),0,.1,.11,{to:g,cast:false,stop:'clock'});add(new T.TorusGeometry(.109,.005,10,60),m.black,0,.1,.11,{to:g,cast:false})}

// ---------- Desk wall
const dk=[3.86,.95];
box(.6,.03,1.14,m.white,dk[0],.74,dk[1],{round:.01});box(.02,.11,1.14,m.white,4.15,.79,dk[1],{round:.008});for(const s of[-1,1])box(.56,.08,.02,m.white,dk[0]+.02,.78,dk[1]+s*.56,{round:.008});
for(const [a,b] of[[-1,-1],[-1,1],[1,-1],[1,1]])bar(V(dk[0]+a*.24,.73,dk[1]+b*.48),V(dk[0]+a*.27,0,dk[1]+b*.54),.02,m.white,{seg:4});
shade(1,1.5,dk[0],dk[1]);
{const x=3.35,z=.85;box(.44,.035,.44,m.white,x,.45,z,{round:.015});box(.03,.4,.42,m.white,x-.24,.72,z,{round:.014,r:[0,0,.12]});for(const a of[-1,1])for(const b of[-1,1])bar(V(x+a*.18,.44,z+b*.18),V(x+a*.21,0,z+b*.2),.015,m.white,{seg:8});shade(.7,.7,x,z)}
box(.045,.5,.86,m.black,4.15,1.62,1.0,{round:.008,act:'tv'});
const tvT=cv(860,500,(g,w,h)=>{g.fillStyle='#f0ab2e';g.fillRect(0,0,w,h);g.fillStyle='#1e2230';for(const [x,s] of[[150,1],[710,1]]){g.beginPath();g.moveTo(x,110);g.lineTo(x+80,250);g.lineTo(x,390);g.lineTo(x-80,250);g.fill()}g.textAlign='center';g.font='800 76px Barlow, sans-serif';g.fillText('STOP',430,225);g.fillText('WATCHING',430,300);g.font='500 30px Barlow, sans-serif';g.fillText('ENJOY YOUR TIME',430,350)});
const tvM=new T.MeshBasicMaterial({map:tvT});const tvS=add(new T.PlaneGeometry(.83,.47),m.screen,4.124,1.62,1.0,{r:[0,-PI/2,0],cast:false,act:'tv'});
const tvL=new T.PointLight('#ffb84a',0,3.5,1.6);tvL.position.set(3.7,1.6,1);S.add(tvL);
cyl(.13,.11,.36,m.black,3.98,.18,1.76);shade(.45,.45,3.98,1.76);
box(.46,.5,.48,m.white,3.95,.26,2.16,{round:.015,stop:'desk'});box(.006,.004,.48,m.lead,3.718,.44,2.16);shade(.75,.8,3.95,2.16);
{const z0=2.45,z1=3.12,x=3.86;for(const z of[z0,z1]){box(.028,1.38,.006,m.black,x,H-.72,z);add(new T.TorusGeometry(.02,.005,8,20),m.steel,x,H-.03,z)}bar(V(x,1.52,z0-.04),V(x,1.52,z1+.04),.015,m.white);
 for(const z of[2.6,2.72,2.9]){const s=new T.CatmullRomCurve3([V(x-.21,1.33,z),V(x-.1,1.4,z),V(x,1.44,z),V(x+.1,1.4,z),V(x+.21,1.33,z)]);add(new T.TubeGeometry(s,20,.008,8),m.white);bar(V(x-.21,1.33,z),V(x+.21,1.33,z),.006,m.white);add(new T.TorusGeometry(.028,.003,8,20,4.4),m.steel,x,1.5,z)}
 const y=1.86,bz=2.79,wd=.58,ht=.36;for(const s of[-1,1]){box(.24,.018,wd,m.paint,4.07,y+s*ht/2,bz);box(.24,ht,.018,m.paint,4.07,y,bz+s*wd/2)}box(.01,ht,wd,m.white,4.19,y,bz)}

// ---------- Bathroom wall of the room: sign and door
{const w=.98,h=1.2,s=poly([[0,h/2],[-w/2,0],[0,-h/2],[w/2,0]]),g=new T.ShapeGeometry(s),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5);
 const sm=M('#fff',{map:tex('sign.jpg'),roughness:.7,cut:1});add(g,sm,2.08,1.72,D-.006,{r:[0,PI,0],cast:false,stop:'sign'})}
for(const x of[dx0-.02,dx1+.02])box(.07,dh+.05,.14,m.paintCut,x,(dh+.05)/2,D+.05);box(dx1-dx0+.11,.07,.14,m.paintCut,(dx0+dx1)/2,dh+.02,D+.05);
const door=new T.Group();door.position.set(dx0+.015,0,D);all.add(door);
{const w=dx1-dx0-.03;add(new T.BoxGeometry(w,dh-.03,.04),m.paintCut,w/2,dh/2,.02,{to:door,act:'door'});for(const s of[-1,1]){const z=.02+s*.055;add(new T.CylinderGeometry(.026,.026,.01,20),m.steel,w-.07,1.05,.02+s*.026,{to:door,r:[PI/2,0,0]});bar(V(w-.07,1.05,z),V(w-.2,1.05,z),.009,m.steel,{to:door})}}

// ---------- Bathroom, seen from the door: toilet left, basin middle, shower right
{const z=BZ,x=2.05;box(.24,.16,.012,m.white,x,1.06,z-.008,{round:.005});for(const s of[-1,1])add(new T.TorusGeometry(.036,.004,8,28),m.steel,x+s*.05,1.06,z-.016);
 const q=[[.0,.0],[.1,.0],[.15,.05],[.185,.2],[.2,.32],[.2,.36],[.165,.365],[.14,.3],[.06,.2],[0,.18]].map(a=>new T.Vector2(...a)),b=add(new T.LatheGeometry(q,48),m.porcelain,x,.08,z-.34);b.scale.z=1.3;b.material.side=T.DoubleSide;box(.34,.3,.2,m.porcelain,x,.29,z-.1,{round:.05});
 const st=add(new T.TorusGeometry(.165,.026,12,48),m.white,x,.45,z-.34,{r:[PI/2,0,0]});st.scale.set(1,1.3,.6);const lid=add(new T.CylinderGeometry(.19,.19,.02,48),m.white,x,.68,z-.09,{r:[PI/2-.12,0,0]});lid.scale.z=1.25;shade(.7,.9,x,z-.35,.008)}
{const x=1.32,z=BZ;const s=poly(rect(-.32,0,.32,.46)),h=new T.Path();h.absellipse(0,.21,.26,.15,0,2*PI);s.holes.push(h);add(new T.ExtrudeGeometry(s,{depth:.12,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,curveSegments:32}),m.porcelain,x,.88,z-.01,{r:[-PI/2,0,0]}).rotation.x=PI/2;
 const bw=add(new T.SphereGeometry(1,40,20,0,2*PI,PI/2,PI/2),m.porcelain,x,.87,z-.22,{cast:false});bw.scale.set(.26,.1,.15);
 for(const a of[-.29,.29])for(const b of[.05,.42])bar(V(x+a,.76,z-b),V(x+a,0,z-b),.011,m.white,{seg:4});
 for(const y of[.72,.2])for(const b of[.05,.42])bar(V(x-.29,y,z-b),V(x+.29,y,z-b),.011,m.white,{seg:4});for(const b of[.14,.23,.33])bar(V(x-.29,.2,z-b),V(x+.29,.2,z-b),.009,m.white,{seg:4});box(.2,.07,.16,m.linen,x-.08,.25,z-.24,{round:.03});
 cyl(.02,.022,.15,m.steel,x,.96,z-.07);bar(V(x,1.0,z-.07),V(x,.985,z-.2),.012,m.steel);
 box(.5,.004,.11,m.steel,x,1.22,z-.06);box(.5,.07,.004,m.steel,x,1.25,z-.006);for(const a of[-.1,.0])cyl(.033,.027,.085,m.glass,x+a,1.265,z-.06,{cast:false});
 add(new T.TorusGeometry(.335,.012,12,72),m.steel,x,1.68,z-.012);
 cyl(.05,.05,.05,m.white,x,2.2,z-.03,{r:[PI/2,0,0]});add(new T.SphereGeometry(.055,24,16),new T.MeshBasicMaterial({color:'#fff0c9'}),x,2.2,z-.07,{cast:false}).scale.z=.5;
 cyl(.03,.03,.15,m.black,x-.4,1.1,z-.05);cyl(.006,.006,.05,m.black,x-.4,1.2,z-.05)
 // hairdryer
 add(new T.CylinderGeometry(.06,.06,.05,28),m.white,x+.4,1.42,z-.03,{r:[PI/2,0,0]});cyl(.043,.032,.2,m.leather,x+.52,1.37,z-.08);bar(V(x+.5,1.42,z-.08),V(x+.34,1.4,z-.08),.018,m.leather);
 const c=[];for(let i=0;i<=160;i++){const t=i/160;c.push(V(x+.36+.02*Math.cos(t*70)+.03*Math.sin(t*PI),1.38-.42*Math.sin(t*PI),z-.05+.02*Math.sin(t*70)))}add(new T.TubeGeometry(new T.CatmullRomCurve3(c),300,.0035,5),m.white)}
const mirror=new Reflector(new T.CircleGeometry(.325,64),{textureWidth:640,textureHeight:640,clipBias:.003});mirror.position.set(1.32,1.68,BZ-.014);mirror.rotation.y=PI;mirror.visible=false;all.add(mirror);
const mirror0=add(new T.CircleGeometry(.325,64),M('#aeb6bd',{metalness:1,roughness:.08}),1.32,1.68,BZ-.013,{r:[0,PI,0],cast:false});
{const sx=.88,z0=5.35;box(sx,.06,BZ-z0,m.porcelain,sx/2,.03,(z0+BZ)/2,{round:.015});cyl(.055,.055,.008,m.steel,.42,.064,5.7);
 box(.008,2.0,.62,m.glass,sx,1.07,BZ-.31,{cast:false,recv:false});box(sx,2.0,.008,m.glass,sx/2,1.07,z0,{cast:false,recv:false});box(.02,2.0,.02,m.steel,sx,1.07,BZ-.012);box(.012,2.0,.012,m.steel,sx,1.07,z0);
 const z=BZ-.07,x=.55;bar(V(x,1.12,z),V(x,2.18,z),.011,m.steel);add(new T.TubeGeometry(new T.CatmullRomCurve3([V(x,2.16,z),V(x,2.24,z-.05),V(x-.03,2.25,z-.2),V(x-.05,2.22,z-.38)]),30,.011,10),m.steel);cyl(.1,.105,.018,m.steel,x-.05,2.18,z-.38,{seg:40});cyl(.012,.012,.05,m.steel,x-.05,2.21,z-.38);
 bar(V(x-.15,1.12,z),V(x+.15,1.12,z),.022,m.steel);const hh=cyl(.05,.04,.03,m.steel,x-.08,1.56,z-.05,{r:[1.2,0,0]});bar(V(x-.08,1.54,z-.04),V(x-.08,1.38,z-.02),.011,m.steel);
 add(new T.TubeGeometry(new T.CatmullRomCurve3([V(x-.08,1.38,z-.02),V(x-.1,.8,z-.03),V(x-.04,.62,z-.03),V(x+.01,.8,z-.02),V(x,1.1,z)]),50,.006,8),m.steel);
 for(const d of[0,.12]){cyl(.036,.036,.15,m.black,.05,1.25,5.75+d);cyl(.006,.006,.05,m.black,.05,1.35,5.75+d)}
 const tw=pillow(.2,.7,.09,0,20);add(tw,m.linen,sx+.03,1.2,5.62,{r:[0,PI/2,0]})}

// ---------- Light
const hemi=new T.HemisphereLight('#eef2ff','#8d8792',1);S.add(hemi);
const sun=new T.DirectionalLight('#fff3dc',1);sun.position.set(-1.2,5.6,-6.5);sun.target.position.set(2.3,.6,1.6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:1,far:16});sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;sun.shadow.radius=6;S.add(sun,sun.target);
const bathL=new T.PointLight('#ffe9c4',2.2,4,1.4);bathL.position.set(1.32,2.1,BZ-.45);S.add(bathL);
const hallL=new T.SpotLight('#ffd9a0',6,4,.8,.8,1.6);hallL.position.set(3.4,2.38,4.8);hallL.target.position.set(3.4,0,4.7);S.add(hallL,hallL.target);

// ---------- State, eased toward its target every frame
const st={night:0,curtains:0,door:0,ceiling:1,lampL:1,lampR:0,tv:0,over:1},to={...st};
const bgD=new T.Color('#f0ab2e'),bgN=new T.Color('#232a47'),gD=new T.Color('#6f7069'),gN=new T.Color('#171c2c');
const ease=t=>t*t*(3-2*t);
function apply(){
 const n=st.night,c=st.curtains,day=(1-n)*(1-.78*c);
 R.toneMappingExposure=1.02+.1*n;
 hemi.intensity=.1+1.12*day;hemi.color.set(n>.5?'#8fa0dd':'#eef2ff');sun.intensity=3.2*(1-n);
 const e=.08+.3*day;for(const q of mats)q.envMapIntensity=e*(q.metalness>.5?2.4:1);
 for(const k of['ceiling','lampL','lampR']){const l=lamps[k],v=st[k];l.l.intensity=v*l.p*(.35+.65*(1-day));l.sm.emissiveIntensity=v*(k==='ceiling'?.62:.5);if(l.out)l.out.emissiveIntensity=v*.09;l.bm.color.set('#7a6a50').lerp(new T.Color('#fff6dd'),v)}
 tvL.intensity=st.tv*1.4*(.3+.7*(1-day));tvS.material=st.tv>.5?tvM:m.screen;
 const w=.72+1.4*c;cL.scale.set(w,H-.06,1);cR.scale.set(-w,H-.06,1);
 door.rotation.y=st.door*1.72;vm.uniforms.t.value=n;
 const y=H+.2-(H+.2-1.05)*ease(st.over);clip.constant=y;for(const q of caps){q.visible=y<H-.05;q.position.y=y-.004}
 const out=bgD.clone().lerp(bgN,n),f=ease(Math.min(1,Math.max(0,(.75-st.over)/.6)));view.visible=f>0;vm.uniforms.f.value=f;vm.uniforms.k.value.copy(out).convertLinearToSRGB();ground.material.color.copy(gD).lerp(gN,n).lerp(out,1-f);lampG.visible=spot.visible=st.over<.5;S.background.copy(st.over>0||me.p.y>2.4?out:(n>.5?gN:new T.Color('#cfd6de')));
 document.body.classList.toggle('dark',n>.5&&to.over===1);
}

// ---------- Views and details
const look=(p,t)=>{const d=t.clone().sub(p).normalize();return{p,yaw:Math.atan2(-d.x,-d.z),pitch:Math.asin(d.y)}};
const stops={
 room:look(V(3.55,1.6,3.75),V(.7,1.0,.9)),bed:look(V(2.85,1.5,3.05),V(.3,.85,1.45)),window:look(V(2.42,1.55,1.35),V(1.38,1.52,-.1)),
 desk:look(V(1.7,1.55,3.0),V(4.0,1.15,1.5)),entry:look(V(2.75,1.6,1.15),V(2.3,1.45,4.3)),bath:look(V(1.35,1.6,4.42),V(1.2,1.15,6.3)),
 clock:look(V(1.65,1.6,3.4),V(0,1.62,3.35)),lamp:look(V(1.35,1.4,3.15),V(0,1.12,2.75)),safe:look(V(1.35,1.15,3.3),V(.1,.45,3.2)),sign:look(V(2.2,1.65,2.75),V(2.1,1.7,4.2)),shower:look(V(1.75,1.6,4.6),V(.45,1.3,6.2))};
const nav=[['over','Whole room'],['room','Step inside'],['bed','Bed'],['window','The view'],['desk','Desk'],['entry','Entrance'],['bath','Bathroom']];
// Lines in quotes on the hotel's own signs are kept as the hotel wrote them.
const info={
 bed:{at:V(1.35,.85,1.64),h:'Auping bed',t:'“Bouncing castle? No it’s your bed.”'},
 window:{at:V(1.41,1.5,.05),stop:'window',h:'The station square',t:'Two tall windows with leaded glass, facing the station tower.',a:'curtains'},
 lamp:{at:V(.12,1.16,2.86),h:'Sticky Lamp',t:'By Chris Kabel for Droog.',a:'lampL'},
 ceiling:{at:V(2.35,2.25,2.0),stop:'room',h:'Ceiling light',t:'Five quilted panels, warm inside.',a:'ceiling'},
 clock:{at:V(.15,1.88,3.5),h:'Stop watching',t:'“Enjoy your time.”'},
 safe:{at:V(.42,.2,3.28),h:'Safe',t:'“It’s hiding next to the bed.”'},
 desk:{at:V(3.86,.9,.95),h:'Desk and TV',t:'A desk by the window, a TV, and a small fridge beside it.',a:'tv'},
 sign:{at:V(2.08,1.72,4.12),h:'Everything you need to know',t:'Check out by 11 am. Want to stay in bed longer? Ask at reception for a late check-out.'},
 bath:{at:V(1.05,1.25,4.15),h:'Bathroom',t:'Diamond tiles, round mirror and a rain shower.',a:'door'},
 shower:{at:V(.88,1.45,5.5),bath:1,h:'Shower together',t:'“You’ll save 30 liters of water.”'}};
const verbs={curtains:['Close the curtains','Open the curtains'],lampL:['Switch on','Switch off'],ceiling:['Switch on','Switch off'],tv:['Turn on the TV','Turn off the TV'],door:['Open the door','Close the door']};
$('nav').innerHTML=nav.map(([k,l])=>`<button data-k="${k}">${l}</button>`).join('');
$('#pins').innerHTML=Object.keys(info).map(k=>`<button data-k="${k}" aria-label="${info[k].h}"><i></i></button>`).join('');
const pins=[...$('#pins').children];

// ---------- Camera
let inside=false,cur='over',open=null,orb={a:.86,e:.72,z:1};const me={p:V(0,0,0),yaw:0,pitch:0};let path=null,dirty=2;
const wake=()=>{dirty=3};
const orbit=()=>{const c=V(2.0,1.0,2.8),asp=innerWidth/innerHeight,d=(asp<1?12.7/Math.pow(asp,.85):11)*orb.z;const p=V(c.x+d*Math.sin(orb.a)*Math.cos(orb.e),c.y+d*Math.sin(orb.e),c.z+d*Math.cos(orb.a)*Math.cos(orb.e));return look(p,c)};
const near=(a,b)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a));
function travel(list,ms){const from={p:me.p.clone(),yaw:me.yaw,pitch:me.pitch,fov:cam.fov},end=list[list.length-1];path={from,pts:new T.CatmullRomCurve3([from.p,...list.map(s=>s.p)],false,'centripetal'),end,yaw:near(from.yaw,end.yaw),t0:performance.now(),ms:calm?1:ms};if(from.p.distanceTo(end.p)<.02)path.pts=null;wake()}
const inBath=p=>p.z>4.25&&p.x<BX,inHall=p=>p.z>4.25&&p.x>HALL;
function go(k,keepCard){cur=k;const was=inside;inside=k!=='over';to.over=inside?0:1;
 document.body.classList.toggle('in',inside);
 for(const b of $('nav').children){const on=b.dataset.k===k;b.setAttribute('aria-current',on);if(on)b.scrollIntoView({inline:'center',block:'nearest',behavior:calm?'auto':'smooth'})}
 if(!keepCard)show(null);
 if(!inside)return travel([orbit()],1900);
 const s=stops[k],mid=[];if(inBath(s.p))to.door=1;
 if(was&&inBath(s.p)!==inBath(me.p))mid.push({p:V(1.08,1.6,D-.35)});else if(was&&inHall(me.p)!==inHall(s.p))mid.push({p:V(3.4,1.6,D-.3)});
 travel([...mid,s],was?1500+mid.length*500:2300);hint(was?null:'Drag to look around. Tap the floor to walk.')}
let hintT;function hint(t){const h=$('#hint');clearTimeout(hintT);h.hidden=!t;if(t){h.textContent=t;hintT=setTimeout(()=>h.hidden=true,6500)}}
function show(k){open=k;const c=$('#card');c.hidden=!k;for(const b of pins)b.classList.toggle('on',b.dataset.k===k);wake();if(!k)return;const i=info[k];c.querySelector('h2').textContent=i.h;c.querySelector('p').textContent=i.t;const a=$('#act');a.hidden=!i.a;a.style.display=i.a?'':'none';if(i.a)a.textContent=verbs[i.a][to[i.a]];hint(null);wake()}
function toggle(k){to[k]=to[k]?0:1;if(open&&info[open].a===k)$('#act').textContent=verbs[k][to[k]];wake()}
function detail(k){const s=info[k].stop||k;go(s,true);show(k)}

// ---------- Tour
let tourT=null,ti=0;const reel=['over','room','bed','lamp','clock','window','desk','sign','bath','shower'];
function tour(on){clearTimeout(tourT);tourT=null;const b=$('#tour');b.setAttribute('aria-pressed',on);b.textContent=on?'Stop tour':'Play tour';if(!on)return;ti=0;const step=()=>{const k=reel[ti++%reel.length];info[k]?detail(k):go(k);hint(null);if(k==='bath')to.door=1;tourT=setTimeout(step,k==='over'?3600:5200)};step()}

// ---------- Input
const free=[[2.35,.45,3.05,3.9],[.75,2.95,3.95,3.9],[.55,.3,2.6,.55],[2.35,2.55,3.6,3.9],[.85,3.6,1.3,4.7],[1.05,4.42,2.25,5.5],[2.9,3.6,3.95,5.3]];
const clamp=(x,z)=>{let b=1e9,r;for(const [a,c,d,e] of free){const px=Math.min(Math.max(x,a),d),pz=Math.min(Math.max(z,c),e),q=(px-x)**2+(pz-z)**2;if(q<b){b=q;r=[px,pz]}}return r};
const ray=new T.Raycaster(),pt=new Map();let moved=0,pinch=0,zoom=1;
canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);pt.set(e.pointerId,[e.clientX,e.clientY]);if(pt.size===1)moved=0;if(tourT)tour(false);pinch=0});
canvas.addEventListener('pointermove',e=>{const l=pt.get(e.pointerId);if(!l)return;const dx=e.clientX-l[0],dy=e.clientY-l[1];pt.set(e.pointerId,[e.clientX,e.clientY]);
 if(pt.size===2){const [a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)scale(pinch/d);pinch=d;moved=99;return}
 moved+=Math.abs(dx)+Math.abs(dy);if(moved<6)return;
 if(inside){if(path){me.yaw=cam.rotation.y;me.pitch=cam.rotation.x;path.free=true}const k=cam.fov/innerHeight*PI/180*1.15;me.yaw+=dx*k;me.pitch=Math.min(1.25,Math.max(-1.25,me.pitch+dy*k))}
 else if(!path){orb.a-=dx*.006;orb.e=Math.min(1.45,Math.max(.18,orb.e+dy*.005))}wake()});
const up=e=>{const had=pt.delete(e.pointerId);if(had&&e.type==='pointerup'&&moved<6&&!pt.size)tap(e)};canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
const scale=f=>{if(inside)zoom=Math.min(1.25,Math.max(.45,zoom*f));else orb.z=Math.min(1.5,Math.max(.5,orb.z*f));wake()};
canvas.addEventListener('wheel',e=>{e.preventDefault();scale(Math.exp(e.deltaY*.001))},{passive:false});
function tap(e){ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);
 const hit=ray.intersectObjects(all.children,true).find(h=>h.object!==mirror&&h.object.material!==aoM&&h.object.material!==aoC&&h.object.material!==blM&&h.object.material!==m.glass&&!(h.object.material.clippingPlanes&&h.point.y>clip.constant));if(!hit)return;
 const u=hit.object.userData;if(!inside)return go(u.stop&&stops[u.stop]?u.stop:hit.point.z>4.25&&hit.point.x<BX?'bath':'room');
 if(u.act)return toggle(u.act);if(u.stop)return detail(info[u.stop]?u.stop:'bed');
 if(u.walk){const [x,z]=clamp(hit.point.x,hit.point.z),p=V(x,1.6,z),mid=[];if(inBath(p)&&!to.door)to.door=1;if(inBath(p)!==inBath(me.p))mid.push({p:V(1.08,1.6,D-.3)});show(null);mark(null);travel([...mid,{p,yaw:me.yaw,pitch:me.pitch}],700+p.distanceTo(me.p)*330)}}
const mark=k=>{cur=k;for(const b of $('nav').children)b.setAttribute('aria-current',b.dataset.k===k)};
const keys={};addEventListener('keydown',e=>{if(e.target.closest('button')||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();if(/^arrow|^[wasd]$/.test(k)){e.preventDefault();if(tourT)tour(false);keys[k]=1;wake()}if(k==='escape')show(null)});
addEventListener('keyup',e=>{delete keys[e.key.toLowerCase()]});addEventListener('blur',()=>{for(const k in keys)delete keys[k]});
$('nav').onclick=e=>{const b=e.target.closest('button');if(b){tour(false);go(b.dataset.k)}};
$('#pins').onclick=e=>{const b=e.target.closest('button');if(b){tour(false);detail(b.dataset.k)}};
$('#act').onclick=()=>toggle(info[open].a);$('#shut').onclick=()=>show(null);$('#tour').onclick=()=>tour(!tourT);
$('#night').onclick=()=>{to.night=to.night?0:1;$('#night').textContent=to.night?'Day':'Night';wake()};
const size=()=>{R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;wake()};addEventListener('resize',size);

// ---------- Loop: draws only when something changes
const q3=V(0,0,0);let last=0;
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;let mv=false;
 for(const k in st)if(st[k]!==to[k]){const d=to[k]-st[k],s=dt/({over:1.5,night:1.1,curtains:1.5,door:.9}[k]||.25);st[k]=calm||Math.abs(d)<=s?to[k]:st[k]+Math.sign(d)*s;mv=true;if(k==='curtains'||k==='door'||k==='over')R.shadowMap.needsUpdate=true}
 if(inside&&!path){const f=(keys.arrowup||keys.w||0)-(keys.arrowdown||keys.s||0),r=(keys.d||0)-(keys.a||0),t=(keys.arrowleft||0)-(keys.arrowright||0);if(f||r||t){me.yaw+=t*dt*1.7;const s=dt*1.7,x=me.p.x+(-Math.sin(me.yaw)*f+Math.cos(me.yaw)*r)*s,z=me.p.z+(-Math.cos(me.yaw)*f-Math.sin(me.yaw)*r)*s;[me.p.x,me.p.z]=clamp(x,z);me.p.y=1.6;if(me.p.z>3.7&&me.p.x<1.4)to.door=1;mv=true}}
 const fov=innerWidth/innerHeight<1?76:58;
 if(path){const t=Math.min(1,(now-path.t0)/path.ms),e=ease(t);if(path.pts)path.pts.getPoint(e,me.p);if(!path.free&&!inside){const g=look(me.p,V(2.0,1.0,2.8)),w=ease(Math.min(1,t*2.6));me.yaw=path.from.yaw+(near(path.from.yaw,g.yaw)-path.from.yaw)*w;me.pitch=path.from.pitch+(g.pitch-path.from.pitch)*w}else if(!path.free){me.yaw=path.from.yaw+(path.yaw-path.from.yaw)*e;me.pitch=path.from.pitch+(path.end.pitch-path.from.pitch)*e}cam.fov=path.from.fov+((inside?fov*zoom:36)-path.from.fov)*e;if(t===1)path=null;mv=true}
 else{if(!inside)Object.assign(me,orbit());cam.fov=inside?fov*zoom:36}
 if(mv)dirty=2;
 if(dirty>0){dirty--;apply();cam.position.copy(me.p);cam.rotation.set(me.pitch,me.yaw,0);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  const b=inside&&st.over===0&&cam.position.z>3.2&&cam.position.x<2.6;mirror.visible=b;mirror0.visible=!b;cull();R.render(S,cam);place()}
 if(!window.HOLD)requestAnimationFrame(frame)}
// In the overview, things hung on a wall you are looking through step aside with it
const hung=[];all.children.forEach(o=>{if(!o.isMesh||!o.matrixAutoUpdate||o===mirror||o===mirror0||o===spot)return;o.updateMatrix();o.geometry.computeBoundingSphere();const {x,y,z}=o.geometry.boundingSphere.center.clone().applyMatrix4(o.matrix);if(x>3.6&&y>1.05&&z<D&&z>.25)hung.push([o,c=>c.x>W]);else if(x<.2&&z>D+.2&&y>1.05&&o.geometry.type==='CylinderGeometry')hung.push([o,()=>true]);else if(z>BZ-.5&&y>.8)hung.push([o,c=>c.z>BZ]);else if(z<.05&&z>-.4&&y>.2)hung.push([o,c=>c.z<0])});
const hungA=all.children.filter(o=>o.isGroup&&o.position.x===0&&o!==door);hungA.forEach(o=>hung.push([o,c=>c.x<0]));
function cull(){const c=cam.position,v=st.over>.5;for(const [o,f] of hung)o.visible=!(v&&f(c));if(v&&c.z>BZ)mirror0.visible=false}
function place(){const ib=inBath(cam.position);for(const b of pins){const i=info[b.dataset.k];q3.copy(i.at).project(cam);const ok=b.dataset.k!==open&&q3.z<1&&Math.abs(q3.x)<.97&&Math.abs(q3.y)<.9&&(inside?!!i.bath===ib&&(b.dataset.k!=='bath'||st.door<.5):!i.bath&&['bed','desk','window','bath','clock'].includes(b.dataset.k));b.style.display=ok?'block':'none';if(ok)b.style.transform=`translate(${(q3.x+1)/2*innerWidth}px,${(1-q3.y)/2*innerHeight}px)`}}
lm.onLoad=()=>{$('#load').remove();$('#foot').hidden=false;size();Object.assign(me,orbit());mark('over');R.shadowMap.needsUpdate=true;
 // room for a short state across page updates
 const boot=d=>{if(d&&d.night){st.night=to.night=1;$('#night').textContent='Day'}if(d&&d.cur&&d.cur!=='over')go(d.cur);requestAnimationFrame(frame)};
 const h=window.claude&&window.claude.hot;if(h&&h.snapshot)h.snapshot(()=>({night:to.night,cur}));h&&h.ready?h.ready(boot):boot(h&&h.data);
 document.fonts&&document.fonts.ready.then(wake)};
window.__room={go,to,st,wake,frame,tour,detail};
