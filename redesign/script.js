const $=s=>document.querySelector(s);
function toggle(open){$('#nav').classList.toggle('open',open);$('.menu').setAttribute('aria-expanded',open);$('.menu').textContent=open?'Close':'Menu'}
$('.menu').onclick=()=>toggle(!$('#nav').classList.contains('open'));
$('#nav').onclick=()=>toggle(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)});
