const $=id=>document.getElementById(id),stage=$('stage'),box=document.querySelector('.box'),dialog=$('dialog')
const tiers={
 G:['الجائزة الكبرى','صيانة مجانية بالكامل','تغيير زيت المحرك وفلتر الزيت وفلتر الهواء مجانًا.'],
 S:['جائزة قيّمة','خصم ٥٠٪ على إجمالي الفاتورة','الخصم شامل المصنعية وقطع الغيار.'],
 F:['مبروك!','فحص شامل مجاني','كشف بالكمبيوتر وفحص العفشة وتحديد احتياجات عربيتك.'],
 L:['مبروك!','خصم ٥٠٪ على المصنعية','الخصم على أجور العمل فقط، ولا يشمل قطع الغيار.']
}
const token=location.hash.slice(1),demo=!token&&(location.pathname.replace(/\/$/,'')==='/rewards/demo'||location.protocol==='file:'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
let sample='G',busy=false,current
async function gift(action){
 if(demo)return {tier:sample,code:'DEMO-2027-'+sample+'001',settings:{}}
 const r=await fetch('/rewards/api/gift',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token,action})})
 const data=await r.json()
 if(!r.ok)throw Error(data.error)
 return data
}
const note=t=>$('note').textContent=t
function enable(value){box.disabled=$('open').disabled=!value}
function modal(html){$('details').innerHTML=html;dialog.showModal()}
$('close').onclick=()=>dialog.close()
$('rules').onclick=()=>modal('<h2>شروط الهدية</h2><p>الدعوة خاصة بالعميل المسجّل في فرع المنطقة الصناعية بالتجمع الثالث. افتح هديتك خلال ٧ أيام من إرسال الدعوة. كل رابط له هدية واحدة وكود ثابت، حتى لو فتحته من جهاز تاني.</p><p>للاستفادة، احجز مع الفرع وقدّم الكود ورقم الموبايل المسجّل عند الزيارة. الكود صالح لمرة واحدة حتى نهاية يوم ٣١ يناير ٢٠٢٧ بتوقيت القاهرة. احتفظ بالرابط لنفسك.</p>')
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
 $('status').textContent=demo?'كود تجريبي غير صالح للاستخدام':'كود الهدية'
 $('code').textContent=r.code
 $('expiry').textContent=r.used?'تم استخدام الهدية':r.expired?'انتهت صلاحية الكود':'صالحة لحد ٣١ يناير ٢٠٢٧'
 $('book').hidden=!!(r.used||r.expired||r.confirmed||(r.booked&&!r.settings.whatsapp))
 $('book').textContent=r.settings.whatsapp?'احجز على واتساب':'اطلب حجز موعد'
 $('response').textContent=r.confirmed?'تم تأكيد الحجز':r.booked?'تم تسجيل طلبك. هيتم التواصل معاك لتأكيد الموعد.':''
 $('address').textContent=r.settings.address||'فرع المنطقة الصناعية • التجمع الثالث'
 $('map').hidden=!r.settings.map
 if(r.settings.map)$('map').href=r.settings.map
 $('again').hidden=!demo
 if(initial&&!reduce&&['G','S'].includes(r.tier))celebrate(r.tier==='G'?10000:7500)
}
$('book').onclick=async()=>{
 if(demo){$('response').textContent='دي معاينة فقط. مفيش طلب حجز اتبعت.';return}
 $('book').disabled=true
 try{
  const r=await gift('book');show(r)
  if(r.settings.whatsapp)location.href='https://wa.me/'+r.settings.whatsapp+'?text='+encodeURIComponent('أهلًا إيزوتيكا، حابب أحجز في فرع المنطقة الصناعية للاستفادة من '+tiers[r.tier][1]+'، كود '+r.code)
 }catch{$('response').textContent='تعذر تسجيل الطلب. أعد فتح الدعوة وحاول تاني.'}
 finally{$('book').disabled=false}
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
  if(r.code)return show(r)
  note('افتح هديتك قبل '+new Date(r.until).toLocaleString('ar-EG',{timeZone:'Africa/Cairo',dateStyle:'medium',timeStyle:'short'}))
  enable(true)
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