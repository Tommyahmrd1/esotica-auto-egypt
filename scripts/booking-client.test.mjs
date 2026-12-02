import assert from "node:assert/strict";
import fs from "node:fs/promises";
import vm from "node:vm";
import test from "node:test";
import {parseHTML} from "./build-english.mjs";

const source=await fs.readFile(new URL("../booking.js",import.meta.url),"utf8");
function fixture(search="",language="ar",initialWhatsapp=""){
  const listeners=new Map(),radios=[];
  function radio(id,initial){
    let checked=initial;
    const field={id,name:"bookingMode",value:id.endsWith("Mobile")?"mobile":"center",defaultChecked:initial};
    Object.defineProperty(field,"checked",{get:()=>checked,set(value){if(value)for(const peer of radios)if(peer!==field)peer.checked=false;checked=Boolean(value)}});
    radios.push(field);return field;
  }
  const centerChoice=radio("bookingModeCenter",true),mobileChoice=radio("bookingModeMobile",false);
  const elements={};
  for(const name of ["name","phone","carBrand","vehicleModel","year","branch","serviceType","region","preferredDate","preferredTime","details"]){
    elements[name]={name,value:"",disabled:false,required:false,selectedOptions:[],validationMessage:"",setCustomValidity(message){this.validationMessage=message}};
  }
  elements.bookingMode={get value(){return radios.find(field=>field.checked)?.value||""}};
  const form={elements,dataset:{},querySelectorAll:()=>radios,addEventListener(type,callback){
    if(!listeners.has(type))listeners.set(type,[]);listeners.get(type).push(callback);
  }};
  const ids={bookingForm:form,bookingModeCenter:centerChoice,bookingModeMobile:mobileChoice,
    bookingCenterFields:{hidden:false,disabled:false},bookingMobileFields:{hidden:true,disabled:true},
    bookingWhatsapp:{href:""},bookingConfirmation:{hidden:true},bookingFollowupWhatsapp:{href:""},bookingReference:{textContent:""}};
  let networkCalls=0;
  const window={esoticaPublicWhatsAppNumber:initialWhatsapp,setTimeout(callback){callback()},esoticaCampaign:{getWhatsappSource:()=>"Facebook | jaguar-villa-fb-reel-v1"}};
  const ctx=vm.createContext({window,document:{documentElement:{lang:language},getElementById:id=>ids[id]||null},
    location:{search},URLSearchParams,fetch(){networkCalls++;throw new Error("A WhatsApp preview must not submit anything");}});
  vm.runInContext(source,ctx);
  function change(name,value,label=""){
    if(name==="bookingMode")radios.find(field=>field.value===value).checked=true;
    else{elements[name].value=value;elements[name].selectedOptions=label?[{textContent:label}]:[];}
    for(const callback of listeners.get("change")||[])callback({target:{name}});
  }
  return {window,ids,elements,change,get networkCalls(){return networkCalls},
    invalid(field){for(const callback of listeners.get("invalid")||[])callback({target:field})},
    message(anchor="bookingWhatsapp"){return new URL(ids[anchor].href).searchParams.get("text")},
    reset(){for(const field of Object.values(elements))if("value" in field&&field!==elements.bookingMode)field.value="";
      for(const callback of listeners.get("reset")||[])callback({});}};
}

test("mobile campaign link opens the short mobile form without a required center branch",()=>{
  const f=fixture("?service=mobile-service&utm_source=facebook");
  assert.equal(f.elements.bookingMode.value,"mobile");
  assert.equal(f.ids.bookingCenterFields.hidden,true);assert.equal(f.ids.bookingCenterFields.disabled,true);
  assert.equal(f.ids.bookingMobileFields.hidden,false);assert.equal(f.ids.bookingMobileFields.disabled,false);
  assert.equal(f.ids.bookingModeMobile.defaultChecked,true);assert.equal(f.ids.bookingModeCenter.defaultChecked,false);
  f.change("bookingMode","center");
  assert.equal(f.ids.bookingCenterFields.disabled,false);assert.equal(f.ids.bookingMobileFields.disabled,true);
});

test("changing service mode preserves customer-entered values and uses the right location in WhatsApp",()=>{
  const f=fixture();f.change("name","عميل تجربة");f.change("branch","الشيخ زايد","الشيخ زايد");
  f.change("region","new-cairo","القاهرة الجديدة والتجمع");f.change("bookingMode","mobile");
  assert.match(f.message(),/المنطقة: القاهرة الجديدة والتجمع/);assert.doesNotMatch(f.message(),/الفرع:/);
  assert.equal(f.elements.name.value,"عميل تجربة");
  f.change("bookingMode","center");assert.match(f.message(),/الفرع: الشيخ زايد/);assert.doesNotMatch(f.message(),/المنطقة:/);
});

test("WhatsApp handoff contains entered choices and source but creates no request or outgoing message",()=>{
  const f=fixture("?service=mobile-service");
  f.change("name","<عميل> & تجربة");f.change("phone","01110444528");f.change("carBrand","jaguar","جاكوار");
  f.change("details","فحص بطارية\nوفحص فرامل");
  const link=new URL(f.ids.bookingWhatsapp.href);
  assert.equal(link.hostname,"wa.me");assert.equal(link.pathname,"/201110444528");
  assert.match(f.message(),/<عميل> & تجربة/);assert.match(f.message(),/ماركة العربية: جاكوار/);
  assert.match(f.message(),/Facebook \| jaguar-villa-fb-reel-v1/);assert.equal(f.networkCalls,0);
});

test("optional time is unavailable without a date and stale times are cleared",()=>{
  const f=fixture();assert.equal(f.elements.preferredTime.disabled,true);assert.equal(f.elements.preferredTime.required,false);
  f.change("preferredDate","2099-01-20");assert.equal(f.elements.preferredTime.disabled,false);assert.equal(f.elements.preferredTime.required,true);
  f.elements.preferredTime.setCustomValidity("An old slot error");
  f.change("preferredTime","12:30");f.change("preferredDate","");
  assert.equal(f.elements.preferredTime.disabled,true);assert.equal(f.elements.preferredTime.value,"");
  assert.equal(f.elements.preferredTime.required,false);assert.equal(f.elements.preferredTime.validationMessage,"");
  assert.doesNotMatch(f.message(),/الوقت المفضل:/);
});

test("vehicle make, model and year remain required and visible for either booking mode",async()=>{
  const tree=parseHTML(await fs.readFile(new URL("../booking.html",import.meta.url),"utf8"));
  const fields=[];
  function visit(node,inDetails=false,conditional=false){
    const details=inDetails||node.tag==="details";
    const modeFieldset=conditional||["bookingCenterFields","bookingMobileFields"].includes(node.attrs?.id);
    if(node.attrs?.name)fields.push({node,inDetails:details,conditional:modeFieldset});
    for(const child of node.children||[])visit(child,details,modeFieldset);
  }
  visit(tree);
  for(const name of ["carBrand","vehicleModel","year"]){
    const matching=fields.filter(field=>field.node.attrs.name===name);
    assert.equal(matching.length,1,`${name} has one unambiguous field`);
    assert.ok(Object.hasOwn(matching[0].node.attrs,"required"),`${name} is required`);
    assert.equal(matching[0].inDetails,false,`${name} is visible without opening optional details`);
    assert.equal(matching[0].conditional,false,`${name} is shared by center and mobile service`);
  }
});

test("preferred time offers valid Cairo half-hour slots instead of an unrestricted native time picker",async()=>{
  const tree=parseHTML(await fs.readFile(new URL("../booking.html",import.meta.url),"utf8"));
  let time,date;
  function visit(node){
    if(node.attrs?.name==="preferredTime")time=node;
    if(node.attrs?.name==="preferredDate")date=node;
    for(const child of node.children||[])visit(child);
  }
  visit(tree);
  assert.equal(time.tag,"select");assert.ok(Object.hasOwn(time.attrs,"disabled"));
  assert.equal(Object.hasOwn(date.attrs,"required"),false,"choosing an appointment stays optional");
  assert.equal(time.attrs["aria-describedby"],"bookingScheduleHelp");
  const slots=time.children.filter(node=>node.tag==="option").map(node=>node.attrs.value);
  assert.equal(slots[0],"","customer must choose a slot explicitly");
  assert.equal(slots.length,18);
  assert.equal(new Set(slots).size,slots.length);
  assert.equal(slots[1],"10:00");assert.equal(slots.at(-1),"18:00");
  assert.ok(slots.slice(1).every(value=>/^(?:1[0-7]:(?:00|30)|18:00)$/.test(value)));
});

test("changing an appointment date never silently replaces the customer's selected time",()=>{
  const f=fixture();f.change("preferredDate","2099-01-20");f.change("preferredTime","14:30");
  f.change("preferredDate","2099-01-21");
  assert.equal(f.elements.preferredTime.value,"14:30");assert.equal(f.elements.preferredTime.required,true);
  f.reset();
  assert.equal(f.elements.preferredTime.value,"");assert.equal(f.elements.preferredTime.required,false);
  assert.equal(f.elements.preferredTime.disabled,true);
});

test("a saved request reference and its submitted details survive form reset in the follow-up link",()=>{
  const f=fixture("?service=mobile-service");f.change("name","Test customer");f.change("carBrand","bmw","BMW");
  f.window.esoticaBooking.onSaved({requestReference:"ES-B-42"},{name:"Test customer",phone:"+201110444528"});
  f.reset();
  assert.equal(f.ids.bookingConfirmation.hidden,false);assert.match(f.ids.bookingReference.textContent,/ES-B-42/);
  assert.match(f.message("bookingFollowupWhatsapp"),/ES-B-42/);assert.match(f.message("bookingFollowupWhatsapp"),/Test customer/);
  assert.match(f.message("bookingFollowupWhatsapp"),/BMW/);assert.equal(f.elements.name.value,"");
  f.window.esoticaBooking.refreshWhatsApp("201110000000");
  assert.equal(new URL(f.ids.bookingFollowupWhatsapp.href).pathname,"/201110000000");
});

test("duplicate or untrusted responses do not fabricate a booking reference",()=>{
  const f=fixture("","en");
  f.window.esoticaBooking.onSaved({duplicate:true},{});
  assert.doesNotMatch(f.ids.bookingReference.textContent,/ES-B-/);
  f.window.esoticaBooking.onSaved({reference:'<script>alert(1)</script>'},{});
  assert.doesNotMatch(f.ids.bookingReference.textContent,/<script>/);
  assert.match(f.ids.bookingReference.textContent,/received/);assert.equal(f.networkCalls,0);
});

test("booking links use CMS contact settings loaded before or after the controller",()=>{
  const f=fixture("","ar","201110000001");
  assert.equal(new URL(f.ids.bookingWhatsapp.href).pathname,"/201110000001");
  f.window.esoticaBooking.refreshWhatsApp("201110000002");
  assert.equal(new URL(f.ids.bookingWhatsapp.href).pathname,"/201110000002");
});

test("invalid optional details become visible so the browser can focus their field",()=>{
  const f=fixture(),details={open:false};
  f.invalid({closest:selector=>selector==="details"?details:null});
  assert.equal(details.open,true);
});

test("follow-up retains the submitted snapshot when inputs change while the request is pending",()=>{
  const f=fixture();f.change("name","Saved customer");f.change("carBrand","jaguar","Jaguar");
  f.change("branch","الشيخ زايد","Sheikh Zayed");f.change("details","Saved diagnosis");
  const payload={bookingMode:"center",name:"Saved customer",phone:"+201110444528",carBrand:"jaguar",details:"Saved diagnosis"};
  const captured=f.window.esoticaBooking.capture(payload);
  f.change("bookingMode","mobile");f.change("carBrand","bmw","BMW");f.change("details","Unsaved change");
  f.window.esoticaBooking.onSaved({reference:"ES-B-9"},payload,captured);
  const message=f.message("bookingFollowupWhatsapp");
  assert.match(message,/Jaguar/);assert.match(message,/Sheikh Zayed/);assert.match(message,/Saved diagnosis/);
  assert.doesNotMatch(message,/BMW|Unsaved change|موبايل سيرفس/);
});
