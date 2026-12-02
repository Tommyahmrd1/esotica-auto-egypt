import assert from "node:assert/strict";
import test from "node:test";
import {fixture} from "./test-support.mjs";

const mobile={bookingMode:"mobile",name:"Private test customer",phone:"01012345678",carBrand:"jaguar",vehicleModel:"XF",year:"2024",region:"new-cairo"};
const center={bookingMode:"center",name:"Private test customer",phone:"01012345678",carBrand:"range-rover",vehicleModel:"Sport",year:"2024",branch:"فرع التجمع الخامس",serviceType:"diagnostics"};
const campaign={campaignSource:"fb",campaignMedium:"organic_social",campaignName:"Winter service",campaignContent:"villa-video",campaignId:"12345678901234567890",adsetId:"22345678901234567890",adId:"32345678901234567890",adName:"Jaguar villa",adsetName:"Cairo audience",postId:"42345678901234567890",postName:"Mobile service November",campaignStatus:"tagged",campaignLanding:"/booking",campaignReferrer:"www.facebook.com"};
const mailEnv={RESEND_API_KEY:"re_isolated_booking_test",LEAD_ALERT_FROM:"alerts@example.test",LEAD_ALERT_TO:"team@example.test"};
async function adminHeaders(f){
 f.env.ADMIN_PASSWORD="test-only-password";f.env.ADMIN_SESSION_SECRET="test-only-session";
 const response=await f.post("admin/login",{username:"admin",password:f.env.ADMIN_PASSWORD});
 assert.equal(response.status,200);
 return {cookie:response.headers.get("set-cookie").split(";")[0]};
}

test("mobile requests require vehicle details, need no fabricated branch or appointment and return a real reference",async t=>{
 const f=fixture(t),body={...mobile,...campaign,vehicleModel:"XF",branch:"فرع التجمع الخامس",serviceType:"maintenance"};
 const response=await f.post("booking",body);assert.equal(response.status,200);
 assert.equal((await response.json()).reference,"ES-B-1");
 const row=f.sqlite.prepare("SELECT * FROM bookings").get(),snapshot=JSON.parse(row.attribution_json);
 assert.equal(row.booking_mode,"mobile");assert.equal(row.car_brand,"jaguar");assert.equal(row.vehicle_model,"XF");assert.equal(row.car_model,"Jaguar XF");assert.equal(row.region,"new-cairo");
 assert.equal(row.branch,"");assert.equal(row.year,mobile.year);assert.equal(row.preferred_date,"");assert.equal(row.preferred_time,"");assert.equal(row.service_type,"mobile-service");
 assert.equal(snapshot.campaignSource,"facebook");assert.equal(snapshot.campaignMedium,"organic_social");assert.equal(snapshot.adId,campaign.adId);assert.equal(snapshot.postId,campaign.postId);
 assert.ok(!row.attribution_json.includes(mobile.name));assert.ok(!row.attribution_json.includes(mobile.phone));assert.ok(!Object.hasOwn(snapshot,"visitor"));
 const duplicate=await f.post("booking",body);assert.equal(duplicate.status,200);assert.equal((await duplicate.json()).reference,undefined);
 assert.equal(f.count("bookings"),1);assert.equal(f.count("lead_marketing"),1);
});

test("centre requests preserve the required vehicle, selected branch and service without requiring an appointment",async t=>{
 const f=fixture(t),response=await f.post("booking",center);assert.equal(response.status,200);
 const row=f.sqlite.prepare("SELECT * FROM bookings").get();assert.equal(row.booking_mode,"center");assert.equal(row.branch,center.branch);assert.equal(row.service_type,"diagnostics");assert.equal(row.region,"");assert.equal(row.car_model,"Range Rover Sport");assert.equal(row.vehicle_model,center.vehicleModel);assert.equal(row.year,center.year);assert.equal(row.preferred_date,"");
});

test("modern requests validate their mode, brand, area and supplied values without weakening legacy requirements",async t=>{
 for(const [override,code] of [[{bookingMode:""},"INVALID_BOOKING_MODE"],[{bookingMode:"unknown"},"INVALID_BOOKING_MODE"],[{carBrand:"__proto__"},"INVALID_CAR_BRAND"],[{region:"outside"},"INVALID_REGION"],[{year:"20241"},"INVALID_YEAR"],[{preferredTime:"09:00",preferredDate:"2099-01-20"},"INVALID_TIME"],[{preferredDate:"2099-02-30"},"INVALID_DATE"],[{preferredDate:"2000-01-01"},"PAST_DATE"]]){
  const f=fixture(t),response=await f.post("booking",{...mobile,...override});assert.equal(response.status,400,code);assert.equal((await response.json()).code,code);assert.equal(f.count("bookings"),0);
 }
 const f=fixture(t);
 assert.equal((await f.post("booking",{...center,branch:""})).status,400);
 assert.equal((await f.post("booking",{...center,serviceType:"mobile-service"})).status,400);
 const legacy=await f.post("booking",{name:"Legacy",phone:"01012345678",carModel:"Jaguar",branch:center.branch,serviceType:"maintenance"});
 assert.equal(legacy.status,400);assert.equal((await legacy.json()).code,"INVALID_YEAR");
});

test("modern centre and mobile requests reject missing vehicle model or year with the relevant field",async t=>{
 for(const booking of [mobile,center]){
  for(const [override,code,field] of [[{vehicleModel:undefined},"INVALID_VEHICLE_MODEL","vehicleModel"],[{vehicleModel:""},"INVALID_VEHICLE_MODEL","vehicleModel"],[{vehicleModel:"   "},"INVALID_VEHICLE_MODEL","vehicleModel"],[{year:undefined},"INVALID_YEAR","year"],[{year:""},"INVALID_YEAR","year"]]){
   const f=fixture(t),response=await f.post("booking",{...booking,...override});
   assert.equal(response.status,400,`${booking.bookingMode}: ${code}`);
   const error=await response.json();assert.equal(error.code,code);assert.equal(error.field,field);
   assert.equal(f.count("bookings"),0);
  }
 }
});

test("an optional appointment accepts both blank or a valid date/time pair and rejects a half-completed choice",async t=>{
 t.mock.timers.enable({apis:["Date"],now:Date.parse("2026-11-23T12:00:00Z")});
 for(const booking of [mobile,center]){
  for(const [choice,code,field] of [[{preferredDate:"2026-11-24",preferredTime:""},"INVALID_TIME","preferredTime"],[{preferredDate:"",preferredTime:"10:30"},"INVALID_DATE","preferredDate"]]){
   const f=fixture(t),response=await f.post("booking",{...booking,...choice});
   assert.equal(response.status,400,`${booking.bookingMode}: ${code}`);
   const error=await response.json();assert.equal(error.code,code);assert.equal(error.field,field);
   assert.equal(f.count("bookings"),0);
  }
  for(const choice of [{preferredDate:"",preferredTime:""},{preferredDate:"2026-11-24",preferredTime:"10:30"}]){
   const f=fixture(t),response=await f.post("booking",{...booking,...choice});
   assert.equal(response.status,200,`${booking.bookingMode}: ${JSON.stringify(choice)}`);
   const row=f.sqlite.prepare("SELECT preferred_date,preferred_time FROM bookings").get();
   assert.equal(row.preferred_date,choice.preferredDate);assert.equal(row.preferred_time,choice.preferredTime);
  }
 }
});

test("provided appointment choices still use Cairo business rules while omitted choices remain optional",async t=>{
 t.mock.timers.enable({apis:["Date"],now:Date.parse("2026-11-23T12:00:00Z")});
 const f=fixture(t);
 const oldTime=await f.post("booking",{...center,preferredDate:"2026-11-23",preferredTime:"10:00"});
 assert.equal(oldTime.status,400);assert.equal((await oldTime.json()).code,"PAST_TIME");
 const friday=await f.post("booking",{...center,preferredDate:"2026-11-27"});assert.equal((await friday.json()).code,"FRIDAY_CLOSED");
 const valid=await f.post("booking",{...center,preferredDate:"2026-11-24",preferredTime:"10:30"});assert.equal(valid.status,200);
 const row=f.sqlite.prepare("SELECT preferred_date,preferred_time FROM bookings").get();assert.equal(row.preferred_date,"2026-11-24");assert.equal(row.preferred_time,"10:30");
});

test("Meta object IDs stay strings, while unresolved macros and unsafe campaign labels are discarded",async t=>{
 const f=fixture(t);
 const response=await f.post("booking",{...mobile,...campaign,campaignId:"{{campaign.id}}",adId:32345678901234567890,adsetId:"1".repeat(33),postId:"post-123",adName:"{{ad.name}}",adsetName:"person@example.test",postName:"010 1234 5678"});
 assert.equal(response.status,200);
 const snapshot=JSON.parse(f.sqlite.prepare("SELECT attribution_json FROM bookings").get().attribution_json);
 for(const key of ["campaignId","adId","adsetId","postId","adName","adsetName","postName"])assert.equal(snapshot[key],"",key);
 const event={id:crypto.randomUUID(),type:"whatsapp_click",form:"",page:"/booking",...campaign,campaignSource:"ig"};
 assert.equal((await f.post("analytics/event",event)).status,200);
 const row=f.sqlite.prepare("SELECT * FROM public_marketing_events").get();assert.equal(row.campaign_source,"instagram");assert.equal(row.ad_id,campaign.adId);assert.equal(row.event_type,"whatsapp_click");
 assert.equal(f.count("bookings"),1,"a WhatsApp click is not a request");
});

test("saved attribution survives event cleanup and appears only in authenticated request details",async t=>{
 const f=fixture(t),headers=await adminHeaders(f);
 assert.equal((await f.post("booking",{...mobile,...campaign})).status,200);
 f.sqlite.prepare("UPDATE lead_marketing SET created_at=?").run(Date.now()-91*86400000);
 assert.equal((await f.post("analytics/event",{id:crypto.randomUUID(),type:"page_view",form:"",page:"/booking"})).status,200);
 assert.equal(f.count("lead_marketing"),0);assert.equal(f.count("bookings"),1);
 assert.equal((await f.get("admin/dashboard")).status,401);
 const dashboard=await f.get("admin/dashboard",headers);assert.equal(dashboard.status,200);
 const {bookings}=await dashboard.json();assert.equal(bookings.length,1);assert.equal(bookings[0].marketing.adId,campaign.adId);assert.equal(bookings[0].marketing.campaignMedium,"organic_social");assert.equal(bookings[0].requestReference,"ES-B-1");assert.equal(bookings[0].attribution_json,undefined);
 assert.equal((await f.post("booking",{...center,...campaign})).status,200);
 f.sqlite.prepare("UPDATE bookings SET attribution_json='' WHERE id=2").run();
 f.sqlite.prepare("INSERT INTO bookings(created_at,name,phone,car_model,year,branch,preferred_date) VALUES(?,?,?,?,?,?,?)").run(Date.now()+1,"Legacy","01000000000","Test","2024","Test","2099-01-20");
 const result=await (await f.get("admin/dashboard",headers)).json();
 assert.equal(result.bookings.find(row=>row.id===2).marketing.adId,campaign.adId);
 assert.equal(result.bookings.find(row=>row.id===3).marketing.campaignStatus,"unavailable");
 assert.equal((await f.post("parts",{name:"Parts customer",phone:"01012345678",carModel:"Test",year:"2024",vin:"ABCDEFG",details:"Private parts request",...campaign,adId:"22"})).status,200);
 assert.equal((await f.post("contact",{name:"Contact customer",phone:"01012345678",subject:"Test",message:"Private contact request",...campaign,adId:"33"})).status,200);
 const allTypes=await (await f.get("admin/dashboard",headers)).json();
 assert.equal(allTypes.bookings.find(row=>row.id===1).marketing.adId,campaign.adId);
 assert.equal(allTypes.parts[0].marketing.adId,"22");assert.equal(allTypes.contacts[0].marketing.adId,"33");
});

test("DNT and GPC suppress attribution in the persistent request snapshot as well as events",async t=>{
 for(const privacy of [{dnt:"1"},{"sec-gpc":"1"}]){
  const f=fixture(t),response=await f.post("booking",{...mobile,...campaign},"192.0.2.1","https://esoticaegypt.com",privacy);assert.equal(response.status,200);
  const snapshot=JSON.parse(f.sqlite.prepare("SELECT attribution_json FROM bookings").get().attribution_json);
  assert.equal(snapshot.campaignStatus,"disabled");for(const [key,value] of Object.entries(snapshot))if(key!=="campaignStatus")assert.equal(value,"",key);
 }
});

test("request emails contain a source and real reference, with no customer contact or vehicle details",async t=>{
 const f=fixture(t,mailEnv),calls=[];
 t.mock.method(globalThis,"fetch",async(url,options)=>{assert.equal(String(url),"https://api.resend.com/emails");calls.push(JSON.parse(options.body));return new Response("{}",{status:200})});
 assert.equal((await f.post("booking",{...mobile,...campaign,vehicleModel:"Private vehicle model",details:"Private customer details"})).status,200);await f.drain();assert.equal(calls.length,1);
 assert.match(calls[0].text,/ES-B-1/);assert.match(calls[0].text,/facebook/);assert.ok(calls[0].text.includes(campaign.adId));
 for(const privateValue of [mobile.name,mobile.phone,"Private vehicle model","Private customer details"])assert.ok(!calls[0].text.includes(privateValue));
});

test("an attribution failure rolls back a new mobile request, reference, fingerprint and outbox together",async t=>{
 const f=fixture(t,mailEnv);t.mock.method(console,"error",()=>{});
 await f.post("booking",{...mobile,website:"bot.example.test"});
 f.sqlite.exec("CREATE TRIGGER reject_attribution BEFORE INSERT ON lead_marketing BEGIN SELECT RAISE(ABORT,'isolated failure'); END");
 const response=await f.post("booking",{...mobile,...campaign});assert.equal(response.status,500);assert.equal((await response.json()).reference,undefined);
 for(const table of ["bookings","lead_marketing","email_alert_outbox","form_submission_fingerprints"])assert.equal(f.count(table),0,table);
});

test("schema upgrades preserve existing requests while adding booking mode and Meta IDs",async t=>{
 const f=fixture(t);
 f.sqlite.exec("CREATE TABLE bookings (id INTEGER PRIMARY KEY AUTOINCREMENT,created_at INTEGER NOT NULL,name TEXT NOT NULL,phone TEXT NOT NULL,car_model TEXT NOT NULL,year TEXT NOT NULL,branch TEXT NOT NULL,preferred_date TEXT NOT NULL,details TEXT NOT NULL DEFAULT '',status TEXT NOT NULL DEFAULT 'new')");
 f.sqlite.prepare("INSERT INTO bookings(id,created_at,name,phone,car_model,year,branch,preferred_date) VALUES(13,?,?,?,?,?,?,?)").run(Date.now(),"Legacy","01000000000","Test","2024","Test","2099-01-20");
 f.sqlite.exec("CREATE TABLE lead_marketing(request_type TEXT NOT NULL,request_id INTEGER NOT NULL,created_at INTEGER NOT NULL,visitor_id TEXT NOT NULL DEFAULT '',campaign_source TEXT NOT NULL DEFAULT 'direct',campaign_medium TEXT NOT NULL DEFAULT '',campaign_name TEXT NOT NULL DEFAULT '',campaign_content TEXT NOT NULL DEFAULT '',campaign_term TEXT NOT NULL DEFAULT '',campaign_landing TEXT NOT NULL DEFAULT '',campaign_referrer TEXT NOT NULL DEFAULT '',PRIMARY KEY(request_type,request_id)) WITHOUT ROWID");
 const response=await f.post("booking",{...mobile,...campaign});assert.equal(response.status,200);assert.equal((await response.json()).reference,"ES-B-14");
 assert.equal(f.sqlite.prepare("SELECT name FROM bookings WHERE id=13").get().name,"Legacy");assert.equal(f.sqlite.prepare("SELECT ad_id FROM lead_marketing WHERE request_id=14").get().ad_id,campaign.adId);
});
