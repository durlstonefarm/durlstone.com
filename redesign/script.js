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
    orchard.querySelector(".plate span").textContent = index ? "02" : "01"
    orchard.querySelector(".caption").textContent = index ? "Blueberry rows at dusk" : "Citrus from above"
    orchard.querySelectorAll("img").forEach((img,i) => img.setAttribute("aria-hidden", i !== index))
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

const root = document.documentElement
const choices = document.querySelectorAll('.looks button')
const orchard = document.querySelector('.orchard')
function applyLook(look) {
  root.classList.toggle('classic', look === 'classic')
  choices.forEach(b => b.setAttribute('aria-pressed', b.dataset.look === look))
  if (orchard) {
    const classic=look==='classic'
    slides.setAttribute('aria-label',classic?'Estate landscapes':'Fruit photographs')
    const labels=classic?['Show citrus from above','Show blueberry rows at dusk']:['Show blueberries','Show Tango mandarins']
    slides.querySelectorAll('[aria-pressed]').forEach((button,i)=>button.setAttribute('aria-label',labels[i]))
  }
  if (orchard && look === 'classic') {
    orchard.querySelectorAll('[data-src]').forEach(img => {
      img.src = img.dataset.src
      delete img.dataset.src
    })
  }
}
applyLook(root.classList.contains('classic') ? 'classic' : 'fresh')
choices.forEach(button => button.onclick = () => {
  const look = button.dataset.look
  const startAtTop = window.scrollY === 0
  applyLook(look)
  toggle(false)
  if (startAtTop) window.scrollTo({top:0,behavior:"instant"})
  try {
    localStorage.setItem('durlstone-look',look)
    const url = new URL(location.href)
    url.searchParams.delete('look')
    history.replaceState(null,'',url)
  } catch {}
})
