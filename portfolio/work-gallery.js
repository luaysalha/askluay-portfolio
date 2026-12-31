// Shared by the homepage archive and the Studio project selector.
window.askWork = (() => {
 // Title, discipline, preview text, layout, optional asset and video.
 const projects = {
   "albina": ["Albina Snacks", "Packaging design & 3D", "Rotate the four KingPop tubes and explore the original print artwork.", "still", "albina/kingpop-cover.webp"],
   "naranj": ["Naranj", "Campaign film, VFX & PowerPoint", "It takes a whole street in Damascus to open this can. Watch the ad, see how I made the shot and explore the tasting deck.", "still", "naranj/rope-cover.jpg"],
   "one-last-thing": ["One last thing", "3D animation & interaction", "My coffee cup had one last request for this mouse. You get to try it.", "mouse"],
   "the-madness-of-aleppo": ["The Madness of Aleppo", "Documentary editing support", "I helped prepare and cut hundreds of hours of footage for Lina Sanjab’s documentary.", "aleppo"],
   "the-agency-b-o-s-s": ["The Agency B.O.S.S.", "AI & conversation design", "I built an assistant for SuperRebel that asks the questions missing from a brief.", "boss"],
   "the-best-social-awards": ["The Best Social Awards", "Website & event design", "I led the design of the website and event experience for The Best Social Awards.", "award"],
   "she-matters-urda-new-beginnings": ["She Matters × URDA", "Documentary", "Rawda’s story of finding work in the Netherlands.", "she"],
   "khayarat": ["Khayarat · خيارات", "Short film & direction", "A conversation at the wrong moment. My short film in Arabic, with English subtitles.", "khay"],
   "the-best-social-media-nl": ["The Best Social Media NL", "Visual identity & Figma", "Five people making posts. One Figma system to keep the feed together.", "feed", "tbsm-feed"],
   "this-morning-the-syrian-beekeeper": ["This Morning: the Syrian beekeeper", "Field reporting · Al Jazeera", "A Syrian beekeeper in the Netherlands, filmed for Al Jazeera’s This Morning.", "still"],
   "hr-more-brand-identity": ["HR&MORE brand identity", "Brand identity", "I built the HR&MORE identity around the line “Recreate yourself.”", "mark", "HR%20and%20More.jpeg"],
   "postnl": ["PostNL", "TikTok concepts & editing", "I helped come up with the ideas and cut the videos for PostNL’s TikTok feed.", "feed", "postnl-tiktok"],
   "vgp-rewe": ["VGP × REWE", "AI animation", "I animated the opening of SuperRebel’s film for VGP and REWE.", "still", "home/work/vgp-rewe.webp"],
   "dido-wiegert-cinematic-light": ["Dido Wiegert: cinematic light", "Short portrait", "A few minutes with Dido Wiegert, the man behind the light.", "still"],
   "vue-cinemas-nl": ["Vue Cinemas NL", "Social video production", "Cinema on a phone screen. Short videos for Vue Cinemas in the Netherlands.", "feed", "vue-tiktok"],
   "urda-logo-animation": ["URDA logo animation", "Motion design", "A short flight for the bird in URDA’s logo.", "mark", "urda-bird-poster.jpg", "urda-bird-animation.mp4"],
   "morning-show-series": ["Morning Show series", "Television series", "Short stories about everyday life in the Netherlands, made for morning TV.", "still"],
   "cvc-charity-syria": ["CVC Charity Syria", "Website design", "A website for CVC Charity’s work in Syria.", "mark", "cvc-logo-02.png.jpg"],
   "social-first-campaign": ["Social-first campaign", "Concept & campaign rollout", "From the first idea at SuperRebel to all the different cuts for social.", "still", "previews/Hero.jpg", "previews/Hero.mp4"],
   "180-agency-logos": ["180 Agency logos", "Logo design & animation", "Four takes on the same number. I designed each mark around the way it moves.", "mark", "previews/04.jpg", "previews/04.mp4"],
   "syrian-refugee-stories": ["Syrian refugee stories", "Short documentaries · Al Jazeera", "A series of short films for Al Jazeera about Syrian refugees.", "still", "home/studio-reel.jpg"],
   "hr-more-type-system": ["HR&MORE type system", "Typography & patterns", "How the type and patterns fit together across the HR&MORE identity.", "still", "HR%20and%20More%2001.jpg"],
   "disney-nl": ["Disney+ NL", "Short-form social video", "Disney+ in the Dutch feed, made at The Best Social Studio.", "stream", "580c5c07976768c5b4dd17253c73036b~tplv-tiktokx-cropcenter-1080-1080.jpeg"],
   "this-morning-festival-days": ["This Morning: festival days", "Field reporting · Al Jazeera", "A day at a Dutch festival, filmed for Al Jazeera’s This Morning.", "still"],
   "wordpress-site-build": ["WordPress site build", "WordPress development", "I built CVC Charity’s site so the team could keep it up to date themselves.", "browser", "cvc-logo-02.png.jpg"],
   "storytelling-reel": ["Storytelling reel", "Film editing", "Documentaries, campaigns and social videos, all in one cut.", "still", "previews/reel-web.jpg", "previews/reel-web.mp4"]
 };
 const artwork = {
   mouse: `<span class="art mouse"><span class="request">Can it wear<br>a hat?</span><img class="cup" alt="" src="studio-coffee.svg"><span class="mouseBody"><img alt="" src="assets/one-last-thing/mouse.webp"><img class="cap" alt="" src="assets/one-last-thing/hat.webp"></span></span>`,
   aleppo: `<span class="art aleppo"><svg class="city" viewBox="0 0 900 580" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#12272f"/><stop offset=".62" stop-color="#846c5b"/><stop offset=".91" stop-color="#db9254"/></linearGradient><radialGradient id="halo"><stop stop-color="#f9aa51" stop-opacity=".85"/><stop offset="1" stop-color="#fe9426" stop-opacity="0"/></radialGradient>
<filter id="grain"><feTurbulence baseFrequency=".57" numOctaves="3" stitchTiles="stitch"/></filter>
<pattern id="window" x="0" y="0" width="46" height="46" patternUnits="userSpaceOnUse"><rect width="22" height="27" x="9" y="6" fill="#060d12"/></pattern></defs>
<path d="M0 0H900V580H0Z" fill="url(#sky)"/>
<path d="M0 316h72v-30h61v32h64v-28h29v19h61v-18h47v-11h54v-12h44v8h33v25h54v18h87v-13h34v-25h110v41h150v258H0Z" fill="#534e47"/>
<path d="M202 305v-44h11v-13h-4v-5h5v-36l5-25 5 25v36h5v5h-4v13h9v44Z" fill="#534e47"/>
<path d="M0 244h120v34h34v60h127v-12h57v53h175v-43h97v19h52v-72h28v-60h125v33h85v324H0Z" fill="#2a3333"/>
<path d="M0 415V308h154v97h99v13h90v-69h88v-14h125v-40h94v121h67v-69h183v233H0Z" fill="#172329"/>
<path d="M0 333h138v200H0zm356 28h280v188H356zm370-4h167v210H726z" fill="url(#window)" opacity=".55"/>
<path d="M0 390h75v-19h16v16h84v52h99v25h122v-10h48v43h169v-23h69V365h78v-83h140v298H0Z" fill="#0b171b"/>
<path d="M530 328v-47m-24 18h57m-44-13h22M119 373v-97m-34 25h75m-58-15h36m609 97v-91m-32 19h68" stroke="#101c21" stroke-width="4"/>
<path d="M0 104Q125 232 219 233M0 140Q130 226 219 233M900 110Q833 233 747 314Q520 410 120 300M900 147Q840 229 747 314" fill="none" stroke="#192224" stroke-width="2.5"/>
<g class="lit"><ellipse cx="573" cy="388" rx="91" ry="81" fill="url(#halo)"/><rect x="559" y="372" width="29" height="35" fill="#ffde88"/><path d="M573 372v35m-14-25h29" stroke="#ae5925" stroke-width="3"/></g>
<rect width="100%" height="100%" filter="url(#grain)" opacity=".16" style="mix-blend-mode:screen"/></svg>
<span class="arabic" lang="ar">مجانين حلب</span></span>`,
   boss: `<span class="art boss"><span class="bubble q">We need<br>a campaign.</span><span class="dots"><i></i><i></i><i></i></span><span class="bubble r">Who should<br>see it first?</span></span>`
 };
 const clips = {
   khay: ['home/khayarat-frame.jpg','home/khayarat-excerpt.mp4'],
   award: ['home/awards-stage.jpg']
 };
 const motion = matchMedia('(prefers-reduced-motion: no-preference)');
 const watch = 'IntersectionObserver' in window ? new IntersectionObserver(entries=>{
   for (const {target, isIntersecting} of entries) {
     if (!isIntersecting) target.pause();
     else if (target.closest('.animate,:focus-visible,.work-card:hover')) play(target);
   }
 }) : null;
 function play(video) {
   if (!motion.matches || navigator.connection?.saveData) return;
   video.muted=true;
   video.play().catch(()=>{});
 }
 function removePreview(card) {
   const video=card.querySelector('video');
   if(video){watch?.unobserve(video);video.pause()}
 }
 function render(slug, link=document.createElement('a'), large=false) {
   const [title,sub,story,layout,source,movie]=projects[slug];
   const [src,clip]=clips[layout]||[source||'cases/'+slug+'.webp',movie];
   link.className=large?'work-card animate':'work-card';
   link.href='projects/'+slug+'.html';
   const art=document.createElement('span');
   if (Object.hasOwn(artwork,layout)) {
     art.innerHTML=artwork[layout];
     link.replaceChildren(art.firstElementChild);
   } else {
     art.className='art '+layout;
     art.dataset.slug=slug;
     for (const i of layout==='feed'?[1,2,3]:[0]) {
       const image=new Image();
       image.className='photo';
       image.alt=slug==='albina'?'Four KingPop tubes in purple, gold, blue and orange':'';
       image.loading=large?'eager':'lazy';
       image.src='assets/'+(i?src+'-'+i+'.jpg':src);
       art.append(image);
     }
     if (clip) {
       const video=document.createElement('video');
       video.playsInline=video.loop=video.muted=true;
       video.preload='none';
       video.src='assets/'+clip;
       video.onplaying=()=>video.classList.add('playing');
       video.onpause=()=>video.classList.remove('playing');
       art.append(video);
       watch?.observe(video);
       if (!large) {
         link.onpointerenter=e=>{if(e.pointerType==='mouse')play(video)};
         link.onfocus=()=>play(video);
         link.onpointerleave=link.onblur=()=>video.pause();
       }
     }
     link.replaceChildren(art);
   }
   link.firstElementChild.setAttribute('aria-hidden','true');
   const label=document.createElement('span'), h=document.createElement('h3'), arrow=document.createElement('span');
   h.className='meta';
   h.textContent=title;
   arrow.className='go';
   arrow.setAttribute('aria-hidden','true');
   arrow.textContent='↗';
   h.append(arrow);
   label.className='sub';
   label.textContent=large?story:sub;
   link.append(h,label);
   return link;
 }
 for (const a of document.querySelectorAll('.archive-grid a')) {
   const slug=a.getAttribute('href').split('/').pop().replace('.html','');
   if(projects[slug])render(slug,a);
 }
 return {projects,render,removePreview};
})();
