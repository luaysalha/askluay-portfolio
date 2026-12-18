const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const scenes=all('main section'),reduce=matchMedia('(prefers-reduced-motion: reduce)')
let page=0
const dir='../assets/naranj/'
const slides=[
['Café tasting plan','Three cafés in The Hague will serve free samples of our bitter orange soda on four Fridays in June.','Look closely at the orange on the can. I brought the Damascus skyline out onto the cover and set the type at an angle, like an old fruit crate label.'],
['A 50 ml pour','Chill the cans before service. Pour 50 ml into each glass and serve it without ice.','The café team can spot the pour size from across the room. A sprig of orange blossom from the label hangs over the photo.'],
['420 samples over four Fridays','Each café starts with 20 samples and adds 10 each Friday. All three cafés follow the same schedule.','I charted the totals for all three cafés. In PowerPoint, select the chart and choose Edit Data to change the figures. Edit the totals on the left separately.'],
['Would you order a full can?','If at least 60% say yes, offer the cafés a four-week trial.','I set “Would you order” in Futura PT and “a full can?” in Bennet Banner. The lettering stays fixed. The team can edit the 60% target.']
]
let idx=0
const viewer=$('#viewer'),big=$('#large'),thumbs=$('.thumbs')
function pick(i){
 idx=(i+4)%4
 const [title,quote,edit]=slides[idx]
 $('#quote').textContent='“'+quote+'”'
 $('#editline').textContent=edit
 $('#slideimg').src=dir+'slide-'+(idx+1)+'.jpg?v=3'
 $('#slideimg').alt='Slide '+(idx+1)+' of 4. '+title
 all('.thumbs button').forEach((el,k)=>el.setAttribute('aria-pressed',String(k===idx)))
 if(viewer.open&&viewer.dataset.kind==='slide')preview('slide')
 if(!reduce.matches)$('#slideimg').animate([{opacity:.55},{opacity:1}],{duration:280})
}
slides.forEach(([title],i)=>{
 const btn=document.createElement('button')
 btn.innerHTML='<img src="'+dir+'slide-'+(i+1)+'.jpg?v=3" alt="">'
 btn.setAttribute('aria-label','Slide '+(i+1)+'. '+title);btn.onclick=()=>pick(i);thumbs.appendChild(btn)
})
function preview(kind){
 const isWord=kind==='word'
 viewer.dataset.kind=kind
 $('#flip').hidden=isWord
 $('#flip span').textContent=(idx+1)+' / 4'
 const name=isWord?'Naranj-Brief.docx':'Naranj-Tasting-Plan.pptx'
 $('#download').href=dir+name+(isWord?'':'?v=3');$('#download').textContent=isWord?'Download Word':'Download PowerPoint'
 big.src=isWord?dir+'word-page.png':$('#slideimg').src
 big.alt=isWord?'Naranj tasting plan. Three cafés, four Fridays, 20, 30, 40 and 50 samples per café. 420 samples of 50 ml in total.':$('#slideimg').alt
 if(!viewer.open)viewer.showModal()
 $('.canvas').scrollTop=0
}
all('[data-preview]').forEach(b=>b.onclick=()=>preview(b.dataset.preview))
$('#prevSlide').onclick=()=>pick(idx-1);$('#nextSlide').onclick=()=>pick(idx+1)
$('#exit').onclick=()=>viewer.close()
viewer.onclick=e=>{if(e.target===viewer)viewer.close()}
pick(0)
function advance(d){if(page===scenes.length-1&&d>0){pick(0);go(0)}else go(page+d)}
function go(n){
 if(n<0||n>=scenes.length)return
 page=n;document.body.dataset.scene=n
 scenes.forEach((s,i)=>s.hidden=n!==i)
 all('.steps nav button').forEach((b,i)=>{if(i===n)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')})
 $('#progress b').textContent='0'+(n+1);$('#progress i').style.width=(n+1)*100/scenes.length+'%'
 $('#back').hidden=n===0;$('#forward').textContent=n===scenes.length-1?'Restart':'Next'
 if(!reduce.matches)scenes[n].animate([{opacity:.15,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:380,easing:'cubic-bezier(.15,.8,.25,1)'})
 window.scrollTo(0,0);scenes[n].querySelector('h1,h2').focus({preventScroll:true})
}
all('[data-go]').forEach(b=>b.onclick=()=>go(+b.dataset.go))
$('#back').onclick=()=>advance(-1)
$('#forward').onclick=()=>advance(1)
const dialog=$('#player'),film=$('video')
const films={
 ad:{file:'The-Rope.mp4',title:'The Rope',next:'Behind the scenes →'},
 bts:{file:'Behind-the-Shot.mp4',title:'Behind the Shot',next:'Watch the ad →'}
}
function watch(key){
 const item=films[key]
 $('#film-title').textContent=item.title
 const toggle=$('#switch-film')
 toggle.textContent=item.next
 toggle.onclick=()=>watch(key==='ad'?'bts':'ad')
 film.src=dir+item.file
 if(!dialog.open)dialog.showModal()
 film.play().catch(()=>{ /* Native controls remain available for manual playback. */ })
}
all('[data-film]').forEach(button=>button.onclick=()=>watch(button.dataset.film))
$('#close').onclick=()=>dialog.close()
dialog.onclose=()=>{film.pause();film.removeAttribute('src');film.load()}
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
const full=$('#full')
if(!document.documentElement.requestFullscreen)full.hidden=true
full.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{full.hidden=true}}
document.onfullscreenchange=()=>full.setAttribute('aria-label',document.fullscreenElement?'Exit fullscreen':'Enter fullscreen')
document.addEventListener('keydown',e=>{
 if(viewer.open){
  if(viewer.dataset.kind==='slide'&&['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();pick(idx+(e.key==='ArrowRight'?1:-1))}
  return
 }
 if(dialog.open||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  e.preventDefault();let dir=e.key==='ArrowRight'?1:-1
  if(e.target.closest('.thumbs')){pick(idx+dir);thumbs.children[idx].focus();return}
  advance(dir)
 }
})
const frames=[],can=$('#can'),area=$('.product')
let warm=false,current=10,aim=10,raf=0
function warmup(){
 if(warm)return;warm=true
 for(let i=0;i<21;i++){let frame=new Image();frames[i]=frame;frame.onload=step;frame.src=dir+'art/'+i+'.webp'}
}
function step(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;if(aim===current)return;let next=current+Math.sign(aim-current);if(!frames[next]?.naturalWidth)return;current=next;can.src=frames[next].src;step()})}
function turn(e){
 if(reduce.matches)return;warmup()
 let box=area.getBoundingClientRect(),r=Math.max(-1,Math.min(1,2*(e.clientX-box.left)/box.width-1))
 aim=10+Math.round(r*10);area.style.setProperty('--tilt',(12+r*6)+'deg');step()
}
function rest(){aim=10;area.style.setProperty('--tilt','12deg');step()}
area.onpointermove=turn;area.onpointerdown=turn;area.onpointerleave=rest;area.onpointerup=e=>{if(e.pointerType==='touch')rest()};area.onpointercancel=rest
$('#back').hidden=true
