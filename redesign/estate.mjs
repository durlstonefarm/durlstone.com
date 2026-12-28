const products=['Blueberry Jam','Tango Marmalade','Cordial']
function pack(label,i){
 const bottle=i===2, ink=['#343467','#903710','#154d39'][i], colour=['#481740','#df5a08','#a63126'][i], id='p'+i
 const shape=bottle?'M98 43h44v60q0 10 15 22t15 33v119q0 13-14 13H82q-14 0-14-13V158q0-21 15-33t15-22Z':'M53 114h134v12q15 6 15 24v114q0 26-22 26H60q-22 0-22-26V150q0-18 15-24Z'
 const w=bottle?52:152,x=120-w/2,y=bottle?20:91
 return `<svg viewBox="0 0 240 330" aria-hidden="true">
 <defs>
 <linearGradient id="${id}"><stop stop-color="#050515" stop-opacity=".54"/><stop offset=".12" stop-color="white" stop-opacity=".3"/><stop offset=".2" stop-color="white" stop-opacity="0"/><stop offset=".65" stop-color="white" stop-opacity=".04"/><stop offset=".9" stop-color="#100819" stop-opacity=".23"/><stop offset="1" stop-color="#100819" stop-opacity=".65"/></linearGradient>
 <pattern id="lid${id}" width="3" height="3" patternUnits="userSpaceOnUse"><path d="M1 0V3" stroke="#fff" opacity=".22"/></pattern>
 </defs>
 <ellipse cx="124" cy="291" rx="${bottle?65:94}" ry="9" fill="#210e22" opacity=".15"/>
 <path d="${shape}" fill="${colour}" stroke="${ink}" stroke-width="2"/>
 <path d="${shape}" fill="url(#${id})"/>
 <rect x="${x}" y="${y}" width="${w}" height="28" rx="5" fill="#b69450"/>
 <rect x="${x}" y="${y}" width="${w}" height="28" rx="5" fill="url(#lid${id})"/>
 <rect x="${x}" y="${y}" width="${w}" height="28" rx="5" fill="url(#${id})"/>
 <g transform="${bottle?'translate(45 64) scale(.625 .72)':'translate(0 0)'}">
 <rect x="38" y="149" width="164" height="114" rx="2" fill="#fff8e5"/>
 <rect x="43" y="154" width="154" height="104" fill="none" stroke="#b69754"/>
 <g text-anchor="middle" fill="${ink}" font-family="Georgia,serif">
 <text x="120" y="175" letter-spacing="1.4" font-size="15">DURLSTONE</text>
 <text x="120" y="186" font-size="7" letter-spacing="3">ESTATE</text>
 <path d="M119 210q-20 1-20-15 18-2 20 15m2-1q0-20 22-18-5 18-22 18" fill="#547142"/>
 <circle cx="120" cy="215" r="12" fill="${i===1?'#ee8720':ink}"/>
 <path d="M113 214q1-6 6-7" stroke="white" opacity=".7" fill="none"/>
 <text x="120" y="246" font-size="16" font-style="italic">${label}</text></g></g>
 </svg>`
}
const details=`<label>Full name<input required name="name" maxlength="80" autocomplete="name"></label>
<label>Email for confirmation<input required type="email" name="email" maxlength="160" autocomplete="email"></label>
<label>Phone number<input required type="tel" name="phone" autocomplete="tel" maxlength="24"></label>
<label>Notes (optional)<textarea name="notes" rows="2" maxlength="400"></textarea></label>
<input name="website" class="trap" autocomplete="off" tabindex="-1" aria-hidden="true">`
const send=label=>`<p class="terms">We’ll use these details to handle your request and email your receipt.</p><button class="act send">${label} <span>→</span></button><p class="feedback" role="alert"></p>`
const receipt=`<div id="receipt" tabindex="-1" hidden><small>Durlstone Estate</small><h2></h2><p></p><pre></pre><button class="act" onclick="window.print()">Print or save receipt</button><a href="/">Back to the estate</a></div>`
export const shop=`<div class="trade shop">
<div class="intro"><div><small>Durlstone Estate</small><h1>Farm shop</h1></div><p>Choose your favourites for farm pickup or delivery. We’ll confirm the price and availability before you commit. Pay in cash when you receive your order.</p></div>
<div class="catalogue">${products.map((name,i)=>`<section><div class="jar">${pack(name,i)}</div><h2>${name}</h2><p>${['Spoon over yoghurt or spread on warm toast.','A citrus preserve made with our Tango mandarins.','Mix with cold or sparkling water and serve over ice.'][i]}</p><div class="step" data-item="${i}"><button type="button" aria-label="Remove one ${name}">−</button><output>0</output><button type="button" aria-label="Add one ${name}">+</button></div></section>`).join('')}</div>
<div class="basket" id="basket"><span aria-live="polite">Your basket is empty</span><button class="act" disabled id="checkout">Review order →</button></div>
<form id="request" data-kind="shop" hidden><div><small>Checkout</small><h2>Your order</h2><pre id="summary"></pre><a href="#products">Edit quantities ↑</a>
<div class="delivery"><label>Receive your order<select name="method"><option value="pickup">Farm pickup</option><option value="delivery">Delivery</option></select></label>
<label hidden>Delivery address<textarea name="address" maxlength="250" rows="3" autocomplete="street-address"></textarea></label>
<p id="payment">Pay cash on pickup at Durlstone Estate.</p></div></div>
<div>${details}${send('Place order')}</div></form>${receipt}</div>`.replace('class="catalogue"','class="catalogue" id="products"')
const scene='<img class="lodge-view" src="assets/mist.webp" alt="Low sunlight across the fields and mist at Durlstone Estate">'
export const lodge=`<div class="trade lodge">
<section class="stay"><div><small>Mashonaland East · Zimbabwe</small><h1>Durlstone<br>Lodge</h1>
<p>Stay on a working fruit estate, east of Harare. Between the blueberry rows and the Tango orchards, the seasons set the pace at Durlstone.</p>
<a class="act" href="#request">Plan your stay ↓</a></div>${scene}</section>
<form id="request" data-kind="stay"><div><small>Stay at the estate</small><h2>Request a room</h2>
<p>Choose your dates and tell us who’s coming. You’ll receive a request reference by email. Your stay is booked once the lodge confirms your rooms and rate.</p>
<a class="where" href="/#location">Find the estate ↗</a></div>
<div><div class="dates-grid">
<label>Check-in<input type="date" name="arrival" required></label><label>Check-out<input type="date" name="departure" required></label>
<label>Rooms<input type="number" min="1" max="99" value="1" name="rooms" required></label><label>Guests<input type="number" min="1" max="99" value="2" name="guests" required></label></div>
<p id="nights" aria-live="polite"></p>${details}${send('Request booking')}</div></form>${receipt}</div>`

export const highlights=`<section class="pantry" aria-labelledby="shop-title">
<div class="feature-heading"><h2 id="shop-title">Farm shop</h2><a href="/shop">Visit the shop →</a></div>
<div class="shelf">${products.map((name,i)=>`<div><a href="/shop#products" class="jar" aria-label="View ${name} in the farm shop">${pack(name,i)}</a><div class="shelf-line"><h3>${name}</h3><button data-add="${i}" aria-label="Add ${name} to basket">+ Add</button></div></div>`).join('')}</div>
<div class="basket-note" role="status"></div></section>
<section class="escape" aria-labelledby="lodge-title">${scene}<div><div class="label">Stay on the estate</div><h2 id="lodge-title">Durlstone Lodge</h2><p>Wake up to the morning mist over the fields of Mashonaland East.</p><a href="/durlstonelodge">Explore the lodge →</a><a href="/durlstonelodge#request">Request a room →</a></div></section>`
