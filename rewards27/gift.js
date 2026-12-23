const $=id=>document.getElementById(id),stage=$('stage'),box=document.querySelector('.box'),dialog=$('dialog')
const tiers={
 G:['الجائزة الكبرى','صيانة مجانية بالكامل','تغيير زيت المحرك وفلتر الزيت وفلتر الهواء مجانًا.'],
 S:['جائزة قيّمة','خصم ٥٠٪ على إجمالي الفاتورة','الخصم شامل المصنعية وقطع الغيار.'],
 F:['مبروك!','فحص شامل مجاني','كشف بالكمبيوتر وفحص العفشة وتحديد احتياجات عربيتك.'],
 L:['مبروك!','خصم ٥٠٪ على المصنعية','الخصم على أجور العمل فقط، ولا يشمل قطع الغيار.']
}
const token=location.hash.slice(1),demo=!token&&(location.pathname.replace(/\/$/,'')==='/rewards/demo'||location.protocol==='file:'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
let sample='G',busy=false,current,sharedPhone=''
async function gift(action,fields={}){
 if(demo){
  const r={tier:sample,settings:{}}
  if(action!=='book')return r
  const digits=v=>v.replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632))
  if(!/^(?:(?:\+|00)?20|0)?1[0125]\d{8}$/.test(digits(fields.phone).replace(/[\s()-]/g,'')))throw Error('جرّب رقم موبايل مصري من ١١ رقم.')
  const year=Number(digits(fields.year))
  if(!(year>=1980&&year<=2027)||!fields.day||fields.day<"2027-01-10"||fields.day>"2027-01-31"||!fields.time)throw Error('راجع سنة الصنع والموعد.')
  const code='DEMO-2027-'+sample+'001'
  return {...r,booked:true,code,message:['أهلًا إيزوتيكا، بطلب تأكيد حجز هدية السنة الجديدة.','فرع المنطقة الصناعية بالتجمع الثالث','الاسم — '+fields.name,'الموبايل — '+fields.phone,'العربية — '+fields.make+' '+fields.model+' '+fields.year,'الموعد المطلوب — '+fields.day+' الساعة '+fields.time+' بتوقيت القاهرة','الهدية — '+tiers[sample][1],'كود الهدية — '+code].join('\n')}
 }
 const r=await fetch('/rewards/api/gift',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...fields,token,action})})
 const data=await r.json()
 if(!r.ok)throw Error(data.error)
 return data
}
const note=t=>$('note').textContent=t
function enable(value){box.disabled=$('open').disabled=!value}
function modal(html){$('details').innerHTML=html;dialog.showModal()}
$('close').onclick=()=>dialog.close()
$('rules').onclick=()=>modal('<h2>شروط الهدية</h2><p>الدعوة خاصة بالعميل المسجّل في فرع المنطقة الصناعية بالتجمع الثالث. افتح هديتك الفردية خلال ٧ أيام من ربط الدعوة برقمك أو أول زيارة للرابط لو مش مربوط. الروابط الفردية لكل منها حجز واحد. رابط خصم المصنعية مشترك حتى نهاية يناير، ولكل عميل كود صرف مستقل بعد الحجز.</p><p>العرض لعملاء المصانع فقط أو اللي آخر تعامل ليهم كان في المصانع. بعد ما تفتحها، سجّل بياناتك واختار ميعاد من ١٠ إلى ٣١ يناير ٢٠٢٧. ابعت الكود على واتساب من رقم الدعوة. الزيارة بعد تأكيد الفرع. الكود صالح لمرة واحدة حتى نهاية يوم ٣١ يناير ٢٠٢٧ بتوقيت القاهرة. احتفظ بالرابط لنفسك.</p>')
$('options').onclick=()=>{
 modal('<h2>معاينة الجوائز</h2>'+Object.entries(tiers).map(([k,t])=>'<button data-tier="'+k+'">'+t[1]+'</button>').join('')+'<p>العرض التجريبي لا يصدر أكوادًا حقيقية.</p>')
 dialog.querySelectorAll('[data-tier]').forEach(el=>el.onclick=()=>{sample=el.dataset.tier;dialog.close();openGift()})
}
$('again').onclick=()=>{stage.className='';$('result').hidden=true;end=0;particles=[];f.clearRect(0,0,w,h);enable(true);$('options').click()}
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(current.code);$('status').textContent='تم نسخ الكود'}catch{getSelection().selectAllChildren($('code'));$('status').textContent='انسخ الكود المحدد'}}
function show(r){
 const initial=!current||stage.className!=="revealed"; current=r
 const [tier,title,detail]=tiers[r.tier]
 stage.className='revealed'
 $('result').hidden=false
 $('tier').textContent=tier;$('prize').textContent=title;$('detail').textContent=detail
 document.querySelector('.crown').textContent=r.tier==='G'?'♛':r.tier==='S'?'✦':'✧'
 document.querySelector('.voucher').hidden=!r.code
 $('status').textContent=demo?'كود تجريبي غير صالح للاستخدام':r.shared&&!r.booked?'كود العرض المشترك • كود الصرف بعد الحجز':r.shared?'كود الصرف الخاص بك • احتفظ به':'كود الهدية'
 $('code').textContent=r.code||''
 $('expiry').textContent='صالحة لحد ٣١ يناير ٢٠٢٧'
 $('book').hidden=!!(r.used||r.expired||r.confirmed)
 $('book').textContent=r.booked?(demo?'معاينة الرسالة':'فتح واتساب لإرسال الكود'):'احجز موعد في يناير'
 $('response').textContent=r.used?'تم استخدام الهدية':r.expired?'انتهت صلاحية الهدية':r.confirmed?'تم تأكيد الحجز. احتفظ برسالة واتساب بالكود لوقت الزيارة.':r.booked?(demo?'معاينة فقط • مفيش حجز فعلي':'طلبك مسجّل. لو لسه ما بعتّش رسالة واتساب، ابعتها من رقم الدعوة واستنى تأكيد الفرع.'):'عشان تستخدم هديتك، سجّل بياناتك واختار موعدك، وبعدها ابعت الكود على واتساب لتأكيد الحجز.'
 if(r.shared&&!r.booked&&!r.expired)$('response').textContent='سجّل موعدك برقمك المؤهل للحصول على كود صرف خاص بيك. احفظ الكود وابعت الرسالة للفرع لتأكيد الحجز.'
 $('address').textContent=r.settings.address||'فرع المنطقة الصناعية • التجمع الثالث'
 const map=$('map')
 $('address').after(map)
 map.href='https://maps.app.goo.gl/b84aWMv1tyxCxJeo9?g_st=iw'
 map.textContent='📍 اللوكيشن الجديد: المنطقة الصناعية، التجمع الثالث'
 map.hidden=false
 $('again').hidden=!demo
 if(initial&&!reduce&&['G','S'].includes(r.tier))celebrate(r.tier==='G'?10000:7500)
}
function days(form){
 const now=new Date(Date.now()+7200000),today=now.toISOString().slice(0,10),minute=now.getUTCHours()*60+now.getUTCMinutes()
 const {day,time}=form.elements
 for(let i=10;i<=31;i++){
  const value='2027-01-'+String(i).padStart(2,'0'),d=new Date(value+'T12:00:00Z')
  if(d.getUTCDay()===5||value<today||(value===today&&minute>=1020))continue
  day.add(new Option(d.toLocaleDateString('ar-EG',{timeZone:'Africa/Cairo',weekday:'long',day:'numeric',month:'long'}),value))
 }
 if(day.options.length===1){
  $('formError').textContent='انتهت مواعيد الحجز لشهر يناير ٢٠٢٧.'
  $('submitBooking').disabled=true
 }
 day.onchange=()=>{
  time.length=1;time.disabled=!day.value
  for(let i=600;i<=1080;i+=30){
   if(day.value===today&&i<=minute)continue
   const h=Math.floor(i/60),mins=i%60?'30':'00'
   time.add(new Option((h%12||12)+':'+mins+(h<12?' صباحًا':' مساءً'),h+':'+mins))
  }
 }
}
function whatsapp(r){
 if(demo){
  modal('<h2>معاينة رسالة واتساب</h2><p>تجربة فقط، مفيش بيانات اتحفظت أو اتبعتت.</p><p id="sampleMessage"></p>')
  $('sampleMessage').textContent=r.message
 }else location.href='https://wa.me/'+r.settings.whatsapp+'?text='+encodeURIComponent(r.message)
}
$('book').onclick=()=>{
 if(current.message)return whatsapp(current)
 const resume=current.booked
 modal('<h2>'+(resume?'كمّل الحجز على واتساب':'احجز موعد هديتك')+'</h2>'+
 '<p class="sub">فرع المنطقة الصناعية من ١٠ إلى ٣١ يناير ٢٠٢٧</p>'+
 (demo?'<p class="demo">معاينة فقط. جرّب ببيانات وهمية.</p>':'')+
 '<form id="booking">'+
 (resume?'':'<label class="wide">الاسم بالكامل<input name="name" required minlength="2" maxlength="80" autocomplete="name" placeholder="اسم صاحب الدعوة"></label>')+
 '<label class="wide">رقم الموبايل المسجّل لدى الفرع<input name="phone" required dir="ltr" type="tel" autocomplete="tel" maxlength="22" placeholder="01XXXXXXXXX"></label>'+
 (resume?'':'<label>ماركة العربية<input name="make" required maxlength="45" placeholder="Range Rover" dir="auto"></label><label>الموديل<input name="model" required maxlength="65" placeholder="Sport" dir="auto"></label>'+
 '<label class="wide">سنة الصنع<input name="year" inputmode="numeric" minlength="4" maxlength="4" required placeholder="2022"></label>'+
 '<label>يوم الزيارة<select name="day" required><option value="">اختار اليوم</option></select></label><label>الساعة<select name="time" required disabled><option value="">اختار الوقت</option></select></label>')+
 '<small class="wide">'+(resume?'هنفتح نفس رسالة حجزك بالكود.':'المواعيد بتوقيت القاهرة، والجمعة إجازة. هنحفظ بياناتك عشان نتابع الحجز.')+' ابعت الرسالة من رقم الدعوة واستنى تأكيد الفرع.</small>'+
 '<div id="formError" class="wide" role="alert"></div><button id="submitBooking" class="primary wide" type="submit">'+(demo?'معاينة رسالة واتساب':resume?'فتح واتساب':current.shared?'تسجيل الطلب والمتابعة لتأكيد واتساب':'تسجيل الطلب وفتح واتساب')+'</button></form>')
 const form=$('booking')
 if(current.shared&&sharedPhone){
  form.elements.phone.value=sharedPhone
  form.elements.phone.readOnly=true
 }
 if(!resume)days(form)
 form.onsubmit=async e=>{
  e.preventDefault()
  const submit=$('submitBooking'),error=$('formError')
  if(submit.disabled)return
  const fields=Object.fromEntries(new FormData(form))
  error.textContent='';submit.disabled=true
  try{
   const r=await gift(resume?'resume':'book',fields)
   show(r)
   if(form.isConnected&&dialog.open){dialog.close();if(!r.shared)whatsapp(r);else{
    $('response').textContent='طلبك مسجّل وبانتظار التأكيد. احفظ الكود واضغط فتح واتساب ثم إرسال داخل المحادثة.'
    modal('<h2>خطوة أخيرة لتأكيد الحجز</h2><p>طلبك اتسجّل. احتفظ بالكود، وافتح واتساب واضغط إرسال من رقم الحجز. استنى رد الفرع لتأكيد الموعد.</p><p dir="ltr" id="savedCode" style="overflow-wrap:anywhere"></p><button type="button" id="sendCode" class="primary">فتح واتساب لإرسال الكود</button>')
    $('savedCode').textContent=r.code
    $('sendCode').onclick=()=>whatsapp(r)
   }}
  }catch(ex){error.textContent=ex.message||'حاول مرة تانية.';submit.disabled=false}
 }
}
function sharedEntry(){
 modal('<h2>افتح هديتك</h2><p>اكتب رقم الموبايل المسجّل عند إيزوتيكا. هنسجّل فتح الهدية على رقمك لمتابعة العرض. فتح الهدية مش حجز.</p><form id="booking"><label class="wide">رقم الموبايل<input type="tel" dir="ltr" autocomplete="tel" maxlength="22" name="phone" required placeholder="01XXXXXXXXX"></label><div id="formError" class="wide" role="alert"></div><button class="primary wide" type="submit">عرض الهدية</button></form>')
 const form=$('booking'),btn=form.querySelector('button'),err=$('formError')
 form.onsubmit=async e=>{
  e.preventDefault()
  if(busy)return
  const entered=form.elements.phone.value.trim()
  busy=true;btn.disabled=true;err.textContent=''
  try{
   const r=await gift('open',{phone:entered})
   sharedPhone=entered
   if(dialog.open)dialog.close()
   stage.className='opening';enable(false)
   if(!reduce)await new Promise(resolve=>setTimeout(resolve,850))
   show(r)
  }catch(ex){err.textContent=ex.message||'حاول مرة تانية';btn.disabled=false}
  finally{busy=false}
 }
}
async function openGift(){
 if(busy)return
 busy=true;enable(false)
 try{
  const r=await gift('open')
  stage.className='opening'
  if(!reduce)await new Promise(resolve=>setTimeout(resolve,850))
  show(r)
 }catch(e){note(e.message||'حاول مرة تانية');enable(true)}
 finally{busy=false}
}
box.onclick=$('open').onclick=openGift
addEventListener('hashchange',()=>location.reload())
async function init(){
 if(!token&&!demo){
  document.querySelector('#open span').textContent='اكتشف الهدايا'
  box.setAttribute('aria-label','اكتشف الهدايا')
  note('لاستلام هديتك، افتح الرابط الخاص اللي وصلك من إيزوتيكا')
  box.onclick=$('open').onclick=()=>modal('<h2>هدايا السنة الجديدة</h2><p>لعملاء فرع المنطقة الصناعية بالتجمع الثالث اللي وصلتهم دعوة خاصة.</p><ul><li>صيانة مجانية لعميل واحد</li><li>خصم ٥٠٪ على إجمالي الفاتورة لأربعة عملاء</li><li>فحص شامل مجاني لـ٦٠ عميل</li><li>خصم ٥٠٪ على المصنعية لباقي المشاركين</li></ul><p>افتح رابط الدعوة خلال ٧ أيام من إرسالها. تقدر تستخدم الكود مرة واحدة لحد ٣١ يناير ٢٠٢٧.</p>')
  enable(true);return
 }
 if(demo){$('preview').hidden=false;note('نسخة تجريبية • افتح رابطك الخاص لاستلام هديتك');enable(true);return}
 try{
  const r=await gift('visit')
  if(r.identify){
   note('اكتب رقم موبايلك لفتح الهدية')
   box.onclick=$('open').onclick=sharedEntry
   enable(true);sharedEntry();return
  }
  if(r.tier)return show(r)
  note('افتح هديتك قبل '+new Date(r.until).toLocaleString('ar-EG',{timeZone:'Africa/Cairo',dateStyle:'medium',timeStyle:'short'}))
  enable(true)
  if(r.autoReveal)await openGift()
 }catch(e){note(e.message);$('open').hidden=true;box.hidden=true}
}
const snow=$('snow'),sky=$('fireworks'),s=snow.getContext('2d'),f=sky.getContext('2d')
let w,h,end=0,next=0,particles=[],last=0
function size(){w=stage.clientWidth;h=stage.clientHeight;sky.width=snow.width=w;sky.height=snow.height=h}
size();addEventListener('resize',size)
const flakes=Array.from({length:95},()=>[Math.random(),Math.random(),.4+Math.random()*1.6])
function celebrate(ms){end=performance.now()+ms;next=performance.now()+300;burst(.18);burst(.82)}
function burst(side){
 const x=(side??(Math.random()>.5?.84:.16))*w,y=w<680?h*(.13+Math.random()*.075):h*(.12+Math.random()*.48),col=['255,200,95','255,240,189','250,89,80','239,161,62'][Math.floor(Math.random()*4)]
 for(let i=0;i<115;i++){
  let a=Math.random()*6.283,v=1+Math.random()*5
  particles.push({x,y,u:v*Math.cos(a),v:v*Math.sin(a),age:0,col})
 }
}
function frame(t){
 requestAnimationFrame(frame)
 if(t-last<25)return
 last=t;s.clearRect(0,0,w,h)
 s.fillStyle='#ffffff99'
 for(const p of flakes){p[1]=(p[1]+.0008*p[2])%1;s.beginPath();s.arc(p[0]*w+10*Math.sin(t/2000+8*p[1]),p[1]*h,p[2],0,6.29);s.fill()}
 if(t<end&&t>=next){burst();next=t+390}
 f.clearRect(0,0,w,h)
 f.globalCompositeOperation='lighter'
 for(const p of particles){
  f.beginPath();f.moveTo(p.x-p.u*2,p.y-p.v*2);p.x+=p.u;p.y+=p.v;p.u*=.97;p.v=p.v*.97+.065
  f.lineTo(p.x,p.y);f.lineWidth=1.65;f.strokeStyle='rgba('+p.col+','+(1-p.age++/54)+')';f.stroke()
  f.fillStyle='rgba(255,239,186,'+(1-p.age/54)+')';f.fillRect(p.x-1,p.y-1,2,2)
 }
 particles=particles.filter(p=>p.age<54)
}
if(!reduce)requestAnimationFrame(frame)
init()