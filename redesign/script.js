const $=s=>document.querySelector(s);
function toggle(open){$('#nav').classList.toggle('open',open);$('.menu').setAttribute('aria-expanded',open);$('.menu').textContent=open?'Close':'Menu'}
$('.menu').onclick=()=>toggle(!$('#nav').classList.contains('open'));
$('#nav').onclick=()=>toggle(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)});

const slides = $('.slides')
if (slides) {
  const fruit = [...document.querySelectorAll('.photos img')]
  const [berries, tango, playback] = slides.querySelectorAll('button')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let paused = motion.matches
  let current = 0
  let timer
  function schedule() {
    clearTimeout(timer)
    playback.classList.toggle('paused', paused)
    playback.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow')
    if (!paused && !document.hidden) timer = setTimeout(() => show(1 - current), 6000)
  }
  function show(index) {
    current = index
    fruit[1].classList.toggle('on', index === 1)
    fruit.forEach((image,i) => image.setAttribute('aria-hidden', i !== index))
    ;[berries,tango].forEach((button,i) => button.setAttribute('aria-pressed', i === index))
    schedule()
  }
  berries.onclick = () => show(0)
  tango.onclick = () => show(1)
  playback.onclick = () => { paused = !paused; schedule() }
  motion.onchange = () => { paused = motion.matches; schedule() }
  document.addEventListener('visibilitychange', schedule)
  fruit[1].decode().then(() => { slides.hidden = false; schedule() }).catch(() => {})
}
