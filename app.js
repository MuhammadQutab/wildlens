const $=s=>document.querySelector(s),isScan=!!$('#drop')
const icons={
paw:'<g fill="currentColor" stroke="none"><ellipse cx="4" cy="10" rx="2.6" ry="3.5" transform="rotate(-25 4 10)"/><ellipse cx="9" cy="5" rx="2.6" ry="3.7"/><ellipse cx="15.6" cy="5" rx="2.6" ry="3.7"/><ellipse cx="20" cy="10" rx="2.6" ry="3.5" transform="rotate(25 20 10)"/><path d="M5 16Q12 4 19 16C23 23 17 23 13 21Q12 20.5 11 21C5 24 1 21 5 16"/></g>',
scan:'<path d="M3 8V5Q3 3 5 3H8M16 3H19Q21 3 21 5V8M21 16V19Q21 21 19 21H16M8 21H5Q3 21 3 19V16"/><circle cx="12" cy="12" r="4"/>',
camera:'<path d="M3 7H7L9 4H15L17 7H21V20H3Z"/><circle cx="12" cy="13" r="4"/>',
compass:'<circle cx="12" cy="12" r="10"/><path d="M16.5 7.5L14 14L7.5 16.5L10 10Z"/>',
pause:'<path stroke-width="3" d="M9 6V18M15 6V18"/>',play:'<path d="M7 5L18 12L7 19Z"/>',menu:'<path d="M3 6H21M3 12H21M3 18H21"/>',
flip:'<path d="M3 11A9 9 0 0 1 19 6L21 9M21 4V9H16M21 13A9 9 0 0 1 5 18L3 15M3 20V15H8"/>',
plug:'<path d="M10 14L14 10M8 11L5 14A4 4 0 1 0 11 20L14 17M16 13L19 10A4 4 0 1 0 13 4L10 7"/>'}
const svg=k=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+icons[k]+'</svg>',icon=k=>'<i>'+svg(k)+'</i>'
const logo='<a class="logo" href="index.html">'+icon('paw')+'WildLens</a>'
$('header').innerHTML=logo+'<nav><a '+(!isScan?'class="active"':'')+' href="index.html">Home</a><a href="index.html#guide">Field guide</a><a href="index.html#how">How it works</a></nav><a class="btn" href="scan.html">'+icon('camera')+' Photo scanner</a><button id="menu" aria-label="Toggle navigation">'+icon('menu')+'</button>'
$('footer').innerHTML=logo+'<a href="index.html#guide">Field guide</a>'
$('#menu').onclick=()=>$('nav').classList.toggle('open')
$('nav').onclick=()=>$('nav').classList.remove('open')
document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=svg(i.dataset.icon))
const animals=[['Pets','Golden retriever','A dog’s nose print has its own pattern of ridges. Try a clear portrait with the ears and muzzle in view.'],['Birds','Toucan','That colourful bill helps a toucan release heat. Try a side view that shows the entire bill.'],['Ocean animals','Dolphin','Dolphins breathe air through a blowhole. A photo above the waves gives the scanner a clearer view.'],['Other','Chameleon','Chameleons can move their eyes independently. This is a useful test for false matches. The model can mistake it for an ocean animal.']]
if(!isScan){
 if(sessionStorage.intro || location.hash)$('#intro').remove()
 else {sessionStorage.intro=1;$('.tracks').innerHTML=Array.from({length:7},(_,i)=>'<i style="animation-delay:'+i*.13+'s">'+svg('paw')+'</i>').join('')}
 for(let i=0;i<23;i++)$('.sparks').insertAdjacentHTML('beforeend','<b style="left:'+Math.random()*100+'%;top:'+Math.random()*100+'%;animation-delay:-'+Math.random()*6+'s"></b>')
 $('.ticker').innerHTML=('<div>'+animals.map(x=>icon('paw')+x[1]).join('')+'</div>').repeat(4)
 $('#pause').onclick=()=>{let stop=document.body.classList.toggle('still');$('#pause').innerHTML=icon(stop?'play':'pause');$('#pause').ariaLabel=stop?'Resume motion':'Pause motion'}
 let pos=0
 function draw(){
 $('#cards').innerHTML=animals.map((_,j)=>{const n=(j+pos)%4,[group,name,fact]=animals[n];return '<div class="card"><div class="inner"><button class="face" style="--pic:url(animal'+n+'.webp)" aria-label="Flip '+name+'">'+icon('flip')+group+'<b>'+name+'</b></button><div class="face back" inert><b>'+name+'</b>'+fact+'<a href="scan.html?sample='+n+'">Scan this image</a><button>Flip back</button></div></div></div>'}).join('')
 document.querySelectorAll('.card').forEach(c=>c.querySelectorAll('button').forEach(b=>b.onclick=()=>{const on=c.classList.toggle('flip');c.querySelector('.back').inert=!on;c.querySelector('button').inert=on;c.querySelector(on?'.back a':'button').focus({preventScroll:true})}))
 }
 $('#prev').onclick=()=>{pos=(pos+3)%4;draw()};$('#next').onclick=()=>{pos=(pos+1)%4;draw()};draw()
}else{
 let url=localStorage.getItem('wildlensWebhook')||'',file,objectURL,busy=false
 const status=t=>$('#status').textContent=t
 function update(){$('#connect span').textContent=url?'Webhook settings':'Connect n8n';$('#endpoint').value=url;$('#forget').hidden=!url;$('#question').hidden=!url;$('label[for=question]').hidden=!url;$('#privacy').textContent=url?'The configured n8n workflow receives your photo and question.':'Scans run on Vercel. Photos are not saved by the model. Connect n8n for optional Gemini answers.'}
 update()
 $('#connect').onclick=()=>{update();$('#settings').showModal()}
 $('#close').onclick=()=>$('#settings').close()
 $('#endpoint').oninput=e=>e.target.setCustomValidity('')
 $('#urlform').onsubmit=e=>{e.preventDefault();const el=$('#endpoint'),u=new URL(el.value);if(u.protocol!=='https:'||!u.pathname.includes('/webhook/')||u.username||u.password||u.search||u.hash){el.setCustomValidity('Use a production HTTPS URL containing /webhook/ without credentials or query parameters.');return el.reportValidity()}url=u.href;localStorage.setItem('wildlensWebhook',url);update();$('#settings').close();status('URL saved. Scan a photo to test it.')}
 $('#forget').onclick=()=>{url='';localStorage.removeItem('wildlensWebhook');update();$('#settings').close();status('Disconnected.')}
 function pick(f){if(busy)return;status('');$('#result').hidden=true;$('#analyze').hidden=false
 if(objectURL)URL.revokeObjectURL(objectURL);file=null;$('#photo').hidden=true;$('#clear').hidden=true;$('#file').value=''
 if(!f)return
 if(!['image/jpeg','image/webp','image/png'].includes(f.type)||f.size>10485760||!f.size)return status('Choose a JPG, PNG or WebP up to 10 MB.')
 file=f;objectURL=URL.createObjectURL(f);$('#photo').src=objectURL;$('#photo').hidden=false;$('#clear').hidden=false}
 $('#photo').onerror=()=>{pick();status('This image could not be opened.')}
 $('#file').onchange=e=>pick(e.target.files[0]);$('#clear').onclick=()=>pick()
 $('#drop').ondragover=e=>{e.preventDefault();$('#drop').classList.add('over')};$('#drop').ondragleave=()=>$('#drop').classList.remove('over')
 $('#drop').ondrop=e=>{e.preventDefault();$('#drop').classList.remove('over');pick(e.dataTransfer.files[0])}
 async function sample(n){try{let blob=await(await fetch('animal'+n+'.webp')).blob();pick(new File([blob],'sample.webp',{type:'image/webp'}))}catch{status('Could not load sample. Choose another photo.')}}
 animals.forEach((a,i)=>{const b=document.createElement('button');b.innerHTML='<img src="animal'+i+'.webp" alt="Use '+a[1]+'">';b.onclick=()=>sample(i);$('#samples').append(b)})
 const n=new URLSearchParams(location.search).get('sample');if(n!==null&&/^[0-3]$/.test(n))sample(Number(n))
 $('#again').onclick=()=>{pick();$('#question').value=''}
 $('#analyze').onsubmit=async e=>{e.preventDefault();if(busy)return;if(!file)return status('Choose a photo or sample first.');
 const data=new FormData()
 const input=file
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),115000)
 busy=true;status('Checking your photo…');document.querySelectorAll('button,textarea,input').forEach(x=>x.disabled=true)
 try{
 let photo=input
 if(input.size>4*1024*1024){
  try{
   const bitmap=await createImageBitmap(input)
   const canvas=document.createElement('canvas')
   const scale=Math.min(1,2048/Math.max(bitmap.width,bitmap.height))
   canvas.width=Math.max(1,Math.round(bitmap.width*scale))
   canvas.height=Math.max(1,Math.round(bitmap.height*scale))
   const ctx=canvas.getContext('2d')
   ctx.drawImage(bitmap,0,0,canvas.width,canvas.height)
   bitmap.close()
   photo=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',0.89))
   if(!photo||photo.size>4*1024*1024)throw Error()
  }catch{status('Please choose a smaller photo under 4 MB.');return}
 }
 data.append(url?'data':'file',photo,photo===input?input.name:'photo.jpg')
 if(url)data.append('question',$('#question').value)
 const r=await fetch(url||(location.hostname==='muhammadqutab.github.io'?'https://wildlens-model-qutab.vercel.app/predict':'/predict'),{method:'POST',body:data,signal:ctrl.signal,credentials:'omit',redirect:'error'});if(!r.ok){status('Request failed (HTTP '+r.status+'). '+(r.status===413?'Try a smaller image.':url?'Check the published webhook.':'Try again when the service is ready.'));return}
 let v=await r.json();if(Array.isArray(v))v=v[0]
 if(!url && typeof v?.confidence==='number' && v.category){
 const msg = v.category==='Other'?'No confident match for pets, birds or ocean animals. Connect n8n for Gemini analysis.':'Confidence '+(v.confidence*100).toFixed(1)+'%.'
 v={source:'MobileNetV3',title:v.category.replace('_',' '),message:msg}
 }
 if(!v?.source && v?.message){status(v.message);return}
 if(!['Gemini','MobileNetV3'].includes(v?.source)||!v.message)throw Error()
 $('#source').textContent=v.source;$('#category').textContent=v.title;$('#answer').textContent=v.message;$('#analyze').hidden=true;$('#result').hidden=false;status('')
 }catch{status(!url?'Could not reach the Vercel model. Please retry.':'No prediction received. Check the n8n production URL, MCP credentials, Vercel API and Gemini quota. Then retry.')}
 finally{clearTimeout(timer);busy=false;document.querySelectorAll('button,textarea,input').forEach(x=>x.disabled=false)}
 }
}
