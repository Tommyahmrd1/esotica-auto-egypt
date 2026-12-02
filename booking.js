/* Booking choices and a customer-initiated WhatsApp handoff. Nothing is sent
   to WhatsApp until the customer follows a link and sends the message. */
(()=>{
  const form=document.getElementById("bookingForm");
  if(!form||!form.elements.bookingMode)return;
  const center=document.getElementById("bookingCenterFields"),mobile=document.getElementById("bookingMobileFields");
  const whatsapp=document.getElementById("bookingWhatsapp"),confirmation=document.getElementById("bookingConfirmation");
  const followup=document.getElementById("bookingFollowupWhatsapp"),reference=document.getElementById("bookingReference");
  const ar=()=>document.documentElement.lang==="ar",copy=(arabic,english)=>ar()?arabic:english;
  let whatsappNumber=/^\d{7,15}$/.test(String(window.esoticaPublicWhatsAppNumber||""))?String(window.esoticaPublicWhatsAppNumber):"201110444528",savedRequest=null;
  const value=name=>String(form.elements[name]?.value||"").trim();
  const selectedLabel=name=>{
    const field=form.elements[name];
    return field?.value?String(field.selectedOptions?.[0]?.textContent||field.value).trim():"";
  };
  function sourceText(){
    return String(window.esoticaCampaign?.getWhatsappSource?.()||"").slice(0,650);
  }
  function requestData(){
    return {
      bookingMode:value("bookingMode"),name:value("name"),phone:value("phone"),
      brand:selectedLabel("carBrand"),vehicleModel:value("vehicleModel"),year:value("year"),
      branch:selectedLabel("branch"),service:selectedLabel("serviceType"),region:selectedLabel("region"),
      preferredDate:value("preferredDate"),preferredTime:value("preferredDate")?value("preferredTime"):"",
      details:value("details"),source:sourceText()
    };
  }
  function message(data,requestReference=""){
    const lines=[copy("مرحبًا فريق إيزوتيكا، أرغب في حجز خدمة.","Hello Esotica team, I would like to request a service."),
      copy("نوع الحجز: ","Booking: ")+(data.bookingMode==="mobile"?copy("موبايل سيرفس — تحت البيت أو الشغل","Mobile service — home or work"):copy("زيارة المركز","Service center visit"))];
    const fields=[
      [copy("الاسم","Name"),data.name],[copy("الموبايل","Phone"),data.phone],
      [copy("ماركة العربية","Vehicle make"),data.brand],[copy("الموديل","Model"),data.vehicleModel],
      [copy("سنة الصنع","Year"),data.year],
      [data.bookingMode==="mobile"?copy("المنطقة","Area"):copy("الفرع","Branch"),data.bookingMode==="mobile"?data.region:data.branch],
      [copy("الخدمة","Service"),data.bookingMode==="mobile"?copy("خدمة متنقلة","Mobile service"):data.service],
      [copy("التاريخ المفضل","Preferred date"),data.preferredDate],[copy("الوقت المفضل","Preferred time"),data.preferredTime],
      [copy("التفاصيل","Details"),data.details]
    ];
    for(const [label,text] of fields)if(text)lines.push(`${label}: ${String(text).slice(0,label===copy("التفاصيل","Details")?700:160)}`);
    if(requestReference)lines.push(copy("مرجع الطلب: ","Request reference: ")+requestReference);
    lines.push("",copy("سنتفق مع الفريق على الخدمة والموعد قبل تأكيد الحجز.","The team will confirm the service and appointment."));
    if(data.source)lines.push("",copy("مصدر التواصل: ","Contact source: ")+data.source);
    return lines.join("\n");
  }
  function url(data,requestReference=""){
    return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message(data,requestReference))}`;
  }
  function refreshWhatsApp(number){
    if(typeof number==="string"&&/^\d{7,15}$/.test(number))whatsappNumber=number;
    if(whatsapp)whatsapp.href=url(requestData());
    if(followup&&savedRequest)followup.href=url(savedRequest.data,savedRequest.reference);
  }
  function refreshSchedule(){
    const date=form.elements.preferredDate,time=form.elements.preferredTime;
    if(!date||!time)return;
    if(!date.value)time.value="";
    time.disabled=!date.value;
    time.required=Boolean(date.value);
    // Clearing the optional appointment must not leave a custom error on a
    // disabled field; the shared form controller validates a chosen slot.
    if(!date.value)time.setCustomValidity?.("");
    refreshWhatsApp();
  }
  function refreshMode(){
    const isMobile=value("bookingMode")==="mobile";
    if(center){center.hidden=isMobile;center.disabled=isMobile}
    if(mobile){mobile.hidden=!isMobile;mobile.disabled=!isMobile}
    for(const radio of form.querySelectorAll('input[name="bookingMode"]'))radio.defaultChecked=radio.checked;
    form.dataset.bookingMode=isMobile?"mobile":"center";
    refreshWhatsApp();
  }
  function captureSubmitted(data={}){
    const snapshot=requestData();
    for(const key of ["bookingMode","name","phone","vehicleModel","year","preferredDate","preferredTime","details"]){
      if(Object.hasOwn(data,key))snapshot[key]=String(data[key]||"").slice(0,key==="details"?700:160);
    }
    return snapshot;
  }
  const params=new URLSearchParams(location.search);
  if(params.get("service")==="mobile-service"||params.get("serviceType")==="mobile-service"){
    const choice=document.getElementById("bookingModeMobile");
    if(choice)choice.checked=true;
  }
  form.addEventListener("change",event=>{
    if(event.target.name==="bookingMode")refreshMode();
    if(event.target.name==="preferredDate")refreshSchedule();
    refreshWhatsApp();
  });
  form.addEventListener("input",()=>refreshWhatsApp());
  form.addEventListener("invalid",event=>{
    const optionalSection=event.target.closest?.("details");
    if(optionalSection)optionalSection.open=true;
  },true);
  form.addEventListener("reset",()=>window.setTimeout(()=>{refreshMode();refreshSchedule()},0));
  window.esoticaBooking={
    capture:captureSubmitted,
    refreshWhatsApp,
    onSaved(result,data,captured){
      const code=String(result?.requestReference||result?.reference||"");
      const safeReference=/^ES-B-\d{1,16}$/.test(code)?code:"";
      // Use the snapshot from before the request, even if fields changed while
      // its response was pending. These values stay
      // in this page only; they are never put in browser storage or analytics.
      const submitted=captured?{...captured}:captureSubmitted(data);
      savedRequest={data:submitted,reference:safeReference};
      if(reference)reference.textContent=safeReference
        ?copy(`مرجع طلبك: ${safeReference}. هنتواصل معاك لتأكيد الخدمة والموعد.`,`Your request reference: ${safeReference}. We will contact you to confirm the service and appointment.`)
        :copy("طلبك وصل. هنتواصل معاك لتأكيد الخدمة والموعد.","Your request has been received. We will contact you to confirm the service and appointment.");
      if(confirmation)confirmation.hidden=false;
      refreshWhatsApp();
    }
  };
  refreshMode();refreshSchedule();
})();
