/* Campaign context for the current visit. Only safe labels and explicitly
   supplied public content/ad object IDs are kept; never customer fields,
   full URLs, fbclid, gclid or other click identifiers. */
(()=>{
  if(/^\/(?:admin|customer-preview)(?:\/|$)/.test(location.pathname))return;
  const storageKey="esotica-campaign-v1",sessionMs=30*60*1000;
  const forms=document.querySelectorAll("#bookingForm,#partsForm,#contactForm");
  const optedOut=()=>navigator.globalPrivacyControl===true||navigator.doNotTrack==="1";
  const label=value=>{
    const text=String(value||"").trim();
    const digits=text.replace(/[٠-٩]/g,char=>String(char.charCodeAt(0)-0x660)).replace(/[۰-۹]/g,char=>String(char.charCodeAt(0)-0x6f0));
    return text.length<=100&&/^[\p{L}\p{N} _.()/-]*$/u.test(text)&&!/[0-9](?:[\s()./-]*[0-9]){9,}/.test(digits)?text:"";
  };
  const objectId=value=>/^\d{1,32}$/.test(String(value||"").trim())?String(value).trim():"";
  const sourceLabel=value=>{
    const source=label(value).toLowerCase();
    return source==="fb"?"facebook":source==="ig"?"instagram":source;
  };
  const referrerLabel=value=>{
    const host=label(value).toLowerCase();
    return /^[a-z0-9-]+(?:\.[a-z0-9-]+)*$/.test(host)?host:"";
  };
  const pagePath=value=>{
    try{const url=new URL(value,location.origin);return url.origin===location.origin?url.pathname.slice(0,160):""}catch{return ""}
  };
  const platform=host=>/(^|\.)facebook\.com$/.test(host)?"facebook":/(^|\.)instagram\.com$/.test(host)?"instagram":
    /^(?:www\.)?(?:google\.[a-z.]+|bing\.com|search\.yahoo\.com)$/.test(host)?"search":
    /(^|\.)(t\.co|linkedin\.com)$/.test(host)?"social":host?"referral":"direct";
  const defaultMedium=source=>source==="search"?"organic":["facebook","instagram","social"].includes(source)?"social":source;
  const emptyFields=status=>({campaignSource:"",campaignMedium:"",campaignName:"",campaignContent:"",campaignTerm:"",
    campaignLanding:"",campaignReferrer:"",campaignId:"",adsetId:"",adId:"",adName:"",adsetName:"",postId:"",postName:"",campaignStatus:status});
  const aliases={source:["utm_source"],medium:["utm_medium"],name:["utm_campaign"],content:["utm_content"],term:["utm_term"],
    campaignId:["campaign_id","utm_id"],adsetId:["adset_id"],adId:["ad_id"],adName:["ad_name"],adsetName:["adset_name"],postId:["post_id"],postName:["post_name"]};
  const idKeys=new Set(["campaignId","adsetId","adId","postId"]);
  function sanitizeStored(value,now){
    if(!value||typeof value!=="object"||Array.isArray(value))return null;
    const updatedAt=Number(value.updatedAt);
    if(!Number.isFinite(updatedAt)||updatedAt>now||now-updatedAt>=sessionMs)return null;
    const clean={};
    for(const key of Object.keys(aliases))clean[key]=idKeys.has(key)?objectId(value[key]):key==="source"?sourceLabel(value[key]):label(value[key]);
    clean.referrer=referrerLabel(value.referrer);clean.landing=pagePath(value.landing)||location.pathname.slice(0,160);
    if(clean.source==="social"&&["facebook","instagram"].includes(platform(clean.referrer)))clean.source=platform(clean.referrer);
    const hasLabels=Object.keys(aliases).some(key=>!["source","medium"].includes(key)&&clean[key]);
    clean.status=["tagged","referrer","direct","unavailable"].includes(value.status)?value.status:
      hasLabels||(clean.source&&!['direct','search','social','referral'].includes(clean.source)&&!clean.referrer)?"tagged":clean.referrer?"referrer":"direct";
    clean.source=clean.source||(clean.status==="unavailable"?"":"direct");
    clean.updatedAt=now;
    return clean;
  }
  function capture(){
    if(optedOut()){
      try{sessionStorage.removeItem(storageKey)}catch{}
      return emptyFields("disabled");
    }
    const now=Date.now(),params=new URLSearchParams(location.search);
    let stored=null;
    try{stored=sanitizeStored(JSON.parse(sessionStorage.getItem(storageKey)||"null"),now)}catch{}
    const tags={};let supplied=false;
    for(const [key,names] of Object.entries(aliases)){
      tags[key]="";
      for(const name of names){
        const raw=params.get(name);if(raw&&raw.trim())supplied=true;
        const safe=idKeys.has(key)?objectId(raw):key==="source"?sourceLabel(raw):label(raw);
        if(safe){tags[key]=safe;break}
      }
    }
    let referrer="",invalidReferrer=false;
    try{
      if(document.referrer){
        const url=new URL(document.referrer);
        if(!["http:","https:"].includes(url.protocol))invalidReferrer=true;
        else if(url.hostname!==location.hostname){referrer=referrerLabel(url.hostname);invalidReferrer=!referrer}
      }
    }catch{invalidReferrer=true}
    const tagged=Object.values(tags).some(Boolean),inferred=platform(referrer);
    // A new safe tag set or an external referral replaces the prior context.
    // Direct/internal navigation only refreshes its 30-minute inactivity window.
    const campaign=tagged||referrer||!stored?{...tags,source:tags.source||inferred,
      medium:tags.medium||defaultMedium(tags.source||inferred),landing:location.pathname.slice(0,160),referrer,
      status:tagged?"tagged":referrer?"referrer":supplied||invalidReferrer?"unavailable":"direct",updatedAt:now}:stored;
    if(campaign.status==="unavailable"){campaign.source="";campaign.medium=""}
    try{sessionStorage.setItem(storageKey,JSON.stringify(campaign))}catch{}
    return {campaignSource:campaign.source,campaignMedium:campaign.medium,campaignName:campaign.name,campaignContent:campaign.content,
      campaignTerm:campaign.term,campaignLanding:campaign.landing,campaignReferrer:campaign.referrer,campaignId:campaign.campaignId,
      adsetId:campaign.adsetId,adId:campaign.adId,adName:campaign.adName,adsetName:campaign.adsetName,postId:campaign.postId,postName:campaign.postName,campaignStatus:campaign.status};
  }
  const initialFields=capture();
  function syncFields(fields){
    for(const form of forms){
      for(const [name,value] of Object.entries(fields)){
        let input=form.elements?.[name];
        if(!input){input=document.createElement("input");input.type="hidden";input.name=name;form.appendChild(input)}
        input.defaultValue=value;input.value=value;
      }
    }
  }
  function getFields(){
    const fields=optedOut()?emptyFields("disabled"):{...initialFields};
    if(fields.campaignStatus==="disabled"){try{sessionStorage.removeItem(storageKey)}catch{}}
    syncFields(fields);
    return {...fields};
  }
  window.esoticaCampaign={getFields,getWhatsappSource(){
    const fields=getFields();
    if(["disabled","unavailable"].includes(fields.campaignStatus))return "";
    const names={facebook:"Facebook",instagram:"Instagram",search:"Search",social:"Social",direct:"Website",referral:fields.campaignReferrer||"Referral"};
    const source=Object.prototype.hasOwnProperty.call(names,fields.campaignSource)?names[fields.campaignSource]:fields.campaignSource;
    const name=fields.adName||fields.postName||fields.campaignContent||fields.campaignName;
    const id=fields.adId||fields.postId||fields.campaignId;
    return [source.slice(0,40),name.slice(0,60),id].filter(Boolean).join(" | ");
  }};
  getFields();
  function event(type,form=""){
    const fields=getFields();if(fields.campaignStatus==="disabled")return;
    const payload={id:crypto.randomUUID(),type,form,page:location.pathname,...fields};
    void fetch("/api/analytics/event",{method:"POST",credentials:"same-origin",keepalive:true,
      headers:{"content-type":"application/json"},body:JSON.stringify(payload)}).catch(()=>{});
  }
  let pageRecorded=false;
  function pageView(){if(!pageRecorded){pageRecorded=true;event("page_view")}}
  // Reuse the existing visitor cookie after its first heartbeat response.
  document.addEventListener("esotica:visitor-ready",pageView,{once:true});
  window.setTimeout(pageView,2000);
  for(const form of forms){
    form.addEventListener("focusin",()=>event("form_start",form.id.replace("Form","")),{once:true});
  }
  document.addEventListener("click",e=>{
    const anchor=e.target.closest?.("a[href]");if(!anchor)return;
    let url;try{url=new URL(anchor.href,location.origin)}catch{return}
    if(url.protocol==="tel:")event("phone_click");
    else if(["wa.me","api.whatsapp.com","web.whatsapp.com"].includes(url.hostname))event("whatsapp_click");
    else if(url.origin===location.origin&&/^\/(?:en\/)?booking(?:\.html)?\/?$/.test(url.pathname))event("booking_click");
  });
})();
