
function cairoNow(reference=new Date()){
  const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Cairo",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hour12:false}).formatToParts(reference);
  const get=t=>parts.find(p=>p.type===t)?.value||"";
  return {date:`${get("year")}-${get("month")}-${get("day")}`,hour:Number(get("hour")),minute:Number(get("minute"))};
}
const bookingDateInput=document.querySelector('#bookingForm input[name="preferredDate"]');
if(bookingDateInput){
  const now=cairoNow();
  bookingDateInput.min=now.date;
}

const $=s=>document.querySelector(s);
const isArabic=()=>document.documentElement.lang==="ar";
const uiText=(ar,en)=>isArabic()?ar:en;
const msg=(el,text,ok=true)=>{
  if(!el)return;
  el.textContent=text;
  el.className="form-msg "+(ok?"ok":"err");
  el.setAttribute("role",ok?"status":"alert");
  el.setAttribute("aria-live",ok?"polite":"assertive");
};
const rawRoutePath=(location.pathname.replace(/\.html$/,'').replace(/\/$/,"")||"/");
const isEnglishRoute=rawRoutePath==="/en"||rawRoutePath.startsWith("/en/");
const normalizedPath=(isEnglishRoute?(rawRoutePath.slice(3)||"/"):rawRoutePath);
const pageName=(normalizedPath.split("/").filter(Boolean)[0]||"home");
const originalMetadata={
  title:document.title,
  description:document.querySelector('meta[name="description"]')?.content||""
};
const PAGE_EN_META={
  "/": ["Esotica Auto | Range Rover, Jaguar & Luxury Car Service","Specialist Range Rover, Land Rover and Jaguar maintenance, diagnostics, spare parts and luxury car care in New Cairo and Sheikh Zayed."],
  "/services": ["Luxury Car Maintenance Services | Esotica Auto","Maintenance, diagnostics, inspection, body and paint, spare parts and selected services for Range Rover, Jaguar and luxury vehicles."],
  "/booking": ["Book Center or Mobile Car Service | Esotica Auto","Request service at an Esotica Auto center or mobile service at home or work in Cairo and Giza. Our team will confirm the service and appointment."],
  "/parts": ["Luxury Car Spare Parts Enquiry | Esotica Auto","Send your vehicle details and VIN to enquire about the correct spare part, availability and price."],
  "/branches": ["Esotica Auto Service Center Locations","Find Esotica Auto service centers in New Cairo and Sheikh Zayed, with directions and working hours."],
  "/branches/fifth-settlement": ["Fifth Settlement Service Center | Esotica Auto","Range Rover, Jaguar and luxury car service at Esotica Auto Fifth Settlement."],
  "/branches/third-settlement": ["Third Settlement Service Center | Esotica Auto","Range Rover, Jaguar and luxury car service at Esotica Auto Third Settlement industrial area."],
  "/branches/sheikh-zayed": ["Sheikh Zayed Service Center | Esotica Auto","Range Rover, Jaguar and luxury car service at Esotica Auto Sheikh Zayed."],
  "/offers": ["Car Service Offers & Events | Esotica Auto","Explore current maintenance offers, mobile services and seasonal Esotica Auto events."],
  "/warranty-insurance": ["Car Warranty & Insurance Support | Esotica Auto","Explore Esotica Warranty and insurance repair support, from inspection and documentation to repair and delivery."],
  "/about": ["About Esotica Auto | Luxury Car Specialists","Learn about Esotica Auto's specialist Range Rover and Jaguar expertise and selected luxury car services."],
  "/contact": ["Contact Esotica Auto | Luxury Car Service","Contact Esotica Auto for maintenance, booking, warranty, insurance or spare-parts enquiries."],
  "/privacy": ["Privacy Policy | Esotica Auto","Learn how Esotica Auto uses and protects information submitted through the website and customer-service channels."],
  "/range-rover-land-rover-service": ["Range Rover & Land Rover Service | Esotica Auto","Specialist Range Rover and Land Rover maintenance, diagnostics, inspection and spare-parts services."],
  "/jaguar-service": ["Jaguar Service Center | Esotica Auto","Jaguar maintenance, diagnostics, inspection and spare-parts services in Cairo."],
  "/luxury-car-service": ["Luxury Car Service Center | Esotica Auto","Selected maintenance, diagnostics, inspection and spare-parts services for luxury and performance vehicles."],
  "/bmw-service": ["BMW Service Center | Esotica Auto","Selected BMW maintenance, diagnostics, inspection and spare-parts services."],
  "/mercedes-service": ["Mercedes-Benz Service Center | Esotica Auto","Selected Mercedes-Benz maintenance, diagnostics, inspection and spare-parts services."],
  "/porsche-service": ["Porsche Service Center | Esotica Auto","Selected Porsche maintenance, diagnostics, inspection and spare-parts services."],
  "/bentley-service": ["Bentley Service Center | Esotica Auto","Selected Bentley maintenance, diagnostics, inspection and spare-parts services."],
  "/maserati-service": ["Maserati Service Center | Esotica Auto","Selected Maserati maintenance, diagnostics, inspection and spare-parts services."],
  "/ferrari-service": ["Ferrari Service Center | Esotica Auto","Selected Ferrari maintenance, diagnostics, inspection and spare-parts services."],
  "/lamborghini-service": ["Lamborghini Service Center | Esotica Auto","Selected Lamborghini maintenance, diagnostics, inspection and spare-parts services."],
  "/aston-martin-service": ["Aston Martin Service Center | Esotica Auto","Selected Aston Martin maintenance, diagnostics, inspection and spare-parts services."],
  "/mclaren-service": ["McLaren Service Center | Esotica Auto","Selected McLaren maintenance, diagnostics, inspection and spare-parts services."],
  "/rolls-royce-service": ["Rolls-Royce Service Center | Esotica Auto","Selected Rolls-Royce maintenance, diagnostics, inspection and spare-parts services."],
  "/corvette-service": ["Corvette Service Center | Esotica Auto","Selected Corvette maintenance, diagnostics, inspection and spare-parts services."]
};
function setMeta(selector,attribute,value){const element=document.querySelector(selector);if(element&&value)element.setAttribute(attribute,value)}
function applyPageMetadata(lang){
  const english=PAGE_EN_META[normalizedPath]||PAGE_EN_META["/"];
  const title=lang==="en"?english[0]:originalMetadata.title,description=lang==="en"?english[1]:originalMetadata.description;
  document.title=title;
  setMeta('meta[name="description"]',"content",description);
  setMeta('meta[property="og:title"]',"content",title);
  setMeta('meta[property="og:description"]',"content",description);
  setMeta('meta[name="twitter:title"]',"content",title);
  setMeta('meta[name="twitter:description"]',"content",description);
}
function localizeInternalLinks(lang){
  document.querySelectorAll('a[href^="/"]').forEach(anchor=>{
    const current=anchor.getAttribute("href");if(!current||current.startsWith("//"))return;
    let url;try{url=new URL(current,location.origin)}catch{return}
    if(url.origin!==location.origin||/^\/(?:api|admin|site|insurance|brands)(?:\/|$)/.test(url.pathname))return;
    let basePath=url.pathname.replace(/^\/en(?=\/|$)/,"")||"/";
    if(lang==="en")url.pathname=basePath==="/"?"/en":`/en${basePath}`;
    else url.pathname=basePath;
    anchor.setAttribute("href",`${url.pathname}${url.search}${url.hash}`);
  });
}
const ESOTICA_CONTACT_DEFAULTS={
  phone:"+20 111 044 4528",
  whatsapp:"201110444528",
  facebook:"https://web.facebook.com/p/Esotica-Auto-61576540748603/",
  instagram:"https://www.instagram.com/esoticaauto/",
  email:""
};

const VISITOR_HEARTBEAT_MS=90000;
async function sendVisitorHeartbeat(isPageView=false){
  if(document.hidden||location.pathname.startsWith("/admin"))return;
  try{
    const response=await fetch("/api/analytics/heartbeat",{
      method:"POST",
      headers:{"content-type":"application/json"},
      body:JSON.stringify({page:location.pathname,event:isPageView?"pageview":"heartbeat",referrer:(()=>{try{return document.referrer?new URL(document.referrer).hostname:""}catch{return ""}})()}),
      credentials:"same-origin",
      cache:"no-store",
      keepalive:true
    });
    if(!response.ok)console.warn("Visitor analytics heartbeat unavailable",response.status);
    else document.dispatchEvent(new Event("esotica:visitor-ready"));
  }catch{}
}
void sendVisitorHeartbeat(true);
window.setInterval(()=>{void sendVisitorHeartbeat(false)},VISITOR_HEARTBEAT_MS);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)void sendVisitorHeartbeat()});
const TRACKED_LEAD_PATHS=new Set(["/booking","/contact","/parts"]);
const LEAD_SOURCE_TYPES=new Set(["offer","event","warranty","insurance","direct"]);
function leadValue(value,max=160){return String(value||"").trim().slice(0,max)}
function trackedInternalLink(raw,type,label,id=""){
  const value=String(raw||"").trim()||"/contact";
  try{
    const url=new URL(value,location.origin);
    const cleanPath=url.pathname.replace(/\.html$/,"");
    if(url.origin!==location.origin||!TRACKED_LEAD_PATHS.has(cleanPath))return value;
    if(!url.searchParams.has("source_type"))url.searchParams.set("source_type",LEAD_SOURCE_TYPES.has(type)?type:"direct");
    if(label&&!url.searchParams.has("source_label"))url.searchParams.set("source_label",leadValue(label));
    if(id!==""&&!url.searchParams.has("source_id"))url.searchParams.set("source_id",leadValue(id,80));
    if(!url.searchParams.has("source_page"))url.searchParams.set("source_page",location.pathname);
    return `${url.pathname}${url.search}${url.hash}`;
  }catch{return value}
}
function readLeadAttribution(){
  const params=new URLSearchParams(location.search);
  const rawType=leadValue(params.get("source_type"),30);
  const type=LEAD_SOURCE_TYPES.has(rawType)?rawType:"direct";
  if(type==="direct")return {type:"direct",label:"",id:"",page:""};
  return {type,label:leadValue(params.get("source_label")),id:leadValue(params.get("source_id"),80),page:leadValue(params.get("source_page"),220)};
}
const currentLeadAttribution=readLeadAttribution();
function leadContextText(lang){
  const ar=lang==="ar";
  const names={offer:ar?"عرض":"Offer",event:ar?"حدث":"Event",warranty:ar?"خدمة الضمان":"Warranty service",insurance:ar?"شركات التأمين":"Insurance partners",direct:ar?"دخول مباشر":"Direct visit"};
  const label=currentLeadAttribution.label||names[currentLeadAttribution.type]||names.direct;
  return ar?`مصدر الطلب: ${label}`:`Request source: ${label}`;
}
function renderLeadContext(){
  const banner=document.querySelector("[data-lead-context]");
  if(!banner)return;
  const text=banner.querySelector(".lead-context-text");if(text)text.textContent=leadContextText(document.documentElement.lang||"en");
}
function initLeadAttribution(){
  const form=document.querySelector("#bookingForm,#partsForm,#contactForm");if(!form)return;
  const fields={sourceType:currentLeadAttribution.type,sourceLabel:currentLeadAttribution.label,sourceId:currentLeadAttribution.id,sourcePage:currentLeadAttribution.page||location.pathname};
  Object.entries(fields).forEach(([name,value])=>{
    let input=form.elements[name];
    if(!input){input=document.createElement("input");input.type="hidden";input.name=name;form.appendChild(input)}
    input.defaultValue=value;input.setAttribute("value",value);input.value=value;
  });
  if(currentLeadAttribution.type!=="direct"){
    const banner=document.createElement("aside");banner.className=`lead-context is-${currentLeadAttribution.type}`;banner.dataset.leadContext="";banner.setAttribute("role","status");
    banner.innerHTML='<span class="lead-context-mark" aria-hidden="true"></span><div><small>ESOTICA REQUEST SOURCE</small><strong class="lead-context-text"></strong></div>';
    form.prepend(banner);renderLeadContext();
  }
}


document.body.classList.add(`page-${pageName}`);
const heroVideo=document.querySelector(".hero-video-main");
const heroSoundToggle=document.querySelector("#heroSoundToggle");
const heroMobileQuery=window.matchMedia("(max-width: 768px)");
const heroMotionQuery=window.matchMedia("(prefers-reduced-motion: reduce)");
const heroConnection=navigator.connection||navigator.mozConnection||navigator.webkitConnection;
let heroSoundChoice=null;
let heroAutoplayMuted=false;
let heroPlaybackRequested=false;
let heroUserPaused=false;
let heroPauseExpected=false;
let heroPlayPending=false;
let heroSelectedSource="";
let heroNeedsFallback=false;
function heroIsInViewport(){
  if(!heroVideo)return false;
  const rect=heroVideo.getBoundingClientRect();
  return rect.bottom>0&&rect.right>0&&rect.top<window.innerHeight&&rect.left<window.innerWidth;
}
let heroInViewport=heroIsInViewport();
const heroNeedsConsent=()=>heroMotionQuery.matches||Boolean(heroConnection?.saveData)||["slow-2g","2g","3g"].includes(heroConnection?.effectiveType)||
  (typeof heroConnection?.downlink==="number"&&heroConnection.downlink>0&&heroConnection.downlink<=2);
const heroCanPlay=()=>Boolean(heroVideo&&!heroUserPaused&&!document.hidden&&heroInViewport&&(!heroNeedsConsent()||heroPlaybackRequested));
let heroLastNeedsConsent=heroNeedsConsent();
function onHeroPreferenceChange(){
  const needsConsent=heroNeedsConsent();
  if(needsConsent&&!heroLastNeedsConsent)heroPlaybackRequested=false;
  heroLastNeedsConsent=needsConsent;reconcileHeroPlayback();
}
let heroPlayIcon=null;
if(heroSoundToggle){
  heroPlayIcon=document.createElement("span");heroPlayIcon.textContent="▶";
  heroPlayIcon.setAttribute("aria-hidden","true");heroPlayIcon.hidden=true;
  heroSoundToggle.prepend(heroPlayIcon);
}
function updateHeroSoundButton(){
  if(!heroSoundToggle||!heroVideo)return;
  const needsPlay=heroUserPaused||(heroNeedsConsent()&&!heroPlaybackRequested);
  const muted=heroVideo.muted;
  const arabic=document.documentElement.lang==="ar";
  const label=needsPlay?(arabic?"تشغيل الفيديو":"Play video"):(muted?(arabic?"تشغيل الصوت":"Sound on"):(arabic?"كتم الصوت":"Mute"));
  heroSoundToggle.classList.toggle("is-muted",!needsPlay&&muted);
  heroSoundToggle.setAttribute("aria-pressed",String(!needsPlay&&!muted));
  heroSoundToggle.setAttribute("aria-label",label);
  const soundIcon=heroSoundToggle.querySelector("svg");if(soundIcon)soundIcon.style.display=needsPlay?"none":"";
  if(heroPlayIcon)heroPlayIcon.hidden=!needsPlay;
  const text=heroSoundToggle.querySelector(".hero-sound-label");if(text)text.textContent=label;
}
function pauseHeroVideo(){
  if(!heroVideo.paused)heroPauseExpected=true;
  heroVideo.pause();
}
async function playHeroVideo(requestSound=true){
  if(!heroCanPlay()||heroPlayPending)return;
  heroPlayPending=true;
  const wantsSound=heroSoundChoice==="muted"?false:(heroSoundChoice==="sound"?true:requestSound);
  heroVideo.muted=!wantsSound;
  if(wantsSound)heroVideo.volume=1;
  try{
    await heroVideo.play();heroAutoplayMuted=false;
  }catch{
    if(wantsSound&&heroCanPlay()){
      heroVideo.muted=true;heroAutoplayMuted=true;
      try{await heroVideo.play()}catch{}
    }
  }finally{
    heroPlayPending=false;
    if(!heroCanPlay())pauseHeroVideo();
    updateHeroSoundButton();
  }
}
function loadHeroFallback(){
  const fallback=heroVideo?.dataset.fallbackSrc;
  if(!heroCanPlay()||!fallback||heroVideo.dataset.fallbackApplied==="true")return;
  heroNeedsFallback=false;
  heroVideo.dataset.fallbackApplied="true";
  heroVideo.dataset.activeSrc=fallback;
  heroVideo.classList.add("is-fallback");
  pauseHeroVideo();heroVideo.src=fallback;heroVideo.load();
}
function loadResponsiveHeroVideo(){
  if(!heroCanPlay())return;
  const preferred=heroMobileQuery.matches?heroVideo.dataset.mobileSrc:heroVideo.dataset.desktopSrc;
  const target=preferred||heroVideo.dataset.fallbackSrc;
  if(!target)return;
  if(heroSelectedSource===target&&heroVideo.hasAttribute("src")){
    if(heroNeedsFallback)loadHeroFallback();
    return;
  }
  heroSelectedSource=target;heroNeedsFallback=false;
  heroVideo.preload="metadata";
  heroVideo.dataset.activeSrc=target;
  heroVideo.dataset.fallbackApplied="false";
  heroVideo.classList.remove("is-fallback");
  pauseHeroVideo();heroVideo.src=target;heroVideo.load();
}
function reconcileHeroPlayback(){
  if(!heroVideo)return;
  if(heroNeedsConsent()&&!heroPlaybackRequested){
    pauseHeroVideo();heroVideo.preload="none";
    if(heroVideo.hasAttribute("src")){
      heroVideo.removeAttribute("src");heroSelectedSource="";heroNeedsFallback=false;
      delete heroVideo.dataset.activeSrc;heroVideo.load();
    }
  }else if(!heroCanPlay())pauseHeroVideo();
  else{
    loadResponsiveHeroVideo();
    if(heroVideo.paused)void playHeroVideo(heroSoundChoice==="sound"||(!heroAutoplayMuted&&heroSoundChoice!=="muted"));
  }
  updateHeroSoundButton();
}
function unlockHeroSound(event){
  if(!heroCanPlay()||!heroAutoplayMuted||heroSoundChoice!==null||event?.target?.closest?.("#heroSoundToggle"))return;
  void playHeroVideo(true);
}
if(heroVideo){
  // Script controls autoplay so native media events cannot bypass visibility or consent.
  heroVideo.autoplay=false;heroVideo.removeAttribute("autoplay");
  heroVideo.muted=false;heroVideo.defaultMuted=false;heroVideo.volume=1;
  heroVideo.addEventListener("play",()=>{
    // load() can discard a queued pause event when switching responsive sources.
    heroPauseExpected=false;
    if(!heroCanPlay())pauseHeroVideo();
  });
  heroVideo.addEventListener("pause",()=>{
    if(heroPauseExpected){heroPauseExpected=false;return}
    if(heroCanPlay()&&!heroVideo.ended&&heroVideo.readyState>=2){
      heroUserPaused=true;updateHeroSoundButton();
    }
  });
  heroVideo.addEventListener("error",()=>{
    if(!heroVideo.hasAttribute("src"))return;
    heroNeedsFallback=true;reconcileHeroPlayback();
  });
  heroVideo.addEventListener("canplay",reconcileHeroPlayback);
  heroVideo.addEventListener("ended",()=>{
    if(!heroCanPlay())return;
    heroVideo.currentTime=0;void playHeroVideo(heroSoundChoice!=="muted");
  });
  document.addEventListener("visibilitychange",reconcileHeroPlayback);
  window.setInterval(reconcileHeroPlayback,1500);
  document.addEventListener("pointerdown",unlockHeroSound,{once:true,capture:true});
  document.addEventListener("keydown",unlockHeroSound,{once:true,capture:true});
  const onHeroViewportChange=()=>{heroInViewport=heroIsInViewport();reconcileHeroPlayback()};
  if("IntersectionObserver" in window){
    new IntersectionObserver(entries=>{
      heroInViewport=entries.some(entry=>entry.isIntersecting&&entry.intersectionRatio>0);
      reconcileHeroPlayback();
    },{threshold:[0,0.01]}).observe(heroVideo);
  }else window.addEventListener("scroll",onHeroViewportChange,{passive:true});
  window.addEventListener("resize",onHeroViewportChange,{passive:true});
  for(const [query,listener] of [[heroMobileQuery,reconcileHeroPlayback],[heroMotionQuery,onHeroPreferenceChange]]){
    if(query.addEventListener)query.addEventListener("change",listener);
    else query.addListener(listener);
  }
  heroConnection?.addEventListener?.("change",onHeroPreferenceChange);
  reconcileHeroPlayback();
}
heroSoundToggle?.addEventListener("click",()=>{
  if(!heroVideo)return;
  if(heroUserPaused||(heroNeedsConsent()&&!heroPlaybackRequested)){
    heroUserPaused=false;
    if(heroNeedsConsent()&&!heroPlaybackRequested)heroSoundChoice="sound";
    heroPlaybackRequested=true;
    reconcileHeroPlayback();return;
  }
  const wantsSound=heroVideo.muted;
  heroSoundChoice=wantsSound?"sound":"muted";
  if(heroCanPlay())void playHeroVideo(wantsSound);
  updateHeroSoundButton();
});
const menuBtn=$("#menuBtn"),navLinks=$("#navLinks");
function setMenuOpen(open){
  if(!menuBtn||!navLinks)return;
  navLinks.classList.toggle("open",open);
  menuBtn.setAttribute("aria-expanded",String(open));
}
if(menuBtn&&navLinks){
  menuBtn.setAttribute("aria-controls","navLinks");
  menuBtn.setAttribute("aria-expanded","false");
  menuBtn.addEventListener("click",()=>setMenuOpen(!navLinks.classList.contains("open")));
  navLinks.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>setMenuOpen(false)));
  document.addEventListener("keydown",event=>{if(event.key==="Escape")setMenuOpen(false)});
}

// PUBLIC_FORM_HELPERS_BEGIN
function normalizeFormDigits(value){
  return String(value??"").replace(/[٠-٩۰-۹]/g,character=>String(character.charCodeAt(0)-(character<="٩"?0x660:0x6f0)));
}
function normalizeFormPhone(value){
  const raw=normalizeFormDigits(value).trim().replace(/[\u061c\u200e\u200f]/g,"");
  if(raw.length>64||!/^[+0-9\s().-]+$/.test(raw))return "";
  let phone=raw.replace(/[\s().-]/g,"");
  if(phone.startsWith("00"))phone="+"+phone.slice(2);
  if(/^0[1-9]\d{7,9}$/.test(phone))phone="+20"+phone.slice(1);
  else if(/^1[0125]\d{8}$/.test(phone))phone="+20"+phone;
  else if(/^[1-9]\d{6,14}$/.test(phone))phone="+"+phone;
  if(/^\+200[1-9]\d{7,9}$/.test(phone))phone="+20"+phone.slice(4);
  return /^\+[1-9]\d{6,14}$/.test(phone)?phone:"";
}
const FORM_ERROR_COPY={
  INVALID_PHONE:["أدخل رقم هاتف صحيحًا يمكن التواصل معك عليه.","Enter a valid phone number where we can contact you."],
  INVALID_DATE:["اختار تاريخ حجز صحيح.","Choose a valid appointment date."],
  PAST_DATE:["لا يمكن اختيار تاريخ قديم. اختار تاريخ من اليوم أو بعده.","Please choose today or a future date."],
  FRIDAY_CLOSED:["الجمعة إجازة. اختار يومًا من السبت إلى الخميس.","We are closed on Fridays. Please choose Saturday to Thursday."],
  SAME_DAY_CUTOFF:["انتهى وقت حجز نفس اليوم. اختار موعدًا من بكرة أو بعده.","Same-day booking is closed after 5:00 PM Cairo time. Please choose tomorrow or a later date."],
  INVALID_TIME:["اختار وقتًا بين 10:00 صباحًا و6:00 مساءً بفاصل نصف ساعة.","Choose a preferred time from 10:00 AM to 6:00 PM in 30-minute steps."],
  PAST_TIME:["الوقت المختار فات بالفعل. اختار وقتًا لاحقًا بتوقيت القاهرة.","That time has already passed. Choose a later time in Cairo."],
  SERVER_ERROR:["حدث خطأ مؤقت في الموقع. بياناتك ما زالت موجودة؛ حاول مرة أخرى بعد قليل.","The website encountered a temporary error. Your details are still here; please try again shortly."],
  FORBIDDEN_ORIGIN:["تعذر التحقق من صفحة إرسال الطلب. حدّث الصفحة ثم حاول مرة أخرى.","We could not verify this submission page. Refresh the page, then try again."]
};
function bookingChoiceError(date,time,now){
  const parsed=new Date(`${date}T00:00:00Z`);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||Number.isNaN(parsed.getTime())||parsed.toISOString().slice(0,10)!==date)return {code:"INVALID_DATE",field:"preferredDate"};
  if(date<now.date)return {code:"PAST_DATE",field:"preferredDate"};
  if(parsed.getUTCDay()===5)return {code:"FRIDAY_CLOSED",field:"preferredDate"};
  if(date===now.date&&now.hour>=17)return {code:"SAME_DAY_CUTOFF",field:"preferredDate"};
  if(time===null)return null;
  if(!/^\d{2}:\d{2}$/.test(time))return {code:"INVALID_TIME",field:"preferredTime"};
  const [hour,minute]=time.split(":").map(Number),total=hour*60+minute;
  if(hour>23||minute>59||total<600||total>1080||minute%30!==0)return {code:"INVALID_TIME",field:"preferredTime"};
  if(date===now.date&&total<=now.hour*60+now.minute)return {code:"PAST_TIME",field:"preferredTime"};
  return null;
}
function publicFormError(data,status,language){
  const arabic=language==="ar",localized=arabic?data?.error:data?.error_en;
  if(typeof localized==="string"&&localized.trim())return localized;
  const code=status>=500?"SERVER_ERROR":data?.code||(status===403?"FORBIDDEN_ORIGIN":"");
  const copy=FORM_ERROR_COPY[code];
  if(copy)return copy[arabic?0:1];
  return arabic?"راجع البيانات المطلوبة ثم حاول مرة أخرى.":"Please review the entered details and try again.";
}
function formRetrySeconds(response,data,now=Date.now()){
  const header=response.headers.get("retry-after");
  let seconds=header&&/^\d+(?:\.\d+)?$/.test(header.trim())?Number(header):NaN;
  if(!Number.isFinite(seconds)&&header)seconds=(Date.parse(header)-now)/1000;
  if(!Number.isFinite(seconds)||seconds<=0)seconds=Number(data?.retryAfter);
  if(!Number.isFinite(seconds)||seconds<=0)seconds=1800;
  return Math.min(86400,Math.max(1,Math.ceil(seconds)));
}
function formCooldownCopy(seconds,language){
  const duration=`${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,"0")}`;
  return language==="ar"?`تم الوصول إلى حد الإرسال. يمكنك المحاولة بعد ${duration}. بياناتك ما زالت موجودة.`:`The submission limit has been reached. Try again in ${duration}. Your details are still here.`;
}
// PUBLIC_FORM_HELPERS_END

const FORM_SUCCESS={
  "/api/booking":["تم استلام طلب الحجز. سيتواصل معك فريق Esotica لتأكيد الموعد.","Your booking request has been received. The Esotica team will contact you to confirm the appointment."],
  "/api/parts":["تم استلام استعلام قطع الغيار. سيتم التواصل لتأكيد التوفر والسعر.","Your spare-parts enquiry has been received. Our team will contact you to confirm availability and price."],
  "/api/contact":["تم استلام رسالتك. سيتواصل معك فريق Esotica.","Your message has been received. The Esotica team will contact you shortly."]
};

// PUBLIC_FORM_CONTROLLER_BEGIN
const formCooldowns=new WeakMap(),submittingForms=new WeakSet();
function cooldownStorageKey(url){return `esotica-form-cooldown:${url}`}
function renderFormCooldown(form){
  const state=formCooldowns.get(form);if(!state)return false;
  const remaining=Math.max(0,Math.ceil((state.until-Date.now())/1000));
  if(!remaining){
    window.clearInterval(state.timer);formCooldowns.delete(form);
    try{sessionStorage.removeItem(cooldownStorageKey(state.url))}catch{}
    state.button.disabled=false;
    msg(state.message,uiText("يمكنك إرسال طلبك الآن. بياناتك ما زالت موجودة.","You can submit your request now. Your details are still here."),true);
    return false;
  }
  state.button.disabled=true;
  const text=formCooldownCopy(remaining,document.documentElement.lang);
  // Announce the initial error and the expiry, rather than every elapsed second.
  if(state.announced){state.message.setAttribute("aria-live","off");state.message.textContent=text}
  else{msg(state.message,text,false);state.announced=true}
  return true;
}
function startFormCooldown(form,url,message,seconds){
  const previous=formCooldowns.get(form);if(previous)window.clearInterval(previous.timer);
  const state={url,message,button:form.querySelector("button[type=submit]"),until:Date.now()+seconds*1000};
  formCooldowns.set(form,state);
  try{sessionStorage.setItem(cooldownStorageKey(url),String(state.until))}catch{}
  renderFormCooldown(form);
  state.timer=window.setInterval(()=>renderFormCooldown(form),1000);
}
async function sendForm(form,url,msgEl){
  if(submittingForms.has(form)||renderFormCooldown(form))return;
  const btn=form.querySelector("button[type=submit]"),controller=new AbortController();
  const timeout=window.setTimeout(()=>controller.abort(),25000);
  submittingForms.add(form);form.setAttribute("aria-busy","true");
  btn.classList.add("loading");btn.disabled=true;
  msg(msgEl,uiText("جاري الإرسال...","Sending..."),true);
  try{
    const data=Object.fromEntries(new FormData(form).entries());
    if(data.phone)data.phone=normalizeFormPhone(data.phone);
    if(data.year)data.year=normalizeFormDigits(data.year);
    Object.assign(data,{sourceType:currentLeadAttribution.type,sourceLabel:currentLeadAttribution.label,sourceId:currentLeadAttribution.id,sourcePage:currentLeadAttribution.page||location.pathname});
    // Read the current campaign snapshot on every submit, including after reset.
    Object.assign(data,window.esoticaCampaign?.getFields?.()||{});
    if(data.quantity)data.quantity=Number(data.quantity);
    const bookingSnapshot=url==="/api/booking"?window.esoticaBooking?.capture?.(data):null;
    const response=await fetch(url,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(data),signal:controller.signal});
    const result=await response.json().catch(()=>null);
    if(!response.ok){
      if(response.status===429)startFormCooldown(form,url,msgEl,formRetrySeconds(response,result));
      else{
        msg(msgEl,publicFormError(result,response.status,document.documentElement.lang),false);
        const field=result?.field&&form.elements[result.field];
        if(field&&typeof field.focus==="function"){
          const optionalSection=field.closest?.("details");if(optionalSection)optionalSection.open=true;
          field.setAttribute("aria-invalid","true");field.focus();
        }
      }
      return;
    }
    if(!result||!(typeof result.message==="string"||result.ok===true)){
      msg(msgEl,uiText("تعذر التأكد من استلام الطلب. بياناتك ما زالت موجودة؛ حاول مرة أخرى.","We could not confirm receipt of your request. Your details are still here; please try again."),false);return;
    }
    const success=FORM_SUCCESS[url]||["تم استلام طلبك بنجاح.","Your request has been received successfully."];
    msg(msgEl,isArabic()?success[0]:success[1],true);
    if(url==="/api/booking")window.esoticaBooking?.onSaved?.(result,data,bookingSnapshot);
    form.reset();
  }catch(error){
    const timedOut=error?.name==="AbortError";
    msg(msgEl,timedOut?uiText("انتهت مهلة الاتصال قبل تأكيد استلام الطلب. بياناتك ما زالت موجودة؛ حاول مرة أخرى.","The connection timed out before we could confirm receipt. Your details are still here; please try again."):uiText("تعذر الاتصال بالموقع. تحقق من الإنترنت وحاول مرة أخرى؛ بياناتك ما زالت موجودة.","We could not connect to the website. Check your connection and try again; your details are still here."),false);
  }finally{
    window.clearTimeout(timeout);submittingForms.delete(form);
    form.setAttribute("aria-busy","false");btn.classList.remove("loading");
    btn.disabled=formCooldowns.has(form);
  }
}
// PUBLIC_FORM_CONTROLLER_END

function refreshBookingChoices(form){
  const date=form.elements.preferredDate,time=form.elements.preferredTime,now=cairoNow();
  date.min=now.date;date.setCustomValidity("");time.setCustomValidity("");
  time.required=Boolean(date.value);time.disabled=!date.value;
  // Offer fixed half-hour choices rather than a native clock whose min/step
  // validation depends on the device's picker and AM/PM selection.
  const dayError=date.value?bookingChoiceError(date.value,null,now):null;
  if(time.options){
    for(const option of time.options){
      option.disabled=Boolean(option.value&&(dayError||bookingChoiceError(date.value,option.value,now)));
    }
    const selected=[...time.options].find(option=>option.value===time.value);
    if(!date.value||selected?.disabled)time.value="";
  }
  if(!date.value){time.value="";return null}
  const error=bookingChoiceError(date.value,time.value||null,now);
  if(error)form.elements[error.field].setCustomValidity(FORM_ERROR_COPY[error.code][isArabic()?0:1]);
  return error;
}
for(const [formId,url,messageId] of [["bookingForm","/api/booking","bookingMsg"],["partsForm","/api/parts","partsMsg"],["contactForm","/api/contact","contactMsg"]]){
  const form=$("#"+formId);if(!form)continue;
  const message=$("#"+messageId),phone=form.elements.phone,year=form.elements.year;
  function normalizeFieldDigits(field){
    if(!field)return;
    const normalized=normalizeFormDigits(field.value).replace(/[\u061c\u200e\u200f]/g,"");
    if(normalized!==field.value){
      const cursor=field.selectionStart;field.value=normalized;
      if(cursor!==null&&typeof field.setSelectionRange==="function")field.setSelectionRange(cursor,cursor);
    }
  }
  function validatePhone(){
    normalizeFieldDigits(phone);
    phone.setCustomValidity(phone.value&&!/^\+[1-9]\d{6,14}$/.test(normalizeFormPhone(phone.value))?FORM_ERROR_COPY.INVALID_PHONE[isArabic()?0:1]:"");
  }
  phone.addEventListener("input",validatePhone);
  phone.addEventListener("blur",()=>{validatePhone();const normalized=normalizeFormPhone(phone.value);if(normalized)phone.value=normalized});
  year?.addEventListener("input",()=>normalizeFieldDigits(year));
  form.addEventListener("input",event=>event.target.removeAttribute?.("aria-invalid"));
  if(formId==="bookingForm"){
    form.elements.preferredDate.addEventListener("input",()=>refreshBookingChoices(form));
    form.elements.preferredDate.addEventListener("change",()=>refreshBookingChoices(form));
    form.elements.preferredTime.addEventListener("input",()=>refreshBookingChoices(form));
    form.elements.preferredTime.addEventListener("change",()=>refreshBookingChoices(form));
    form.elements.preferredDate.addEventListener("focus",()=>refreshBookingChoices(form));
    form.addEventListener("reset",()=>queueMicrotask(()=>refreshBookingChoices(form)));
    refreshBookingChoices(form);
  }
  form.addEventListener("submit",event=>{
    event.preventDefault();validatePhone();normalizeFieldDigits(year);
    const choiceError=formId==="bookingForm"?refreshBookingChoices(form):null;
    if(choiceError){msg(message,FORM_ERROR_COPY[choiceError.code][isArabic()?0:1],false);form.reportValidity();return}
    if(!form.reportValidity())return;
    void sendForm(form,url,message);
  });
  try{
    const until=Number(sessionStorage.getItem(cooldownStorageKey(url))),remaining=Math.ceil((until-Date.now())/1000);
    if(remaining>0)startFormCooldown(form,url,message,Math.min(remaining,86400));
    else sessionStorage.removeItem(cooldownStorageKey(url));
  }catch{}
}

let activeCMSSettings={};
// Capture approved copy before translation or asynchronous CMS updates. Keeping
// each language's fallback prevents an Arabic override leaking onto /en.
const managedPageDefaults=new WeakMap([...document.querySelectorAll("[data-cms-setting]")].map(element=>[element,element.textContent]));
function applyManagedPageContent(settings,lang){
  document.querySelectorAll("[data-cms-setting]").forEach(element=>{
    const key=lang==="en"?(element.dataset.cmsSettingEn||""):element.dataset.cmsSetting;
    const value=key?settings[key]:"",original=managedPageDefaults.get(element)||"";
    element.textContent=typeof value==="string"&&value.trim()?value:(lang==="en"?(EN[original.trim()]||original):original);
  });
}
async function loadSiteContent(){
  try{
    const r=await fetch("/api/site-content",{cache:"no-store"});if(!r.ok)return;
    const {settings={},reviews=[],gallery=[]}=await r.json();
    const setText=(sel,val)=>{if(val&&document.querySelector(sel))document.querySelector(sel).textContent=val};
    if(settings.hero_title){
      const el=document.querySelector("#heroTitle"); if(el) el.textContent=settings.hero_title;
    }
    setText("#heroSubtitle",settings.hero_subtitle);
    activeCMSSettings=settings;
    applyManagedPageContent(settings,document.documentElement.lang||"en");
    const p=document.querySelector("#heroPrimary");if(p){
      if(settings.hero_primary_text)p.textContent=settings.hero_primary_text;
      if(settings.hero_primary_link)p.href=settings.hero_primary_link;
    }
    const s=document.querySelector("#heroSecondary");if(s){
      if(settings.hero_secondary_text)s.textContent=settings.hero_secondary_text;
      if(settings.hero_secondary_link)s.href=settings.hero_secondary_link;
    }
    /* Visual identity is fixed in code; old dashboard image uploads are ignored. */
    
    if(settings.brand_name){
      document.querySelectorAll("#brandName").forEach(el=>el.textContent=settings.brand_name);
    }
    if(settings.brand_subtitle){
      document.querySelectorAll("#brandSub").forEach(el=>el.textContent=settings.brand_subtitle);
    }
    if(settings.show_brand_text==="false"){
      document.querySelectorAll(".brand-text").forEach(el=>el.style.display="none");
    }


    applyContactDetails(settings);
        if(settings.accent_color && /^#[0-9A-Fa-f]{6}$/.test(settings.accent_color)){
      document.documentElement.style.setProperty("--gold",settings.accent_color);
      document.documentElement.style.setProperty("--gold2",settings.accent_color);
    }
    const visibility={
      services:settings.show_services,booking:settings.show_booking,parts:settings.show_parts,
      branches:settings.show_branches,reviews:settings.show_reviews,contact:settings.show_contact
    };
    for(const [id,val] of Object.entries(visibility)){
      if(val==="false"){const el=document.querySelector(`[data-section="${id}"]`);if(el)el.style.display="none";}
    }
    if(settings.section_order){
      const order=settings.section_order.split(",").map(x=>x.trim()).filter(Boolean);
      const main=document.querySelector("main");
      const sections=Object.fromEntries([...document.querySelectorAll("[data-section]")].map(el=>[el.dataset.section,el]));
      let anchor=document.querySelector(".strip");
      for(const id of order){
        const el=sections[id];if(el){main.insertBefore(el,anchor?anchor.nextSibling:null);anchor=el;}
      }
    }
    const grid=document.querySelector("#reviewsGrid");
    if(grid){
      if(!reviews.length)grid.innerHTML='<div class="card review-placeholder">لا توجد تقييمات منشورة حتى الآن.</div>';
      else grid.innerHTML=reviews.map(x=>{
        const rating=Math.max(1,Math.min(5,Number(x.rating)||5));
        return `<article class="card review-card">
          <div class="review-author">
            <strong>${escHtml(x.customer_name)}</strong>
            ${x.car?`<small>${escHtml(x.car)}</small>`:""}
          </div>
          <div class="stars" aria-label="${rating} من 5">${"★".repeat(rating)}</div>
          <p class="review-text">${escHtml(x.review_text)}</p>
        </article>`;
      }).join("");
    }
    const galleryHolder=document.querySelector("#work-gallery .gallery-empty");
    if(galleryHolder&&gallery.length){
      galleryHolder.outerHTML='<div class="gallery-grid">'+gallery.map((x,i)=>`<figure class="gallery-item ${i%5===0?"gallery-wide":""}"><img src="/api/media/${encodeURIComponent(x.media_id)}" alt="${escHtml(x.caption||"Esotica Auto")}" loading="lazy">${x.caption?`<figcaption>${escHtml(x.caption)}</figcaption>`:""}</figure>`).join("")+'</div>';
    }
  }catch(e){console.warn("CMS content unavailable",e)}
}
function escHtml(s){return String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]))}
const EN={
  "الخدمات":"Services","حجز صيانة":"Book Service","احجز صيانة":"Book Service","قطع الغيار":"Spare Parts","الفروع":"Locations","فروعنا":"Our Locations","تواصل معنا":"Contact Us","احجز الآن":"Book Now","شوف الفروع ←":"View locations →","تواصل معنا ←":"Contact us →",
  "خبرة متخصصة.":"Specialist expertise.","عناية تليق بسيارتك.":"Care worthy of your car.","خدمة متخصصة لسيارات Range Rover وJaguar، وعناية متكاملة بمجموعة مختارة من السيارات الفاخرة.":"Specialist Range Rover and Jaguar service, with complete care for a select range of luxury vehicles.","شوف الفروع":"View Locations","اكتشف Esotica":"Explore Esotica","فروع لخدمتك":"service locations","خبرة متخصصة":"specialist expertise","عناية متكاملة":"complete care",
  "كل ما تحتاجه لسيارتك":"Everything your car needs","ابدأ طلبك من الصفحة المخصصة، وسيقوم فريقنا بمراجعة التفاصيل والتواصل معك للتأكيد.":"Choose the service you need. Our team will review the details and contact you to confirm.","احجز موعدك واختر الفرع والتاريخ المناسب.":"Choose your preferred location and date.","ابدأ الحجز ←":"Book now →","أرسل رقم الشاسيه وبيانات القطعة لتأكيد التوفر والسعر.":"Send the VIN and part details to confirm availability and price.","استعلام قطع غيار ←":"Parts enquiry →","خدماتنا":"Our Services","صيانة وتشخيص وسمكرة ودهان وخدمات متخصصة لسيارتك.":"Maintenance, diagnostics, body repair and specialist vehicle care.","عرض الخدمات ←":"Explore services →","العناوين ومواعيد العمل والوصول لكل فرع.":"Addresses, opening hours and directions for every location.","عندك استفسار؟ ابعت رسالة مباشرة لفريقنا.":"Have a question? Send our team a message.","آراء عملائنا":"Client Reviews","ما يقوله عملاؤنا عن تجربتهم مع فريق Esotica Auto.":"What our clients say about their experience with Esotica Auto.","لا توجد تقييمات منشورة حتى الآن.":"No reviews have been published yet.",
  "خبرة متكاملة لسيارتك":"Complete expertise for your car","حلول صيانة وتشخيص متخصصة لسيارات Range Rover وJaguar، وخدمات مختارة للسيارات الفاخرة.":"Specialist maintenance and diagnostics for Range Rover and Jaguar, plus selected services for luxury vehicles.","الصيانة والتشخيص":"Maintenance & Diagnostics","صيانة دورية وتشخيص للأعطال الميكانيكية والكهربائية باستخدام أجهزة متخصصة.":"Scheduled maintenance and precise mechanical and electrical diagnostics using specialist equipment.","السمكرة والدهان":"Body & Paint","إصلاحات دقيقة وتشطيب نهائي يراعي تفاصيل السيارة وجودة مظهرها.":"Precision repairs and refinishing with close attention to every detail.","تحديد القطعة المناسبة وفق بيانات السيارة ورقم الشاسيه، مع تأكيد التوفر والسعر.":"Accurate part identification by vehicle details and VIN, with availability and price confirmation.","أرسل طلبك ←":"Send enquiry →","الفحص الشامل":"Comprehensive Inspection","تقييم متكامل للحالة الميكانيكية والكهربائية، مع توضيح الأولويات قبل بدء العمل.":"A complete mechanical and electrical assessment, with clear priorities before work begins.","الخدمة المتنقلة":"Mobile Service","دعم متنقل للحالات التي يمكن خدمتها خارج المركز وداخل نطاق التغطية.":"Mobile support for eligible services within our coverage area.","متابعة ما بعد الخدمة":"After-Service Care","نتابع معك بعد التسليم للتأكد من جودة التنفيذ واستقرار حالة السيارة.":"We follow up after delivery to ensure quality and lasting performance.",
  "احجز موعد الصيانة":"Book Your Service","اختر الفرع والتاريخ المناسب، وسيقوم فريقنا بالتواصل معك لتأكيد الموعد.":"Choose your preferred location and date. Our team will contact you to confirm the appointment.","احجز موعدك":"Request an Appointment","بعد إرسال الطلب، يراجع الفريق المختص بيانات السيارة والخدمة المطلوبة قبل تأكيد الموعد.":"Our specialist team reviews your vehicle and service details before confirming the appointment.","اختيار الفرع":"Choose a location","اختيار التاريخ المفضل":"Select a preferred date","تأكيد الموعد من الفريق":"Confirmation from our team","الاسم":"Name","رقم الهاتف":"Phone Number","السيارة / الموديل":"Vehicle / Model","سنة الصنع":"Model Year","الفرع":"Location","اختر الفرع":"Choose a location","التجمع الخامس - الجوي":"Fifth Settlement – Air Force Branch","التجمع الثالث - المنطقة الصناعية":"Third Settlement – Industrial Area","الشيخ زايد":"Sheikh Zayed","التاريخ المفضل":"Preferred Date","تفاصيل الخدمة":"Service Details","إرسال طلب الحجز":"Submit Booking Request",
  "طلب قطع الغيار":"Spare Parts Enquiry","أرسل بيانات السيارة والقطعة المطلوبة، وسيتواصل معك فريق قطع الغيار لتأكيد التوفر والسعر.":"Send your vehicle and part details. Our parts team will contact you to confirm availability and price.","بيانات دقيقة، استعلام أسرع":"Accurate details. Faster response.","يرجى إدخال رقم الشاسيه الكامل المكوّن من 17 خانة لضمان تحديد القطعة بدقة.":"Please enter the complete 17-character VIN to ensure accurate part identification.","رقم الشاسيه (17 خانة)":"VIN (17 characters)","كود القطعة إن وجد":"Part Number (if available)","الكمية":"Quantity","القطعة المطلوبة / التفاصيل":"Required Part / Details","إرسال استعلام القطعة":"Submit Parts Enquiry",
  "أقرب إليك بثلاثة فروع":"Three locations. One standard.","تعرف على عناوين الفروع ومواعيد العمل، واختر الموقع الأنسب لزيارتك.":"View our addresses and opening hours, then choose the most convenient location.","فرع الجوي":"Air Force Branch","فرع المصانع":"Industrial Area Branch","فرع زايد":"Sheikh Zayed Branch","فتح على الخريطة ←":"Open in Maps →","احجز في الفرع المناسب":"Book Your Preferred Location",
  "نحن هنا لخدمتك":"We’re here to help","أرسل استفسارك، وسيقوم فريق خدمة العملاء بالتواصل معك في أقرب وقت.":"Send your enquiry and our customer care team will contact you shortly.","كيف يمكننا مساعدتك؟":"How can we help?","شاركنا بيانات التواصل وتفاصيل استفسارك، وسيتولى الفريق المختص المتابعة معك.":"Share your contact details and enquiry, and the right specialist will follow up.","الموضوع":"Subject","الرسالة":"Message","إرسال الرسالة":"Send Message",
  "من داخل ورشنا":"Inside Our Workshops","لقطات من بيئة العمل والعناية التي نقدمها لسيارتك داخل Esotica Auto.":"A closer look at our workshop and the care your vehicle receives at Esotica Auto.","متخصصون في Range Rover وJaguar والعناية بالسيارات الفاخرة.":"Specialists in Range Rover, Jaguar and luxury vehicle care.","إدارة الموقع":"Site Administration","© 2026 Esotica Auto — جميع الحقوق محفوظة":"© 2026 Esotica Auto — All rights reserved",
  "سيتم إضافة صور وفيديوهات حقيقية من أعمالنا قريبًا.":"Real photos and videos from our work will be added soon.",
  "السبت–الخميس: 10:00 ص – 8:00 م • الجمعة إجازة":"Saturday–Thursday: 10:00 AM–8:00 PM • Friday closed","السبت–الخميس: 10:00 ص – 7:00 م • الجمعة إجازة":"Saturday–Thursday: 10:00 AM–7:00 PM • Friday closed",
  "خبرة متخصصة في صيانة Range Rover وJaguar.":"Specialist Range Rover and Jaguar expertise.","وعناية متكاملة تليق بسيارتك.":"Complete care worthy of your car.","من التشخيص والصيانة إلى المتابعة بعد التسليم، نهتم بكل تفصيلة للحفاظ على أداء سيارتك وجودتها.":"From diagnostics and maintenance to after-service follow-up, we care for every detail to preserve your vehicle’s performance and quality.",
  "العروض":"Offers","اكتشف أحدث عروض الصيانة والخدمات المتاحة حاليًا.":"Discover our latest maintenance and service offers.","شوف العروض ←":"View offers →","العروض الحالية":"Current Offers","هنا ستجد أحدث عروض الصيانة والخدمات المتاحة في Esotica Auto.":"Discover the latest Esotica Auto maintenance and service offers here.","لا توجد عروض منشورة حاليًا":"No offers are currently published.","سيتم إضافة العروض الجديدة هنا فور توفرها.":"New offers will appear here as soon as they become available.",
  "من داخل مركزنا":"Inside Our Center","صور حقيقية من أعمالنا داخل المركز سيتم إضافتها وتحديثها باستمرار.":"Real work from inside our center will be added and updated regularly.",
  "روابط سريعة":"Quick Links","فرع الشيخ زايد":"Sheikh Zayed Branch","للحجز أو الاستفسار استخدم صفحة التواصل وسيقوم الفريق المختص بالمتابعة معك.":"For bookings or enquiries, use our contact page and the appropriate team will follow up.","خبرة متخصصة في صيانة Range Rover وJaguar، وعناية متكاملة بمجموعة مختارة من السيارات الفاخرة.":"Specialist Range Rover and Jaguar service, with complete care for a select range of luxury vehicles."
};
Object.assign(EN,{
  "من نحن":"About Us",
  "مركز متخصص في صيانة Range Rover وJaguar، مع خدمات مختارة للسيارات الفاخرة وتركيز على التشخيص الدقيق وجودة التنفيذ والمتابعة.":"A specialist Range Rover and Jaguar service center, with selected luxury vehicle services focused on accurate diagnostics, quality workmanship and follow-up.",
  "عناية تبدأ من التشخيص وتستمر بعد التسليم.":"Care that starts with diagnosis and continues after delivery.",
  "في Esotica Auto نركز على فهم حالة السيارة بدقة قبل بدء العمل، وتوضيح المطلوب للعميل، وتنفيذ الخدمة بعناية، ثم المتابعة بعد التسليم.":"At Esotica Auto, we focus on understanding the vehicle accurately before work begins, explaining what is needed, carrying out the service carefully, and following up after delivery.",
  "نخدم عملاءنا من خلال فروع التجمع الخامس والتجمع الثالث والشيخ زايد، مع إمكانية إرسال طلب الحجز أو استعلام قطع الغيار مباشرة من الموقع.":"We serve clients through our Fifth Settlement, Third Settlement and Sheikh Zayed locations, with online service booking and spare-parts enquiries available directly through the website.",
  "ما نهتم به":"What Matters to Us",
  "تشخيص واضح":"Clear Diagnostics",
  "فهم المشكلة وتحديد الأولويات قبل بدء التنفيذ.":"Understanding the issue and setting priorities before work begins.",
  "اهتمام بالتفاصيل":"Attention to Detail",
  "العناية بجودة التنفيذ ومظهر السيارة وتجربة العميل.":"Care for workmanship quality, vehicle appearance and the client experience.",
  "متابعة مستمرة":"Ongoing Follow-up",
  "التواصل مع العميل وتأكيد الخطوات ومتابعة ما بعد الخدمة.":"Keeping the client informed, confirming each step and following up after service.",
  "خدمة متخصصة":"Specialist Service",
  "تركيز أساسي على Range Rover وJaguar مع خبرة في سيارات فاخرة مختارة.":"A core focus on Range Rover and Jaguar, with experience across selected luxury vehicles.",
  "سياسة الخصوصية":"Privacy Policy",
  "توضيح مبسط لكيفية استخدام البيانات التي يرسلها العميل عبر الموقع.":"A simple explanation of how information submitted through the website is used.",
  "البيانات التي نجمعها":"Information We Collect",
  "عند استخدام نماذج الحجز أو قطع الغيار أو التواصل، قد ترسل لنا بيانات مثل الاسم، رقم الهاتف، بيانات السيارة، رقم الشاسيه، تفاصيل الطلب، والموعد المفضل.":"When using booking, spare-parts or contact forms, you may provide information such as your name, phone number, vehicle details, VIN, request details and preferred appointment date.",
  "كيف نستخدم البيانات":"How We Use Information",
  "تُستخدم البيانات لمراجعة الطلب، التواصل معك، تأكيد المواعيد أو توفر قطع الغيار، ومتابعة الخدمة المتعلقة بطلبك.":"Information is used to review your request, contact you, confirm appointments or parts availability, and follow up on the service related to your request.",
  "إحصاءات الزيارة":"Visit Analytics",
  "يستخدم الموقع رمزًا عشوائيًا محفوظًا على جهازك لحساب الزوار المميزين وتقدير عدد المتواجدين حاليًا، من دون تخزين اسمك أو رقم هاتفك أو عنوان IP ضمن إحصاءات الزيارة.":"The website uses a random identifier stored on your device to count unique visitors and estimate current activity, without storing your name, phone number or IP address in visit analytics.",
  "بيانات الدفع":"Payment Information",
  "الموقع الحالي لا يطلب إدخال بيانات بطاقات دفع أو بيانات مصرفية داخل نماذج الحجز والتواصل.":"The current website does not request payment-card or banking information in its booking and contact forms.",
  "الروابط الخارجية":"External Links",
  "قد يحتوي الموقع على روابط إلى خرائط Google وWhatsApp وFacebook وInstagram. عند فتح هذه الروابط تخضع لاستخدام وسياسات الخدمة الخارجية نفسها.":"The website may link to Google Maps, WhatsApp, Facebook and Instagram. When opening those links, the external service's own terms and policies apply.",
  "يستخدم الموقع رمزًا عشوائيًا لحساب الزوار المميزين، ويسجل بيانات تقنية عامة مثل نوع الجهاز، المتصفح، نظام التشغيل، اللغة، الدولة التقريبية والصفحات المزارة. لا نخزن الاسم أو رقم الهاتف أو عنوان IP ضمن إحصاءات الزيارة.":"The site uses a random identifier to count unique visitors and records general technical data such as device type, browser, operating system, language, approximate country and visited pages. Visitor analytics do not store names, phone numbers or IP addresses.",
  "الاستفسار عن بياناتك":"Questions About Your Information",
  "يمكنك التواصل معنا من صفحة «تواصل معنا» إذا كان لديك استفسار بخصوص البيانات التي أرسلتها عبر الموقع.":"You can contact us through the Contact Us page if you have a question about information you submitted through the website.",
  "تحديث السياسة":"Policy Updates",
  "قد يتم تحديث هذه الصفحة عند إضافة وظائف أو خدمات جديدة للموقع، وسيظهر النص الأحدث هنا.":"This page may be updated when new website features or services are added, and the latest wording will appear here."
,
  "العروض والأحداث":"Offers & Events",
  "العروض":"Offers",
  "الأحداث":"Events",
  "تابع أحدث العروض والخدمات والأحداث الموسمية، واعرف المتاح حاليًا قبل التواصل أو الحجز.":"Follow our latest offers, services and seasonal events, and check current availability before booking.",
  "لا توجد أحداث منشورة حاليًا":"No events are currently published",
  "ستظهر هنا الخدمات المتنقلة والأحداث الموسمية فور الإعلان عنها.":"Mobile services and seasonal events will appear here as soon as they are announced.",
  "متاح الآن":"Available Now",
  "غير متاح حاليًا":"Currently Unavailable",
  "قريبًا":"Coming Soon",
  "اعرف التفاصيل":"View Details",
  "من":"From",
  "إلى":"To",
  "فرع التجمع الخامس":"Fifth Settlement Branch",
  "فرع التجمع الثالث":"Third Settlement Branch",
  "الضمان والتأمين":"Warranty & Insurance",
  "خدمة الضمان وشركات التأمين":"Warranty Service & Insurance Partners",
  "إدارة واضحة ومتكاملة لأعمال الضمان والتأمين، من الفحص والتوثيق حتى التنفيذ والتسليم.":"A clear, complete process for warranty and insurance work, from inspection and documentation through repair and delivery.",
  "خدمة الضمان والتأمين باحترافية تليق بسيارتك":"Professional Warranty & Insurance Care for Your Vehicle",
  "إجراءات واضحة، توثيق دقيق، ومتابعة فنية متكاملة من لحظة الفحص وحتى اكتمال الإصلاح وتسليم السيارة.":"Clear procedures, precise documentation and complete technical follow-up from the initial inspection through repair and vehicle delivery.",
  "خدمة الضمان":"Warranty Service",
  "شركات التأمين":"Insurance Partners",
  "ضمان يمنحك راحة أكبر بتكلفة مدروسة":"Greater Peace of Mind at a Considered Cost",
  "عندما لا تكون برامج الضمان التقليدية هي الخيار الأنسب من حيث التكلفة، يقدم Esotica Warranty بديلًا عمليًا ومرنًا لحماية سيارتك، مع تغطية واضحة وتفاصيل كاملة قبل الاشتراك.":"When conventional warranty programmes are not the right fit for your budget, Esotica Warranty offers a practical, flexible way to protect your vehicle, with clear coverage and full details before you enrol.",
  "تقييم أهلية السيارة":"Vehicle Eligibility Assessment",
  "فحص حالة السيارة والموديل وتاريخ الصيانة لتحديد الخطة الأنسب.":"We review the vehicle's condition, model and service history to identify the most suitable plan.",
  "خطط تغطية مدروسة":"Considered Coverage Plans",
  "تغطية عملية بتكلفة مدروسة، مع توضيح الأعمال والأجزاء المشمولة.":"Practical coverage at a considered cost, with covered work and components clearly explained.",
  "وثيقة وكتيب ضمان":"Warranty Document & Handbook",
  "تستلم كتيبًا يوضح المدة، والتغطية، والاستثناءات، وآلية الاستفادة.":"You receive a handbook explaining the term, coverage, exclusions and how to use the warranty.",
  "دعم ومتابعة":"Support & Follow-Up",
  "فريقنا متاح لشرح التفاصيل ومتابعة أي طلب خلال مدة الضمان.":"Our team is available to explain the details and follow up on requests throughout the warranty term.",
  "كل التفاصيل قبل القرار":"Full Details Before You Decide",
  "توضح مدة الضمان ونطاق التغطية والاستثناءات في كتيب الضمان. تواصل معنا لمعرفة الخطة المتاحة لسيارتك.":"The warranty handbook explains the term, coverage and exclusions. Contact us to learn which plan is available for your vehicle.",
  "اعرف تفاصيل برنامج الضمان":"Explore the Warranty Programme",
  "ضمان واضح على الخدمة":"Clear Warranty Coverage",
  "نوضح لك نطاق التغطية قبل بدء العمل، ونوثق الخدمة المنفذة حتى تكون المتابعة بعد التسليم سهلة وواضحة.":"We explain the coverage before work begins and document the completed service for clear, straightforward follow-up.",
  "فحص وتوثيق":"Inspection & Documentation",
  "تسجيل حالة السيارة وتفاصيل العمل المطلوب قبل بدء التنفيذ.":"We record the vehicle condition and required work before repairs begin.",
  "نطاق تغطية واضح":"Clear Coverage Scope",
  "توضيح الأعمال والقطع المشمولة وشروط التغطية الخاصة بكل خدمة.":"The covered work, parts and service-specific conditions are explained clearly.",
  "تنفيذ دقيق":"Precise Workmanship",
  "تنفيذ الأعمال المعتمدة وفق إجراءات فنية واضحة ومراجعة الجودة.":"Approved work is completed through clear technical procedures and quality checks.",
  "متابعة بعد التسليم":"After-Service Follow-Up",
  "فريقنا متاح لمراجعة أي ملاحظة مرتبطة بالخدمة خلال نطاق الضمان.":"Our team is available to review any service-related concern within the warranty scope.",
  "معلومة مهمة":"Important Information",
  "تختلف مدة ونطاق الضمان حسب نوع العمل والقطعة، ويتم توضيح التفاصيل عند اعتماد أمر الإصلاح.":"Warranty duration and scope vary by repair and part; the details are confirmed when the repair order is approved.",
  "استفسر عن الضمان":"Ask About Warranty",
  "تعاون منظم مع شركات التأمين":"Organised Insurance Support",
  "نتولى خطوات الفحص والتوثيق والمتابعة الفنية لتسهيل إجراءات الإصلاح مع شركة التأمين.":"We handle inspection, documentation and technical follow-up to streamline repairs with the insurer.",
  "حلول تأمين أكثر سلاسة لسيارتك":"A Smoother Insurance Repair Experience",
  "نتعاون مع مجموعة من شركات التأمين الرائدة لإدارة رحلة الإصلاح بصورة منظمة، بدايةً من فحص السيارة وتوثيق الأضرار، مرورًا بالتنسيق الفني واعتماد الأعمال، وحتى مراجعة الجودة قبل التسليم.":"We work with a group of leading insurance companies to manage the repair journey efficiently—from vehicle inspection and damage documentation through technical coordination, work approval and final quality review.",
  "ثقة مبنية على الجودة والوضوح":"Trust Built on Quality and Clarity",
  "ثقة شركات التأمين في Esotica Auto تعكس التزامنا بالتقييم الفني الدقيق، والتوثيق الواضح، وجودة التنفيذ التي تليق بالسيارات الفاخرة.":"The confidence insurers place in Esotica Auto reflects our commitment to accurate technical assessment, clear documentation and repair quality worthy of luxury vehicles.",
  "تقييم فني موثق":"Documented Technical Assessment",
  "متابعة واضحة للإجراءات":"Clear Process Follow-Up",
  "مراجعة جودة قبل التسليم":"Quality Review Before Delivery",
  "رحلة إصلاح واضحة من البداية للنهاية":"A Clear Repair Journey from Start to Finish",
  "تقييم الحالة":"Damage Assessment",
  "فحص السيارة وتحديد الأعمال المطلوبة بدقة.":"The vehicle is inspected and the required work is identified accurately.",
  "الفحص والتقييم":"Inspection & Assessment",
  "فحص السيارة وتحديد الأضرار والأعمال المطلوبة بصورة دقيقة.":"We inspect the vehicle and accurately identify the damage and required work.",
  "إعداد المستندات":"Document Preparation",
  "تجهيز الصور والتقرير الفني وعرض الإصلاح.":"We prepare photos, the technical report and repair estimate.",
  "التوثيق الفني":"Technical Documentation",
  "إعداد الصور والتقرير الفني وتفاصيل الإصلاح المطلوبة.":"We prepare the photos, technical report and required repair details.",
  "متابعة الموافقة":"Approval Follow-Up",
  "التنسيق بشأن الأعمال المعتمدة قبل بدء التنفيذ.":"We coordinate the approved work before repairs begin.",
  "تنسيق الموافقة":"Approval Coordination",
  "متابعة الأعمال المعتمدة مع شركة التأمين قبل بدء التنفيذ.":"We coordinate the approved work with the insurance company before repairs begin.",
  "الإصلاح والتسليم":"Repair & Delivery",
  "تنفيذ الأعمال ومراجعة الجودة قبل تسليم السيارة.":"Repairs are completed and quality-checked before delivery.",
  "الإصلاح ومراجعة الجودة":"Repair & Quality Review",
  "تنفيذ الأعمال المعتمدة وفحص السيارة بعناية قبل التسليم.":"We complete the approved work and carefully inspect the vehicle before delivery.",
  "شركات التأمين المتعاقد معها":"Contracted Insurance Partners",
  "سيتم إضافة أسماء وشعارات الشركات المتعاقد معها هنا فور استلام القائمة المعتمدة.":"Approved partner names and logos will be added here once the confirmed list is received.",
  "شركاؤنا من شركات التأمين":"Our Insurance Partners",
  "نتعاون مع شبكة متنوعة من شركات التأمين لتسهيل إجراءات الفحص والموافقة والإصلاح، مع متابعة واضحة في كل مرحلة.":"We work with a diverse network of insurance companies to streamline inspection, approval and repair, with clear follow-up at every stage.",
  "شركات تأمين":"Insurance Companies",
  "المصرية للتأمين التكافلي":"Egyptian Takaful",
  "مصر للتأمين":"Misr Insurance",
  "ثروة للتأمين":"Sarwa Insurance",
  "مصر للتأمين التكافلي":"Misr Takaful Insurance",
  "وثاق للتأمين التكافلي":"Wethaq Takaful Insurance",
  "هل تريد التأكد من تغطية وثيقتك؟":"Would you like to check your policy coverage?",
  "أرسل بيانات السيارة واسم شركة التأمين، وسيقوم الفريق المختص بالتواصل معك.":"Send us your vehicle details and insurance company name, and our specialist team will contact you.",
  "استفسر عن تغطية التأمين":"Check Your Insurance Coverage",
  "تخضع الموافقة النهائية ونطاق التغطية لشروط وثيقة التأمين وقرار شركة التأمين.":"Final approval and coverage scope are subject to the policy terms and the insurance company's decision.",
  "للاستفسار عن تغطية شركتك":"Check Your Coverage",
  "تشغيل الصوت":"Sound on",
  "كتم الصوت":"Mute"});
Object.assign(EN,{
  "تخصصاتنا حسب الماركة":"Our Brand Expertise",
  "صفحات توضح نطاق خدماتنا للماركات الأكثر بحثًا، مع ربط مباشر بالحجز وقطع الغيار والفروع.":"Dedicated pages explaining our services for the most searched vehicle brands, with direct links to booking, spare parts and locations.",
  "صيانة Range Rover وLand Rover":"Range Rover & Land Rover Service",
  "صيانة وتشخيص وفحص وقطع غيار وفق بيانات السيارة.":"Maintenance, diagnostics, inspection and spare parts based on your vehicle details.",
  "اعرف التفاصيل ←":"View details →",
  "صيانة Jaguar":"Jaguar Service",
  "خدمات صيانة وتشخيص ومتابعة وقطع غيار لسيارات Jaguar.":"Maintenance, diagnostics, follow-up and spare-parts services for Jaguar vehicles.",
  "صيانة السيارات الفاخرة":"Luxury Car Service",
  "BMW وMercedes-Benz وPorsche وBentley وMaserati وFerrari وLamborghini وغيرها.":"BMW, Mercedes-Benz, Porsche, Bentley, Maserati, Ferrari, Lamborghini and more.",
  "خدمة متخصصة بدون وعود مبالغ فيها.":"Specialist service with clear, realistic expectations.",
  "نراجع بيانات السيارة والحالة المطلوبة قبل تأكيد نطاق الخدمة أو توفر القطع. يمكنك الحجز أو إرسال استعلام قطع الغيار مباشرة، ثم يتواصل الفريق المختص للتأكيد.":"We review your vehicle details and requested service before confirming the scope of work or parts availability. You can book a service or send a spare-parts enquiry directly, then our team will contact you to confirm.",
  "الماركات والخدمات المرتبطة:":"Related brands and services:",
  "استعلام قطع غيار":"Spare Parts Enquiry",
  "أسئلة شائعة":"Frequently Asked Questions",
  "خدمات صيانة وتشخيص وفحص وقطع غيار لسيارات Range Rover وLand Rover، مع مراجعة بيانات السيارة والحالة المطلوبة قبل تأكيد الخدمة.":"Maintenance, diagnostics, inspection and spare-parts services for Range Rover and Land Rover, with vehicle details reviewed before confirming the service.",
  "فحص الأعطال الميكانيكية والكهربائية والصيانة الدورية حسب حالة السيارة ومتطلباتها.":"Mechanical and electrical diagnostics plus scheduled maintenance based on the vehicle's condition and requirements.",
  "تقييم الحالة وتحديد الأولويات قبل بدء التنفيذ مع توضيح المطلوب للعميل.":"We assess the vehicle, identify priorities and explain the required work before starting.",
  "تحديد القطعة المناسبة باستخدام بيانات السيارة ورقم الشاسيه ثم تأكيد التوفر والسعر.":"We identify the correct part using vehicle details and VIN, then confirm availability and price.",
  "هل Esotica Auto متخصص في Range Rover وLand Rover؟":"Does Esotica Auto specialize in Range Rover and Land Rover?",
  "نعم، Range Rover وLand Rover من الماركات الأساسية التي تركز عليها خدمات الصيانة والتشخيص وقطع الغيار في Esotica Auto.":"Yes. Range Rover and Land Rover are among the core brands covered by Esotica Auto maintenance, diagnostics and spare-parts services.",
  "هل يمكن إرسال رقم الشاسيه لطلب قطعة غيار؟":"Can I send the VIN for a spare-parts request?",
  "نعم، صفحة قطع الغيار تسمح بإرسال بيانات السيارة ورقم الشاسيه لمراجعة القطعة المطلوبة والتواصل معك.":"Yes. The spare-parts page lets you send the vehicle details and VIN so our team can review the requested part and contact you.",
  "أين توجد فروع Esotica Auto؟":"Where are Esotica Auto branches located?",
  "لدينا فروع في التجمع الخامس والتجمع الثالث والشيخ زايد، ويمكنك مراجعة صفحة الفروع للعناوين ومواعيد العمل.":"We have locations in Fifth Settlement, Third Settlement and Sheikh Zayed. See the Locations page for addresses and opening hours.",
  "خدمات صيانة وتشخيص وفحص وقطع غيار لسيارات Jaguar مع متابعة الطلب من الحجز وحتى ما بعد الخدمة.":"Maintenance, diagnostics, inspection and spare-parts services for Jaguar vehicles, with follow-up from booking through after-service care.",
  "تشخيص الأعطال":"Fault Diagnostics",
  "فحص الأنظمة الميكانيكية والكهربائية وتحديد سبب المشكلة قبل تنفيذ الإصلاح.":"Mechanical and electrical system checks to identify the cause before repair work begins.",
  "الصيانة الدورية":"Scheduled Maintenance",
  "متابعة عناصر الصيانة الأساسية حسب حالة السيارة والاستخدام.":"Routine maintenance based on vehicle condition and usage.",
  "قطع غيار Jaguar":"Jaguar Spare Parts",
  "مراجعة بيانات السيارة ورقم الشاسيه لتحديد القطعة المناسبة وتأكيد التوفر.":"We review vehicle details and VIN to identify the correct part and confirm availability.",
  "هل يمكن حجز صيانة Jaguar من الموقع؟":"Can I book Jaguar service online?",
  "نعم، يمكنك اختيار الفرع والتاريخ المفضل وإرسال بيانات السيارة من صفحة الحجز.":"Yes. Choose your preferred location and date and submit your vehicle details through the booking page.",
  "هل تقدمون استعلام قطع غيار Jaguar؟":"Do you provide Jaguar spare-parts enquiries?",
  "نعم، يمكنك إرسال بيانات السيارة ورقم الشاسيه والقطعة المطلوبة من صفحة قطع الغيار.":"Yes. You can submit vehicle details, VIN and the required part through the spare-parts page.",
  "ما الفروع المتاحة لصيانة Jaguar؟":"Which locations are available for Jaguar service?",
  "يمكنك طلب الخدمة من فروع التجمع الخامس والتجمع الثالث والشيخ زايد وفق التوفر والتأكيد من الفريق.":"Service can be requested at Fifth Settlement, Third Settlement and Sheikh Zayed, subject to availability and team confirmation.",
  "إلى جانب Range Rover وJaguar، نقدم خدمات مختارة لعدد من السيارات الفاخرة والأداء العالي وفق نوع السيارة والحالة المطلوبة.":"In addition to Range Rover and Jaguar, we provide selected services for luxury and performance vehicles depending on the model and requested work.",
  "فحص وتشخيص":"Inspection & Diagnostics",
  "مراجعة الحالة وتحديد إمكانية تنفيذ الخدمة حسب الماركة والموديل وطبيعة العطل.":"We review the vehicle condition and confirm service availability based on the brand, model and issue.",
  "صيانة وإصلاحات":"Maintenance & Repairs",
  "خدمات صيانة مختارة مع التركيز على جودة التنفيذ ومراجعة التفاصيل قبل بدء العمل.":"Selected maintenance services focused on workmanship quality and reviewing details before work begins.",
  "استعلام عن القطع باستخدام بيانات السيارة ورقم الشاسيه عند الحاجة.":"Spare-parts enquiries using vehicle details and VIN when required.",
  "ما ماركات السيارات الفاخرة التي تتعامل معها Esotica Auto؟":"Which luxury vehicle brands does Esotica Auto service?",
  "تشمل الخدمات المختارة BMW وMercedes-Benz وPorsche وBentley وMaserati وFerrari وLamborghini وAston Martin وRolls-Royce وCorvette، بالإضافة إلى Range Rover وJaguar.":"Selected services include BMW, Mercedes-Benz, Porsche, Bentley, Maserati, Ferrari, Lamborghini, Aston Martin, Rolls-Royce and Corvette, in addition to Range Rover and Jaguar.",
  "هل كل الخدمات متاحة لكل الماركات؟":"Are all services available for every brand?",
  "يعتمد نطاق الخدمة على الماركة والموديل والحالة المطلوبة، لذلك يراجع الفريق بيانات السيارة قبل تأكيد الخدمة.":"Service availability depends on the brand, model and requested work, so our team reviews the vehicle details before confirming.",
  "هل يمكن طلب قطع غيار للسيارات الفاخرة؟":"Can I request spare parts for luxury vehicles?",
  "يمكن إرسال طلب قطع الغيار من الموقع، ويقوم الفريق بمراجعة بيانات السيارة والقطعة المطلوبة ثم التواصل لتأكيد التوفر.":"You can submit a spare-parts request through the website. Our team will review the vehicle and requested part, then contact you to confirm availability."
});
Object.assign(EN,{
  "تفاصيل الفرع ←":"Branch details →",
  "فرع Esotica Auto التجمع الخامس":"Esotica Auto Fifth Settlement",
  "فرع Esotica Auto التجمع الثالث":"Esotica Auto Third Settlement",
  "فرع Esotica Auto الشيخ زايد":"Esotica Auto Sheikh Zayed",
  "صيانة وتشخيص وقطع غيار وخدمات مختارة للسيارات الفاخرة في القاهرة الجديدة.":"Maintenance, diagnostics, spare parts and selected luxury-vehicle services in New Cairo.",
  "خدمات صيانة وتشخيص وفحص وقطع غيار للسيارات الفاخرة في المنطقة الصناعية بالقاهرة الجديدة.":"Maintenance, diagnostics, inspection and spare-parts services for luxury vehicles in New Cairo's industrial area.",
  "صيانة وتشخيص وفحص وقطع غيار وخدمات مختارة للسيارات الفاخرة في الشيخ زايد.":"Maintenance, diagnostics, inspection, spare parts and selected luxury-vehicle services in Sheikh Zayed.",
  "كل تفاصيل الفرع في مكان واحد":"Everything about this location in one place",
  "العنوان":"Address",
  "مواعيد العمل":"Opening Hours",
  "الخدمات":"Services",
  "صيانة وتشخيص وفحص وسمكرة ودهان وقطع غيار وخدمات مختارة للسيارات الفاخرة.":"Maintenance, diagnostics, inspection, body & paint, spare parts and selected luxury-vehicle services.",
  "فتح على Google Maps":"Open in Google Maps",
  "خدمات Esotica Auto في هذا الفرع":"Esotica Auto Services at This Location",
  "يتم تأكيد نطاق الخدمة والتوفر بعد مراجعة بيانات السيارة والحالة المطلوبة.":"Service scope and availability are confirmed after reviewing the vehicle details and requested work.",
  "صيانة وتشخيص":"Maintenance & Diagnostics",
  "فحص وصيانة الأعطال الميكانيكية والكهربائية وفق حالة السيارة.":"Mechanical and electrical inspection and maintenance based on the vehicle's condition.",
  "فحص شامل":"Comprehensive Inspection",
  "مراجعة حالة السيارة وتحديد الأولويات قبل بدء التنفيذ.":"We review the vehicle condition and identify priorities before work begins.",
  "استعلام عن القطعة المناسبة باستخدام بيانات السيارة ورقم الشاسيه.":"Spare-parts enquiry using vehicle details and VIN to identify the correct part.",
  "ماركات نخدمها":"Brands We Service",
  "Range Rover وLand Rover وJaguar، بالإضافة إلى خدمات مختارة لسيارات BMW وMercedes-Benz وPorsche وBentley وMaserati وFerrari وLamborghini وAston Martin وRolls-Royce وCorvette.":"Range Rover, Land Rover and Jaguar, plus selected services for BMW, Mercedes-Benz, Porsche, Bentley, Maserati, Ferrari, Lamborghini, Aston Martin, Rolls-Royce and Corvette.",
  "مجمع البنوك أمام مستشفى الجوي — شارع التسعين، التجمع الخامس، القاهرة الجديدة.":"Banks Complex, opposite Air Force Hospital — 90th Street, Fifth Settlement, New Cairo.",
  "قطعة 100 — المنطقة الصناعية، التجمع الثالث، القاهرة الجديدة.":"Plot 100 — Industrial Area, Third Settlement, New Cairo.",
  "جوميرا بلازا — وصلة دهشور — سيتي بارك، الشيخ زايد.":"Jumeirah Plaza — Waslet Dahshour — City Park, Sheikh Zayed."
});

Object.assign(EN,{
  "مركز صيانة Range Rover وJaguar والسيارات الفاخرة":"Range Rover, Jaguar & Luxury Car Service Center",
  "خبرة متخصصة في رينج روفر ولاند روفر وجاكوار، وخدمات صيانة وتشخيص وقطع غيار لمجموعة مختارة من السيارات الفاخرة في القاهرة الجديدة والشيخ زايد.":"Specialist Range Rover, Land Rover and Jaguar expertise, plus maintenance, diagnostics and spare-parts services for selected luxury vehicles in New Cairo and Sheikh Zayed.",
  "صيانة Range Rover وLand Rover":"Range Rover & Land Rover Service",
  "صيانة وتشخيص وفحص وقطع غيار لسيارات رينج روفر ولاند روفر.":"Maintenance, diagnostics, inspection and spare parts for Range Rover and Land Rover vehicles.",
  "خدمات رينج روفر ولاند روفر ←":"Range Rover & Land Rover services →",
  "صيانة Jaguar":"Jaguar Service",
  "خدمات صيانة وتشخيص وقطع غيار لسيارات جاكوار في فروع Esotica Auto.":"Maintenance, diagnostics and spare-parts services for Jaguar vehicles at Esotica Auto locations.",
  "خدمات جاكوار ←":"Jaguar services →",
  "صيانة السيارات الفاخرة":"Luxury Car Service",
  "خدمات مختارة لسيارات BMW وMercedes-Benz وPorsche وBentley وMaserati وFerrari وLamborghini وغيرها.":"Selected services for BMW, Mercedes-Benz, Porsche, Bentley, Maserati, Ferrari, Lamborghini and more.",
  "خدمات السيارات الفاخرة ←":"Luxury car services →",
  "مركز صيانة التجمع الخامس":"Fifth Settlement Service Center",
  "مركز صيانة التجمع الثالث":"Third Settlement Service Center",
  "مركز صيانة الشيخ زايد":"Sheikh Zayed Service Center",
  "خدمات صيانة وتشخيص وفحص وقطع غيار لسيارات Range Rover وLand Rover (رينج روفر ولاند روفر)، مع مراجعة بيانات السيارة والحالة المطلوبة قبل تأكيد الخدمة.":"Maintenance, diagnostics, inspection and spare-parts services for Range Rover and Land Rover, with vehicle details reviewed before confirming the service.",
  "خدمات صيانة وتشخيص وفحص وقطع غيار لسيارات Jaguar (جاكوار) مع متابعة الطلب من الحجز وحتى ما بعد الخدمة.":"Maintenance, diagnostics, inspection and spare-parts services for Jaguar vehicles, with follow-up from booking through after-service care."
});
Object.assign(EN,{
  "اختر ماركة سيارتك":"Choose Your Vehicle Brand",
  "كل صفحة تجمع معلومات الخدمة والموديلات المرتبطة وروابط الحجز وقطع الغيار.":"Each page brings together service information, related models, booking and spare-parts links.",
  "وجود اسم الماركة هنا لا يعني توفر كل الخدمات لكل موديل؛ يراجع الفريق بيانات السيارة والحالة المطلوبة قبل التأكيد.":"A listed brand does not mean every service is available for every model. Our team reviews the vehicle and requested work before confirmation.",
  "كل ماركات السيارات الفاخرة":"All Luxury Car Brands",
  "جميع خدمات المركز":"All Center Services",
  "مركز صيانة Range Rover وLand Rover":"Range Rover & Land Rover Service Center",
  "مركز صيانة Jaguar في القاهرة":"Jaguar Service Center in Cairo",
  "BMW وMercedes-Benz وPorsche وBentley وMaserati وFerrari وLamborghini وAston Martin وMcLaren وRolls-Royce وCorvette.":"BMW, Mercedes-Benz, Porsche, Bentley, Maserati, Ferrari, Lamborghini, Aston Martin, McLaren, Rolls-Royce and Corvette."
});
Object.assign(EN,{
  "انتقل إلى المحتوى الرئيسي":"Skip to main content",
  "Esotica Auto — مركز صيانة Range Rover وJaguar والسيارات الفاخرة":"Esotica Auto — Range Rover, Jaguar & Luxury Car Service Center",
  "لأفضل دقة، أدخل رقم الشاسيه الكامل المكوّن من 17 خانة. ويمكنك أيضًا إرسال آخر 7 خانات على الأقل لبدء الاستعلام.":"For the best accuracy, enter the complete 17-character VIN. You may also submit at least the last 7 characters to start the enquiry.",
  "رقم الشاسيه (من 7 إلى 17 خانة)":"VIN (7 to 17 characters)",
  "باستخدام هذا النموذج، توافق على استخدام بياناتك للتواصل معك بخصوص طلبك وفق":"By using this form, you agree that we may use your information to contact you about your request under our",
  "مجمع البنوك أمام مستشفى الجوي — شارع التسعين، التجمع الخامس.":"Banks Complex, opposite Air Force Hospital — 90th Street, Fifth Settlement.",
  "مراسلات خدمة العملاء على منصات التواصل":"Customer Service Messages on Social Platforms",
  "عند التواصل مع حسابات Esotica Auto على WhatsApp أو Facebook Messenger أو Instagram، قد يستقبل نظام خدمة العملاء الاسم أو معرّف الحساب ورقم الهاتف المتاح على القناة، ونص الرسائل والمرفقات وتوقيتات التواصل وحالة تسليم الرسائل. يستخدم فريق خدمة العملاء هذه البيانات للرد على طلبك ومتابعته وربط المحادثة بسجل العميل أو طلب الخدمة عند الحاجة. يقتصر استخدام لوحة خدمة العملاء على الموظفين المصرّح لهم وفق صلاحيات حساباتهم.":"When you contact Esotica Auto through WhatsApp, Facebook Messenger or Instagram, our customer-service system may receive your name or account identifier, the phone number available on that channel, message text, attachments, timestamps and delivery status. We use this information to respond, follow up and, when needed, connect the conversation to your customer or service record. Access is limited to authorised team members according to their account permissions.",
  "طلب مراجعة بياناتك أو تصحيحها أو حذفها":"Request Access, Correction or Deletion",
  "يمكنك إرسال طلب بخصوص بياناتك ورسائلك المحفوظة في نظام Esotica Auto من خلال":"You can submit a request about information or messages stored in the Esotica Auto system through the",
  "صفحة تواصل معنا":"Contact Us page",
  "، مع ذكر اسم الحساب وقناة التواصل أو رقم الهاتف المرتبط بالطلب، وتوضيح البيانات التي تريد مراجعتها أو تصحيحها أو حذفها. قد يطلب الفريق معلومات مناسبة للتحقق من أن الطلب يخص صاحب البيانات قبل تنفيذه. لا ترسل كلمات مرور حساباتك أو رموز تسجيل الدخول ضمن الطلب.":", including the account name, communication channel or phone number connected to the request, and what you want to access, correct or delete. We may request appropriate information to verify that the request belongs to the data owner. Do not include account passwords or sign-in codes.",
  "BMW — بي إم دبليو":"BMW",
  "Mercedes-Benz — مرسيدس":"Mercedes-Benz",
  "Porsche — بورشه":"Porsche",
  "Bentley — بنتلي":"Bentley",
  "Maserati — مازيراتي":"Maserati",
  "Ferrari — فيراري":"Ferrari",
  "Lamborghini — لامبورجيني":"Lamborghini",
  "Aston Martin — أستون مارتن":"Aston Martin",
  "McLaren — مكلارين":"McLaren",
  "Rolls-Royce — رولز رويس":"Rolls-Royce",
  "Corvette — كورفيت":"Corvette"
});
Object.assign(EN,{
  "اختيار الفرع والخدمة":"Choose branch and service",
  "اختيار التاريخ والوقت المفضل":"Choose preferred date and time",
  "نوع الخدمة":"Service type",
  "اختر نوع الخدمة":"Choose service type",
  "صيانة دورية":"Scheduled maintenance",
  "فحص وتشخيص أعطال":"Diagnostics and fault inspection",
  "فحص شامل":"Comprehensive inspection",
  "سمكرة ودهان":"Body and paint",
  "قطع غيار":"Spare parts",
  "ضمان أو تأمين":"Warranty or insurance",
  "خدمة متنقلة":"Mobile service",
  "خدمة أخرى":"Other service",
  "الوقت المفضل":"Preferred time",
  "اترك هذا الحقل فارغًا":"Leave this field empty",
  "ماركات السيارات التي نخدمها":"Vehicle Brands We Service",
  "صور من داخل مركز Esotica":"Photos from inside Esotica Auto",
  "القائمة":"Menu"
});
Object.assign(EN,{
  "الحماية من إساءة الاستخدام":"Protection Against Abuse",
  "لحماية النماذج من الرسائل الآلية والتكرار، يعالج الموقع بيانات الطلب التقنية ويحتفظ مؤقتًا ببصمة أحادية الاتجاه غير قابلة للعكس لمدة لا تتجاوز 24 ساعة. لا يُخزن عنوان IP الخام ضمن نظام الحماية.":"To protect forms against automated messages and duplicate submissions, the website processes technical request data and temporarily keeps a non-reversible one-way fingerprint for no longer than 24 hours. The raw IP address is not stored by this protection system."
});
const AR=Object.fromEntries(Object.entries(EN).map(([ar,en])=>[en,ar]));
const AR_PLACEHOLDERS={"اكتب الخدمة أو المشكلة باختصار":"Briefly describe the service or issue","7 أو 17 خانة":"7 or 17 characters","أدخل رقم الشاسيه (من 7 إلى 17 خانة)":"Enter 7 to 17 VIN characters"};
function translatePage(lang){
  const dict=lang==="en"?EN:AR;
  document.documentElement.lang=lang;
  document.documentElement.dir=lang==="ar"?"rtl":"ltr";
  document.querySelectorAll("[data-ar][data-en]").forEach(el=>{
    el.textContent=lang==="ar"?el.dataset.ar:el.dataset.en;
  });
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  let n; while(n=walker.nextNode()){
    if(["SCRIPT","STYLE"].includes(n.parentElement?.tagName))continue;
    const raw=n.nodeValue,trim=raw.trim(),translated=dict[trim];
    if(translated)n.nodeValue=raw.replace(trim,translated);
  }
  document.querySelectorAll("input[placeholder],textarea[placeholder]").forEach(el=>{
    const current=el.placeholder;
    if(lang==="en"&&AR_PLACEHOLDERS[current])el.placeholder=AR_PLACEHOLDERS[current];
    if(lang==="ar"){
      const found=Object.entries(AR_PLACEHOLDERS).find(([,en])=>en===current);if(found)el.placeholder=found[0];
    }
  });
  document.querySelectorAll("[aria-label],[title]").forEach(element=>{
    for(const attribute of ["aria-label","title"]){
      const current=element.getAttribute(attribute),translated=current&&dict[current];if(translated)element.setAttribute(attribute,translated);
    }
  });
  const toggle=document.querySelector("#langToggle");
  if(toggle){toggle.textContent=lang==="en"?"AR":"EN";toggle.setAttribute("aria-label",lang==="en"?"عرض الموقع بالعربية":"View site in English");}
  if(typeof renderEvents==="function")renderEvents(publicEvents,lang);
  if(typeof renderOffers==="function")renderOffers(publicOffers,lang);
  if(typeof applyContactDetails==="function")applyContactDetails(activeContactSettings);
  if(typeof updateHeroSoundButton==="function")updateHeroSoundButton();
  if(typeof renderLeadContext==="function")renderLeadContext();
  applyManagedPageContent(activeCMSSettings,lang);
  applyPageMetadata(lang);
  localizeInternalLinks(lang);
  document.documentElement.classList.remove("language-pending");
  try{localStorage.setItem("esotica-language",lang)}catch{}
}
function preferredLanguage(){
  return isEnglishRoute?"en":"ar";
}
function initLanguage(){
  const main=document.querySelector("main");
  if(main&&!main.id)main.id="main-content";
  if(main&&!document.querySelector(".skip-link")){
    const skip=document.createElement("a");skip.className="skip-link";skip.href="#"+main.id;skip.textContent="انتقل إلى المحتوى الرئيسي";document.body.prepend(skip);
  }
  if(!document.querySelector("#langToggle")){
    const button=document.createElement("button");button.id="langToggle";button.className="lang-toggle";button.type="button";
    document.querySelector(".nav")?.insertBefore(button,document.querySelector(".nav-cta"));
    button.addEventListener("click",()=>{
      const target=document.documentElement.lang==="en"?"ar":"en";
      try{localStorage.setItem("esotica-language",target)}catch{}
      if(target==="en"&&!isEnglishRoute){location.assign(`${normalizedPath==="/"?"/en":`/en${normalizedPath}`}${location.search}${location.hash}`);return}
      if(target==="ar"&&isEnglishRoute){location.assign(`${normalizedPath}${location.search}${location.hash}`);return}
      translatePage(target);
    });
  }
  translatePage(preferredLanguage());
}
function formatPublicPhone(value){
  const digits=String(value||"").replace(/\D/g,"");
  const dialDigits=digits.startsWith("0")?`20${digits.slice(1)}`:digits;
  const localDigits=dialDigits.startsWith("20")?`0${dialDigits.slice(2)}`:digits;
  const display=/^01\d{9}$/.test(localDigits)?`${localDigits.slice(0,3)} ${localDigits.slice(3,7)} ${localDigits.slice(7)}`:String(value||"").trim();
  return {dial:dialDigits?`+${dialDigits}`:"",display};
}
let activeContactSettings={};
function applyContactDetails(settings={}){
  activeContactSettings={...activeContactSettings,...settings};
  settings=activeContactSettings;
  const phone=formatPublicPhone(settings.contact_phone||ESOTICA_CONTACT_DEFAULTS.phone);
  const whatsappRaw=String(settings.whatsapp_number||ESOTICA_CONTACT_DEFAULTS.whatsapp).replace(/\D/g,"");
  const whatsapp=whatsappRaw.startsWith("0")?`20${whatsappRaw.slice(1)}`:whatsappRaw;
  window.esoticaPublicWhatsAppNumber=whatsapp;
  const facebook=settings.facebook_url||ESOTICA_CONTACT_DEFAULTS.facebook;
  const instagram=settings.instagram_url||ESOTICA_CONTACT_DEFAULTS.instagram;
  const email=settings.contact_email||ESOTICA_CONTACT_DEFAULTS.email;
  const whatsappPagesAr={home:"الصفحة الرئيسية",services:"الخدمات",booking:"حجز الصيانة",parts:"قطع الغيار",branches:"الفروع",offers:"العروض والأحداث",contact:"تواصل معنا","warranty-insurance":"الضمان والتأمين",about:"من نحن","range-rover-land-rover-service":"صيانة رينج روفر ولاند روفر","jaguar-service":"صيانة جاكوار","luxury-car-service":"صيانة السيارات الفاخرة","bmw-service":"صيانة بي إم دبليو","mercedes-service":"صيانة مرسيدس","porsche-service":"صيانة بورشه","bentley-service":"صيانة بنتلي","ferrari-service":"صيانة فيراري","lamborghini-service":"صيانة لامبورجيني","aston-martin-service":"صيانة أستون مارتن","maserati-service":"صيانة مازيراتي","mclaren-service":"صيانة مكلارين","rolls-royce-service":"صيانة رولز رويس","corvette-service":"صيانة كورفيت"};
  const whatsappPagesEn={home:"Home",services:"Services",booking:"Service Booking",parts:"Spare Parts",branches:"Locations",offers:"Offers & Events",contact:"Contact Us","warranty-insurance":"Warranty & Insurance",about:"About Us","range-rover-land-rover-service":"Range Rover & Land Rover Service","jaguar-service":"Jaguar Service","luxury-car-service":"Luxury Car Service","bmw-service":"BMW Service","mercedes-service":"Mercedes-Benz Service","porsche-service":"Porsche Service","bentley-service":"Bentley Service","ferrari-service":"Ferrari Service","lamborghini-service":"Lamborghini Service","aston-martin-service":"Aston Martin Service","maserati-service":"Maserati Service","mclaren-service":"McLaren Service","rolls-royce-service":"Rolls-Royce Service","corvette-service":"Corvette Service"};
  const whatsappText=isArabic()
    ?`مرحبًا فريق Esotica Auto،\nأرغب في الاستفسار عن خدماتكم.\n\nالاسم: \nالسيارة / الموديل: \nتفاصيل الاستفسار: \n\n—\nتم التواصل من خلال موقع Esotica Auto | ${whatsappPagesAr[pageName]||pageName}`
    :`Hello Esotica Auto team,\nI would like to enquire about your services.\n\nName: \nVehicle / model: \nEnquiry details: \n\n—\nSent from the Esotica Auto website | ${whatsappPagesEn[pageName]||pageName}`;
  const campaignSource=window.esoticaCampaign?.getWhatsappSource?.()||"";
  const messageWithSource=campaignSource?`${whatsappText}\n${isArabic()?"مصدر التواصل":"Contact source"}: ${campaignSource}`:whatsappText;
  const whatsappUrl=whatsapp?`https://wa.me/${whatsapp}?text=${encodeURIComponent(messageWithSource)}`:"";

  const footer=document.querySelector(".site-footer");
  if(footer){
    const quick=footer.querySelector(".footer-col");
    if(quick){
      const quickLinks=[["/warranty-insurance","الضمان والتأمين"],["/branches","فروعنا"],["/about","من نحن"],["/privacy","سياسة الخصوصية"]];
      for(const [href,label] of quickLinks){
        const exists=[...quick.querySelectorAll("a[href]")].some(anchor=>{try{return (new URL(anchor.href,location.origin).pathname.replace(/^\/en(?=\/|$)/,"")||"/")===href}catch{return false}});
        if(!exists)quick.insertAdjacentHTML("beforeend",`<a href="${href}">${isArabic()?label:(EN[label]||label)}</a>`);
      }
    }
    const initialCols=[...footer.querySelectorAll(".footer-col")];
    const branchCol=initialCols.find((col,index)=>index>0&&col.querySelector('a[href="/branches"]'));
    if(branchCol)branchCol.remove();

    const cols=[...footer.querySelectorAll(".footer-col")];
    const contact=cols[cols.length-1];
    if(contact){
      let links=contact.querySelector(".footer-live-links");
      if(!links){links=document.createElement("div");links.className="footer-live-links";const btn=contact.querySelector(".footer-contact-btn");contact.insertBefore(links,btn||null)}
      const socialLinks=[
        whatsapp?`<a class="footer-social-icon whatsapp-icon" target="_blank" rel="noreferrer" href="${escHtml(whatsappUrl)}" aria-label="WhatsApp" title="WhatsApp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 3.5A11.8 11.8 0 0 0 12.1 0C5.6 0 .3 5.3.3 11.8c0 2.1.5 4.1 1.6 5.9L0 24l6.5-1.7c1.7.9 3.6 1.4 5.6 1.4 6.5 0 11.8-5.3 11.8-11.8 0-3.2-1.2-6.1-3.4-8.4Z"/></svg></a>`:"",
        instagram?`<a class="footer-social-icon instagram-icon" target="_blank" rel="noreferrer" href="${escHtml(instagram)}" aria-label="Instagram" title="Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"></rect><circle cx="12" cy="12" r="4"></circle><circle class="social-dot" cx="17.4" cy="6.6" r="1"></circle></svg></a>`:"",
        facebook?`<a class="footer-social-icon facebook-icon" target="_blank" rel="noreferrer" href="${escHtml(facebook)}" aria-label="Facebook" title="Facebook"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.2 8.2V6.5c0-.8.5-1 1-1h2.6V2.1L14.4 2C11 2 9.8 4 9.8 6.2v2H7v4h2.8V22h4.4v-9.8h3.3l.5-4h-3.8Z"/></svg></a>`:""
      ].join("");
      links.innerHTML=
        (phone.dial?`<a class="footer-phone" dir="ltr" href="tel:${phone.dial}">${escHtml(phone.display)}</a>`:"")+
        (email?`<a class="footer-email" dir="ltr" href="mailto:${escHtml(email)}">${escHtml(email)}</a>`:"")+
        (socialLinks?`<div class="footer-social-icons">${socialLinks}</div>`:"");
    }
  }
  if(whatsapp){
    let a=document.querySelector(".whatsapp-float");
    if(!a){a=document.createElement("a");a.className="whatsapp-float";a.target="_blank";a.rel="noreferrer";a.setAttribute("aria-label","WhatsApp");document.body.appendChild(a)}
    a.innerHTML='<span class="wa-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 3.5A11.8 11.8 0 0 0 12.1 0C5.6 0 .3 5.3.3 11.8c0 2.1.5 4.1 1.6 5.9L0 24l6.5-1.7c1.7.9 3.6 1.4 5.6 1.4 6.5 0 11.8-5.3 11.8-11.8 0-3.2-1.2-6.1-3.4-8.4Z"/></svg></span><span>WhatsApp</span>';
    a.href=whatsappUrl;
  }
  window.esoticaBooking?.refreshWhatsApp?.(whatsapp);
}

let publicEvents=[];
let publicOffers=[];
const EVENT_STATUS_LABELS={
  available:{ar:"متاح الآن",en:"Available Now"},
  unavailable:{ar:"غير متاح حاليًا",en:"Currently Unavailable"},
  coming:{ar:"قريبًا",en:"Coming Soon"}
};
function eventDate(value,lang){
  if(!value)return "";
  const date=new Date(value+"T12:00:00");
  if(Number.isNaN(date.getTime()))return escHtml(value);
  return date.toLocaleDateString(lang==="ar"?"ar-EG":"en-GB",{day:"numeric",month:"long",year:"numeric"});
}
function safePublicLink(value,fallback="/contact"){
  const link=String(value||fallback).trim();
  try{
    const url=new URL(link,location.origin);
    if(url.origin===location.origin)return `${url.pathname}${url.search}${url.hash}`;
    if(url.protocol==="https:")return url.href;
  }catch{}
  return fallback;
}
function safeEventLink(value){
  return safePublicLink(value,"/contact");
}
function publicEventImage(item={}){
  if(item.image_media_id==="builtin:towing-service")return "/site/towing-service-event.webp?v=20261001-1";
  if(item.image_media_id)return `/api/media/${encodeURIComponent(item.image_media_id)}`;
  const title=`${item.title_ar||""} ${item.title_en||""}`.toLowerCase();
  return title.includes("mobile")||title.includes("موبايل")||title.includes("متنقلة")?"/site/mobile-service-event.jpeg?v=20260930-1":"";
}
function publicEventFallback(item={}){
  const title=`${item.title_ar||""} ${item.title_en||""}`.toLowerCase();
  return title.includes("mobile")||title.includes("موبايل")||title.includes("متنقلة")?"/site/mobile-service-event.jpeg?v=20260930-1":"";
}
function activatePublicEventImageFallbacks(container){
  container?.querySelectorAll("img[data-event-fallback]").forEach(image=>{
    const fallback=image.dataset.eventFallback;
    const recover=()=>{if(!fallback||image.src.includes("mobile-service-event.jpeg"))return;image.removeAttribute("data-event-fallback");image.src=fallback};
    image.addEventListener("error",recover,{once:true});
    if(image.complete&&!image.naturalWidth)recover();
  });
}
function renderEvents(items,lang){
  const grid=document.querySelector("#eventsGrid");if(!grid)return;
  const activeLang=lang||document.documentElement.lang||"en";
  if(!Array.isArray(items)||!items.length){
    grid.innerHTML=`<div class="empty-offers"><p class="eyebrow">ESOTICA EVENTS</p><h2>${activeLang==="ar"?"لا توجد أحداث منشورة حاليًا":"No events are currently published"}</h2><p>${activeLang==="ar"?"ستظهر هنا الخدمات المتنقلة والأحداث الموسمية فور الإعلان عنها.":"Mobile services and seasonal events will appear here as soon as they are announced."}</p><a class="btn btn-outline" href="/contact">${activeLang==="ar"?"تواصل معنا":"Contact Us"}</a></div>`;
    localizeInternalLinks(activeLang);
    return;
  }
  grid.innerHTML=items.map(x=>{
    const status=EVENT_STATUS_LABELS[x.availability]||EVENT_STATUS_LABELS.available;
    const title=activeLang==="ar"?(x.title_ar||x.title_en):(x.title_en||x.title_ar);
    const description=activeLang==="ar"?(x.description_ar||x.description_en):(x.description_en||x.description_ar);
    const location=activeLang==="ar"?(x.location_ar||x.location_en):(x.location_en||x.location_ar);
    const buttonText=activeLang==="ar"?(x.button_text_ar||"اعرف التفاصيل"):(x.button_text_en||"View Details");
    const dateParts=[];
    if(x.start_date)dateParts.push(`${activeLang==="ar"?"من":"From"} ${eventDate(x.start_date,activeLang)}`);
    if(x.end_date)dateParts.push(`${activeLang==="ar"?"إلى":"To"} ${eventDate(x.end_date,activeLang)}`);
    const unavailable=x.availability==="unavailable";
    const imageUrl=publicEventImage(x);
    const fallbackImage=publicEventFallback(x);
    return `<article class="event-card">
      ${imageUrl?`<div class="event-image"><img src="${imageUrl}" ${fallbackImage&&imageUrl!==fallbackImage?`data-event-fallback="${fallbackImage}"`:""} alt="${escHtml(title)}" loading="lazy"></div>`:""}
      <div class="event-content">
        <div class="event-card-top"><p class="eyebrow">ESOTICA EVENT</p><span class="event-status is-${escHtml(x.availability||"available")}">${escHtml(status[activeLang]||status.en)}</span></div>
        <h2>${escHtml(title)}</h2>
        ${description?`<p>${escHtml(description)}</p>`:""}
        ${location?`<div class="event-meta"><span aria-hidden="true">⌖</span><span>${escHtml(location)}</span></div>`:""}
        ${dateParts.length?`<div class="event-dates">${dateParts.map(part=>`<span>${part}</span>`).join("")}</div>`:""}
        ${unavailable?`<span class="btn btn-outline event-cta-disabled" aria-disabled="true">${escHtml(status[activeLang]||status.en)}</span>`:`<a class="btn btn-gold" href="${escHtml(trackedInternalLink(safeEventLink(x.button_link),"event",title,x.id))}">${escHtml(buttonText)}</a>`}
      </div>
    </article>`;
  }).join("");
  activatePublicEventImageFallbacks(grid);
  localizeInternalLinks(activeLang);
}
async function loadEvents(){
  const grid=document.querySelector("#eventsGrid");if(!grid)return;
  try{
    const response=await fetch("/api/events",{cache:"no-store"});
    const data=await response.json();
    if(!response.ok||!Array.isArray(data.events))throw new Error(data.error||"events unavailable");
    publicEvents=data.events;
    renderEvents(publicEvents,document.documentElement.lang||"en");
  }catch(error){console.warn("Events unavailable",error)}
}
function enableTabKeyboard(tabs,activate,nameFor){
  tabs.forEach((tab,index)=>tab.addEventListener("keydown",event=>{
    if(!["ArrowLeft","ArrowRight","Home","End"].includes(event.key))return;
    event.preventDefault();
    const rtl=document.documentElement.dir==="rtl";
    let nextIndex=index;
    if(event.key==="Home")nextIndex=0;
    else if(event.key==="End")nextIndex=tabs.length-1;
    else if(event.key==="ArrowRight")nextIndex=(index+(rtl?-1:1)+tabs.length)%tabs.length;
    else nextIndex=(index+(rtl?1:-1)+tabs.length)%tabs.length;
    const next=tabs[nextIndex];activate(nameFor(next));next.focus();
  }));
}
function initOffersTabs(){
  const tabs=[...document.querySelectorAll("[data-offers-tab]")];
  const panels=[...document.querySelectorAll("[data-offers-panel]")];
  if(!tabs.length)return;
  const activate=name=>{
    tabs.forEach(tab=>{
      const active=tab.dataset.offersTab===name;
      tab.classList.toggle("is-active",active);
      tab.setAttribute("aria-selected",String(active));
      tab.tabIndex=active?0:-1;
    });
    panels.forEach(panel=>{
      const active=panel.dataset.offersPanel===name;
      panel.classList.toggle("is-active",active);
      panel.hidden=!active;
    });
    if(name==="events")history.replaceState(null,"","#events");
    else if(location.hash==="#events")history.replaceState(null,"",location.pathname+location.search);
  };
  tabs.forEach((tab,index)=>{
    tab.id=tab.id||`offersTab${index+1}`;
    document.querySelector(`[data-offers-panel="${tab.dataset.offersTab}"]`)?.setAttribute("aria-labelledby",tab.id);
    tab.addEventListener("click",()=>activate(tab.dataset.offersTab));
  });
  enableTabKeyboard(tabs,activate,tab=>tab.dataset.offersTab);
  activate(location.hash==="#events"?"events":"offers");
}

async function loadOffers(){
  const grid=document.querySelector("#offersGrid");if(!grid)return;
  try{
    const r=await fetch("/api/offers",{cache:"no-store"}),j=await r.json();
    if(!r.ok||!Array.isArray(j.offers))return;
    publicOffers=j.offers;
    renderOffers(publicOffers,document.documentElement.lang||"en");
  }catch(e){console.warn("Offers unavailable",e)}
}
function renderOffers(items,lang){
  const grid=document.querySelector("#offersGrid");if(!grid||!Array.isArray(items)||!items.length)return;
  const ar=lang==="ar";
  grid.innerHTML=items.map(x=>{const title=ar?(x.title||x.title_en):(x.title_en||x.title),description=ar?(x.description||x.description_en):(x.description_en||x.description),button=ar?(x.button_text||"احجز الآن"):(x.button_text_en||"Book Now"),image=x.image_media_id==="builtin:jlr-cashback-50"?"/site/offer-cashback-jlr-v2.webp?v=20261001-1":(x.image_media_id?`/api/media/${encodeURIComponent(x.image_media_id)}`:"");return `<article class="offer-card">
      ${image?`<div class="offer-image"><img src="${image}" alt="${escHtml(title)}" loading="lazy"></div>`:""}
      <div class="offer-content">
        <p class="eyebrow">ESOTICA OFFER</p>
        <h2>${escHtml(title)}</h2>
        <p>${escHtml(description||"")}</p>
        ${x.end_date?`<div class="offer-dates">${ar?"متاح حتى":"Available until"} ${escHtml(x.end_date)}</div>`:""}
        <a class="btn btn-gold" href="${escHtml(trackedInternalLink(safePublicLink(x.button_link,"/booking"),"offer",title,x.id))}">${escHtml(button)}</a>
      </div>
    </article>`}).join("");
  localizeInternalLinks(lang);
}

function initWarrantyTabs(){
  const tabs=[...document.querySelectorAll("[data-warranty-tab]")];
  const panels=[...document.querySelectorAll("[data-warranty-panel]")];
  if(!tabs.length)return;
  const activate=name=>{
    tabs.forEach(tab=>{
      const active=tab.dataset.warrantyTab===name;
      tab.classList.toggle("is-active",active);
      tab.setAttribute("aria-selected",String(active));
      tab.tabIndex=active?0:-1;
    });
    panels.forEach(panel=>{
      const active=panel.dataset.warrantyPanel===name;
      panel.classList.toggle("is-active",active);
      panel.hidden=!active;
    });
    if(name==="insurance")history.replaceState(null,"","#insurance");
    else if(location.hash==="#insurance")history.replaceState(null,"",location.pathname+location.search);
  };
  tabs.forEach((tab,index)=>{
    tab.id=tab.id||`warrantyTab${index+1}`;
    document.querySelector(`[data-warranty-panel="${tab.dataset.warrantyTab}"]`)?.setAttribute("aria-labelledby",tab.id);
    tab.addEventListener("click",()=>activate(tab.dataset.warrantyTab));
  });
  enableTabKeyboard(tabs,activate,tab=>tab.dataset.warrantyTab);
  activate(location.hash==="#insurance"?"insurance":"warranty");
}

applyContactDetails({});
initLeadAttribution();
initOffersTabs();
initWarrantyTabs();
initLanguage();
void loadSiteContent().finally(()=>translatePage(document.documentElement.lang==="ar"?"ar":"en"));
void loadOffers();
void loadEvents();
