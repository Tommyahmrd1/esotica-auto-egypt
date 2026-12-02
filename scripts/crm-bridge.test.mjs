import assert from "node:assert/strict";
import test from "node:test";
import {createHash,createHmac} from "node:crypto";
import fs from "node:fs/promises";
import vm from "node:vm";
import {fixture} from "./test-support.mjs";

const intake="https://bgdfrfiihghajcfnpgrk.supabase.co/functions/v1/crm-website-intake";
const key="isolated-crm-bridge-test-key-0123456789-ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const credentials={username:"admin",password:"crm-test-password"};
const env={ADMIN_PASSWORD:credentials.password,ADMIN_SESSION_SECRET:"short-isolated-session",CRM_WEBSITE_BRIDGE_KEY:key};
const uuid="12345678-1234-4234-8234-123456789abc";
const booking={bookingMode:"mobile",name:"Private bridge customer",phone:"01099999999",carBrand:"jaguar",vehicleModel:"XF",year:"2024",region:"new-cairo",details:"Private service details"};
const campaign={campaignSource:"facebook",campaignMedium:"organic_social",campaignName:"Winter mobile",campaignContent:"villa-reel",campaignId:"12345678901234567890",adId:"22345678901234567890",campaignStatus:"tagged"};
const cases=[
 ["booking","bookings","bookings",booking,"ES-B-1"],
 ["parts","parts","parts_requests",{name:"Private bridge customer",phone:"01099999999",carModel:"Jaguar XF",year:"2024",vin:"ABCDEFG",partCode:"JLR-1234",quantity:3,details:"Private parts details"},"ES-P-1"],
 ["contact","contacts","contact_requests",{name:"Private bridge customer",phone:"01099999999",subject:"Private subject",message:"Private contact message"},"ES-C-1"]
];
async function headers(f){
 const response=await f.post("admin/login",credentials);assert.equal(response.status,200);
 return {cookie:response.headers.get("set-cookie").split(";")[0]};
}
function result(payload,override={}){return {id:uuid,requestReference:payload.requestReference,match:{status:"possible_new",basis:"none",count:0,candidates:[]},status:"new",revision:1,...override}}
function bridgeMock(t,implementation){
 const calls=[];
 t.mock.method(globalThis,"fetch",async(url,options)=>{
  assert.equal(String(url),intake,"customer data is sent only to the fixed CRM intake");
  const call={payload:JSON.parse(options.body),headers:new Headers(options.headers),signal:options.signal,redirect:options.redirect};calls.push(call);
  return implementation?implementation(call,calls.length):Response.json(result(call.payload));
 });
 return calls;
}

for(const [endpoint,type,table,body,reference]of cases){
 test(`${endpoint}: durably delivers a canonical private CRM request without changing the public response`,async t=>{
  const f=fixture(t,{...env,CRM_INTAKE_URL:"https://unrelated.example.test"}),calls=bridgeMock(t);
  const response=await f.post(endpoint,{...body,...campaign});assert.equal(response.status,200);
  const publicResult=await response.json();assert.equal(publicResult.match,undefined);assert.equal(publicResult.crm,undefined);assert.equal(publicResult.id,undefined);
  if(endpoint==="booking")assert.equal(publicResult.reference,reference);
  assert.ok(!JSON.stringify(publicResult).includes(key));await f.drain();assert.equal(calls.length,1);
  const {payload}=calls[0];assert.equal(payload.requestReference,reference);assert.equal(payload.requestType,type);assert.equal(payload.name,body.name);assert.equal(payload.phone,"+201099999999");assert.ok(payload.createdAt>0);
  assert.equal(payload.attribution.adId,campaign.adId);assert.equal(payload.attribution.campaignSource,"facebook");assert.equal(payload.status,"new");
  assert.equal(payload.subject,body.subject||"");assert.equal(payload.message,body.message||"");
  for(const field of ["vin","partCode","quantity"])assert.equal(payload[field],String(body[field]??""),`saved ${field} reaches CRM unchanged`);
  assert.equal(calls[0].headers.get("x-esotica-bridge-key"),key);assert.equal(calls[0].redirect,"error");assert.ok(calls[0].signal);
  assert.equal(f.count(table),1);const queue=f.sqlite.prepare("SELECT * FROM crm_request_outbox").get();assert.equal(queue.status,"synced");assert.equal(queue.request_type,type);assert.equal(queue.request_id,1);
  for(const privateValue of [key,body.name,body.phone,body.details,body.message,body.subject].filter(Boolean))assert.ok(!JSON.stringify(queue).includes(privateValue),privateValue);
  const queueSQL=f.sqlite.prepare("SELECT sql FROM sqlite_master WHERE name='crm_request_outbox'").get().sql;assert.match(queueSQL,/WITHOUT ROWID/);
 });
}

test("a missing or invalid bridge key queues requests without sending or claiming a customer match",async t=>{
 const calls=bridgeMock(t);
 for(const invalid of [undefined,"short","x".repeat(257),"x".repeat(40)+"\n"]){
  const f=fixture(t,{...env,CRM_WEBSITE_BRIDGE_KEY:invalid});
  assert.equal((await f.post("booking",booking)).status,200);await f.drain();assert.equal(f.count("crm_request_outbox"),1);
  const admin=await headers(f),status=await (await f.get("admin/crm-sync",admin)).json();assert.equal(status.configured,false);assert.equal(status.bridgeKeyHash,undefined);
  const dashboard=await (await f.get("admin/dashboard",admin)).json();assert.equal(dashboard.bookings[0].crm.result,null);assert.equal(dashboard.bookings[0].crm.syncState,"pending");
  assert.equal((await f.post("admin/crm-sync",{},"192.0.2.1","https://esoticaegypt.com",admin)).status,503);
 }
 assert.equal(calls.length,0);
});

test("a strong session secret derives a purpose-specific key while only its hash reaches authenticated setup",async t=>{
 const session="strong-isolated-admin-session-secret-0123456789",f=fixture(t,{...env,CRM_WEBSITE_BRIDGE_KEY:undefined,ADMIN_SESSION_SECRET:session}),calls=bridgeMock(t);
 const derived=createHmac("sha256",session).update("esotica-website-crm-intake:v1").digest("base64url");
 assert.equal((await f.post("booking",booking)).status,200);await f.drain();assert.equal(calls[0].headers.get("x-esotica-bridge-key"),derived);assert.notEqual(derived,session);
 assert.equal((await f.get("admin/crm-sync")).status,401);const admin=await headers(f);
 const status=await (await f.get("admin/crm-sync",admin)).json();assert.equal(status.bridgeKeyHash,createHash("sha256").update(derived).digest("hex"));
 for(const response of [status,await (await f.get("admin/dashboard",admin)).json(),await (await f.get("health")).json()]){const serialized=JSON.stringify(response);assert.ok(!serialized.includes(session));assert.ok(!serialized.includes(derived))}
 const dashboard=await (await f.get("admin/dashboard",admin)).json();assert.equal(dashboard.crmSync.bridgeKeyHash,undefined);
 f.env.CRM_WEBSITE_BRIDGE_KEY=key;
 await f.post("contact",cases[2][3]);await f.drain();assert.equal(calls.at(-1).headers.get("x-esotica-bridge-key"),key,"explicit key takes precedence even after a cached derivation");
 f.env.CRM_WEBSITE_BRIDGE_KEY=undefined;f.env.ADMIN_SESSION_SECRET=session+"-rotated";
 await f.post("parts",cases[1][3]);await f.drain();assert.equal(calls.at(-1).headers.get("x-esotica-bridge-key"),createHmac("sha256",session+"-rotated").update("esotica-website-crm-intake:v1").digest("base64url"));
});

test("the admin password alone is never promoted into a bridge credential",async t=>{
 const f=fixture(t,{...env,CRM_WEBSITE_BRIDGE_KEY:undefined,ADMIN_SESSION_SECRET:undefined,ADMIN_PASSWORD:"long-private-admin-password-0123456789-ABCDEFGHIJKLMNOPQRSTUVWXYZ"}),calls=bridgeMock(t);
 assert.equal((await f.post("booking",booking)).status,200);await f.drain();assert.equal(calls.length,0);
});

test("authenticated administration receives only the minimal match result and never candidate profiles",async t=>{
 for(const match of [{status:"existing_customer",basis:"phone",count:1},{status:"possible_match",basis:"name",count:2},{status:"possible_new",basis:"none",count:0}]){
  const f=fixture(t,env),candidates=Array.from({length:match.count},()=>({id:uuid,customer_no:"PRIVATE-CUSTOMER-NUMBER",full_name:"PRIVATE-CANDIDATE-NAME"}));
  bridgeMock(t,call=>Response.json(result(call.payload,{match:{...match,candidates},status:"contacted",revision:3,privateDiagnostic:"PRIVATE-REMOTE-DIAGNOSTIC"})));
  const response=await f.post("booking",booking);assert.equal(response.status,200);assert.equal((await response.json()).match,undefined);await f.drain();
  const queue=f.sqlite.prepare("SELECT match_json FROM crm_request_outbox").get();assert.ok(!queue.match_json.includes("PRIVATE-"));assert.deepEqual(JSON.parse(queue.match_json).match,match);
  const admin=await headers(f),dashboard=await (await f.get("admin/dashboard",admin)).json();const row=dashboard.bookings[0];assert.deepEqual(row.crm.result.match,match);assert.equal(row.crm.result.status,"contacted");assert.equal(row.crm.result.revision,3);
  assert.equal(row.crm_match_json,undefined);assert.ok(!JSON.stringify(dashboard).includes("PRIVATE-"));assert.equal((await f.get("admin/dashboard")).status,401);
 }
});

test("unknown or unavailable CRM replies never become a false possible-new result",async t=>{
 const invalid=[{requestReference:"ES-B-999"},{id:"not-a-uuid"},{match:{status:"unavailable",basis:"none",count:0}},{match:{status:"existing_customer",basis:"name",count:1}},{match:{status:"existing_customer",basis:"phone",count:2}},{status:"unrecognised"},{revision:0}];
 for(const override of invalid){
  const f=fixture(t,env);bridgeMock(t,call=>Response.json(result(call.payload,override)));
  assert.equal((await f.post("booking",booking)).status,200);await f.drain();
  const queue=f.sqlite.prepare("SELECT * FROM crm_request_outbox").get();assert.equal(queue.status,"pending");assert.equal(queue.match_json,"");assert.equal(queue.last_error,"invalid_response");
  const admin=await headers(f),dashboard=await (await f.get("admin/dashboard",admin)).json();assert.equal(dashboard.bookings[0].crm.result,null);assert.equal(dashboard.bookings[0].crm.lastError,"invalid_response");
 }
});

test("a CRM failure preserves the customer request and an explicit retry uses its same reference",async t=>{
 const f=fixture(t,env),calls=bridgeMock(t,(call,index)=>index===1?new Response("PRIVATE diagnostic "+key,{status:503}):Response.json(result(call.payload,{status:"confirmed",revision:4})));
 assert.equal((await f.post("booking",booking)).status,200);await f.drain();let queue=f.sqlite.prepare("SELECT * FROM crm_request_outbox").get();
 assert.equal(f.count("bookings"),1);assert.equal(queue.status,"pending");assert.ok(queue.next_attempt_at>Date.now());assert.equal(queue.last_error,"provider_unavailable");assert.ok(!JSON.stringify(queue).includes("PRIVATE diagnostic"));
 const admin=await headers(f);assert.equal((await f.post("admin/crm-sync",{},"192.0.2.1","https://esoticaegypt.com",admin)).status,200);await f.drain();
 queue=f.sqlite.prepare("SELECT * FROM crm_request_outbox").get();assert.equal(queue.status,"synced");assert.equal(calls.length,2);assert.equal(calls[0].payload.requestReference,calls[1].payload.requestReference);assert.equal(JSON.parse(queue.match_json).status,"confirmed");
 await f.post("admin/crm-sync",{},"192.0.2.1","https://esoticaegypt.com",admin);await f.drain();assert.equal(calls.length,2,"a synced CRM lead is not replayed or reset by backfill");
});

test("honeypots, duplicate requests and a blocked rate never create additional CRM jobs",async t=>{
 const f=fixture(t,env),calls=bridgeMock(t);
 await f.post("booking",{...booking,website:"bot.example.test"});await f.drain();assert.equal(f.count("crm_request_outbox"),0);
 for(let index=0;index<8;index++)assert.equal((await f.post("booking",booking)).status,200);
 assert.equal((await f.post("booking",{...booking,name:"Another customer"})).status,429);await f.drain();assert.equal(f.count("bookings"),1);assert.equal(f.count("crm_request_outbox"),1);assert.equal(calls.length,1);
});

test("a CRM outbox insert failure rolls back the lead, attribution, fingerprint and email together",async t=>{
 const f=fixture(t,{...env,RESEND_API_KEY:"re_isolated_test",LEAD_ALERT_FROM:"alerts@example.test",LEAD_ALERT_TO:"team@example.test"});let calls=0;t.mock.method(globalThis,"fetch",async()=>{calls++;return Response.json({})});t.mock.method(console,"error",()=>{});
 const batch=f.env.DB.batch;f.env.DB.batch=statements=>batch(statements.map(statement=>statement.query.startsWith("INSERT OR IGNORE INTO crm_request_outbox")?{...statement,query:"INSERT INTO nonexistent_crm_queue VALUES(1)"}:statement));
 assert.equal((await f.post("booking",booking)).status,500);await f.drain();
 for(const table of ["bookings","lead_marketing","crm_request_outbox","email_alert_outbox","form_submission_fingerprints"])assert.equal(f.count(table),0,table);assert.equal(calls,0);
 f.env.DB.batch=batch;
});

test("the WITHOUT ROWID CRM queue preserves all three actual lead IDs for email delivery",async t=>{
 const f=fixture(t,{...env,RESEND_API_KEY:"re_isolated_test",LEAD_ALERT_FROM:"alerts@example.test",LEAD_ALERT_TO:"team@example.test"}),crmCalls=[],mailCalls=[];
 t.mock.method(globalThis,"fetch",async(url,options)=>{
  const payload=JSON.parse(options.body);
  if(String(url)===intake){crmCalls.push(payload);return Response.json(result(payload))}
  assert.equal(String(url),"https://api.resend.com/emails");mailCalls.push({payload,headers:new Headers(options.headers)});return Response.json({id:"mail-test"});
 });
 for(const [endpoint,,table,body]of cases){assert.equal((await f.post(endpoint,body)).status,200);await f.drain();assert.equal(f.count(table),1)}
 assert.equal(crmCalls.length,3);assert.equal(mailCalls.length,3);
 const queued=f.sqlite.prepare("SELECT request_type,request_id FROM email_alert_outbox ORDER BY request_type").all();assert.deepEqual(queued.map(row=>({...row})),[{request_type:"bookings",request_id:1},{request_type:"contacts",request_id:1},{request_type:"parts",request_id:1}]);
 for(const ref of ["ES-B-1","ES-P-1","ES-C-1"])assert.ok(mailCalls.some(call=>call.payload.text.includes(ref)),ref);
});

test("backfill includes all three nondeleted request types and stays idempotent",async t=>{
 const f=fixture(t,{...env,CRM_WEBSITE_BRIDGE_KEY:""}),calls=bridgeMock(t);
 for(const [endpoint,,,body]of cases)await f.post(endpoint,body);await f.drain();assert.equal(calls.length,0);
 f.sqlite.exec("DELETE FROM crm_request_outbox");f.sqlite.prepare("INSERT INTO admin_request_meta(request_type,request_id,deleted_at,updated_at) VALUES('contacts',1,?,?)").run(Date.now(),Date.now());
 f.env.CRM_WEBSITE_BRIDGE_KEY=key;const admin=await headers(f),response=await f.post("admin/crm-sync",{},"192.0.2.1","https://esoticaegypt.com",admin);assert.equal(response.status,200);assert.equal((await response.json()).queued,2);await f.drain();
 assert.equal(calls.length,2);assert.deepEqual(calls.map(call=>call.payload.requestType).sort(),["bookings","parts"]);assert.equal(f.count("crm_request_outbox"),2);
 const again=await f.post("admin/crm-sync",{},"192.0.2.1","https://esoticaegypt.com",admin);assert.equal((await again.json()).queued,0);await f.drain();assert.equal(calls.length,2);
});

test("each flush is bounded to three jobs and active leases prevent concurrent duplicate delivery",async t=>{
 const f=fixture(t,{...env,CRM_WEBSITE_BRIDGE_KEY:""}),calls=bridgeMock(t);const admin=await headers(f);
 for(let index=0;index<5;index++)await f.post("contact",{...cases[2][3],name:`Queue customer ${index}`});await f.drain();f.env.CRM_WEBSITE_BRIDGE_KEY=key;
 await f.get("admin/crm-sync",admin);await f.drain();assert.equal(calls.length,3);assert.equal(f.sqlite.prepare("SELECT COUNT(*) AS n FROM crm_request_outbox WHERE status='pending'").get().n,2);
 await f.get("admin/crm-sync",admin);await f.drain();assert.equal(calls.length,5);
 let finish;const g=fixture(t,env);bridgeMock(t,call=>new Promise(resolve=>{finish=()=>resolve(Response.json(result(call.payload)))}));const gAdmin=await headers(g);
 await g.post("booking",booking);for(let tick=0;tick<100&&!finish;tick++)await Promise.resolve();assert.equal(typeof finish,"function");
 await Promise.all(Array.from({length:3},()=>g.post("admin/crm-sync",{},"192.0.2.1","https://esoticaegypt.com",gAdmin)));assert.equal(g.sqlite.prepare("SELECT attempts FROM crm_request_outbox").get().attempts,1);finish();await g.drain();assert.equal(g.sqlite.prepare("SELECT status FROM crm_request_outbox").get().status,"synced");
});

test("a pending soft-deleted request is never transmitted and sync endpoints require same-origin administration",async t=>{
 const f=fixture(t,{...env,CRM_WEBSITE_BRIDGE_KEY:""}),calls=bridgeMock(t);await f.post("booking",booking);await f.drain();
 f.sqlite.prepare("INSERT INTO admin_request_meta(request_type,request_id,deleted_at,updated_at) VALUES('bookings',1,?,?)").run(Date.now(),Date.now());f.env.CRM_WEBSITE_BRIDGE_KEY=key;
 assert.equal((await f.get("admin/crm-sync")).status,401);assert.equal((await f.post("admin/crm-sync",{})).status,401);const admin=await headers(f);
 assert.equal((await f.post("admin/crm-sync",{},"192.0.2.1","https://unrelated.example.test",admin)).status,403);
 await f.get("admin/crm-sync",admin);await f.drain();assert.equal(calls.length,0);assert.equal(f.sqlite.prepare("SELECT status FROM crm_request_outbox").get().status,"skipped");
});

test("an eight-second CRM timeout does not delay or undo customer acceptance",async t=>{
 const f=fixture(t,env);let signal;bridgeMock(t,call=>new Promise((_resolve,reject)=>{signal=call.signal;signal.addEventListener("abort",()=>reject(new DOMException("isolated timeout","AbortError")),{once:true})}));
 const started=Date.now(),response=await f.post("booking",booking);assert.equal(response.status,200);assert.ok(Date.now()-started<1000);await f.drain();
 assert.equal(signal.aborted,true);assert.equal(f.count("bookings"),1);const row=f.sqlite.prepare("SELECT * FROM crm_request_outbox").get();assert.equal(row.last_error,"timeout");assert.equal(row.status,"pending");assert.ok(row.next_attempt_at>Date.now());
});

test("automatic retries stop after eight attempts and a stale final lease becomes visible failure",async t=>{
 const f=fixture(t,env),calls=bridgeMock(t,()=>new Response("private diagnostic",{status:503}));await f.post("booking",booking);await f.drain();const admin=await headers(f);
 for(let attempt=2;attempt<=8;attempt++){f.sqlite.prepare("UPDATE crm_request_outbox SET next_attempt_at=0").run();await f.get("admin/crm-sync",admin);await f.drain();assert.equal(calls.length,attempt)}
 let row=f.sqlite.prepare("SELECT * FROM crm_request_outbox").get();assert.equal(row.status,"failed");assert.equal(row.attempts,8);await f.get("admin/crm-sync",admin);await f.drain();assert.equal(calls.length,8);
 f.sqlite.prepare("UPDATE crm_request_outbox SET status='pending',lease_token='interrupted',lease_until=?,next_attempt_at=0").run(Date.now()-1);await f.get("admin/crm-sync",admin);await f.drain();row=f.sqlite.prepare("SELECT * FROM crm_request_outbox").get();assert.equal(row.status,"failed");assert.equal(row.last_error,"attempts_exhausted");assert.equal(calls.length,8);
});

test("administration labels pending and failed matches honestly and escapes only trusted match summaries",async()=>{
 const source=await fs.readFile(new URL("../admin.js",import.meta.url),"utf8"),escaping=source.slice(source.indexOf("const esc="),source.indexOf("function showLogin")),start=source.indexOf("const ADMIN_SOURCE_NAMES="),rendering=source.slice(start,source.indexOf("function renderTable()",start));
 const context=vm.createContext({state:{data:{crmSync:{configured:true}}}});vm.runInContext(`${escaping}\n${rendering}`,context);
 for(const [crm,label]of [[{syncState:"pending",result:null},"في انتظار"],[{syncState:"pending",lastError:"provider_unavailable",result:null},"غير متاح مؤقتًا"],[{syncState:"failed",result:null},"تعذر فحص"],[{syncState:"synced",result:{match:{status:"existing_customer",basis:"phone",count:1}}},"عميل حالي"],[{syncState:"synced",result:{match:{status:"possible_match",basis:"name",count:1}}},"يحتاج مراجعة"],[{syncState:"synced",result:{match:{status:"possible_new",basis:"none",count:0}}},"ممكن يكون عميل جديد"]]){
  context.row={crm};const text=vm.runInContext("adminCRMMatchText(row)",context);assert.ok(text.includes(label),text);if(crm.syncState!=="synced")assert.ok(!text.includes("عميل جديد"));
 }
 context.state.data.crmSync.configured=false;context.row={crm:{syncState:"pending",result:null}};assert.match(vm.runInContext("adminCRMMatchText(row)",context),/الربط غير مفعّل/);
});
