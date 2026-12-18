const plan={"base": [60, 90, 120, 150], "per": [20, 30, 40, 50], "total": 420, "title": "420 samples over four Fridays", "options": [{"question": "Which Friday does the fourth café start?"}, {"first": 1, "extra": [20, 30, 40, 50], "weekly": [80, 120, 160, 200], "total": 560, "added": 140}, {"first": 2, "extra": [0, 30, 40, 50], "weekly": [60, 120, 160, 200], "total": 540, "added": 120}, {"first": 3, "extra": [0, 0, 40, 50], "weekly": [60, 90, 160, 200], "total": 510, "added": 90}, {"first": 4, "extra": [0, 0, 0, 50], "weekly": [60, 90, 120, 200], "total": 470, "added": 50}]}

const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const scenes=all('main section'),reduce=matchMedia('(prefers-reduced-motion: reduce)')
let page=0,choice=0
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
function advance(d){if(page===4&&d>0){pick(0);choose(0);go(0)}else go(page+d)}
function go(n){
 if(n<0||n>4)return
 if(n===4 && !choice){if(page!==3)go(3);$('#clue').textContent='Select a Friday first so the order includes the fourth café.';$('.choices button').focus();return}
 page=n;document.querySelector("#forward").disabled=n===3&&!choice;document.body.dataset.scene=n
 scenes.forEach((s,i)=>s.hidden=n!==i)
 all('.steps nav button').forEach((b,i)=>{if(i===n)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')})
 $('#progress b').textContent='0'+(n+1);$('#progress i').style.width=(n+1)*20+'%'
 $('#back').hidden=n===0;$('#forward').textContent=n===4?'Restart':'Next'
 if(!reduce.matches)scenes[n].animate([{opacity:.15,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:380,easing:'cubic-bezier(.15,.8,.25,1)'})
 if(n===3)requestAnimationFrame(draw)
 if(n===4)renderOrder()
 window.scrollTo(0,0);scenes[n].querySelector('h1,h2').focus({preventScroll:true})
}
all('[data-go]').forEach(b=>b.onclick=()=>go(+b.dataset.go))
$('#back').onclick=()=>advance(-1)
$('#forward').onclick=()=>advance(1)
const dialog=$('#player'),film=$('video')
$('#watch').onclick=()=>{dialog.showModal();film.currentTime=0;film.play().catch(()=>{})}
$('#close').onclick=()=>dialog.close();dialog.onclose=()=>film.pause()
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
  if(e.target.closest('.choices')){let i=(all('.choices button').indexOf(e.target)+4+dir)%4;choose(i+1);all('.choices button')[i].focus();return}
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
$('.choices').innerHTML=plan.per.map((v,i)=>'<button aria-pressed="false">Friday '+(i+1)+'</button>').join('')
$('#plot').innerHTML=plan.base.map((v,i)=>'<div class="column"><div class="bar" style="--base:'+v/2+'%"><span></span><i></i></div><small>Fri '+(i+1)+'</small></div>').join('')
function choose(n){
 choice=n;all('.choices button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n-1)))
 $('#reset').hidden=!n;$('#confirm').disabled=!n
 $('#clue').textContent=!n?'The original plan stays in place until you pick a date.':n===1?'All four cafés take part from the start. Add 140 samples.':'Add '+plan.options[n].added+' samples for the new café. That’s '+(560-plan.options[n].total)+' fewer than if it joined on Friday 1.'
 $('#forward').disabled=page===3&&!n
 draw()
}
function draw(){
 const p=plan.options[choice],weekly=choice?p.weekly:plan.base
 $('#chart-caption').textContent=choice?'New café starts on Friday '+choice:'Original plan'
 $('#count').textContent=choice?p.total:plan.total
 $('#plot').setAttribute('aria-label',weekly.map((v,i)=>'Friday '+(i+1)+', '+v+' samples').join('. '))
 all('.bar').forEach((bar,i)=>{bar.style.setProperty('--pct',choice?p.extra[i]/weekly[i]:0);bar.style.setProperty('--more',((choice?p.extra[i]:0)/2)+'%');bar.querySelector('span').textContent=weekly[i];bar.querySelector('i').textContent=choice&&p.extra[i]?'+'+p.extra[i]:''})
}
all('.choices button').forEach((b,i)=>b.onclick=()=>choose(i+1))
$('#reset').onclick=()=>choose(0)
function renderOrder(){
 let p=plan.options[choice]
 $('#litres').textContent=p.total/20
 $('#reason').textContent=p.total+' samples at 50 ml each. The fourth café starts on Friday '+choice+'.'
 let row=(a,b,c,d)=>'<tr><th scope="row">'+a+'</th><td>'+b+'</td><td>'+c+'</td><td>'+d+'</td></tr>'
 $('tbody').innerHTML=plan.base.map((v,i)=>row('Friday '+(i+1),v,p.extra[i],p.weekly[i])).join('')
 $('tfoot').innerHTML=row('Total',plan.total,p.added,p.total)
 $('#explain').textContent=choice===1?'All four cafés follow the same schedule. Serve chilled, without ice.':(560-p.total)+' fewer samples than a Friday 1 start. That’s '+(560-p.total)/20+' litres less to pour.'
}
$('#print').onclick=()=>window.print()
$('#save').onclick=()=>{
 let a=document.createElement('a'),p=plan.options[choice]
 a.href='data:text/csv;charset=utf-8,'+encodeURIComponent('Tasting day,Samples\r\n'+p.weekly.map((v,i)=>'Friday '+(i+1)+','+v).join('\r\n'))
 a.download='Naranj-Friday-'+choice+'-'+p.total+'-samples.csv';document.body.appendChild(a);a.click();a.remove()
}
choose(0);$('#back').hidden=true
