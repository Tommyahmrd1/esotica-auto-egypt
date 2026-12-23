const JSON_HEADERS={"content-type":"application/json; charset=utf-8","cache-control":"no-store"};
const json=(data,status=200,extra={})=>new Response(JSON.stringify(data),{status,headers:{...JSON_HEADERS,...extra}});
const bad=(message,status=400)=>json({error:message},status);
// Limits apply to both language versions; blank values restore the approved copy.
const CMS_CONTENT_LIMITS=Object.fromEntries([
 ["service_maintenance_title",160],
 ["service_maintenance_description",600],
 ["service_body_paint_title",160],
 ["service_body_paint_description",600],
 ["service_parts_title",160],
 ["service_parts_description",600],
 ["service_inspection_title",160],
 ["service_inspection_description",600],
 ["service_mobile_title",160],
 ["service_mobile_description",600],
 ["service_followup_title",160],
 ["service_followup_description",600],
 ["warranty_intro_title",160],
 ["warranty_intro_description",600],
 ["warranty_eligibility_title",160],
 ["warranty_eligibility_description",600],
 ["warranty_coverage_title",160],
 ["warranty_coverage_description",600],
 ["warranty_booklet_title",160],
 ["warranty_booklet_description",600],
 ["warranty_support_title",160],
 ["warranty_support_description",600],
 ["warranty_note_title",160],
 ["warranty_note_description",600],
 ["warranty_cta",80],
 ["insurance_intro_title",160],
 ["insurance_intro_description",600],
 ["insurance_trust_title",160],
 ["insurance_trust_description",600],
 ["insurance_point_assessment",160],
 ["insurance_point_followup",160],
 ["insurance_point_quality",160],
 ["insurance_process_title",160],
 ["insurance_assessment_title",160],
 ["insurance_assessment_description",600],
 ["insurance_documentation_title",160],
 ["insurance_documentation_description",600],
 ["insurance_approval_title",160],
 ["insurance_approval_description",600],
 ["insurance_repair_title",160],
 ["insurance_repair_description",600],
 ["insurance_partners_title",160],
 ["insurance_partners_description",600],
 ["insurance_cta_title",160],
 ["insurance_cta_description",600],
 ["insurance_cta",80],
 ["insurance_disclaimer",600]
].flatMap(([key,max])=>[[key,max],[`${key}_en`,max]]));

const ENGLISH_PAGE_META={
 "/":["Esotica Auto | Range Rover, Jaguar & Luxury Car Service","Specialist Range Rover, Land Rover and Jaguar maintenance, diagnostics, spare parts and luxury car care in New Cairo and Sheikh Zayed."],
 "/services":["Luxury Car Maintenance Services | Esotica Auto","Maintenance, diagnostics, inspection, body and paint, spare parts and selected services for Range Rover, Jaguar and luxury vehicles."],
 "/booking":["Book Center or Mobile Car Service | Esotica Auto","Request service at an Esotica Auto center or mobile service at home or work in Cairo and Giza. Our team will confirm the service and appointment."],
 "/parts":["Luxury Car Spare Parts Enquiry | Esotica Auto","Send your vehicle details and VIN to enquire about the correct spare part, availability and price."],
 "/branches":["Esotica Auto Service Center Locations","Find Esotica Auto service centers in New Cairo and Sheikh Zayed, with directions and working hours."],
 "/branches/fifth-settlement":["Fifth Settlement Service Center | Esotica Auto","Range Rover, Jaguar and luxury car service at Esotica Auto Fifth Settlement."],
 "/branches/third-settlement":["Third Settlement Service Center | Esotica Auto","Range Rover, Jaguar and luxury car service at Esotica Auto Third Settlement industrial area."],
 "/branches/sheikh-zayed":["Sheikh Zayed Service Center | Esotica Auto","Range Rover, Jaguar and luxury car service at Esotica Auto Sheikh Zayed."],
 "/offers":["Car Service Offers & Events | Esotica Auto","Explore current maintenance offers, mobile services and seasonal Esotica Auto events."],
 "/warranty-insurance":["Car Warranty & Insurance Support | Esotica Auto","Explore Esotica Warranty and insurance repair support, from inspection and documentation to repair and delivery."],
 "/about":["About Esotica Auto | Luxury Car Specialists","Learn about Esotica Auto's specialist Range Rover and Jaguar expertise and selected luxury car services."],
 "/contact":["Contact Esotica Auto | Luxury Car Service","Contact Esotica Auto for maintenance, booking, warranty, insurance or spare-parts enquiries."],
 "/privacy":["Privacy Policy | Esotica Auto","Learn how Esotica Auto uses and protects information submitted through the website and customer-service channels."],
 "/range-rover-land-rover-service":["Range Rover & Land Rover Service | Esotica Auto","Specialist Range Rover and Land Rover maintenance, diagnostics, inspection and spare-parts services."],
 "/jaguar-service":["Jaguar Service Center | Esotica Auto","Jaguar maintenance, diagnostics, inspection and spare-parts services in Cairo."],
 "/luxury-car-service":["Luxury Car Service Center | Esotica Auto","Selected maintenance, diagnostics, inspection and spare-parts services for luxury and performance vehicles."],
 "/bmw-service":["BMW Service Center | Esotica Auto","Selected BMW maintenance, diagnostics, inspection and spare-parts services."],
 "/mercedes-service":["Mercedes-Benz Service Center | Esotica Auto","Selected Mercedes-Benz maintenance, diagnostics, inspection and spare-parts services."],
 "/porsche-service":["Porsche Service Center | Esotica Auto","Selected Porsche maintenance, diagnostics, inspection and spare-parts services."],
 "/bentley-service":["Bentley Service Center | Esotica Auto","Selected Bentley maintenance, diagnostics, inspection and spare-parts services."],
 "/maserati-service":["Maserati Service Center | Esotica Auto","Selected Maserati maintenance, diagnostics, inspection and spare-parts services."],
 "/ferrari-service":["Ferrari Service Center | Esotica Auto","Selected Ferrari maintenance, diagnostics, inspection and spare-parts services."],
 "/lamborghini-service":["Lamborghini Service Center | Esotica Auto","Selected Lamborghini maintenance, diagnostics, inspection and spare-parts services."],
 "/aston-martin-service":["Aston Martin Service Center | Esotica Auto","Selected Aston Martin maintenance, diagnostics, inspection and spare-parts services."],
 "/mclaren-service":["McLaren Service Center | Esotica Auto","Selected McLaren maintenance, diagnostics, inspection and spare-parts services."],
 "/rolls-royce-service":["Rolls-Royce Service Center | Esotica Auto","Selected Rolls-Royce maintenance, diagnostics, inspection and spare-parts services."],
 "/corvette-service":["Corvette Service Center | Esotica Auto","Selected Corvette maintenance, diagnostics, inspection and spare-parts services."]
};
function englishPage(url){
 if(url.pathname!=="/en"&&!url.pathname.startsWith("/en/"))return null;
 const basePath=(url.pathname.slice(3).replace(/\/$/,"")||"/").replace(/\.html$/,"");
 const metadata=ENGLISH_PAGE_META[basePath];
 return metadata?{basePath,metadata}:null;
}
async function serveEnglishPage(req,env,url,page){
 const assetPath=page.basePath==="/"?"/en/":`/en${page.basePath}`;
 const assetUrl=new URL(assetPath,url);assetUrl.search="";assetUrl.hash="";
 const response=await env.ASSETS.fetch(new Request(assetUrl,req));
 const headers=new Headers(response.headers);headers.set("content-language","en");
 return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
}

const analyticsSchemaPromises=new WeakMap();
const MARKETING_RETENTION_MS=90*24*60*60*1000;
const MARKETING_EXTRA_COLUMNS=["campaign_id","adset_id","ad_id","ad_name","adset_name","post_id","post_name","campaign_status"];
const MARKETING_SCHEMA=[
 `CREATE TABLE IF NOT EXISTS public_marketing_events (
   event_id TEXT PRIMARY KEY,created_at INTEGER NOT NULL,
   event_type TEXT NOT NULL,form_type TEXT NOT NULL DEFAULT '',page TEXT NOT NULL,
   visitor_id TEXT NOT NULL DEFAULT '',campaign_source TEXT NOT NULL DEFAULT 'direct',
   campaign_medium TEXT NOT NULL DEFAULT '',campaign_name TEXT NOT NULL DEFAULT '',
   campaign_content TEXT NOT NULL DEFAULT '',campaign_term TEXT NOT NULL DEFAULT '',
   campaign_landing TEXT NOT NULL DEFAULT '',campaign_referrer TEXT NOT NULL DEFAULT '')`,
 "CREATE INDEX IF NOT EXISTS idx_marketing_event_created ON public_marketing_events(created_at)",
 `CREATE TABLE IF NOT EXISTS lead_marketing (
   request_type TEXT NOT NULL,request_id INTEGER NOT NULL,created_at INTEGER NOT NULL,
   visitor_id TEXT NOT NULL DEFAULT '',campaign_source TEXT NOT NULL DEFAULT 'direct',
   campaign_medium TEXT NOT NULL DEFAULT '',campaign_name TEXT NOT NULL DEFAULT '',
   campaign_content TEXT NOT NULL DEFAULT '',campaign_term TEXT NOT NULL DEFAULT '',
   campaign_landing TEXT NOT NULL DEFAULT '',campaign_referrer TEXT NOT NULL DEFAULT '',
   PRIMARY KEY(request_type,request_id)) WITHOUT ROWID`,
 "CREATE INDEX IF NOT EXISTS idx_lead_marketing_created ON lead_marketing(created_at)"
];
async function initMarketingDB(env){
 if(!env.DB)throw new Error("Missing D1 binding: DB");
 await env.DB.batch([...MARKETING_SCHEMA,
   "CREATE TABLE IF NOT EXISTS form_rate_limits (rate_key TEXT PRIMARY KEY,window_started INTEGER NOT NULL,hits INTEGER NOT NULL DEFAULT 0)",
   "CREATE INDEX IF NOT EXISTS idx_form_rate_window ON form_rate_limits(window_started)"
 ].map(sql=>env.DB.prepare(sql)));
 await ensureMarketingColumns(env);
}
async function ensureMarketingColumns(env){
 for(const table of ["public_marketing_events","lead_marketing"]){
  await ensureColumns(env,table,MARKETING_EXTRA_COLUMNS.map(name=>[name,"TEXT NOT NULL DEFAULT ''"]));
 }
}
async function ensureColumns(env,table,columns){
  const info=await env.DB.prepare(`PRAGMA table_info(${table})`).all();
  const existing=new Set((info.results||[]).map(row=>row.name));
  for(const [name,definition] of columns){
    if(!existing.has(name)){try{await env.DB.prepare(`ALTER TABLE ${table} ADD COLUMN ${name} ${definition}`).run()}catch(error){if(!String(error?.message||error).toLowerCase().includes("duplicate column"))throw error}}
  }
}
async function initAnalyticsDB(env){
  if(!env.DB)throw new Error("Missing D1 binding: DB");
  let analyticsSchemaPromise=analyticsSchemaPromises.get(env.DB);
  if(!analyticsSchemaPromise){
    analyticsSchemaPromise=(async()=>{await env.DB.batch([
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS site_visitors (
        visitor_id TEXT PRIMARY KEY,
        first_seen INTEGER NOT NULL,
        last_seen INTEGER NOT NULL,
        last_page TEXT NOT NULL DEFAULT '',
        device_type TEXT NOT NULL DEFAULT '', browser TEXT NOT NULL DEFAULT '', os TEXT NOT NULL DEFAULT '',
        language TEXT NOT NULL DEFAULT '', country TEXT NOT NULL DEFAULT '', first_referrer TEXT NOT NULL DEFAULT '',
        page_views INTEGER NOT NULL DEFAULT 0)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS site_visitor_months (
        visitor_id TEXT NOT NULL,
        month_key TEXT NOT NULL,
        first_seen INTEGER NOT NULL,
        last_seen INTEGER NOT NULL,
        page_views INTEGER NOT NULL DEFAULT 0,
        PRIMARY KEY(visitor_id,month_key))`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS site_visitor_days (
        visitor_id TEXT NOT NULL, day_key TEXT NOT NULL, first_seen INTEGER NOT NULL,
        last_seen INTEGER NOT NULL, page_views INTEGER NOT NULL DEFAULT 0,
        PRIMARY KEY(visitor_id,day_key))`),
      env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_site_visitors_last_seen ON site_visitors(last_seen)"),
      env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_site_visitor_months_month ON site_visitor_months(month_key)"),
      env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_site_visitor_days_day ON site_visitor_days(day_key)")
    ]);
    await ensureColumns(env,"site_visitors",[["device_type","TEXT NOT NULL DEFAULT ''"],["browser","TEXT NOT NULL DEFAULT ''"],["os","TEXT NOT NULL DEFAULT ''"],["language","TEXT NOT NULL DEFAULT ''"],["country","TEXT NOT NULL DEFAULT ''"],["first_referrer","TEXT NOT NULL DEFAULT ''"],["page_views","INTEGER NOT NULL DEFAULT 0"]]);
    await ensureColumns(env,"site_visitor_months",[["page_views","INTEGER NOT NULL DEFAULT 0"]]);
    })().catch(error=>{analyticsSchemaPromises.delete(env.DB);throw error});
    analyticsSchemaPromises.set(env.DB,analyticsSchemaPromise);
  }
  return analyticsSchemaPromise;
}

async function initDB(env){
  if(!env.DB) throw new Error("Missing D1 binding: DB");
  const sql=[
`CREATE TABLE IF NOT EXISTS bookings (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 created_at INTEGER NOT NULL,
 name TEXT NOT NULL, phone TEXT NOT NULL, car_model TEXT NOT NULL, year TEXT NOT NULL,
 branch TEXT NOT NULL, service_type TEXT NOT NULL DEFAULT '', preferred_date TEXT NOT NULL,
 preferred_time TEXT NOT NULL DEFAULT '', details TEXT NOT NULL DEFAULT '',
 source_type TEXT NOT NULL DEFAULT '', source_label TEXT NOT NULL DEFAULT '',
 source_id TEXT NOT NULL DEFAULT '', source_page TEXT NOT NULL DEFAULT '',
 status TEXT NOT NULL DEFAULT 'new')`,
`CREATE TABLE IF NOT EXISTS parts_requests (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 created_at INTEGER NOT NULL,
 request_type TEXT NOT NULL DEFAULT 'inquiry',
 name TEXT NOT NULL, phone TEXT NOT NULL, car_model TEXT NOT NULL, year TEXT NOT NULL,
 vin TEXT NOT NULL, part_code TEXT NOT NULL DEFAULT '', quantity INTEGER NOT NULL DEFAULT 1,
 details TEXT NOT NULL, source_type TEXT NOT NULL DEFAULT '', source_label TEXT NOT NULL DEFAULT '',
 source_id TEXT NOT NULL DEFAULT '', source_page TEXT NOT NULL DEFAULT '',
 status TEXT NOT NULL DEFAULT 'new')`,
`CREATE TABLE IF NOT EXISTS contact_requests (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 created_at INTEGER NOT NULL,
 name TEXT NOT NULL, phone TEXT NOT NULL, subject TEXT NOT NULL, message TEXT NOT NULL,
 source_type TEXT NOT NULL DEFAULT '', source_label TEXT NOT NULL DEFAULT '',
 source_id TEXT NOT NULL DEFAULT '', source_page TEXT NOT NULL DEFAULT '',
 status TEXT NOT NULL DEFAULT 'new')`,
...MARKETING_SCHEMA,
`CREATE TABLE IF NOT EXISTS crm_request_outbox (
 request_type TEXT NOT NULL, request_id INTEGER NOT NULL, created_at INTEGER NOT NULL,
 status TEXT NOT NULL DEFAULT 'pending', attempts INTEGER NOT NULL DEFAULT 0,
 next_attempt_at INTEGER NOT NULL DEFAULT 0, lease_until INTEGER NOT NULL DEFAULT 0,
 lease_token TEXT NOT NULL DEFAULT '', last_error TEXT NOT NULL DEFAULT '',
 synced_at INTEGER NOT NULL DEFAULT 0, match_json TEXT NOT NULL DEFAULT '',
 PRIMARY KEY(request_type,request_id)) WITHOUT ROWID`,
`CREATE INDEX IF NOT EXISTS idx_crm_request_due ON crm_request_outbox(status,next_attempt_at,lease_until)`,
`CREATE TABLE IF NOT EXISTS email_alert_outbox (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 request_type TEXT NOT NULL, request_id INTEGER NOT NULL, created_at INTEGER NOT NULL,
 from_email TEXT NOT NULL DEFAULT '', to_email TEXT NOT NULL DEFAULT '',
 status TEXT NOT NULL DEFAULT 'pending', attempts INTEGER NOT NULL DEFAULT 0,
 next_attempt_at INTEGER NOT NULL DEFAULT 0, lease_until INTEGER NOT NULL DEFAULT 0,
 lease_token TEXT NOT NULL DEFAULT '', last_error TEXT NOT NULL DEFAULT '', sent_at INTEGER NOT NULL DEFAULT 0,
 UNIQUE(request_type,request_id))`,
`CREATE INDEX IF NOT EXISTS idx_email_alert_due ON email_alert_outbox(status,next_attempt_at,lease_until)`,
`CREATE TABLE IF NOT EXISTS form_rate_limits (
 rate_key TEXT PRIMARY KEY,
 window_started INTEGER NOT NULL,
 hits INTEGER NOT NULL DEFAULT 0)`,
`CREATE TABLE IF NOT EXISTS form_submission_fingerprints (
 fingerprint TEXT PRIMARY KEY,
 created_at INTEGER NOT NULL,
 claim_id TEXT NOT NULL DEFAULT '')`,
`CREATE INDEX IF NOT EXISTS idx_form_submission_created ON form_submission_fingerprints(created_at)`,
`CREATE INDEX IF NOT EXISTS idx_form_rate_window ON form_rate_limits(window_started)`,
`CREATE TABLE IF NOT EXISTS site_settings (
 key TEXT PRIMARY KEY,
 value TEXT NOT NULL,
 updated_at INTEGER NOT NULL)`,
`CREATE TABLE IF NOT EXISTS media_assets (
 id TEXT PRIMARY KEY,
 created_at INTEGER NOT NULL,
 filename TEXT NOT NULL,
 content_type TEXT NOT NULL,
 size INTEGER NOT NULL,
 kind TEXT NOT NULL,
 data BLOB NOT NULL)`,
`CREATE TABLE IF NOT EXISTS reviews (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 created_at INTEGER NOT NULL,
 customer_name TEXT NOT NULL,
 car TEXT NOT NULL DEFAULT '',
 rating INTEGER NOT NULL DEFAULT 5,
 review_text TEXT NOT NULL,
 visible INTEGER NOT NULL DEFAULT 1)`,
`CREATE TABLE IF NOT EXISTS admin_request_meta (
 request_type TEXT NOT NULL,
 request_id INTEGER NOT NULL,
 note TEXT NOT NULL DEFAULT '',
 deleted_at INTEGER NOT NULL DEFAULT 0,
 updated_at INTEGER NOT NULL,
 PRIMARY KEY(request_type,request_id))`,
`CREATE TABLE IF NOT EXISTS offers (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 created_at INTEGER NOT NULL,
 title TEXT NOT NULL,
 title_en TEXT NOT NULL DEFAULT '',
 description TEXT NOT NULL DEFAULT '',
 description_en TEXT NOT NULL DEFAULT '',
 image_media_id TEXT NOT NULL DEFAULT '',
 start_date TEXT NOT NULL DEFAULT '',
 end_date TEXT NOT NULL DEFAULT '',
 button_text TEXT NOT NULL DEFAULT 'احجز الآن',
 button_text_en TEXT NOT NULL DEFAULT 'Book Now',
 button_link TEXT NOT NULL DEFAULT '/booking',
 visible INTEGER NOT NULL DEFAULT 1)`,
`CREATE TABLE IF NOT EXISTS service_events (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 created_at INTEGER NOT NULL,
 title_ar TEXT NOT NULL,
 title_en TEXT NOT NULL DEFAULT '',
 description_ar TEXT NOT NULL DEFAULT '',
 description_en TEXT NOT NULL DEFAULT '',
 location_ar TEXT NOT NULL DEFAULT '',
 location_en TEXT NOT NULL DEFAULT '',
 availability TEXT NOT NULL DEFAULT 'available',
 image_media_id TEXT NOT NULL DEFAULT '',
 start_date TEXT NOT NULL DEFAULT '',
 end_date TEXT NOT NULL DEFAULT '',
 button_text_ar TEXT NOT NULL DEFAULT 'اعرف التفاصيل',
 button_text_en TEXT NOT NULL DEFAULT 'View Details',
 button_link TEXT NOT NULL DEFAULT '/contact',
 visible INTEGER NOT NULL DEFAULT 1)`,
`CREATE TABLE IF NOT EXISTS gallery_items (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 created_at INTEGER NOT NULL,
 media_id TEXT NOT NULL,
 caption TEXT NOT NULL DEFAULT '',
 visible INTEGER NOT NULL DEFAULT 1,
 sort_order INTEGER NOT NULL DEFAULT 0)`,
`CREATE UNIQUE INDEX IF NOT EXISTS idx_offers_builtin_media ON offers(image_media_id) WHERE image_media_id LIKE 'builtin:%'`,
`CREATE UNIQUE INDEX IF NOT EXISTS idx_events_builtin_media ON service_events(image_media_id) WHERE image_media_id LIKE 'builtin:%'`,
`CREATE TABLE IF NOT EXISTS site_visitors (
 visitor_id TEXT PRIMARY KEY,
 first_seen INTEGER NOT NULL,
 last_seen INTEGER NOT NULL,
 last_page TEXT NOT NULL DEFAULT '')`,
`CREATE TABLE IF NOT EXISTS site_visitor_months (
 visitor_id TEXT NOT NULL,
 month_key TEXT NOT NULL,
 first_seen INTEGER NOT NULL,
 last_seen INTEGER NOT NULL,
 PRIMARY KEY(visitor_id,month_key))`,
`CREATE INDEX IF NOT EXISTS idx_site_visitors_last_seen ON site_visitors(last_seen)`,
`CREATE INDEX IF NOT EXISTS idx_site_visitor_months_month ON site_visitor_months(month_key)`
  ];
  await env.DB.batch(sql.map(s=>env.DB.prepare(s)));
  const leadColumns=[
    ["source_type","TEXT NOT NULL DEFAULT ''"],
    ["source_label","TEXT NOT NULL DEFAULT ''"],
    ["source_id","TEXT NOT NULL DEFAULT ''"],
    ["source_page","TEXT NOT NULL DEFAULT ''"],
    ["attribution_json","TEXT NOT NULL DEFAULT ''"]
  ];
  for(const table of ["bookings","parts_requests","contact_requests"]){
    const info=await env.DB.prepare(`PRAGMA table_info(${table})`).all();
    const existing=new Set((info.results||[]).map(row=>row.name));
    for(const [column,definition] of leadColumns){
      if(!existing.has(column)){try{await env.DB.prepare(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`).run()}catch(error){if(!String(error?.message||error).toLowerCase().includes("duplicate column"))throw error}}
    }
  }
  await ensureColumns(env,"bookings",[["service_type","TEXT NOT NULL DEFAULT ''"],["preferred_time","TEXT NOT NULL DEFAULT ''"],["booking_mode","TEXT NOT NULL DEFAULT ''"],["car_brand","TEXT NOT NULL DEFAULT ''"],["vehicle_model","TEXT NOT NULL DEFAULT ''"],["region","TEXT NOT NULL DEFAULT ''"]]);
  await ensureMarketingColumns(env);
  await ensureColumns(env,"form_submission_fingerprints",[["claim_id","TEXT NOT NULL DEFAULT ''"]]);
  await ensureColumns(env,"offers",[["title_en","TEXT NOT NULL DEFAULT ''"],["description_en","TEXT NOT NULL DEFAULT ''"],["button_text_en","TEXT NOT NULL DEFAULT 'Book Now'"]]);
  await env.DB.prepare(`INSERT OR IGNORE INTO offers(created_at,title,title_en,description,description_en,image_media_id,start_date,end_date,button_text,button_text_en,button_link,visible)
    SELECT ?,?,?,?,?,?,'','','احجز واستفد بالعرض','Book & Claim Offer','/booking',1
    WHERE NOT EXISTS (SELECT 1 FROM offers WHERE image_media_id='builtin:jlr-cashback-50')`).bind(
      Date.now(),'50% Cashback على مصنعية الصيانة','50% Labour Cashback',
      'لعملاء Range Rover وJaguar موديلات 2016–2026: احجز من خلال هذا العرض واحصل على رصيد Cashback بقيمة 50% من مصنعية الزيارة، يُستخدم في زيارتك التالية. يسري على الحجوزات الجديدة عبر الموقع، والرصيد على قيمة المصنعية فقط. تطبق الشروط والأحكام.',
      'For Range Rover and Jaguar vehicles from model years 2016–2026: book through this website offer and receive cashback credit equal to 50% of the labour charge from your visit, redeemable on your next visit. Valid for new website bookings; credit applies to labour charges only. Terms and conditions apply.',
      'builtin:jlr-cashback-50').run();
  await env.DB.prepare(`INSERT OR IGNORE INTO service_events(created_at,title_ar,title_en,description_ar,description_en,location_ar,location_en,availability,image_media_id,start_date,end_date,button_text_ar,button_text_en,button_link,visible)
    SELECT ?,?,?,?,?,'','','available','builtin:towing-service','','','اطلب الونش','Request Recovery','/contact',1
    WHERE NOT EXISTS (SELECT 1 FROM service_events WHERE image_media_id='builtin:towing-service')`).bind(
      Date.now(),'خدمة الونش والكساحة','Vehicle Recovery & Towing Service',
      'خدمة نقل آمنة للسيارات الفاخرة عند الأعطال أو الحاجة إلى نقل السيارة، باستخدام كساحة مجهزة وربط محكم يحافظ على السيارة أثناء التحميل والنقل. تواصل معنا لتحديد موقع الاستلام والوجهة والتوفر.',
      'Safe recovery and transportation for luxury vehicles in the event of a breakdown or whenever your vehicle needs to be moved. A properly equipped flatbed and secure loading process help protect the vehicle throughout transport. Contact us to confirm pickup, destination and availability.').run();
}
function clean(v,max=500){return String(v??"").trim().slice(0,max)}
function leadSource(d){
 const allowed=new Set(["offer","event","warranty","insurance","direct"]);
 const rawType=clean(d?.sourceType,30),type=allowed.has(rawType)?rawType:"direct";
 if(type==="direct")return {type,label:"",id:"",page:""};
 return {type,label:clean(d?.sourceLabel,160),id:clean(d?.sourceId,80),page:clean(d?.sourcePage,220)};
}
const PUBLIC_FORM_ERRORS={
 INVALID_REQUEST:["بيانات الطلب غير صحيحة. راجع النموذج وحاول مرة أخرى.","The request could not be read. Review the form and try again."],
 INVALID_FIELDS:["راجع البيانات المطلوبة في النموذج.","Check the required form fields."],
 INVALID_PHONE:["اكتب رقم هاتف صحيحًا، وأضف كود الدولة للأرقام خارج مصر.","Enter a valid phone number, including the country code for numbers outside Egypt."],
 INVALID_YEAR:["اكتب سنة صنع صحيحة من 1980 إلى 2100.","Enter a valid model year from 1980 to 2100."],
 INVALID_VIN:["رقم الشاسيه يجب أن يكون من 7 إلى 17 خانة صحيحة.","Enter a valid VIN containing 7 to 17 letters and digits."],
 INVALID_QUANTITY:["اختار كمية صحيحة من 1 إلى 20.","Choose a whole-number quantity from 1 to 20."],
 INVALID_BRANCH:["اختار فرعًا من الفروع المتاحة في النموذج.","Choose one of the branches listed in the form."],
 INVALID_SERVICE_TYPE:["اختار نوع الخدمة من القائمة.","Choose a service type from the list."],
 INVALID_BOOKING_MODE:["اختار الحجز في المركز أو الخدمة المتنقلة.","Choose service at the centre or mobile service."],
 INVALID_CAR_BRAND:["اختار ماركة العربية من القائمة.","Choose a vehicle brand from the list."],
 INVALID_VEHICLE_MODEL:["اكتب موديل العربية.","Enter your vehicle model."],
 INVALID_REGION:["اختار منطقة الخدمة من القائمة.","Choose a service area from the list."],
 INVALID_DATE:["اختار تاريخ حجز صحيحًا.","Choose a valid appointment date."],
 PAST_DATE:["لا يمكن اختيار تاريخ قديم. اختار تاريخًا من اليوم أو بعده.","Choose today or a future date; past dates cannot be booked."],
 FRIDAY_CLOSED:["الفروع مغلقة يوم الجمعة. اختار يومًا من السبت إلى الخميس.","The branches are closed on Friday. Choose Saturday through Thursday."],
 SAME_DAY_CUTOFF:["انتهى وقت حجز نفس اليوم. اختار موعدًا من بكرة أو بعده.","Same-day booking closes at 5:00 PM Cairo time. Choose a later date."],
 INVALID_TIME:["اختار وقتًا من 10:00 صباحًا إلى 6:00 مساءً، كل نصف ساعة.","Choose a time from 10:00 AM to 6:00 PM in half-hour steps."],
 PAST_TIME:["الوقت المختار فات بتوقيت القاهرة. اختار وقتًا لاحقًا.","That time has already passed in Cairo. Choose a later time."],
 RATE_LIMITED:["تم إرسال عدد كبير من الطلبات. انتظر حتى انتهاء مهلة إعادة المحاولة.","Too many requests have been submitted. Wait until the retry countdown finishes."],
 FORBIDDEN_ORIGIN:["طلب غير مسموح. افتح النموذج من موقع Esotica.","This request is not permitted. Open the form on the Esotica website."],
 SERVER_ERROR:["تعذر حفظ الطلب حاليًا. بيانات النموذج كما هي؛ حاول مرة أخرى.","The request could not be saved right now. Your form entries are unchanged; please try again."]
};
const isPublicFormPath=path=>["/api/booking","/api/parts","/api/contact"].includes(path);
function publicFormError(code,field,status=400,extra={}){
 const [error,error_en]=PUBLIC_FORM_ERRORS[code];
 return json({error,error_en,code,...(field?{field}:{}),...extra},status,status===429?{"retry-after":String(extra.retryAfter||1800)}:{});
}
function normalizePublicDigits(value){
 return String(value??"").replace(/[\u0660-\u0669]/g,char=>String(char.charCodeAt(0)-0x660)).replace(/[\u06f0-\u06f9]/g,char=>String(char.charCodeAt(0)-0x6f0));
}
function normalizePublicPhone(value){
 const raw=normalizePublicDigits(value).trim().replace(/[\u061c\u200e\u200f]/g,"");
 if(raw.length>64||!/^[+\d\s().-]+$/.test(raw))return "";
 let phone=raw.replace(/[\s().-]/g,"");
 if(phone.startsWith("00"))phone=`+${phone.slice(2)}`;
 if(/^0[1-9]\d{7,9}$/.test(phone))phone=`+20${phone.slice(1)}`;
 else if(/^1[0125]\d{8}$/.test(phone))phone=`+20${phone}`;
 else if(/^[1-9]\d{6,14}$/.test(phone))phone=`+${phone}`;
 // Accept the common +20 (0) national-trunk notation without retaining its zero.
 if(/^\+200[1-9]\d{7,9}$/.test(phone))phone=`+20${phone.slice(4)}`;
 return /^\+[1-9]\d{6,14}$/.test(phone)?phone:"";
}
function validYear(v){return /^\d{4}$/.test(v)&&Number(v)>=1980&&Number(v)<=2100}
function validTime(v){return /^(?:1[0-7]:(?:00|30)|18:00)$/.test(v)}
const BOOKING_BRANCHES=new Set(["فرع التجمع الخامس","فرع التجمع الثالث","الشيخ زايد"]);
const BOOKING_SERVICE_TYPES=new Set(["maintenance","diagnostics","inspection","body-paint","spare-parts","warranty-insurance","mobile-service","other"]);
const BOOKING_CAR_BRANDS={"range-rover":"Range Rover","land-rover":"Land Rover",jaguar:"Jaguar",bmw:"BMW","mercedes-benz":"Mercedes-Benz",porsche:"Porsche",bentley:"Bentley",maserati:"Maserati",ferrari:"Ferrari",lamborghini:"Lamborghini","aston-martin":"Aston Martin",mclaren:"McLaren","rolls-royce":"Rolls-Royce",corvette:"Chevrolet Corvette",other:"Other"};
const BOOKING_REGIONS=new Set(["new-cairo","cairo-other","zayed-october","giza-other"]);
const MARKETING_EVENT_TYPES=new Set(["page_view","form_start","whatsapp_click","phone_click","booking_click"]);
const MARKETING_FORM_TYPES=new Set(["booking","parts","contact"]);
const MARKETING_EVENT_KEYS=new Set(["id","type","form","page","campaignSource","campaignMedium","campaignName","campaignContent","campaignTerm","campaignLanding","campaignReferrer","campaignId","adsetId","adId","adName","adsetName","postId","postName","campaignStatus"]);
function publicMarketingPath(value){
 if(typeof value!=="string"||value.length>160||/[?#\\%]/.test(value)||!value.startsWith("/")||value.startsWith("//"))return "";
 const path=value.replace(/\/$/,"")||"/",english=path==="/en"||path.startsWith("/en/");
 const base=(english?(path.slice(3)||"/"):path).replace(/\.html$/,"");
 return Object.prototype.hasOwnProperty.call(ENGLISH_PAGE_META,base)?(english?(base==="/"?"/en":`/en${base}`):base):"";
}
function campaignLabel(value){
 if(typeof value!=="string")return "";
 const label=normalizePublicDigits(value.normalize("NFKC")).trim();
 return label.length<=100&&/^[\p{L}\p{N} _.()/\s-]*$/u.test(label)&&!/(?:\p{N}[\s()./-]*){10,}/u.test(label)?label:"";
}
function campaignReferrer(value){
 if(typeof value!=="string"||value.length>1024)return "";
 try{
   const url=new URL(value.includes("://")?value:`https://${value}`),host=url.hostname.toLowerCase().replace(/\.$/,"");
   if(!["http:","https:"].includes(url.protocol)||url.username||url.password||host.length>100||host==="esoticaegypt.com"||host.endsWith(".esoticaegypt.com"))return "";
   return /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(host)?host:"";
 }catch{return ""}
}
function marketingOptOut(req){return req.headers.get("dnt")==="1"||req.headers.get("sec-gpc")==="1"}
function marketingVisitor(req){
 const value=String(cookieMap(req.headers.get("cookie")).esotica_visitor||"").toLowerCase();
 return /^[a-f0-9]{32}$/.test(value)?value:"";
}
function campaignObjectId(value){return typeof value==="string"&&/^\d{1,32}$/.test(value)?value:""}
function campaignSource(value){const source=campaignLabel(value).toLowerCase();return ({fb:"facebook",ig:"instagram"})[source]||source}
function sanitizedMarketing(data={}){
 const source=campaignSource(data.campaignSource),referrer=campaignReferrer(data.campaignReferrer);
 const statuses=new Set(["tagged","referrer","direct","disabled","unavailable"]);
 const status=statuses.has(data.campaignStatus)?data.campaignStatus:(source&&source!=="direct"?"tagged":referrer?"referrer":"direct");
 if(status==="disabled")return {campaignSource:"",campaignMedium:"",campaignName:"",campaignContent:"",campaignTerm:"",campaignLanding:"",campaignReferrer:"",campaignId:"",adsetId:"",adId:"",adName:"",adsetName:"",postId:"",postName:"",campaignStatus:"disabled"};
 return {campaignSource:source||"direct",campaignMedium:campaignLabel(data.campaignMedium),campaignName:campaignLabel(data.campaignName),campaignContent:campaignLabel(data.campaignContent),campaignTerm:campaignLabel(data.campaignTerm),campaignLanding:publicMarketingPath(data.campaignLanding),campaignReferrer:referrer,campaignId:campaignObjectId(data.campaignId),adsetId:campaignObjectId(data.adsetId),adId:campaignObjectId(data.adId),adName:campaignLabel(data.adName),adsetName:campaignLabel(data.adsetName),postId:campaignObjectId(data.postId),postName:campaignLabel(data.postName),campaignStatus:status};
}
function marketingAttribution(data,req,defaultPage=""){
 const snapshot=sanitizedMarketing(marketingOptOut(req)?{campaignStatus:"disabled"}:data);
 if(snapshot.campaignStatus!=="disabled")snapshot.campaignLanding||=publicMarketingPath(defaultPage);
 return {visitor:snapshot.campaignStatus==="disabled"?"":marketingVisitor(req),source:snapshot.campaignSource||"direct",medium:snapshot.campaignMedium,name:snapshot.campaignName,content:snapshot.campaignContent,term:snapshot.campaignTerm,landing:snapshot.campaignLanding,referrer:snapshot.campaignReferrer,snapshot};
}
function marketingValues(attribution){
 const m=attribution.snapshot;
 return [attribution.visitor,attribution.source,attribution.medium,attribution.name,attribution.content,attribution.term,attribution.landing,attribution.referrer,m.campaignId,m.adsetId,m.adId,m.adName,m.adsetName,m.postId,m.postName,m.campaignStatus];
}
function requestReference(type,id){return `ES-${({bookings:"B",parts:"P",contacts:"C"})[type]}-${id}`}
function requestMarketing(row){
 if(row.attribution_json){try{const value=JSON.parse(row.attribution_json);if(value&&typeof value==="object"&&!Array.isArray(value))return sanitizedMarketing(value)}catch{}}
 if(row.marketing_source!==null&&row.marketing_source!==undefined)return sanitizedMarketing({campaignSource:row.marketing_source,campaignMedium:row.marketing_medium,campaignName:row.marketing_name,campaignContent:row.marketing_content,campaignTerm:row.marketing_term,campaignLanding:row.marketing_landing,campaignReferrer:row.marketing_referrer,campaignId:row.marketing_campaign_id,adsetId:row.marketing_adset_id,adId:row.marketing_ad_id,adName:row.marketing_ad_name,adsetName:row.marketing_adset_name,postId:row.marketing_post_id,postName:row.marketing_post_name,campaignStatus:row.marketing_status||undefined});
 return sanitizedMarketing({campaignStatus:"unavailable"});
}
function adminRequestMarketing(row,type){
 let crmResult=null;try{crmResult=cleanCRMResult(JSON.parse(row.crm_match_json||"null"),requestReference(type,row.id))}catch{}
 const result={...row,marketing:requestMarketing(row),requestReference:requestReference(type,row.id),crm:{syncState:row.crm_sync_state||"not_queued",checkedAt:Number(row.crm_synced_at)||0,lastError:row.crm_last_error||"",result:crmResult}};
 delete result.attribution_json;
 for(const key of Object.keys(result))if(key.startsWith("marketing_")||key.startsWith("crm_"))delete result[key];
 return result;
}
const MARKETING_JOIN_SELECT="l.campaign_source AS marketing_source,l.campaign_medium AS marketing_medium,l.campaign_name AS marketing_name,l.campaign_content AS marketing_content,l.campaign_term AS marketing_term,l.campaign_landing AS marketing_landing,l.campaign_referrer AS marketing_referrer,l.campaign_id AS marketing_campaign_id,l.adset_id AS marketing_adset_id,l.ad_id AS marketing_ad_id,l.ad_name AS marketing_ad_name,l.adset_name AS marketing_adset_name,l.post_id AS marketing_post_id,l.post_name AS marketing_post_name,l.campaign_status AS marketing_status";
const CRM_JOIN_SELECT="q.status AS crm_sync_state,q.synced_at AS crm_synced_at,q.last_error AS crm_last_error,q.match_json AS crm_match_json";
async function readMarketingJSON(req){
 const maxBytes=8192,declared=Number(req.headers.get("content-length"));
 if(Number.isFinite(declared)&&declared>maxBytes)return null;
 if(!req.body)return null;
 const reader=req.body.getReader(),decoder=new TextDecoder();let size=0,text="";
 try{
   while(true){
     const chunk=await reader.read();if(chunk.done)break;
     size+=chunk.value.byteLength;if(size>maxBytes){await reader.cancel();return null}
     text+=decoder.decode(chunk.value,{stream:true});
   }
   return JSON.parse(text+decoder.decode());
 }catch{return null}finally{reader.releaseLock()}
}
async function guardMarketingEvent(req,env){
 const now=Date.now(),windowMs=30*60*1000,key=`marketing:${await sha256(req.headers.get("cf-connecting-ip")||"unknown")}`;
 const quota=await env.DB.prepare(`INSERT INTO form_rate_limits(rate_key,window_started,hits) VALUES(?,?,1)
   ON CONFLICT(rate_key) DO UPDATE SET
     window_started=CASE WHEN window_started<=? THEN excluded.window_started ELSE window_started END,
     hits=CASE WHEN window_started<=? THEN 1 ELSE hits+1 END
   WHERE window_started<=? OR hits<120 RETURNING hits`).bind(key,now,now-windowMs,now-windowMs,now-windowMs).first();
 if(quota)return 0;
 const row=await env.DB.prepare("SELECT window_started FROM form_rate_limits WHERE rate_key=?").bind(key).first();
 return Math.max(1,Math.ceil(((Number(row?.window_started)||now)+windowMs-now)/1000));
}
async function sha256(value){
 const bytes=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(String(value)));
 return [...new Uint8Array(bytes)].map(byte=>byte.toString(16).padStart(2,"0")).join("");
}
async function guardAdminLogin(req,env){
 const now=Date.now(),windowMs=15*60*1000,limit=10;
 // Cloudflare supplies the connecting IP. Do not trust caller-controlled
 // cookies or user-agent values as alternatives for the login quota.
 const clientKey=await sha256(`admin-login|${req.headers.get("cf-connecting-ip")||"unknown"}`);
 await env.DB.batch([
   env.DB.prepare(`CREATE TABLE IF NOT EXISTS admin_login_rate_limits (
     client_key TEXT PRIMARY KEY,window_started INTEGER NOT NULL,hits INTEGER NOT NULL DEFAULT 0)`),
   env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_admin_login_window ON admin_login_rate_limits(window_started)"),
   env.DB.prepare("DELETE FROM admin_login_rate_limits WHERE window_started<?").bind(now-24*60*60*1000)
 ]);
 const quota=await env.DB.prepare(`INSERT INTO admin_login_rate_limits(client_key,window_started,hits) VALUES(?,?,1)
   ON CONFLICT(client_key) DO UPDATE SET
     window_started=CASE WHEN window_started<=? THEN excluded.window_started ELSE window_started END,
     hits=CASE WHEN window_started<=? THEN 1 ELSE hits+1 END
   WHERE window_started<=? OR hits<? RETURNING window_started`).bind(clientKey,now,now-windowMs,now-windowMs,now-windowMs,limit).first();
 if(quota)return null;
 const blocked=await env.DB.prepare("SELECT window_started FROM admin_login_rate_limits WHERE client_key=?").bind(clientKey).first();
 return Math.max(1,Math.ceil(((Number(blocked?.window_started)||now)+windowMs-now)/1000));
}
async function guardPublicForm(req,env,type,data,signature){
 if(clean(data?.website,200))return {silent:true};
 const now=Date.now(),windowMs=30*60*1000,limit=8;
 const rawClient=req.headers.get("cf-connecting-ip")||`${req.headers.get("user-agent")||"unknown"}|${cookieMap(req.headers.get("cookie")).esotica_visitor||""}`;
 const rateKey=`${type}:${await sha256(rawClient)}`;
 const quota=await env.DB.prepare(`INSERT INTO form_rate_limits(rate_key,window_started,hits) VALUES(?,?,1)
   ON CONFLICT(rate_key) DO UPDATE SET
     window_started=CASE WHEN window_started<=? THEN excluded.window_started ELSE window_started END,
     hits=CASE WHEN window_started<=? THEN 1 ELSE hits+1 END
   WHERE window_started<=? OR hits<? RETURNING hits`).bind(rateKey,now,now-windowMs,now-windowMs,now-windowMs,limit).first();
 if(!quota){
   const blocked=await env.DB.prepare("SELECT window_started FROM form_rate_limits WHERE rate_key=?").bind(rateKey).first();
   return {limited:true,retryAfter:Math.max(1,Math.ceil(((Number(blocked?.window_started)||now)+windowMs-now)/1000))};
 }
 return {type,fingerprint:await sha256(JSON.stringify([type,signature]))};
}
async function savePublicRequest(env,guard,insertSQL,values,ctx,attribution){
 if(guard.silent)return null;
 const now=Date.now(),claimId=crypto.randomUUID(),mailConfig=emailAlertConfig(env);
 insertSQL=insertSQL.replace(/\)$/,",attribution_json)");
 values=[...values,JSON.stringify(attribution.snapshot)];
 // Claim the fingerprint and save the lead in one transaction. A failed insert
 // rolls the claim back, so a customer can safely retry after a server error.
 const results=await env.DB.batch([
   env.DB.prepare(`INSERT INTO form_submission_fingerprints(fingerprint,created_at,claim_id) VALUES(?,?,?)
     ON CONFLICT(fingerprint) DO UPDATE SET created_at=excluded.created_at,claim_id=excluded.claim_id
     WHERE created_at<=?`).bind(guard.fingerprint,now,claimId,now-2*60*1000),
   env.DB.prepare(`${insertSQL} SELECT ${values.map(()=>"?").join(",")} WHERE EXISTS
     (SELECT 1 FROM form_submission_fingerprints WHERE fingerprint=? AND claim_id=?)`).bind(...values,guard.fingerprint,claimId),
   // Both auxiliary tables use WITHOUT ROWID, preserving the genuine lead ID
   // through the changes()/last_insert_rowid() chain used by the email outbox.
   env.DB.prepare(`INSERT INTO lead_marketing(request_type,request_id,created_at,visitor_id,campaign_source,campaign_medium,campaign_name,campaign_content,campaign_term,campaign_landing,campaign_referrer,${MARKETING_EXTRA_COLUMNS.join(",")})
     SELECT ?,last_insert_rowid(),${Array(1+marketingValues(attribution).length).fill("?").join(",")} WHERE changes()>0`).bind(({booking:"bookings",parts:"parts",contact:"contacts"})[guard.type],now,...marketingValues(attribution)),
   env.DB.prepare(`INSERT OR IGNORE INTO crm_request_outbox(request_type,request_id,created_at)
     SELECT ?,last_insert_rowid(),? WHERE changes()>0`).bind(({booking:"bookings",parts:"parts",contact:"contacts"})[guard.type],now),
   ...(mailConfig?[env.DB.prepare(`INSERT OR IGNORE INTO email_alert_outbox(request_type,request_id,created_at,from_email,to_email)
     SELECT ?,last_insert_rowid(),?,?,? WHERE changes()>0`).bind(({booking:"bookings",parts:"parts",contact:"contacts"})[guard.type],now,mailConfig.from,mailConfig.to)]:[]),
   env.DB.prepare("DELETE FROM public_marketing_events WHERE created_at<?").bind(now-MARKETING_RETENTION_MS),
   env.DB.prepare("DELETE FROM lead_marketing WHERE created_at<?").bind(now-MARKETING_RETENTION_MS),
   env.DB.prepare("DELETE FROM form_submission_fingerprints WHERE created_at<?").bind(now-24*60*60*1000),
   env.DB.prepare("DELETE FROM form_rate_limits WHERE window_started<?").bind(now-24*60*60*1000)
 ]);
 const id=Number(results[1].meta?.changes)>0?Number(results[1].meta.last_row_id):null;
 if(id){scheduleEmailAlerts(env,ctx);scheduleCRMBridge(env,ctx)}
 return id;
}
const CRM_INTAKE_URL="https://bgdfrfiihghajcfnpgrk.supabase.co/functions/v1/crm-website-intake";
const CRM_ADMIN_URL="https://crm.esoticaegypt.com/#unifiedAdmin";
const CRM_REQUEST_TABLES={bookings:"bookings",parts:"parts_requests",contacts:"contact_requests"};
const CRM_WORKFLOW_STATUSES=new Set(["new","contacted","confirmed","completed","cancelled"]);
const CRM_BRIDGE_CONFIG_CACHE=new WeakMap();
async function crmBridgeConfig(env){
 const explicit=env.CRM_WEBSITE_BRIDGE_KEY,session=env.ADMIN_SESSION_SECRET;
 const cached=CRM_BRIDGE_CONFIG_CACHE.get(env);if(cached&&cached.explicit===explicit&&cached.session===session)return cached.config;
 const config=(async()=>{
  if(typeof explicit==="string"&&/^[\x21-\x7e]{32,256}$/.test(explicit))return {key:explicit};
  // This purpose-specific credential cannot authenticate an administration
  // session. The password is deliberately never used as a bridge credential.
  // Rotating ADMIN_SESSION_SECRET also requires reseeding its bridge hash in CRM.
  if(typeof session!=="string"||!session.trim()||new TextEncoder().encode(session).byteLength<32||session.length>4096)return null;
  return {key:await sign("esotica-website-crm-intake:v1",session)};
 })();
 CRM_BRIDGE_CONFIG_CACHE.set(env,{explicit,session,config});return config;
}
function cleanCRMResult(value,reference){
 if(!value||typeof value!=="object"||Array.isArray(value)||value.requestReference!==reference||typeof value.id!=="string"||!/^\b[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\b$/i.test(value.id)||!CRM_WORKFLOW_STATUSES.has(value.status)||!Number.isSafeInteger(value.revision)||value.revision<1)return null;
 const match=value.match;
 if(!match||typeof match!=="object"||Array.isArray(match)||!new Set(["existing_customer","possible_match","possible_new"]).has(match.status)||!new Set(["phone","name","none"]).has(match.basis))return null;
 const count=Number.isSafeInteger(match.count)&&match.count>=0?match.count:Array.isArray(match.candidates)?match.candidates.length:-1;
 if(count<0||count>10000||(match.status==="existing_customer"&&(match.basis!=="phone"||count!==1))||(match.status==="possible_match"&&(match.basis==="none"||count<1))||(match.status==="possible_new"&&(match.basis!=="none"||count!==0)))return null;
 return {id:value.id.toLowerCase(),requestReference:reference,match:{status:match.status,basis:match.basis,count},status:value.status,revision:value.revision};
}
function crmRequestPayload(row,type){
 const value={requestReference:requestReference(type,row.id),requestType:type,createdAt:Number(row.created_at)||0,name:row.name||"",phone:row.phone||"",attribution:requestMarketing(row),status:CRM_WORKFLOW_STATUSES.has(row.status)?row.status:"new"};
 const fields={carModel:"car_model",carBrand:"car_brand",vehicleModel:"vehicle_model",year:"year",bookingMode:"booking_mode",branch:"branch",region:"region",serviceType:"service_type",preferredDate:"preferred_date",preferredTime:"preferred_time",details:"details",vin:"vin",partCode:"part_code",quantity:"quantity",subject:"subject",message:"message",sourceType:"source_type",sourceLabel:"source_label",sourceId:"source_id",sourcePage:"source_page"};
 for(const [key,column]of Object.entries(fields))value[key]=String(row[column]??"");
 return value;
}
function scheduleCRMBridge(env,ctx){
 if(typeof ctx?.waitUntil==="function")ctx.waitUntil(flushCRMBridge(env).catch(()=>{}));
}
async function flushCRMBridge(env){
 const config=await crmBridgeConfig(env);if(!config)return;
 await env.DB.prepare("UPDATE crm_request_outbox SET status='failed',last_error='attempts_exhausted',lease_until=0,lease_token='' WHERE status='pending' AND attempts>=8 AND lease_until<=?").bind(Date.now()).run();
 for(let index=0;index<3;index++){
  const now=Date.now(),token=crypto.randomUUID();
  const item=await env.DB.prepare(`UPDATE crm_request_outbox SET attempts=attempts+1,lease_token=?,lease_until=?
    WHERE (request_type,request_id)=(SELECT request_type,request_id FROM crm_request_outbox WHERE status='pending' AND attempts<8 AND next_attempt_at<=? AND lease_until<=? ORDER BY created_at,request_type,request_id LIMIT 1)
    RETURNING request_type,request_id,attempts`).bind(token,now+60000,now,now).first();
  if(!item)return;
  const table=CRM_REQUEST_TABLES[item.request_type];
  const row=table?await env.DB.prepare(`SELECT r.*,${MARKETING_JOIN_SELECT} FROM ${table} r LEFT JOIN lead_marketing l ON l.request_type=? AND l.request_id=r.id LEFT JOIN admin_request_meta m ON m.request_type=? AND m.request_id=r.id WHERE r.id=? AND COALESCE(m.deleted_at,0)=0`).bind(item.request_type,item.request_type,item.request_id).first():null;
  if(!row){
   await env.DB.prepare("UPDATE crm_request_outbox SET status='skipped',last_error='request_unavailable',lease_until=0,lease_token='' WHERE request_type=? AND request_id=? AND lease_token=?").bind(item.request_type,item.request_id,token).run();continue;
  }
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),8000);
  let result=null,error="delivery_unavailable";
  try{
   const response=await fetch(CRM_INTAKE_URL,{method:"POST",redirect:"error",signal:controller.signal,headers:{"content-type":"application/json","x-esotica-bridge-key":config.key},body:JSON.stringify(crmRequestPayload(row,item.request_type))});
   if(response.ok){result=cleanCRMResult(await readMarketingJSON(response),requestReference(item.request_type,item.request_id));if(!result)error="invalid_response"}
   else error=response.status===429?"rate_limited":response.status>=500?"provider_unavailable":"provider_rejected";
  }catch{error=controller.signal.aborted?"timeout":"delivery_unavailable"}finally{clearTimeout(timeout)}
  if(result){
   await env.DB.prepare("UPDATE crm_request_outbox SET status='synced',synced_at=?,match_json=?,last_error='',lease_until=0,lease_token='' WHERE request_type=? AND request_id=? AND lease_token=?").bind(Date.now(),JSON.stringify(result),item.request_type,item.request_id,token).run();
  }else{
   await env.DB.prepare("UPDATE crm_request_outbox SET status=?,next_attempt_at=?,last_error=?,lease_until=0,lease_token='' WHERE request_type=? AND request_id=? AND lease_token=?").bind(item.attempts>=8?"failed":"pending",Date.now()+Math.min(6*60*60*1000,60000*2**(item.attempts-1)),error,item.request_type,item.request_id,token).run();
  }
 }
}
async function backfillCRMRequests(env){
 const now=Date.now(),results=await env.DB.batch(Object.entries(CRM_REQUEST_TABLES).map(([type,table])=>env.DB.prepare(`INSERT OR IGNORE INTO crm_request_outbox(request_type,request_id,created_at) SELECT ?,r.id,r.created_at FROM ${table} r LEFT JOIN admin_request_meta m ON m.request_type=? AND m.request_id=r.id WHERE COALESCE(m.deleted_at,0)=0`).bind(type,type)));
 await env.DB.prepare("UPDATE crm_request_outbox SET status='pending',attempts=0,next_attempt_at=0,last_error='',lease_until=0,lease_token='' WHERE status IN ('pending','failed','skipped') AND lease_until<=?").bind(now).run();
 return results.reduce((total,result)=>total+(Number(result.meta?.changes)||0),0);
}
async function crmBridgeStatus(env){
 const row=await env.DB.prepare("SELECT SUM(CASE WHEN status='pending' THEN 1 ELSE 0 END) AS pending,SUM(CASE WHEN status='failed' THEN 1 ELSE 0 END) AS failed,SUM(CASE WHEN status='synced' THEN 1 ELSE 0 END) AS synced,SUM(CASE WHEN status='skipped' THEN 1 ELSE 0 END) AS skipped,MAX(synced_at) AS last_success FROM crm_request_outbox").first();
 return {configured:Boolean(await crmBridgeConfig(env)),pending:Number(row?.pending)||0,failed:Number(row?.failed)||0,synced:Number(row?.synced)||0,skipped:Number(row?.skipped)||0,lastSuccess:Number(row?.last_success)||0,url:CRM_ADMIN_URL};
}
function emailAlertConfig(env){
 const email=value=>typeof value==="string"&&value.length<=254&&/^[^\s<>@,;]+@[^\s<>@,;]+\.[^\s<>@,;]+$/.test(value);
 const from=env.LEAD_ALERT_FROM,to=env.LEAD_ALERT_TO;
 return typeof env.RESEND_API_KEY==="string"&&env.RESEND_API_KEY.trim()&&email(from)&&email(to)?{from,to,key:env.RESEND_API_KEY}:null;
}
function scheduleEmailAlerts(env,ctx){
 if(emailAlertConfig(env)&&typeof ctx?.waitUntil==="function")ctx.waitUntil(flushEmailAlerts(env).catch(()=>{}));
}
async function flushEmailAlerts(env){
 const config=emailAlertConfig(env);if(!config)return;
 // Never retry beyond the provider's 24-hour idempotency window.
 const cutoff=Date.now()-23*60*60*1000;
 await env.DB.prepare("UPDATE email_alert_outbox SET status='failed',last_error='attempts_exhausted' WHERE status='pending' AND attempts>=5 AND lease_until<=?").bind(Date.now()).run();
 await env.DB.prepare("UPDATE email_alert_outbox SET status='failed',last_error='expired' WHERE status='pending' AND created_at<? AND lease_until<=?").bind(cutoff,Date.now()).run();
 for(let index=0;index<3;index++){
  const now=Date.now(),token=crypto.randomUUID();
  const item=await env.DB.prepare(`UPDATE email_alert_outbox SET attempts=attempts+1,lease_token=?,lease_until=?
    WHERE id=(SELECT id FROM email_alert_outbox WHERE status='pending' AND attempts<5 AND next_attempt_at<=? AND lease_until<=? AND created_at>=? ORDER BY id LIMIT 1)
    RETURNING id,request_type,request_id,from_email,to_email,attempts`).bind(token,now+60000,now,now,cutoff).first();
  if(!item)return;
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),5000);
  let accepted=false,error="delivery_unavailable";
  try{
   const type=({bookings:"حجز صيانة",parts:"استعلام قطع غيار",contacts:"رسالة تواصل"})[item.request_type]||"طلب";
   const table=({bookings:"bookings",parts:"parts_requests",contacts:"contact_requests"})[item.request_type];
   const sourceRow=table?await env.DB.prepare(`SELECT r.attribution_json,${MARKETING_JOIN_SELECT} FROM ${table} r LEFT JOIN lead_marketing l ON l.request_type=? AND l.request_id=r.id WHERE r.id=?`).bind(item.request_type,item.request_id).first():null;
   const marketing=requestMarketing(sourceRow||{}),reference=requestReference(item.request_type,item.request_id);
   const source=marketing.campaignStatus==="disabled"?"قياس المصدر غير مفعّل":marketing.campaignStatus==="unavailable"?"المصدر غير متاح":[marketing.campaignSource,marketing.campaignMedium,marketing.campaignName,marketing.campaignId?`campaign ${marketing.campaignId}`:"",marketing.adName||marketing.postName,marketing.adId?`ad ${marketing.adId}`:marketing.postId?`post ${marketing.postId}`:""].filter(Boolean).join(" | ");
   const response=await fetch("https://api.resend.com/emails",{
    method:"POST",signal:controller.signal,
    headers:{"content-type":"application/json",authorization:`Bearer ${config.key}`,"Idempotency-Key":`esotica-lead-${item.request_type}-${item.request_id}`},
    body:JSON.stringify({from:item.from_email,to:[item.to_email],subject:`Esotica: ${type} #${item.request_id}`,
      text:`طلب جديد من موقع Esotica\nالنوع: ${type}\nرقم الطلب: ${item.request_id}\nمرجع الطلب: ${reference}\nالمصدر: ${source}\nراجع التفاصيل داخل لوحة الإدارة: https://esoticaegypt.com/admin`})
   });
   accepted=response.ok;if(!accepted)error=response.status===429?"rate_limited":response.status>=500?"provider_unavailable":"provider_rejected";
  }catch{error=controller.signal.aborted?"timeout":"delivery_unavailable"}finally{clearTimeout(timeout)}
  if(accepted){
   await env.DB.prepare("UPDATE email_alert_outbox SET status='sent',sent_at=?,last_error='',lease_until=0,lease_token='' WHERE id=? AND lease_token=?").bind(Date.now(),item.id,token).run();
  }else{
   await env.DB.prepare("UPDATE email_alert_outbox SET status=?,next_attempt_at=?,last_error=?,lease_until=0,lease_token='' WHERE id=? AND lease_token=?")
    .bind(item.attempts>=5?"failed":"pending",Date.now()+Math.min(60*60*1000,60000*2**(item.attempts-1)),error,item.id,token).run();
  }
 }
}
async function emailAlertStatus(env){
 const row=await env.DB.prepare(`SELECT
   SUM(CASE WHEN status='pending' THEN 1 ELSE 0 END) AS pending,
   SUM(CASE WHEN status='failed' THEN 1 ELSE 0 END) AS failed,
   SUM(CASE WHEN status='sent' THEN 1 ELSE 0 END) AS sent,MAX(sent_at) AS last_success FROM email_alert_outbox`).first();
 const failure=await env.DB.prepare("SELECT last_error FROM email_alert_outbox WHERE last_error<>'' ORDER BY id DESC LIMIT 1").first();
 return {configured:Boolean(emailAlertConfig(env)),pending:Number(row?.pending)||0,failed:Number(row?.failed)||0,sent:Number(row?.sent)||0,lastSuccess:Number(row?.last_success)||0,lastError:failure?.last_error||""};
}
function cairoDateParts(){
 const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Cairo",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hour12:false}).formatToParts(new Date());
 const get=t=>parts.find(p=>p.type===t)?.value||"";
 return {date:`${get("year")}-${get("month")}-${get("day")}`,hour:Number(get("hour")),minute:Number(get("minute"))};
}
function validateBookingDate(v,time){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(v)||Number.isNaN(Date.parse(`${v}T00:00:00Z`))||new Date(`${v}T00:00:00Z`).toISOString().slice(0,10)!==v)return "INVALID_DATE";
 const now=cairoDateParts();
 if(v<now.date)return "PAST_DATE";
 if(new Date(`${v}T00:00:00Z`).getUTCDay()===5)return "FRIDAY_CLOSED";
 if(v===now.date && now.hour>=17)return "SAME_DAY_CUTOFF";
 if(time&&v===now.date){
   const [hour,minute]=time.split(":").map(Number);
   if(hour*60+minute<=now.hour*60+now.minute)return "PAST_TIME";
 }
 return null;
}
function cookieMap(h){return Object.fromEntries((h||"").split(";").map(x=>x.trim().split("=")).filter(x=>x[0]))}
function b64url(bytes){let s="";for(const b of bytes)s+=String.fromCharCode(b);return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
async function sign(text,secret){
 const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
 return b64url(new Uint8Array(await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(text))));
}
async function makeSession(env){
 const exp=Math.floor(Date.now()/1000)+60*60*12, payload=`v1.${exp}`, sig=await sign(payload,env.ADMIN_SESSION_SECRET||env.ADMIN_PASSWORD);
 return `${payload}.${sig}`;
}
async function auth(req,env){
 if(!env.ADMIN_PASSWORD) return false;
 const token=cookieMap(req.headers.get("cookie")).esotica_admin_session;
 if(!token)return false;
 const parts=token.split(".");if(parts.length!==3||parts[0]!=="v1")return false;
 const exp=Number(parts[1]);if(!Number.isFinite(exp)||exp<Math.floor(Date.now()/1000))return false;
 const expected=await sign(`v1.${exp}`,env.ADMIN_SESSION_SECRET||env.ADMIN_PASSWORD);
 return expected===parts[2];
}
function sessionCookie(value){return `esotica_admin_session=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=43200`}
function logoutCookie(){return `esotica_admin_session=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`}
function visitorCookie(value){return `esotica_visitor=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=31536000`}
async function readJSON(req){try{return await req.json()}catch{return null}}
function sameOrigin(req){
 const source=req.headers.get("origin")||req.headers.get("referer");
 if(!source)return false;
 try{return new URL(source).origin===new URL(req.url).origin}catch{return false}
}
async function trafficSnapshot(env){
  await initAnalyticsDB(env);
  const now=Date.now(),monthKey=cairoDateParts().date.slice(0,7),onlineSince=now-(5*60*1000);
  const row=await env.DB.prepare(`SELECT
    (SELECT COUNT(*) FROM site_visitors WHERE last_seen>=?) AS online_now,
    (SELECT COUNT(*) FROM site_visitor_months WHERE month_key=?) AS month_unique,
    (SELECT COUNT(*) FROM site_visitors) AS all_time,
    (SELECT MIN(first_seen) FROM site_visitors) AS started_at`).bind(onlineSince,monthKey).first();
  const [dailyRows,monthlyRows,visitorRows]=await env.DB.batch([
    env.DB.prepare("SELECT day_key AS period,COUNT(*) AS unique_visitors,SUM(page_views) AS page_views FROM site_visitor_days GROUP BY day_key ORDER BY day_key DESC LIMIT 366"),
    env.DB.prepare("SELECT month_key AS period,COUNT(*) AS unique_visitors,SUM(page_views) AS page_views FROM site_visitor_months GROUP BY month_key ORDER BY month_key DESC LIMIT 60"),
    env.DB.prepare("SELECT visitor_id,first_seen,last_seen,last_page,device_type,browser,os,language,country,first_referrer,page_views FROM site_visitors ORDER BY last_seen DESC LIMIT 500")
  ]);
  return {
    online:Number(row?.online_now||0),
    month:Number(row?.month_unique||0),
    total:Number(row?.all_time||0),
    startedAt:Number(row?.started_at||0),
    monthKey,
    onlineWindowMinutes:5,
    daily:dailyRows.results||[],monthlyHistory:monthlyRows.results||[],visitors:visitorRows.results||[]
  };
}
function visitorTech(req){
 const ua=req.headers.get("user-agent")||"";
 const device=/bot|crawler|spider/i.test(ua)?"Bot":/ipad|tablet/i.test(ua)?"Tablet":/mobile|android|iphone/i.test(ua)?"Mobile":"Desktop";
 const browser=/edg\//i.test(ua)?"Edge":/opr\//i.test(ua)?"Opera":/samsungbrowser/i.test(ua)?"Samsung Internet":/firefox|fxios/i.test(ua)?"Firefox":/chrome|crios/i.test(ua)?"Chrome":/safari/i.test(ua)?"Safari":"Other";
 const os=/windows/i.test(ua)?"Windows":/android/i.test(ua)?"Android":/iphone|ipad|ipod/i.test(ua)?"iOS/iPadOS":/mac os|macintosh/i.test(ua)?"macOS":/linux/i.test(ua)?"Linux":"Other";
 return {device,browser,os,language:clean((req.headers.get("accept-language")||"").split(",")[0],20),country:clean(req.cf?.country||req.headers.get("cf-ipcountry")||"",2).toUpperCase()};
}
async function handleAPI(req,env,url,ctx){
 const p=url.pathname;
 if(req.method==="POST"&&!sameOrigin(req))return isPublicFormPath(p)?publicFormError("FORBIDDEN_ORIGIN",null,403):bad("طلب غير مسموح.",403);

 if(p==="/api/health"){
   return json({ok:true,database:!!env.DB,adminConfigured:!!env.ADMIN_PASSWORD,formProtection:true,adminLoginProtection:true,leadAlertPagination:true,emailAlertsPrepared:true,emailAlertsConfigured:Boolean(emailAlertConfig(env))});
 }
 if(p==="/api/analytics/event"&&req.method==="POST"){
   if(marketingOptOut(req))return new Response(null,{status:204,headers:{"cache-control":"no-store"}});
   const data=await readMarketingJSON(req);
   if(!data||typeof data!=="object"||Array.isArray(data)||Object.keys(data).some(key=>!MARKETING_EVENT_KEYS.has(key)))return bad("بيانات القياس غير صحيحة.");
   const eventId=typeof data.id==="string"?data.id.toLowerCase():"",page=publicMarketingPath(data.page),form=data.form??"";
   if(!/^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(eventId)||!MARKETING_EVENT_TYPES.has(data.type)||!page||
     (data.type==="form_start"?!MARKETING_FORM_TYPES.has(form):form!==""))return bad("حدث قياس غير صحيح.");
   await initMarketingDB(env);
   const retryAfter=await guardMarketingEvent(req,env);
   if(retryAfter)return json({error:"تم تجاوز حد القياس.",code:"RATE_LIMITED",retryAfter},429,{"retry-after":String(retryAfter)});
   const attribution=marketingAttribution(data,req,page),hasVisitor=Boolean(attribution.visitor),now=Date.now();
   if(!hasVisitor)attribution.visitor=crypto.randomUUID().replace(/-/g,"");
   await env.DB.batch([
     env.DB.prepare(`INSERT OR IGNORE INTO public_marketing_events(event_id,created_at,event_type,form_type,page,visitor_id,campaign_source,campaign_medium,campaign_name,campaign_content,campaign_term,campaign_landing,campaign_referrer,${MARKETING_EXTRA_COLUMNS.join(",")})
       VALUES(${Array(5+marketingValues(attribution).length).fill("?").join(",")})`).bind(eventId,now,data.type,form,page,...marketingValues(attribution)),
     env.DB.prepare("DELETE FROM public_marketing_events WHERE created_at<?").bind(now-MARKETING_RETENTION_MS),
     env.DB.prepare("DELETE FROM lead_marketing WHERE created_at<?").bind(now-MARKETING_RETENTION_MS),
     env.DB.prepare("DELETE FROM form_rate_limits WHERE window_started<?").bind(now-24*60*60*1000)
   ]);
   return json({ok:true},200,hasVisitor?{}:{"set-cookie":visitorCookie(attribution.visitor)});
 }
 if(p==="/api/analytics/heartbeat"&&req.method==="POST"){
   await initAnalyticsDB(env);
   const data=await readJSON(req)||{},now=Date.now(),dayKey=cairoDateParts().date,monthKey=dayKey.slice(0,7),cookies=cookieMap(req.headers.get("cookie"));
   let visitorId=String(cookies.esotica_visitor||"").toLowerCase(),setVisitorCookie=false;
   if(!/^[a-f0-9]{32}$/.test(visitorId)){
     visitorId=crypto.randomUUID().replace(/-/g,"");setVisitorCookie=true;
   }
   const page=clean(data.page,160).split("?")[0]||"/",referrer=clean(data.referrer,160),tech=visitorTech(req),pageViews=data.event==="pageview"?1:0;
   await env.DB.batch([
     env.DB.prepare("INSERT INTO site_visitors(visitor_id,first_seen,last_seen,last_page,device_type,browser,os,language,country,first_referrer,page_views) VALUES(?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(visitor_id) DO UPDATE SET last_seen=excluded.last_seen,last_page=excluded.last_page,device_type=excluded.device_type,browser=excluded.browser,os=excluded.os,language=excluded.language,country=excluded.country,page_views=site_visitors.page_views+excluded.page_views").bind(visitorId,now,now,page,tech.device,tech.browser,tech.os,tech.language,tech.country,referrer,pageViews),
     env.DB.prepare("INSERT INTO site_visitor_months(visitor_id,month_key,first_seen,last_seen,page_views) VALUES(?,?,?,?,?) ON CONFLICT(visitor_id,month_key) DO UPDATE SET last_seen=excluded.last_seen,page_views=site_visitor_months.page_views+excluded.page_views").bind(visitorId,monthKey,now,now,pageViews),
     env.DB.prepare("INSERT INTO site_visitor_days(visitor_id,day_key,first_seen,last_seen,page_views) VALUES(?,?,?,?,?) ON CONFLICT(visitor_id,day_key) DO UPDATE SET last_seen=excluded.last_seen,page_views=site_visitor_days.page_views+excluded.page_views").bind(visitorId,dayKey,now,now,pageViews)
   ]);
   return json({ok:true},200,setVisitorCookie?{"set-cookie":visitorCookie(visitorId)}:{});
 }
 if(p==="/api/site-content"&&req.method==="GET"){
   await initDB(env);
   const [settingsRows,reviewsRows,galleryRows]=await env.DB.batch([
     env.DB.prepare("SELECT key,value FROM site_settings"),
     env.DB.prepare("SELECT id,customer_name,car,rating,review_text FROM reviews WHERE visible=1 ORDER BY created_at DESC LIMIT 20"),
     env.DB.prepare("SELECT id,media_id,caption FROM gallery_items WHERE visible=1 ORDER BY sort_order ASC, created_at DESC LIMIT 30")
   ]);
   const settings={};for(const row of settingsRows.results||[])settings[row.key]=row.value;
   return json({settings,reviews:reviewsRows.results||[],gallery:galleryRows.results||[]});
 }
 if(p==="/api/offers"&&req.method==="GET"){
   await initDB(env);
   const today=cairoDateParts().date;
   const rows=await env.DB.prepare("SELECT id,title,title_en,description,description_en,image_media_id,start_date,end_date,button_text,button_text_en,button_link FROM offers WHERE visible=1 AND (start_date='' OR start_date<=?) AND (end_date='' OR end_date>=?) ORDER BY created_at DESC LIMIT 50").bind(today,today).all();
   return json({offers:rows.results||[]});
 }
 if(p==="/api/events"&&req.method==="GET"){
   await initDB(env);
   const rows=await env.DB.prepare("SELECT id,title_ar,title_en,description_ar,description_en,location_ar,location_en,availability,image_media_id,start_date,end_date,button_text_ar,button_text_en,button_link FROM service_events WHERE visible=1 ORDER BY created_at DESC LIMIT 50").all();
   return json({events:rows.results||[]});
 }
  const mediaMatch=p.match(/^\/api\/media\/([A-Za-z0-9_-]+)$/);
 if(mediaMatch&&req.method==="GET"){
   await initDB(env);
   const row=await env.DB.prepare("SELECT content_type,data FROM media_assets WHERE id=?").bind(mediaMatch[1]).first();
   if(!row)return new Response("Not found",{status:404});
   return new Response(row.data,{headers:{"content-type":row.content_type,"cache-control":"public, max-age=3600"}});
 }

 if(p==="/api/booking"&&req.method==="POST"){
   await initDB(env); const d=await readJSON(req); if(!d||typeof d!=="object"||Array.isArray(d))return publicFormError("INVALID_REQUEST");
   const modern=Object.hasOwn(d,"bookingMode"),bookingMode=modern?clean(d.bookingMode,20):"",carBrand=modern?clean(d.carBrand,40):"",vehicleModel=modern?clean(d.vehicleModel,80):"",region=modern&&bookingMode==="mobile"?clean(d.region,40):"";
   if(modern&&!new Set(["center","mobile"]).has(bookingMode))return publicFormError("INVALID_BOOKING_MODE","bookingMode");
   if(modern&&!Object.hasOwn(BOOKING_CAR_BRANDS,carBrand))return publicFormError("INVALID_CAR_BRAND","carBrand");
   if(modern&&!vehicleModel)return publicFormError("INVALID_VEHICLE_MODEL","vehicleModel");
   const name=clean(d.name,80),phone=normalizePublicPhone(d.phone),carModel=modern?clean([BOOKING_CAR_BRANDS[carBrand],vehicleModel].filter(Boolean).join(" "),160):clean(d.carModel,80),year=clean(normalizePublicDigits(d.year),modern?20:4),branch=bookingMode==="mobile"?"":clean(d.branch,100),serviceType=bookingMode==="mobile"?"mobile-service":clean(d.serviceType,40),preferredDate=clean(normalizePublicDigits(d.preferredDate),20),preferredTime=clean(normalizePublicDigits(d.preferredTime),10),details=clean(d.details,700),source=leadSource(d);
   if(!name||!carModel)return publicFormError("INVALID_FIELDS",!name?"name":"carModel");
   if(!phone)return publicFormError("INVALID_PHONE","phone");
   if(!validYear(year))return publicFormError("INVALID_YEAR","year");
   if(bookingMode==="mobile"&&!BOOKING_REGIONS.has(region))return publicFormError("INVALID_REGION","region");
   if(bookingMode!=="mobile"&&!BOOKING_BRANCHES.has(branch))return publicFormError("INVALID_BRANCH","branch");
   if(!BOOKING_SERVICE_TYPES.has(serviceType)||(bookingMode==="center"&&serviceType==="mobile-service"))return publicFormError("INVALID_SERVICE_TYPE","serviceType");
   if(modern&&preferredTime&&!preferredDate)return publicFormError("INVALID_DATE","preferredDate");
   if(!modern||preferredDate){const dateError=validateBookingDate(preferredDate,validTime(preferredTime)?preferredTime:"");if(dateError)return publicFormError(dateError,dateError==="PAST_TIME"?"preferredTime":"preferredDate")}
   if((!modern||preferredDate||preferredTime)&&!validTime(preferredTime))return publicFormError("INVALID_TIME","preferredTime");
   const guard=await guardPublicForm(req,env,"booking",d,{name,phone,carModel,year,branch,serviceType,preferredDate,preferredTime,details,source,...(modern?{bookingMode,carBrand,vehicleModel,region}:{})});
   if(guard.limited)return publicFormError("RATE_LIMITED",null,429,{retryAfter:guard.retryAfter});
   const savedId=await savePublicRequest(env,guard,"INSERT INTO bookings(created_at,name,phone,car_model,year,branch,service_type,preferred_date,preferred_time,details,source_type,source_label,source_id,source_page,status,booking_mode,car_brand,vehicle_model,region)",[Date.now(),name,phone,carModel,year,branch,serviceType,preferredDate,preferredTime,details,source.type,source.label,source.id,source.page,"new",bookingMode,carBrand,vehicleModel,region],ctx,marketingAttribution(d,req,"/booking"));
   return json({message:"تم استلام طلب الحجز. سيتواصل معك فريق Esotica لتأكيد الموعد.",message_en:"Your service request has been received. The Esotica team will contact you to confirm the appointment.",...(savedId?{reference:requestReference("bookings",savedId)}:{})});
 }
 if(p==="/api/parts"&&req.method==="POST"){
   await initDB(env); const d=await readJSON(req);if(!d||typeof d!=="object"||Array.isArray(d))return publicFormError("INVALID_REQUEST");
   const name=clean(d.name,80),phone=normalizePublicPhone(d.phone),carModel=clean(d.carModel,80),year=clean(normalizePublicDigits(d.year),4),vin=normalizePublicDigits(d.vin).trim().toUpperCase(),partCode=clean(d.partCode,60),details=clean(d.details,700),quantityText=normalizePublicDigits(d.quantity).trim(),quantity=quantityText===""?1:Number(quantityText),source=leadSource(d);
   if(!name||!carModel||!details)return publicFormError("INVALID_FIELDS",!name?"name":!carModel?"carModel":"details");
   if(!phone)return publicFormError("INVALID_PHONE","phone");
   if(!validYear(year))return publicFormError("INVALID_YEAR","year");
   if(!(/^[A-HJ-NPR-Z0-9]{7,17}$/.test(vin)))return publicFormError("INVALID_VIN","vin");
   if(!Number.isInteger(quantity)||quantity<1||quantity>20)return publicFormError("INVALID_QUANTITY","quantity");
   const guard=await guardPublicForm(req,env,"parts",d,{name,phone,carModel,year,vin,partCode,quantity,details,source});
   if(guard.limited)return publicFormError("RATE_LIMITED",null,429,{retryAfter:guard.retryAfter});
   await savePublicRequest(env,guard,"INSERT INTO parts_requests(created_at,request_type,name,phone,car_model,year,vin,part_code,quantity,details,source_type,source_label,source_id,source_page,status)",[Date.now(),"inquiry",name,phone,carModel,year,vin,partCode,quantity,details,source.type,source.label,source.id,source.page,"new"],ctx,marketingAttribution(d,req,"/parts"));
   return json({message:"تم استلام استعلام قطع الغيار. سيتم التواصل لتأكيد التوفر والسعر.",message_en:"Your spare-parts enquiry has been received. The team will contact you to confirm availability and price."});
 }
 if(p==="/api/contact"&&req.method==="POST"){
   await initDB(env);const d=await readJSON(req);if(!d||typeof d!=="object"||Array.isArray(d))return publicFormError("INVALID_REQUEST");
   const name=clean(d.name,80),phone=normalizePublicPhone(d.phone),subject=clean(d.subject,120),message=clean(d.message,900),source=leadSource(d);
   if(!name||!subject||!message)return publicFormError("INVALID_FIELDS",!name?"name":!subject?"subject":"message");
   if(!phone)return publicFormError("INVALID_PHONE","phone");
   const guard=await guardPublicForm(req,env,"contact",d,{name,phone,subject,message,source});
   if(guard.limited)return publicFormError("RATE_LIMITED",null,429,{retryAfter:guard.retryAfter});
   await savePublicRequest(env,guard,"INSERT INTO contact_requests(created_at,name,phone,subject,message,source_type,source_label,source_id,source_page,status)",[Date.now(),name,phone,subject,message,source.type,source.label,source.id,source.page,"new"],ctx,marketingAttribution(d,req,"/contact"));
   return json({message:"تم استلام رسالتك. سيتواصل معك فريق Esotica.",message_en:"Your message has been received. The Esotica team will contact you."});
 }

 if(p==="/api/admin/login"&&req.method==="POST"){
   if(!env.ADMIN_PASSWORD)return bad("دخول الإدارة غير مُعدّ بعد. أضف ADMIN_PASSWORD في Cloudflare.",503);
   const retryAfter=await guardAdminLogin(req,env);
   if(retryAfter)return json({error:"محاولات دخول كثيرة. انتظر قليلًا ثم حاول مرة أخرى."},429,{"retry-after":String(retryAfter)});
   const d=await readJSON(req);const u=clean(d?.username,50),pw=String(d?.password??"");
   if(u!=="admin"||pw!==env.ADMIN_PASSWORD)return bad("اسم المستخدم أو كلمة السر غير صحيحة.",401);
   const token=await makeSession(env);return json({ok:true},200,{"set-cookie":sessionCookie(token)});
 }
 if(p==="/api/admin/logout"&&req.method==="POST")return json({ok:true},200,{"set-cookie":logoutCookie()});

 if(p==="/api/admin/traffic"&&req.method==="GET"){
   if(!(await auth(req,env)))return bad("غير مصرح.",401);
   return json({traffic:await trafficSnapshot(env)});
 }
 if(p==="/api/admin/email-alerts"&&(req.method==="GET"||req.method==="POST")){
   if(!(await auth(req,env)))return bad("غير مصرح.",401);
   await initDB(env);
   if(req.method==="POST")return bad("إجراء غير صحيح.",405);
   const status=await emailAlertStatus(env);scheduleEmailAlerts(env,ctx);return json(status);
 }
 if(p==="/api/admin/email-alerts/retry"&&req.method==="POST"){
   if(!(await auth(req,env)))return bad("غير مصرح.",401);
   if(!emailAlertConfig(env))return bad("البريد غير مهيأ. راجع إعدادات خدمة الإرسال أولًا.",503);
   await initDB(env);
   await env.DB.prepare("UPDATE email_alert_outbox SET status='pending',attempts=0,next_attempt_at=0,last_error='' WHERE status<>'sent' AND lease_until<=? AND created_at>=?").bind(Date.now(),Date.now()-23*60*60*1000).run();
   scheduleEmailAlerts(env,ctx);return json({ok:true,message:"تمت جدولة إعادة المحاولة للرسائل المعلقة فقط."});
 }
 if(p==="/api/admin/crm-sync"&&(req.method==="GET"||req.method==="POST")){
   if(!(await auth(req,env)))return bad("غير مصرح.",401);
   await initDB(env);
   const config=await crmBridgeConfig(env);
   if(req.method==="POST"&&!config)return bad("ربط صفحة الطلبات الموحدة غير مهيأ بعد.",503);
   const queued=req.method==="POST"?await backfillCRMRequests(env):0;
   const status=await crmBridgeStatus(env);scheduleCRMBridge(env,ctx);
   return json({...status,...(req.method==="POST"?{ok:true,queued,message:"تمت جدولة مزامنة الطلبات وإعادة المحاولات غير المكتملة."}:config?{bridgeKeyHash:await sha256(config.key)}:{})});
 }
 if(p==="/api/admin/lead-alerts"&&req.method==="GET"){
   if(!(await auth(req,env)))return bad("غير مصرح.",401);
   await initDB(env);
   const pollNow=Date.now(),after=Math.max(0,Math.min(pollNow,Number(url.searchParams.get("after"))||0));
   const rawCursor=url.searchParams.get("cursor");
   const cursor=rawCursor?.match(/^(\d{1,16}):(bookings|contacts|parts):(\d{1,16})$/);
   if(rawCursor&&(!cursor||!Number.isSafeInteger(Number(cursor[1]))||!Number.isSafeInteger(Number(cursor[3]))||Number(cursor[1])>pollNow))return bad("مؤشر تنبيهات غير صحيح.");
   const since=cursor?Number(cursor[1]):after;
   // The type and ID break timestamp ties, so bursts larger than one page
   // cannot disappear when the next poll advances its cursor.
   const continuation=cursor?"(created_at>? OR (created_at=? AND (request_type>? OR (request_type=? AND id>?))))":"created_at>?";
   const values=cursor?[since,since,cursor[2],cursor[2],Number(cursor[3]),pollNow]:[since,pollNow];
   const rows=await env.DB.prepare(`SELECT request_type,id,created_at FROM (
     SELECT 'bookings' AS request_type,id,created_at FROM bookings
     UNION ALL SELECT 'parts' AS request_type,id,created_at FROM parts_requests
     UNION ALL SELECT 'contacts' AS request_type,id,created_at FROM contact_requests
   ) WHERE ${continuation} AND created_at<=? ORDER BY created_at ASC,request_type ASC,id ASC LIMIT 31`).bind(...values).all();
   const alerts=(rows.results||[]).slice(0,30),hasMore=(rows.results||[]).length>30,last=alerts.at(-1);
   return json({now:pollNow,alerts,hasMore,nextCursor:hasMore?`${last.created_at}:${last.request_type}:${last.id}`:""});
 }

 if(p==="/api/admin/dashboard"&&req.method==="GET"){
   if(!(await auth(req,env)))return bad("غير مصرح.",401);
   await initDB(env);
   const [b,parts,c,trashCount]=await env.DB.batch([
     env.DB.prepare(`SELECT b.*,COALESCE(m.note,'') AS admin_note,${MARKETING_JOIN_SELECT},${CRM_JOIN_SELECT} FROM bookings b LEFT JOIN admin_request_meta m ON m.request_type='bookings' AND m.request_id=b.id LEFT JOIN lead_marketing l ON l.request_type='bookings' AND l.request_id=b.id LEFT JOIN crm_request_outbox q ON q.request_type='bookings' AND q.request_id=b.id WHERE COALESCE(m.deleted_at,0)=0 ORDER BY b.created_at DESC LIMIT 500`),
     env.DB.prepare(`SELECT p.*,COALESCE(m.note,'') AS admin_note,${MARKETING_JOIN_SELECT},${CRM_JOIN_SELECT} FROM parts_requests p LEFT JOIN admin_request_meta m ON m.request_type='parts' AND m.request_id=p.id LEFT JOIN lead_marketing l ON l.request_type='parts' AND l.request_id=p.id LEFT JOIN crm_request_outbox q ON q.request_type='parts' AND q.request_id=p.id WHERE COALESCE(m.deleted_at,0)=0 ORDER BY p.created_at DESC LIMIT 500`),
     env.DB.prepare(`SELECT c.*,COALESCE(m.note,'') AS admin_note,${MARKETING_JOIN_SELECT},${CRM_JOIN_SELECT} FROM contact_requests c LEFT JOIN admin_request_meta m ON m.request_type='contacts' AND m.request_id=c.id LEFT JOIN lead_marketing l ON l.request_type='contacts' AND l.request_id=c.id LEFT JOIN crm_request_outbox q ON q.request_type='contacts' AND q.request_id=c.id WHERE COALESCE(m.deleted_at,0)=0 ORDER BY c.created_at DESC LIMIT 500`),
     env.DB.prepare("SELECT COUNT(*) AS total FROM admin_request_meta WHERE deleted_at>0")
   ]);
   const traffic=await trafficSnapshot(env),crmSync=await crmBridgeStatus(env);scheduleCRMBridge(env,ctx);
   return json({bookings:(b.results||[]).map(row=>adminRequestMarketing(row,"bookings")),parts:(parts.results||[]).map(row=>adminRequestMarketing(row,"parts")),contacts:(c.results||[]).map(row=>adminRequestMarketing(row,"contacts")),trashCount:Number(trashCount.results?.[0]?.total||0),traffic,crmSync});
 }
 if(p==="/api/admin/site-settings"&&req.method==="GET"){
   if(!(await auth(req,env)))return bad("غير مصرح.",401);
   await initDB(env);
   const rows=await env.DB.prepare("SELECT key,value FROM site_settings").all();
   const settings={};for(const row of rows.results||[])settings[row.key]=row.value;
   const [reviewsRows,offersRows,eventsRows,galleryRows]=await env.DB.batch([
     env.DB.prepare("SELECT * FROM reviews ORDER BY created_at DESC LIMIT 100"),
     env.DB.prepare("SELECT * FROM offers ORDER BY created_at DESC LIMIT 100"),
     env.DB.prepare("SELECT * FROM service_events ORDER BY created_at DESC LIMIT 100"),
     env.DB.prepare("SELECT * FROM gallery_items ORDER BY sort_order ASC, created_at DESC LIMIT 100")
   ]);
   return json({settings,reviews:reviewsRows.results||[],offers:offersRows.results||[],events:eventsRows.results||[],gallery:galleryRows.results||[]});
 }
 if(p==="/api/admin/site-settings"&&req.method==="POST"){
   if(!(await auth(req,env)))return bad("غير مصرح.",401);
   await initDB(env);const d=await readJSON(req);if(!d||typeof d!=="object")return bad("بيانات غير صحيحة.");
   const allowed=[...Object.keys(CMS_CONTENT_LIMITS),"hero_title","hero_subtitle","hero_primary_text","hero_primary_link","hero_secondary_text","hero_secondary_link","accent_color","section_order","show_services","show_booking","show_parts","show_branches","show_reviews","show_contact","show_brand_text","brand_name","brand_subtitle","contact_phone","whatsapp_number","contact_email","facebook_url","instagram_url","services_page_title","services_page_title_en","services_page_intro","services_page_intro_en","about_page_title","about_page_title_en","about_page_intro","about_page_intro_en","warranty_page_title","warranty_page_title_en","warranty_page_intro","warranty_page_intro_en","contact_page_title","contact_page_title_en","contact_page_intro","contact_page_intro_en"];
   const stmts=[];
   for(const key of allowed){
     if(Object.prototype.hasOwnProperty.call(d,key)){
       const contentLimit=CMS_CONTENT_LIMITS[key];
       if(contentLimit&&(typeof d[key]!=="string"||d[key].trim().length>contentLimit))return bad("راجع طول نصوص المحتوى؛ لم يتم حفظ أي تغيير.");
       const val=clean(d[key],contentLimit||(key==="section_order"?500:1000));
       stmts.push(env.DB.prepare("INSERT INTO site_settings(key,value,updated_at) VALUES(?,?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=excluded.updated_at").bind(key,val,Date.now()));
     }
   }
   if(stmts.length)await env.DB.batch(stmts);
   return json({ok:true});
 }
 if(p==="/api/admin/media"&&req.method==="POST"){
   if(!(await auth(req,env)))return bad("غير مصرح.",401);
   await initDB(env);
   let form;try{form=await req.formData()}catch{return bad("تعذر قراءة الصورة.");}
   const file=form.get("file"),kind=clean(form.get("kind")||"general",40);
   if(!(file instanceof File)||!file.type.startsWith("image/"))return bad("اختار ملف صورة صحيح.");
   if(file.size>5*1024*1024)return bad("حجم الصورة يجب ألا يتجاوز 5MB.");
   const id=crypto.randomUUID().replace(/-/g,"");
   const bytes=new Uint8Array(await file.arrayBuffer());
   await env.DB.prepare("INSERT INTO media_assets(id,created_at,filename,content_type,size,kind,data) VALUES(?,?,?,?,?,?,?)").bind(id,Date.now(),clean(file.name,200),file.type,file.size,kind,bytes).run();
   return json({ok:true,id,url:`/api/media/${id}`});
 }
 if(p==="/api/admin/reviews"&&req.method==="POST"){
   if(!(await auth(req,env)))return bad("غير مصرح.",401);
   await initDB(env);const d=await readJSON(req);if(!d)return bad("بيانات غير صحيحة.");
   const customer=clean(d.customerName,100),car=clean(d.car,100),text=clean(d.reviewText,1000),rating=Math.max(1,Math.min(5,Number(d.rating)||5)),visible=d.visible===false?0:1;
   if(!customer||!text)return bad("اكتب اسم العميل والتقييم.");
   await env.DB.prepare("INSERT INTO reviews(created_at,customer_name,car,rating,review_text,visible) VALUES(?,?,?,?,?,?)").bind(Date.now(),customer,car,rating,text,visible).run();
   return json({ok:true});
 }
 const reviewMatch=p.match(/^\/api\/admin\/reviews\/(\d+)$/);
 if(reviewMatch&&req.method==="POST"){
   if(!(await auth(req,env)))return bad("غير مصرح.",401);
   await initDB(env);const d=await readJSON(req);if(!d)return bad("بيانات غير صحيحة.");
   if(d.action==="delete"){
     await env.DB.prepare("DELETE FROM reviews WHERE id=?").bind(Number(reviewMatch[1])).run();
   }else if(d.action==="toggle"){
     await env.DB.prepare("UPDATE reviews SET visible=CASE visible WHEN 1 THEN 0 ELSE 1 END WHERE id=?").bind(Number(reviewMatch[1])).run();
   }else return bad("إجراء غير صحيح.");
   return json({ok:true});
 }
 if(p==="/api/admin/trash"&&req.method==="GET"){
   if(!(await auth(req,env)))return bad("غير مصرح.",401);
   await initDB(env);
   const [b,parts,c]=await env.DB.batch([
     env.DB.prepare("SELECT 'bookings' AS request_type,b.id AS request_id,b.name,b.phone,b.created_at,m.note,m.deleted_at FROM bookings b JOIN admin_request_meta m ON m.request_type='bookings' AND m.request_id=b.id WHERE m.deleted_at>0"),
     env.DB.prepare("SELECT 'parts' AS request_type,p.id AS request_id,p.name,p.phone,p.created_at,m.note,m.deleted_at FROM parts_requests p JOIN admin_request_meta m ON m.request_type='parts' AND m.request_id=p.id WHERE m.deleted_at>0"),
     env.DB.prepare("SELECT 'contacts' AS request_type,c.id AS request_id,c.name,c.phone,c.created_at,m.note,m.deleted_at FROM contact_requests c JOIN admin_request_meta m ON m.request_type='contacts' AND m.request_id=c.id WHERE m.deleted_at>0")
   ]);
   const trash=[...(b.results||[]),...(parts.results||[]),...(c.results||[])].sort((a,b)=>Number(b.deleted_at)-Number(a.deleted_at)).slice(0,500);
   return json({trash});
 }
 const requestAction=p.match(/^\/api\/admin\/request\/(bookings|parts|contacts)\/(\d+)$/);
 if(requestAction&&req.method==="POST"){
   if(!(await auth(req,env)))return bad("غير مصرح.",401);
   await initDB(env);const d=await readJSON(req);if(!d)return bad("بيانات غير صحيحة.");
   const type=requestAction[1],id=Number(requestAction[2]),action=clean(d.action,30),now=Date.now();
   if(action==="note"){
     const note=clean(d.note,3000);
     await env.DB.prepare("INSERT INTO admin_request_meta(request_type,request_id,note,deleted_at,updated_at) VALUES(?,?,?,0,?) ON CONFLICT(request_type,request_id) DO UPDATE SET note=excluded.note,updated_at=excluded.updated_at").bind(type,id,note,now).run();
   }else if(action==="delete"){
     await env.DB.prepare("INSERT INTO admin_request_meta(request_type,request_id,note,deleted_at,updated_at) VALUES(?,?,COALESCE((SELECT note FROM admin_request_meta WHERE request_type=? AND request_id=?),''),?,?) ON CONFLICT(request_type,request_id) DO UPDATE SET deleted_at=excluded.deleted_at,updated_at=excluded.updated_at").bind(type,id,type,id,now,now).run();
   }else if(action==="restore"){
     await env.DB.prepare("UPDATE admin_request_meta SET deleted_at=0,updated_at=? WHERE request_type=? AND request_id=?").bind(now,type,id).run();
   }else if(action==="permanent"){
     if(clean(d.confirm,80)!==`DELETE ${id}`)return bad("تأكيد الحذف النهائي غير صحيح.",400);
     const table=type==="parts"?"parts_requests":type==="contacts"?"contact_requests":"bookings";
     const row=await env.DB.prepare(`SELECT r.id,COALESCE(m.deleted_at,0) AS deleted_at FROM ${table} r
       LEFT JOIN admin_request_meta m ON m.request_type=? AND m.request_id=r.id WHERE r.id=?`).bind(type,id).first();
     if(!row)return bad("الطلب غير موجود.",404);
     if(!Number(row.deleted_at))return bad("انقل الطلب إلى المحذوفات قبل الحذف النهائي.",409);
     const results=await env.DB.batch([
       // Recheck inside the transaction so a concurrent restore cannot be lost.
       env.DB.prepare(`DELETE FROM ${table} WHERE id=? AND EXISTS
         (SELECT 1 FROM admin_request_meta WHERE request_type=? AND request_id=? AND deleted_at>0)`).bind(id,type,id),
       env.DB.prepare(`DELETE FROM admin_request_meta WHERE request_type=? AND request_id=?
         AND NOT EXISTS (SELECT 1 FROM ${table} WHERE id=?)`).bind(type,id,id)
     ]);
     if(Number(results[0].meta?.changes)!==1)return bad("تعذر الحذف النهائي. راجع حالة الطلب وأعد المحاولة.",409);
   }else return bad("إجراء غير صحيح.");
   return json({ok:true});
 }
 if(p==="/api/admin/offers"&&req.method==="POST"){
   if(!(await auth(req,env)))return bad("غير مصرح.",401);
   await initDB(env);const d=await readJSON(req);if(!d)return bad("بيانات غير صحيحة.");
   const title=clean(d.title,160),titleEn=clean(d.titleEn,160),description=clean(d.description,1500),descriptionEn=clean(d.descriptionEn,1500),imageMediaId=clean(d.imageMediaId,80),startDate=clean(d.startDate,20),endDate=clean(d.endDate,20),buttonText=clean(d.buttonText||"احجز الآن",60),buttonTextEn=clean(d.buttonTextEn||"Book Now",60),buttonLink=clean(d.buttonLink||"/booking",250);
   if(!title)return bad("اكتب عنوان العرض.");
   await env.DB.prepare("INSERT INTO offers(created_at,title,title_en,description,description_en,image_media_id,start_date,end_date,button_text,button_text_en,button_link,visible) VALUES(?,?,?,?,?,?,?,?,?,?,?,1)").bind(Date.now(),title,titleEn,description,descriptionEn,imageMediaId,startDate,endDate,buttonText,buttonTextEn,buttonLink).run();
   return json({ok:true});
 }
 const offerAction=p.match(/^\/api\/admin\/offers\/(\d+)$/);
 if(offerAction&&req.method==="POST"){
   if(!(await auth(req,env)))return bad("غير مصرح.",401);
   await initDB(env);const d=await readJSON(req);if(!d)return bad("بيانات غير صحيحة.");
   const id=Number(offerAction[1]),action=clean(d.action,30);
   if(action==="toggle")await env.DB.prepare("UPDATE offers SET visible=CASE visible WHEN 1 THEN 0 ELSE 1 END WHERE id=?").bind(id).run();
   else if(action==="delete")await env.DB.prepare("DELETE FROM offers WHERE id=?").bind(id).run();
   else if(action==="update"){
     const title=clean(d.title,160),titleEn=clean(d.titleEn,160),description=clean(d.description,1500),descriptionEn=clean(d.descriptionEn,1500),startDate=clean(d.startDate,20),endDate=clean(d.endDate,20),buttonText=clean(d.buttonText||"احجز الآن",60),buttonTextEn=clean(d.buttonTextEn||"Book Now",60),buttonLink=clean(d.buttonLink||"/booking",250);
     if(!title)return bad("اكتب عنوان العرض.");
     const imageMediaId=clean(d.imageMediaId,80);
     if(imageMediaId)await env.DB.prepare("UPDATE offers SET title=?,title_en=?,description=?,description_en=?,start_date=?,end_date=?,button_text=?,button_text_en=?,button_link=?,image_media_id=? WHERE id=?").bind(title,titleEn,description,descriptionEn,startDate,endDate,buttonText,buttonTextEn,buttonLink,imageMediaId,id).run();
     else await env.DB.prepare("UPDATE offers SET title=?,title_en=?,description=?,description_en=?,start_date=?,end_date=?,button_text=?,button_text_en=?,button_link=? WHERE id=?").bind(title,titleEn,description,descriptionEn,startDate,endDate,buttonText,buttonTextEn,buttonLink,id).run();
   }else return bad("إجراء غير صحيح.");
   return json({ok:true});
 }
 if(p==="/api/admin/events"&&req.method==="POST"){
   if(!(await auth(req,env)))return bad("غير مصرح.",401);
   await initDB(env);const d=await readJSON(req);if(!d)return bad("بيانات غير صحيحة.");
   const titleAr=clean(d.titleAr,160),titleEn=clean(d.titleEn,160),descriptionAr=clean(d.descriptionAr,1500),descriptionEn=clean(d.descriptionEn,1500),locationAr=clean(d.locationAr,180),locationEn=clean(d.locationEn,180);
   const availability=clean(d.availability||"available",20),imageMediaId=clean(d.imageMediaId,80),startDate=clean(d.startDate,20),endDate=clean(d.endDate,20),buttonTextAr=clean(d.buttonTextAr||"اعرف التفاصيل",60),buttonTextEn=clean(d.buttonTextEn||"View Details",60),buttonLink=clean(d.buttonLink||"/contact",250);
   if(!titleAr)return bad("اكتب اسم الحدث بالعربي.");
   if(!["available","unavailable","coming"].includes(availability))return bad("حالة التوفر غير صحيحة.");
   await env.DB.prepare("INSERT INTO service_events(created_at,title_ar,title_en,description_ar,description_en,location_ar,location_en,availability,image_media_id,start_date,end_date,button_text_ar,button_text_en,button_link,visible) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)").bind(Date.now(),titleAr,titleEn,descriptionAr,descriptionEn,locationAr,locationEn,availability,imageMediaId,startDate,endDate,buttonTextAr,buttonTextEn,buttonLink).run();
   return json({ok:true});
 }
 const eventAction=p.match(/^\/api\/admin\/events\/(\d+)$/);
 if(eventAction&&req.method==="POST"){
   if(!(await auth(req,env)))return bad("غير مصرح.",401);
   await initDB(env);const d=await readJSON(req);if(!d)return bad("بيانات غير صحيحة.");
   const id=Number(eventAction[1]),action=clean(d.action,30);
   if(action==="toggle")await env.DB.prepare("UPDATE service_events SET visible=CASE visible WHEN 1 THEN 0 ELSE 1 END WHERE id=?").bind(id).run();
   else if(action==="delete")await env.DB.prepare("DELETE FROM service_events WHERE id=?").bind(id).run();
   else if(action==="update"){
     const titleAr=clean(d.titleAr,160),titleEn=clean(d.titleEn,160),descriptionAr=clean(d.descriptionAr,1500),descriptionEn=clean(d.descriptionEn,1500),locationAr=clean(d.locationAr,180),locationEn=clean(d.locationEn,180);
     const availability=clean(d.availability||"available",20),startDate=clean(d.startDate,20),endDate=clean(d.endDate,20),buttonTextAr=clean(d.buttonTextAr||"اعرف التفاصيل",60),buttonTextEn=clean(d.buttonTextEn||"View Details",60),buttonLink=clean(d.buttonLink||"/contact",250),imageMediaId=clean(d.imageMediaId,80);
     if(!titleAr)return bad("اكتب اسم الحدث بالعربي.");
     if(!["available","unavailable","coming"].includes(availability))return bad("حالة التوفر غير صحيحة.");
     if(imageMediaId)await env.DB.prepare("UPDATE service_events SET title_ar=?,title_en=?,description_ar=?,description_en=?,location_ar=?,location_en=?,availability=?,start_date=?,end_date=?,button_text_ar=?,button_text_en=?,button_link=?,image_media_id=? WHERE id=?").bind(titleAr,titleEn,descriptionAr,descriptionEn,locationAr,locationEn,availability,startDate,endDate,buttonTextAr,buttonTextEn,buttonLink,imageMediaId,id).run();
     else await env.DB.prepare("UPDATE service_events SET title_ar=?,title_en=?,description_ar=?,description_en=?,location_ar=?,location_en=?,availability=?,start_date=?,end_date=?,button_text_ar=?,button_text_en=?,button_link=? WHERE id=?").bind(titleAr,titleEn,descriptionAr,descriptionEn,locationAr,locationEn,availability,startDate,endDate,buttonTextAr,buttonTextEn,buttonLink,id).run();
   }else return bad("إجراء غير صحيح.");
   return json({ok:true});
 }
 if(p==="/api/admin/gallery"&&req.method==="POST"){
   if(!(await auth(req,env)))return bad("غير مصرح.",401);
   await initDB(env);
   let form;try{form=await req.formData()}catch{return bad("تعذر قراءة البيانات.");}
   const file=form.get("file"),caption=clean(form.get("caption"),180);
   if(!(file instanceof File)||!file.type.startsWith("image/"))return bad("اختار صورة صحيحة.");
   if(file.size>5*1024*1024)return bad("حجم الصورة يجب ألا يتجاوز 5MB.");
   const mediaId=crypto.randomUUID().replace(/-/g,""),bytes=new Uint8Array(await file.arrayBuffer());
   const maxRow=await env.DB.prepare("SELECT COALESCE(MAX(sort_order),0) AS mx FROM gallery_items").first();
   await env.DB.batch([
     env.DB.prepare("INSERT INTO media_assets(id,created_at,filename,content_type,size,kind,data) VALUES(?,?,?,?,?,?,?)").bind(mediaId,Date.now(),clean(file.name,200),file.type,file.size,"gallery",bytes),
     env.DB.prepare("INSERT INTO gallery_items(created_at,media_id,caption,visible,sort_order) VALUES(?,?,?,?,?)").bind(Date.now(),mediaId,caption,1,Number(maxRow?.mx||0)+1)
   ]);
   return json({ok:true});
 }
 const galleryAction=p.match(/^\/api\/admin\/gallery\/(\d+)$/);
 if(galleryAction&&req.method==="POST"){
   if(!(await auth(req,env)))return bad("غير مصرح.",401);
   await initDB(env);const d=await readJSON(req);if(!d)return bad("بيانات غير صحيحة.");
   const id=Number(galleryAction[1]),action=clean(d.action,30);
   if(action==="toggle")await env.DB.prepare("UPDATE gallery_items SET visible=CASE visible WHEN 1 THEN 0 ELSE 1 END WHERE id=?").bind(id).run();
   else if(action==="delete")await env.DB.prepare("DELETE FROM gallery_items WHERE id=?").bind(id).run();
   else if(action==="up")await env.DB.prepare("UPDATE gallery_items SET sort_order=sort_order-1 WHERE id=?").bind(id).run();
   else if(action==="down")await env.DB.prepare("UPDATE gallery_items SET sort_order=sort_order+1 WHERE id=?").bind(id).run();
   else return bad("إجراء غير صحيح.");
   return json({ok:true});
 }
  const m=p.match(/^\/api\/admin\/status\/(bookings|parts|contacts)\/(\d+)$/);
 if(m&&req.method==="POST"){
   if(!(await auth(req,env)))return bad("غير مصرح.",401);
   await initDB(env);const d=await readJSON(req),status=clean(d?.status,20);
   if(!["new","contacted","confirmed","completed","cancelled"].includes(status))return bad("حالة غير صحيحة.");
   const table=m[1]==="parts"?"parts_requests":m[1]==="contacts"?"contact_requests":"bookings";
   await env.DB.prepare(`UPDATE ${table} SET status=? WHERE id=?`).bind(status,Number(m[2])).run();
   return json({ok:true});
 }
 return bad("API غير موجود.",404);
}
export default{
 async fetch(req,env,ctx){
   const url=new URL(req.url);
   if(url.hostname==="www.esoticaegypt.com"||url.hostname==="esotica-auto-egypt.pages.dev"){
     const primary=new URL(req.url);
     primary.protocol="https:";
     primary.hostname="esoticaegypt.com";
     primary.port="";
     return Response.redirect(primary.toString(),308);
   }
   if(url.pathname==='/rewards'||url.pathname.startsWith('/rewards/'))return rewards27(req,env,url);
   const english=englishPage(url);
   if(english&&(req.method==="GET"||req.method==="HEAD"))return serveEnglishPage(req,env,url,english);
   if((url.pathname==="/en"||url.pathname.startsWith("/en/"))&&!english)return new Response("Page not found",{status:404,headers:{"content-type":"text/plain; charset=utf-8"}});
   if(url.pathname==="/sitemap.xml"){
     return env.ASSETS.fetch(new Request(new URL("/sitemap.xml",url),req));
   }
   if(url.pathname==="/robots.txt"){
     return new Response("User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: https://esoticaegypt.com/sitemap.xml\n",{status:200,headers:{"content-type":"text/plain; charset=utf-8","cache-control":"public, max-age=300"}});
   }
   try{
     if(url.pathname.startsWith("/api/"))return await handleAPI(req,env,url,ctx);
     if(url.pathname==="/admin"||url.pathname==="/admin/")return env.ASSETS.fetch(new Request(new URL("/admin/",url),req));
     if(url.pathname==="/admin/login")return Response.redirect(new URL("/admin",url),302);
     return env.ASSETS.fetch(req);
   }catch(e){
     console.error(e);
     if(isPublicFormPath(url.pathname))return publicFormError("SERVER_ERROR",null,500);
     if(url.pathname.startsWith("/api/"))return bad("حدث خطأ في الخادم. راجع ربط DB وإعدادات Cloudflare.",500);
     return new Response("Server error",{status:500});
   }
 }
}

// Esotica Rewards 2027: isolated campaign data, same administrator session.
const rewards27=(()=>{
function validRewardSlot(day,time){
 return /^2027-01-\d{2}$/.test(day)&&day>='2027-01-10'&&day<='2027-01-31'&&validTime(time)&&!validateBookingDate(day,time)
}
const EXPIRES=Date.parse('2027-02-01T00:00:00+02:00'), WEEK=7*86400000
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}})
const bad=(error,status=400)=>json({error},status)
const rand=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>x.toString(16).padStart(2,'0')).join('')
const phone=s=>{
 let v=String(s??'').trim().replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/[\s()+-]/g,'').replace(/^(?:00)?20(?=1)/,'0').replace(/^1(?=\d{9}$)/,'01')
 return /^01[0125]\d{8}$/.test(v)?v:''
}
function result(r){
 const p=r.position
 if(r.sharedVoucher)return {tier:'L',code:'ESO-2027-L-'+r.serial}
 if(!p||!r.opened)return {}
 const [tier,i]=p===1?['G',1]:p<=5?['S',p-1]:p<=65?['F',p-5]:['L',p-65]
 return {tier,code:'ESO-2027-'+tier+String(i).padStart(3,'0')+'-'+r.serial}
}
const branch='فرع المنطقة الصناعية بالتجمع الثالث'
const prizes={G:'صيانة مجانية بالكامل (زيت المحرك وفلتر الزيت وفلتر الهواء)',S:'خصم ٥٠٪ على إجمالي الفاتورة شامل المصنعية وقطع الغيار',F:'فحص شامل مجاني',L:'خصم ٥٠٪ على المصنعية فقط'}
const inputText=(s,n)=>typeof s==='string'?s.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,' ').trim().replace(/\s+/g,' ').slice(0,n):''
function eligibleList(rows){
 const denied=new Set(),seen=new Set(),data=[]
 for(const x of rows){
  const p=phone(x?.phone),id=String(x?.id||'').trim(),label=String(x?.branch||'').toLowerCase().trim().replace(/\s+/g,' ')
  const valid=['المنطقة الصناعية فقط','الصناعية فقط','المصانع فقط','industrial_only','industrial only'].includes(label)
  if(!valid){if(p)denied.add('p'+p);if(id)denied.add('i'+id)}
  else if(p&&id&&id.length<=80)data.push({phone:p,id,name:inputText(x.name,100)})
 }
 return data.filter(x=>{
  const p='p'+x.phone,i='i'+x.id
  if(denied.has(p)||denied.has(i)||seen.has(p)||seen.has(i))return false
  seen.add(p);seen.add(i);return true
 })
}
const matchMember='m.token=c.token AND m.phone=c.phone AND m.customer_id=c.customer_id AND m.source_branch=\'industrial_only\''
function waText(row,info){
 const gift=result(row)
 return ['أهلًا إيزوتيكا، بطلب تأكيد حجز هدية السنة الجديدة.',branch,'الاسم — '+info.client,'الموبايل — '+row.phone,'العربية — '+[info.make,info.model,info.car_year].join(' '),'الموعد المطلوب — '+info.visit_day+' الساعة '+info.visit_time+' بتوقيت القاهرة','الهدية — '+prizes[gift.tier],'كود الهدية — '+gift.code].join('\n')
}

// Import the private roster only from the authenticated administration page.
// A pool ticket has no customer until assigned by staff or booked by its recipient.
const campaignDigest='8a64867b38724b57a92b15695839e105f44a14b6893d8e6c490ac88d89f6bbc3'
async function campaign(db,b,now,staff,settings){
 const sql=(q,...a)=>db.prepare(q).bind(...a)
 const get=(q,...a)=>sql(q,...a).first()
 const action=b.action, token=String(b.token||'')
 const exists=!!await get("SELECT 1 FROM sqlite_master WHERE type='table' AND name='masane27_tickets'")
 if(!exists&&!staff)return null
 if(staff&&!exists)await db.batch([
  sql("CREATE TABLE IF NOT EXISTS masane27_people(id TEXT PRIMARY KEY,phone TEXT NOT NULL,category INTEGER NOT NULL CHECK(category IN(0,1,2)),reason TEXT NOT NULL,name TEXT NOT NULL,last_branch TEXT NOT NULL)"),
  sql("CREATE INDEX IF NOT EXISTS masane27_tel ON masane27_people(phone)"),
  sql("CREATE TABLE IF NOT EXISTS masane27_tickets(token TEXT PRIMARY KEY,position INTEGER UNIQUE NOT NULL,serial TEXT UNIQUE NOT NULL,customer_id TEXT UNIQUE REFERENCES masane27_people(id),phone TEXT UNIQUE,sent INTEGER,visited INTEGER,opened INTEGER,client TEXT,make TEXT,model TEXT,car_year TEXT,visit_day TEXT,visit_time TEXT,requested INTEGER,confirmed INTEGER,arrived INTEGER,used INTEGER,CHECK(used IS NULL OR confirmed IS NOT NULL),CHECK(confirmed IS NULL OR requested IS NOT NULL))")
 ])
 const active=!!await get("SELECT 1 FROM masane27_tickets LIMIT 1")
 if(staff&&action==='install'){
  if(active)return bad('تم التفعيل بالفعل. لا يمكن تكرار التوزيع.')
  if(now>=EXPIRES)return bad('انتهت الحملة')
  if(typeof b.file!=='string')return bad('اختر ملف التفعيل')
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(b.file))),n=>n.toString(16).padStart(2,'0')).join('')
  if(hash!==campaignDigest)return bad('استخدم ملف Esotica-Activate.json الأصلي بدون تعديل')
  const {directory,pool}=JSON.parse(b.file)
  if(await get('SELECT 1 FROM esotica_rewards27_customers LIMIT 1'))return bad('توجد دعوات سابقة. راجعها قبل تفعيل الحملة لتجنب تكرار الجوائز.',409)
  const tasks=[]
  for(const [rows,insert] of [[directory,'INSERT INTO masane27_people SELECT value->>0,value->>1,value->>2,value->>3,value->>4,value->>5 FROM json_each(?)'],[pool,'INSERT INTO masane27_tickets(token,position,serial) SELECT value->>0,value->>1,value->>2 FROM json_each(?)']]){
   for(let i=0;i<rows.length;i+=160)tasks.push(sql(insert+' WHERE NOT EXISTS (SELECT 1 FROM esotica_rewards27_customers)',JSON.stringify(rows.slice(i,i+160))))
  }
  await db.batch(tasks)
  if(!await get('SELECT 1 FROM masane27_tickets LIMIT 1'))return bad('توجد دعوات أخرى، لم يتم التفعيل.',409)
 }else if(!active)return null
 // A shared reveal is a lead, never a reservation or a claim on a prize.
 const prepareOpens=async()=>{await sql("CREATE TABLE IF NOT EXISTS masane27_opens(phone TEXT PRIMARY KEY, customer_id TEXT NOT NULL, first_open INTEGER NOT NULL, last_open INTEGER NOT NULL, opens INTEGER NOT NULL)").run()}
 const ticket=()=>get("SELECT * FROM masane27_tickets WHERE token=?",token)
 const user=async p=>p&&await get("SELECT id,phone FROM masane27_people WHERE phone=? AND category IN (1,2) AND reason='' ",p)
 const details=r=>result({...r,opened:1,sharedVoucher:r.position>66})
 const cleanCode=v=>normalizePublicDigits(String(v||'')).toUpperCase().replace(/[^A-Z0-9]/g,'')
 if(staff){
  let message=action==='install'?'تم تفعيل الروابط. لم تُرسل أي رسالة.':''
  if(action==='lookup'){
   const q=normalizePublicDigits(String(b.query||'')).trim()
   if(!q||q.length>100)return bad('اكتب رقم العميل أو الموبايل')
   const found=(await sql("SELECT * FROM masane27_people WHERE id=? OR (phone<>'' AND phone=?) ORDER BY reason='' DESC,id",q,phone(q)).all()).results
   return json({found})
  }
  if(action==='settings')return null
  if(!['list','install'].includes(action)){
   if(now>=EXPIRES)return bad('انتهت الحملة')
   const r=await ticket()
   if(!r)return bad('الدعوة غير موجودة')
   const p=phone(b.phone)
   let cmd
   if(action==='assign'){
    if(r.position>=66)return bad('رابط الخصم مشترك ولا يرتبط بعميل واحد')
    const person=await user(p)
    if(!person)return bad('الرقم غير مؤهل أو يحتاج مراجعة.')
    cmd=sql("UPDATE OR IGNORE masane27_tickets SET customer_id=?,phone=?,sent=? WHERE token=? AND customer_id IS NULL AND requested IS NULL AND (opened IS NOT NULL OR visited IS NULL OR visited>?)",person.id,p,now,token,now-WEEK)
    message='تم ربط الرابط بالرقم فقط. لم تُرسل أي رسالة.'
   }else if(['confirm','arrive','redeem'].includes(action)){
    if(!r.requested||!p||p!==r.phone||cleanCode(b.code)!==cleanCode(details(r).code))return bad('راجع رقم صاحب الحجز والكود.')
    const steps={confirm:'confirmed=? WHERE token=? AND confirmed IS NULL AND requested IS NOT NULL',arrive:'arrived=? WHERE token=? AND confirmed IS NOT NULL AND arrived IS NULL',redeem:'used=? WHERE token=? AND arrived IS NOT NULL AND used IS NULL'}
    cmd=sql('UPDATE masane27_tickets SET '+steps[action],now,token)
    message={confirm:'تم تأكيد الحجز واستلام واتساب',arrive:'تم تسجيل الحضور',redeem:'تم صرف الهدية'}[action]
   }else return bad('الإجراء غير متاح مع التوزيع الحالي')
   if(!(await cmd.run()).meta.changes)return bad('الرقم مرتبط بدعوة أخرى أو تغيّرت حالة الدعوة.',409)
  }
  const rows=(await sql('SELECT t.*,p.name,p.category FROM masane27_tickets t LEFT JOIN masane27_people p ON t.customer_id=p.id ORDER BY t.position').all()).results
  await prepareOpens()
  const activity=(await sql('SELECT o.*,p.name,p.category FROM masane27_opens o LEFT JOIN masane27_people p ON p.id=o.customer_id ORDER BY o.last_open DESC').all()).results
  const leads=new Map(activity.map(o=>[o.phone,o]))
  const records=rows.map(r=>{
   const o=r.position>66?leads.get(r.phone):null
   if(o)leads.delete(r.phone)
   return {...r,...details(r),shared:r.position===66,sharedVoucher:r.position>66,source_branch:r.category||0,whatsapp_received:r.confirmed,
    ...(o?{opened:Math.min(r.opened||o.first_open,o.first_open),visited:Math.min(r.visited||o.first_open,o.first_open),opens:o.opens,last_open:o.last_open}:{})}
  })
  for(const o of leads.values())records.push({...o,opened:o.first_open,visited:o.first_open,openOnly:true,tier:'L',source_branch:o.category})
  return json({pool:true,locked:true,settings:await settings(),message,rows:records})
 }
 const r=await ticket()
 if(!r)return bad('رابط الدعوة غير صحيح',404)
 if(r.position>66)return bad('رابط الدعوة غير صحيح',404)
 const shared=r.position===66
 const start=r.sent||r.visited||now
 if(!r.opened&&(now>=EXPIRES||(!shared&&start<=now-WEEK)))return bad('انتهت مهلة فتح الهدية.',410)
 const opts=await settings()
 const view=row=>({autoReveal:true,shared,...result({...row,sharedVoucher:row.position>66}),booked:!!row.requested,confirmed:!!row.confirmed,used:!!row.used,expired:now>=EXPIRES,until:shared?EXPIRES:Math.min((row.sent||row.visited||now)+WEEK,EXPIRES),settings:opts})
 if(shared&&action==='visit'){
  if(now>=EXPIRES)return bad('انتهت الحملة.',410)
  await sql('UPDATE masane27_tickets SET visited=COALESCE(visited,?) WHERE token=?',now,token).run()
  return json({shared:true,identify:true,until:EXPIRES,settings:opts})
 }
 if(shared&&action==='open'){
  if(now>=EXPIRES)return bad('انتهت الحملة.',410)
  const p=phone(b.phone)
  if(!p)return bad('اكتب رقم موبايل مصري صحيح لفتح الهدية.')
  const person=await user(p)
  if(!person)return bad('راجع رقم الموبايل المسجّل للعرض مع الفرع.',403)
  await prepareOpens()
  await db.batch([
   sql('INSERT INTO masane27_opens (phone,customer_id,first_open,last_open,opens) VALUES(?,?,?,?,1) ON CONFLICT(phone) DO UPDATE SET last_open=MAX(last_open,excluded.last_open),opens=opens+1',p,person.id,now,now),
   sql('UPDATE masane27_tickets SET visited=COALESCE(visited,?),opened=COALESCE(opened,?) WHERE token=?',now,now,token)
  ])
  return json(view({...r,opened:now}))
 }
 if(action==='visit'||action==='open'){
  const q=action==='open'?'opened=COALESCE(opened,?),':''
  const row=await get('UPDATE masane27_tickets SET '+q+'visited=COALESCE(visited,?) WHERE token=? RETURNING *',...(q?[now]:[]),now,token)
  return json(view(row))
 }
 if(shared&&action==='resume')return bad('احتفظ بكودك الخاص أو راجع خدمة العملاء.',403)
 if(!r.opened||r.used||r.confirmed||now>=EXPIRES)return bad('الحجز غير متاح لهذه الدعوة.',409)
 const p=phone(b.phone), person=await user(p)
 if(!person||(r.phone&&r.phone!==p))return bad('راجع رقم الموبايل المسجّل بفرع المنطقة الصناعية مع خدمة العملاء.',403)
 if(action==='book'){
  const client=inputText(b.name,80),make=inputText(b.make,45),model=inputText(b.model,65),year=normalizePublicDigits(b.year),day=String(b.day||''),time=String(b.time||'')
  if(!/\p{L}/u.test(client)||client.length<2||!/[\p{L}\p{N}]/u.test(make)||!/[\p{L}\p{N}]/u.test(model)||!validYear(year)||Number(year)>2027)return bad('راجع الاسم وبيانات العربية.')
  if(!validRewardSlot(day,time))return bad('اختار يوم عمل من ١٠ إلى ٣١ يناير ٢٠٢٧ وموعد متاح من ١٠ صباحًا لـ٦ مساءً.')
  if(shared){
   // Each successful request gets a private voucher, never a public link.
   const voucher='private-'+rand(16)
   const saved=await sql(`INSERT OR IGNORE INTO masane27_tickets
    (token,position,serial,customer_id,phone,client,make,model,car_year,visit_day,visit_time,requested,visited,opened)
    SELECT ?,MAX(position)+1,?,?,?,?,?,?,?,?,?,?,?,? FROM masane27_tickets`,voucher,rand(8).toUpperCase(),person.id,p,client,make,model,year,day,time,now,now,now).run()
   if(!saved.meta.changes)return bad('الرقم مرتبط بدعوة أو حجز سابق. راجع خدمة العملاء.',409)
   const row=await get('SELECT * FROM masane27_tickets WHERE token=?',voucher)
   return json({...view(row),message:waText({...row,sharedVoucher:true},row)})
  }
  const u=await sql('UPDATE OR IGNORE masane27_tickets SET customer_id=?,phone=?,client=?,make=?,model=?,car_year=?,visit_day=?,visit_time=?,requested=? WHERE token=? AND (phone IS NULL OR phone=?) AND requested IS NULL AND opened IS NOT NULL',person.id,p,client,make,model,year,day,time,now,token,p).run()
  if(!u.meta.changes)return bad('تم تسجيل طلب بالفعل. راجع خدمة العملاء.',409)
 }
 const row=await ticket()
 if(!row.requested||row.phone!==p)return bad('راجع بيانات الحجز.')
 return json({...view(row),message:waText(row,row)})
}

async function api(req,env,now=Date.now()){
 const path=new URL(req.url).pathname
 if(req.method!=='POST'||req.headers.get('content-type')!=='application/json'||(req.headers.get('origin')&&req.headers.get('origin')!==new URL(req.url).origin))return bad('طلب غير مسموح',403)
 const body=await req.text()
 if(body.length>720000)return bad('الملف كبير جدًا')
 const b=JSON.parse(body)
 if(!b||typeof b!=='object')return bad('طلب غير صالح')
 const db=env.DB,sql=(q,...args)=>db.prepare(q).bind(...args)
 const settings=async()=>{const s=await sql('SELECT whatsapp,address,map FROM esotica_rewards27_settings WHERE id=1').first()||{};return {...s,whatsapp:s.whatsapp||'201110444528'}}
 if(path==='/rewards/api/admin'){
  const authorized=await auth(req,env)
  if(!authorized)return bad('الدخول متاح لمسؤول الحملة فقط.',403)
  await db.batch(["CREATE TABLE IF NOT EXISTS esotica_rewards27_customers (\n phone TEXT PRIMARY KEY NOT NULL,\n customer_id TEXT UNIQUE NOT NULL,\n name TEXT NOT NULL,\n token TEXT UNIQUE NOT NULL,\n serial TEXT UNIQUE NOT NULL,\n position INTEGER UNIQUE,\n sent INTEGER, visited INTEGER, opened INTEGER, booked INTEGER, confirmed INTEGER, used INTEGER,\n CHECK(sent IS NULL OR position IS NOT NULL),\n CHECK(opened IS NULL OR sent IS NOT NULL),\n CHECK(used IS NULL OR opened IS NOT NULL)\n);","CREATE TABLE IF NOT EXISTS esotica_rewards27_settings (\n id INTEGER PRIMARY KEY CHECK(id=1),\n whatsapp TEXT NOT NULL, address TEXT NOT NULL, map TEXT NOT NULL\n);","CREATE TABLE IF NOT EXISTS esotica_rewards27_industrial (\n token TEXT PRIMARY KEY NOT NULL, phone TEXT NOT NULL, customer_id TEXT NOT NULL,\n source_branch TEXT NOT NULL CHECK(source_branch='industrial_only'), verified_at INTEGER NOT NULL,\n client TEXT, make TEXT, model TEXT, car_year TEXT, visit_day TEXT, visit_time TEXT,\n requested INTEGER, whatsapp_received INTEGER\n)"].map(q=>db.prepare(q).bind()))
  if(!['settings'].includes(b.action)){
   const response=await campaign(db,b,now,true,settings)
   if(response)return response
  }
  const {action,token}=b
  let message=''
  if(action==='import'||action==='verify'){
   if(!Array.isArray(b.rows)||!b.rows.length||b.rows.length>5000)return bad('اختر من ١ إلى ٥٠٠٠ سجل')
   const locked=!!await sql('SELECT 1 FROM esotica_rewards27_customers WHERE position IS NOT NULL LIMIT 1').first()
   if(locked&&action==='import')return bad('تم تثبيت السحب بالفعل')
   const rows=eligibleList(b.rows).map(x=>({...x,token:btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16)))).replaceAll('+','-').replaceAll('/','_').slice(0,22),serial:rand(8).toUpperCase()}))
   if(!rows.length)return bad('لا يوجد عميل مؤهل. راجع رقم الموبايل ورقم العميل وعمود الفرع «المنطقة الصناعية فقط».')
   const batches=[]
   for(let i=0;i<rows.length;i+=150){
    const chunk=JSON.stringify(rows.slice(i,i+150))
    if(action==='import')batches.push(sql(`INSERT OR IGNORE INTO esotica_rewards27_customers(phone,customer_id,name,token,serial)
     SELECT value->>'phone',value->>'id',value->>'name',value->>'token',value->>'serial' FROM json_each(?)
     WHERE NOT EXISTS(SELECT 1 FROM esotica_rewards27_customers WHERE position IS NOT NULL) AND NOT EXISTS (SELECT 1 FROM masane27_tickets)`,chunk))
    batches.push(sql(`INSERT OR IGNORE INTO esotica_rewards27_industrial(token,phone,customer_id,source_branch,verified_at)
     SELECT c.token,c.phone,c.customer_id,'industrial_only',? FROM json_each(?) j
     JOIN esotica_rewards27_customers c ON c.phone=(j.value->>'phone') AND c.customer_id=(j.value->>'id')`,now,chunk))
   }
   const count=(await db.batch(batches)).reduce((sum,r,i)=>sum+(action==='verify'||i%2===1?r.meta.changes:0),0)
   message='تم اعتماد '+count+' عميل • مكرر أو غير مطابق أو غير مؤهل '+(b.rows.length-count)
  }else if(action==='remove'){
   await db.batch([sql('DELETE FROM esotica_rewards27_industrial WHERE token=? AND token IN (SELECT token FROM esotica_rewards27_customers WHERE position IS NULL)',token),sql('DELETE FROM esotica_rewards27_customers WHERE token=? AND position IS NULL',token)])
  }else if(action==='draw'){
   const change=await sql(`WITH ranked AS MATERIALIZED (SELECT phone,row_number() OVER(ORDER BY random()) n FROM esotica_rewards27_customers)
    UPDATE esotica_rewards27_customers SET position=(SELECT n FROM ranked WHERE ranked.phone=esotica_rewards27_customers.phone)
    WHERE position IS NULL AND (SELECT count(*) FROM ranked)=? AND (SELECT count(*) FROM ranked)>=65
    AND NOT EXISTS (SELECT 1 FROM esotica_rewards27_customers c LEFT JOIN esotica_rewards27_industrial m ON ${matchMember} WHERE m.token IS NULL OR c.position IS NOT NULL)`,b.count).run()
   if(!change.meta.changes)return bad('راجع القائمة. يلزم ٦٥ عميلًا على الأقل ولا يمكن إعادة التوزيع.')
   message='تم تثبيت التوزيع العشوائي لكل الدعوات.'
  }else if(action==='settings'){
   const map=String(b.map||'').trim(),wa=phone(b.whatsapp)
   if(b.whatsapp&&!wa)return bad('رقم واتساب غير صحيح')
   if(map&&!/^https:\/\/(maps\.app\.goo\.gl\/|goo\.gl\/maps\/|(?:www\.)?google\.com(?:\.eg)?\/maps|maps\.google\.com\/)/i.test(map))return bad('أدخل رابط خرائط جوجل صحيحًا')
   await sql('INSERT OR REPLACE INTO esotica_rewards27_settings VALUES(1,?,?,?)',wa?'2'+wa:'',String(b.address||'').slice(0,250),map.slice(0,900)).run()
   message='تم حفظ بيانات الفرع'
   const current=await campaign(db,{action:'list'},now,true,settings)
   if(current)return json({...await current.json(),message})
  }else if(action==='activate'){
   if(now>=EXPIRES||!Array.isArray(b.tokens)||!b.tokens.length||b.tokens.length>5000)return bad('راجع الدعوات المحددة')
   const changes=await sql('UPDATE esotica_rewards27_customers SET sent=? WHERE position IS NOT NULL AND sent IS NULL AND token IN (SELECT token FROM esotica_rewards27_industrial) AND token IN (SELECT value FROM json_each(?))',now,JSON.stringify(b.tokens)).run()
   message='تم تفعيل '+changes.meta.changes+' دعوة. صدّر القائمة وأرسل الروابط بنفسك.'
  }else if(['send','redeem','confirm'].includes(action)){
   if(now>=EXPIRES)return bad('انتهت الحملة')
   const row=await sql('SELECT * FROM esotica_rewards27_customers WHERE token=?',token).first()
   if(!row?.position)return bad('لم يتم تثبيت السحب')
   const member=await sql('SELECT * FROM esotica_rewards27_industrial WHERE token=? AND phone=? AND customer_id=? AND source_branch=?',token,row.phone,row.customer_id,'industrial_only').first()
   if(!member)return bad('العميل غير معتمد لفرع المنطقة الصناعية فقط.')
   if(action!=='send'&&(!row.booked||!member.requested))return bad('لازم العميل يسجّل بياناته وموعد الحجز الأول.')
   if(action==='redeem'&&(!row.confirmed||!member.whatsapp_received))return bad('استلام رسالة واتساب وتأكيد الحجز مطلوبان قبل الصرف.')
   if(action!=='send'&&(!row.opened||phone(b.phone)!==row.phone||String(b.code).trim().toUpperCase()!==result(row).code))return bad('الكود أو رقم الموبايل غير مطابق')
   const q={send:'sent=? WHERE token=? AND sent IS NULL',redeem:'used=? WHERE token=? AND used IS NULL AND opened IS NOT NULL',confirm:'confirmed=? WHERE token=? AND booked IS NOT NULL AND confirmed IS NULL AND used IS NULL'}[action]
   const cmd=sql('UPDATE esotica_rewards27_customers SET '+q,now,token)
   const resultChange=action==='confirm'?(await db.batch([cmd,sql('UPDATE esotica_rewards27_industrial SET whatsapp_received=? WHERE token=? AND whatsapp_received IS NULL AND EXISTS (SELECT 1 FROM esotica_rewards27_customers WHERE token=? AND confirmed=?)',now,token,token,now)]))[0]:await cmd.run()
   if(!resultChange.meta.changes)return bad('تم تنفيذ الإجراء من قبل أو تغيّرت الحالة')
   message={send:'بدأت مهلة السبعة أيام. لم تُرسل أي رسالة تلقائيًا.',redeem:'تم تسجيل استخدام الكود',confirm:'تم تأكيد الحجز'}[action]
  }else if(action!=='list')return bad('طلب غير صالح')
  const {results}=await sql(`SELECT c.*,m.source_branch,m.client,m.make,m.model,m.car_year,m.visit_day,m.visit_time,m.requested,m.whatsapp_received FROM esotica_rewards27_customers c LEFT JOIN esotica_rewards27_industrial m ON ${matchMember} ORDER BY c.rowid`).all()
  return json({message,settings:await settings(),locked:!!results[0]?.position,rows:results.map(({position,serial,...r})=>({...r,...result({...r,position,serial,opened:1})}))})
 }
 if(path!=='/rewards/api/gift'||!['visit','open','book','resume'].includes(b.action)||typeof b.token!=='string'||!/^[A-Za-z0-9_-]{22}$/.test(b.token))return bad('رابط الدعوة غير صحيح',404)
 const campaignResult=await campaign(db,b,now,false,settings)
 if(campaignResult)return campaignResult
 const member=await sql(`SELECT c.*,m.requested,m.whatsapp_received FROM esotica_rewards27_customers c JOIN esotica_rewards27_industrial m ON ${matchMember} WHERE c.token=? AND c.sent IS NOT NULL AND c.sent<=? AND c.position IS NOT NULL`,b.token,now).first()
 if(!member||(!member.opened&&(member.sent<=now-WEEK||now>=EXPIRES)))return bad('الدعوة غير مفعّلة أو انتهت مهلتها. الحملة لعملاء فرع المنطقة الصناعية فقط.',410)
 const opts=await settings()
 const response=r=>{
  const {tier}=result(r)
  return {tier,booked:!!r.requested,confirmed:!!r.confirmed,used:!!r.used,expired:now>=EXPIRES,until:Math.min(r.sent+WEEK,EXPIRES),settings:opts}
 }
 if(b.action==='book'||b.action==='resume'){
  if(!member.opened||member.used||member.confirmed||now>=EXPIRES)return bad('الحجز غير متاح لهذه الدعوة.',409)
  if(!phone(b.phone)||phone(b.phone)!==member.phone)return bad('اكتب رقم الموبايل المسجّل اللي وصلته الدعوة.',403)
  if(b.action==='book'){
   const client=inputText(b.name,80),make=inputText(b.make,45),model=inputText(b.model,65),year=normalizePublicDigits(b.year),day=String(b.day||''),time=String(b.time||'')
   if(!/\p{L}/u.test(client)||client.length<2||!/[\p{L}\p{N}]/u.test(make)||!/[\p{L}\p{N}]/u.test(model)||!validYear(year)||Number(year)>2027)return bad('راجع الاسم وماركة العربية والموديل وسنة الصنع.')
   if(!validRewardSlot(day,time))return bad('اختار يوم عمل من ١٠ إلى ٣١ يناير ٢٠٢٧ وموعد متاح من ١٠ صباحًا لـ٦ مساءً بتوقيت القاهرة.')
   const update=await db.batch([
    sql(`UPDATE esotica_rewards27_industrial SET client=?,make=?,model=?,car_year=?,visit_day=?,visit_time=?,requested=? WHERE token=? AND phone=? AND requested IS NULL AND EXISTS (SELECT 1 FROM esotica_rewards27_customers c WHERE c.token=? AND c.used IS NULL AND c.confirmed IS NULL AND c.opened IS NOT NULL)`,client,make,model,year,day,time,now,b.token,member.phone,b.token),
    sql('UPDATE esotica_rewards27_customers SET booked=? WHERE token=? AND EXISTS (SELECT 1 FROM esotica_rewards27_industrial WHERE token=? AND requested=?)',now,b.token,b.token,now)
   ])
   if(!update[0].meta.changes)return bad('طلب الحجز مسجّل بالفعل. افتح دعوتك مرة تانية لإعادة إرسال الرسالة.',409)
  }
  const info=await sql('SELECT * FROM esotica_rewards27_industrial WHERE token=? AND phone=? AND requested IS NOT NULL',b.token,member.phone).first()
  if(!info)return bad('سجّل بيانات الحجز الأول.')
  const gift=result(member)
  return json({...response({...member,requested:info.requested}),code:gift.code,message:waText(member,info)})
 }
 const field=b.action==='visit'?'visited':'opened'
 const row=await sql('UPDATE esotica_rewards27_customers SET '+field+'=COALESCE('+field+',?) WHERE token=? RETURNING *',now,b.token).first()
 return json(response({...row,requested:member.requested}))
}

const pages={"/rewards":"<!doctype html>\n<html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1, viewport-fit=cover\"><meta name=\"theme-color\" content=\"#070e18\"><meta name=\"referrer\" content=\"no-referrer\"><meta name=\"robots\" content=\"noindex,nofollow\"><meta property=\"og:image\" content=\"https://esoticaegypt.com/rewards27/winter.webp\"><meta property=\"og:title\" content=\"Esotica Rewards 2027\"><meta property=\"og:description\" content=\"هدية السنة الجديدة من إيزوتيكا\"><title>Esotica Rewards 2027 | هدية السنة الجديدة</title>\n<link rel=\"stylesheet\" href=\"/rewards27/style.css?v=jan27-3\"></head>\n<body>\n<main id=\"stage\">\n<div class=\"scene\"><div class=\"land\"></div><div class=\"lid\"></div><div class=\"glow\"></div></div>\n<canvas id=\"snow\"></canvas>\n<header dir=\"ltr\"><img class=\"brand\" src=\"/site/logo.webp?v=20260930-1\" alt=\"Esotica Auto\"></header>\n<button class=\"info\" id=\"rules\" aria-label=\"شروط الهدية\"><svg viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 11v6M12 7v1\"/></svg></button>\n<section id=\"welcome\">\n<div class=\"title\"><div class=\"kicker\" dir=\"ltr\">NEW YEAR REWARDS &nbsp; 2027</div>\n<h1>سنة جديدة، وهدية ليك</h1>\n<p>بنحتفل معاك بافتتاح فرعنا في موقعه الجديد</p></div>\n<button class=\"box\" aria-label=\"افتح صندوق الهدية\" disabled></button>\n<div class=\"control\">\n<button id=\"open\" class=\"primary\" disabled><svg viewBox=\"0 0 24 24\"><path d=\"M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9C-2 9 9-4 12 9c14 0 3-13 0 0Z\"/></svg><span>افتح هديتك</span></button>\n<div class=\"note\" id=\"note\" aria-live=\"polite\"></div>\n</div></section>\n<div id=\"shade\"></div><canvas id=\"fireworks\"></canvas>\n<section id=\"result\" hidden aria-live=\"polite\">\n<div class=\"award\"><div class=\"crown\">♛</div><div class=\"kicker\" id=\"tier\"></div>\n<h2 id=\"prize\"></h2><p id=\"detail\"></p>\n<div class=\"voucher\"><small id=\"status\">كود الهدية</small><button id=\"copy\" title=\"نسخ الكود\"><bdi id=\"code\"></bdi><svg viewBox=\"0 0 24 24\"><rect x=\"8\" y=\"8\" width=\"12\" height=\"13\" rx=\"2\"/><path d=\"M15 5V3H3v13h2\"/></svg></button><small id=\"expiry\">صالحة لحد ٣١ يناير ٢٠٢٧</small></div>\n<button class=\"primary\" id=\"book\">احجز موعدك</button><p id=\"response\" role=\"status\"></p>\n<a id=\"map\" hidden target=\"_blank\" rel=\"noopener noreferrer\">موقع الفرع الجديد</a>\n<p class=\"branch\" id=\"address\"></p>\n<button id=\"again\" hidden>جرّب هدية تانية</button></div></section>\n<footer id=\"preview\" hidden><button id=\"options\">معاينة الجوائز</button></footer>\n</main>\n<dialog id=\"dialog\"><button id=\"close\" aria-label=\"إغلاق\">×</button><div id=\"details\"></div></dialog>\n<script src=\"/rewards27/gift.js?v=masane-flow23-1\"></script></body></html>","/rewards/admin":"<!doctype html><html lang=\"ar\" dir=\"rtl\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><meta name=\"robots\" content=\"noindex,nofollow\"><title>إدارة الحملة | Esotica Rewards</title>\n<style>\nbody{background:#090f18;color:#edf1fa;font:1rem/1.7 Tahoma,Arial,sans-serif;max-width:1320px;margin:auto;padding:22px}h1{margin:0;font-size:1.7rem}header,.bar,#stats{display:flex;align-items:center;flex-wrap:wrap;gap:12px}header{justify-content:space-between;border-bottom:1px solid #373946;padding:12px 0}a,summary,b,strong{color:#f2d39a}summary{cursor:pointer}details,.panel,#stats div{border:1px solid #384150;border-radius:12px;background:#111b29;padding:16px;margin:12px 0}#stats div{flex:1;min-width:90px;margin:0}#stats b{display:block;font-size:1.5rem}button,input,select,textarea{color:inherit;background:#091321;border:1px solid #4f5b6a;padding:9px 12px;border-radius:8px;font:inherit;max-width:100%;box-sizing:border-box}button{cursor:pointer;background:#1e2e42}button:hover{border-color:#e2c187}.gold{background:#e8c688;color:#140e09;font-weight:bold}table{border-collapse:collapse;white-space:nowrap;width:100%}td,th{text-align:right;border-bottom:1px solid #364055;padding:9px;font-size:.93rem}td button{margin:2px;padding:5px 9px}textarea{width:100%;min-height:120px}#msg{position:sticky;top:0;background:#0c1422;color:#ffda95;z-index:3}#msg:not(:empty){padding:12px}p{color:#c6d3dc}#list{overflow:auto}.small{font-size:.92rem;color:#becdde}th{color:#c9d2da}#local{background:#592e16;padding:12px;border-radius:10px}#flow[hidden]{display:none}#flow{margin:20px 0}#flow h2{margin:0;font-size:1.12rem}#flow p{margin:.5em 0;font-size:.9rem}#steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(132px,1fr));gap:8px;margin:12px 0}#steps button{background:#111f2d;text-align:right;padding:12px;border:1px solid #394c5b}#steps button[aria-pressed=true],#steps button:hover{border-color:#eac790;background:#263448}#steps b{display:block;font-size:1.45rem}#scope button[aria-pressed=true]{background:#ead09e;color:#101920;font-weight:bold}#scope{gap:6px}#flow .bar{justify-content:space-between}#flow #scope{justify-content:flex-start}.flag{color:#ffca8c}.paid{color:#80e1c0}#list tr:hover{background:#18293b}#list td{vertical-align:top}#stats{font-size:.86rem}#stats div{padding:9px}#stats b{font-size:1.15rem}@media(max-width:660px){body{padding:10px}#steps{grid-template-columns:repeat(2,minmax(0,1fr))}#list{padding:6px}#scope button{font-size:.9rem;padding:7px}#stats{gap:5px}}</style>\n<header><img src=\"/site/logo.webp?v=20260930-1\" alt=\"Esotica\" width=\"132\"><h1>عرض المصانع ٢٠٢٧</h1><a href=\"/rewards/demo\" target=\"_blank\">تجربة الجوائز</a><a href=\"/admin\">العودة للإدارة</a></header>\n<div id=\"msg\" role=\"status\"></div><div id=\"denied\" hidden><a href=\"/admin\" target=\"_blank\" rel=\"noopener\">تسجيل الدخول بحساب إدارة إيزوتيكا</a><p>بعد تسجيل الدخول، ارجع للصفحة دي واعمل تحديث.</p></div>\n<main hidden id=\"app\">\n<p id=\"local\" hidden>تشغيل محلي للتجربة. الروابط تعمل على هذا الجهاز فقط. لا ترسلها للعملاء.</p>\n<section id=\"installPanel\" class=\"panel\" hidden><h2>تفعيل عرض المصانع</h2><p>اختار ملف Esotica-Activate.json مرة واحدة. هيتفعّل البحث و٦٦ رابط بدون إرسال رسائل. أول ٦٥ رابط فردي، والرابط رقم ٦٦ لخصم المصنعية المشترك.</p><input type=\"file\" id=\"activation\" accept=\".json\"><button class=\"gold\" id=\"install\">تفعيل العرض</button></section>\n<section class=\"panel\"><div class=\"bar\"><h2>الاستعلام عن الهدية</h2><input id=\"find\" style=\"flex:1;min-width:210px\" placeholder=\"موبايل، رقم العميل، كود الهدية أو الرابط\" type=\"search\"><button id=\"check\" class=\"gold\">استعلام</button></div><div id=\"answer\" aria-live=\"polite\" style=\"overflow-wrap:anywhere\"></div></section>\n<details><summary>بيانات فرع المنطقة الصناعية والحجز</summary><p>الرقم الافتراضي هو واتساب الموقع 01110444528. راجع الرسالة وموعد الزيارة مع العميل قبل تأكيد الحجز. لازم تطابق رقم المُرسِل والكود قبل الصرف.</p>\n<div class=\"bar\"><input id=\"wa\" placeholder=\"واتساب الفرع\" dir=\"ltr\"><input id=\"address\" placeholder=\"العنوان الجديد\"><input id=\"map\" placeholder=\"رابط خرائط جوجل\" dir=\"ltr\"><button id=\"save\">حفظ</button></div></details>\n<details id=\"upload\"><summary>إدارة الاستيراد السابق للمصانع فقط</summary>\n<p>استخدم كشف العملاء اللي بيتعاملوا مع فرع المنطقة الصناعية فقط. استبعد أي عميل اتعامل مع فرع تاني. الصق من Excel أو ارفع CSV بترميز UTF-8. ترتيب الأعمدة من الشمال هو الموبايل، الاسم، رقم العميل، الفرع. اكتب «المنطقة الصناعية فقط» في العمود الرابع بعد مراجعة سجل العميل. السجلات من غير رقم عميل أو علامة الفرع هتتستبعد.</p>\n<input id=\"file\" type=\"file\" accept=\".csv,.txt,.tsv\"><textarea id=\"rows\" dir=\"ltr\" placeholder=\"phone,name,customer_id,branch\"></textarea>\n<div class=\"bar\"><button id=\"add\">استيراد ومراجعة</button><button id=\"draw\" class=\"gold\">تثبيت السحب العشوائي</button></div>\n<p>راجع العدد قبل التثبيت. التوزيع على القائمة كلها مرة واحدة، بحد أدنى ٦٥ عميل. بعد التثبيت مش هتقدر تغيّر القائمة أو تعيد السحب.</p></details>\n<section id=\"flow\" hidden><div class=\"bar\"><h2>متابعة العملاء والجوائز</h2><div class=\"bar\" id=\"scope\"><button data-view=\"labor\">خصم ٥٠٪ مصنعية</button><button data-view=\"single\">الجوائز الفردية</button><button data-view=\"all\">كل الروابط والعملاء</button></div></div><div id=\"steps\"></div><p id=\"flowNote\"></p><p class=\"small\">طابق رقم المُرسل والكود قبل تأكيد الحجز. عند الوصول سجّل الحضور، وبعد تطبيق العرض اضغط «تسجيل الاستفادة». تأكيد واتساب يدوي.</p></section><p id=\"tip\">أول ٦٥ رابط لكل منها حجز واحد. اربط الرابط برقم مؤهل قبل الإرسال، أو سيُربط عند أول حجز مؤهل. رابط خصم المصنعية مشترك حتى نهاية يناير، ولكل حجز كود صرف مستقل. مهلة فتح الرابط الفردي ٧ أيام من الربط أو أول زيارة لو الرابط غير مربوط. تأكيد الموعد بعد مطابقة رسالة واتساب، والصرف بعد تسجيل الحضور.</p><details id=\"overview\"><summary>إجمالي الحملة والجوائز المتبقية</summary><div id=\"stats\"></div><p id=\"gifts\"></p></details>\n<div class=\"bar\"><input type=\"search\" id=\"search\" placeholder=\"اسم، موبايل، رقم عميل أو كود\"><select id=\"filter\"><option value=\"\">كل الحالات</option><option value=\"unbooked\">فتح ولم يحجز</option><option value=\"requested\">كل طلبات الحجز</option><option value=\"waitingVisit\">مؤكد ولم يحضر</option><option value=\"waitingUse\">حضر ولم يستفد</option><option value=\"sharedVoucher\">حجوزات خصم المصنعية</option><option value=\"pending\">متاح للإرسال</option><option value=\"arrived\">حضر الفرع</option><option value=\"sent\">تم ربط الرقم يدويًا</option><option value=\"visited\">زار الموقع</option><option value=\"opened\">فتح الهدية</option><option value=\"booked\">بانتظار واتساب والتأكيد</option><option value=\"confirmed\">حجز مؤكد</option><option value=\"used\">استخدم الكود</option><option value=\"expired\">انتهت المهلة</option></select><button id=\"refresh\">تحديث</button><button id=\"batch\">تفعيل نتائج البحث للإرسال</button><button id=\"export\">تصدير القائمة CSV</button></div>\n<div class=\"panel\" id=\"list\"><div class=\"small\" id=\"count\"></div>\n<table><thead><tr><th>العميل</th><th>رقم الموبايل</th><th>الفئة</th><th>الحالة</th><th>الهدية والكود</th><th>المتابعة والحجز والعربية</th><th>الإجراءات</th></tr></thead><tbody id=\"table\"></tbody></table></div>\n<div class=\"bar\"><button id=\"prev\">السابق</button><span id=\"page\"></span><button id=\"next\">التالي</button></div></main>\n<script src=\"/rewards27/admin.js?v=masane-flow23-1\"></script></html>"}
return async (req,env,url)=>{
 try{
  const p=url.pathname.replace(/\/$/,'')
  if(p==='/rewards/api/admin'||p==='/rewards/api/gift')return await api(req,env)
  const content=pages[p==='/rewards/demo'?'/rewards':p]
  if(!content||!['GET','HEAD'].includes(req.method))return new Response('Not found',{status:404})
  return new Response(req.method==='HEAD'?null:content,{headers:{
   'Content-Type':'text/html; charset=UTF-8','Cache-Control':'private, no-store','Referrer-Policy':'no-referrer',
   'X-Robots-Tag':'noindex, nofollow','X-Content-Type-Options':'nosniff',
   'Content-Security-Policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
  }})
 }catch{return bad('تعذر إتمام العملية. حاول مرة أخرى أو تواصل مع الفرع.',400)}
}
})()
