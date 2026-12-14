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
 const cups=[...document.querySelectorAll('[data-cup]')],hint=document.getElementById('hint');
 const retry=document.getElementById('retry'),view=document.getElementById('view');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const titles=cups.map(c=>c.textContent);
 let order=cups.slice(),target=null,phase='ready';
 function position(){
   order.forEach((c,j)=>c.style.transform='translateX('+100*j+'%)');
 }
 function reset(){
   phase='ready';
   order=cups.slice();
   position();
   cups.forEach((c,i)=>{
     c.textContent=titles[i];
     c.classList.remove('selected');
     c.disabled=false;
   });
   hint.textContent='Pick a category, then follow your cup.';
   retry.hidden=view.hidden=true;
 }
 retry.onclick=reset;
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 cups.forEach(c=>c.onclick=async()=>{
   if(phase==='ready'){
     target=c;
     phase='mix';
     c.classList.add('selected');
     hint.textContent='Follow '+c.textContent+'…';
     cups.forEach(b=>b.disabled=true);
     await wait(850);
     c.classList.remove('selected');
     for(let round=0;round<(reduced.matches?1:4);round++){
       const i=order.indexOf(target),j=(i+1+Math.floor(Math.random()*3))%4;
       [order[i],order[j]]=[order[j],order[i]];
       position();
       order.forEach((b,k)=>b.textContent=String(k+1));
       await wait(540);
     }
     phase='guess';
     cups.forEach(b=>b.disabled=false);
     hint.textContent='Which cup did you pick?';
   } else if(phase==='guess'){
     phase='done';
     hint.textContent=c===target?'You got it!':'Almost! It was cup '+(order.indexOf(target)+1)+'.';
     target.classList.add('selected');
     cups.forEach((b,i)=>{b.textContent=titles[i]; b.disabled=true});
     retry.hidden=view.hidden=false;
     view.textContent='Explore '+target.textContent+' ↑';
     view.onclick=()=>show(target.dataset.cup);
   }
 });
 reset();
/* Studio editions: the preview is the actual full-resolution download. */
const editions=[
 {title:'Stay curious.',lines:['Stay','curious.'],bg:'#102bd6',ink:'#ffe223',muted:'#fff5e6',caption:'STAY CURIOUS',slug:'stay-curious',note:'There is always another way to see.'},
 {title:'Find common ground.',lines:['Find','common','ground.'],bg:'#ffe223',ink:'#102bd6',muted:'#102bd6',caption:'COMMON GROUND',slug:'common-ground',note:'Different stories. Shared humanity.'},
 {title:'Make room for wonder.',lines:['Make room','for','wonder.'],bg:'#fff5e6',ink:'#102bd6',muted:'#102bd6',caption:'ROOM FOR WONDER',slug:'room-for-wonder',note:'Look a little closer.'}
];
let selectedEdition=0;
const editionCanvas=document.getElementById('editionCanvas'),editionContext=editionCanvas.getContext('2d');
function drawEdition(){
 const e=editions[selectedEdition],c=editionContext,W=1440,H=2560;
 c.fillStyle=e.bg;c.fillRect(0,0,W,H);c.textAlign='left';c.textBaseline='alphabetic';
 c.fillStyle=e.muted;c.font='500 27px AskNav, sans-serif';c.fillText('LUAY SALHA / STUDIO EDITIONS',110,340);
 c.textAlign='right';c.fillText('0'+(selectedEdition+1),W-110,340);c.textAlign='left';
 c.strokeStyle=e.muted;c.lineWidth=2;c.beginPath();c.moveTo(110,385);c.lineTo(W-110,385);c.stroke();
 // One shared size keeps every line in the edition visually consistent.
 let size=selectedEdition===0?300:240;
 const setType=()=>{c.font='800 '+size+'px AskNav, sans-serif';};setType();
 while(Math.max(...e.lines.map(line=>c.measureText(line).width))>W-240){size-=2;setType();}
 const leading=size*1.12,total=(e.lines.length-1)*leading;
 let y=1260-total/2;
 c.fillStyle=e.ink;
 e.lines.forEach(line=>{c.fillText(line,120,y);y+=leading;});
 c.fillStyle=e.muted;c.font='400 32px "AskNav", sans-serif';c.fillText(e.note,120,1860);
 c.strokeStyle=e.muted;c.beginPath();c.moveTo(120,2090);c.lineTo(W-120,2090);c.stroke();
 c.font='400 26px "AskNav", sans-serif';c.fillText('LUAY SALHA',120,2180);
 c.textAlign='right';c.fillText('YOURS TO KEEP',W-120,2180);c.textAlign='left';
 editionCanvas.setAttribute('aria-label','Edition 0'+(selectedEdition+1)+': '+e.title+' '+e.note);
 document.getElementById('editionCaption').textContent='0'+(selectedEdition+1)+' / '+e.caption;
}
const editionFonts=Promise.all([document.fonts.load('800 240px AskNav'),document.fonts.load('400 34px AskNav')]).catch(()=>{});
drawEdition();editionFonts.then(drawEdition);
document.querySelectorAll('[data-edition]').forEach(button=>button.addEventListener('click',()=>{
 selectedEdition=Number(button.dataset.edition);document.querySelectorAll('[data-edition]').forEach(b=>b.setAttribute('aria-pressed',b===button?'true':'false'));
 document.getElementById('editionStatus').textContent='';drawEdition();
}));
document.getElementById('editionDownload').addEventListener('click',async()=>{
 await editionFonts;drawEdition();const e=editions[selectedEdition];
 editionCanvas.toBlob(blob=>{if(!blob){document.getElementById('editionStatus').textContent='The download could not be prepared. Please try again.';return;}
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='luay-salha-'+e.slug+'-1440x2560.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
 document.getElementById('editionStatus').textContent='Your wallpaper is ready. Thank you for stopping by.';
 },'image/png');
});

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
