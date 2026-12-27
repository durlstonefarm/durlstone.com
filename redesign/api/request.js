const {createHash}=require('node:crypto')
const products=['Blueberry Jam','Tango Marmalade','Cordial']
const day=86400000
const limits=new Map()
function validDate(value){
 return /^\d{4}-\d\d-\d\d$/.test(value)&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString().startsWith(value)
}
function field(value,max,required=true){
 if(typeof value!=='string'||value.length>max||/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(value))return null
 return value.trim()|| (required?null:'')
}
module.exports=async function handler(req,res){
 res.setHeader('Cache-Control','no-store')
 const fail=(status,error)=>res.status(status).json({error})
 if(req.method!=='POST')return fail(405,'Use the order or booking form.')
 if(!/^application\/json\b/i.test(req.headers['content-type']||'')||req.headers['sec-fetch-site']==='cross-site')return fail(403,'Please submit from the estate website.')
 const b=req.body
 if(!b||JSON.stringify(b).length>4500||b.website||!['stay','shop'].includes(b.kind)||typeof b.token!=='string'||!/^[a-f0-9-]{36}$/.test(b.token))return fail(400,'Please reload the page and try again.')
 const name=field(b.name,80),email=field(b.email,160),phone=field(b.phone,24),notes=field(b.notes??'',400,false)
 if(!name||/[\r\n]/.test(name)||!email||!/^[-a-z0-9._+%]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email)||!phone||!/^[+0-9 ().-]+$/.test(phone)||phone.replace(/\D/g,'').length<7||notes===null)return fail(400,'Check your name, phone number and email address.')
 const shop=b.kind==='shop'
 let summary,next,extra=''
 if(shop){
   const qty=b.quantities
   if(!Array.isArray(qty)||qty.length!==3||!qty.some(Boolean)||!qty.every(n=>Number.isInteger(n)&&n>=0&&n<=99)||!['pickup','delivery'].includes(b.method))return fail(400,'Check your basket and collection method.')
   const delivery=b.method==='delivery'
   if(delivery){
     const address=field(b.address,250)
     if(!address||address.length<5)return fail(400,'Please provide your full delivery address.')
     extra='Delivery address: '+address
   }
   summary=qty.map((n,i)=>n?n+' × '+products[i]:'').filter(Boolean).join('\n')+'\n'+(delivery?'Cash on delivery':'Cash on farm pickup')
   next='The farm will confirm stock, your total'+(delivery?' including any delivery fee, and your delivery date.':' and a pickup time.')+' No payment is due now.'
 }else{
   const {arrival,departure}=b,rooms=Number(b.rooms),guests=Number(b.guests)
   if(!validDate(arrival)||!validDate(departure)||arrival<new Date(Date.now()+7200000).toISOString().slice(0,10)||departure<=arrival)return fail(400,'Choose valid future dates with check-out after check-in.')
   if(!Number.isInteger(rooms)||!Number.isInteger(guests)||rooms<1||guests<rooms||guests>99)return fail(400,'Check the room and guest counts. Allow at least one guest per room.')
   summary='Durlstone Lodge\nCheck-in: '+arrival+'\nCheck-out: '+departure+'\nNights: '+(Date.parse(departure)-Date.parse(arrival))/day+'\nRooms: '+rooms+' · Guests: '+guests
   next='Your rooms are not reserved yet. The lodge will contact you to confirm availability and rates.'
 }
 const {RESEND_API_KEY:key,RESEND_FROM_EMAIL:from,FARM_NOTIFICATION_EMAIL:inbox}=process.env
 if(!key||!from||!inbox)return fail(503,'Online requests are temporarily unavailable. Please try again later.')
 const fingerprint=createHash('sha256').update(JSON.stringify([b.token,name,email,phone,notes,summary,extra])).digest('hex')
 const reference=(shop?'FS-':'DL-')+fingerprint.slice(0,12).toUpperCase()
 const subject=(shop?'Farm shop order':'Lodge booking request')+' · '+reference
 const ip=(req.headers['x-real-ip']||req.socket?.remoteAddress||'local')
 const now=Date.now()
 for(const [k,v] of limits)if(v.until<=now)limits.delete(k)
 for(const k of [ip,email.toLowerCase()]){
   const l=limits.get(k)||{until:now+600000,ids:new Set()}
   if(!l.ids.has(fingerprint)&&l.ids.size>=6)return fail(429,'Please wait ten minutes before submitting again.')
   l.ids.add(fingerprint);limits.set(k,l)
 }
 const messages=[
   {from,to:inbox,reply_to:email,subject,text:[subject,summary,extra,name,email,phone,notes&&'Notes: '+notes].filter(Boolean).join('\n\n')},
   {from,to:email,subject:'Durlstone Estate | '+subject,text:['Thank you. We received your '+(shop?'order.':'booking request.'),'Reference: '+reference,summary,next,'Durlstone Estate · Zimbabwe'].join('\n\n')}
 ]
 try{
   const response=await fetch('https://api.resend.com/emails/batch',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json','Idempotency-Key':'estate-'+fingerprint},body:JSON.stringify(messages),signal:AbortSignal.timeout(8000)})
   const result=await response.json()
   if(response.ok&&result.data?.length===2&&result.data.every(m=>m.id))return res.status(200).json({reference,summary,next})
   console.warn('Estate email batch rejected',response.status)
 }catch{console.warn('Estate email batch unavailable')}
 return fail(502,'We could not confirm receipt. Please check your inbox before retrying with the same details.')
}
