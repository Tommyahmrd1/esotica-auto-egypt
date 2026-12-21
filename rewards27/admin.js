const $=id=>document.getElementById(id),local=false
const notify=t=>$('msg').textContent=t
const gifts={G:'صيانة مجانية',S:'٥٠٪ من الفاتورة',F:'فحص مجاني',L:'٥٠٪ من المصنعية'}
const link=r=>r.sent&&r.source_branch?'https://esoticaegypt.com/rewards#'+r.token:''
const date=n=>n?new Date(n).toLocaleString('ar-EG',{timeZone:'Africa/Cairo'}):''
let data,page=0
async function call(action,params={}){
 try{
 const response=await fetch('/rewards/api/admin',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...params})})
 const d=await response.json()
 if(!response.ok){if(response.status===403)$('denied').hidden=false;throw Error(d.error)}
 data=d;$('app').hidden=false;$('local').hidden=!local;$('upload').hidden=d.locked&&d.rows.every(r=>r.source_branch)
 $('draw').hidden=d.locked
 $('add').textContent=d.locked?'مطابقة الدعوات الحالية بالكشف':'استيراد ومراجعة'
 notify(d.message||'')
 if(['list','settings'].includes(action)){const s=d.settings;$('wa').value=s.whatsapp||'';$('address').value=s.address||'';$('map').value=s.map||''}
 if(action==='import'||action==='verify'){$('rows').value='';$('file').value=''}
 render()
 }catch(e){notify(e.message)}
}
const expired=r=>!r.opened&&r.sent&&Date.now()>=Math.min(r.sent+604800000,Date.parse('2027-01-31T22:00:00Z'))
const state=r=>!r.source_branch?'بانتظار مطابقة الفرع':r.used?'تم الاستخدام':r.confirmed?'حجز مؤكد':r.requested?'بانتظار رسالة واتساب والتأكيد':r.opened?'فتح الهدية':expired(r)?'انتهت المهلة':r.visited?'زار الموقع':r.sent?'تم التفعيل':'لم يُرسل'
function filtered(){
 const q=$('search').value.toLowerCase().trim(),k=$('filter').value
 return data.rows.filter(r=>(!q||[r.phone,r.name,r.client,r.customer_id,r.code,r.visit_day,r.make,r.model].join(' ').toLowerCase().includes(q))&&(!k||(k==='pending'?!r.sent:k==='expired'?expired(r):k==='booked'?r.requested&&!r.confirmed&&!r.used:r[k])))
}
function render(){
 const all=data.rows
 $('stats').replaceChildren()
 for(const [key,name] of Object.entries({phone:'العملاء',sent:'تم التفعيل',visited:'الزيارات',opened:'الهدايا المفتوحة',requested:'طلبات الحجز',confirmed:'مؤكدة',used:'المستخدمة'})){
 const a=document.createElement('div'),b=document.createElement('b');b.textContent=all.filter(r=>r[key]).length;a.append(name,b);$('stats').append(a)
 }
 $('gifts').textContent=data.locked?'لم تُفتح بعد   •   '+Object.entries({G:1,S:4,F:60,L:all.length-65}).map(([k,n])=>gifts[k]+' '+(n-all.filter(r=>r.tier===k).length)+' من '+n).join('   |   '):''
 const rows=filtered();page=Math.min(page,Math.max(0,Math.ceil(rows.length/30)-1))
 $('count').textContent=rows.length+' عميل';$('page').textContent=page+1;$('prev').disabled=!page;$('next').disabled=(page+1)*30>=rows.length
 $('table').replaceChildren()
 for(const r of rows.slice(30*page,30*page+30)){
 const tr=$('table').insertRow(),token=r.token
 for(const value of [r.name||r.customer_id,r.phone,state(r),r.tier?gifts[r.tier]+' • '+r.code:'—'])tr.insertCell().textContent=value
 const details=tr.insertCell()
 details.style.cssText='white-space:pre-line;min-width:190px;overflow-wrap:anywhere'
 details.textContent=r.requested?[r.client,[r.make,r.model,r.car_year].join(' '),r.visit_day+' • '+r.visit_time,r.whatsapp_received?'استلام الرسالة وتأكيد الموعد '+date(r.whatsapp_received):'في انتظار التأكيد'].join('\n'):'—'
 const td=tr.insertCell()
 const button=(name,fn)=>{const b=document.createElement('button');b.textContent=name;b.onclick=fn;td.append(b)}
 if(!data.locked)button('استبعاد',()=>{if(confirm('استبعاد '+r.phone+'؟'))call('remove',{token})})
 else if(!r.source_branch)continue
 else if(!r.sent)button('تفعيل للإرسال',()=>{if(confirm('بدء مهلة ٧ أيام الآن؟ انسخ الرسالة وأرسلها بنفسك بعد التفعيل.'))call('send',{token})})
 else{
 button('نسخ الرابط',()=>copy(link(r)))
 button('نسخ الرسالة',()=>copy(['كل سنة وحضرتك طيب! بمناسبة السنة الجديدة وانتقال فرع إيزوتيكا في المنطقة الصناعية بالتجمع الثالث لموقعه الجديد، محضّرين لحضرتك هدية خاصة.','افتح هديتك من رابطك الشخصي خلال ٧ أيام من إرسال الدعوة، واختار ميعاد في يناير ٢٠٢٧ وابعت الكود على واتساب من نفس الرقم لتأكيد الحجز. الهدية لعملاء فرع المنطقة الصناعية فقط.',link(r),data.settings.address,data.settings.map].filter(Boolean).join('\n')))
 if(r.requested&&!r.confirmed&&!r.used)button('تأكيد استلام واتساب والحجز',()=>{
 const phone=prompt('اكتب رقم مُرسل رسالة واتساب من المحادثة')
 if(!phone)return
 const code=prompt('اكتب كود الهدية الموجود في الرسالة')
 if(code&&confirm('استلمت الرسالة واتفقت مع العميل على موعد '+r.visit_day+' الساعة '+r.visit_time+'؟'))call('confirm',{token,phone,code})
 })
 if(r.confirmed&&r.whatsapp_received&&!r.used)button('صرف الهدية',()=>{
 const phone=prompt('أدخل رقم الموبايل المسجّل بعد التحقق من صاحب الدعوة')
 if(!phone)return
 const code=prompt('أدخل الكود المعروض على جهاز العميل')
 if(code&&confirm('تسجيل صرف الهدية نهائيًا؟'))call('redeem',{token,phone,code})
 })
 }
 }
}
async function copy(s){try{await navigator.clipboard.writeText(s);notify('تم النسخ')}catch{prompt('انسخ النص',s)}}
function parse(text){
 const sep=text.includes('\t')?'\t':text.split('\n')[0].includes(';')?';':','
 const rows=[];let cell='',row=[],quote=false
 for(let i=0;i<=text.length;i++){
 const c=text[i]??'\n'
 if(c==='"'){if(quote&&text[i+1]==='"'){cell+='"';i++}else quote=!quote}
 else if(!quote&&(c===sep||c==='\n')){
 row.push(cell.trim());cell=''
 if(c==='\n'){const [phone,name,id,branch]=row;if(phone&&!/^(phone|mobile|الموبايل|رقم الهاتف)$/i.test(phone))rows.push({phone,name,id,branch});row=[]}
 }else cell+=c
 }
 if(quote)throw Error('راجع علامات التنصيص في الملف')
 return rows
}
$('file').onchange=async()=>{$('rows').value=await $('file').files[0].text()}
$('add').onclick=()=>{try{const rows=parse($('rows').value);if(confirm('تأكيد أن الكشف يضم عملاء فرع المنطقة الصناعية المؤهلين فقط؟'))call(data.locked?'verify':'import',{rows})}catch(e){notify(e.message)}}
$('draw').onclick=()=>{if(confirm('تثبيت الجوائز على '+data.rows.length+' عميل؟ لا يمكن التراجع.'))call('draw',{count:data.rows.length})}
$('refresh').onclick=()=>call('list')
$('save').onclick=()=>call('settings',{whatsapp:$('wa').value,address:$('address').value,map:$('map').value})
$('filter').onchange=$('search').oninput=()=>{page=0;render()}
$('prev').onclick=()=>{page--;render()};$('next').onclick=()=>{page++;render()}
$('batch').onclick=()=>{
 const tokens=filtered().filter(r=>r.source_branch&&!r.sent).map(r=>r.token)
 if(!data.locked||!tokens.length)return notify('لا توجد دعوات جاهزة للتفعيل')
 if(confirm('بدء مهلة ٧ أيام لكل الدعوات غير المفعلة في نتائج البحث وعددها '+tokens.length+'؟ لن تُرسل رسائل تلقائية.')){ $('filter').value='';call('activate',{tokens}) }
}
$('export').onclick=()=>{
 const csv=[['phone','name','customer_id','link','status','gift','code','sent','visited','opened','requested','whatsapp_received','confirmed','used','branch','booking_name','make','model','year','day','time'],...filtered().map(r=>[r.phone,r.name,r.customer_id,data.locked?link(r):'',state(r),gifts[r.tier],r.code,...[r.sent,r.visited,r.opened,r.requested,r.whatsapp_received,r.confirmed,r.used].map(date),r.source_branch,r.client,r.make,r.model,r.car_year,r.visit_day,r.visit_time])].map(row=>row.map(v=>'"'+String(v??'').replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}));a.download='Esotica-Invitations.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
call('list')
