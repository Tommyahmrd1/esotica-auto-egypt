const $=id=>document.getElementById(id),local=false
const notify=t=>$('msg').textContent=t
const gifts={G:'صيانة مجانية بالكامل (زيت المحرك وفلتر الزيت وفلتر الهواء)',S:'خصم ٥٠٪ على إجمالي الفاتورة شامل المصنعية وقطع الغيار',F:'فحص شامل مجاني',L:'خصم ٥٠٪ على المصنعية فقط'}
const link=r=>r.sharedVoucher?'':(data.pool||r.sent&&r.source_branch)?'https://esoticaegypt.com/rewards#'+r.token:''
const date=n=>n?new Date(n).toLocaleString('ar-EG',{timeZone:'Africa/Cairo'}):''
let data,page=0
async function call(action,params={}){
 try{
 const response=await fetch('/rewards/api/admin',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...params})})
 const d=await response.json()
 if(!response.ok){if(response.status===403){$('denied').hidden=false;$('app').hidden=true;data=null;}throw Error(d.error)}
 data=d;$('denied').hidden=true;$('tip').hidden=!d.pool;$('installPanel').hidden=d.pool||d.rows.length>0;$('batch').hidden=!!d.pool;$('answer').replaceChildren();$('app').hidden=false;$('local').hidden=!local;$('upload').hidden=d.pool||!d.rows.length||d.locked&&d.rows.every(r=>r.source_branch)
 $('draw').hidden=d.locked
 $('add').textContent=d.locked?'مطابقة الدعوات الحالية بالكشف':'استيراد ومراجعة'
 notify(d.message||'')
 if(['list','settings','install'].includes(action)){const s=d.settings;$('wa').value=s.whatsapp||'';$('address').value=s.address||'';$('map').value=s.map||''}
 if(action==='install')$('activation').value=''
 if(action==='import'||action==='verify'){$('rows').value='';$('file').value=''}
 render()
 }catch(e){notify(e.message)}
}
const expired=r=>!r.opened&&(r.sent||r.visited)&&Date.now()>=Math.min((r.sent||r.visited)+604800000,Date.parse('2027-01-31T22:00:00Z'))
const state=r=>r.shared?'رابط مشترك':!data.pool&&!r.source_branch?'بانتظار مطابقة الفرع':r.used?'تم الاستخدام':r.arrived?'حضر الفرع':r.confirmed?'حجز مؤكد':r.requested?'بانتظار رسالة واتساب والتأكيد':r.opened?'فتح الهدية':expired(r)?'انتهت المهلة':r.visited?'زار الموقع':r.sent?(data.pool?'مربوط برقم':'تم التفعيل'):data.pool?'متاح':'لم يُرسل'
function filtered(){
 const q=$('search').value.toLowerCase().trim(),k=$('filter').value
 return data.rows.filter(r=>(!q||[r.phone,r.name,r.client,r.customer_id,r.code,r.visit_day,r.make,r.model].join(' ').toLowerCase().includes(q))&&(!k||(k==='pending'?data.pool?!assigned(r)&&!r.visited&&!r.shared:!r.sent:k==='free'?!assigned(r)&&!r.visited:k==='expired'?expired(r):k==='booked'?r.requested&&!r.confirmed&&!r.used:r[k])))
}
function render(){
 const all=data.rows
 $('stats').replaceChildren()
 for(const [key,name] of Object.entries({token:'السجلات',phone:'مرتبطة برقم',visited:'الزيارات',opened:'الهدايا المفتوحة',requested:'طلبات الحجز',arrived:'الحضور',confirmed:'مؤكدة',used:'المستخدمة'})){
 const a=document.createElement('div'),b=document.createElement('b');b.textContent=all.filter(r=>r[key]&&(!data.pool||key==='token'||!r.shared)).length;a.append(name,b);$('stats').append(a)
 }
 $('gifts').textContent=data.locked?'لم تُفتح بعد   •   '+Object.entries(data.pool?{G:1,S:4,F:60}:{G:1,S:4,F:60,L:all.length-65}).map(([k,n])=>gifts[k]+' '+(n-all.filter(r=>r.tier===k&&r.opened).length)+' من '+n).join('   |   '):''
 const rows=filtered();page=Math.min(page,Math.max(0,Math.ceil(rows.length/30)-1))
 $('count').textContent=rows.length+' سجل';$('page').textContent=page+1;$('prev').disabled=!page;$('next').disabled=(page+1)*30>=rows.length
 $('table').replaceChildren()
 for(const r of rows.slice(30*page,30*page+30)){
 const tr=$('table').insertRow(),token=r.token
 for(const value of [r.name||r.customer_id||'دعوة '+(all.indexOf(r)+1),r.phone||'—',r.customer_id?category(r.category):'—',state(r),r.tier?gifts[r.tier]+' • '+r.code:'—']){const cell=tr.insertCell();cell.style.cssText='white-space:normal;min-width:112px;overflow-wrap:anywhere';cell.textContent=value}
 const details=tr.insertCell()
 details.style.cssText='white-space:pre-line;min-width:190px;overflow-wrap:anywhere'
 details.textContent=r.requested?[r.client,[r.make,r.model,r.car_year].join(' '),r.visit_day+' • '+r.visit_time,r.whatsapp_received?'استلام الرسالة وتأكيد الموعد '+date(r.whatsapp_received):'في انتظار التأكيد'].join('\n'):'—'
 if(r.arrived)details.textContent+='\nحضر '+date(r.arrived)
 if(r.used)details.textContent+='\nصرف '+date(r.used)
 const td=tr.insertCell()
 const button=(name,fn)=>{const b=document.createElement('button');b.textContent=name;b.onclick=fn;td.append(b)}
 if(!data.locked)button('استبعاد',()=>{if(confirm('استبعاد '+r.phone+'؟'))call('remove',{token})})
 else if(!data.pool&&!r.source_branch)continue
 else if(!data.pool&&!r.sent)button('تفعيل للإرسال',()=>{if(confirm('بدء مهلة ٧ أيام الآن؟ انسخ الرسالة وأرسلها بنفسك بعد التفعيل.'))call('send',{token})})
 else{
 if(data.pool&&!r.shared&&!assigned(r)&&!expired(r))button('ربط برقم العميل',()=>{const phone=prompt('رقم الموبايل المؤهل لهذا الرابط. لا يتم الإرسال تلقائيًا.');if(phone&&confirm('ربط نهائي بالرقم '+phone+'؟'))call('assign',{token,phone})})
 if(!r.sharedVoucher)button('نسخ الرابط',()=>copy(link(r)))
 if(!r.sharedVoucher)button('نسخ الرسالة',()=>copy(['كل سنة وحضرتك طيب! بمناسبة السنة الجديدة وانتقال فرع إيزوتيكا في المنطقة الصناعية بالتجمع الثالث لموقعه الجديد، محضّرين لحضرتك هدية خاصة.',r.shared?'ليك خصم ٥٠٪ على المصنعية. اختار موعد من ١٠ إلى ٣١ يناير من الرابط وابعت كود الحجز على واتساب من رقمك المسجل.':'افتح هديتك من رابطك الشخصي خلال ٧ أيام من إرسال الدعوة، واختار ميعاد من ١٠ إلى ٣١ يناير ٢٠٢٧ وابعت الكود على واتساب من نفس الرقم لتأكيد الحجز. الهدية لعملاء فرع المنطقة الصناعية فقط.',link(r),data.settings.address,data.settings.map].filter(Boolean).join('\n')))
 if(r.requested&&!r.confirmed&&!r.used)button('تأكيد استلام واتساب والحجز',()=>{
 const phone=prompt('اكتب رقم مُرسل رسالة واتساب من المحادثة')
 if(!phone)return
 const code=prompt('اكتب كود الهدية الموجود في الرسالة')
 if(code&&confirm('استلمت الرسالة واتفقت مع العميل على موعد '+r.visit_day+' الساعة '+r.visit_time+'؟'))call('confirm',{token,phone,code})
 })
 if(data.pool&&r.confirmed&&!r.arrived)button('تسجيل الحضور',()=>{const phone=prompt('رقم الموبايل المسجّل'),code=phone&&prompt('كود الهدية');if(code&&confirm('تسجيل حضور العميل الآن؟'))call('arrive',{token,phone,code})})
 if(r.confirmed&&r.whatsapp_received&&!r.used&&(!data.pool||r.arrived))button('صرف الهدية',()=>{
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
 const csv=[['number','phone','name','customer_id','link','status','gift','code','sent','visited','opened','requested','whatsapp_received','confirmed','used','branch','booking_name','make','model','year','day','time','arrived'],...filtered().map(r=>[data.rows.indexOf(r)+1,r.phone,r.name,r.customer_id,data.locked?link(r):'',state(r),gifts[r.tier],r.code,...[r.sent,r.visited,r.opened,r.requested,r.whatsapp_received,r.confirmed,r.used].map(date),r.customer_id?category(r.category):'',r.client,r.make,r.model,r.car_year,r.visit_day,r.visit_time,date(r.arrived)])].map(row=>row.map(v=>'"'+String(v??'').replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}));a.download='Esotica-Invitations.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
const category=n=>n===1?'المصانع فقط':n===2?'آخر تعامل بالمصانع':n===0?'فئة أخرى':'المصانع فقط'
const digits=v=>String(v||'').replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/[۰-۹]/g,c=>c.charCodeAt(0)-1776)
const key=v=>digits(v).toUpperCase().replace(/[^A-Z0-9]/g,'')
const assigned=r=>!!r.customer_id
async function lookup(){
 const q=$('find').value.trim(), el=$('answer')
 el.replaceChildren()
 if(!q){el.textContent='اكتب رقم العميل أو الموبايل أو كود الهدية';return}
 function line(t){const p=document.createElement('p');p.textContent=t;el.append(p)}
 function describe(r){
  line([r.code,gifts[r.tier],r.name||(r.shared?'رابط مشترك':'الرابط غير مربوط برقم'),r.phone,r.category?category(r.category):'',state(r)].filter(Boolean).join(' — '))
  if(r.shared){line('عدد طلبات الخصم '+data.rows.filter(t=>t.sharedVoucher).length+' — ابحث برقم الموبايل أو كود الصرف لتفاصيل كل طلب.');$('search').value='';$('filter').value='sharedVoucher';page=0;render();return}
  line(r.requested?[r.client,r.make,r.model,r.car_year,'موعد الزيارة',r.visit_day,r.visit_time,'بتوقيت القاهرة'].join(' '):'لم يحجز')
  for(const [k,t] of Object.entries({sent:'ربط الدعوة',visited:'أول زيارة للرابط',opened:'فتح الهدية',requested:'طلب الحجز',confirmed:'تأكيد واتساب',arrived:'الحضور الفعلي',used:'صرف الهدية'}))if(r[k])line(t+' — '+date(r[k]))
  $('search').value=r.code||r.phone;$('filter').value='';page=0;render()
 }
 const code=data.rows.find(r=>r.code&&(key(r.code)===key(q)||r.token===q.split('#').pop()))
 if(code)return describe(code)
 if(!data.pool){line('البحث في تصنيفات العملاء يتاح بعد استيراد ملف التفعيل.');return}
 try{
  const res=await fetch('/rewards/api/admin',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'lookup',query:q})})
  const d=await res.json()
  if(!res.ok)throw Error(d.error)
  if($('find').value.trim()!==q)return
  $('search').value='';$('filter').value='';page=0;render()
  if(!d.found.length)return line('غير موجود في كشف الحملة. لا يمكن تأكيد الأهلية.')
  for(const p of d.found){
   line([p.name,'رقم العميل '+p.id,p.phone,category(p.category),p.last_branch?'آخر فرع '+p.last_branch:'',p.category?(p.reason?'يحتاج مراجعة قبل التفعيل':'مؤهل'):'غير مؤهل',p.reason].filter(Boolean).join(' — '))
   const r=data.rows.find(t=>t.customer_id===p.id)
   if(r)describe(r);else if(!p.reason)line('لم يرتبط بدعوة أو حجز بعد.')
  }
 }catch(e){line(e.message)}
}
$('check').onclick=lookup
$('find').onkeydown=e=>{if(e.key==='Enter')lookup()}
$('install').onclick=async()=>{
 const file=$('activation').files[0]
 if(!file)return notify('اختر ملف Esotica-Activate.json')
 if(!confirm('تفعيل قائمة العرض والروابط الثابتة مرة واحدة بدون إرسال أي رسائل؟'))return
 $('install').disabled=true
 try{await call('install',{file:await file.text()})}finally{$('install').disabled=false}
}
call('list')
