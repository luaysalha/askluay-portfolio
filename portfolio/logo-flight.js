(() => {
  const isRoom = document.body.classList.contains('room-case');
  const logo = document.querySelector(isRoom ? '.ask-identity a' : '.ask-art h1 a');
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
  if(!isRoom)logo.append(cover);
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
  const header=document.querySelector('.ask-nav');
  const hoverMedia=matchMedia('(any-hover:hover)');
  const scenes=[];
  function scene(id,selector,line,reply) {
    const node=document.querySelector(selector);
    if(node) scenes.push({id,node,line,reply});
  }
  scene('rope','.nar-screen video','I pulled a few strings.');
  scene('watch','.nar-copy .solid','Got 21 seconds?');
  scene('behind','.nar-copy a[href="naranj-behind-the-scenes.html"]','How did we do it?');
  scene('room','.room-shot','Checking in?', 'Try the lights.');
  scene('morning','.room-shot .switch button:first-child','Good morning!');
  scene('evening','.room-shot .switch button:last-child','Night owl?');
  scene('checkin','#room .solid, .room-case #enter','Your key is ready.');
  scene('shortfilm','#room [data-film], .room-case .actions .link','Room tour?');
  scene('drop','.postnl-images figure:nth-child(2)','Can it drop today?');
  scene('disney','.handpick a[href$="/disney-nl.html"] > img','A little magic?');
  scene('vue','.handpick .triplet','Pass the popcorn.');
  scene('mouse','.handpick .try-mouse','Hey, that’s my ride!','Give it a spin.');
  scene('services','#services .solid','What are we making?');
  scene('big','.awards-photo','A little bigger?','A LITTLE bigger.');
  scene('film','.film-title','Can we fix it in post?');
  scene('stuck','#social .feed-wall','Can we squeeze one more in?');
  scene('reels','#instagram .ig-heading','Just one more reel.');
  scene('more','#archive-title','Got any more examples?');
  scene('mail','.contact-links a[href="start-a-project.html"]','Your turn.','Tell me your idea.');
  const cards=new Set(['disney','vue','mouse']);
  // These names describe the artwork, never a section index. Missing or
  // rearranged projects cannot disable the rest of the tour.
  let w,h,unit,origin,targets=[],dirty=true,frame=0,lastTime=0;
  let pose,active,launch,impact=0,lastLine='';
  let previousScroll=scrollY,lastScroll=0,lean=0,bar=0,archiveY=Infinity,avoid=[];
  let hover=null,focus=null,restTimer;
  const tipDown=-143;
  // The original SVG tip is (-44.5, -59) relative to its centre.
  function point(x,y,turn,size) {
    const a=turn*Math.PI/180;
    return {x:x+size*(44.5*Math.cos(a)-59*Math.sin(a)),
      y:y+size*(44.5*Math.sin(a)+59*Math.cos(a)),turn,size};
  }
  function beside(r,size,preferLeft=false){
    const right=w-r.right>=size*151+14 && !(preferLeft && r.left>=size*151+14);
    if(!right && r.left<size*151+14) return null;
    return point(right?r.right+8:r.left-8,(r.top+r.bottom)/2,right?-42:117,size);
  }
  function measure(){
    w=document.documentElement.clientWidth;
    h=innerHeight;
    bar=header?.offsetHeight||0;
    unit=clamp(w*.051,39,76)/118;
    const narrow=w<=840;
    const scroll=scrollY;
    const rect=logo.parentElement.getBoundingClientRect();
    origin={id:'logo',x:rect.left+rect.width*856/1047,y:scroll+rect.top+rect.height*358.5/728,
      turn:0,size:rect.width/1047};
    archiveY=(document.querySelector('#archive')?.getBoundingClientRect().top??Infinity)+scroll;
    avoid=[...document.querySelectorAll('.room-shot .switch, .intro .actions, .intro .pitch, .intro h1, .promise, .ask-controls, .nar-copy > *, #loop-control, .handpick h2, .handpick p, #services h2, #services a, .copy, .film-details, .ig-heading, .archive-heading > *, .site-end h2, .site-end p, .contact-links a, .ask-policies')].map(node=>{
      const r=node.getBoundingClientRect();
      return {left:r.left,right:r.right,top:r.top+scroll,bottom:r.bottom+scroll};
    });
    targets=[];
    for(const scene of scenes){
      const r=scene.node.getBoundingClientRect();
      if(!r.width || !r.height)continue;
      let target;
      const cx=(r.left+r.right)/2,cy=(r.top+r.bottom)/2;
      switch(scene.id){
        case 'room':
          target=point(r.left+r.width*.34,r.top+r.height*.46,-22,unit*.85);
          break;
        case 'morning':
        case 'evening': {
          const left=scene.id==='morning';
          target=point(left?r.left-8:r.right+8,cy,left?117:-42,unit*.65);
          break;
        }
        case 'checkin':
        case 'shortfilm':
          target=point(cx,r.bottom+6,37,unit*.6);
          break;
        case 'rope':
          target=point(r.left+r.width*.61,r.top+r.height*.46,-26,unit);
          break;
        case 'watch':
        case 'behind':
          target=beside(r,unit*.68,!narrow && scene.id==='watch');
          if(target){
            const other=scene.node.parentElement.querySelector(scene.id==='watch'?'a:not(.solid)':'.solid')?.getBoundingClientRect();
            const pad=target.size*71;
            if(other && target.x+pad>other.left && target.x-pad<other.right &&
               target.y+pad>other.top && target.y-pad<other.bottom)target=null;
          }
          break;
        case 'services':
        case 'mail':
          target=beside(r,unit*.91);
          break;
        case 'disney':
        case 'vue':
        case 'mouse':
          target=point(r.left+r.width*(scene.id==='mouse' ? .60 : .68),r.top+r.height*.44,-18,unit*.93);
          break;
        case 'drop':
          target=point(cx,cy-clamp(w*.025,22.5,38),tipDown,Math.min(unit*1.14,r.width/155));
          break;
        case 'big':
          target=point(r.left+r.width*.32,cy,27,unit);
          break;
        case 'film':
          target=beside(r,unit) || point(cx,r.top-8,tipDown,unit*.8);
          target.y-=parseFloat(scene.node.style.getPropertyValue('--drift-y'))||0;
          break;
        case 'stuck':
          target=point(cx,cy,tipDown-8,unit*1.12);
          break;
        case 'reels':
          target=point(r.right-r.width*.15,r.bottom+116,-19,unit*.86);
          break;
        case 'more':
          target=beside(r,unit*.82);
          if(target){
            const link=scene.node.parentElement.querySelector('a')?.getBoundingClientRect();
            if(link && target.x+unit*65>link.left && target.y+unit*65>link.top)
              target=point(cx,r.top-7,tipDown,unit*.8);
          }
          break;
      }
      if(!target)continue;
      const manual=['morning','evening','checkin','shortfilm'].includes(scene.id) || scene.id==='behind' || (!narrow && (scene.id==='watch' || (cards.has(scene.id) && scene.id!=='mouse')));
      targets.push({...scene,...target,y:target.y+scroll,manual});
    }
    targets.sort((a,b)=>a.y-b.y);
    dirty=false;
  }

  // Follow intent, not the physical pointer. Use the actual card bounds
  // even when a preview, label or icon inside the link receives the event.
  const selectable='.room-shot button, .room-shot, .room-case .actions a, .room-case #enter, .handpick > a, .nar-copy a, .nar-screen a, #services .service-list a, #services .solid, .archive-grid .work-card, .contact-links a';
  function preferred(node,scroll){
    if(!node || !node.isConnected)return null;
    const item=targets.find(t=>node.contains(t.node));
    if(item)return {...item,y:item.y-scroll};
    if(node.closest('.nar-copy .client-links'))return null;
    const art=node.querySelector('.art');
    const label=node.querySelector('span:first-child');
    let anchor;
    if(art){
      const r=art.getBoundingClientRect();
      anchor=point(r.right-60,r.top+r.height*.47,-30,unit*.74);
    }else if(node.closest('.service-list') && label){
      const r=label.getBoundingClientRect(), end=node.getBoundingClientRect().right-34;
      const size=Math.min(unit*.72,(end-r.right-10)/151);
      if(size>.17)anchor=point(r.right+8,(r.top+r.bottom)/2,-47,size);
    }else{
      anchor=beside(node.getBoundingClientRect(),unit*.72);
    }
    return anchor && {...anchor,id:node,manual:true};
  }
  function targetAt(scroll){
    if(!isRoom && scroll<12) return {...origin,y:origin.y-scroll};
    const wanted=preferred(focus||hover,scroll);
    if(wanted && wanted.y>bar+32 && wanted.y<h-32)return wanted;
    // The nearest landing wins. Keep a little hysteresis to prevent
    // repeated takeoffs when a scroll wheel rests between two scenes.
    const centre=bar+(h-bar)*.48;
    let best=null,score=Infinity;
    for(const item of targets){
      if(item.manual)continue;
      const holding=item.id===active?.id;
      let y=item.y-scroll;
      if(item.id==='film')y+=parseFloat(item.node.style.getPropertyValue('--drift-y'))||0;
      const margin=Math.max(32,item.size*82,(h-bar)*(holding ? .065 : .125));
      if(y<bar+margin || y>h-margin)continue;
      const distance=Math.abs(y-centre)-(holding?Math.min(76,h*.09):0);
      if(distance<score){best={...item,y};score=distance;}
    }
    if(best)return best;
    if(isRoom)return {id:'exit',x:w+65,y:h*.51,turn:5,size:unit*.55};
    if(scroll>archiveY-bar || w<540 && scroll>origin.y)
      return {id:'exit',x:w+65,y:h*.51,turn:5,size:unit*.55};
    const first=targets.find(t=>!t.manual);
    const falling=first && scroll<first.y-h*.55;
    const drift=scroll/h;
    return {id:falling?'fall':'float',x:w-unit*62-9,
      y:h*(.47+.085*Math.sin(drift*4.5)),
      turn:falling?tipDown+20:18+Math.sin(drift*4)*25,size:unit*.68};
  }
  function clearEffects(){
    wall?.style.removeProperty('--wedge');
    burst.classList.remove('pop');
    note.classList.remove('say');
    lastLine='';
  }
  function start(next,now){
    clearEffects();
    const from={...pose},dx=next.x-from.x,dy=next.y-from.y;
    const distance=Math.hypot(dx,dy);
    const rapid=next.manual || next.id==='exit' || active?.manual || Math.abs(lean)>.75;
    const duration=next.id==='logo'?310:rapid?clamp(135+distance*.17,145,320):clamp(220+distance*.36,260,540);
    const release=active?.id==='stuck';
    // Constant acceleration between release and collision. The first fall
    // starts from rest. Pulling free of the cards gives an extra upward kick.
    const gravity=rapid?Math.min(distance*.13,48):release?Math.max(225,h*.33):next.id==='fall'?Math.max(1,dy)*.5:
      clamp(distance*.36,60,h*.26);
    const delta=((next.turn-from.turn)%360+540)%360-180;
    const spin=rapid?0:next.id==='drop' && distance>240?360:release?-360:0;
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
    const jump=stuck||active.manual?0:bounce(age,Math.min(amount,unit*158,Math.max(0,active.y-bar-35)));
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
      const tip=point(active.x,active.y,active.turn,-active.size);
      burst.style.transform='translate3d('+tip.x+'px,'+tip.y+'px,0) rotate('+(active.turn-tipDown)+'deg) scale('+clamp(unit*2,.68,1.3)+')';
    }
    const selected=active.node?.getAttribute('aria-pressed')==='true';
    const line=selected && id==='morning' ? 'Hello, sunshine!' :
      selected && id==='evening' ? 'Sweet dreams!' :
      age>1450 && active.reply ? active.reply : active.line;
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
    return Math.abs(lean)>.005 || age<(floating||stuck?6500:active.line?4500:1250) ||
      id==='float' && Math.hypot(pose.x-active.x,pose.y-active.y)>.6;
  }

  function positionLine(){
    const width=note.offsetWidth,height=note.offsetHeight;
    const pad=pose.size*86+12+(active.node?.closest('.room-shot .switch') ? 24 : 0);
    const offset=scrollY;
    // Prefer open space above the pointer, then try the opposite side.
    // Drop the joke altogether if it would obscure a link or a headline.
    for(const below of [false,true]){
      const y=below?pose.y+pad:pose.y-pad-height;
      if(y<bar+8 || y+height>h-9)continue;
      for(const ratio of [.5,.86,.14]){
        const left=clamp(pose.x-ratio*width,12,w-width-12);
        if(avoid.some(r=>left<r.right+6 && left+width>r.left-6 &&
          y+offset<r.bottom+10 && y+height+offset>r.top-10))continue;
        note.classList.toggle('below',below);
        note.style.setProperty('--point',clamp(pose.x-left,17,width-17)+'px');
        note.style.translate=left+'px '+y+'px';
        note.style.rotate=(left<pose.x-width/2?3:-3)+'deg';
        note.style.visibility='visible';
        return;
      }
    }
    note.style.visibility='hidden';
  }
  function draw(scroll,now){
    const squeeze=pose.squash||0;
    flight.style.visibility='visible';
    const resting=!launch && now-Math.max(impact,lastScroll)>4000 && !(hover||focus);
    flight.classList.toggle('resting',Boolean(resting || active.id==='exit'));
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
    if(reduced.matches||document.hidden||isRoom && document.querySelector('dialog[open]')){reset();return;}
    if(dirty)measure();
    const scroll=Math.max(0,scrollY);
    const step=scroll-previousScroll;
    if(step){hover=null;lastScroll=now;}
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
      pose=!isRoom && scroll<h*.52?{...origin,y:origin.y-Math.min(scroll,24)}:{...next,y:next.y-42};
    }
    if(active?.id!==next.id){
      if(active?.id==='exit' || Math.abs(step)>h*.8 || (flight.classList.contains('resting') && next.id!=='logo')){
        // Re-enter near the actual destination after a jump or deep link.
        pose={...next,y:next.y-34};
      }
      start(next,now);
    }
    else active=next;
    if(launch) airborne(now);
    if(!launch && next.id==='logo'){reset();return;}
    const moving=launch||settle(now,dt);
    draw(scroll,now);
    if(moving)queue();
    else if(!flight.classList.contains('resting') && !hover && !focus){
      clearTimeout(restTimer);
      restTimer=setTimeout(queue,Math.max(20,4020+Math.max(impact,lastScroll)-now));
    }
  }
  function queue(){if(!frame)frame=requestAnimationFrame(paint);}
  function resize(){dirty=true;queue();}
  function setHover(next){
    if(hover===next)return;
    hover=next;
    queue();
  }
  document.querySelectorAll('.room-shot .switch button').forEach(button=>{
    button.addEventListener('click',()=>{
      if(reduced.matches)return;
      const item=targets.find(t=>t.node===button);
      if(!item)return;
      setHover(button);
      if(active?.id===item.id){clearEffects();launch=null;land(performance.now());}
      queue();
      clearTimeout(touchTimer);
      touchTimer=setTimeout(()=>{if(!button.matches(':hover') && hover===button)setHover(null);},1800);
    });
  });
  let touchTimer;
  if(isRoom)new MutationObserver(queue).observe(document.querySelector('dialog'),{attributes:true,attributeFilter:['open']});
  document.addEventListener('pointermove',e=>{
    if(!hoverMedia.matches || e.pointerType==='touch' || reduced.matches)return;
    if(focus){focus=null;queue();}
    setHover(e.target.closest(selectable));
  },{passive:true});
  document.addEventListener('pointerout',e=>{
    if(!e.relatedTarget || !hover?.contains(e.relatedTarget))setHover(null);
  });
  document.addEventListener('focusin',e=>{
    hover=null;
    focus=e.target.matches(':focus-visible')?e.target.closest(selectable):null;
    queue();
  });
  document.addEventListener('focusout',()=>{focus=null;queue();});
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
