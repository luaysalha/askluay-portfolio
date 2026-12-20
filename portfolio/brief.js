(()=>{
 const el=id=>document.getElementById(id),form=el('request'),service=el('service'),idea=el('idea'),draft=el('draft'),status=el('status');
 const nl=document.documentElement.lang==='nl',query=new URLSearchParams(location.search);
 if([...service.options].some(o=>o.value===query.get('service')))service.value=query.get('service');
 const option=()=>service.selectedOptions[0].textContent;
 function body(){
   return [nl?'Hoi Luay,':'Hi Luay,','',idea.value.trim(),'',option(),el('due').value&&'Deadline — '+el('due').value,el('budget').value.trim()&&'Budget — '+el('budget').value.trim()].join('\n').trim();
 }
 function valid(){
   idea.setCustomValidity(idea.value.trim()?'':(nl?'Vertel kort wat je wilt maken.':'Add a short description of the project.'));
   return form.reportValidity();
 }
 form.oninput=()=>{idea.setCustomValidity('');draft.hidden=true;status.textContent=''};
 form.onsubmit=e=>{
   e.preventDefault();if(!valid())return;
   const subject=(nl?'Projectaanvraag':'Project enquiry')+' — '+option();
   const mail='mailto:luaysalha@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body());
   draft.value=body();draft.hidden=false;
   status.textContent=nl?'Geen mailapp geopend? Kopieer de tekst hieronder.':'No email app? Copy the text below.';
   if(mail.length<1950)location.href=mail;
   else status.textContent=nl?'Kopieer deze langere aanvraag naar je mailapp.':'Copy this longer brief into your email app.';
 };
 el('copy').onclick=async()=>{
   if(!valid())return;
   try{await navigator.clipboard.writeText(body());status.textContent=nl?'Tekst gekopieerd.':'Brief copied.'}
   catch{draft.value=body();draft.hidden=false;draft.select();status.textContent=nl?'Selecteer en kopieer de tekst.':'Select and copy the brief.'}
 };
 form.hidden=false;
})();
