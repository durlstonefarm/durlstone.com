;(() => {
 const form=document.querySelector('#request')
 const bag=document.querySelector('.bag')
 function readCart(){
   try{
     const saved=JSON.parse(localStorage.getItem('estate-basket'))
     if(Array.isArray(saved)&&saved.length===3&&saved.every(n=>Number.isInteger(n)&&n>=0&&n<=99))return saved
   }catch{}
   return [0,0,0]
 }
 function badge(cart){
   const count=cart.reduce((a,b)=>a+b,0)
   bag.querySelector('span').textContent=count
   bag.querySelector('span').hidden=!count
   bag.setAttribute('aria-label','View basket, '+count+(count===1?' item':' items'))
 }
 badge(readCart())
 window.addEventListener('pageshow',e=>{if(e.persisted)badge(readCart())})
 window.addEventListener('storage',()=>badge(readCart()))
 document.querySelectorAll('[data-add]').forEach(button=>button.onclick=()=>{
   const cart=readCart(), i=Number(button.dataset.add), note=document.querySelector('.basket-note')
   if(cart[i]>=99){note.textContent='You have reached the limit of 99 for this item.';return}
   cart[i]++
   try{localStorage.setItem('estate-basket',JSON.stringify(cart))}
   catch{location.href='/shop#products';return}
   badge(cart)
   note.textContent=button.previousElementSibling.textContent+' added. '
   const link=document.createElement('a')
   link.href=bag.href;link.textContent='View basket →';note.append(link)
 })
 if(!form)return
 const kind=form.dataset.kind, shop=kind==='shop', fields=form.elements
 const el=s=>document.querySelector(s)
 let quantities=[0,0,0], sending=false, last='', token=''
 function showForm(){
   form.hidden=false
   form.scrollIntoView()
 }
 if(shop){
   const steps=[...document.querySelectorAll('.step')]
   quantities=readCart()
   function update(){
     badge(quantities)
     const total=quantities.reduce((a,b)=>a+b,0)
     el('.basket span').textContent=total?total+' item'+(total===1?'':'s')+' in your basket':'Your basket is empty'
     el('#checkout').disabled=!total
     if(!total)form.hidden=true
     el('#summary').textContent=steps.map((step,i)=>{
       const count=quantities[i]
       step.querySelector('output').textContent=count
       step.firstElementChild.disabled=!count
       step.lastElementChild.disabled=count===99
       return count?count+' × '+step.parentNode.querySelector('h2').textContent:''
     }).filter(Boolean).join('\n')
     try{localStorage.setItem('estate-basket',JSON.stringify(quantities))}catch{}
   }
   steps.forEach((step,i)=>step.querySelectorAll('button').forEach((btn,j)=>btn.onclick=()=>{
     if(sending)return
     quantities[i]+=j?1:-1
     update()
   }))
   update()
   function openBasket(){
     if(location.hash!=='#basket')return
     if(!el('#receipt').hidden){location.replace('/shop');return}
     if(quantities.some(Boolean))showForm()
     else el('#products').scrollIntoView()
   }
   window.addEventListener('hashchange',openBasket)
   window.addEventListener('pageshow',e=>{if(e.persisted){quantities=readCart();update()}openBasket()})
   window.addEventListener('storage',e=>{if(e.key==='estate-basket'&&!sending){quantities=readCart();update()}})
   bag.onclick=e=>{if(location.hash==='#basket'){e.preventDefault();openBasket()}}
   el('#checkout').onclick=showForm
   fields.method.onchange=()=>{
     const deliver=fields.method.value==='delivery'
     fields.address.required=deliver
     fields.address.parentNode.hidden=!deliver
     el('#payment').textContent=deliver?'Pay cash on delivery. We’ll confirm your area, fee and delivery date first.':'Pay cash on pickup at Durlstone Estate.'
   }
   fields.method.onchange()
 }else{
   const {arrival,departure,rooms,guests}=fields
   arrival.min=new Date(Date.now()+7200000).toISOString().slice(0,10)
   const dates=()=>{
     const nights=(departure.valueAsNumber-arrival.valueAsNumber)/86400000
     departure.min=arrival.value?new Date(arrival.valueAsNumber+86400000).toISOString().slice(0,10):arrival.min
     guests.min=rooms.value||1
     el('#nights').textContent=nights>0?nights+' night'+(nights===1?'':'s'):nights<=0?'Choose a check-out after check-in.':''
   }
   form.oninput=dates
   dates()
 }
 form.onsubmit=async e=>{
   e.preventDefault()
   if(sending)return
   const data={kind,...Object.fromEntries(new FormData(form))}
   if(shop){data.quantities=quantities;if(data.method==='pickup')data.address=''}
   const body=JSON.stringify(data)
   if(body!==last){last=body;token=crypto.randomUUID()}
   sending=true
   const btn=el('.send'), original=btn.innerHTML
   btn.disabled=true;btn.textContent='Sending…'
   el('.feedback').textContent=''
   try{
     const res=await fetch('/api/request',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,token})})
     const result=await res.json()
     if(!res.ok||!result.reference){el('.feedback').textContent=result.error||'Please check your details and retry.';return}
     const receipt=el('#receipt')
     receipt.querySelector('h2').textContent=shop?'Order received':'Booking request received'
     receipt.querySelector('p').textContent='We’ve sent a receipt to '+data.email+'. '+result.next
     receipt.querySelector('pre').textContent='Reference: '+result.reference+'\n'+result.summary
     if(shop){
       try{localStorage.removeItem('estate-basket')}catch{}
       badge([0,0,0])
       el('.basket').style.display='none'
       document.querySelectorAll('.step').forEach(s=>s.style.display='none')
     }
     form.hidden=true;form.reset()
     receipt.hidden=false;receipt.focus();receipt.scrollIntoView()
     history.replaceState(null,'','#receipt')
     if(!shop)el('.stay .act').href='#receipt'
   }catch{el('.feedback').textContent='We couldn’t verify receipt. Check your inbox or retry here with the same details.'}
   finally{sending=false;btn.disabled=false;btn.innerHTML=original}
 }
})()
