"use strict";
/* Klear + Kora AI — localStorage MVP (8 phases) */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=n=>Number(n||0).toLocaleString("en-US");
const fmtDate=(d,o)=>new Date(d).toLocaleDateString("ar-u-nu-latn",o);
const moneyText=n=>"\u2066$"+fmt(n)+"\u2069";
const money=n=>`<span class="money" dir="ltr">$${fmt(n)}</span>`;
const percent=n=>`<span class="percent" dir="ltr">${fmt(n)}%</span>`;
const percentText=n=>"\u2066"+fmt(n)+"%\u2069";
const initials=n=>String(n||"؟").trim().split(/\s+/).map(w=>w[0]).slice(0,2).join(" ")||"؟";
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},
 set(k,v){localStorage.setItem(k,JSON.stringify(v))}};

const LOGO=`<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M14 44a20 20 0 1 1 36 0" stroke="#F5F5F7" stroke-width="5" stroke-linecap="round"/><path d="M32 8v14M24 15l8-7 8 7" stroke="#F5F5F7" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const KORA=`<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M32 6 56 32 32 58 8 32Z" stroke="#000" stroke-width="5" stroke-linejoin="round"/><path d="m21 33 8 8 15-17" stroke="#000" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const KORA_W=KORA.replaceAll("#000","#F5F5F7");
["logoMain","logoTop"].forEach(id=>$("#"+id).innerHTML=LOGO);
$("#koraLogo").innerHTML=KORA_W;$("#koraLogo2").innerHTML=KORA_W;
const ico=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const ICONS={like:ico('<path d="M12 20s-7-4.5-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.5-9 9-9 9Z"/>'),
comment:ico('<path d="M4 5h16v11H9l-5 4Z"/>'),share:ico('<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6"/>'),
globe:ico('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3Z"/>'),
shield:ico('<path d="M12 3 5 6v6c0 4.5 3 7.6 7 9 4-1.4 7-4.5 7-9V6Z"/><path d="m9 12 2 2 4-4"/>'),
bell:ico('<path d="M6 16v-5a6 6 0 1 1 12 0v5l1.5 3h-15Z"/><path d="M10 21a2.2 2.2 0 0 0 4 0"/>'),pin:ico('<path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11Z"/><circle cx="12" cy="10" r="2.6"/>'),cam:ico('<path d="M4 8h3l2-2.5h6L17 8h3v11H4Z"/><circle cx="12" cy="13" r="3.2"/>'),phone:ico('<path d="M5 4h4l1.5 5L8 11a13 13 0 0 0 5 5l2-2.5 5 1.5v4a2 2 0 0 1-2 2A17 17 0 0 1 3 6a2 2 0 0 1 2-2Z"/>'),flag:ico('<path d="M5 21V4h11l-2 4 2 4H5"/>'),heart:ico('<path d="M12 20s-7-4.5-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.5-9 9-9 9Z"/>'),check:ico('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),eye:ico('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>'),dots:ico('<circle cx="5" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.4" fill="currentColor" stroke="none"/>'),home:ico('<path d="m4 11 8-7 8 7"/><path d="M6 9.5V20h12V9.5"/>'),checkCircle:ico('<circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 4.5-5"/>'),moon:ico('<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z"/>'),sparkle:ico('<path d="M12 3l1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7Z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8Z"/>'),grid:ico('<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>')};
$$("[data-ico]").forEach(s=>s.innerHTML=ICONS[s.dataset.ico]||"");

/* ===== Smart Direct Pay: official global platforms only ===== */
const PAY_ICONS={
paypal:`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" opacity=".55" d="M7.2 20.5 8.6 3.8c.1-.5.5-.8 1-.8h4.2c3 0 4.9 1.7 4.7 4.3-.2 3.2-2.5 5-5.8 5H10l-.6 6.8c0 .5-.4.9-.9.9H7.7c-.4 0-.6-.2-.5-.5Z"/><path fill="currentColor" d="M10.2 20.5 11.6 6.7c.1-.5.5-.8 1-.8h3.2c2.4 0 3.9 1.4 3.7 3.5-.2 2.6-2 4.1-4.7 4.1h-2.2l-.5 5.6c0 .5-.4.9-.9.9h-.7c-.3 0-.4-.2-.3-.5Z"/></svg>`,
binance:`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.8 14.6 5.4 12 8 9.4 5.4Zm-6.6 6.6L8 12l-2.6 2.6L2.8 12Zm13.2 0L21.2 12l-2.6 2.6L16 12ZM12 8.9 15.1 12 12 15.1 8.9 12Zm0 7.1 2.6 2.6L12 21.2l-2.6-2.6Z"/></svg>`,
stripe:`<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="currentColor" opacity=".16"/><path fill="currentColor" d="M15.9 8.2c-.5-.4-1.3-.6-2.3-.6-1.8 0-3 .9-3 2.4 0 3.2 5.4 1.9 5.4 4 0 .7-.7 1.1-1.8 1.1-1.2 0-2.3-.4-3.2-1l-.7 2.2c.8.6 2.2 1 3.8 1 2.2 0 3.7-1.1 3.7-2.9 0-3.4-5.4-2-5.4-4 0-.6.6-1 1.6-1 .9 0 1.8.3 2.5.7Z"/></svg>`,
wise:`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M2.5 5.5h3.7l2.5 8.2 2.4-6.2h2.5l2.3 6.2 2.6-8.2h3l-4.3 13h-3.1l-2.3-6-2.4 6H6.3Z"/></svg>`,
revolut:`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 20V4h5.2c3.1 0 5 1.7 5 4.4 0 2-1.1 3.5-2.9 4.1L18 20h-3.8l-3.1-6.8H10V20Zm3-9.4h2.1c1.4 0 2.2-.8 2.2-2s-.8-2-2.2-2H10Z"/></svg>`,
bank:ico('<path d="m3 9 9-5 9 5"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3.5 20h17M4 17h16"/>')};
const PAY_PLATFORMS=[
{id:"paypal",name:"PayPal",desc:"فتح مباشر مع المبلغ"},
{id:"binance",name:"Binance Pay",desc:"صفر عمولة عبر التطبيق"},
{id:"stripe",name:"Stripe",desc:"بطاقة / Apple Pay / Google Pay"},
{id:"wise",name:"Wise",desc:"تحويل دولي مباشر"},
{id:"revolut",name:"Revolut",desc:"فتح مباشر عبر التطبيق"},
{id:"bank",name:"تحويل بنكي دولي",desc:"IBAN / SWIFT مع نسخ سريع"}];
const payMeta=id=>PAY_PLATFORMS.find(x=>x.id===id);
const PAY_HOSTS=new Set(["paypal.me","www.paypal.com","paypal.com","buy.stripe.com","checkout.stripe.com","www.binance.com","binance.com","app.binance.com","s.binance.com","wise.com","revolut.me"]);
function officialUrl(v){try{const u=new URL(v);return u.protocol==="https:"&&PAY_HOSTS.has(u.hostname.toLowerCase())?u:null}catch{return null}}
function validIban(v){const x=String(v||"").replace(/\s/g,"").toUpperCase();if(!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(x))return false;
let r=x.slice(4)+x.slice(0,4),rem=0;for(const ch of r){const n=/\d/.test(ch)?ch:String(ch.charCodeAt(0)-55);for(const d of n)rem=(rem*10+ +d)%97}return rem===1}
function cleanTag(v){return String(v||"").trim().replace(/^@/,"").replace(/\/+$/,"")}
function makeMethod(platform,f={}){
 const bad=m=>({error:m});
 if(platform==="paypal"){let v=cleanTag(f.value);const m=v.match(/paypal\.me\/([A-Za-z0-9._-]+)/i);if(m)v=m[1];
  if(/^https?:/i.test(v)&&!officialUrl(v))return bad("رابط غير رسمي: يُقبل paypal.me أو اسم مستخدم PayPal.Me فقط.");
  if(!/^[A-Za-z0-9._-]{1,40}$/.test(v))return bad("أدخل اسم مستخدم PayPal.Me صحيحًا أو رابطه الرسمي.");
  return {method:{platform,username:v}}}
 if(platform==="binance"){const mode=f.mode||(f.url?"link":"id");
  if(mode==="link"){const u=officialUrl(String(f.url||"").trim());if(!u||!u.hostname.includes("binance.com"))return bad("رابط غير رسمي: يُقبل رابط Binance Pay من نطاقات Binance الرسمية فقط.");
   return {method:{platform,mode,url:u.href}}}
  const id=String(f.payId||"").trim();if(!/^[A-Za-z0-9_-]{4,40}$/.test(id))return bad("أدخل Binance Pay ID صحيحًا.");
  return {method:{platform,mode:"id",payId:id,qr:f.qr||""}}}
 if(platform==="stripe"){const u=officialUrl(String(f.value||"").trim());
  if(!u||!["buy.stripe.com","checkout.stripe.com"].includes(u.hostname))return bad("رابط غير رسمي: يُقبل buy.stripe.com أو checkout.stripe.com فقط.");
  return {method:{platform,url:u.href}}}
 if(platform==="wise"){let v=cleanTag(f.value);const m=v.match(/wise\.com\/pay\/me\/([A-Za-z0-9._-]+)/i);if(m)v=m[1];
  if(/^https?:/i.test(v)&&!officialUrl(v))return bad("رابط غير رسمي: يُقبل wise.com/pay/me أو Wise Tag فقط.");
  if(!/^[A-Za-z0-9._-]{1,50}$/.test(v))return bad("أدخل Wise Tag صحيحًا أو رابط wise.com/pay/me الرسمي.");
  return {method:{platform,tag:v,url:"https://wise.com/pay/me/"+encodeURIComponent(v)}}}
 if(platform==="revolut"){let v=cleanTag(f.value);const m=v.match(/revolut\.me\/([A-Za-z0-9._-]+)/i);if(m)v=m[1];
  if(/^https?:/i.test(v)&&!officialUrl(v))return bad("رابط غير رسمي: يُقبل revolut.me أو Revolut Tag فقط.");
  if(!/^[A-Za-z0-9._-]{1,50}$/.test(v))return bad("أدخل Revolut Tag صحيحًا أو رابط revolut.me الرسمي.");
  return {method:{platform,tag:v,url:"https://revolut.me/"+encodeURIComponent(v)}}}
 if(platform==="bank"){const iban=String(f.iban||"").replace(/\s/g,"").toUpperCase(),holder=String(f.holder||"").trim(),bank=String(f.bankName||"").trim(),swift=String(f.swift||"").trim().toUpperCase();
  if(!bank||!holder)return bad("أدخل اسم البنك واسم صاحب الحساب.");
  if(!validIban(iban))return bad("رقم IBAN غير صحيح، تحقق منه ثم حاول مجددًا.");
  if(swift&&!/^[A-Z0-9]{8}([A-Z0-9]{3})?$/.test(swift))return bad("رمز SWIFT غير صحيح.");
  return {method:{platform,bankName:bank,holder,iban,swift}}}
 return bad("منصة دفع غير معتمدة.")}
function normalizeMethod(m){if(!m)return null;if(m.platform){const r=makeMethod(m.platform,m.value!==undefined?m:
 m.platform==="paypal"?{value:m.username}:m.platform==="binance"?m:m.platform==="bank"?m:{value:m.url||m.tag});return r.method||null}
 const t=String(m.type||""),d=String(m.detail||"");
 if(t==="PayPal")return makeMethod("paypal",{value:d}).method||null;
 if(t==="Stripe")return makeMethod("stripe",{value:d}).method||null;
 if(t==="Wise")return makeMethod("wise",{value:d}).method||null;
 if(t==="Revolut")return makeMethod("revolut",{value:d}).method||null;
 if(t==="Binance Pay")return makeMethod("binance",/^https:/.test(d)?{mode:"link",url:d}:{mode:"id",payId:d}).method||null;
 if(t==="تحويل بنكي"||t==="IBAN"){const iban=(d.match(/[A-Z]{2}\d{2}[A-Z0-9 ]{11,32}/i)||[])[0]||d;
  return {platform:"bank",bankName:"بنك دولي",holder:"صاحب الحالة",iban:iban.replace(/\s/g,"").toUpperCase(),swift:""}}
 return null}
const normalizeMethods=a=>[...new Map((a||[]).map(normalizeMethod).filter(Boolean).map(m=>[m.platform+(m.username||m.url||m.payId||m.iban||""),m])).values()];
function methodSummary(m){return m.platform==="paypal"?"paypal.me/"+m.username:m.platform==="binance"?(m.mode==="link"?m.url:"Binance ID: "+m.payId):
m.platform==="bank"?m.bankName+" · "+m.iban:m.url}
function payUrl(m,amount){const a=Math.max(0,Math.round(Number(amount)||0));
 if(m.platform==="paypal")return "https://paypal.me/"+encodeURIComponent(m.username)+(a?"/"+a+"USD":"");
 if(m.platform==="revolut")return m.url+(a?"/"+a:"");
 if(m.platform==="binance")return m.mode==="link"?m.url:"https://www.binance.com/";
 return m.url||null}
function payIcon(id,cls=""){return `<span class="pay-logo ${cls}" data-pay="${id}" aria-hidden="true">${PAY_ICONS[id]||""}</span>`}

const seedCases=[
{id:"c1",owner:"demo@klear.app",name:"أبو سامي",country:"فلسطين",city:"غزة",title:"دين علاج ودواء شهري",story:"أب لثلاثة أطفال، تراكم دين الصيدلية بعد عملية جراحية. أحتاج سداد المبلغ المتبقي لاستئناف العلاج دون انقطاع.",amount:1200,raised:860,currency:"$",verified:true,phone:"+970 59 000 0001",phonePublic:true,methods:[{platform:"paypal",username:"abusami"},{platform:"binance",mode:"id",payId:"KlearAbuSami"}],likes:42,dwellReads:128,zakat:true,dueDate:Date.now()+5*864e5,updates:[{text:"تم تأكيد موعد العلاج القادم، وسأشارك تحديثًا بعد كل دفعة.",at:Date.now()-864e5}],likedBy:[],comments:[{name:"أم ليلى",text:"بارك الله في كل من ساهم، قربنا نكمل.",at:Date.now()-864e5}],created:Date.now()-6*864e5},
{id:"c2",owner:"sara@example.com",name:"سارة م.",country:"الأردن",city:"عمّان",title:"رسوم جامعية متأخرة",story:"طالبة تمريض في السنة الأخيرة، مهددة بإيقاف التسجيل بسبب رسوم فصلين. أي مساهمة تقربني من التخرج.",amount:2400,raised:410,currency:"$",verified:true,phone:"",phonePublic:false,methods:[{platform:"bank",bankName:"Arab Bank",holder:"Sara M.",iban:"JO94CBJO0010000000000131000302",swift:"ARABJOAX"},{platform:"wise",tag:"saram",url:"https://wise.com/pay/me/saram"}],likes:18,dwellReads:64,zakat:false,dueDate:Date.now()+18*864e5,updates:[],likedBy:[],comments:[],created:Date.now()-3*864e5},
{id:"c3",owner:"omar@example.com",name:"عمر خ.",country:"مصر",city:"القاهرة",title:"دين إيجار ثلاثة أشهر",story:"فقدت عملي مؤقتًا وتراكم الإيجار. عدت للعمل وأحتاج جسرًا قصيرًا حتى لا نفقد السكن.",amount:900,raised:900,currency:"$",verified:true,phone:"+20 100 000 0002",phonePublic:true,methods:[{platform:"revolut",tag:"omark",url:"https://revolut.me/omark"}],likes:97,dwellReads:342,zakat:true,dueDate:Date.now()-864e5,updates:[{text:"اكتمل السداد وتم إغلاق الحالة، شكرًا لكل المتكافلين.",at:Date.now()-2*864e5}],likedBy:[],comments:[{name:"محمود",text:"الحمد لله اكتملت، بالتوفيق.",at:Date.now()-2*864e5}],thanks:"جزاكم الله خيرًا، اكتمل سداد الإيجار وعادت أسرتي إلى الاستقرار. أسأل الله أن يبارك لكل من ساهم أو دعا أو شارك.",receipt:"data:image/svg+xml;utf8,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420"><rect width="640" height="420" fill="#0D0D10"/><rect x="40" y="40" width="560" height="340" rx="20" fill="none" stroke="rgba(255,255,255,.25)"/><text x="320" y="150" fill="#F5F5F7" font-size="34" text-anchor="middle" font-family="sans-serif">إيصال سداد — نموذج تجريبي</text><text x="320" y="225" fill="#A1A1AA" font-size="26" text-anchor="middle" font-family="sans-serif">Klear · تم سداد الحالة بالكامل</text><text x="320" y="300" fill="#F5F5F7" font-size="40" text-anchor="middle" font-family="sans-serif">$900</text></svg>'),created:Date.now()-12*864e5},
{id:"c4",owner:"layla@example.com",name:"ليلى ع.",country:"لبنان",city:"بيروت",title:"أقساط مدرسة الأطفال",story:"أم وحيدة، أقساط طفلين تراكمت بعد انخفاض الدخل. المدرسة أمهلتنا حتى نهاية الشهر.",amount:1500,raised:230,currency:"$",verified:false,phone:"",phonePublic:false,methods:[{platform:"stripe",url:"https://buy.stripe.com/test_klear_layla"},{platform:"paypal",username:"laylaa"}],likes:7,dwellReads:21,zakat:true,dueDate:Date.now()+9*864e5,updates:[],likedBy:[],comments:[],created:Date.now()-864e5},
{id:"r1",owner:"ramadan1@example.com",name:"أم يوسف",country:"فلسطين",city:"خان يونس",title:"صدقة جارية: بئر ماء لقرية",story:"صدقة جارية لحفر بئر ماء يخدم أسرًا تعاني شح المياه، ويستمر أثره بعد رمضان بإذن الله.",amount:3000,raised:750,currency:"$",verified:true,phone:"",phonePublic:false,methods:[{platform:"paypal",username:"ramadanwell"}],likes:31,dwellReads:88,zakat:true,ramadanCategory:"صدقة جارية",dueDate:null,updates:[],likedBy:[],comments:[],created:Date.now()-2*864e5},
{id:"r2",owner:"ramadan2@example.com",name:"مطبخ الحي الخيري",country:"الأردن",city:"عمّان",title:"إفطار صائم لخمسين أسرة",story:"تجهيز وجبات إفطار يومية لخمسين أسرة متعففة طوال شهر رمضان، بتكلفة واضحة لكل وجبة.",amount:1800,raised:420,currency:"$",verified:true,phone:"",phonePublic:false,methods:[{platform:"wise",tag:"iftarhome",url:"https://wise.com/pay/me/iftarhome"}],likes:24,dwellReads:57,zakat:true,ramadanCategory:"إفطار صائم",dueDate:null,updates:[],likedBy:[],comments:[],created:Date.now()-864e5}];
let users=store.get("klear_users",[]), cases=store.get("klear_cases",null),
 donations=store.get("klear_donations",[]), reports=store.get("klear_reports",[]);
if(!cases){cases=seedCases;saveCases()}
cases.forEach(c=>{c.dwellReads??=0;if(["c1","c3","c4"].includes(c.id))c.zakat=true;c.zakat??=false;c.dueDate??=null;c.updates??=[];c.proof??=null});
seedCases.forEach(sc=>{if(!cases.some(c=>c.id===sc.id))cases.push(structuredClone(sc))});
const seedC3=cases.find(c=>c.id==="c3"),srcC3=seedCases.find(c=>c.id==="c3");
if(seedC3&&!seedC3.thanks){seedC3.thanks=srcC3.thanks;seedC3.receipt=srcC3.receipt}
donations.forEach(d=>{d.txid??=d.ref||"";d.ref=d.txid;d.proofReceipt??="";d.proofHash??=(d.proofReceipt?KP.proofHash(d.proofReceipt):"")});
cases.forEach(c=>c.methods=normalizeMethods(c.methods));users.forEach(u=>u.methods=normalizeMethods(u.methods));saveCases();store.set("klear_users",users);store.set("klear_donations",donations);
let ramadanCat="all";
function isRamadanOpen(){const ov=localStorage.getItem("klear_ramadan_override")||"auto";
 if(ov==="force_on")return true;if(ov==="force_off")return false;
 if(new URLSearchParams(location.search).get("preview_ramadan")==="1")return true;
 const now=Date.now();return now>=new Date("2027-02-07T00:00:00").getTime()&&now<=new Date("2027-03-11T23:59:59").getTime()}
function applyRamadanVisibility(){const open=isRamadanOpen();
 $$(".ramadan-nav").forEach(b=>b.hidden=!open);
 const badge=$("#ramadanPreviewBadge");
 if(badge)badge.hidden=!(new URLSearchParams(location.search).get("preview_ramadan")==="1");
 if(!open)$("#view-ramadan").hidden=true}
let session=store.get("klear_session",null), authMode="login", openComments=new Set(), translated=new Set(), expandedStories=new Set(), activeFilter="all";
const dwellSeen=new Set(), dwellTimers=new Map(); let dwellObserver=null;
function saveCases(){store.set("klear_cases",cases)}
function saveAll(){store.set("klear_users",users);saveCases();store.set("klear_donations",donations);store.set("klear_reports",reports)}
const me=()=>users.find(u=>u.email===session)||null;
const pct=c=>Math.min(100,Math.round(c.raised/c.amount*100));
let toastT;function toast(m){const t=$("#toast");t.textContent=m;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>t.hidden=true,3400)}

/* Stars canvas */
(function(){const cv=$("#stars"),ctx=cv.getContext("2d");let stars=[];
function size(){cv.width=innerWidth;cv.height=innerHeight;stars=Array.from({length:Math.min(220,innerWidth/6)},
()=>({x:Math.random()*cv.width,y:Math.random()*cv.height,r:Math.random()*1.4+.3,p:Math.random()*6.28}))}
size();addEventListener("resize",size);
(function draw(t){ctx.clearRect(0,0,cv.width,cv.height);
stars.forEach(s=>{ctx.globalAlpha=.35+.55*Math.abs(Math.sin(t/1400+s.p));ctx.fillStyle="#fff";
ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,6.28);ctx.fill()});requestAnimationFrame(draw)})(0)})();

/* Typewriter */
(function(){const lines=["دينٌ يُسدَّد… وكرامةٌ تُصان.","تكافل مباشر، بلا وسيط، وبشفافية كاملة.","Kora AI يتحقق… وأنت تصنع الفرق."];
let li=0,ci=0,del=false;const el=$("#typeText");
(function tick(){const s=lines[li];el.textContent=s.slice(0,ci);
if(!del){ci++;if(ci>s.length){del=true;return setTimeout(tick,1700)}}
else{ci--;if(ci===0){del=false;li=(li+1)%lines.length}}
setTimeout(tick,del?34:68)})()})();

/* Auth (Phase 1) */
function setAuthMode(m){authMode=m;$("#tabLogin").classList.toggle("active",m==="login");
$("#tabRegister").classList.toggle("active",m==="register");$("#nameField").hidden=m==="login";
$("#authSubmit").textContent=m==="login"?"دخول إلى Klear":"إنشاء حسابي";$("#authError").textContent=""}
$("#tabLogin").onclick=()=>setAuthMode("login");$("#tabRegister").onclick=()=>setAuthMode("register");
$("#authForm").onsubmit=e=>{e.preventDefault();
const email=$("#authEmail").value.trim().toLowerCase(),pass=$("#authPass").value,name=$("#authName").value.trim();
const err=m=>$("#authError").textContent=m;
if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return err("أدخل بريدًا إلكترونيًا صحيحًا.");
if(pass.length<6)return err("كلمة المرور 6 أحرف على الأقل.");
if(authMode==="register"){if(!name)return err("أدخل اسمك الكامل.");
if(users.some(u=>u.email===email))return err("هذا البريد مسجل مسبقًا، سجّل الدخول.");
users.push({name,email,pass,country:"",phone:"",phonePublic:false,photo:"",methods:[],role:email==="admin@klear.app"?"admin":"user",profileDone:false});
saveAll();session=email;store.set("klear_session",session);enterApp();onboarding()}
else{const u=users.find(u=>u.email===email);
if(!u)return err("لا يوجد حساب بهذا البريد، أنشئ حسابًا أولًا.");
if(u.pass!==pass)return err("كلمة المرور غير صحيحة.");
session=email;store.set("klear_session",session);enterApp();toast("أهلًا بعودتك، "+u.name)}};
$("#demoBtn").onclick=()=>{let u=users.find(u=>u.email==="demo@klear.app");
if(!u){u={name:"زائر تجريبي",email:"demo@klear.app",pass:"demo123",country:"فلسطين",phone:"+970 59 111 2222",
phonePublic:false,photo:"",methods:[{platform:"paypal",username:"klearvisitor"}],role:"user",profileDone:true};
users.push(u);saveAll()}
if(u.role!=="user"||u.phonePublic){u.role="user";u.phonePublic=false;saveAll()}
session=u.email;store.set("klear_session",session);enterApp();toast("دخلت بالحساب التجريبي")};
$("#logoutBtn").onclick=()=>{session=null;store.set("klear_session",null);location.reload()};

function enterApp(){const u=me();if(!u)return;
$("#authView").hidden=true;$("#appView").hidden=false;$("#koraFab").hidden=false;
$$(".admin-nav").forEach(b=>b.hidden=u.role!=="admin");
if(u.role!=="admin"){$("#view-admin").hidden=true;$("#adminBox").innerHTML=""}
$("#avatarTxt").innerHTML=u.photo?`<img src="${u.photo}" alt="">`:esc(initials(u.name));
applyRamadanVisibility();renderFeed();renderSettled();renderRamadan();renderDashboard();renderAdmin();
if(!u.profileDone)onboarding()}

/* Modal helpers */
function openModal(html,cls=""){const md=document.querySelector(".modal");md.className="modal "+cls;$("#modalBody").innerHTML=html;$("#modalBack").hidden=false}
function closeModal(){$("#modalBack").hidden=true;$("#modalBody").innerHTML="";document.querySelector(".modal").className="modal"}
$("#modalClose").onclick=closeModal;
$("#modalBack").addEventListener("click",e=>{if(e.target.id==="modalBack")closeModal()});
addEventListener("keydown",e=>{if(e.key==="Escape"){closeModal();$("#koraPop").hidden=true}});


/* Payment methods editor (profile + create case) */
function payEditorHTML(prefix){return `<div class="pay-editor" id="${prefix}PayEditor">
<div class="pay-add-grid">${PAY_PLATFORMS.map(x=>`<button type="button" class="pay-add" data-pay-add="${x.id}">${payIcon(x.id)}<span>+ ${x.name}</span></button>`).join("")}</div>
<div class="pay-list" id="${prefix}PayList"></div><div id="${prefix}PayForm"></div>
<p class="error" id="${prefix}PayError" role="alert"></p></div>`}
function bindPayEditor(prefix,initial){
 let methods=normalizeMethods(structuredClone(initial||[])),qrData="";
 const list=$("#"+prefix+"PayList"),formBox=$("#"+prefix+"PayForm"),err=$("#"+prefix+"PayError");
 const render=()=>{list.innerHTML=methods.length?methods.map((m,i)=>`<div class="pay-chip">${payIcon(m.platform)}
 <span><b>${payMeta(m.platform).name}</b><small dir="ltr">${esc(methodSummary(m))}</small></span>
 <button type="button" class="text-btn" data-pay-remove="${i}" aria-label="حذف ${payMeta(m.platform).name}">حذف</button></div>`).join("")
 :'<p class="fine">لم تُضف وسيلة استلام بعد. اختر منصة رسمية أعلاه.</p>';
 list.querySelectorAll("[data-pay-remove]").forEach(b=>b.onclick=()=>{methods.splice(+b.dataset.payRemove,1);render()})};
 const field=(id,label,ph,extra="")=>`<label class="fld"><span>${label}</span><input id="${prefix}${id}" dir="ltr" placeholder="${ph}" ${extra}></label>`;
 const showForm=id=>{err.textContent="";qrData="";let h="";
  if(id==="paypal")h=field("PayValue","اسم مستخدم PayPal.Me","ahmedali")+`<p class="pay-preview" id="${prefix}PayPreview" dir="ltr">paypal.me/ahmedali</p>`;
  if(id==="binance")h=`<div class="segmented pay-mode"><button type="button" data-bmode="id" class="on">Binance Pay ID دائم</button><button type="button" data-bmode="link">رابط دفع (30 يومًا)</button></div>
   <div id="${prefix}BinId">${field("PayId","Binance Pay ID","123456789")}<button type="button" class="btn" id="${prefix}QrBtn">رفع صورة QR (اختياري)</button>
   <input type="file" id="${prefix}Qr" accept="image/*" hidden><div id="${prefix}QrPreview"></div></div>
   <div id="${prefix}BinLink" hidden>${field("PayUrl","رابط Binance Pay الرسمي","https://s.binance.com/…")}<p class="fine">تنبيه: رابط طلب الدفع في Binance ينتهي بعد 30 يومًا، بينما Pay ID دائم.</p></div>`;
  if(id==="stripe")h=field("PayValue","رابط Stripe Payment Link","https://buy.stripe.com/…");
  if(id==="wise")h=field("PayValue","Wise Tag أو الرابط الرسمي","ahmedali")+`<p class="pay-preview" id="${prefix}PayPreview" dir="ltr">wise.com/pay/me/ahmedali</p>`;
  if(id==="revolut")h=field("PayValue","Revolut Tag أو الرابط الرسمي","ahmedali")+`<p class="pay-preview" id="${prefix}PayPreview" dir="ltr">revolut.me/ahmedali</p>`;
  if(id==="bank")h=field("BankName","اسم البنك","Arab Bank")+field("Holder","اسم صاحب الحساب","Ahmed Ali")+
   field("Iban","IBAN","JO94 CBJO 0010 0000 0000 0131 0003 02")+field("Swift","SWIFT (اختياري)","ARABJOAX");
  formBox.innerHTML=`<div class="pay-form"><div class="pay-form-head">${payIcon(id)}<b>${payMeta(id).name}</b></div>${h}
  <div class="pay-form-actions"><button type="button" class="btn primary" id="${prefix}PaySave">إضافة ${payMeta(id).name}</button>
  <button type="button" class="btn ghost" id="${prefix}PayCancel">إلغاء</button></div></div>`;
  const val=$("#"+prefix+"PayValue"),prev=$("#"+prefix+"PayPreview");
  if(val&&prev)val.oninput=()=>{const v=cleanTag(val.value)||"ahmedali";
   prev.textContent=id==="paypal"?"paypal.me/"+v:id==="wise"?"wise.com/pay/me/"+v:"revolut.me/"+v};
  let bmode="id";
  formBox.querySelectorAll("[data-bmode]").forEach(b=>b.onclick=()=>{bmode=b.dataset.bmode;
   formBox.querySelectorAll("[data-bmode]").forEach(x=>x.classList.toggle("on",x===b));
   $("#"+prefix+"BinId").hidden=bmode!=="id";$("#"+prefix+"BinLink").hidden=bmode!=="link"});
  const qrBtn=$("#"+prefix+"QrBtn");if(qrBtn){qrBtn.onclick=()=>$("#"+prefix+"Qr").click();
   $("#"+prefix+"Qr").onchange=e=>{const f=e.target.files[0];if(!f)return;if(f.size>1.5*1024*1024){err.textContent="صورة QR أكبر من 1.5MB.";return}
    const r=new FileReader();r.onload=()=>{qrData=r.result;$("#"+prefix+"QrPreview").innerHTML=`<img class="qr-preview" src="${qrData}" alt="Binance QR">`};r.readAsDataURL(f)}}
  $("#"+prefix+"PayCancel").onclick=()=>{formBox.innerHTML="";err.textContent=""};
  $("#"+prefix+"PaySave").onclick=()=>{let f={};
   if(id==="binance")f={mode:bmode,payId:$("#"+prefix+"PayId")?.value,url:$("#"+prefix+"PayUrl")?.value,qr:qrData};
   else if(id==="bank")f={bankName:$("#"+prefix+"BankName").value,holder:$("#"+prefix+"Holder").value,iban:$("#"+prefix+"Iban").value,swift:$("#"+prefix+"Swift").value};
   else f={value:val.value};
   const r=makeMethod(id,f);if(r.error){err.textContent=r.error;return}
   methods=normalizeMethods([...methods.filter(m=>m.platform!==id),r.method]);formBox.innerHTML="";err.textContent="";render();toast("أُضيفت وسيلة "+payMeta(id).name)}};
 $$("#"+prefix+"PayEditor [data-pay-add]").forEach(b=>b.onclick=()=>showForm(b.dataset.payAdd));
 render();
 return {get:()=>structuredClone(methods),hasOpenForm:()=>!!formBox.innerHTML}}

/* Onboarding: permissions + profile (Phase 2) */
function onboarding(){const u=me();if(!u)return;
const countries=["فلسطين","الأردن","مصر","السعودية","الإمارات","قطر","الكويت","لبنان","سوريا","العراق","المغرب","الجزائر","تونس","ليبيا","اليمن","تركيا","ألمانيا","أخرى"];
openModal(`<div class="wiz">
<div class="wiz-head"><span class="wiz-logo">${LOGO}</span><div class="wiz-progress" data-step="1"><i id="wp1" class="on"></i><i id="wp2"></i></div></div>
<div class="wiz-body">
<section id="wizStep1">
<h2 class="wiz-title">أهلاً، ${esc(u.name.split(" ")[0])}</h2>
<p class="wiz-sub">جهّز تجربتك في Klear خلال ثوانٍ — يمكنك تعديل هذه الخيارات لاحقاً.</p>
<div class="perm-card"><span class="ico-well">${ICONS.bell}</span>
<div class="perm-txt"><b>الإشعارات الفورية</b><small>تنبيهات التبرع وتأكيد التحويل</small></div>
<button type="button" class="ios-toggle" id="permNotif" role="switch" aria-checked="false" aria-label="الإشعارات الفورية"><i></i></button></div>
<div class="perm-card"><span class="ico-well">${ICONS.pin}</span>
<div class="perm-txt"><b>الموقع الجغرافي</b><small>للترجمة التلقائية للمنشورات وعرض عملتك</small></div>
<button type="button" class="ios-toggle" id="permLoc" role="switch" aria-checked="false" aria-label="الموقع الجغرافي"><i></i></button></div>
<p class="wiz-note" id="locNote" hidden></p>
</section>
<section id="wizStep2" hidden>
<h2 class="wiz-title">ملفك الشخصي</h2>
<p class="wiz-sub">هذه المعلومات تبني ثقة المتكافلين معك.</p>
<div class="avatar-up">
<button type="button" class="avatar-circle" id="avatarCircle" aria-label="إضافة صورة شخصية">
<span id="avatarInner">${u.photo?`<img src="${u.photo}" alt="">`:esc(initials(u.name))}</span>
<span class="cam-badge">${ICONS.cam}</span></button>
<input type="file" id="pfPhoto" accept="image/*" class="hidden-file" hidden>
<p class="wiz-note" id="avatarHint">${u.photo?'<button type="button" class="text-btn" id="removePhoto">إزالة الصورة</button>':"اضغط لإضافة صورة شخصية (اختياري)"}</p></div>
<form id="profileForm">
<label class="fld"><span>الاسم الظاهر</span><input id="pfName" value="${esc(u.name)}" required></label>
<label class="fld"><span>الدولة</span><span class="select-wrap"><select id="pfCountry">
<option value="">اختر الدولة</option>${countries.map(c=>`<option ${u.country===c?"selected":""}>${c}</option>`).join("")}</select></span></label>
<label class="fld"><span>رقم الهاتف</span><input id="pfPhone" class="num" value="${esc(u.phone)}" placeholder="+970 …" dir="ltr"></label>
<div class="privacy-card"><p>هل تريد جعل رقم هاتفك علنياً أم شخصياً؟</p>
<div class="segmented" role="radiogroup" aria-label="خصوصية الهاتف">
<button type="button" data-priv="public" class="${u.profileDone&&u.phonePublic?"on":""}">علني (يظهر في ملفك)</button>
<button type="button" data-priv="private" class="${u.profileDone&&u.phonePublic?"":"on"}">شخصي (مخفي عن الجميع)</button></div></div>
<h3 class="pay-title">وسائل الاستلام المباشرة</h3><p class="fine">منصات عالمية رسمية فقط. إلزامية قبل نشر حالة دين.</p>${payEditorHTML("pf")}
</form></section></div>
<div class="wiz-foot">
<button class="btn ghost" type="button" id="wizBack" hidden>رجوع</button>
<button class="btn ghost" type="button" id="skipProfile">تخطي الآن</button>
<button class="btn primary" type="button" id="wizNext">متابعة</button>
</div></div>`);
document.querySelector(".modal").classList.add("wiz-modal");
let photoData=u.photo||"",phonePublic=u.profileDone?!!u.phonePublic:false,step=1;
const setStep=n=>{step=n;document.querySelector(".wiz-progress").dataset.step=n;$("#wizStep1").hidden=n!==1;$("#wizStep2").hidden=n!==2;
$("#wp1").classList.toggle("on",n>=1);$("#wp2").classList.toggle("on",n>=2);
$("#wizBack").hidden=n===1;$("#skipProfile").hidden=n===2;
$("#wizNext").textContent=n===1?"متابعة":(u.profileDone?"حفظ التغييرات":"إكمال والدخول إلى Klear")};
$("#wizBack").onclick=()=>setStep(1);
$("#wizNext").onclick=()=>{if(step===1)return setStep(2);$("#profileForm").requestSubmit()};
const pfPayEditor=bindPayEditor("pf",u.methods);
$$("[data-priv]").forEach(b=>b.onclick=()=>{phonePublic=b.dataset.priv==="public";
$$("[data-priv]").forEach(x=>x.classList.toggle("on",x===b))});
$("#avatarCircle").onclick=()=>$("#pfPhoto").click();
$("#pfName").oninput=e=>{if(!photoData)$("#avatarInner").textContent=initials(e.target.value)};
const bindRemove=()=>{const r=$("#removePhoto");if(r)r.onclick=()=>{photoData="";
$("#avatarInner").textContent=initials(u.name);
$("#avatarHint").textContent="اضغط لإضافة صورة شخصية (اختياري)"}};
bindRemove();
$("#pfPhoto").onchange=e=>{const f=e.target.files[0];if(!f)return;
const r=new FileReader();r.onload=()=>{photoData=r.result;
$("#avatarInner").innerHTML=`<img src="${photoData}" alt="">`;
$("#avatarHint").innerHTML='<button type="button" class="text-btn" id="removePhoto">إزالة الصورة</button>';bindRemove()};
r.readAsDataURL(f)};
const setToggle=(el,on)=>{el.classList.toggle("on",on);el.setAttribute("aria-checked",on)};
$("#permNotif").onclick=async e=>{const el=e.currentTarget;
try{const p=await Notification.requestPermission();setToggle(el,p==="granted")}catch{setToggle(el,false)}};
$("#permLoc").onclick=e=>{const el=e.currentTarget;if(!navigator.geolocation)return setToggle(el,false);
navigator.geolocation.getCurrentPosition(()=>{setToggle(el,true);
const lang=(navigator.language||"ar").split("-")[0];
$("#locNote").hidden=false;$("#locNote").textContent="تم اكتشاف موقعك — لغة العرض: "+lang+"، وستظهر الترجمة عند اختلاف لغة المنشور."},
()=>setToggle(el,false))};
$("#skipProfile").onclick=()=>{u.profileDone=true;saveAll();closeModal()};
$("#profileForm").onsubmit=e=>{e.preventDefault();
u.name=$("#pfName").value.trim()||u.name;u.country=$("#pfCountry").value;
u.phone=$("#pfPhone").value.trim();u.phonePublic=phonePublic;u.photo=photoData;
u.methods=pfPayEditor.get();
const wasDone=u.profileDone;u.profileDone=true;saveAll();closeModal();enterApp();toast(wasDone?"حُفظت تغييرات ملفك الشخصي":"اكتمل ملفك الشخصي")}}

$("#profileBtn").onclick=e=>{e.stopPropagation();$("#avatarMenu").hidden=!$("#avatarMenu").hidden};
$("#menuProfile").onclick=()=>{location.href="profile.html"};
document.addEventListener("click",e=>{if(!e.target.closest(".avatar-wrap"))$("#avatarMenu").hidden=true;if(!e.target.closest(".card-menu-wrap"))$$(".card-menu").forEach(m=>m.hidden=true)});

/* Navigation */
$$(".nav-btn").forEach(b=>b.onclick=()=>{if(b.dataset.view==="admin"&&me()?.role!=="admin")return;$$(".nav-btn").forEach(x=>x.classList.toggle("active",x.dataset.view===b.dataset.view));
["feed","settled","dashboard","admin","ramadan"].forEach(v=>$("#view-"+v).hidden=v!==b.dataset.view);
if(b.dataset.view==="ramadan")renderRamadan();if(b.dataset.view==="dashboard")renderDashboard();if(b.dataset.view==="admin")renderAdmin();
scrollTo({top:0,behavior:"smooth"})});

/* Feed (Phase 3) */
function caseCard(c){const p=pct(c),done=p>=100,u=me(),liked=c.likedBy.includes(u?.email);
const story=translated.has(c.id)?translateDemo(c.story):c.story,expanded=expandedStories.has(c.id);
return `<article class="card" data-case="${c.id}">
<div class="card-head"><span class="person">${c.photo?`<img src="${c.photo}" alt="">`:esc(initials(c.name))}</span>
<div class="card-who"><span class="card-name">${esc(c.name)}${c.verified?' <span class="dot" title="موثقة"></span>':""}</span>
<span class="meta">${esc(c.city)}، ${esc(c.country)} · ${fmtDate(c.created)}</span></div>
<div class="head-tools"><button class="act translate-btn" data-act="translate" aria-label="ترجمة" title="ترجمة">${ICONS.globe}</button>
<span class="card-menu-wrap"><button class="act dots-btn" data-act="menu" aria-label="خيارات الحالة" aria-haspopup="menu">${ICONS.dots}</button>
<span class="card-menu" role="menu" hidden>
<button type="button" data-act="story" role="menuitem">بطاقة ستوري 9:16</button>
<button type="button" data-act="report" role="menuitem">بلاغ</button></span></span></div></div>
<h3 class="card-title">${esc(c.title)}</h3>
${(done||!c.verified||c.zakat||c.dueDate||c.ramadanCategory)?`<div class="card-tags">${done?'<span class="badge done">تم السداد</span>':!c.verified?'<span class="badge warn">قيد التحقق</span>':""}
${c.zakat?'<span class="badge zakat">مؤهل للزكاة</span>':""}${c.ramadanCategory?`<span class="badge">رمضان · ${esc(c.ramadanCategory)}</span>`:""}
${c.dueDate&&!done?`<span class="badge">الاستحقاق ${fmtDate(c.dueDate)}${c.dueDate<Date.now()+7*864e5?" · قريب":""}</span>`:""}</div>`:""}
<p class="story ${expanded?"open":""}">${esc(story)}</p>
${story.length>110?`<button class="text-btn more-btn" data-act="more" type="button">${expanded?"إخفاء":"المزيد"}</button>`:""}
${c.proof?`<button class="proof-thumb" data-act="proof" type="button">${c.proof.type?.startsWith("image/")?`<img src="${c.proof.data}" alt="وثيقة إثبات">`:""}<span>وثيقة إثبات مرفقة · عرض بخصوصية</span></button>`:""}
${c.updates?.length?`<div class="transparency"><b>آخر تحديث</b><p>${esc(c.updates[c.updates.length-1].text)}</p><small>${fmtDate(c.updates[c.updates.length-1].at)}</small>
<button class="text-btn" data-act="updates" type="button">السجل (${fmt(c.updates.length)})</button></div>`:""}
<div class="progress"><i style="width:${p}%"></i></div>
<div class="amounts"><span>جُمع <b class="num">${money(c.raised)}</b> من <b class="num">${money(c.amount)}</b></span>
<span class="amounts-side"><span class="dwell-eye" title="قراءات عميقة">${ICONS.eye}<b class="num" data-dwell-count>${fmt(c.dwellReads||0)}</b></span>
<span class="num">${percent(p)}</span></span></div>
${done?"":KP.microLine(c.amount,c.raised)}
${done&&c.thanks?`<div class="thanks-box"><small>رسالة شكر بعد الإغلاق</small><p>${esc(c.thanks)}</p>
${c.receipt?'<button class="text-btn" data-act="receipt" type="button">عرض إيصال السداد</button>':""}</div>`:""}
<div class="actions">
<span class="card-pay-icons" aria-label="منصات الدفع المتاحة">${normalizeMethods(c.methods).map(m=>`<span title="${payMeta(m.platform).name}">${payIcon(m.platform,"mini")}</span>`).join("")}</span>
${done?`<span class="act settled-badge" aria-label="تم السداد">${ICONS.check}<span>تم السداد</span></span>`:`<button class="act donate" data-act="donate">${ICONS.heart}<span>تبرع</span></button>`}
<span class="actions-spacer"></span>
${done?"":`<button class="act ${liked?"on":""}" data-act="like" aria-label="إعجاب">${ICONS.like}<span class="num">${fmt(c.likes)}</span></button>`}
<button class="act" data-act="comment" aria-label="تعليقات">${ICONS.comment}<span class="num">${fmt(c.comments.length)}</span></button>
<button class="act" data-act="share" aria-label="مشاركة">${ICONS.share}</button>
<button class="act" data-act="kora" aria-label="Kora AI">${ICONS.shield}</button></div>
<div class="comments" ${openComments.has(c.id)?"":"hidden"}>
${c.comments.map(cm=>`<div class="comment"><b>${esc(cm.name)}</b> <small>${fmtDate(cm.at)}</small><br>${esc(cm.text)}</div>`).join("")||'<p class="meta">لا تعليقات بعد، كن أول من يشجع.</p>'}
<form class="comment-form" data-comment="${c.id}"><input placeholder="اكتب تعليقًا مشجعًا…" required maxlength="300">
<button class="btn small primary" type="submit">نشر</button></form></div></article>`}
function translateDemo(t){return "[EN demo translation] "+t.replace(/دين/g,"debt").replace(/علاج/g,"treatment")+" — (ترجمة تجريبية داخل النسخة الأولية)"}
function renderFeed(){const q=($("#searchInput").value||"").trim(),f=activeFilter;
let list=cases.filter(c=>pct(c)<100&&!c.ramadanCategory);
if(f==="verified")list=list.filter(c=>c.verified);
if(f==="urgent")list=[...list].sort((a,b)=>pct(a)-pct(b));
if(f==="near")list=[...list].sort((a,b)=>pct(b)-pct(a));
if(f==="zakat")list=list.filter(c=>c.zakat);
if(q)list=list.filter(c=>(c.title+c.name+c.city+c.story).includes(q));
$("#feedList").innerHTML=list.map(caseCard).join("");$("#feedEmpty").hidden=list.length>0;bindCards($("#feedList"));observeDwell($("#feedList"))}
function renderRamadan(){const el=$("#ramadanList");if(!el)return;
 const list=cases.filter(c=>c.ramadanCategory&&(ramadanCat==="all"||c.ramadanCategory===ramadanCat));
 el.innerHTML=list.map(caseCard).join("");$("#ramadanEmpty").hidden=list.length>0;
 bindCards(el);observeDwell(el)}
$$("[data-ramadan-cat]").forEach(b=>b.onclick=()=>{ramadanCat=b.dataset.ramadanCat;
 $$("[data-ramadan-cat]").forEach(x=>x.classList.toggle("on",x===b));renderRamadan()});
function renderSettled(){const list=cases.filter(c=>pct(c)>=100);
 const strip=$("#impactStrip");
 if(strip)strip.innerHTML=`اكتمل سداد <b class="num">${fmt(list.length)}</b> حالة بنجاح · إجمالي المساهمات المباشرة <b class="num">${money(list.reduce((s,c)=>s+c.raised,0))}</b>`;
$("#settledList").innerHTML=list.map(caseCard).join("");$("#settledEmpty").hidden=list.length>0;bindCards($("#settledList"));observeDwell($("#settledList"))}
$("#searchInput").oninput=renderFeed;
$$("[data-filter]").forEach(b=>b.onclick=()=>{activeFilter=b.dataset.filter;$$("[data-filter]").forEach(x=>x.classList.toggle("on",x===b));renderFeed()});
function refresh(){renderFeed();renderSettled();renderRamadan();renderDashboard();renderAdmin()}
function observeDwell(root){
 if(!("IntersectionObserver" in window))return;
 dwellObserver?.disconnect();
 dwellObserver=new IntersectionObserver(entries=>entries.forEach(en=>{
  const id=en.target.dataset.case;
  if(en.isIntersecting&&en.intersectionRatio>=0.6&&!dwellSeen.has(id)){
   if(!dwellTimers.has(id))dwellTimers.set(id,setTimeout(()=>{
    dwellTimers.delete(id);if(dwellSeen.has(id))return;dwellSeen.add(id);
    const c=cases.find(x=>x.id===id);if(!c)return;c.dwellReads=(c.dwellReads||0)+1;saveCases();
    en.target.querySelector("[data-dwell-count]")&&(en.target.querySelector("[data-dwell-count]").textContent=fmt(c.dwellReads));
    if(me()&&c.owner===me().email)renderDashboard();
   },5000));
  }else if(dwellTimers.has(id)){clearTimeout(dwellTimers.get(id));dwellTimers.delete(id)}
 }),{threshold:[0,0.6,1]});
 root.querySelectorAll("[data-case]").forEach(el=>dwellObserver.observe(el));
}
function proofModal(c){if(!c.proof)return;
 openModal(`<h2>وثيقة إثبات الحالة</h2><p class="privacy-note">تُعرض الوثيقة داخل Klear لغرض التحقق فقط. لا تنسخ أو تنشر أي بيانات شخصية قد تظهر فيها.</p>
 ${c.proof.type?.startsWith("image/")?`<img class="proof-full" src="${c.proof.data}" alt="وثيقة إثبات">`:`<p><b>${esc(c.proof.name||"وثيقة مرفقة")}</b></p><a class="btn primary" href="${c.proof.data}" download="${esc(c.proof.name||"proof")}">تنزيل الوثيقة</a>`}`)}
function updatesModal(c){openModal(`<h2>سجل تحديثات الشفافية</h2><p>${esc(c.title)}</p>
 <div class="updates-list">${[...(c.updates||[])].reverse().map(x=>`<article><small>${fmtDate(x.at)}</small><p>${esc(x.text)}</p></article>`).join("")||'<p class="meta">لا تحديثات بعد.</p>'}</div>`)}
function bindCards(root){root.querySelectorAll("[data-act]").forEach(b=>b.onclick=()=>{
const id=b.closest("[data-case]").dataset.case,c=cases.find(x=>x.id===id),u=me();
if(b.dataset.act==="like"){const i=c.likedBy.indexOf(u.email);
if(i>=0){c.likedBy.splice(i,1);c.likes--}else{c.likedBy.push(u.email);c.likes++}saveCases();refresh()}
if(b.dataset.act==="comment"){openComments.has(id)?openComments.delete(id):openComments.add(id);refresh()}
if(b.dataset.act==="share")shareCase(c);
if(b.dataset.act==="translate"){translated.has(id)?translated.delete(id):translated.add(id);refresh()}
if(b.dataset.act==="donate")donateModal(c);
if(b.dataset.act==="kora")koraVerify(c,true);
if(b.dataset.act==="report")reportModal(c);
if(b.dataset.act==="story")storyCard(c,location.href.split("#")[0]+"#case-"+c.id);
if(b.dataset.act==="more"){expandedStories.has(id)?expandedStories.delete(id):expandedStories.add(id);refresh()}
if(b.dataset.act==="menu"){const m=b.parentElement.querySelector(".card-menu"),was=m.hidden;$$(".card-menu").forEach(x=>x.hidden=true);m.hidden=!was}
if(b.dataset.act==="proof")proofModal(c);
if(b.dataset.act==="receipt")openModal(`<h2>إيصال السداد</h2><p>${esc(c.title)}</p><img class="proof-full" src="${c.receipt}" alt="إيصال سداد">`);
if(b.dataset.act==="updates")updatesModal(c)});
root.querySelectorAll("[data-comment]").forEach(f=>f.onsubmit=e=>{e.preventDefault();
const c=cases.find(x=>x.id===f.dataset.comment),text=f.querySelector("input").value.trim();if(!text)return;
c.comments.push({name:me().name,text,at:Date.now()});saveCases();refresh();toast("نُشر تعليقك")})}
function shareCase(c){const text=`${c.title} — ${c.name} يحتاج ${moneyText(Math.max(0,c.amount-c.raised))} لإكمال سداد دينه على Klear`;
const url=location.href.split("#")[0]+"#case-"+c.id;
openModal(`<h2>مشاركة الحالة</h2><p>${esc(c.title)}</p>
<button class="btn primary wide" id="shareCopy" type="button">نسخ نص ورابط الحالة</button>
<button class="btn wide" id="shareNative" type="button">مشاركة عبر التطبيقات</button>
<button class="btn wide" id="shareStory" type="button">بطاقة ستوري 9:16</button>
<p class="fine">بطاقة الستوري تُنشأ على جهازك كصورة PNG جاهزة للنشر.</p>`);
$("#shareCopy").onclick=async()=>{try{await navigator.clipboard.writeText(text+"\n"+url);toast("نُسخ رابط الحالة")}catch{toast(url)}};
$("#shareNative").onclick=async()=>{try{if(navigator.share)await navigator.share({title:"Klear",text,url});
else{await navigator.clipboard.writeText(text+"\n"+url);toast("نُسخ رابط الحالة")}}catch{}};
$("#shareStory").onclick=()=>storyCard(c,url)}
async function storyCard(c,url){await KP.storyPreview({name:c.name,
 subtitle:c.title+" · "+c.city+"، "+c.country,story:c.story,goal:c.amount,raised:c.raised,
 url,photo:c.photo||""})}
function reportModal(c){openModal(`<h2>بلاغ عن حالة</h2><p>${esc(c.title)}</p>
<form id="reportForm"><label>سبب البلاغ<select id="repReason">
<option>معلومات غير دقيقة</option><option>اشتباه احتيال</option><option>محتوى مسيء</option><option>أخرى</option></select></label>
<label>تفاصيل<textarea id="repText" rows="3" placeholder="اشرح باختصار…"></textarea></label>
<button class="btn primary wide" type="submit">إرسال البلاغ</button></form>`);
$("#reportForm").onsubmit=e=>{e.preventDefault();
reports.push({id:uid(),caseId:c.id,by:me().email,reason:$("#repReason").value,text:$("#repText").value,at:Date.now(),status:"new"});
saveAll();closeModal();toast("وصل بلاغك للإدارة، شكرًا لحرصك")}}

/* Kora story polisher */
function bindPolish(btn,field,box,max){btn.innerHTML=ICONS.sparkle+"<span>حسّن الصياغة بـ Kora AI</span>";
 btn.onclick=()=>KP.polishPreview(box,field.value,{max,context:"case",onAccept:text=>{
  field.value=text;field.dispatchEvent(new Event("input",{bubbles:true}))}})}

/* Create case */
$("#newCaseBtn").onclick=()=>{const u=me();
openModal(`<h2>نشر حالة دين</h2><p>كن صادقًا ومحددًا. الحالات الجديدة تبدأ «قيد التحقق» حتى تراجعها الإدارة أو Kora.</p>
<form id="caseForm">
<label>عنوان الحالة<input id="ncTitle" required maxlength="80" placeholder="مثال: دين دواء شهري"></label>
<div class="polish-head"><label for="ncStory" style="margin:0">قصتك باختصار</label><button class="polish-btn" id="ncPolish" type="button"></button></div>
<textarea id="ncStory" rows="4" required maxlength="600"></textarea><div id="ncPolishBox" hidden></div>
<div class="nc-grid"><label>الدولة<input id="ncCountry" required value="${esc(u.country||"")}" placeholder="مثال: فلسطين"></label>
<label>المدينة<input id="ncCity" required></label></div>
<label>المبلغ المطلوب ($)<input id="ncAmount" type="number" min="10" required></label>
<label>موعد الاستحقاق (اختياري)<input id="ncDue" type="date"></label>
${isRamadanOpen()?`<label>التصنيف الرمضاني<select id="ncRamadan"><option value="">بدون تصنيف رمضاني</option>
<option>صدقة جارية</option><option>إفطار صائم</option><option>سداد دين</option><option>زكاة مال</option><option>كسوة عيد</option></select></label>`:""}
<div class="privacy-card"><p>هل الحالة مؤهلة للزكاة؟</p><div class="segmented" role="radiogroup" aria-label="أهلية الزكاة">
<button type="button" data-zakat="yes">نعم، مؤهلة للزكاة</button><button type="button" data-zakat="no" class="on">لا</button></div></div>
<div class="proof-upload"><b>وثيقة إثبات اختيارية</b>
<p class="fine">صورة أو PDF حتى 1.5MB. تُعرض للمتكافلين داخل نافذة خصوصية لغرض التحقق؛ أخفِ أرقام الهوية والحسابات قبل الرفع.</p>
<button class="btn" id="ncProofBtn" type="button">اختيار وثيقة</button>
<input type="file" id="ncProof" accept="image/*,.pdf" class="hidden-file" hidden>
<div id="ncProofPreview"></div></div>
<h3 class="pay-title">وسائل الاستلام المباشرة</h3><p class="fine">لا يمكن نشر الحالة دون وسيلة رسمية واحدة على الأقل.</p>${payEditorHTML("nc")}
<button class="btn primary wide" type="submit">نشر الحالة</button></form>`);
const ncPayEditor=bindPayEditor("nc",u.methods);bindPolish($("#ncPolish"),$("#ncStory"),$("#ncPolishBox"),600);
let ncZakat=false,ncProof=null;
$$("[data-zakat]").forEach(b=>b.onclick=()=>{ncZakat=b.dataset.zakat==="yes";
$$("[data-zakat]").forEach(x=>x.classList.toggle("on",x===b))});
$("#ncProofBtn").onclick=()=>$("#ncProof").click();
$("#ncProof").onchange=e=>{const f=e.target.files[0];if(!f)return;
if(f.size>1.5*1024*1024)return toast("الوثيقة أكبر من 1.5MB، اختر ملفًا أصغر");
const r=new FileReader();r.onload=()=>{ncProof={name:f.name,type:f.type,data:r.result};
$("#ncProofPreview").innerHTML=f.type.startsWith("image/")?`<img class="proof-preview" src="${r.result}" alt="معاينة الوثيقة"><p class="fine">${esc(f.name)}</p>`:`<p class="fine">تم اختيار: ${esc(f.name)}</p>`};
r.readAsDataURL(f)};
$("#caseForm").onsubmit=e=>{e.preventDefault();
const methods=ncPayEditor.get();
if(!methods.length)return toast("أضف وسيلة استلام رسمية واحدة على الأقل قبل نشر الحالة");
u.country=$("#ncCountry").value.trim();u.methods=methods;cases.unshift({id:uid(),owner:u.email,name:u.name,country:u.country,city:$("#ncCity").value.trim(),
title:$("#ncTitle").value.trim(),story:$("#ncStory").value.trim(),amount:+$("#ncAmount").value,raised:0,
currency:"$",verified:false,phone:u.phone,phonePublic:u.phonePublic,photo:u.photo,methods,
likes:0,dwellReads:0,zakat:ncZakat,ramadanCategory:$("#ncRamadan")?.value||"",dueDate:$("#ncDue").value?new Date($("#ncDue").value+"T12:00:00").getTime():null,proof:ncProof,updates:[],likedBy:[],comments:[],created:Date.now()});
saveAll();closeModal();refresh();toast("نُشرت حالتك وهي قيد التحقق")}};

/* Donate: Smart Direct Pay bottom sheet */
async function copyText(v,label="تم النسخ"){try{await navigator.clipboard.writeText(v);toast(label)}catch{toast(v)}}
function donateModal(c){const remain=Math.max(0,c.amount-c.raised),methods=normalizeMethods(c.methods);
let amount=Math.min(25,remain),selected=0;
openModal(`<div class="sheet-handle" aria-hidden="true"></div>
<h2>تبرع مباشر ذكي</h2><p class="donate-case"><b>${esc(c.title)}</b> — ${esc(c.name)}<br>
المتبقي لإكمال السداد: <b class="num">${money(remain)}</b></p>
<div id="donateSteps">
<section class="donate-step"><h3><span>1</span> اختر المبلغ</h3>
<div class="amount-chips">${[10,25,50,100].filter(a=>a<=remain).map(a=>`<button type="button" data-amount="${a}" class="${a===amount?"on":""}">${money(a)}</button>`).join("")}
<button type="button" data-amount="${remain}" class="${remain===amount?"on":""}">المبلغ المتبقي ${money(remain)}</button>
<button type="button" data-amount="custom">مخصص</button></div>
<label class="fld" id="customAmountWrap" hidden><span>المبلغ المخصص ($)</span>
<input id="dnCustom" type="number" inputmode="decimal" min="1" max="${remain}" placeholder="50"></label></section>
<section class="donate-step"><h3><span>2</span> اختر منصة الدفع الرسمية</h3>
<div class="pay-grid">${methods.map((m,i)=>{const x=payMeta(m.platform);return `<button type="button" class="pay-card ${i===0?"on":""}" data-pay-index="${i}" role="radio" aria-checked="${i===0}">
${payIcon(m.platform)}<span class="pay-card-txt"><b>${x.name}</b><small>${x.desc}</small></span><i class="radio-dot"></i></button>`}).join("")}</div></section>
<section class="donate-step"><h3><span>3</span> تابع بأمان</h3><div id="smartAction"></div>
<p class="trust-line">الدفع يتم مباشرة عبر المنصة الرسمية المختارة — لا نحتفظ بأي بطاقات أو أموال.</p></section></div>
<section id="donateConfirm" hidden><h3 id="confirmTitle"></h3>
<p class="fine">إثبات التحويل إلزامي: أدخل رقم العملية TxID أو ارفع صورة الإيصال. يبقى المبلغ <b>قيد التأكيد</b> ولا يُضاف إلى المجموع حتى يؤكد صاحب الحالة الاستلام.</p>
<label class="fld"><span>رقم العملية TxID</span><input id="dnRef" dir="ltr" autocomplete="off" placeholder="مثال: 8XJ42K9P"></label>
<div class="proof-upload transfer-proof"><b>أو صورة إيصال التحويل</b>
<p class="fine">تُضغط الصورة على جهازك. اطمس رقم الحساب أو الهوية قبل الرفع.</p>
<button class="btn" id="dnProofBtn" type="button">رفع صورة الإيصال</button>
<input id="dnProof" type="file" accept="image/*" class="hidden-file" hidden>
<div id="dnProofPreview"></div></div>
<p class="error" id="dnProofError" role="alert"></p>
<label class="anon-row"><input type="checkbox" id="dnAnon"> إخفاء اسمي (فاعل خير)</label>
<button class="btn primary wide smart-main" id="dnSent" type="button">إرسال إثبات التحويل قيد التأكيد</button>
<button class="btn ghost wide" id="dnBack" type="button">العودة لاختيار طريقة أخرى</button></section>`,"donate-sheet");
const actionBox=$("#smartAction");
const showConfirm=()=>{const m=methods[selected];
 $("#confirmTitle").textContent="هل أتممت التحويل عبر "+payMeta(m.platform).name+" بمبلغ "+moneyText(amount)+"؟";
 $("#donateSteps").hidden=true;$("#donateConfirm").hidden=false;
 document.querySelector(".modal").scrollTo({top:0,behavior:"smooth"})};
const renderAction=()=>{const m=methods[selected];if(!m){actionBox.innerHTML='<p class="error">لا توجد وسيلة دفع رسمية مرتبطة بهذه الحالة بعد.</p>';return}
 const url=payUrl(m,amount),name=payMeta(m.platform).name;let extra="",label="",href=url;
 if(m.platform==="paypal")label=amount>0?`المتابعة عبر PayPal — ${moneyText(amount)} ↗`:"المتابعة عبر PayPal ↗";
 if(m.platform==="binance"&&m.mode==="link")label="فتح تطبيق Binance Pay ↗";
 if(m.platform==="binance"&&m.mode==="id"){label="فتح Binance لإكمال التحويل ↗";
  extra=`<div class="binance-id"><span>Binance Pay ID</span><code dir="ltr">${esc(m.payId)}</code>
  <button type="button" class="btn" id="copyBinance">نسخ Binance ID</button>
  ${m.qr?`<img class="qr-full" src="${m.qr}" alt="Binance Pay QR">`:""}</div>`}
 if(m.platform==="stripe")label="الدفع عبر Stripe Checkout ↗";
 if(m.platform==="wise")label="المتابعة عبر Wise ↗";
 if(m.platform==="revolut")label="المتابعة عبر Revolut ↗";
 if(m.platform==="bank"){label="نسخ IBAN والمتابعة";
  extra=`<div class="bank-box"><p><b>${esc(m.bankName)}</b> · ${esc(m.holder)}</p>
  <div class="copy-row"><code dir="ltr">${esc(m.iban)}</code><button type="button" class="btn small" data-copy-val="${esc(m.iban)}">نسخ IBAN</button></div>
  <div class="copy-row"><span>${esc(m.holder)}</span><button type="button" class="btn small" data-copy-val="${esc(m.holder)}">نسخ الاسم</button></div>
  ${m.swift?`<div class="copy-row"><code dir="ltr">${esc(m.swift)}</code><button type="button" class="btn small" data-copy-val="${esc(m.swift)}">نسخ SWIFT</button></div>`:""}</div>`}
 actionBox.innerHTML=extra+(m.platform==="bank"
  ?`<button type="button" class="btn primary wide smart-main" id="smartGo">${label}</button>`
  :`<a class="btn primary wide smart-main" id="smartGo" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${label}</a>`);
 actionBox.querySelectorAll("[data-copy-val]").forEach(b=>b.onclick=()=>copyText(b.dataset.copyVal));
 const cb=$("#copyBinance");if(cb)cb.onclick=()=>copyText(m.payId,"تم نسخ Binance ID");
 $("#smartGo").onclick=async e=>{if(!amount||amount<=0||amount>remain){e.preventDefault();toast("اختر مبلغًا صحيحًا أولًا");$("#dnCustom").focus();return}if(m.platform==="bank")await copyText(m.iban,"تم نسخ IBAN");setTimeout(showConfirm,250)}};
$$("[data-amount]").forEach(b=>b.onclick=()=>{$$("[data-amount]").forEach(x=>x.classList.toggle("on",x===b));
 if(b.dataset.amount==="custom"){$("#customAmountWrap").hidden=false;$("#dnCustom").focus()}
 else{$("#customAmountWrap").hidden=true;amount=+b.dataset.amount;renderAction()}});
$("#dnCustom").oninput=e=>{amount=Math.min(remain,Math.max(0,Number(e.target.value)||0));renderAction()};
$$("[data-pay-index]").forEach(b=>b.onclick=()=>{selected=+b.dataset.payIndex;
 $$("[data-pay-index]").forEach(x=>{x.classList.toggle("on",x===b);x.setAttribute("aria-checked",x===b)});renderAction()});
let dnProofData="";
$("#dnProofBtn").onclick=()=>$("#dnProof").click();
$("#dnProof").onchange=async e=>{const f=e.target.files[0];if(!f)return;
 try{dnProofData=await KP.compressImageFile(f);$("#dnProofError").textContent="";
  $("#dnProofPreview").innerHTML=`<img class="proof-preview" src="${dnProofData}" alt="معاينة إيصال التحويل">`}
 catch(err){dnProofData="";$("#dnProofError").textContent=err.message}};
$("#dnBack").onclick=()=>{$("#donateConfirm").hidden=true;$("#donateSteps").hidden=false};
$("#dnSent").onclick=()=>{if(!amount||amount>remain)return toast("اختر مبلغًا صحيحًا لا يتجاوز المتبقي");
 const m=methods[selected],anon=$("#dnAnon").checked,txid=$("#dnRef").value.trim();
 const sameDonorCase=donations.filter(d=>d.from===me().email&&d.caseId===c.id);
 const proof=KP.validateTransferProof({txid,receipt:dnProofData},sameDonorCase);
 if(proof.error){$("#dnProofError").textContent=proof.error;toast(proof.error);return}
 const d={id:uid(),caseId:c.id,from:me().email,fromName:anon?"فاعل خير":me().name,to:c.owner,
 amount,method:payMeta(m.platform).name,ref:proof.txid,txid:proof.txid,proofReceipt:dnProofData,
 proofHash:proof.proofHash,status:"pending",at:Date.now()};
 donations.push(d);saveAll();receiptModal(d,c);refresh();
 toast("أُرسل الإثبات قيد التأكيد، ولم يُحتسب في المجموع بعد")};
renderAction()}
function receiptModal(d,c){openModal(`<h2>إيصال تبرع</h2><div class="receipt">
<p><b>Klear</b> — إيصال ${d.status==="confirmed"?"مؤكد":"قيد التأكيد"}</p>
<p>الحالة: ${esc(c.title)}<br>المتبرع: ${esc(d.fromName)}<br>
المبلغ: <b>${money(d.amount)}</b> عبر ${esc(d.method)}<br>
التاريخ: ${new Date(d.at).toLocaleString("ar-u-nu-latn")}<br>رقم الإيصال: <span dir="ltr">${d.id}</span>
${d.txid||d.ref?`<br>TxID: <span dir="ltr">${esc(d.txid||d.ref)}</span>`:""}
${d.proofReceipt?'<br>إثبات مرفق: صورة إيصال التحويل':""}
${d.status==="pending"?'<br><b>قيد التأكيد: لا يُحتسب في مجموع الحالة حتى يؤكد صاحبها الاستلام.</b>':""}</p>
${d.proofReceipt?`<img class="proof-preview" src="${d.proofReceipt}" alt="إيصال التحويل">`:""}</div>
<button class="btn primary wide" id="dlReceipt" type="button">تنزيل الإيصال</button>
<button class="btn ghost wide" onclick="window.print()" type="button">طباعة</button>`);
$("#dlReceipt").onclick=()=>{const blob=new Blob([`Klear receipt ${d.id}\n${c.title}\n${d.amount} via ${d.method}\n${new Date(d.at).toISOString()}`],{type:"text/plain"});
const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="klear-receipt-"+d.id+".txt";a.click()}}

/* Dashboard (Phase 6) */
function renderDashboard(){const u=me();if(!u)return;
const mine=cases.filter(c=>c.owner===u.email),myDon=donations.filter(d=>d.from===u.email);
const confirmed=myDon.filter(d=>d.status==="confirmed");
const pendingIn=donations.filter(d=>d.to===u.email&&d.status==="pending");
$("#kpiGrid").innerHTML=[
["حالاتي",fmt(mine.length)],["جُمع لحالاتي",money(mine.reduce((s,c)=>s+c.raised,0))],
["تبرعاتي المؤكدة",money(confirmed.reduce((s,d)=>s+d.amount,0))],
["بانتظار تأكيدي",fmt(pendingIn.length)],["قراءات عميقة لحالاتي",fmt(mine.reduce((s,c)=>s+(c.dwellReads||0),0))]].map(([t,v])=>`<div class="kpi"><b class="num">${v}</b><span>${t}</span></div>`).join("");
drawChart();coach();
const pendingBadge=$("#pendingBadge");
if(pendingBadge){pendingBadge.textContent=fmt(pendingIn.length);pendingBadge.hidden=!pendingIn.length}
$("#pendingBox").innerHTML=pendingIn.length?pendingIn.map(d=>{const c=cases.find(x=>x.id===d.caseId);
return `<div class="row pending-row"><span><b>${esc(d.fromName)}</b> حوّل <b class="num">${money(d.amount)}</b>
عبر ${esc(d.method)} لحالة «${esc(c?.title||"")}»
<span class="badge warn">قيد التأكيد</span>
${d.txid||d.ref?`<span class="badge">TxID: <span dir="ltr">${esc(d.txid||d.ref)}</span></span>`:""}
${d.proofReceipt?'<span class="badge done">إيصال مرفق</span>':""}
<span class="meta">لا يُحتسب في المجموع قبل تأكيدك · ${fmtDate(d.at)}</span></span>
<span class="row-actions">${d.proofReceipt?`<button class="btn small" data-view-proof="${d.id}">عرض الإيصال</button>`:""}
<button class="btn small primary" data-confirm="${d.id}">تأكيد الاستلام</button>
<button class="btn small ghost" data-reject="${d.id}">رفض / لم يصل</button></span></div>`}).join("")
:'<p class="meta">لا تحويلات بانتظار التأكيد.</p>';
$$("[data-view-proof]").forEach(b=>b.onclick=()=>{const d=donations.find(x=>x.id===b.dataset.viewProof);
 if(d?.proofReceipt)openModal(`<h2>إيصال تحويل قيد التأكيد</h2><p>${esc(d.fromName)} · ${money(d.amount)} عبر ${esc(d.method)}</p><img class="proof-full" src="${d.proofReceipt}" alt="إيصال التحويل">`)});
$$("[data-confirm]").forEach(b=>b.onclick=()=>{const d=donations.find(x=>x.id===b.dataset.confirm);
if(!d||d.status!=="pending")return toast("هذا التحويل عولج سابقًا ولن يُحتسب مرتين");
const c=cases.find(x=>x.id===d.caseId);d.status="confirmed";d.confirmedAt=Date.now();
if(c){c.raised=Math.min(c.amount,c.raised+d.amount);
if(pct(c)>=100)toast("اكتمل سداد الحالة وقُفلت تلقائيًا")}
saveAll();refresh();toast("تم تأكيد الاستلام واحتسابه في المجموع")});
$$("[data-reject]").forEach(b=>b.onclick=()=>{const d=donations.find(x=>x.id===b.dataset.reject);
if(!d||d.status!=="pending")return toast("هذا التحويل عولج سابقًا");
d.status="rejected";d.rejectedAt=Date.now();saveAll();refresh();
toast("رُفض الإثبات ولم يُحتسب في المجموع")});
$("#myCases").innerHTML=mine.length?mine.map(c=>`<div class="row"><span><b>${esc(c.title)}</b>
<span class="meta"> · ${percent(pct(c))} · ${c.verified?"موثقة":"قيد التحقق"} · قراءات عميقة ${fmt(c.dwellReads||0)}</span>
${donations.some(d=>d.caseId===c.id&&d.status==="pending")?`<span class="badge warn">${fmt(donations.filter(d=>d.caseId===c.id&&d.status==="pending").length)} قيد التأكيد</span>`:""}</span>
<span class="row-actions"><button class="btn small" data-update-my="${c.id}">تحديث شفافية</button>
<button class="btn small" data-share-my="${c.id}">مشاركة</button>
${pct(c)>=100?`<button class="btn small" data-thanks-my="${c.id}">إضافة رسالة شكر / إيصال سداد</button>`:""}</span></div>`).join("")
:'<p class="meta">لم تنشر حالة بعد. اضغط «حالة جديدة» بالأعلى.</p>';
$$("[data-share-my]").forEach(b=>b.onclick=()=>shareCase(cases.find(c=>c.id===b.dataset.shareMy)));
$$("[data-thanks-my]").forEach(b=>b.onclick=()=>{const c=cases.find(x=>x.id===b.dataset.thanksMy);
openModal(`<h2>رسالة شكر / إيصال سداد</h2><p>${esc(c.title)}</p>
<form id="thanksForm"><label>رسالة شكر قصيرة<textarea id="thanksText" rows="3" maxlength="220" placeholder="اشكر من ساهم بعد اكتمال السداد…">${esc(c.thanks||"")}</textarea></label>
<div class="count"><span id="thanksCount">${(c.thanks||"").length}</span>/220</div>
<div class="proof-upload"><b>صورة إيصال السداد (اختيارية)</b>
<p class="fine">احرص على طمس رقم الهوية أو الحساب البنكي قبل رفع الإيصال. تُضغط الصورة تلقائيًا على جهازك.</p>
<button class="btn" id="receiptBtn" type="button">اختيار صورة الإيصال</button>
<input type="file" id="receiptFile" accept="image/*" class="hidden-file" hidden>
<div id="receiptPreview">${c.receipt?`<img class="proof-preview" src="${c.receipt}" alt="إيصال السداد">`:""}</div></div>
<button class="btn primary wide" type="submit">حفظ رسالة الشكر</button></form>`);
let receiptData=c.receipt||"";
$("#thanksText").oninput=e=>$("#thanksCount").textContent=e.target.value.length;
$("#receiptBtn").onclick=()=>$("#receiptFile").click();
$("#receiptFile").onchange=e=>{const f=e.target.files[0];if(!f)return;
 const img=new Image(),url=URL.createObjectURL(f);
 img.onload=()=>{const scale=Math.min(1,900/Math.max(img.width,img.height));
  const cv=document.createElement("canvas");cv.width=Math.round(img.width*scale);cv.height=Math.round(img.height*scale);
  cv.getContext("2d").drawImage(img,0,0,cv.width,cv.height);URL.revokeObjectURL(url);
  receiptData=cv.toDataURL("image/jpeg",.82);
  $("#receiptPreview").innerHTML=`<img class="proof-preview" src="${receiptData}" alt="معاينة إيصال السداد">`};
 img.src=url};
$("#thanksForm").onsubmit=e=>{e.preventDefault();
 c.thanks=$("#thanksText").value.trim().slice(0,220);c.receipt=receiptData;
 saveCases();closeModal();refresh();toast("حُفظت رسالة الشكر وإيصال السداد")}});
$$("[data-update-my]").forEach(b=>b.onclick=()=>{const c=cases.find(x=>x.id===b.dataset.updateMy);
openModal(`<h2>تحديث شفافية</h2><p>${esc(c.title)}</p>
<form id="updateForm"><label>ماذا حدث؟<textarea id="updateText" rows="4" required maxlength="500" placeholder="مثال: استلمت دفعة اليوم وسددت جزءًا من الفاتورة…"></textarea></label>
<button class="btn primary wide" type="submit">نشر التحديث</button></form>
${c.updates?.length?`<div class="updates-list">${[...c.updates].reverse().map(x=>`<article><small>${fmtDate(x.at)}</small><p>${esc(x.text)}</p></article>`).join("")}</div>`:""}`);
$("#updateForm").onsubmit=e=>{e.preventDefault();const text=$("#updateText").value.trim();if(!text)return;
c.updates??=[];c.updates.push({text,at:Date.now()});saveCases();closeModal();refresh();toast("نُشر تحديث الشفافية")}});
$("#myDonations").innerHTML=myDon.length?myDon.map(d=>{const c=cases.find(x=>x.id===d.caseId);
return `<div class="row"><span><b class="num">${money(d.amount)}</b> لـ«${esc(c?.title||"حالة")}»
<span class="badge ${d.status==="confirmed"?"done":d.status==="rejected"?"rejected":"warn"}">${d.status==="confirmed"?"مؤكد ومحتسب":d.status==="rejected"?"مرفوض":"قيد التأكيد · غير محتسب بعد"}</span>
${d.txid||d.ref?`<span class="badge">TxID: <span dir="ltr">${esc(d.txid||d.ref)}</span></span>`:""}
${d.proofReceipt?'<span class="badge done">إيصال مرفق</span>':""}</span>
<button class="btn small" data-receipt="${d.id}">الإيصال</button></div>`}).join("")
:'<p class="meta">لا تبرعات بعد.</p>';
$$("[data-receipt]").forEach(b=>b.onclick=()=>{const d=donations.find(x=>x.id===b.dataset.receipt);
receiptModal(d,cases.find(c=>c.id===d.caseId)||{title:"حالة",currency:"$"})})}
function drawChart(){const cv=$("#chart");if(!cv)return;const ctx=cv.getContext("2d");
const days=[...Array(7)].map((_,i)=>{const day=new Date();day.setHours(0,0,0,0);day.setDate(day.getDate()-(6-i));
const next=new Date(day);next.setDate(next.getDate()+1);
return{label:fmtDate(day,{weekday:"short"}),date:fmt(day.getDate()),
v:donations.filter(d=>d.status==="confirmed"&&d.at>=day.getTime()&&d.at<next.getTime()).reduce((s,d)=>s+Number(d.amount||0),0)}});
const max=Math.max(...days.map(d=>d.v),0);ctx.clearRect(0,0,cv.width,cv.height);
ctx.font='600 14px Inter, "IBM Plex Sans Arabic", sans-serif';ctx.textAlign="center";
if(!max){ctx.fillStyle="#8E8E93";ctx.font='15px "IBM Plex Sans Arabic", sans-serif';
ctx.fillText("لا توجد تبرعات مؤكدة خلال آخر 7 أيام بعد",cv.width/2,cv.height/2-8)}
days.forEach((d,i)=>{const w=cv.width/7,h=max?(cv.height-72)*d.v/max:0,x=i*w+w*.22,y=cv.height-48-h;
if(h>0){ctx.fillStyle="#fff";ctx.beginPath();ctx.roundRect(x,y,w*.56,h,7);ctx.fill()}
ctx.fillStyle="#A1A1AA";ctx.font='600 14px Inter, "IBM Plex Sans Arabic", sans-serif';
ctx.fillText(d.label,i*w+w/2,cv.height-26);
ctx.fillStyle="#63636B";ctx.fillText(d.date,i*w+w/2,cv.height-8);
if(d.v>0){ctx.fillStyle="#F5F5F7";ctx.fillText("$"+fmt(d.v),i*w+w/2,y-7)}})}
const COACH=["شارك حالتك مع 3 أشخاص تثق بهم اليوم؛ المشاركة الشخصية أقوى من النشر العام.",
"حدّث قصتك برقم واحد واضح: كم تبقى بالضبط ولماذا هذا الأسبوع مهم.",
"اشكر كل متبرع بتعليق علني؛ الشكر يضاعف الثقة ويجلب متبرعين جددًا.",
"فعّل وسيلة استلام ثانية على الأقل؛ خيار واحد يخسرك متبرعين.",
"اطلب توثيق حالتك من الإدارة؛ الحالات الموثقة تجمع أسرع بثقة أعلى."];
let coachI=0;function coach(){const u=me(),mine=u?cases.filter(c=>c.owner===u.email):[];
const dwell=mine.reduce((s,c)=>s+(c.dwellReads||0),0);
const dynamic=dwell?`حالاتك حققت ${fmt(dwell)} قراءة عميقة (بقاء 5 ثوانٍ على الأقل). انشر تحديث شفافية قصيرًا لتحويل هذا الاهتمام إلى تبرعات.`:
"لا قراءات عميقة بعد لحالاتك؛ شارك رابط الحالة وبطاقة الستوري لجذب قراء يبقون ويتفاعلون.";
$("#coachBox").innerHTML=`<p>${coachI===0?dynamic:COACH[(coachI-1)%COACH.length]}</p>`}
$("#coachBtn").onclick=()=>{coachI++;coach()};

/* Kora AI (Phase 4) */
function koraSay(text,meMsg){const box=$("#koraMsgs");
box.innerHTML+=`<div class="msg ${meMsg?"me":"bot"}">${esc(text)}</div>`;box.scrollTop=box.scrollHeight}
function openKora(){$("#koraPop").hidden=false;
if(!$("#koraMsgs").children.length)koraSay("أهلًا، أنا Kora. أتحقق من الحالات داخل المنصة وأوجّهك خطوة بخطوة. جرّب الأزرار بالأسفل أو اسألني مباشرة.")}
$("#koraFab").onclick=()=>$("#koraPop").hidden?openKora():$("#koraPop").hidden=true;
function closeKora(){$("#koraPop").hidden=true}
closeKora();
$("#koraClose").addEventListener("click",e=>{e.preventDefault();e.stopPropagation();closeKora()});
function koraVerify(c,open){if(open)openKora();
const checks=[["شارة التوثيق",c.verified?"موثقة من الإدارة":"غير موثقة بعد"],
["وسائل الاستلام",c.methods.length+" وسيلة معلنة"],
["اكتمال القصة",c.story.length>60?"قصة مفصلة":"قصة قصيرة، اطلب تفاصيل"],
["تقدم الجمع",percentText(pct(c))+" ("+moneyText(c.raised)+" من "+moneyText(c.amount)+")"],
["بلاغات",reports.filter(r=>r.caseId===c.id).length+" بلاغ"],
["تفاعل المجتمع",c.likes+" إعجاب و"+c.comments.length+" تعليق"]];
const score=(c.verified?40:10)+Math.min(20,c.methods.length*10)+(c.story.length>60?20:5)+Math.min(20,c.likes);
koraSay(`تحقق Kora من «${c.title}»:\n`+checks.map(([k,v])=>"• "+k+": "+v).join("\n")+
`\nدرجة الثقة الداخلية: ${Math.min(100,score)}/100. `+
(c.verified?"مؤشرات جيدة، وتبرع دائمًا عبر الوسائل المعلنة داخل الحالة فقط.":
"الحالة غير موثقة بعد؛ تبرع بحذر أو انتظر التوثيق."))}
$$("[data-chip]").forEach(b=>b.onclick=()=>{const k=b.dataset.chip;
if(k==="verify"){const c=cases.find(x=>pct(x)<100);koraSay("تحقق من حالة",true);koraVerify(c)}
if(k==="donate"){koraSay("كيف أتبرع بأمان؟",true);koraSay("للتبرع بأمان: افتح الحالة، استخدم وسيلة الاستلام المعلنة داخلها فقط، حوّل مباشرة، ثم اضغط «تبرع مباشر» وسجّل تحويلك ليؤكده صاحب الحالة. لا ترسل مالًا لوسيط يدّعي تمثيل Klear.",false)}
if(k==="publish"){koraSay("كيف أنشر حالتي؟",true);koraSay("لنشر حالتك: أكمل ملفك ووسائل الاستلام، اضغط «حالة جديدة»، اكتب قصة صادقة ومبلغًا محددًا. تبدأ حالتك «قيد التحقق» ثم توثقها الإدارة.",false)}
if(k==="web"){const q=encodeURIComponent("Klear سداد ديون حالة موثقة");
koraSay("بحث ويب عن حالة",true);koraSay("بحث ويب خارجي (يفتح في نافذة جديدة من الرابط بالأسفل):",false);
$("#koraMsgs").innerHTML+=`<div class="msg bot"><a href="https://www.google.com/search?q=${q}" target="_blank" rel="noopener">فتح بحث الويب</a></div>`}});
$("#koraForm").onsubmit=e=>{e.preventDefault();const q=$("#koraInput").value.trim();if(!q)return;
$("#koraInput").value="";koraSay(q,true);
const hit=cases.find(c=>q.includes(c.name)||q.includes(c.title.slice(0,8)));
setTimeout(()=>{if(hit)koraVerify(hit);
else if(/تبرع|ادفع|حوّل/.test(q))koraSay("افتح أي حالة واضغط «تبرع مباشر»، حوّل بالوسيلة المعلنة ثم سجّل تحويلك. صاحب الحالة يؤكده من لوحته فيُحتسب فورًا.");
else if(/انشر|حالة|دين/.test(q))koraSay("اضغط «حالة جديدة» بالأعلى، واكتب عنوانًا وقصة ومبلغًا ووسيلة استلام. أنصحك بإكمال ملفك أولًا من صورتك بالأعلى.");
else if(/لوحة|إحص|تأكيد/.test(q))koraSay("لوحتك تعرض مؤشراتك ورسم نشاط التبرعات وصندوق تأكيد التحويلات الواردة لحالاتك.");
else koraSay("أستطيع التحقق من أي حالة بذكر اسم صاحبها، وشرح التبرع الآمن، ونشر الحالات، ولوحة التحكم. جرّب أحد الأزرار السريعة.")},350)};

/* Admin (Phase 7) */
function renderAdmin(){const u=me();if(!u||u.role!=="admin"){$$(".admin-nav").forEach(b=>b.hidden=true);$("#view-admin").hidden=true;$("#adminBox").innerHTML="";return}
$("#adminBox").innerHTML=`
<div class="kpis"><div class="kpi"><b class="num">${fmt(cases.length)}</b><span>حالة</span></div>
<div class="kpi"><b class="num">${fmt(cases.filter(c=>c.verified).length)}</b><span>موثقة</span></div>
<div class="kpi"><b class="num" id="adminConfirmedTotal">${money(donations.filter(d=>d.status==="confirmed").reduce((s,d)=>s+d.amount,0))}</b><span>تبرعات مؤكدة (${fmt(donations.filter(d=>d.status==="confirmed").length)})</span></div>
<div class="kpi"><b class="num">${fmt(reports.filter(r=>r.status==="new").length)}</b><span>بلاغ جديد</span></div></div>
<article class="panel"><h3>توثيق الحالات</h3>${cases.map(c=>`<div class="row">
<span><b>${esc(c.title)}</b> <span class="meta">${esc(c.name)} · ${percent(pct(c))}</span></span>
<button class="btn small ${c.verified?"ghost":"primary"}" data-verify="${c.id}">${c.verified?"إلغاء التوثيق":"توثيق"}</button></div>`).join("")}</article>
<article class="panel"><h3>البلاغات</h3>${reports.length?reports.map(r=>{const c=cases.find(x=>x.id===r.caseId);
return `<div class="row"><span><b>${esc(r.reason)}</b> عن «${esc(c?.title||"")}» <span class="meta">${esc(r.text)}</span></span>
<button class="btn small" data-report-done="${r.id}" ${r.status==="done"?"disabled":""}>${r.status==="done"?"عولج":"تعليم كمعالج"}</button></div>`}).join("")
:'<p class="meta">لا بلاغات.</p>'}</article>`;
$$("[data-verify]").forEach(b=>b.onclick=()=>{const c=cases.find(x=>x.id===b.dataset.verify);
c.verified=!c.verified;saveCases();refresh();toast(c.verified?"وُثقت الحالة":"أُلغي توثيق الحالة")});
$$("[data-report-done]").forEach(b=>b.onclick=()=>{reports.find(r=>r.id===b.dataset.reportDone).status="done";
saveAll();renderAdmin();toast("عولج البلاغ")})}

/* Init */
if(me())enterApp();
