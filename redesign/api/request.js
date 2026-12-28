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
function escapeHtml(text){
 return String(text).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;').replace(/\r\n?|\n/g,'<br>')
}

function estateEmail({shop,reference,name,email,phone,notes,extra,next,b},staff){
 const green='#153e32', paper='#faf8ef', gold='#d8b677'
 const table='role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"'
 const section=shop?'Farm shop':'Durlstone Lodge'
 const title=shop?(staff?'New farm shop order':'Order received'):(staff?'New booking request':'Stay request received')
 const action=staff?(shop?'Confirm stock, the total and '+(extra?'delivery arrangements, including any fee.':'a pickup time.'):'Check availability and confirm rates with the guest.'):shop?(extra?'We’ll confirm stock, your delivery date and the total including any delivery fee. Pay in cash when your order arrives.':'We’ll confirm stock, your total and a pickup time. Pay in cash when you collect your order at the farm.'):next
 const date=value=>new Date(value).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'})
 const rows=shop?products.flatMap((product,i)=>b.quantities[i]?[[product,'× '+b.quantities[i]]]:[]).concat([['Payment',extra?'Cash on delivery':'Cash on farm pickup']]):
 [['Check-in',date(b.arrival)],['Check-out',date(b.departure)],['Nights',(Date.parse(b.departure)-Date.parse(b.arrival))/day],['Rooms',Number(b.rooms)],['Guests',Number(b.guests)]]
 const heading='font:normal 23px/30px Georgia,serif;color:'+green
 const body='font:16px/25px Arial,sans-serif;color:#28463d;overflow-wrap:anywhere;word-break:break-word'
 const cell='padding:12px 0;border-bottom:1px solid #dedfd3;font:15px/21px Arial,sans-serif;color:'+green
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
 <style>@media(max-width:480px){.pad{padding:24px 18px!important}.outer{padding:0!important}}</style></head>
 <body style="margin:0;background:#efeee6">
 <div style="display:none;max-height:0;overflow:hidden;mso-hide:all">${section} · ${reference} · ${action}</div>
 <table ${table} bgcolor="#efeee6"><tr><td class="outer" align="center" style="padding:24px 8px">
 <!--[if mso]><table role="presentation" width="580"><tr><td><![endif]-->
 <table ${table} bgcolor="#ffffff" style="max-width:580px;text-align:left">
 <tr><td align="center" bgcolor="${green}" style="padding:26px 0;border-bottom:3px solid ${gold}">
 <a href="https://www.durlstone.com/" style="text-decoration:none;color:${paper};font:27px/30px Georgia,serif;letter-spacing:3px">DURLSTONE<br><span style="font:11px/18px Georgia,serif;letter-spacing:6px;color:${gold}">ESTATE</span></a></td></tr>
 <tr><td class="pad" style="padding:34px 38px;${body}">
 <div style="font:bold 12px/18px Arial,sans-serif;letter-spacing:2px;text-transform:uppercase;color:#82622e">${section}</div>
 <h1 style="font:normal 32px/38px Georgia,serif;color:${green};margin:6px 0 12px">${title}</h1>
 ${staff?'':`<p style="margin:0 0 16px">Thank you, ${escapeHtml(name)}. ${shop?'We’ve received your order.':'We’ve received your preferred dates for Durlstone Lodge.'}</p>`}
 <div style="font:14px/22px Arial,sans-serif;color:#50645b">Reference &nbsp; <strong>${reference}</strong></div>
 <table ${table} style="margin-top:18px;border-top:1px solid #dedfd3">
 ${rows.map(([key,value])=>`<tr><td style="${cell};padding-right:8px">${key}</td><td align="right" style="${cell}"><strong>${value}</strong></td></tr>`).join('')}
 </table>
 ${staff?`<p style="margin:20px 0 6px;${heading}">${shop?'Customer':'Guest'} details</p>
 ${escapeHtml(name)}<br><a style="color:${green}" href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a><br><a style="color:${green}" href="tel:${phone.replace(/[^+0-9]/g,'')}">${phone}</a>
 ${extra?`<p><strong>Delivery address</strong><br>${escapeHtml(b.address.trim())}</p>`:''}
 ${notes?`<p><strong>Notes</strong><br>${escapeHtml(notes)}</p>`:''}`:''}
 <div style="height:22px;line-height:22px">&nbsp;</div>
 <table ${table} bgcolor="${paper}"><tr><td style="padding:18px 20px;border-left:3px solid ${gold};${body}">
 <div style="${heading};margin-bottom:6px">${staff?'Next step':'What happens next'}</div>${action}
 </td></tr></table>
 ${staff?`<p style="margin:18px 0 0">Reply to this email to contact the ${shop?'customer':'guest'}.</p>`:''}
 </td></tr>
 <tr><td align="center" bgcolor="${paper}" style="padding:20px;font:14px/22px Georgia,serif;color:${green}"><a href="https://www.durlstone.com/" style="color:${green}">Durlstone Estate</a> &nbsp;·&nbsp; Zimbabwe</td></tr>
 </table><!--[if mso]></td></tr></table><![endif]-->
 </td></tr></table></body></html>`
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
 const details={shop,reference,name,email,phone,notes,extra,next,b}
 const messages=[
   {from,to:inbox,html:estateEmail(details,true),reply_to:email,subject,text:[subject,summary,extra,name,email,phone,notes&&'Notes: '+notes].filter(Boolean).join('\n\n')},
   {from,to:email,html:estateEmail(details,false),subject:'Durlstone Estate | '+subject,text:['Thank you. We received your '+(shop?'order.':'booking request.'),'Reference: '+reference,summary,next,'Durlstone Estate · Zimbabwe'].join('\n\n')}
 ]
 try{
   const response=await fetch('https://api.resend.com/emails/batch',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json','Idempotency-Key':'estate-'+fingerprint},body:JSON.stringify(messages),signal:AbortSignal.timeout(8000)})
   const result=await response.json()
   if(response.ok&&result.data?.length===2&&result.data.every(m=>m.id))return res.status(200).json({reference,summary,next})
   console.warn('Estate email batch rejected',response.status)
 }catch{console.warn('Estate email batch unavailable')}
 return fail(502,'We could not confirm receipt. Please check your inbox before retrying with the same details.')
}

