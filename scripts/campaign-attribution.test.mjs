import assert from "node:assert/strict";
import fs from "node:fs/promises";
import vm from "node:vm";
import test from "node:test";

const source=await fs.readFile(new URL("../marketing.js",import.meta.url),"utf8");
const storageKey="esotica-campaign-v1",sessionMs=30*60*1000;
const start=Date.UTC(2026,10,23,10);

function fixture({url="https://esoticaegypt.com/booking",referrer="",storage=new Map(),now=start,denied=false,gpc=false,dnt=""}={}){
  const requests=[],listeners=new Map(),timers=[],location=new URL(url);
  const navigator={globalPrivacyControl:gpc,doNotTrack:dnt};
  function listen(target,type,callback,options={}){
    const callbacks=target.get(type)||[];callbacks.push({callback,once:options.once});target.set(type,callbacks);
  }
  function emit(target,type,value={}){
    for(const entry of [...(target.get(type)||[])]){
      if(entry.once)target.set(type,target.get(type).filter(item=>item!==entry));
      entry.callback(value);
    }
  }
  const forms=["bookingForm","partsForm","contactForm"].map(id=>({id,elements:{},listeners:new Map(),
    appendChild(input){this.elements[input.name]=input},
    addEventListener(type,callback,options){listen(this.listeners,type,callback,options)},
    reset(){for(const input of Object.values(this.elements))input.value=input.defaultValue},
    hiddenFields(){return Object.fromEntries(Object.entries(this.elements).filter(([,input])=>input.type==="hidden").map(([key,input])=>[key,input.value]))}
  }));
  forms[0].elements.name={type:"text",value:"Private customer",defaultValue:""};
  forms[0].elements.phone={type:"tel",value:"01110444528",defaultValue:""};
  forms[0].elements.details={type:"text",value:"Private service details",defaultValue:""};
  let nextId=0;
  const window={setTimeout(callback){timers.push(callback);return timers.length}};
  const document={referrer,querySelectorAll:()=>forms,createElement:()=>({}),addEventListener(type,callback,options){listen(listeners,type,callback,options)}};
  const sessionStorage={
    getItem(key){if(denied)throw Error("Storage denied");return storage.get(key)||null},
    setItem(key,value){if(denied)throw Error("Storage denied");storage.set(key,value)},
    removeItem(key){if(denied)throw Error("Storage denied");storage.delete(key)}
  };
  vm.runInNewContext(source,{window,document,location,navigator,sessionStorage,URL,URLSearchParams,
    Date:class extends Date{static now(){return now}},crypto:{randomUUID:()=>`00000000-0000-4000-8000-${String(++nextId).padStart(12,"0")}`},
    fetch:async(path,options)=>{requests.push({path,payload:JSON.parse(options.body)});return {ok:true}}
  });
  return {window,document,navigator,forms,requests,storage,
    fields:()=>JSON.parse(JSON.stringify(window.esoticaCampaign.getFields())),
    whatsapp:()=>window.esoticaCampaign.getWhatsappSource(),
    pageView(){emit(listeners,"esotica:visitor-ready");for(const callback of timers.splice(0))callback()},
    focusForm(index=0){emit(forms[index].listeners,"focusin")},
    click(href){emit(listeners,"click",{target:{closest:()=>({href})}})}
  };
}
function taggedUrl(values={}){
  return `https://esoticaegypt.com/booking?${new URLSearchParams({service:"mobile-service",utm_source:"facebook",utm_medium:"organic_social",utm_campaign:"mobile-service-winter-2026",utm_content:"jaguar-villa-v1",post_name:"mobile-service-villa-fb",...values})}`;
}

test("campaign context follows direct/internal navigation and refreshes its inactivity window",()=>{
  const first=fixture({url:taggedUrl(),referrer:"https://l.facebook.com/l.php?private=ignored"});
  const expected=first.fields();
  const second=fixture({url:"https://esoticaegypt.com/services",referrer:"https://esoticaegypt.com/booking",storage:first.storage,now:start+20*60*1000});
  assert.deepEqual(second.fields(),expected);
  const third=fixture({url:"https://esoticaegypt.com/en/booking",storage:first.storage,now:start+40*60*1000});
  assert.deepEqual(third.fields(),expected);
  assert.equal(third.fields().campaignStatus,"tagged");
});

test("platform aliases normalize and exact social referrers remain distinct",()=>{
  for(const [value,expected] of [["FB","facebook"],["facebook","facebook"],["IG","instagram"],["Instagram","instagram"]]){
    assert.equal(fixture({url:taggedUrl({utm_source:value})}).fields().campaignSource,expected);
  }
  for(const [referrer,expected] of [["https://facebook.com/page","facebook"],["https://l.facebook.com/redirect","facebook"],["https://lm.facebook.com/","facebook"],["https://l.instagram.com/","instagram"],["https://www.instagram.com/esoticaauto/","instagram"],["https://www.google.com/search?q=private","search"],["https://bing.com/search","search"],["https://example.org/article","referral"]]){
    const fields=fixture({referrer}).fields();
    assert.equal(fields.campaignSource,expected,referrer);
    assert.equal(fields.campaignStatus,"referrer",referrer);
  }
  assert.equal(fixture({referrer:"https://facebook.com.evil.test/"}).fields().campaignSource,"referral");
  for(const value of ["constructor","__proto__"]){
    const f=fixture({url:taggedUrl({utm_source:value})});
    assert.equal(f.fields().campaignSource,value);assert.match(f.whatsapp(),new RegExp(value));
  }
});

test("new safe tags without utm_source replace an older campaign rather than disappearing",()=>{
  const first=fixture({url:taggedUrl()});
  const second=fixture({url:"https://esoticaegypt.com/booking?post_name=instagram-bio&post_id=1448848746835754",referrer:"https://l.instagram.com/",storage:first.storage,now:start+1000});
  const fields=second.fields();
  assert.equal(fields.campaignSource,"instagram");assert.equal(fields.campaignStatus,"tagged");
  assert.equal(fields.postName,"instagram-bio");assert.equal(fields.postId,"1448848746835754");
  assert.equal(fields.campaignName,"");assert.equal(fields.campaignContent,"");
  assert.match(second.whatsapp(),/Instagram \| instagram-bio \| 1448848746835754/);
});

test("public object IDs retain exact digits separately from privacy-filtered labels",()=>{
  const params={campaign_id:"00123456789012345678901234567890",utm_id:"999",adset_id:"12345678901234567890123456789012",ad_id:"1448848746835754",post_id:"1122334455667788",ad_name:"Mobile service ad",adset_name:"Cairo Giza",post_name:"Villa reel"};
  const f=fixture({url:taggedUrl(params)}),fields=f.fields();
  assert.equal(fields.campaignId,params.campaign_id);assert.equal(fields.adsetId,params.adset_id);
  assert.equal(fields.adId,params.ad_id);assert.equal(fields.postId,params.post_id);
  assert.equal(fields.adName,params.ad_name);assert.equal(fields.adsetName,params.adset_name);
  assert.equal(fixture({url:taggedUrl({campaign_id:"",utm_id:"0012345678901234"})}).fields().campaignId,"0012345678901234");
  assert.equal(fixture({url:taggedUrl({ad_id:"1"})}).fields().adId,"1");
  for(const invalid of ["123456789012345678901234567890123","1e15","+123","12.3","١٢٣","<123>"]){
    assert.equal(fixture({url:taggedUrl({ad_id:invalid})}).fields().adId,"",invalid);
  }
});

test("unresolved macros and unsafe labels never become stored campaign metadata",()=>{
  const f=fixture({url:taggedUrl({utm_source:"{{site_source_name}}",utm_campaign:"{{campaign.name}}",utm_content:"Contact 01110444528",ad_id:"{{ad.id}}",ad_name:"<script>alert(1)</script>",adset_name:"person@example.com",post_name:"https://example.com/private"})});
  const fields=f.fields();
  for(const key of ["campaignSource","campaignName","campaignContent","adId","adName","adsetName","postName"]){assert.equal(fields[key],key==="campaignSource"?"direct":"",key)}
  const invalidOnly=fixture({url:"https://esoticaegypt.com/booking?utm_source=%7B%7Bsite_source_name%7D%7D&ad_id=%7B%7Bad.id%7D%7D"});
  assert.equal(invalidOnly.fields().campaignStatus,"unavailable");
  assert.equal(invalidOnly.fields().campaignSource,"");assert.equal(invalidOnly.whatsapp(),"");
  const saved=JSON.stringify([...f.storage.values()]);
  for(const unsafe of ["{{","01110444528","<script>","person@example.com","https://example.com/private"]){assert.ok(!saved.includes(unsafe),unsafe)}
  for(const phone of ["011 1044 4528","010-1234-5678","٠١١١٠٤٤٤٥٢٨","۰۱۱ ۱۰۴۴ ۴۵۲۸"]){
    assert.equal(fixture({url:taggedUrl({ad_name:`Contact ${phone}`})}).fields().adName,"",phone);
  }
});

test("events, hidden inputs and the public snapshot agree without customer or click data",()=>{
  const f=fixture({url:taggedUrl({post_id:"1234567890123456",fbclid:"PRIVATE_FB_CLICK",gclid:"PRIVATE_GOOGLE_CLICK",phone:"01110444528",email:"person@example.com"}),referrer:"https://l.facebook.com/redirect?fbclid=PRIVATE_REFERRER_CLICK"});
  const expected=f.fields();
  for(const form of f.forms)assert.deepEqual(form.hiddenFields(),expected);
  f.pageView();f.focusForm();f.focusForm();f.click("https://wa.me/201110444528?text=Private%20customer");
  assert.deepEqual(f.requests.map(request=>request.payload.type),["page_view","form_start","whatsapp_click"]);
  for(const request of f.requests){for(const [key,value] of Object.entries(expected))assert.equal(request.payload[key],value,key)}
  f.forms[0].reset();assert.deepEqual(f.forms[0].hiddenFields(),expected);assert.deepEqual(f.fields(),expected);
  const mutable=f.window.esoticaCampaign.getFields();mutable.campaignSource="changed";
  assert.equal(f.fields().campaignSource,"facebook");
  const captured=JSON.stringify({fields:f.fields(),events:f.requests,storage:[...f.storage.values()],whatsapp:f.whatsapp()});
  for(const privateValue of ["Private customer","Private service details","01110444528","person@example.com","PRIVATE_FB_CLICK","PRIVATE_GOOGLE_CLICK","PRIVATE_REFERRER_CLICK","?service="]){assert.ok(!captured.includes(privateValue),privateValue)}
  assert.equal(expected.campaignReferrer,"l.facebook.com");assert.equal(expected.campaignLanding,"/booking");
});

test("GPC and DNT expose only disabled status and send no analytics",()=>{
  for(const optOut of [{gpc:true},{dnt:"1"}]){
    const storage=new Map([[storageKey,JSON.stringify({source:"facebook",name:"Prior campaign",updatedAt:start-1000})]]);
    const f=fixture({url:taggedUrl({ad_id:"1234567890123456"}),referrer:"https://facebook.com/",storage,...optOut});
    const fields=f.fields();assert.equal(fields.campaignStatus,"disabled");
    for(const [key,value] of Object.entries(fields))if(key!=="campaignStatus")assert.equal(value,"",key);
    for(const form of f.forms)assert.deepEqual(form.hiddenFields(),fields);
    f.pageView();f.focusForm();f.click("https://wa.me/201110444528");
    assert.equal(f.requests.length,0);assert.equal(f.whatsapp(),"");assert.equal(storage.has(storageKey),false);
  }
});

test("a privacy preference enabled after initialization clears the submitted snapshot",()=>{
  const f=fixture({url:taggedUrl()});
  f.navigator.globalPrivacyControl=true;
  f.click("https://wa.me/201110444528");
  assert.equal(f.requests.length,0);assert.equal(f.fields().campaignStatus,"disabled");
  assert.equal(f.forms[0].hiddenFields().campaignSource,"");assert.equal(f.storage.has(storageKey),false);
});

test("expired sessions are not reused and direct visits remain explicitly direct",()=>{
  const first=fixture({url:taggedUrl()});
  const next=fixture({storage:first.storage,now:start+sessionMs});
  const fields=next.fields();
  assert.equal(fields.campaignStatus,"direct");assert.equal(fields.campaignSource,"direct");
  assert.equal(fields.campaignName,"");assert.equal(fields.postName,"");assert.equal(fields.campaignLanding,"/booking");
});

test("blocked storage preserves attribution on the current page",()=>{
  const f=fixture({url:taggedUrl({ad_id:"1234567890123456"}),denied:true});
  const fields=f.fields();assert.equal(fields.campaignSource,"facebook");assert.equal(fields.adId,"1234567890123456");
  assert.equal(fields.campaignStatus,"tagged");assert.deepEqual(f.forms[0].hiddenFields(),fields);
  f.pageView();assert.equal(f.requests.length,1);assert.equal(f.requests[0].payload.adId,fields.adId);
});

test("an external referral is a new non-direct context while internal navigation is not",()=>{
  const first=fixture({url:taggedUrl()});
  const next=fixture({storage:first.storage,referrer:"https://www.google.com/search?q=unrecorded",now:start+1000});
  assert.equal(next.fields().campaignSource,"search");assert.equal(next.fields().campaignStatus,"referrer");
  assert.equal(next.fields().campaignName,"");assert.equal(next.fields().adId,"");
});
