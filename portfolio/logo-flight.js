(() => {
  const logo = document.querySelector('.ask-art h1 a');
  if (!logo) return;

  // Same coordinates as the Cursor path in ask-luay.svg. Mask only the
  // cursor while it is away, leaving the linked logo and its hover intact.
  const path = 'M915.5 579.5 L997 630.5 L971 640 L1005 685.5 L985 697.5 L952.5 651 L932.5 671 Z';
  const ns = 'http://www.w3.org/2000/svg';
  function graphic(viewBox, className) {
    const svg = document.createElementNS(ns,'svg');
    svg.setAttribute('class', className);
    svg.setAttribute('viewBox',viewBox);
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('focusable','false');
    const arrow = document.createElementNS(ns,'path');
    arrow.setAttribute('d',path);
    arrow.setAttribute('stroke-linejoin','round');
    svg.append(arrow);
    return svg;
  }
  const cover = graphic('104 280 1047 728','ask-slot');
  const flight = graphic('880 558.5 160 160','ask-flight');
  logo.append(cover);
  document.body.append(flight);

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (n,lo = 0,hi = 1) => Math.min(hi,Math.max(lo,n));
  const mix = (a,b,t) => a+(b-a)*t;
  const smooth = n => {const t = clamp(n); return t*t*(3-2*t);};
  const note = document.createElement('span');
  note.className='flight-line';
  note.setAttribute('aria-hidden','true');
  const burst = document.createElement('span');
  burst.className='flight-hit';
  burst.setAttribute('aria-hidden','true');
  burst.innerHTML='<i></i><i></i><i></i><i></i>';
  document.body.append(note,burst);
  const wall=document.querySelector('#social .feed-wall');
  const scenes = [
    ['film','.film-title','Can we fix it in post?'],
    ['stuck','#social .feed-wall','Can we squeeze one more in?'],
    ['drop','.postnl-images figure:nth-child(2)','Can it drop today?'],
    ['big','.awards-photo','A little bigger?','A LITTLE bigger.'],
    ['reels','#instagram .ig-heading','Just one more reel.'],
    ['more','.archive-heading','Got any more examples?'],
    ['mail','.contact-links a:first-child','Quick question…','14 attachments.']
  ].map(([id,selector,line,reply])=>({id,node:document.querySelector(selector),line,reply}));
  if(scenes.some(s=>!s.node)) return;

  // Screen coordinates are the centre of the printed cursor. A down-facing
  // cursor has its point about 74 artwork units below that centre.
  let w,h,unit,origin,targets,dirty=true,frame=0,lastTime=0;
  let pose,active,launch,impact=0,lastLine='';
  let previousScroll=scrollY,lean=0;
  const tipDown=-143;
  function measure(){
    w=document.documentElement.clientWidth;
    h=innerHeight;
    unit=clamp(w*.051,39,76)/118;
    const narrow=w<=840;
    const scroll=scrollY;
    const rect=logo.parentElement.getBoundingClientRect();
    origin={id:'logo',x:rect.left+rect.width*856/1047,y:scroll+rect.top+rect.height*358.5/728,
      turn:0,size:rect.width/1047};
    targets=scenes.map(scene=>{
      const r=scene.node.getBoundingClientRect();
      let x=r.left+r.width*.5,y=r.top+scroll+r.height*.5,turn=0,size=unit;
      switch(scene.id){
        case 'film':
          // The title has a small independent parallax translation.
          y-=parseFloat(scene.node.style.getPropertyValue('--drift-y'))||0;
          x=r.right+unit*51+14;
          y+=r.height*.22;
          turn=-9;
          break;
        case 'stuck':
          // Hit the actual seam of the two rotated columns.
          size=unit*1.12;
          turn=tipDown-8;
          break;
        case 'drop':
          size=Math.min(unit*1.14,r.width/155);
          y-=clamp(w*.025,22.5,38)+size*74;
          turn=tipDown;
          break;
        case 'big':
          x=r.left+r.width*.32;
          y-=unit*51;
          turn=27;
          break;
        case 'reels':
          x=narrow ? r.right-47 : r.right-160;
          y=scroll+r.bottom+(narrow?124:135);
          size=unit*.86;
          turn=-19;
          break;
        case 'more':
          x=narrow ? r.right-34 : r.left+r.width*.61;
          turn=84;
          break;
        case 'mail':
          x=narrow?r.right+60:r.left-unit*68-15;
          turn=narrow?-27:106;
          break;
      }
      return {...scene,x:clamp(x,32,w-32),y,turn,size};
    });
    dirty=false;
  }

  function targetAt(scroll){
    if(scroll<12) return {...origin,y:origin.y-scroll};
    const hero=targets.find(t=>t.id==="drop");
    if(scroll>document.querySelector("#work").offsetTop-h*.6 && scroll<document.querySelector("#postnl").offsetTop-h*.6)return {id:"exit",x:w+90,y:h*.5,turn:0,size:unit};
    const visible=targets.filter(t=>{
      const y=t.y-scroll;
      // Keep the current landing a bit longer when the user rocks the wheel.
      const holding=t.id===active?.id;
      return y > Math.min(holding ? 108 : 145,(holding ? .18 : .23)*h) &&
        y < (holding ? .91 : .85)*h;
    });
    if(visible.length){
      const chosen=visible.find(t=>t.id===active?.id)||visible[0];
      return {...chosen,y:chosen.y-scroll};
    }
    const beforeFilm=hero.y-scroll>h*.83;
    const inArchive=scroll>targets[5].y-h*.2;
    const drift=scroll/h;
    // Once the first impact has settled, the cursor bobs at the edge until
    // the next prop enters. Leave the long project grid clear for browsing.
    return {
      id:inArchive?'exit':beforeFilm?'fall':'float',
      x:inArchive?w+90:beforeFilm?origin.x+(w-origin.x)*.26:w-unit*84-12,
      y:beforeFilm?h*.74:h*(.46+.085*Math.sin(drift*4.5)),
      turn:beforeFilm?tipDown+20:18+Math.sin(drift*4)*25,
      size:unit*(beforeFilm?1:.76)
    };
  }
  function clearEffects(){
    wall.style.removeProperty('--wedge');
    burst.classList.remove('pop');
    note.classList.remove('say');
    lastLine='';
  }
  function start(next,now){
    clearEffects();
    const from={...pose},dx=next.x-from.x,dy=next.y-from.y;
    const distance=Math.hypot(dx,dy);
    const duration=next.id==='logo'?310:clamp(280+distance*.38,320,640);
    const release=active?.id==='stuck';
    // Constant acceleration between release and collision. The first fall
    // starts from rest. Pulling free of the cards gives an extra upward kick.
    const gravity=release?Math.max(225,h*.33):next.id==='fall'?Math.max(1,dy)*.5:
      clamp(distance*.36,60,h*.26);
    const delta=((next.turn-from.turn)%360+540)%360-180;
    const spin=next.id==='drop'||next.id==='fall'?360:release?-360:0;
    launch={from,now,duration,gravity,rotation:delta+spin,release};
    impact=0;
    active=next;
  }
  function land(now){
    launch=null;
    impact=now;
    if(active.line){
      burst.classList.add('pop');
    }
  }

  function airborne(now){
    const t=clamp((now-launch.now)/launch.duration);
    const {from,gravity,rotation,release}=launch;
    const bend=t*(1-t);
    // Initial velocity is solved for the moving endpoint, so a wheel flick
    // can move the landing pad without a jump at the end of the arc.
    pose={
      x:mix(from.x,active.x,t)+bend*(release?100:0),
      y:mix(from.y,active.y,t)-4*gravity*bend,
      size:mix(from.size,active.size,t),
      turn:from.turn+rotation*mix(t,smooth(t),.4)
    };
    if(release) wall.style.setProperty('--wedge',unit*20*(1-smooth(t*4))+'px');
    if(t>=1) land(now);
  }

  // Successive ballistic rebounds. Each one loses height and contact time.
  function bounce(age,height){
    let period=345;
    for(let n=0;n<3;n++){
      if(age<period) {
        const t=age/period;
        return 4*height*t*(1-t);
      }
      age-=period;
      height*=.23;
      period*=.49;
    }
    return 0;
  }
  function settle(now,dt){
    const age=now-impact,id=active.id;
    const wave=age/1000;
    const hit=clamp(1-age/130);
    const ring=Math.sin(age*.029)*Math.exp(-age/260);
    const floating=id==='float'||id==='reels'||id==='fall';
    const stuck=id==='stuck';
    const amount=id==='drop'?95:id==='fall'?68:id==='big'?28:23;
    const jump=stuck?0:bounce(age,Math.min(amount,unit*158));
    const fade=1-smooth((age-5100)/1300);
    const tilt=floating?Math.sin(3.2*wave)*8*fade:0;
    const bob=floating?smooth((age-450)/430)*Math.sin(3.2*wave)*9*fade:0;
    const tug=stuck?Math.sin(wave*28)*Math.pow(Math.max(0,Math.sin(wave*5-2)),4)*fade:0;
    const extra=id==='big'?smooth((age-1030)/320)*.95:0;
    const k=1-Math.exp(-dt/95);
    pose={
      x:id==='float'?mix(pose.x,active.x,k):active.x+tug*3,
      y:(id==='float'?mix(pose.y,active.y,k):active.y)-jump+bob+hit*4,
      turn:active.turn+ring*(stuck?24:11)+tilt+tug*14+lean*(stuck?19:8),
      size:active.size*(1+extra),
      squash:hit*.23
    };
    if(stuck)wall.style.setProperty('--wedge',(unit*(20+ring*14+Math.abs(tug)*6+Math.abs(lean)*9)).toFixed(2)+'px');
    if(active.line && age<410){
      const y=active.y+active.size*(id==='drop'?74:48);
      burst.style.transform='translate3d('+active.x+'px,'+y+'px,0) scale('+clamp(unit*2,.68,1.3)+')';
    }
    const line=age>1450 && active.reply ? active.reply : active.line;
    if(line && age>210 && age<3550){
      if(lastLine!==line){
        note.textContent=line;
        note.classList.remove('say');
        void note.offsetWidth;
        note.classList.add('say');
        lastLine=line;
      }
      positionLine();
    }else if(lastLine) {
      note.classList.remove('say');
      lastLine='';
    }
    return Math.abs(lean)>.005 || age<3800 || (floating||stuck) && age<6500 ||
      id==='float' && Math.abs(pose.y-active.y)>10;
  }

  function positionLine(){
    const width=note.offsetWidth,height=note.offsetHeight;
    const left=clamp(pose.x-(pose.x>w*.58 ? .72 : .28)*width,12,w-width-12);
    const above=pose.y-pose.size*86-height-8;
    const below=above<(w<=760?72:84) || (active.id==='mail' && w<=840);
    const y=below?pose.y+pose.size*86+6:above;
    note.classList.toggle('below',below);
    note.style.setProperty('--point',clamp(pose.x-left,17,width-17)+'px');
    note.style.translate=left+'px '+y+'px';
    note.style.rotate=(left<pose.x-width/2?3:-3)+'deg';
  }
  function draw(scroll){
    const squeeze=pose.squash||0;
    flight.style.visibility='visible';
    flight.style.strokeWidth=String(9*smooth(scroll/80));
    flight.style.transform='translate3d('+pose.x+'px,'+pose.y+'px,0) scale('+
      (1+squeeze)+','+(1-squeeze)+') rotate('+pose.turn+'deg) scale('+pose.size+')';
  }
  function reset(){
    active=launch=pose=null;
    logo.classList.remove('is-away');
    flight.style.visibility='hidden';
    clearEffects();
  }
  function paint(now){
    frame=0;
    if(reduced.matches||document.hidden){reset();return;}
    if(dirty)measure();
    const scroll=Math.max(0,scrollY);
    lean=clamp(lean*Math.exp(-clamp(now-lastTime,0,500)/125)+(scroll-previousScroll)/190,-1,1);
    previousScroll=scroll;
    const next=targetAt(scroll);
    if(next.id==='logo' && (!pose || active?.id==='logo' && !launch)){
      reset();lastTime=0;return;
    }
    const dt=clamp(now-lastTime,1,55);
    lastTime=now;
    logo.classList.add('is-away');
    if(!pose){
      // A deep link should enter in place, never fly through skipped work.
      pose=scroll<h*.52?{...origin,y:origin.y-Math.min(scroll,24)}:{...next,y:next.y-42};
    }
    if(active?.id!==next.id)start(next,now);
    else active=next;
    if(launch) airborne(now);
    if(!launch && next.id==='logo'){reset();return;}
    const moving=launch||settle(now,dt);
    draw(scroll);
    if(moving)queue();
  }
  function queue(){if(!frame)frame=requestAnimationFrame(paint);}
  function resize(){dirty=true;queue();}
  addEventListener('scroll',queue,{passive:true});
  addEventListener('resize',resize);
  addEventListener('pageshow',resize);
  document.addEventListener('visibilitychange',queue);
  reduced.addEventListener('change',resize);
  document.fonts?.ready.then(resize);
  const observer=new ResizeObserver(resize);
  document.querySelectorAll('main > section,.site-end').forEach(section=>observer.observe(section));
  queue();
})();
