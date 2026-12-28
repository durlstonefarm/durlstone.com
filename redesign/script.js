const $=s=>document.querySelector(s);
function toggle(open){$('#nav').classList.toggle('open',open);$('.menu').setAttribute('aria-expanded',open);$('.menu').setAttribute('aria-label',open?'Close menu':'Open menu')}
$('.menu').onclick=()=>toggle(!$('#nav').classList.contains('open'));
$('#nav').onclick=()=>toggle(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)});

const slides = $('.slides')
if (slides) {
  const orchard = $('.orchard')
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
    orchard.querySelector(".plate span").textContent = index ? "02" : "01"
    orchard.querySelector(".caption").textContent = index ? "Blueberry rows at dusk" : "Citrus from above"
    orchard.querySelectorAll("img").forEach((img,i) => img.setAttribute("aria-hidden", i !== index))
    ;[berries,tango].forEach((button,i) => button.setAttribute('aria-pressed', i === index))
    schedule()
  }
  berries.onclick = () => show(0)
  tango.onclick = () => show(1)
  playback.onclick = () => { paused = !paused; schedule() }
  motion.onchange = () => { paused = motion.matches; schedule() }
  document.addEventListener('visibilitychange', schedule)
  Promise.all([...orchard.querySelectorAll('img')].map(image=>image.decode())).then(() => { slides.hidden = false; schedule() }).catch(() => {})
}
