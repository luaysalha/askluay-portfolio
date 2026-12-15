const $ = id => document.getElementById(id);
const surface = $('object'), reduced = matchMedia('(prefers-reduced-motion: reduce)');
let angle = -.44, pitch = -.22, hat = false, draw, active, animation, idle;
let wheelAngle=0, wheelFrame, speed=0, onLabel=()=>false;
const clamp = (x,a,b) => Math.max(a,Math.min(x,b));
const backVisible=()=>Math.cos(angle)<0;
const wheelTarget=document.createElement('span');
wheelTarget.id='wheel-target';
wheelTarget.addEventListener('pointerenter',()=>{$('hint').textContent='Scroll or drag ↕'});
wheelTarget.addEventListener('pointerleave',()=>{$('hint').textContent='Drag to turn'});
wheelTarget.hidden=true;
surface.append(wheelTarget);
function refresh(lift=0){
  const spin=-.185*(1+Math.cos(angle));
  $('flip').hidden=!draw;
  $('brief-link').hidden=!draw||!backVisible();
  const flipText=backVisible()?'Flip back':'Flip it';
  if($('flip').textContent!==flipText)$('flip').textContent=flipText;
  if(draw)draw(angle,pitch,spin,hat,lift);
  else {
    wheelTarget.hidden=true;
    $('wool').hidden=!hat;
    $('standin').style.transform='rotate('+(-spin-angle*.7)+'rad) scale('+(hat ? .74 : .92)+') translateY('+(hat?'8%':'-4%')+')';
  }
}
function pause(){cancelAnimationFrame(animation);cancelAnimationFrame(idle)}
function rotate(dx,dy=0){
  pause(); angle+=dx;pitch=clamp(pitch+dy,-1.05,1.05);refresh();
}
function spinWheel(delta){
  cancelAnimationFrame(wheelFrame);
  if(reduced.matches){wheelAngle+=delta;refresh();return}
  speed=clamp(speed+delta,-5,5);
  function tick(){
    wheelAngle+=speed*.18;speed*=.82;refresh();
    if(Math.abs(speed)>.002)wheelFrame=requestAnimationFrame(tick);
    else speed=0;
  }
  tick();
}
wheelTarget.addEventListener('wheel',e=>{
  if(e.ctrlKey||!e.deltaY)return;
  e.preventDefault();
  spinWheel(clamp(e.deltaY*(e.deltaMode===0 ? .016 : .42),-2,2));
},{passive:false});
surface.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  pause();surface.setPointerCapture(e.pointerId);
  active={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,v:0,dist:0,
    wheel:e.target===wheelTarget,link:onLabel(e)};
});
surface.addEventListener('pointermove',e=>{
  if(!active){
    surface.style.cursor=onLabel(e)?'pointer':'';
    return;
  }
  if(active.id!==e.pointerId)return;
  const dx=e.clientX-active.x,dy=e.clientY-active.y;
  active.dist+=Math.hypot(dx,dy);
  if(active.wheel)spinWheel(dy*15/surface.clientHeight);
  else if(!active.link||active.dist>6)rotate(dx*5.8/surface.clientWidth,dy*2.6/surface.clientHeight);
  active.v=clamp(dx*5.8/surface.clientWidth*16/Math.max(8,e.timeStamp-active.t),-.14,.14);
  active.x=e.clientX;active.y=e.clientY;active.t=e.timeStamp;
});
surface.addEventListener('pointerleave',()=>{surface.style.cursor=''});
surface.addEventListener('lostpointercapture',e=>{if(active?.id===e.pointerId)active=null});
surface.addEventListener('pointerup',e=>{
  if(!active||active.id!==e.pointerId)return;
  const a=active;active=null;
  if(a.wheel){if(a.dist<4)spinWheel(1.3);return}
  if(a.link&&a.dist<=6&&onLabel(e)){$('brief-link').click();return}
  if(reduced.matches)return;
  let v=e.timeStamp-a.t<90?a.v:0;
  function settle(){v*=.878;angle+=v;refresh();if(Math.abs(v)>.001)idle=requestAnimationFrame(settle)}
  settle();
});
$('left').onclick=()=>rotate(-.47);
$('right').onclick=()=>rotate(.47);
$('reset').onclick=()=>{
  pause();cancelAnimationFrame(wheelFrame);speed=wheelAngle=0;angle=-.44;pitch=-.22;refresh();
};
$('flip').onclick=()=>{
  pause();
  const from=angle,tilt=pitch,back=backVisible(),start=performance.now();
  const turn=(back?-.44:Math.PI)-from;
  const delta=Math.atan2(Math.sin(turn),Math.cos(turn));
  function step(now){
    const t=reduced.matches?1:clamp((now-start)/650,0,1),k=t*t*(3-2*t);
    angle=from+delta*k;pitch=tilt*(1-k)-(back ? .22 : 0)*k;
    refresh();
    if(t<1)animation=requestAnimationFrame(step);
  }
  step(start);
};
surface.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.key==='Home')$('reset').click();
  else if(draw&&['w','s'].includes(e.key.toLowerCase()))spinWheel(e.key.toLowerCase()==='w'?-1:1);
  else if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key))rotate((e.key==='ArrowRight')*.23-(e.key==='ArrowLeft')*.23,(e.key==='ArrowDown')*.15-(e.key==='ArrowUp')*.15);
  else return;
  e.preventDefault();
});
$('hat').onclick=()=>{
  pause();hat=!hat;
  $('hat').setAttribute('aria-pressed',String(hat));
  $('hat').querySelector('span').textContent=hat?'Take it off':'Add the hat';
  if(!hat||reduced.matches||!draw){refresh();return}
  const start=performance.now();
  function drop(now){
    const t=clamp((now-start)/510,0,1);
    refresh(t<.68?3.5*(1-(t/.68)**2):.28*Math.sin(Math.PI*(t-.68)/.32));
    if(t<1)animation=requestAnimationFrame(drop);
  }
  animation=requestAnimationFrame(drop);
};
$('watch').addEventListener('click',()=>{$('short').play().catch(()=>{})});
$('back').onclick=()=>$('short').pause();
refresh();
Promise.all([import('three'),import('../../vendor/RoomEnvironment.js')]).then(([THREE,{RoomEnvironment}])=>{
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.03;
  const scene=new THREE.Scene(),cam=new THREE.OrthographicCamera(-4,4,4,-4,.1,50);
  cam.position.z=15;
  const env=new RoomEnvironment(),pmrem=new THREE.PMREMGenerator(renderer);
  scene.environment=pmrem.fromScene(env,.04).texture;env.dispose();pmrem.dispose();
  const lamp=(x,y,z,power,color)=>{let l=new THREE.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l)};
  lamp(-3,4,5,1.78,0xfff9f2);lamp(3,3,-2,2.1,0xc9deff);lamp(2,-3,3,.32,0xffd9ba);
  let group=new THREE.Group(),beanie=new THREE.Group();scene.add(group);group.add(beanie);
  const {sin,cos,PI,abs,pow}=Math,tau=PI*2;
  const mat=(color,roughness=.38,metalness=.1)=>new THREE.MeshStandardMaterial({color,roughness,metalness,side:THREE.DoubleSide});
  const ceramic=mat(0xece7dd,.34,.12), charcoal=mat(0x171820,.59),orange=mat(0xff4907,.39),black=mat(0x0d0e13,.62),blue=mat(0x1033bd,.93,0),yellow=mat(0xffc900,.84,0);
  function mesh(geo,material,parent=group){let o=new THREE.Mesh(geo,material);parent.add(o);return o}
  function grid(n,m,point,material,parent=group){
    const p=[],tri=[],uv=[];
    for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
      p.push(...point(j/n,i/m));uv.push(j/n,i/m);
      if(i&&j){let k=i*(n+1)+j;tri.push(k-n-2,k-n-1,k,k-n-2,k,k-1)}
    }
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(tri);geo.computeVertexNormals();
    return mesh(geo,material,parent);
  }
  // The same shell profile and wheel spacing as the Blender model.
  function profile(t){
    let r=pow(Math.max(.000001,1-abs(t)**3),.373);
    return [(1.34-.066*t-.075*cos(t*PI*1.5))*r,(1.22-.39*t-.12*t*t)*r];
  }
  const height=(h,q)=>-.216+h*pow(Math.max(0,1-q**2.44),1/2.44);
  // Sample the shoulders of the opening explicitly, so the shell and lip share an edge.
  const ys=Array.from({length:201},(_,i)=>2.36*sin((i/200-.5)*PI));
  for(let i=0;i<=24;i++){
    const d=.32+.19*sin(i*PI/48);
    ys.push(1.05-d,1.05+d);
  }
  ys.sort((a,b)=>a-b);
  function edge(v){
    const y=ys[Math.round(v*(ys.length-1))], [a,h]=profile(y/2.36);
    const d=Math.max(0,abs(y-1.05)-.32);
    const gap=d<=.19 ? .018+Math.sqrt(Math.max(0,.19**2-d*d)):(y>-.16?.018:0);
    return [y,a,h,Math.min(a,gap)];
  }
  for(const sign of [-1,1]){
    grid(68,ys.length-1,(u,v)=>{
      const [y,a,h,gap]=edge(v),x=gap+(a-gap)*sin(u*PI/2);
      return [x*sign,y,height(h,x/a)]
    },ceramic);
    grid(2,ys.length-1,(u,v)=>{
      const [y,a,h,gap]=edge(v);
      return [sign*gap,y,height(h,gap/a)-u*.115*h]
    },charcoal);
  }
  function shell(lower,material){
    grid(144,180,(u,v)=>{
      const t=sin((v-.5)*PI),[a,h]=profile(t),w=u*tau;
      let s=sin(w),x=Math.sign(cos(w))*abs(cos(w))**.82;
      const recess=lower||s<=0?0:.46*clamp((.44-abs(a*x))/.16,0,1)*clamp((.75-abs(t*2.36-1.05))/.17,0,1);
      const depth=(lower ? .51 : .46)*(1-t**6)**.218;
      return [a*x*(lower ? .997 : .985),t*2.36*(lower ? .998 : .989),-.216+(s>0?h*(lower ? .01 : .942):depth)*Math.sign(s)*abs(s)**.82-recess];
    },material);
  }
  shell(false,black);shell(true,charcoal);
  const spindle=new THREE.Group();
  group.add(spindle);spindle.position.set(0,1.05,.55);
  const rim=(u,a,extra=0)=>{
    const r=.433+.007*cos(32*a)-.03*pow(abs(u-.5)*2,8)+extra;
    return [(u-.5)*.338,r*cos(a),r*sin(a)];
  };
  grid(16,256,(u,v)=>rim(u,v*tau),orange,spindle);
  const stripe=mat(0x872006,.51);
  for(let i=0;i<4;i++)grid(16,6,(u,v)=>rim(.06+u*.88,i*PI/2+(v-.5)*.18,.004),i%2?ceramic:stripe,spindle);
  const axle=mesh(new THREE.CylinderGeometry(.405,.405,.354,64),charcoal,spindle);
  axle.rotation.z=PI/2;
  // Print the message directly along the curve of the bottom housing.
  function underside(x,y){
    const t=y/(2.36*.998),[a]=profile(t);
    return -.216-.51*(1-t**6)**.218*(1-(abs(x)/(.997*a))**(2/.82))**.41;
  }
  const print=document.createElement('canvas');
  print.width=1024;print.height=864;
  const ink=print.getContext('2d'),texture=new THREE.CanvasTexture(print);
  texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  const label=grid(56,44,(u,v)=>{
    const x=(.5-u)*2.22,y=(v-.5)*1.873-.31;
    return [x,y,underside(x,y)-.009];
  },new THREE.MeshBasicMaterial({map:texture,transparent:true,toneMapped:false}));
  function lettering(){
    ink.clearRect(0,0,1024,864);
    ink.textAlign='center';ink.fillStyle='#fff5e6';
    ink.font='800 152px "Bricolage Grotesque", Arial, sans-serif';
    ink.fillText('You check',512,147,972);ink.fillText('the details.',512,290,990);
    ink.fillStyle='#ffe223';ink.fillText('So do I.',512,447);
    ink.beginPath();ink.roundRect(138,560,748,230,115);ink.fill();
    ink.fillStyle='#102bd6';ink.font='800 125px "Bricolage Grotesque", Arial, sans-serif';
    ink.fillText('Let’s talk',459,714,528);
    ink.lineWidth=20;ink.strokeStyle=ink.fillStyle;
    ink.beginPath();ink.moveTo(739,718);ink.lineTo(823,634);ink.moveTo(738,634);ink.lineTo(823,634);ink.lineTo(823,719);ink.stroke();
    texture.needsUpdate=true;
  }
  lettering();document.fonts.ready.then(()=>{lettering();refresh()});
  const ray=new THREE.Raycaster();
  onLabel=e=>{
    if(!draw||!backVisible())return false;
    const rect=surface.getBoundingClientRect();
    ray.setFromCamera({x:2*(e.clientX-rect.left)/rect.width-1,y:1-2*(e.clientY-rect.top)/rect.height},cam);
    return ray.intersectObject(label,false).length>0;
  };
  for(const y of [-1.76,1.73]){
    grid(48,12,(u,v)=>{
      const x=(u-.5)*1.44,b=y+(v-.5)*.22*Math.sqrt(1-clamp((abs(x)-.61)/.11,0,1)**2);
      return [x,b,underside(x,b)-.016];
    },black);
  }
  for(const [r,z,m] of [[.265,.01,black],[.146,.025,charcoal],[.077,.04,orange]]){
    const lens=mesh(new THREE.CylinderGeometry(r,r,.025,56),m);
    lens.rotation.x=PI/2;lens.position.set(0,1.055,underside(0,1.055)-z);
  }
  for(let i=-1;i<=1;i++)grid(3,9,(u,v)=>{
    let x=i*.124+(u-.5)*.072+(v-.5)*.1,y=-1.372+(v-.5)*(i ? .19 : .274),[a,h]=profile(y/2.36);
    return [x,y,height(h,abs(x)/a)+.009];
  },i===1?orange:charcoal);
  // Knitted crown, folded brim and stripes move with the mouse.
  function band(profile,ribs,material){
    grid(ribs*6,(profile.length-1)*3,(u,v)=>{
      let at=v*(profile.length-1),i=Math.min(profile.length-2,Math.floor(at)),p=profile[i].map((x,k)=>x+(profile[i+1][k]-x)*(at-i));
      const [y,rad,x=0]=p,a=u*tau,r=rad*(1+.013*cos(a*ribs+.15*sin(y*90))+.004*cos(2*a*ribs));
      return [x+r*sin(a),y-.065*r*cos(a),r*.73*cos(a)];
    },material,beanie);
  }
  band([[.29,.94,0],[.5,.985,0],[.69,.959,.02],[.86,.912,.054],[1.01,.818,.10],[1.14,.704,.155],[1.255,.54,.206],[1.31,.38,.26],[1.36,.222,.34],[1.4,0,.4]],58,blue);
  band([[.065,.89],[.018,.956],[.014,1.005],[.04,1.05],[.096,1.076],[.4,1.071],[.46,1.05],[.49,1.003],[.493,.9]],78,blue);
  for(const [a,b] of [[.147,.193],[.235,.32]])band([[a,1.081],[a+.009,1.084],[b,1.081]],78,yellow);
  const ball=new THREE.IcosahedronGeometry(.282,12),points=ball.attributes.position;
  let seed=34;const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const fluff=[];
  for(let i=0;i<points.count;i++){
    const p=new THREE.Vector3().fromBufferAttribute(points,i);
    fluff.push(...p.clone().multiplyScalar(.91).toArray(),...p.clone().multiplyScalar(1+random()*.18).toArray());
    p.multiplyScalar(.94+random()*.08);points.setXYZ(i,p.x,p.y,p.z);
  }
  ball.computeVertexNormals();let pom=mesh(ball,yellow,beanie);pom.position.set(.41,1.58,0);
  let fibres=new THREE.BufferGeometry();fibres.setAttribute('position',new THREE.Float32BufferAttribute(fluff,3));
  pom.add(new THREE.LineSegments(fibres,new THREE.LineBasicMaterial({color:0xffcf20})));
  beanie.scale.set(1.48,1.27,1.26);beanie.rotation.z=.065;
  const canvas=renderer.domElement;
  canvas.setAttribute('aria-hidden','true');
  draw=(angle,pitch,spin,hat,lift)=>{
    group.rotation.set(pitch,angle,spin,'ZXY');
    beanie.visible=hat;beanie.position.set(-.04,1.61+lift,.03);
    group.position.y=hat?-.49:.22;
    const size=hat ? .785 : .98+.06*Math.max(0,-cos(angle));group.scale.setScalar(size);
    spindle.rotation.x=wheelAngle;
    renderer.render(scene,cam);
    wheelTarget.hidden=cos(angle)*cos(pitch)<.42;
    if(!wheelTarget.hidden){
      const center=group.localToWorld(new THREE.Vector3(0,1.09,.88)).project(cam);
      const unit=surface.clientHeight*size/(cam.top-cam.bottom);
      Object.assign(wheelTarget.style,{left:(1+center.x)*50+'%',top:(1-center.y)*50+'%',
        width:Math.max(32,unit*.52)+'px',height:Math.max(44,unit*1.03)+'px',transform:'translate(-50%, -50%) rotate('+(-spin)+'rad)'});
    }
  };
  function resize(){
    const w=surface.clientWidth,h=surface.clientHeight;
    if(!w||!h)return;
    const half=Math.max(3.82,3.54*h/w);
    cam.left=-half*w/h;cam.right=half*w/h;cam.top=half;cam.bottom=-half;cam.updateProjectionMatrix();renderer.setSize(w,h,false);refresh();
  }
  resize();surface.append(canvas);$('standin').hidden=true;
  const observer=new ResizeObserver(resize);observer.observe(surface);
  canvas.addEventListener('webglcontextlost',()=>{observer.disconnect();canvas.remove();$('standin').hidden=false;draw=null;refresh()});
}).catch(()=>{draw=null;$('standin').hidden=false;refresh()});
