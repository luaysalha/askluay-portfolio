(() => {
 const grid = document.getElementById('grid');
 if (!grid) return;
 const reel = document.getElementById('showreel');
 const play = document.querySelector('#reel .play');
 const film = document.getElementById('khayaratVideo');
 function resetPlayer() {
   play.hidden = false;
   reel.controls = false;
 }
 resetPlayer();
 film.controls = false;
 play.addEventListener('click', () => {
   reel.controls = true;
   play.hidden = true;
   reel.play().catch(() => { reel.controls = true; });
   reel.focus();
 });
 reel.addEventListener('ended',resetPlayer);
 reel.addEventListener('play',()=>film.pause());
 film.addEventListener('play',()=>{reel.pause();film.controls=true});
 document.getElementById('khayaratStart').addEventListener('click',()=>film.controls=true);
 const filters = [...document.querySelectorAll('[data-filter]')];
 const more = document.getElementById('more');
 const count = document.getElementById('count');
 const thumbs = {
   'postnl':'postnl-tiktok-2.jpg',
   'the-best-social-media-nl':'tbsm-feed-2.jpg',
   'the-best-social-awards':'home/awards-stage.jpg',
   'khayarat':'home/khayarat-frame.jpg',
   'syrian-refugee-stories':'home/studio-reel.jpg'
 };
 let projects=[], active='all',expanded=false;
 function shuffle(items) {
   for(let j=items.length-1;j>0;j--){
     const i=Math.floor(Math.random()*(j+1));
     [items[i],items[j]]=[items[j],items[i]];
   }
 }
 function show(filter=active,all=false) {
   active=filter;
   expanded=all;
   filters.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.filter===active)));
   const list=projects.filter(p=>active==='all'||p.type===active||p.categories?.includes(active));
   const visible=all?list:list.slice(0,6);
   grid.replaceChildren(...visible.map(p=>{
     const link=document.createElement('a'), image=new Image(), box=document.createElement('span'), label=document.createElement('strong');
     const slug=p.projectPage.split('/').pop().replace('.html','');
     link.href=p.projectPage;
     link.className='card';
     image.loading='lazy';
     image.src='assets/'+(thumbs[slug]||'home/work/'+slug+'.webp');
     image.alt='';
     label.textContent=p.title;
     box.append(image);
     link.append(box,label);
     return link;
   }));
   more.hidden=list.length<=6;
   more.textContent=all?'Show fewer ↑':'Show all '+list.length+' ↓';
   more.setAttribute('aria-expanded',String(all));
   count.textContent=visible.length+' of '+list.length+' projects';
 }
 fetch('data/projects.json').then(response=>response.json()).then(data=>{
   projects=[
     {type:'film',title:'Khayarat · خيارات',projectPage:'projects/khayarat.html'},
     ...data.projects.filter(p=>!p.hidden&&p.projectPage),
     {type:'film',title:'Syrian refugee stories',projectPage:'projects/syrian-refugee-stories.html'}
   ];
   show();
   filters.forEach(b=>b.onclick=()=>show(b.dataset.filter));
   more.onclick=()=>{
     show(active,!expanded);
     if(!expanded)document.getElementById('work').scrollIntoView();
   };
   document.getElementById('shuffle').onclick=()=>{shuffle(projects);show(active,expanded)};
 }).catch(()=>{
   const fallback=document.createElement('a');
   fallback.href='./#archive';
   fallback.textContent='See projects on the homepage ↗';
   grid.replaceChildren(fallback);
 });
 // The gift counter can also be used without playing the game.
 const characters = [
   {id:'social',name:'The night scroller',en:'One more reel.',ar:'آخر ريل وبنام.'},
   {id:'digital',name:'The designer',en:'Make it bigger.',ar:'كبّرلي اللوغو!'},
   {id:'film',name:'The director',en:'Last take. Again.',ar:'آخر مرّة منعيدها!'},
   {id:'ai',name:'The overthinker',en:'Still thinking…',ar:'لسّا عم فكّر.'}
 ];
 const formats = {
   sticker:['Download sticker ↓','Transparent PNG · 1440 × 1440'],
   phone:['Download phone wallpaper ↓','PNG · 1440 × 3120'],
   desktop:['Download desktop wallpaper ↓','PNG · 2560 × 1440']
 };
 const get = id=>document.getElementById(id);
 const pressed = (selector,key,value)=>document.querySelectorAll(selector).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[key]===value)));
 const tray=document.querySelector('.souvenir'),preview=get('cupPreview'),save=get('saveCup');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let choice=2,voice='en',size='sticker';
 function renderGift() {
   const character=characters[choice];
   const file=[character.id,voice,size].join('-')+'.png';
   tray.dataset.format=size;
   preview.src='assets/cups/'+file;
   preview.alt=character.name+'. '+character[voice];
   save.href=preview.src;
   save.download='Ask-Luay-'+file;
   save.textContent=formats[size][0];
   document.querySelector('.size-note').textContent=formats[size][1];
   get('cupName').textContent=character.name;
   get('cupNumber').textContent='0'+(choice+1)+' / 04';
   pressed('[data-voice]','voice',voice);
   pressed('[data-size]','size',size);
   if(!reduced.matches){
     preview.animate([{transform:'scale(.86) rotate(-5deg)'},{transform:'scale(1.025) rotate(1deg)'},{transform:'none'}],{duration:280,easing:'ease-out'});
   }
 }
 function advance(step) {
   choice=(choice+step+characters.length)%characters.length;
   renderGift();
 }
 get('prevCup').onclick=()=>advance(-1);
 get('nextCup').onclick=()=>advance(1);
 document.querySelectorAll('[data-voice]').forEach(b=>b.onclick=()=>{voice=b.dataset.voice;renderGift()});
 document.querySelectorAll('[data-size]').forEach(b=>b.onclick=()=>{size=b.dataset.size;renderGift()});
 let swipe;
 preview.addEventListener('touchstart',e=>{swipe=e.touches[0].clientX},{passive:true});
 preview.addEventListener('touchend',e=>{
   const dx=e.changedTouches[0].clientX-swipe;
   if(Math.abs(dx)>45)advance(dx>0?-1:1);
 },{passive:true});

 // Swap grid positions, then animate from each previous position to its new slot.
 const table=document.querySelector('.cups'),cups=[...table.querySelectorAll('button')];
 const hint=get('hint'),instructions=hint.textContent,answers=document.querySelector('.answers');
 const skipGame=document.querySelector('.skip-game');
 const names=new Map(cups.map(c=>[c,c.querySelector('span').textContent]));
 let target,phase='ready';
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 function state(next){
   phase=next;
   table.dataset.phase=phase;
   skipGame.hidden=phase!=='ready';
   answers.hidden=phase!=='done';
   for(const c of cups){
     c.disabled=phase==='mix'||phase==='done';
     c.classList.toggle('selected',c===target&&phase!=='guess');
     c.querySelector('span').textContent=phase==='guess'?String([...table.children].indexOf(c)+1):phase==='mix'?'':names.get(c);
   }
 }
 function reveal(guess){
   const correct=target===guess;
   const slot=[...table.children].indexOf(target)+1;
   state('done');
   hint.textContent=correct?'You caught it! Your '+names.get(target)+' cup is ready.':'So close! Your '+names.get(target)+' cup was number '+slot+'.';
   get('view').textContent='Explore '+names.get(target)+' ↑';
   get('view').onclick=()=>show(target.dataset.cup);
   choice=characters.findIndex(c=>c.id===target.dataset.cup);
   renderGift();
   if(document.activeElement===document.body || table.contains(document.activeElement))get('retry').focus({preventScroll:true});
 }
 function resetGame(){
   table.replaceChildren(...cups);
   target=null;
   state('ready');
   hint.textContent=instructions;
   cups[0].focus({preventScroll:true});
 }
 get('retry').onclick=resetGame;
 get('collect').onclick=()=>{
   choice=characters.findIndex(c=>c.id===target.dataset.cup);
   size='sticker';
   renderGift();
 };
 function swap(first,second){
   const order=[...table.children];
   const a=order[first],b=order[second];
   const before=[a,b].map(c=>c.getBoundingClientRect());
   [order[first],order[second]]=[b,a];
   table.replaceChildren(...order);
   if(reduced.matches)return;
   [a,b].forEach((c,j)=>{
     const after=c.getBoundingClientRect();
     const dx=before[j].left-after.left,dy=before[j].top-after.top;
     const lift=(j?1:-1)*after.width*.19;
     c.animate([
       {transform:'translate('+dx+'px,'+dy+'px)'},
       {transform:'translate('+(dx/2+(dy?lift:0))+'px,'+(dy/2+(!dy?lift:0))+'px) rotate('+(j?-10:10)+'deg) scale('+(j?.86:1.04)+')'},
       {transform:'none'}
     ],{duration:510,easing:'ease-in-out'});
   });
 }
 async function startGame(c){
   target=c;
   if(reduced.matches){
     // No hidden, untrackable jump for visitors who prefer reduced motion.
     reveal(target);
     hint.textContent='Your '+names.get(target)+' cup is ready. The shuffle is off for reduced motion.';
     return;
   }
   phase='focus';
   const rect=table.getBoundingClientRect();
   if(rect.bottom>innerHeight-8 || rect.top<80)table.scrollIntoView({block:'center',behavior:'instant'});
   c.classList.add('selected');
   hint.textContent='Follow the '+names.get(c)+' cup…';
   await wait(660);
   state('mix');
   await wait(480);
   c.classList.remove('selected');
   await wait(200);
   let last=-1;
   for(let round=0;round<4;round++){
     const i=[...table.children].indexOf(target);
     const options=[0,1,2,3].filter(j=>j!==i&&j!==last);
     const j=options[Math.floor(Math.random()*options.length)];
     swap(i,j);
     last=i;
     await wait(570);
   }
   state('guess');
   hint.textContent='Where’s your '+names.get(c)+' cup? Pick a number.';
   if(document.activeElement===document.body)table.firstElementChild.focus({preventScroll:true});
 }
 for(const cup of cups)cup.onclick=()=>{
   if(phase==='ready')startGame(cup);
   else if(phase==='guess')reveal(cup);
 };

/* Khayarat: only fetch the film after a visitor chooses to watch. */
const filmVideo=document.getElementById('khayaratVideo'),filmStart=document.getElementById('khayaratStart'),filmStatus=document.getElementById('filmStatus');
let filmPlayer=null,filmLoading=false,filmReady=false;
function loadFilmLibrary(){if(window.Hls)return Promise.resolve();return new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='vendor/hls.min.js';s.onload=resolve;s.onerror=reject;document.head.append(s);});}
async function startKhayarat(){
 if(filmLoading)return;
 if(filmReady){filmVideo.play().catch(()=>{});return;}
 filmLoading=true;filmStart.disabled=true;filmStatus.textContent='Loading Khayarat…';
 try{
  const source='assets/khayarat/film.m3u8';
  if(filmVideo.canPlayType('application/vnd.apple.mpegurl')){filmVideo.src=source;}
  else{
   await loadFilmLibrary();if(!Hls.isSupported())throw new Error('unsupported');
   filmPlayer=new Hls({maxBufferLength:30});filmPlayer.loadSource(source);filmPlayer.attachMedia(filmVideo);
   filmPlayer.on(Hls.Events.ERROR,(_,data)=>{if(data.fatal){filmStatus.textContent='Playback was interrupted. Please try again.';filmPlayer.destroy();filmPlayer=null;filmReady=false;filmStart.hidden=false;filmStart.disabled=false;}});
  }
  filmReady=true;filmStart.hidden=true;filmStatus.textContent='';filmVideo.focus();filmVideo.play().catch(()=>{filmStatus.textContent='Use the play control to start the film.';});
 }catch(error){filmStatus.textContent='The film could not load. Please try again or use another browser.';filmStart.hidden=false;filmStart.disabled=false;}
 finally{filmLoading=false;}
}
filmStart.addEventListener('click',startKhayarat);
filmVideo.addEventListener('play',()=>{if(!filmReady)startKhayarat();});
filmVideo.addEventListener('error',()=>{filmStatus.textContent='The film could not load. Please try again.';filmReady=false;filmStart.hidden=false;filmStart.disabled=false;});
})();
