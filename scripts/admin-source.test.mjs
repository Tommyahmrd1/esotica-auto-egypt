import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs/promises";
import vm from "node:vm";

const source=await fs.readFile(new URL("../admin.js",import.meta.url),"utf8");
const escaping=source.slice(source.indexOf("const esc="),source.indexOf("function showLogin"));
const sourceStart=source.indexOf("const ADMIN_SOURCE_NAMES=");
const rendering=source.slice(sourceStart,source.indexOf("function renderTable()",sourceStart));
const context=vm.createContext({});
vm.runInContext(`${escaping}\n${rendering}`,context);

test("source badges escape all external campaign values and constrain their class",()=>{
 const row={source_type:'\"><script>bad</script>',source_label:'<img src=x onerror=bad()>',marketing:{campaignStatus:"tagged",campaignSource:'<img src=x onerror=bad()>',campaignMedium:'<script>bad</script>',campaignName:'</strong><script>bad</script>',adName:'<svg onload=bad()>',adId:"123",postName:'<a href=bad>post</a>',postId:"456"}};
 context.row=row;const html=vm.runInContext("adminLeadSourceBadge(row)",context);
 assert.ok(!/<(?:script|img|svg|a)\b/i.test(html));assert.match(html,/is-legacy/);assert.match(html,/&lt;img/);assert.match(html,/&lt;script/);assert.match(html,/123/);assert.match(html,/456/);
});

test("an object ID or social source alone is not labelled as a paid advertisement",()=>{
 context.row={source_type:"direct",marketing:{campaignStatus:"tagged",campaignSource:"facebook",adId:"123"}};
 const html=vm.runInContext("adminLeadSourceBadge(row)",context);assert.match(html,/فيسبوك/);assert.ok(!/إعلان ممول|مدفوع/.test(html));
 context.row.marketing.campaignMedium="organic_social";assert.match(vm.runInContext("adminLeadSourceText(row)",context),/منشور مجاني/);
 context.row.marketing.campaignMedium="paid_social";assert.match(vm.runInContext("adminLeadSourceText(row)",context),/إعلان ممول بحسب الرابط/);
});

test("unavailable and disabled sources remain distinct from known direct visits",()=>{
 for(const [status,label] of [["unavailable","مصدر الزيارة غير متاح"],["disabled","قياس المصدر غير مفعّل"]]){
  context.row={source_type:"direct",marketing:{campaignStatus:status,campaignSource:"direct"}};
  const text=vm.runInContext("adminLeadSourceText(row)",context);assert.equal(text,label);assert.ok(!text.includes("دخول مباشر"));
 }
 context.row={source_type:"offer",source_label:"Winter offer",marketing:{campaignStatus:"unavailable"}};
 assert.match(vm.runInContext("adminLeadSourceText(row)",context),/عرض — Winter offer/);
});
