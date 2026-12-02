const $=s=>document.querySelector(s);
let state={tab:"bookings",data:null,traffic:null};
let leadAlertAfter=Date.now()-1000;
let leadAlertCursor="",leadAlertPolling=false;
const esc=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]));
function showLogin(){ $("#loginView").classList.remove("hidden");$("#dashView").classList.add("hidden");$("#logoutBtn").classList.add("hidden") }
function showDash(){ $("#loginView").classList.add("hidden");$("#dashView").classList.remove("hidden");$("#logoutBtn").classList.remove("hidden") }
function date(v){try{return new Date(v).toLocaleString("ar-EG")}catch{return v}}
const adminNumber=new Intl.NumberFormat("ar-EG");
function renderTraffic(traffic={}){
 state.traffic=traffic;
 const el=$("#visitorStats");if(!el)return;
 const values=[
  {label:"متواجدون الآن",value:traffic.online,detail:`نشطون خلال آخر ${traffic.onlineWindowMinutes||5} دقائق`,live:true},
  {label:"زوار الشهر الحالي",value:traffic.month,detail:"زوار مميزون هذا الشهر"},
  {label:"إجمالي الزوار",value:traffic.total,detail:"منذ تشغيل العداد"}
 ];
 el.innerHTML=values.map(x=>`<div class="traffic-stat ${x.live?"is-live":""}"><span>${x.label}</span><b>${adminNumber.format(Number(x.value)||0)}</b><small>${x.detail}</small></div>`).join("");
 const note=$("#trafficNote");
 if(note)note.textContent=traffic.startedAt?`بدأ تسجيل الزيارات: ${date(traffic.startedAt)} — تحديث الصفحة لا يُحتسب كزائر جديد.`:"سيبدأ تسجيل الزيارات مع أول زائر بعد تفعيل العداد.";
 renderTrafficHistory(traffic);renderVisitorList();
}
function miniTrafficTable(rows=[]){return rows.length?`<table><thead><tr><th>الفترة</th><th>الزوار</th><th>مشاهدات</th></tr></thead><tbody>${rows.map(x=>`<tr><td dir="ltr">${esc(x.period)}</td><td>${adminNumber.format(Number(x.unique_visitors)||0)}</td><td>${adminNumber.format(Number(x.page_views)||0)}</td></tr>`).join("")}</tbody></table>`:'<p class="traffic-empty">لا توجد بيانات بعد.</p>'}
function renderTrafficHistory(traffic={}){
 const daily=$("#trafficDaily"),monthly=$("#trafficMonthly");
 if(daily)daily.innerHTML=miniTrafficTable((traffic.daily||[]).slice(0,14));
 if(monthly)monthly.innerHTML=miniTrafficTable((traffic.monthlyHistory||[]).slice(0,12));
}
function renderVisitorList(){
 const el=$("#visitorList");if(!el)return;const q=($("#visitorSearch")?.value||"").trim().toLowerCase();
 const rows=(state.traffic?.visitors||[]).filter(x=>!q||Object.values(x).some(v=>String(v??"").toLowerCase().includes(q)));
 el.innerHTML=rows.length?`<table><thead><tr><th>الزائر</th><th>الجهاز</th><th>المتصفح / النظام</th><th>الدولة / اللغة</th><th>آخر صفحة</th><th>أول زيارة</th><th>آخر نشاط</th><th>مشاهدات</th></tr></thead><tbody>${rows.map(x=>`<tr><td dir="ltr">${esc(String(x.visitor_id||"").slice(0,10))}…</td><td>${esc(x.device_type||"—")}</td><td>${esc(x.browser||"—")}<br><small>${esc(x.os||"—")}</small></td><td>${esc(x.country||"—")}<br><small>${esc(x.language||"—")}</small></td><td dir="ltr">${esc(x.last_page||"/")}</td><td>${date(x.first_seen)}</td><td>${date(x.last_seen)}</td><td>${adminNumber.format(Number(x.page_views)||0)}</td></tr>`).join("")}</tbody></table>`:'<p class="traffic-empty">لا توجد نتائج.</p>';
}
function csvCell(v){const s=String(v??"");return `"${s.replace(/"/g,'""')}"`}
function exportTraffic(){
 const t=state.traffic||{},header=["نوع السجل","الفترة","الزوار المميزون","مشاهدات الصفحات","معرف الزائر","أول زيارة","آخر زيارة","الجهاز","المتصفح","نظام التشغيل","الدولة","اللغة","آخر صفحة","مصدر الزيارة"];
 const lines=[header,...(t.daily||[]).map(x=>["يومي",x.period,x.unique_visitors,x.page_views]),...(t.monthlyHistory||[]).map(x=>["شهري",x.period,x.unique_visitors,x.page_views]),...(t.visitors||[]).map(x=>["زائر مجهول","","",x.page_views,x.visitor_id,new Date(Number(x.first_seen)||0).toISOString(),new Date(Number(x.last_seen)||0).toISOString(),x.device_type,x.browser,x.os,x.country,x.language,x.last_page,x.first_referrer])];
 const blob=new Blob(["\ufeff"+lines.map(row=>row.map(csvCell).join(",")).join("\r\n")],{type:"text/csv;charset=utf-8"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`esotica-visitors-${new Date().toISOString().slice(0,10)}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
$("#trafficToggleList")?.addEventListener("click",()=>{const w=$("#visitorListWrap");w.classList.toggle("hidden");$("#trafficToggleList").textContent=w.classList.contains("hidden")?"عرض قائمة الزوار":"إخفاء قائمة الزوار"});
$("#trafficExport")?.addEventListener("click",exportTraffic);
$("#visitorSearch")?.addEventListener("input",renderVisitorList);
function render(){
 const d=state.data;if(!d)return;
 const all=[...d.bookings,...d.parts,...d.contacts], fresh=all.filter(x=>x.status==="new").length;
 $("#summaryText").textContent=`آخر تحديث: ${new Date().toLocaleString("ar-EG")}`;
 $("#stats").innerHTML=[
  ["إجمالي الطلبات",all.length],["جديدة",fresh],["حجوزات",d.bookings.length],["قطع غيار",d.parts.length]
 ].map(([a,b])=>`<div class="stat"><b>${b}</b><span>${a}</span></div>`).join("");
 renderTraffic(d.traffic||{});
 renderLeadSummary();
 renderTable();
}
function newLeadCount(){
 const d=state.data||{};
 return [...(d.bookings||[]),...(d.parts||[]),...(d.contacts||[])].filter(item=>item.status==="new").length;
}
function renderLeadSummary(latest=[]){
 const count=newLeadCount(),bar=$("#leadAlertBar"),title=$("#leadAlertTitle"),text=$("#leadAlertText");
 if(!bar||!title||!text)return;
 bar.classList.toggle("has-new",count>0);
 title.textContent=count?`${adminNumber.format(count)} طلب جديد يحتاج متابعة`:"لا توجد طلبات جديدة حاليًا";
 text.textContent=latest.length?`وصل الآن ${adminNumber.format(latest.length)} طلب جديد. افتح الطلبات لمراجعة التفاصيل.`:"يتم فحص الحجوزات وقطع الغيار والرسائل تلقائيًا كل 30 ثانية أثناء فتح اللوحة.";
 document.title=count?`(${count}) Esotica Admin`:"Esotica Admin";
}
function statusSelect(type,id,value){
 return `<select class="status" data-type="${type}" data-id="${id}">
 ${["new","contacted","confirmed","completed","cancelled"].map(x=>`<option value="${x}" ${x===value?"selected":""}>${({new:"جديد",contacted:"تم التواصل",confirmed:"مؤكد",completed:"مكتمل",cancelled:"ملغي"})[x]}</option>`).join("")}
 </select>`;
}
const BOOKING_SERVICE_NAMES={maintenance:"صيانة دورية",diagnostics:"فحص وتشخيص أعطال",inspection:"فحص شامل","body-paint":"سمكرة ودهان","spare-parts":"قطع غيار","warranty-insurance":"ضمان أو تأمين","mobile-service":"خدمة متنقلة",other:"خدمة أخرى"};
function bookingServiceName(value){return BOOKING_SERVICE_NAMES[value]||value||"طلب قديم — غير محدد"}
function renderTable(){
 const t=state.tab, rows=state.data?.[t]||[];
 if(!rows.length){$("#tableWrap").innerHTML='<div class="empty">لا توجد بيانات حتى الآن.</div>';return}
 let head="", body="";
 if(t==="bookings"){
  head="<th>#</th><th>العميل</th><th>الهاتف</th><th>السيارة</th><th>الفرع</th><th>الخدمة</th><th>الموعد</th><th>التفاصيل</th><th>الحالة</th>";
  body=rows.map(x=>`<tr><td>${x.id}</td><td>${esc(x.name)}<br><small>${date(x.created_at)}</small></td><td dir="ltr">${esc(x.phone)}</td><td>${esc(x.car_model)} / ${esc(x.year)}</td><td>${esc(x.branch)}</td><td>${esc(bookingServiceName(x.service_type))}</td><td>${esc(x.preferred_date)}<br><small dir="ltr">${esc(x.preferred_time||"—")}</small></td><td>${esc(x.details)}</td><td>${statusSelect("bookings",x.id,x.status)}</td></tr>`).join("");
 }else if(t==="parts"){
  head="<th>#</th><th>العميل</th><th>الهاتف</th><th>السيارة</th><th>VIN</th><th>القطعة</th><th>الحالة</th>";
  body=rows.map(x=>`<tr><td>${x.id}</td><td>${esc(x.name)}<br><small>${date(x.created_at)}</small></td><td dir="ltr">${esc(x.phone)}</td><td>${esc(x.car_model)} / ${esc(x.year)}</td><td dir="ltr">${esc(x.vin)}</td><td>${esc(x.details)}<br><small>${esc(x.part_code||"")}</small></td><td>${statusSelect("parts",x.id,x.status)}</td></tr>`).join("");
 }else{
  head="<th>#</th><th>العميل</th><th>الهاتف</th><th>الموضوع</th><th>الرسالة</th><th>الحالة</th>";
  body=rows.map(x=>`<tr><td>${x.id}</td><td>${esc(x.name)}<br><small>${date(x.created_at)}</small></td><td dir="ltr">${esc(x.phone)}</td><td>${esc(x.subject)}</td><td>${esc(x.message)}</td><td>${statusSelect("contacts",x.id,x.status)}</td></tr>`).join("");
 }
 $("#tableWrap").innerHTML=`<table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
 document.querySelectorAll(".status").forEach(s=>s.addEventListener("change",async e=>{
   const el=e.currentTarget, r=await fetch(`/api/admin/status/${el.dataset.type}/${el.dataset.id}`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({status:el.value})});
   if(!r.ok){alert("تعذر تحديث الحالة");await load()}
 }));
}
async function load(){
 const r=await fetch("/api/admin/dashboard",{cache:"no-store"});
 if(r.status===401||r.status===403){showLogin();return}
 const j=await r.json(); if(!r.ok){alert(j.error||"تعذر تحميل البيانات");return}
 state.data=j;showDash();render();renderCRMBridgeStatus(j.crmSync);void refreshEmailAlertStatus();
}
$("#loginForm").addEventListener("submit",async e=>{
 e.preventDefault();const m=$("#loginMsg");m.textContent="جاري الدخول...";
 const data=Object.fromEntries(new FormData(e.currentTarget).entries());
 const r=await fetch("/api/admin/login",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(data)});
 const j=await r.json().catch(()=>({}));
 if(!r.ok){m.textContent=j.error||"بيانات الدخول غير صحيحة.";m.className="form-msg err";return}
 m.textContent="";await load();
});
$("#logoutBtn").addEventListener("click",async()=>{await fetch("/api/admin/logout",{method:"POST"});showLogin()});
$("#refreshBtn").addEventListener("click",load);
async function refreshEmailAlertStatus(){
 if($("#dashView")?.classList.contains("hidden"))return;
 const title=$("#emailAlertStatus"),detail=$("#emailAlertDetail"),button=$("#retryEmailAlerts");if(!title||!detail||!button)return;
 try{
  const response=await fetch("/api/admin/email-alerts",{cache:"no-store"});if(!response.ok)return;
  const status=await response.json();
  title.textContent=status.configured?"إعداد خدمة البريد موجود":"تنبيهات البريد غير مهيأة";
  detail.textContent=status.configured?`قبلت خدمة الإرسال ${adminNumber.format(status.sent||0)} رسالة · معلقة: ${adminNumber.format(status.pending||0)} · فشل: ${adminNumber.format(status.failed||0)}.`:"يلزم ربط خدمة إرسال البريد في إعدادات الموقع قبل تفعيل التنبيهات. تنبيهات المتصفح مستقلة وتعمل أثناء فتح اللوحة.";
  if(status.lastError)detail.textContent+=" توجد محاولة لم تكتمل؛ راجع إعداد خدمة البريد ثم أعد المحاولة.";
  button.classList.toggle("hidden",!status.configured||!(status.pending||status.failed));
 }catch{}
}
$("#retryEmailAlerts")?.addEventListener("click",async()=>{
 const button=$("#retryEmailAlerts");button.disabled=true;
 try{
  const response=await fetch("/api/admin/email-alerts/retry",{method:"POST",headers:{"content-type":"application/json"},body:"{}"});
  if(!response.ok)$("#emailAlertDetail").textContent="تعذر جدولة إعادة المحاولة. راجع إعداد خدمة البريد.";
  else await refreshEmailAlertStatus();
 }catch{$("#emailAlertDetail").textContent="تعذر الاتصال. حاول مرة أخرى."}finally{button.disabled=false}
});
function renderCRMBridgeStatus(status={}){
 const title=$("#crmSyncStatus"),detail=$("#crmSyncDetail"),button=$("#syncCrmRequests");if(!title||!detail||!button)return;
 title.textContent=status.configured?"مزامنة الطلبات مع صفحة السيستم الموحدة":"ربط الطلبات بالسيستم غير مفعّل بعد";
 detail.textContent=status.configured?`تمت المزامنة: ${adminNumber.format(status.synced||0)} · في الانتظار: ${adminNumber.format(status.pending||0)} · تحتاج إعادة المحاولة: ${adminNumber.format(status.failed||0)}. نتيجة فحص العميل تظهر مع الطلب بعد المزامنة.`:"لا توجد نتيجة مؤكدة لفحص العميل حتى يكتمل الربط. الطلب محفوظ في الموقع ويمكن متابعته هنا.";
 button.disabled=!status.configured;
}
let crmStatusRefreshing=false;
async function refreshCRMBridgeStatus(){
 if(crmStatusRefreshing||$("#dashView")?.classList.contains("hidden"))return;
 crmStatusRefreshing=true;
 try{
  const response=await fetch("/api/admin/crm-sync",{cache:"no-store"});if(!response.ok)return;
  const status=await response.json(),previous=state.data?.crmSync;state.data=state.data||{};state.data.crmSync=status;renderCRMBridgeStatus(status);
  if(previous&&(previous.synced!==status.synced||previous.failed!==status.failed))await load();
 }catch{const detail=$("#crmSyncDetail");if(detail)detail.textContent="تعذر تحديث حالة الربط. نتيجة فحص العميل غير متاحة حاليًا."}finally{crmStatusRefreshing=false}
}
$("#syncCrmRequests")?.addEventListener("click",async()=>{
 const button=$("#syncCrmRequests"),detail=$("#crmSyncDetail");button.disabled=true;
 try{
  const response=await fetch("/api/admin/crm-sync",{method:"POST",headers:{"content-type":"application/json"},body:"{}"});
  if(!response.ok){if(detail)detail.textContent="تعذر بدء المزامنة. راجع ربط السيستم وحاول مرة أخرى.";return}
  if(detail)detail.textContent="تمت جدولة المزامنة؛ الطلبات المحفوظة لن تُكرر في السيستم.";
  await load();
 }catch{if(detail)detail.textContent="تعذر الاتصال. الطلبات المحفوظة ما زالت موجودة ويمكن إعادة المحاولة."}finally{button.disabled=!state.data?.crmSync?.configured}
});
async function pollLeadAlerts(){
 if(leadAlertPolling||$("#dashView").classList.contains("hidden"))return;
 leadAlertPolling=true;
 try{
  const alerts=[];
  for(let page=0;page<10;page++){
   const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);
   try{
    const params=new URLSearchParams({after:String(leadAlertAfter)});if(leadAlertCursor)params.set("cursor",leadAlertCursor);
    const response=await fetch(`/api/admin/lead-alerts?${params}`,{cache:"no-store",signal:controller.signal});if(!response.ok)break;
    const result=await response.json();
    alerts.push(...(result.alerts||[]));
    leadAlertCursor=result.nextCursor||"";leadAlertAfter=Number(result.now)||leadAlertAfter;
    if(!result.hasMore||!leadAlertCursor)break;
   }catch{break}finally{clearTimeout(timeout)}
  }
  if(!alerts.length)return;
  if("Notification" in window&&Notification.permission==="granted")try{
   new Notification("طلبات جديدة من موقع Esotica",{body:`وصل ${adminNumber.format(alerts.length)} طلب جديد. افتح لوحة الإدارة لمراجعة التفاصيل.`});
  }catch{}
  await load();renderLeadSummary(alerts);
 }catch{}finally{leadAlertPolling=false}
}
$("#enableBrowserAlerts")?.addEventListener("click",async()=>{
 const button=$("#enableBrowserAlerts");
 if(!("Notification" in window)){button.textContent="المتصفح لا يدعم التنبيهات";button.disabled=true;return}
 const permission=await Notification.requestPermission();
 button.textContent=permission==="granted"?"التنبيهات مفعلة":"لم يتم السماح بالتنبيهات";
 button.disabled=permission==="granted";
});
if("Notification" in window&&Notification.permission==="granted"){$("#enableBrowserAlerts").textContent="التنبيهات مفعلة";$("#enableBrowserAlerts").disabled=true}
window.setInterval(()=>{void pollLeadAlerts();void refreshEmailAlertStatus();void refreshCRMBridgeStatus()},30000);
async function refreshTraffic(){
 if($("#dashView").classList.contains("hidden"))return;
 try{
  const r=await fetch("/api/admin/traffic",{cache:"no-store"});if(!r.ok)return;
  const j=await r.json();state.data=state.data||{};state.data.traffic=j.traffic||{};renderTraffic(state.data.traffic);
 }catch{}
}
window.setInterval(refreshTraffic,60000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)void refreshTraffic()});
document.querySelectorAll(".tabs button").forEach(b=>b.addEventListener("click",()=>{
  document.querySelectorAll(".tabs button").forEach(x=>x.classList.remove("active"));b.classList.add("active");state.tab=b.dataset.tab;
  if(state.tab==="site"){$("#tableWrap").classList.add("hidden");$("#sitePanel").classList.remove("hidden");loadCMS()}
  else{$("#tableWrap").classList.remove("hidden");$("#sitePanel").classList.add("hidden");renderTable()}
}));
load();

let cmsData={settings:{},reviews:[]};
const CMS_CONTENT_FIELDS=[...document.querySelectorAll("[data-managed-content-field]")].map(field=>field.name);
const CMS_TEXT_FIELDS=[...CMS_CONTENT_FIELDS,"hero_title","hero_subtitle","hero_primary_text","hero_primary_link","hero_secondary_text","hero_secondary_link","accent_color","brand_name","brand_subtitle","contact_phone","whatsapp_number","contact_email","facebook_url","instagram_url","services_page_title","services_page_title_en","services_page_intro","services_page_intro_en","about_page_title","about_page_title_en","about_page_intro","about_page_intro_en","warranty_page_title","warranty_page_title_en","warranty_page_intro","warranty_page_intro_en","contact_page_title","contact_page_title_en","contact_page_intro","contact_page_intro_en"];

async function loadCMS(){
  const r=await fetch("/api/admin/site-settings",{cache:"no-store"});
  if(!r.ok)return;
  cmsData=await r.json();
  const f=$("#siteSettingsForm"),s=cmsData.settings||{};
  if(f){
    for(const name of CMS_TEXT_FIELDS){
      if(f.elements[name] && s[name]!=null)f.elements[name].value=s[name];
    }
    for(const name of ["show_services","show_booking","show_parts","show_branches","show_reviews","show_contact","show_brand_text"]){
      if(f.elements[name])f.elements[name].checked=s[name]!=="false";
    }
    if(s.section_order){
      const order=s.section_order.split(",");
      const sorter=$("#sectionSorter");
      order.forEach(id=>{const el=sorter?.querySelector(`[data-id="${id}"]`);if(el)sorter.appendChild(el)});
    }
  }
  renderAdminReviews();
}
function renderAdminReviews(){
  const el=$("#reviewsAdminList");if(!el)return;
  if(!cmsData.reviews?.length){el.innerHTML='<p>لا توجد تقييمات بعد.</p>';return}
  el.innerHTML=cmsData.reviews.map(x=>`
    <div class="review-admin">
      <strong>${esc(x.customer_name)} — ${x.rating}★</strong>
      <p>${esc(x.review_text)}</p>
      <small>${x.visible?"ظاهر على الموقع":"مخفي"}</small>
      <div class="review-actions">
        <button data-review-toggle="${x.id}">${x.visible?"إخفاء":"إظهار"}</button>
        <button data-review-delete="${x.id}">حذف</button>
      </div>
    </div>`).join("");
  document.querySelectorAll("[data-review-toggle]").forEach(b=>b.onclick=()=>reviewAction(b.dataset.reviewToggle,"toggle"));
  document.querySelectorAll("[data-review-delete]").forEach(b=>b.onclick=()=>{if(confirm("حذف التقييم؟"))reviewAction(b.dataset.reviewDelete,"delete")});
}
async function reviewAction(id,action){
  const r=await fetch(`/api/admin/reviews/${id}`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action})});
  if(!r.ok){alert("تعذر تحديث التقييم");return}await loadCMS();
}
$("#siteSettingsForm")?.addEventListener("submit",async e=>{
  e.preventDefault();const f=e.currentTarget;
  const payload={};
  for(const name of CMS_TEXT_FIELDS)payload[name]=f.elements[name].value;
  for(const name of ["show_services","show_booking","show_parts","show_branches","show_reviews","show_contact","show_brand_text"])payload[name]=String(f.elements[name].checked);
  payload.section_order=[...$("#sectionSorter").children].map(x=>x.dataset.id).join(",");
  const r=await fetch("/api/admin/site-settings",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(payload)});
  const result=await r.json().catch(()=>({}));
  const m=$("#siteMsg");m.textContent=r.ok?"تم حفظ تغييرات الموقع.":(result.error||"تعذر الحفظ.");m.className="form-msg "+(r.ok?"ok":"err");
});
$("#reviewForm")?.addEventListener("submit",async e=>{
  e.preventDefault();const f=e.currentTarget,d=Object.fromEntries(new FormData(f).entries());
  const r=await fetch("/api/admin/reviews",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(d)});
  const m=$("#reviewMsg");m.textContent=r.ok?"تمت إضافة التقييم.":"تعذر إضافة التقييم.";m.className="form-msg "+(r.ok?"ok":"err");
  if(r.ok){f.reset();await loadCMS()}
});
(function initSorter(){
 const s=$("#sectionSorter");if(!s)return;let dragging=null;
 s.querySelectorAll("[draggable=true]").forEach(item=>{
   item.addEventListener("dragstart",()=>{dragging=item;item.classList.add("dragging")});
   item.addEventListener("dragend",()=>{item.classList.remove("dragging");dragging=null});
 });
 s.addEventListener("dragover",e=>{
   e.preventDefault();if(!dragging)return;
   const after=[...s.querySelectorAll("[draggable=true]:not(.dragging)")].find(el=>e.clientY<=el.getBoundingClientRect().top+el.offsetHeight/2);
   if(after)s.insertBefore(dragging,after);else s.appendChild(dragging);
 });
})();


/* ===== Admin productivity upgrade: search, filters, details, CSV export ===== */
const adminFilters={q:"",status:"",date:""};

function filteredAdminRows(){
  const rows=state.data?.[state.tab]||[];
  if(state.tab==="site")return [];
  return rows.filter(x=>{
    const q=adminFilters.q.trim().toLowerCase();
    const hay=Object.values(x).map(v=>String(v??"")).join(" ").toLowerCase();
    if(q && !hay.includes(q))return false;
    if(adminFilters.status && x.status!==adminFilters.status)return false;
    if(adminFilters.date){
      const d=new Date(Number(x.created_at)||x.created_at);
      const local=[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
      if(local!==adminFilters.date)return false;
    }
    return true;
  });
}

function adminDetailsButton(type,id){
  return `<button class="row-action" type="button" data-details-type="${type}" data-details-id="${id}">التفاصيل</button>`;
}
const ADMIN_SOURCE_NAMES={offer:"عرض",event:"حدث",warranty:"خدمة الضمان",insurance:"شركات التأمين",service:"خدمة",page:"صفحة",direct:"دخول مباشر"};
function adminMarketingLines(row){
  const m=row?.marketing;
  if(!m||m.campaignStatus==="unavailable")return ["مصدر الزيارة غير متاح"];
  if(m.campaignStatus==="disabled")return ["قياس المصدر غير مفعّل"];
  const source=({facebook:"فيسبوك",instagram:"إنستجرام",direct:"دخول مباشر",search:"بحث",social:"وسائل التواصل",referral:"إحالة"})[m.campaignSource]||m.campaignSource||"مصدر الزيارة غير متاح";
  const medium=({paid_social:"إعلان ممول بحسب الرابط",paid:"إعلان ممول بحسب الرابط",cpc:"إعلان ممول بحسب الرابط",ppc:"إعلان ممول بحسب الرابط",organic_social:"منشور مجاني",organic:"منشور مجاني"})[m.campaignMedium]||m.campaignMedium;
  return [[source,medium].filter(Boolean).join(" — "),m.campaignName?`الحملة: ${m.campaignName}`:"",m.campaignId?`رقم الحملة: ${m.campaignId}`:"",m.adsetName?`المجموعة: ${m.adsetName}`:"",m.adsetId?`رقم المجموعة: ${m.adsetId}`:"",m.adName?`الإعلان: ${m.adName}`:"",m.adId?`رقم الإعلان: ${m.adId}`:"",m.postName?`المنشور: ${m.postName}`:"",m.postId?`رقم المنشور: ${m.postId}`:""].filter(Boolean);
}
function bookingModeName(value){return ({mobile:"خدمة متنقلة",center:"في المركز"})[value]||""}
function bookingRegionName(value){return ({"new-cairo":"القاهرة الجديدة والتجمع","cairo-other":"مناطق أخرى في القاهرة","zayed-october":"الشيخ زايد و6 أكتوبر","giza-other":"مناطق أخرى في الجيزة"})[value]||value||""}
function adminLeadSourceText(row){
  const type=ADMIN_SOURCE_NAMES[row?.source_type]||(!row?.source_type?"طلب قديم — المصدر غير مسجل":"مصدر آخر");
  const internal=row?.source_type&&row.source_type!=="direct"?(row.source_label?`${type} — ${row.source_label}`:type):"";
  return [...adminMarketingLines(row),internal].filter(Boolean).join(" | ");
}
function adminLeadSourceBadge(row){
  const safeType=Object.hasOwn(ADMIN_SOURCE_NAMES,row?.source_type)?row.source_type:"legacy";
  const [first,...rest]=adminMarketingLines(row);
  const internal=row?.source_type&&row.source_type!=="direct"?`${ADMIN_SOURCE_NAMES[row.source_type]||"مصدر داخلي"}${row.source_label?` — ${row.source_label}`:""}`:"";
  return `<span class="lead-source-badge is-${safeType}"><small>مصدر الطلب</small><strong>${esc(first)}</strong>${[...rest,internal].filter(Boolean).map(line=>`<small>${esc(line)}</small>`).join("")}</span>`;
}
function adminCRMMatchText(row){
 const crm=row?.crm,match=crm?.result?.match;
 if(crm?.syncState==="synced"&&match){
  if(match.status==="existing_customer"&&match.basis==="phone"&&match.count===1)return "عميل حالي — تطابق رقم الهاتف";
  if(match.status==="possible_match")return match.basis==="phone"?"أكثر من سجل بنفس الرقم — يحتاج مراجعة":"اسم مشابه لعميل مسجل — يحتاج مراجعة";
  if(match.status==="possible_new")return "ممكن يكون عميل جديد — لا يوجد تطابق مسجل";
 }
 if(!state.data?.crmSync?.configured)return "فحص العميل غير متاح — الربط غير مفعّل";
 if(crm?.syncState==="failed"||crm?.syncState==="skipped")return "تعذر فحص العميل — يحتاج إعادة المحاولة";
 if(crm?.lastError)return "فحص العميل غير متاح مؤقتًا — ستتم إعادة المحاولة";
 return "في انتظار فحص العميل في السيستم";
}
function adminCRMMatchBadge(row){return `<small class="lead-source-badge">${esc(adminCRMMatchText(row))}</small>`}

function renderTable(){
 const t=state.tab, rows=filteredAdminRows();
 if(t==="site")return;
 if(!rows.length){$("#tableWrap").innerHTML='<div class="empty">لا توجد نتائج مطابقة.</div>';return}
 let head="", body="";
 if(t==="bookings"){
  head="<th>#</th><th>العميل</th><th>الهاتف</th><th>السيارة</th><th>الفرع</th><th>الخدمة</th><th>الموعد</th><th>التفاصيل</th><th>مصدر الطلب</th><th>الحالة</th><th></th>";
  body=rows.map(x=>`<tr><td>${x.id}<br><small>${esc(x.requestReference||"")}</small></td><td>${esc(x.name)}<br><small>${date(x.created_at)}</small>${adminCRMMatchBadge(x)}</td><td dir="ltr">${esc(x.phone)}</td><td>${esc(x.car_model)}${x.year?` / ${esc(x.year)}`:""}</td><td>${x.booking_mode==="mobile"?`${esc(bookingModeName(x.booking_mode))}<br><small>${esc(bookingRegionName(x.region))}</small>`:esc(x.branch)}</td><td>${esc(bookingServiceName(x.service_type))}</td><td>${esc(x.preferred_date||"يتحدد بعد التواصل")}<br><small dir="ltr">${esc(x.preferred_time||"—")}</small></td><td>${esc(x.details)}</td><td>${adminLeadSourceBadge(x)}</td><td>${statusSelect("bookings",x.id,x.status)}</td><td>${adminDetailsButton("bookings",x.id)}</td></tr>`).join("");
 }else if(t==="parts"){
  head="<th>#</th><th>العميل</th><th>الهاتف</th><th>السيارة</th><th>VIN</th><th>القطعة</th><th>مصدر الطلب</th><th>الحالة</th><th></th>";
  body=rows.map(x=>`<tr><td>${x.id}<br><small>${esc(x.requestReference||"")}</small></td><td>${esc(x.name)}<br><small>${date(x.created_at)}</small>${adminCRMMatchBadge(x)}</td><td dir="ltr">${esc(x.phone)}</td><td>${esc(x.car_model)} / ${esc(x.year)}</td><td dir="ltr">${esc(x.vin)}</td><td>${esc(x.details)}<br><small>${esc(x.part_code||"")}</small></td><td>${adminLeadSourceBadge(x)}</td><td>${statusSelect("parts",x.id,x.status)}</td><td>${adminDetailsButton("parts",x.id)}</td></tr>`).join("");
 }else{
  head="<th>#</th><th>العميل</th><th>الهاتف</th><th>الموضوع</th><th>الرسالة</th><th>مصدر الطلب</th><th>الحالة</th><th></th>";
  body=rows.map(x=>`<tr><td>${x.id}<br><small>${esc(x.requestReference||"")}</small></td><td>${esc(x.name)}<br><small>${date(x.created_at)}</small>${adminCRMMatchBadge(x)}</td><td dir="ltr">${esc(x.phone)}</td><td>${esc(x.subject)}</td><td>${esc(x.message)}</td><td>${adminLeadSourceBadge(x)}</td><td>${statusSelect("contacts",x.id,x.status)}</td><td>${adminDetailsButton("contacts",x.id)}</td></tr>`).join("");
 }
 $("#tableWrap").innerHTML=`<table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
 document.querySelectorAll(".status").forEach(s=>s.addEventListener("change",async e=>{
   const el=e.currentTarget, r=await fetch(`/api/admin/status/${el.dataset.type}/${el.dataset.id}`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({status:el.value})});
   if(!r.ok){alert("تعذر تحديث الحالة");await load()}
 }));
 document.querySelectorAll("[data-details-id]").forEach(b=>b.addEventListener("click",()=>openAdminDetails(b.dataset.detailsType,Number(b.dataset.detailsId))));
}

function openAdminDetails(type,id){
  const row=(state.data?.[type]||[]).find(x=>Number(x.id)===Number(id));if(!row)return;
  const labels={id:"رقم الطلب",created_at:"تاريخ الإنشاء",name:"اسم العميل",phone:"الهاتف",car_model:"السيارة / الموديل",year:"السنة",branch:"الفرع",service_type:"نوع الخدمة",preferred_date:"التاريخ المفضل",preferred_time:"الوقت المفضل",details:"التفاصيل",vin:"VIN",part_code:"كود القطعة",quantity:"الكمية",subject:"الموضوع",message:"الرسالة",status:"الحالة"};
  const body=$("#adminModalBody");
  body.innerHTML=Object.entries(row).filter(([k])=>labels[k]).map(([k,v])=>`<div class="detail-row"><span>${labels[k]}</span><strong ${["phone","vin"].includes(k)?'dir="ltr"':""}>${esc(k==="created_at"?date(v):k==="service_type"?bookingServiceName(v):v)}</strong></div>`).join("");
  $("#adminModal").classList.remove("hidden");
}

function exportFilteredCSV(){
  const rows=filteredAdminRows();if(!rows.length){alert("لا توجد بيانات للتصدير.");return}
  const keys=state.tab==="bookings"?["id","requestReference","created_at","name","phone","car_model","year","booking_mode","region","branch","service_type","preferred_date","preferred_time","details","source_summary","source_id","source_page","status"]:
    state.tab==="parts"?["id","created_at","name","phone","car_model","year","vin","part_code","quantity","details","source_summary","source_id","source_page","status"]:
    ["id","created_at","name","phone","subject","message","source_summary","source_id","source_page","status"];
  const labels={id:"رقم الطلب",requestReference:"مرجع الطلب",created_at:"تاريخ الإنشاء",name:"اسم العميل",phone:"الهاتف",car_model:"السيارة",year:"السنة",booking_mode:"مكان الخدمة",region:"منطقة الخدمة",branch:"الفرع",service_type:"نوع الخدمة",preferred_date:"التاريخ",preferred_time:"الوقت",details:"التفاصيل",status:"الحالة",vin:"VIN",part_code:"كود القطعة",quantity:"الكمية",subject:"الموضوع",message:"الرسالة",source_summary:"مصدر الطلب",source_id:"رقم العرض / الحدث",source_page:"الصفحة الأصلية"};
  const q=v=>'"'+String(v??"").replace(/"/g,'""')+'"';
  const csv=[keys.map(k=>q(labels[k]||k)).join(","),...rows.map(r=>keys.map(k=>q(k==="created_at"?date(r[k]):k==="source_summary"?adminLeadSourceText(r):k==="service_type"?bookingServiceName(r[k]):k==="booking_mode"?bookingModeName(r[k]):k==="region"?bookingRegionName(r[k]):r[k])).join(","))].join("\r\n");
  const blob=new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`esotica-${state.tab}-${new Date().toISOString().slice(0,10)}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}

(function initAdminTools(){
  const wrap=$("#tableWrap");if(!wrap)return;
  const tools=document.createElement("div");
  tools.className="admin-tools";
  tools.innerHTML=`
    <div class="admin-search"><input id="adminSearch" placeholder="بحث بالاسم أو الهاتف أو رقم الطلب..."></div>
    <select id="adminStatusFilter"><option value="">كل الحالات</option><option value="new">جديد</option><option value="contacted">تم التواصل</option><option value="confirmed">مؤكد</option><option value="completed">مكتمل</option><option value="cancelled">ملغي</option></select>
    <input id="adminDateFilter" type="date">
    <button id="adminClearFilters" class="tool-btn" type="button">مسح الفلاتر</button>
    <button id="adminExport" class="tool-btn tool-primary" type="button">تحميل Excel/CSV</button>`;
  wrap.parentNode.insertBefore(tools,wrap);
  $("#adminSearch").addEventListener("input",e=>{adminFilters.q=e.target.value;renderTable()});
  $("#adminStatusFilter").addEventListener("change",e=>{adminFilters.status=e.target.value;renderTable()});
  $("#adminDateFilter").addEventListener("change",e=>{adminFilters.date=e.target.value;renderTable()});
  $("#adminClearFilters").addEventListener("click",()=>{adminFilters.q=adminFilters.status=adminFilters.date="";$("#adminSearch").value="";$("#adminStatusFilter").value="";$("#adminDateFilter").value="";renderTable()});
  $("#adminExport").addEventListener("click",exportFilteredCSV);

  const modal=document.createElement("div");modal.id="adminModal";modal.className="admin-modal hidden";
  modal.innerHTML='<div class="admin-modal-card"><div class="admin-modal-head"><h2>تفاصيل الطلب</h2><button id="adminModalClose" type="button">×</button></div><div id="adminModalBody"></div></div>';
  document.body.appendChild(modal);
  $("#adminModalClose").onclick=()=>modal.classList.add("hidden");
  modal.addEventListener("click",e=>{if(e.target===modal)modal.classList.add("hidden")});
})();


/* ===== Request notes, trash, offers and gallery management ===== */
const renderRegularAdminTable=renderTable;
renderTable=function(){
  if(state.tab!=="trash")return renderRegularAdminTable();
  const rows=state.data?.trash||[];
  const q=(adminFilters.q||"").trim().toLowerCase();
  const list=rows.filter(x=>!q||Object.values(x).join(" ").toLowerCase().includes(q));
  if(!list.length){$("#tableWrap").innerHTML='<div class="empty">لا توجد طلبات في المحذوفات.</div>';return}
  $("#tableWrap").innerHTML=`<table><thead><tr><th>النوع</th><th>#</th><th>العميل</th><th>الهاتف</th><th>تاريخ الحذف</th><th>الملاحظة</th><th>إجراءات</th></tr></thead><tbody>${
    list.map(x=>`<tr>
      <td>${({bookings:"حجز",parts:"قطع غيار",contacts:"رسالة"})[x.request_type]||x.request_type}</td>
      <td>${x.request_id}</td><td>${esc(x.name)}</td><td dir="ltr">${esc(x.phone)}</td>
      <td>${date(x.deleted_at)}</td><td>${esc(x.note||"")}</td>
      <td><div class="row-actions"><button class="row-action" data-restore="${x.request_type}:${x.request_id}">استرجاع</button><button class="row-action danger" data-permanent="${x.request_type}:${x.request_id}">حذف نهائي</button></div></td>
    </tr>`).join("")
  }</tbody></table>`;
  document.querySelectorAll("[data-restore]").forEach(b=>b.onclick=()=>trashAction(b.dataset.restore,"restore"));
  document.querySelectorAll("[data-permanent]").forEach(button=>button.onclick=()=>{
    const [,id]=button.dataset.permanent.split(":"),phrase=`DELETE ${id}`;
    const typed=prompt(`الحذف النهائي لا يمكن استرجاعه. للتأكيد اكتب: ${phrase}`);
    if(typed===phrase)trashAction(button.dataset.permanent,"permanent",phrase);
  });
};

async function loadTrash(){
  const r=await fetch("/api/admin/trash",{cache:"no-store"});
  if(!r.ok)return;
  const j=await r.json();state.data=state.data||{};state.data.trash=j.trash||[];renderTable();
}
document.querySelector('[data-tab="trash"]')?.addEventListener("click",loadTrash);

async function trashAction(key,action,confirmText=""){
  const [type,id]=key.split(":");
  const r=await fetch(`/api/admin/request/${type}/${id}`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action,confirm:confirmText})});
  if(!r.ok){alert("تعذر تنفيذ الإجراء.");return}
  await loadTrash();
}

openAdminDetails=function(type,id){
  const row=(state.data?.[type]||[]).find(x=>Number(x.id)===Number(id));if(!row)return;
  const labels={id:"رقم الطلب",requestReference:"مرجع الطلب",created_at:"تاريخ الإنشاء",name:"اسم العميل",phone:"الهاتف",car_model:"السيارة / الموديل",year:"السنة",booking_mode:"مكان الخدمة",region:"منطقة الخدمة",vehicle_model:"موديل العربية",branch:"الفرع",service_type:"نوع الخدمة",preferred_date:"التاريخ المفضل",preferred_time:"الوقت المفضل",details:"التفاصيل",vin:"VIN",part_code:"كود القطعة",quantity:"الكمية",subject:"الموضوع",message:"الرسالة",status:"الحالة",source_type:"نوع المصدر",source_label:"اسم العرض / الحدث / الخدمة",source_id:"رقم العرض / الحدث",source_page:"الصفحة الأصلية"};
  const body=$("#adminModalBody");
  body.innerHTML=`<div class="request-source-panel"><small>مصدر الطلب</small><strong>${esc(adminLeadSourceText(row))}</strong>${row.source_page?`<span dir="ltr">${esc(row.source_page)}</span>`:""}</div><div class="request-source-panel"><small>فحص العميل في السيستم</small><strong>${esc(adminCRMMatchText(row))}</strong>${row.crm?.checkedAt?`<small>وقت الفحص: ${esc(date(row.crm.checkedAt))}</small>`:""}<a href="https://crm.esoticaegypt.com/#unifiedAdmin" target="_blank" rel="noopener">متابعة الطلب في الصفحة الموحدة</a></div>`+Object.entries(row).filter(([k])=>labels[k]).map(([k,v])=>`<div class="detail-row"><span>${labels[k]}</span><strong ${["phone","vin","source_page","requestReference"].includes(k)?'dir="ltr"':""}>${esc(k==="created_at"?date(v):k==="service_type"?bookingServiceName(v):k==="booking_mode"?bookingModeName(v):k==="region"?bookingRegionName(v):v)}</strong></div>`).join("")+
    `<div class="request-note-box"><label>ملاحظة إدارية<textarea id="requestAdminNote" rows="4" maxlength="3000">${esc(row.admin_note||"")}</textarea></label><p id="requestNoteMsg" class="form-msg"></p></div>
     <div class="modal-actions"><button id="saveRequestNote" class="tool-btn tool-primary" type="button">حفظ الملاحظة</button><button id="deleteRequest" class="tool-btn danger" type="button">نقل للمحذوفات</button></div>`;
  $("#adminModal").classList.remove("hidden");
  $("#saveRequestNote").onclick=async()=>{
    const note=$("#requestAdminNote").value;
    const r=await fetch(`/api/admin/request/${type}/${id}`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action:"note",note})});
    $("#requestNoteMsg").textContent=r.ok?"تم حفظ الملاحظة.":"تعذر حفظ الملاحظة.";
    if(r.ok)row.admin_note=note;
  };
  $("#deleteRequest").onclick=async()=>{
    if(!confirm("نقل الطلب إلى المحذوفات؟"))return;
    const r=await fetch(`/api/admin/request/${type}/${id}`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action:"delete"})});
    if(!r.ok){alert("تعذر حذف الطلب.");return}
    $("#adminModal").classList.add("hidden");await load();
  };
};

const previousLoadCMS=loadCMS;
loadCMS=async function(){
  const r=await fetch("/api/admin/site-settings",{cache:"no-store"});
  if(!r.ok)return;
  cmsData=await r.json();
  const f=$("#siteSettingsForm"),s=cmsData.settings||{};
  if(f){
    for(const name of CMS_TEXT_FIELDS){
      if(f.elements[name]&&s[name]!=null)f.elements[name].value=s[name];
    }
    for(const name of ["show_services","show_booking","show_parts","show_branches","show_reviews","show_contact","show_brand_text"]){
      if(f.elements[name])f.elements[name].checked=s[name]!=="false";
    }
    if(s.section_order){
      const order=s.section_order.split(","),sorter=$("#sectionSorter");
      order.forEach(id=>{const el=sorter?.querySelector(`[data-id="${id}"]`);if(el)sorter.appendChild(el)});
    }
  }
  renderAdminReviews();
  renderOffersAdmin();
  renderEventsAdmin();
  renderGalleryAdmin();
};

function renderOffersAdmin(){
  const el=$("#offersAdminList");if(!el)return;
  const rows=cmsData.offers||[];
  if(!rows.length){el.innerHTML="<p>لا توجد عروض بعد.</p>";return}
  el.innerHTML=rows.map(x=>`<div class="content-admin-item">
    ${x.image_media_id?`<img src="${x.image_media_id==="builtin:jlr-cashback-50"?"/site/offer-cashback-jlr-v2.webp?v=20261001-1":`/api/media/${x.image_media_id}`}" alt="">`:""}
    <div class="content-admin-copy"><strong>${esc(x.title)}</strong><p>${esc(x.description||"")}</p><small>${x.visible?"ظاهر":"مخفي"} ${x.end_date?"• حتى "+esc(x.end_date):""}</small></div>
    <div class="review-actions"><button data-offer-edit="${x.id}">تعديل</button><button data-offer-toggle="${x.id}">${x.visible?"إخفاء":"إظهار"}</button><button data-offer-delete="${x.id}">حذف</button></div>
  </div>`).join("");
  document.querySelectorAll("[data-offer-edit]").forEach(b=>b.onclick=()=>editOffer(Number(b.dataset.offerEdit)));
  document.querySelectorAll("[data-offer-toggle]").forEach(b=>b.onclick=()=>offerAction(Number(b.dataset.offerToggle),"toggle"));
  document.querySelectorAll("[data-offer-delete]").forEach(b=>b.onclick=()=>{if(confirm("حذف العرض؟"))offerAction(Number(b.dataset.offerDelete),"delete")});
}

function editOffer(id){
  const x=(cmsData.offers||[]).find(o=>Number(o.id)===id),f=$("#offerForm");if(!x||!f)return;
  f.elements.offerId.value=x.id;f.elements.title.value=x.title||"";f.elements.description.value=x.description||"";
  f.elements.titleEn.value=x.title_en||"";f.elements.descriptionEn.value=x.description_en||"";
  f.elements.startDate.value=x.start_date||"";f.elements.endDate.value=x.end_date||"";f.elements.buttonText.value=x.button_text||"احجز الآن";f.elements.buttonTextEn.value=x.button_text_en||"Book Now";f.elements.buttonLink.value=x.button_link||"/booking";
  $("#offerCancelEdit").classList.remove("hidden");f.scrollIntoView({behavior:"smooth",block:"center"});
}
$("#offerCancelEdit")?.addEventListener("click",()=>{const f=$("#offerForm");f.reset();f.elements.offerId.value="";$("#offerCancelEdit").classList.add("hidden")});

async function offerAction(id,action){
  const r=await fetch(`/api/admin/offers/${id}`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action})});
  if(!r.ok){alert("تعذر تحديث العرض.");return}await loadCMS();
}

$("#offerForm")?.addEventListener("submit",async e=>{
  e.preventDefault();const f=e.currentTarget,m=$("#offerMsg");m.textContent="جاري الحفظ...";
  let imageMediaId="";
  const file=f.elements.image.files?.[0];
  if(file){
    const fd=new FormData();fd.append("kind","offer");fd.append("file",file);
    const mr=await fetch("/api/admin/media",{method:"POST",body:fd}),mj=await mr.json().catch(()=>({}));
    if(!mr.ok){m.textContent=mj.error||"تعذر رفع صورة العرض.";m.className="form-msg err";return}
    imageMediaId=mj.id;
  }
  const payload={title:f.elements.title.value,titleEn:f.elements.titleEn.value,description:f.elements.description.value,descriptionEn:f.elements.descriptionEn.value,startDate:f.elements.startDate.value,endDate:f.elements.endDate.value,buttonText:f.elements.buttonText.value,buttonTextEn:f.elements.buttonTextEn.value,buttonLink:f.elements.buttonLink.value,imageMediaId};
  const id=f.elements.offerId.value;
  if(id)payload.action="update";
  const r=await fetch(id?`/api/admin/offers/${id}`:"/api/admin/offers",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(payload)});
  m.textContent=r.ok?"تم حفظ العرض.":"تعذر حفظ العرض.";m.className="form-msg "+(r.ok?"ok":"err");
  if(r.ok){f.reset();f.elements.offerId.value="";$("#offerCancelEdit").classList.add("hidden");await loadCMS()}
});


const EVENT_ADMIN_STATUS={
  available:"متاح الآن",
  unavailable:"غير متاح حاليًا",
  coming:"قريبًا"
};
const MOBILE_SERVICE_IMAGE="/site/mobile-service-event.jpeg?v=20260930-1";
const TOWING_SERVICE_IMAGE="/site/towing-service-event.webp?v=20261001-1";
let eventPreviewObjectUrl="";
function isMobileServiceEvent(item={}){
  const title=`${item.title_ar||item.titleAr||""} ${item.title_en||item.titleEn||""}`.toLowerCase();
  return title.includes("mobile")||title.includes("موبايل")||title.includes("متنقلة");
}
function eventAdminImage(item={}){
  if(item.image_media_id==="builtin:towing-service")return TOWING_SERVICE_IMAGE;
  return item.image_media_id?`/api/media/${encodeURIComponent(item.image_media_id)}`:(isMobileServiceEvent(item)?MOBILE_SERVICE_IMAGE:"");
}
function activateEventImageFallbacks(container){
  container?.querySelectorAll("img[data-event-fallback]").forEach(image=>{
    const fallback=image.dataset.eventFallback;
    const recover=()=>{if(!fallback||image.src.includes("mobile-service-event.jpeg"))return;image.removeAttribute("data-event-fallback");image.src=fallback};
    image.addEventListener("error",recover,{once:true});
    if(image.complete&&!image.naturalWidth)recover();
  });
}
function setEventImagePreview(src="",note=""){
  const box=$("#eventImagePreview"),img=box?.querySelector("img"),caption=$("#eventImagePreviewNote");
  if(!box||!img)return;
  if(!src){box.classList.add("hidden");img.removeAttribute("src");return}
  img.src=src;caption.textContent=note||"الصورة التي ستظهر في صفحة الأحداث";box.classList.remove("hidden");
}
function refreshEventImagePreview(){
  const f=$("#eventForm");if(!f)return;
  const file=f.elements.image.files?.[0];
  if(eventPreviewObjectUrl){URL.revokeObjectURL(eventPreviewObjectUrl);eventPreviewObjectUrl=""}
  if(file){eventPreviewObjectUrl=URL.createObjectURL(file);setEventImagePreview(eventPreviewObjectUrl,`${file.name} • ${(file.size/1024).toFixed(0)} KB`);return}
  const id=Number(f.elements.eventId.value||0),current=(cmsData.events||[]).find(item=>Number(item.id)===id);
  const source=current||{titleAr:f.elements.titleAr.value,titleEn:f.elements.titleEn.value};
  const src=eventAdminImage(source);
  setEventImagePreview(src,src===MOBILE_SERVICE_IMAGE?"صورة Mobile Service الجاهزة":"الصورة الحالية للحدث");
}
function renderEventsAdmin(){
  const el=$("#eventsAdminList");if(!el)return;
  const rows=cmsData.events||[];
  if(!rows.length){el.innerHTML='<div class="admin-empty-state"><strong>لا توجد أحداث بعد.</strong><span>أضف خدمة الساحل أو الونش أو الموبايل سيرفس من النموذج بالأعلى.</span></div>';return}
  el.innerHTML=rows.map(x=>`<div class="content-admin-item event-admin-item">
    ${eventAdminImage(x)?`<img src="${eventAdminImage(x)}" ${x.image_media_id&&isMobileServiceEvent(x)?`data-event-fallback="${MOBILE_SERVICE_IMAGE}"`:""} alt="${esc(x.title_ar||x.title_en||"")}">`:""}
    <div class="content-admin-copy">
      <div class="event-admin-heading"><strong>${esc(x.title_ar)}</strong><span class="admin-event-status is-${esc(x.availability||"available")}">${esc(EVENT_ADMIN_STATUS[x.availability]||EVENT_ADMIN_STATUS.available)}</span></div>
      ${x.title_en?`<small dir="ltr">${esc(x.title_en)}</small>`:""}
      <p>${esc(x.description_ar||"")}</p>
      <small>${x.visible?"ظاهر على الموقع":"مخفي من الموقع"}${x.location_ar?" • "+esc(x.location_ar):""}${x.end_date?" • حتى "+esc(x.end_date):""}</small>
    </div>
    <div class="review-actions">
      <button data-event-edit="${x.id}">تعديل</button>
      <button data-event-toggle="${x.id}">${x.visible?"إخفاء":"إظهار"}</button>
      <button class="danger" data-event-delete="${x.id}">حذف</button>
    </div>
  </div>`).join("");
  activateEventImageFallbacks(el);
  document.querySelectorAll("[data-event-edit]").forEach(button=>button.onclick=()=>editEvent(Number(button.dataset.eventEdit)));
  document.querySelectorAll("[data-event-toggle]").forEach(button=>button.onclick=()=>eventAction(Number(button.dataset.eventToggle),"toggle"));
  document.querySelectorAll("[data-event-delete]").forEach(button=>button.onclick=()=>{if(confirm("حذف الحدث نهائيًا؟"))eventAction(Number(button.dataset.eventDelete),"delete")});
}
function editEvent(id){
  const x=(cmsData.events||[]).find(item=>Number(item.id)===id),f=$("#eventForm");if(!x||!f)return;
  f.elements.eventId.value=x.id;
  f.elements.titleAr.value=x.title_ar||"";
  f.elements.titleEn.value=x.title_en||"";
  f.elements.descriptionAr.value=x.description_ar||"";
  f.elements.descriptionEn.value=x.description_en||"";
  f.elements.locationAr.value=x.location_ar||"";
  f.elements.locationEn.value=x.location_en||"";
  f.elements.availability.value=x.availability||"available";
  f.elements.startDate.value=x.start_date||"";
  f.elements.endDate.value=x.end_date||"";
  f.elements.buttonTextAr.value=x.button_text_ar||"اعرف التفاصيل";
  f.elements.buttonTextEn.value=x.button_text_en||"View Details";
  f.elements.buttonLink.value=x.button_link||"/contact";
  $("#eventCancelEdit").classList.remove("hidden");
  refreshEventImagePreview();
  f.scrollIntoView({behavior:"smooth",block:"start"});
}
$("#eventCancelEdit")?.addEventListener("click",()=>{
  const f=$("#eventForm");if(!f)return;
  f.reset();f.elements.eventId.value="";$("#eventCancelEdit").classList.add("hidden");refreshEventImagePreview();
});
$("#eventForm [name=image]")?.addEventListener("change",refreshEventImagePreview);
$("#eventForm [name=titleAr]")?.addEventListener("input",refreshEventImagePreview);
$("#eventForm [name=titleEn]")?.addEventListener("input",refreshEventImagePreview);
async function eventAction(id,action){
  const response=await fetch(`/api/admin/events/${id}`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action})});
  if(!response.ok){const data=await response.json().catch(()=>({}));alert(data.error||"تعذر تحديث الحدث.");return}
  await loadCMS();
}
$("#eventForm")?.addEventListener("submit",async event=>{
  event.preventDefault();
  const f=event.currentTarget,m=$("#eventMsg");
  m.textContent="جاري حفظ الحدث...";m.className="form-msg";
  let imageMediaId="";
  const file=f.elements.image.files?.[0];
  if(file){
    const formData=new FormData();formData.append("kind","event");formData.append("file",file);
    const mediaResponse=await fetch("/api/admin/media",{method:"POST",body:formData});
    const mediaData=await mediaResponse.json().catch(()=>({}));
    if(!mediaResponse.ok){m.textContent=mediaData.error||"تعذر رفع صورة الحدث.";m.className="form-msg err";return}
    imageMediaId=mediaData.id;
  }
  const payload={
    titleAr:f.elements.titleAr.value,
    titleEn:f.elements.titleEn.value,
    descriptionAr:f.elements.descriptionAr.value,
    descriptionEn:f.elements.descriptionEn.value,
    locationAr:f.elements.locationAr.value,
    locationEn:f.elements.locationEn.value,
    availability:f.elements.availability.value,
    startDate:f.elements.startDate.value,
    endDate:f.elements.endDate.value,
    buttonTextAr:f.elements.buttonTextAr.value,
    buttonTextEn:f.elements.buttonTextEn.value,
    buttonLink:f.elements.buttonLink.value,
    imageMediaId
  };
  const id=f.elements.eventId.value;
  if(id)payload.action="update";
  const response=await fetch(id?`/api/admin/events/${id}`:"/api/admin/events",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(payload)});
  const data=await response.json().catch(()=>({}));
  m.textContent=response.ok?"تم حفظ الحدث ونشر التحديث.":data.error||"تعذر حفظ الحدث.";
  m.className="form-msg "+(response.ok?"ok":"err");
  if(response.ok){f.reset();f.elements.eventId.value="";$("#eventCancelEdit").classList.add("hidden");refreshEventImagePreview();await loadCMS()}
});

function renderGalleryAdmin(){
  const el=$("#galleryAdminList");if(!el)return;
  const rows=cmsData.gallery||[];
  if(!rows.length){el.innerHTML="<p>لا توجد صور مضافة بعد.</p>";return}
  el.innerHTML=rows.map(x=>`<div class="content-admin-item gallery-admin-item">
    <img src="/api/media/${x.media_id}" alt="">
    <div class="content-admin-copy"><strong>${esc(x.caption||"بدون وصف")}</strong><small>${x.visible?"ظاهرة":"مخفية"}</small></div>
    <div class="review-actions"><button data-gallery-action="up:${x.id}">↑</button><button data-gallery-action="down:${x.id}">↓</button><button data-gallery-action="toggle:${x.id}">${x.visible?"إخفاء":"إظهار"}</button><button data-gallery-action="delete:${x.id}">حذف</button></div>
  </div>`).join("");
  document.querySelectorAll("[data-gallery-action]").forEach(b=>b.onclick=()=>{const [action,id]=b.dataset.galleryAction.split(":");if(action==="delete"&&!confirm("حذف الصورة من المعرض؟"))return;galleryAction(Number(id),action)});
}
async function galleryAction(id,action){
  const r=await fetch(`/api/admin/gallery/${id}`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action})});
  if(!r.ok){alert("تعذر تحديث الصورة.");return}await loadCMS();
}
$("#galleryForm")?.addEventListener("submit",async e=>{
  e.preventDefault();const f=e.currentTarget,m=$("#galleryMsg");m.textContent="جاري رفع الصورة...";
  const r=await fetch("/api/admin/gallery",{method:"POST",body:new FormData(f)}),j=await r.json().catch(()=>({}));
  m.textContent=r.ok?"تمت إضافة الصورة إلى «من داخل مركزنا».":j.error||"تعذر إضافة الصورة.";m.className="form-msg "+(r.ok?"ok":"err");
  if(r.ok){f.reset();await loadCMS()}
});
