const $ = id => document.getElementById(id);
const surface = $('object'), reduced = matchMedia('(prefers-reduced-motion: reduce)');
let angle = -0.44, pitch = -.22, spin = -.37, hat = false, draw, active, animation, idle;
const clamp = (x,a,b) => Math.max(a,Math.min(x,b));
function refresh(lift=0){
  if(draw) draw(angle,pitch,spin,hat,lift);
  else {
    $('wool').hidden=!hat;
    $('standin').style.transform='rotate('+(-spin-angle*.7)+'rad) scale('+(hat ? .74 : .92)+') translateY('+(hat?'8%':'-4%')+')';
  }
}
function pause(){cancelAnimationFrame(animation);cancelAnimationFrame(idle)}
function rotate(dx,dy=0){
  pause(); angle+=dx; spin+=dx*.25; pitch=clamp(pitch+dy,-1.05,1.05);refresh();
}
surface.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  pause(); surface.setPointerCapture(e.pointerId);
  active={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,v:0};
});
surface.addEventListener('pointermove',e=>{
  if(!active||active.id!==e.pointerId)return;
  let dx=(e.clientX-active.x)*5.8/surface.clientWidth;
  rotate(dx,(e.clientY-active.y)*2.6/surface.clientHeight);
  active={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,v:clamp(dx*16/Math.max(8,e.timeStamp-active.t),-.14,.14)};
});
surface.addEventListener('lostpointercapture',e=>{if(active?.id===e.pointerId)active=null});
surface.addEventListener('pointerup',e=>{
  if(!active||active.id!==e.pointerId)return;
  let speed=e.timeStamp-active.t<90?active.v:0;active=null;
  if(reduced.matches)return;
  function settle(){speed*=.878;angle+=speed;spin+=.25*speed;refresh();if(Math.abs(speed)>.001)idle=requestAnimationFrame(settle)}
  settle();
});
$('left').onclick=()=>rotate(-.47);
$('right').onclick=()=>rotate(.47);
$('reset').onclick=()=>{pause();angle=-.49;pitch=-.22;spin=-.37;refresh()};
surface.addEventListener('keydown',e=>{
  if(e.key==='Home')$('reset').click();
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
    const p=[],tri=[];
    for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
      p.push(...point(j/n,i/m));
      if(i&&j){let k=i*(n+1)+j;tri.push(k-n-2,k-n-1,k,k-n-2,k,k-1)}
    }
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setIndex(tri);geo.computeVertexNormals();
    return mesh(geo,material,parent);
  }
  // The same shell profile and wheel spacing as the Blender model.
  function profile(t){
    let r=pow(Math.max(.000001,1-abs(t)**3),.373);
    return [(1.34-.066*t-.075*cos(t*PI*1.5))*r,(1.22-.39*t-.12*t*t)*r];
  }
  const height=(h,q)=>-.216+h*pow(Math.max(0,1-q**2.44),1/2.44);
  for(const sign of [-1,1]){
    grid(68,200,(u,v)=>{
      let t=sin((v-.5)*PI),[a,h]=profile(t),y=t*2.36;
      const slot=Math.max(0,abs(y-1.08)-.328);
      let gap=y>-.16 ? .017 : 0;
      if(slot<.22)gap=Math.sqrt(.22**2-slot**2);
      let x=Math.min(gap,a)+(a-Math.min(gap,a))*sin(u*PI/2);
      return [x*sign,y,height(h,x/a)]
    },ceramic);
  }
  function shell(lower,material){
    grid(96,128,(u,v)=>{
      const t=sin((v-.5)*PI),[a,h]=profile(t),w=u*tau;
      let s=sin(w),x=Math.sign(cos(w))*abs(cos(w))**.82;
      return [a*x*(lower ? .997 : .985),t*2.36*(lower ? .998 : .989),-.216+(s>0?h*(lower ? .01 : .942):.51*(1-t**6)**.218)*Math.sign(s)*abs(s)**.82];
    },material);
  }
  shell(false,black);shell(true,charcoal);
  const wheelWell=mesh(new THREE.CapsuleGeometry(.229,.65,9,24),black);wheelWell.position.set(0,1.08,.687);wheelWell.scale.z=.52;
  grid(10,288,(u,v)=>{
    const a=v*tau,r=.432+.007*cos(48*a)-.03*pow(abs(u-.5)*2,8);
    return [(u-.5)*.331,1.045+r*cos(a),.515+r*sin(a)];
  },orange);
  let axle=mesh(new THREE.CylinderGeometry(.408,.408,.359,64),charcoal);axle.rotation.z=PI/2;axle.position.set(0,1.045,.515);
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
    const size=hat ? .785 : .98;group.scale.setScalar(size);
    renderer.render(scene,cam);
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
