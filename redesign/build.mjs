import fs from 'node:fs'
const credits=[["https://www.pexels.com/photo/closeup-photography-blueberry-fruits-1395958/","Lisa Fotios","Blueberry close-up"],["https://plantsexpress.com/products/tango-mandarin-tree","Plants Express","Tango mandarins on the tree"],["https://www.pexels.com/photo/aerial-shot-of-a-wide-cropland-6915598/","Tom Fisk","Aerial view of farmland"],["https://fallcreekcatalogs.com/wp-content/uploads/2025/07/FCM.jpg","Fall Creek","Sekoya Pop® on the bush"],["https://www.pexels.com/photo/gardener-planting-seedling-in-soil-and-holding-sprout-in-hand-7208485/","bacho nadiradze","Planting a seedling"]]
fs.mkdirSync('public/assets',{recursive:true})
// Estate media travels with the Vercel deployment, outside the public repository.
for(const file of ['orchard.webp','dusk.webp','mist.webp','pivot.webp','rows.webp','bush.webp','dew.webp','fruit.webp','citrus.mp4']){
 const dst='public/assets/'+file
 if(fs.existsSync('media/'+file)) fs.copyFileSync('media/'+file,dst)
 else {
  const response=await fetch('https://www.durlstone.com/assets/'+file,{signal:AbortSignal.timeout(30000)})
  if(!response.ok || !response.headers.get('content-type')?.startsWith(file.endsWith('mp4')?'video/':'image/')) throw Error('Supply estate media/'+file)
  fs.writeFileSync(dst,Buffer.from(await response.arrayBuffer()))
 }
}
// Use local assets when available, otherwise collect them from the estate website.
for (const file of ['durlstone-sunset.jpg','solar.jpg','tango-hero.jpg']) {
 const dest = 'public/assets/' + file
 if (fs.existsSync(file)) fs.copyFileSync(file, dest)
 else {
  const photo = await fetch('https://www.durlstone.com/assets/' + file, {signal: AbortSignal.timeout(18000)})
  if (!photo.ok || !photo.headers.get('content-type')?.startsWith('image/jpeg')) throw Error('Missing estate photo: ' + file)
  fs.writeFileSync(dest, Buffer.from(await photo.arrayBuffer()))
 }
}
const names=['bloom','mandarins','estate','blueberries','soil']
const varieties={
 mandarins:'https://plantsexpress.com/cdn/shop/products/Tango-Mandarin-Tree-2.jpg?v=1684528467&width=1946',
 blueberries:'https://fallcreekcatalogs.com/wp-content/uploads/2025/07/FCM.jpg'
}
const filename=name=>({mandarins:'tango',blueberries:'sekoya-pop'}[name]||name)+'.jpg'
await Promise.all(credits.map(async ([url],i)=>{
 if(i===2)return
 const id=varieties[names[i]]?names[i]:url.match(/-(\d+)\/$/)[1]
 const src=varieties[names[i]]||'https://images.pexels.com/photos/'+id+'/pexels-photo-'+id+'.jpeg?auto=compress&cs=tinysrgb&w=2000&q=85'
 let response=await fetch(src,{signal:AbortSignal.timeout(18000)})
 if(!response.ok||!response.headers.get('content-type')?.startsWith('image/'))throw Error('Photo '+id+' returned '+response.status)
 const bytes=Buffer.from(await response.arrayBuffer())
 fs.writeFileSync('public/assets/'+filename(names[i]),bytes)
 console.log(id,bytes.length)
}))
for(const f of ['style.css','script.js','markets.svg'])fs.copyFileSync(f,'public/'+f)
let home=fs.readFileSync('index.html','utf8')
const header=home.match(/<header>[\s\S]*?<\/header>/)[0]
const footer=home.slice(home.indexOf('<footer>'))
const head=home.slice(0,home.indexOf('<main>')).replace(/<link rel="preload".*?>/,'')
function page(slug,title,content){
 fs.writeFileSync('public/'+slug+'.html',head.replace('Durlstone Estate | Grown in Zimbabwe',title+' | Durlstone Estate')+'<main class="inner" id="top">'+header+content+'</main>'+footer)
}
const views={
 rows:'Farm workers among rows of blueberry plants under a blue sky',
 pivot:'Centre pivot irrigation in the mist at Durlstone Estate',
 dew:'A cluster of ripening blueberries covered in dew',
 bush:'Fruit developing on a blueberry bush at Durlstone Estate'
}
const panel=(photo,title,body,link,label,tone='')=>`<article class="${tone}"><div class="picture"><img src="assets/${views[photo]?photo+".webp":photo==="family"?"durlstone-sunset.jpg":filename(photo)}" alt="${views[photo]|| (photo==="family"?"The van Duren family in the blueberry rows at sunset":credits[names.indexOf(photo)][2])}"></div><div class="copy"><h2>${title}</h2><p>${body}</p><a href="/${link}">${label}</a></div></article>`
const lead=(label,title)=>`<div class="lead"><div class="label">${label}</div><h1>${title}</h1></div>`
page('story','Our story',lead('Our story','Since 1979.')+
panel('family','Our beginnings','Herman and Martha van Duren founded Durlstone Estate in Zimbabwe in 1979. In the early years the family raised cattle and grew tobacco, wheat, barley and maize. Their son Micheal later took over the farm.','land','How we farm','family')+
`<section class="story"><div class="label">The name</div><h2>A stone in water.</h2><p>Ask Martha about the name Durlstone and she’ll tell you about the swirl a stone makes when it drops into water. She calls that swirl a “durl”.</p></section>`+
panel('rows','A turn<br>to fruit','Durlstone’s first fruit trial was a planting of Tango mandarins. Blueberries followed, first in a small block, then across more of the farm. As the orchards grew, we planted less tobacco.','produce','See what we grow','orange'))
const calendar=home.match(/<section class="calendar"[\s\S]*?<\/section>/)[0]
page('produce','Our produce',`<div class="produce-head"><div class="lead"><h1>Our produce.</h1></div><svg class="origin" viewBox="0 0 120 120" role="img" aria-label="Proudly grown in Zimbabwe">
<defs><path id="north" d="M16 60a44 44 0 0 1 88 0"/><path id="south" d="M7.5 60a52.5 52.5 0 0 0 105 0"/></defs>
<circle cx="60" cy="60" r="60" fill="var(--lime)"/>
<g fill="#101127" text-anchor="middle">
<circle cx="60" cy="60" r="56.5" stroke="#101127" stroke-width="1" fill="none"/>
<text><textPath href="#north" startOffset="50%">PROUDLY GROWN IN</textPath></text>
<text style="letter-spacing:2.4px;font-size:12px"><textPath href="#south" startOffset="50%">ZIMBABWE</textPath></text>
<circle cx="13" cy="68" r="2"/><circle cx="107" cy="68" r="2"/>
<path transform="translate(6 6) scale(.9)" d="M25 47l3-2 4-1 4 2 3-3 4-1 6-6 3-1 4-5 5-1 2 2 5-1 2 2 5 1 1 4 5-1 5 2 7 2 2 5-1 6-2 3 1 3-3 2 2 3-2 4 1 4-3 4-7 6-3 9-6-1-6 2-5-2-6-2-4-4-3-1-1-5-6-2-2-5-5-3-3-9-4-6Z"/>
</g></svg></div>`+
panel('dew','Sekoya Pop<sup>®</sup><br>blueberries','We grow blueberries across 58 hectares in Zimbabwe. Most of those rows are planted with Sekoya Pop®, known for its firm bite.','blueberries','About our blueberries')+
panel('mandarins','Tango<br>mandarins','Our 53 hectares of citrus are planted with Tango, a seedless, easy-to-peel mandarin. In Zimbabwe, we call them naartjies.','mandarins','Inside the orchard','orange')+calendar)
page('blueberries','Sekoya Pop® blueberries',lead('Blueberries','Sekoya Pop<sup>®</sup>')+panel('bush','A crisp bite','Sekoya Pop® is an early-season blueberry with large, firm berries. We started with a five-hectare trial. Today, Sekoya Pop® accounts for most of our 58 hectares of blueberries, alongside a smaller planting of Maldiva.','produce','All produce'))
page('mandarins','Tango mandarins',lead('Mandarins','Tango')+`<figure class="citrus-film"><video controls playsinline preload="none" poster="assets/fruit.webp" aria-label="Aerial views of the Tango orchards and the Durlstone team picking mandarins" src="assets/citrus.mp4"></video><figcaption>From above the orchard to picking by hand <a href="assets/citrus.mp4">Open film ↗</a></figcaption></figure>`+panel('mandarins','In the orchard','Our Tango mandarins are seedless and easy to peel. We planted the main orchard in October 2021 after an initial trial. Today, Tango trees cover 53 hectares at Durlstone.','produce','All produce','orange'))
page('land','Our land',lead('How we farm','Our land.')+`<section class="sunlight"><div class="sun-copy"><h2>Solar power</h2><p>Our entire farm runs on solar energy.</p></div><figure><img src="assets/solar.jpg" width="640" height="400" alt="The solar array at Durlstone Estate"></figure></section>`+panel('soil','Living soil','We make liquid microbial treatments on the farm and apply them directly to the soil. Since we started, we’ve seen healthier plants and reduced our fertiliser use by about 30%.','story','Our history','green')+
panel('pivot','Cold nights','A few degrees can make a difference in a blueberry block. We map cold spots across the farm and track temperatures through the night to decide where to use frost heaters before sunrise.','produce','Explore our crops'))
page('credits','Photo credits',lead('Photography','Photo credits.')+`<section class="credits"><p>Durlstone Estate provided the estate landscapes, blueberry field photographs, citrus film, family portrait, solar panel photo and homepage close-up of Tango mandarins. The Sekoya Pop® and Tango photographs on the plant come from the variety catalogues of Fall Creek and Plants Express. These images illustrate the crops we grow. The remaining photographs are used under the <a href="https://www.pexels.com/license/">Pexels licence</a>.</p>`+credits.map(([url,author,title],i)=>`<a class="credit" href="${url}" target="_blank" rel="noopener"><img src="assets/${filename(names[i])}" alt=""><span>${title}<small>${author}</small></span><u>View original</u></a>`).filter((_,i)=>i!==2).join('')+'</section>')


const {shop,lodge,highlights}=await import('./estate.mjs')
fs.writeFileSync('public/index.html',home.replace('<!-- estate highlights -->',()=>highlights))
for(const file of ['estate.css','estate.js'])fs.copyFileSync(file,'public/'+file)
page('shop','Farm shop',shop)
page('durlstonelodge','Durlstone Lodge',lodge)
