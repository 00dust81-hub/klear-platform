"use strict";
const KP=(()=>{
const esc=s=>String(s??"").replace(/[&<>\"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const initials=n=>String(n||"؟").trim().split(/\s+/).map(w=>w[0]).slice(0,2).join(" ")||"؟";
const fmt=n=>Number(n||0).toLocaleString("en-US");
const ico=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const ICONS={
paypal:`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" opacity=".55" d="M7.2 20.5 8.6 3.8c.1-.5.5-.8 1-.8h4.2c3 0 4.9 1.7 4.7 4.3-.2 3.2-2.5 5-5.8 5H10l-.6 6.8c0 .5-.4.9-.9.9H7.7c-.4 0-.6-.2-.5-.5Z"/><path fill="currentColor" d="M10.2 20.5 11.6 6.7c.1-.5.5-.8 1-.8h3.2c2.4 0 3.9 1.4 3.7 3.5-.2 2.6-2 4.1-4.7 4.1h-2.2l-.5 5.6c0 .5-.4.9-.9.9h-.7c-.3 0-.4-.2-.3-.5Z"/></svg>`,
binance:`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.8 14.6 5.4 12 8 9.4 5.4Zm-6.6 6.6L8 12l-2.6 2.6L2.8 12Zm13.2 0L21.2 12l-2.6 2.6L16 12ZM12 8.9 15.1 12 12 15.1 8.9 12Zm0 7.1 2.6 2.6L12 21.2l-2.6-2.6Z"/></svg>`,
nowpayments:ico('<circle cx="12" cy="12" r="9"/><path d="M8.5 16V8l7 8V8"/>'),
stripe:`<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="currentColor" opacity=".16"/><path fill="currentColor" d="M15.9 8.2c-.5-.4-1.3-.6-2.3-.6-1.8 0-3 .9-3 2.4 0 3.2 5.4 1.9 5.4 4 0 .7-.7 1.1-1.8 1.1-1.2 0-2.3-.4-3.2-1l-.7 2.2c.8.6 2.2 1 3.8 1 2.2 0 3.7-1.1 3.7-2.9 0-3.4-5.4-2-5.4-4 0-.6.6-1 1.6-1 .9 0 1.8.3 2.5.7Z"/></svg>`,
wise:`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M2.5 5.5h3.7l2.5 8.2 2.4-6.2h2.5l2.3 6.2 2.6-8.2h3l-4.3 13h-3.1l-2.3-6-2.4 6H6.3Z"/></svg>`,
revolut:`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 20V4h5.2c3.1 0 5 1.7 5 4.4 0 2-1.1 3.5-2.9 4.1L18 20h-3.8l-3.1-6.8H10V20Zm3-9.4h2.1c1.4 0 2.2-.8 2.2-2s-.8-2-2.2-2H10Z"/></svg>`,
bank:ico('<path d="m3 9 9-5 9 5"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3.5 20h17M4 17h16"/>')};
const PLATFORMS=[{id:"binance-merchant",name:"Binance Pay Merchant",desc:"دفع تلقائي — عودة وتحديث فوري",auto:true},{id:"nowpayments",name:"NOWPayments",desc:"دفع كريبتو تلقائي — عودة وتحديث فوري",auto:true},{id:"paypal",name:"PayPal",desc:"فتح مباشر مع المبلغ"},{id:"binance",name:"Binance Pay",desc:"صفر عمولة عبر التطبيق"},{id:"stripe",name:"Stripe",desc:"بطاقة / Apple Pay / Google Pay"},{id:"wise",name:"Wise",desc:"تحويل دولي مباشر"},{id:"revolut",name:"Revolut",desc:"فتح مباشر عبر التطبيق"},{id:"bank",name:"تحويل بنكي دولي",desc:"IBAN / SWIFT مع نسخ سريع"}];
const isAuto=m=>Boolean(m&&(meta(m.platform)||{}).auto);
const HOSTS=new Set(["paypal.me","www.paypal.com","paypal.com","buy.stripe.com","checkout.stripe.com","www.binance.com","binance.com","app.binance.com","s.binance.com","merchant.binance.com","nowpayments.io","www.nowpayments.io","wise.com","revolut.me"]);
const officialUrl=v=>{try{const u=new URL(v);return u.protocol==="https:"&&HOSTS.has(u.hostname.toLowerCase())?u:null}catch{return null}};
const cleanTag=v=>String(v||"").trim().replace(/^@/,"").replace(/\/+$/,"");
function validIban(v){const x=String(v||"").replace(/\s/g,"").toUpperCase();if(!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(x))return false;let r=x.slice(4)+x.slice(0,4),rem=0;for(const ch of r){const n=/\d/.test(ch)?ch:String(ch.charCodeAt(0)-55);for(const d of n)rem=(rem*10+ +d)%97}return rem===1}
function makeMethod(platform,f={}){const bad=m=>({error:m});
 if(platform==="paypal"){let v=cleanTag(f.value??f.username);const m=v.match(/paypal\.me\/([A-Za-z0-9._-]+)/i);if(m)v=m[1];if(/^https?:/i.test(v)&&!officialUrl(v))return bad("رابط غير رسمي: يُقبل paypal.me فقط.");if(!/^[A-Za-z0-9._-]{1,40}$/.test(v))return bad("أدخل اسم مستخدم PayPal.Me صحيحًا.");return{method:{platform,username:v}}}
 if(platform==="binance"){const mode=f.mode||(f.url?"link":"id");if(mode==="link"){const u=officialUrl(String(f.url||"").trim());if(!u||!u.hostname.includes("binance.com"))return bad("رابط غير رسمي: نطاقات Binance الرسمية فقط.");return{method:{platform,mode,url:u.href}}}const id=String(f.payId||"").trim();if(!/^[A-Za-z0-9_-]{4,40}$/.test(id))return bad("أدخل Binance Pay ID صحيحًا.");return{method:{platform,mode:"id",payId:id,qr:/^data:image\//.test(f.qr||"")?f.qr:""}}}
 if(platform==="stripe"){const u=officialUrl(String(f.value??f.url??"").trim());if(!u||!["buy.stripe.com","checkout.stripe.com"].includes(u.hostname))return bad("رابط غير رسمي: buy.stripe.com أو checkout.stripe.com فقط.");return{method:{platform,url:u.href}}}
 if(platform==="wise"){let v=cleanTag(f.value??f.tag??f.url);const m=v.match(/wise\.com\/pay\/me\/([A-Za-z0-9._-]+)/i);if(m)v=m[1];if(/^https?:/i.test(v)&&!officialUrl(v))return bad("رابط غير رسمي: wise.com/pay/me فقط.");if(!/^[A-Za-z0-9._-]{1,50}$/.test(v))return bad("أدخل Wise Tag صحيحًا.");return{method:{platform,tag:v,url:"https://wise.com/pay/me/"+encodeURIComponent(v)}}}
 if(platform==="revolut"){let v=cleanTag(f.value??f.tag??f.url);const m=v.match(/revolut\.me\/([A-Za-z0-9._-]+)/i);if(m)v=m[1];if(/^https?:/i.test(v)&&!officialUrl(v))return bad("رابط غير رسمي: revolut.me فقط.");if(!/^[A-Za-z0-9._-]{1,50}$/.test(v))return bad("أدخل Revolut Tag صحيحًا.");return{method:{platform,tag:v,url:"https://revolut.me/"+encodeURIComponent(v)}}}
 if(platform==="binance-merchant"){const u=officialUrl(String(f.value??f.url??"").trim());if(!u||!["www.binance.com","binance.com","app.binance.com","s.binance.com","merchant.binance.com"].includes(u.hostname))return bad("رابط غير رسمي: رابط دفع Binance Pay Merchant من نطاقات Binance الرسمية فقط.");return{method:{platform,url:u.href,auto:true}}}
 if(platform==="nowpayments"){if(f.connected)return{method:{platform,connected:true,auto:true}}
  const v=String(f.value??f.url??"").trim();if(!v)return{method:{platform,connected:true,auto:true}}
  const u=officialUrl(v);if(!u||!["nowpayments.io","www.nowpayments.io"].includes(u.hostname)||!/^\/(payment|donation)(\/|$)/.test(u.pathname))return bad("رابط غير رسمي: رابط دفع أو تبرع NOWPayments الرسمي فقط (nowpayments.io/payment أو /donation).");return{method:{platform,url:u.href,auto:true}}}
 if(platform==="bank"){const iban=String(f.iban||"").replace(/\s/g,"").toUpperCase(),holder=String(f.holder||"").trim(),bank=String(f.bankName||"").trim(),swift=String(f.swift||"").trim().toUpperCase();if(!bank||!holder)return bad("أدخل اسم البنك واسم صاحب الحساب.");if(!validIban(iban))return bad("رقم IBAN غير صحيح.");if(swift&&!/^[A-Z0-9]{8}([A-Z0-9]{3})?$/.test(swift))return bad("رمز SWIFT غير صحيح.");return{method:{platform,bankName:bank,holder,iban,swift}}}
 return bad("منصة دفع غير معتمدة.")}
const normalizeMethods=a=>[...new Map((a||[]).map(m=>m&&makeMethod(m.platform,m).method).filter(Boolean).map(m=>[m.platform+(m.username||m.url||m.payId||m.iban||""),m])).values()];
const meta=id=>PLATFORMS.find(x=>x.id===id);
const summary=m=>m.platform==="nowpayments"?(m.connected?"مربوط — فاتورة تلقائية لكل تبرع":m.url):m.platform==="paypal"?"paypal.me/"+m.username:m.platform==="binance"?(m.mode==="link"?m.url:"Binance ID: "+m.payId):m.platform==="bank"?m.bankName+" · "+m.iban:m.url;
function payUrl(m,amount){const a=Math.max(0,Math.round(Number(amount)||0));if(m.platform==="paypal")return"https://paypal.me/"+encodeURIComponent(m.username)+(a?"/"+a+"USD":"");if(m.platform==="revolut")return m.url+(a?"/"+a:"");if(m.platform==="binance")return m.mode==="link"?m.url:"https://www.binance.com/";return m.url||null}
const icon=(id,cls="")=>`<span class="pay-logo ${cls}" data-pay="${id}" aria-hidden="true">${ICONS[id]||ICONS[id==="binance-merchant"?"binance":""]||""}</span>`;
const b64urlEncode=obj=>{const bytes=new TextEncoder().encode(JSON.stringify(obj));let s="";bytes.forEach(b=>s+=String.fromCharCode(b));return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")};
const b64urlDecode=str=>{const s=str.replace(/-/g,"+").replace(/_/g,"/");const bin=atob(s+"=".repeat((4-s.length%4)%4));return JSON.parse(new TextDecoder().decode(Uint8Array.from(bin,c=>c.charCodeAt(0))))};
let toastT;function toast(m){let t=document.querySelector("#toast");if(!t){t=document.createElement("div");t.id="toast";t.className="toast";t.setAttribute("role","status");document.body.append(t)}t.textContent=m;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>t.hidden=true,3400)}
async function copyText(text,msg){try{await navigator.clipboard.writeText(text)}catch{const ta=document.createElement("textarea");ta.value=text;document.body.append(ta);ta.select();document.execCommand("copy");ta.remove()}toast(msg||"تم النسخ")}
const LOGO=`<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M14 44a20 20 0 1 1 36 0" stroke="#F5F5F7" stroke-width="5" stroke-linecap="round"/><path d="M32 8v14M24 15l8-7 8 7" stroke="#F5F5F7" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/* ===== v17/v18: micro-giving, Kora polish, branded QR, story, transfer proof ===== */
function microText(goal,raised){const remaining=Math.max(0,(Number(goal)||0)-(Number(raised)||0));if(!goal||remaining<=0)return"";
 const step=remaining<=50?5:remaining<=200?10:remaining<=1000?20:remaining<=2500?25:50;
 const count=Math.ceil(remaining/step);
 if(count===1)return`تكفي مساهمة شخص واحد بـ $${fmt(remaining)} لتكتمل الحالة`;
 if(count===2)return`تكفي مساهمة شخصين بـ $${fmt(step)} لتكتمل الحالة`;
 if(count<=10)return`تكفي مساهمة ${fmt(count)} أشخاص بـ $${fmt(step)} لتكتمل الحالة`;
 return`تكفي مساهمة ${fmt(count)} شخصًا بـ $${fmt(step)} لتكتمل الحالة`}
function microLine(goal,raised){const t=microText(goal,raised);if(!t)return"";
 return`<p class="micro-line">${esc(t).replace(/\$[\d,]+/g,m=>`<span dir="ltr">${m}</span>`).replace(/(?<![\d$])(\d[\d,]*)(?=\s+(?:أشخاص|شخصًا))/g,'<span dir="ltr">$1</span>')}</p>`}
const DIALECT=[
[/(?<![\p{L}])(بدي|بدّي|عايز|عاوز|أبغى|ابغى)(?![\p{L}])/gu,"أحتاج إلى"],
[/(?<![\p{L}])(علشان|عشان|مشان)(?![\p{L}])/gu,"لأن"],
[/(?<![\p{L}])(هيك|كده)(?![\p{L}])/gu,"بهذه الصورة"],
[/(?<![\p{L}])(كتير|كثير)(?![\p{L}])/gu,"كثيرًا"],
[/(?<![\p{L}])(هلق|دلوقتي|الحين|توّا)(?![\p{L}])/gu,"الآن"],
[/(?<![\p{L}])(مصاري|فلوس|قروش)(?![\p{L}])/gu,"مال"],
[/(?<![\p{L}])(شغلي|شغل)(?![\p{L}])/gu,"عملي"],
[/(?<![\p{L}])(ولادي|عيالي)(?![\p{L}])/gu,"أطفالي"],
[/(?<![\p{L}])(تعبانين|تعبانة|تعبان)(?![\p{L}])/gu,"متعبون"],
[/(?<![\p{L}])(مش قادر|مش قادرة|ما بقدر|ما أقدر)(?![\p{L}])/gu,"لا أستطيع"],
[/(?<![\p{L}])(عندي دين|عليّ دين|علي دين)(?![\p{L}])/gu,"تراكم عليّ دين"],
[/(?<![\p{L}])(ساعدوني|ساعدني|الله يخليكم)(?![\p{L}])/gu,"أرجو المساعدة"],
[/(?<![\p{L}])(ايجار|إيجار البيت)(?![\p{L}])/gu,"إيجار المنزل"],
[/(?<![\p{L}])(العيال|الاولاد|الأولاد)(?![\p{L}])/gu,"الأبناء"],
[/(?<![\p{L}])(البيت)(?![\p{L}])/gu,"المنزل"],
[/(?<![\p{L}])(سريع|سريعة)(?![\p{L}])/gu,"عاجلة"]];
function polishStory(raw,opts={}){const o=typeof opts==="number"?{max:opts}:opts,max=o.max||600,
 tone=["formal","warm","concise"].includes(o.tone)?o.tone:"formal",context=o.context==="profile"?"profile":"case";
 let t=String(raw||"").trim();const found=[];
 const checks=[["رابطًا خارجيًا",/https?:\/\/|www\./i],["بريدًا إلكترونيًا",/[\w.+-]+@[\w-]+\.[\w.]+/],
 ["رقم هاتف أو رقمًا طويلًا",/\+?\d[\d\s-]{7,}\d/],["رقم IBAN أو بطاقة",/\b[A-Z]{2}\d{2}[A-Z0-9 ]{11,30}\b|\b(?:\d[ -]?){13,19}\b/i]];
 checks.forEach(([label,re])=>{if(re.test(t))found.push(label)});
 const warning=found.length?`تنبيه خصوصية: حُذف من الصياغة المقترحة ما يشبه ${found.join(" و")}. يُفضّل عدم كتابة أرقام حساسة أو روابط داخل النص.`:"";
 t=t.replace(/https?:\/\/\S+|www\.\S+/gi,"").replace(/[\w.+-]+@[\w-]+\.[\w.]+/g,"")
  .replace(/\b[A-Z]{2}\d{2}[A-Z0-9 ]{11,30}\b/gi,"").replace(/\+?\d[\d\s-]{7,}\d/g,"");
 if(found.length)t=t.replace(/،[^.!؟]*(?:رقمي|هاتفي|رابط|إيميل|بريد)[^.!؟]*(?=[.!؟]|$)/g,"")
  .replace(/\s*(?:و)?(?:رقمي|هاتفي|رابطي|إيميلي|بريدي)\s*(?=[.!؟]|$)/g,"");
 let dialectChanged=false;
 for(const [re,repl] of DIALECT){const before=t;t=t.replace(re,repl);if(t!==before)dialectChanged=true}
 t=t.replace(/([.!؟،؛])\1+/g,"$1").replace(/\s+([.!؟،؛])/g,"$1").replace(/\s+/g," ").trim();
 let parts=t.split(/(?<=[.!؟])\s+/).map(x=>x.trim()).filter(Boolean);
 parts=[...new Map(parts.map(x=>[x.replace(/[.!؟\s]/g,""),x])).values()];
 if(tone==="concise")parts=parts.slice(0,2);else parts=parts.slice(0,3);
 t=parts.join(" ").replace(/([.!؟])\./g,"$1");
 if(t&&!/[.!؟]$/.test(t))t+=".";
 const closing=context==="profile"
  ?{formal:"أي مساهمة مباشرة تساعدني على تجاوز هذه المرحلة بكرامة.",
    warm:"وجودكم إلى جانبي يصنع فرقًا حقيقيًا، وكل مساهمة مهما صغرت تقرّبني من الاستقرار.",
    concise:"كل مساهمة مباشرة تقرّبني من تجاوز هذه المرحلة."}[tone]
  :{formal:"أي مساهمة مباشرة تساعد على إكمال هذه الحاجة وتخفيف العبء.",
    warm:"كل مساهمة، مهما صغرت، تمنح أسرتي فرصة أهدأ وتقرّبنا من إغلاق هذا الدين.",
    concise:"كل مساهمة مباشرة تقرّب الحالة من الاكتمال."}[tone];
 if(tone==="warm"&&t&&!/شكر|جزاكم|بارك/.test(t))t+=" "+closing;
 else if(parts.length<2&&t)t+=" "+closing;
 if(t.length>max){t=t.slice(0,max-1).replace(/\s+\S*$/,"").trim();if(!/[.!؟]$/.test(t))t+="."}
 return{text:t,warning,tone,context,dialectChanged}}
function polishPreview(box,raw,{max=600,context="case",onAccept}={}){
 if(String(raw||"").trim().length<10){toast("اكتب بضع كلمات أولًا ليحسّنها Kora AI");return}
 let tone="concise";box.hidden=false;
 const tones=[["concise","مختصر وواضح"],["warm","إنساني ودافئ"]];
 const render=()=>{const r=polishStory(raw,{max,tone,context});
  box.innerHTML=`<div class="polish-box"><small>صياغة مقترحة من Kora AI · ${context==="profile"?"نبذة ملف تبرع":"قصة حالة"}</small>
  <div class="polish-tones" role="radiogroup" aria-label="نبرة الصياغة">${tones.map(([id,label])=>`<button type="button" data-tone="${id}" class="${id===tone?"on":""}" role="radio" aria-checked="${id===tone}">${label}</button>`).join("")}</div>
  <p>${esc(r.text)}</p>${r.dialectChanged?'<p class="polish-note">حُوّلت عبارات عامية إلى فصحى واضحة مع الحفاظ على المعنى.</p>':""}
  ${r.warning?`<p class="polish-warn">${esc(r.warning)}</p>`:""}
  <div class="polish-actions"><button type="button" class="btn small primary" data-polish-ok>اعتماد الصياغة</button>
  <button type="button" class="btn small ghost" data-polish-no>إبقاء نصي</button></div></div>`;
  box.querySelectorAll("[data-tone]").forEach(b=>b.onclick=()=>{tone=b.dataset.tone;render()});
  box.querySelector("[data-polish-ok]").onclick=()=>{onAccept?.(r.text);box.hidden=true;box.innerHTML="";toast("اعتُمدت الصياغة المحسّنة")};
  box.querySelector("[data-polish-no]").onclick=()=>{box.hidden=true;box.innerHTML=""}};
 render()}
const loadScript=src=>new Promise((res,rej)=>{const sc=document.createElement("script");sc.src=src;sc.async=true;
 sc.onload=()=>res(true);sc.onerror=()=>{sc.remove();rej(new Error(src))};document.head.append(sc)});
let qrGenPromise,qrLibPromise;
async function ensureQRGenerator(){if(typeof window!=="undefined"&&typeof window.qrcode==="function")return true;
 qrGenPromise??=(async()=>{for(const src of[
  "https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js"]){
   try{await loadScript(src);if(typeof window.qrcode==="function")return true}catch{}}return false})();
 return qrGenPromise}
async function ensureQR(){if(window.QRCode)return true;
 qrLibPromise??=(async()=>{try{await loadScript("https://cdn.jsdelivr.net/npm/qrcode@1.5.3/build/qrcode.min.js")}catch{}
  return !!window.QRCode})();
 return qrLibPromise}
function drawCenterLogo(x,cx,cy,size){const box=size*.21,half=box/2;
 x.save();x.fillStyle="#fff";x.beginPath();x.roundRect(cx-half,cy-half,box,box,box*.24);x.fill();
 x.strokeStyle="#000";x.lineWidth=Math.max(2,size*.012);x.lineCap="round";x.lineJoin="round";
 const r=box*.27;x.beginPath();x.arc(cx,cy+box*.08,r,Math.PI*.82,Math.PI*2.18);x.stroke();
 x.beginPath();x.moveTo(cx,cy-box*.34);x.lineTo(cx,cy-box*.08);
 x.moveTo(cx-box*.14,cy-box*.2);x.lineTo(cx,cy-box*.34);x.lineTo(cx+box*.14,cy-box*.2);x.stroke();x.restore()}
function drawBrandedQR(x,text,left,top,size){if(typeof window.qrcode!=="function")return false;
 try{const qr=window.qrcode(0,"H");qr.addData(String(text),"Byte");qr.make();
  const count=qr.getModuleCount(),quiet=4,cell=size/(count+quiet*2);
  x.save();x.fillStyle="#fff";x.fillRect(left,top,size,size);x.fillStyle="#000";
  for(let r=0;r<count;r++)for(let c=0;c<count;c++)if(qr.isDark(r,c))
   x.fillRect(left+(c+quiet)*cell,top+(r+quiet)*cell,Math.ceil(cell),Math.ceil(cell));
  drawCenterLogo(x,left+size/2,top+size/2,size);x.restore();return true}catch{return false}}
async function qrCanvas(text,size=720){const cv=document.createElement("canvas");cv.width=cv.height=size;
 const x=cv.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,size,size);
 if(await ensureQRGenerator()&&drawBrandedQR(x,text,0,0,size))return cv;
 if(await ensureQR()){try{await QRCode.toCanvas(cv,String(text),
   {width:size,margin:4,errorCorrectionLevel:"H",color:{dark:"#000000",light:"#ffffff"}});
  drawCenterLogo(x,size/2,size/2,size);return cv}catch{}}
 return null}
async function downloadQR(text,filename="klear-qr.png"){const cv=await qrCanvas(text,900);
 if(!cv){toast("تعذر إنشاء QR على هذا الجهاز، انسخ الرابط بدلًا من ذلك");return false}
 const blob=await new Promise(res=>cv.toBlob(res,"image/png"));if(!blob)return false;
 const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=filename;a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),4000);toast("نُزّل رمز QR بهوية Klear");return true}
/* Zero-friction verification: pending only; raised changes solely on owner confirmation. */
function makeRefCode(){const chars="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";let code="";
 try{const a=new Uint32Array(4);crypto.getRandomValues(a);code=[...a].map(n=>chars[n%chars.length]).join("")}
 catch{code=Array.from({length:4},()=>chars[Math.floor(Math.random()*chars.length)]).join("")}
 return "KLR-"+code}
function refLineHTML(code){return `<p class="ref-line">كود المرجع: <b dir="ltr">${esc(code)}</b>
 <button type="button" class="text-btn" data-copy-ref="${esc(code)}">نسخ</button>
 <span>(اختياري: ضعه في ملاحظة التحويل لتأكيد أسرع)</span></p>`}
function bindRefCopy(scope=document){scope.querySelectorAll("[data-copy-ref]").forEach(b=>
 b.onclick=()=>copyText(b.dataset.copyRef,"تم نسخ كود المرجع"))}
const spamKey=target=>"klear_pending_notices_"+String(target||"");
function spamBlocked(target,now=Date.now()){try{
 const list=JSON.parse(localStorage.getItem(spamKey(target))||"[]")
  .filter(t=>now-Number(t)<3600000);
 localStorage.setItem(spamKey(target),JSON.stringify(list));return list.length>=3}catch{return false}}
function spamRecord(target,now=Date.now()){try{
 const list=JSON.parse(localStorage.getItem(spamKey(target))||"[]")
  .filter(t=>now-Number(t)<3600000);list.push(now);
 localStorage.setItem(spamKey(target),JSON.stringify(list))}catch{}}
function timeAgo(iso,now=Date.now()){const sec=Math.max(0,Math.floor((now-new Date(iso).getTime())/1000));
 if(sec<60)return "الآن";const min=Math.floor(sec/60);
 if(min<60)return min===1?"منذ دقيقة":min===2?"منذ دقيقتين":`منذ ${min} دقيقة`;
 const h=Math.floor(min/60);if(h<24)return h===1?"منذ ساعة":h===2?"منذ ساعتين":`منذ ${h} ساعة`;
 const d=Math.floor(h/24);return d===1?"منذ يوم":d===2?"منذ يومين":`منذ ${d} يوم`}
async function compressImageFile(file,{max=900,quality=.78,maxBytes=5*1024*1024}={}){
 if(!file||!/^image\//.test(file.type))throw new Error("اختر صورة إيصال صحيحة.");
 if(file.size>maxBytes)throw new Error("صورة الإيصال أكبر من 5MB، اختر صورة أصغر.");
 const url=URL.createObjectURL(file);
 try{const img=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=url});
  const scale=Math.min(1,max/Math.max(img.width,img.height)),cv=document.createElement("canvas");
  cv.width=Math.max(1,Math.round(img.width*scale));cv.height=Math.max(1,Math.round(img.height*scale));
  cv.getContext("2d").drawImage(img,0,0,cv.width,cv.height);
  let out=cv.toDataURL("image/webp",quality);if(!out.startsWith("data:image/webp"))out=cv.toDataURL("image/jpeg",quality);
  return out}finally{URL.revokeObjectURL(url)}}
function wrapLines(x,text,maxW,maxLines){const words=String(text||"").trim().split(/\s+/).filter(Boolean),lines=[];let line="";
 for(const w of words){const test=line?line+" "+w:w;
  if(x.measureText(test).width>maxW&&line){lines.push(line);line=w;if(lines.length===maxLines)break}else line=test}
 if(line&&lines.length<maxLines)lines.push(line);
 if(lines.length===maxLines&&words.join(" ").length>lines.join(" ").length)
  lines[maxLines-1]=lines[maxLines-1].replace(/\s*\S*$/,"")+"…";
 return lines}
async function makeStoryBlob(o){try{await document.fonts.ready}catch{}
 const cv=document.createElement("canvas");cv.width=1080;cv.height=1920;const x=cv.getContext("2d");
 x.fillStyle="#000";x.fillRect(0,0,1080,1920);
 const g=x.createRadialGradient(540,120,40,540,120,900);g.addColorStop(0,"rgba(255,255,255,.06)");g.addColorStop(1,"rgba(0,0,0,0)");
 x.fillStyle=g;x.fillRect(0,0,1080,1920);
 x.strokeStyle="rgba(255,255,255,.12)";x.lineWidth=2;x.beginPath();x.roundRect(36,36,1008,1848,44);x.stroke();
 x.textAlign="center";x.direction="rtl";
 /* logo mark */
 x.strokeStyle="#F5F5F7";x.lineWidth=9;x.lineCap="round";x.lineJoin="round";
 x.beginPath();x.arc(540,168,52,Math.PI*.82,Math.PI*2.18);x.stroke();
 x.beginPath();x.moveTo(540,104);x.lineTo(540,146);x.moveTo(518,126);x.lineTo(540,104);x.lineTo(562,126);x.stroke();
 x.fillStyle="#F5F5F7";x.font="700 64px Inter, 'IBM Plex Sans Arabic', sans-serif";x.fillText("Klear",540,292);
 x.font="500 34px 'IBM Plex Sans Arabic', sans-serif";x.fillStyle="#8E8E93";
 x.fillText("تبرع مباشر · 0% عمولة",540,348);
 /* avatar */
 const cy=510,r=100;
 x.save();x.beginPath();x.arc(540,cy,r,0,6.29);x.clip();x.fillStyle="#16161A";x.fillRect(440,410,200,200);
 let drew=false;
 if(o.photo){try{const img=await new Promise((res,rej)=>{const i=new Image();i.crossOrigin="anonymous";i.onload=()=>res(i);i.onerror=rej;i.src=o.photo});
  const s=Math.min(img.width,img.height);x.drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,440,410,200,200);drew=true}catch{}}
 if(!drew){x.fillStyle="#F5F5F7";x.font="700 64px 'IBM Plex Sans Arabic', sans-serif";x.textBaseline="middle";
  x.fillText(initials(o.name),540,cy+4);x.textBaseline="alphabetic"}
 x.restore();x.strokeStyle="rgba(255,255,255,.22)";x.lineWidth=3;x.beginPath();x.arc(540,cy,r,0,6.29);x.stroke();
 x.fillStyle="#F5F5F7";x.font="700 56px 'IBM Plex Sans Arabic', sans-serif";
 wrapLines(x,o.name,880,2).forEach((l,i)=>x.fillText(l,540,700+i*72));
 let y=700+wrapLines(x,o.name,880,2).length*72;
 if(o.subtitle){x.font="500 36px 'IBM Plex Sans Arabic', Inter, sans-serif";x.fillStyle="#A1A1AA";x.fillText(o.subtitle,540,y+8);y+=66}
 x.font="500 40px 'IBM Plex Sans Arabic', sans-serif";x.fillStyle="#D1D1D6";
 wrapLines(x,o.story,860,4).forEach(l=>{x.fillText(l,540,y+44);y+=62});
 y+=34;
 const goal=Number(o.goal)||0,raised=Number(o.raised)||0;
 if(goal>0){const pc=Math.min(100,Math.round(raised/goal*100));
  x.fillStyle="rgba(255,255,255,.10)";x.beginPath();x.roundRect(150,y,780,16,8);x.fill();
  x.fillStyle="#F5F5F7";if(pc>0){x.beginPath();x.roundRect(150,y,780*pc/100,16,8);x.fill()}
  y+=66;x.font="700 44px Inter, 'IBM Plex Sans Arabic', sans-serif";x.fillStyle="#F5F5F7";
  x.fillText(`$${fmt(raised)} / $${fmt(goal)} · ${pc}%`,540,y);y+=56;
  const mt=microText(goal,raised);
  if(mt){x.font="500 34px 'IBM Plex Sans Arabic', sans-serif";x.fillStyle="#A1A1AA";x.fillText(mt,540,y);y+=30}}
 /* QR */
 const qrY=1420;
 x.fillStyle="#fff";x.beginPath();x.roundRect(400,qrY,280,280,28);x.fill();
 const qc=await qrCanvas(o.url,720);
 if(qc)x.drawImage(qc,414,qrY+14,252,252);
 else{x.fillStyle="#000";x.font="600 25px Inter, sans-serif";x.fillText("Klear",540,qrY+150)}
 x.font="600 34px 'IBM Plex Sans Arabic', sans-serif";x.fillStyle="#F5F5F7";
 x.fillText("امسح الرمز للتبرع المباشر عبر PayPal · Binance · Stripe",540,qrY+348);
 return new Promise(res=>cv.toBlob(res,"image/png"))}
async function storyPreview(o){toast("جارٍ إنشاء بطاقة الستوري…");
 const blob=await makeStoryBlob(o);if(!blob){toast("تعذر إنشاء البطاقة على هذا الجهاز");return}
 const fileName="klear-story-"+String(o.name||"klear").trim().replace(/[^\p{L}\p{N}_-]+/gu,"-")+".png";
 const file=new File([blob],fileName,{type:"image/png"}),url=URL.createObjectURL(blob);
 document.querySelector(".story-overlay")?.remove();
 const ov=document.createElement("div");ov.className="story-overlay";ov.setAttribute("role","dialog");ov.setAttribute("aria-label","معاينة بطاقة ستوري");
 ov.innerHTML=`<div class="story-box"><button type="button" class="story-x" aria-label="إغلاق">${ico('<path d="M6 6l12 12M18 6 6 18"/>')}</button>
 <img src="${url}" alt="بطاقة ستوري 9:16">
 <div class="story-actions"><button type="button" class="story-btn primary" data-story-dl>تنزيل الصورة (PNG)</button>
 <button type="button" class="story-btn" data-story-share>مشاركة مباشرة</button></div></div>`;
 document.body.append(ov);
 const close=()=>{ov.remove();setTimeout(()=>URL.revokeObjectURL(url),4000)};
 ov.querySelector(".story-x").onclick=close;
 ov.addEventListener("click",e=>{if(e.target===ov)close()});
 const download=()=>{const a=document.createElement("a");a.href=url;a.download=fileName;a.click();toast("نُزّلت بطاقة الستوري PNG")};
 ov.querySelector("[data-story-dl]").onclick=download;
 ov.querySelector("[data-story-share]").onclick=async()=>{
  try{if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:"Klear"});return}}catch(e){if(e?.name==="AbortError")return}
  download();toast("المشاركة المباشرة غير مدعومة هنا، نُزّلت الصورة بدلًا من ذلك")};}


/* Shared official-platforms editor (index + profile) */
function editorHTML(prefix){const origin=location.origin+location.pathname.replace(/[^/]*$/,"");return `<div class="pay-editor" id="${prefix}PayEditor">
<div class="pay-auto-note"><b>الدفع التلقائي الحقيقي: NOWPayments</b>
<p>افتح حسابك في NOWPayments، أضف محفظة الاستلام، ثم اربطه مرة واحدة من بطاقة «ربط NOWPayments مرة واحدة» في حسابك الشخصي (لوحتي / ملفي الشخصي) أو من شاشة الربط الآمنة أسفل — الربط محفوظ على حسابك وينطبق تلقائيًا على كل منشوراتك الحالية والجديدة بدون إعادة إدخال. تُرسل المفاتيح مشفرة إلى خادم Klear فقط ولا تُحفظ في متصفحك أبدًا. بعدها ينشئ Klear فاتورة جديدة لكل تبرع مربوطة بحالتك، ويرجع المتبرع لصفحة Klear بنتيجة الدفع، ويتحرك شريط التقدم تلقائيًا عند وصول إشعار IPN الموقّع — بلا إيصال وبلا موافقة منك.</p>
<p>لا ترسل مفاتيحك في المحادثة أبدًا، ولا تلصقها في أي مكان آخر غير شاشة الربط الآمنة هذه.</p></div>
<div class="pay-add-grid">${PLATFORMS.map(x=>`<button type="button" class="pay-add" data-pay-add="${x.id}">${icon(x.id)}<span>+ ${x.name}</span></button>`).join("")}</div>
<div class="pay-list" id="${prefix}PayList"></div><div id="${prefix}PayForm"></div>
<p class="error" id="${prefix}PayError" role="alert"></p></div>`}
function bindEditor(prefix,initial,opts={}){
 let methods=normalizeMethods(JSON.parse(JSON.stringify(initial||[]))),qrData="";
 const $=q=>document.querySelector(q),list=$("#"+prefix+"PayList"),formBox=$("#"+prefix+"PayForm"),err=$("#"+prefix+"PayError");
 const render=()=>{list.innerHTML=methods.length?methods.map((m,i)=>`<div class="pay-chip">${icon(m.platform)}
 <span style="flex:1;min-width:0"><b>${meta(m.platform).name}</b><small dir="ltr" style="display:block;color:#8E8E93;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(summary(m))}</small></span>
 <button type="button" class="text-btn" data-pay-remove="${i}">حذف</button></div>`).join("")
 :'<p class="fine">لم تُضف وسيلة استلام بعد. اختر منصة رسمية أعلاه.</p>';
 list.querySelectorAll("[data-pay-remove]").forEach(b=>b.onclick=()=>{methods.splice(+b.dataset.payRemove,1);render()})};
 const field=(id,label,ph)=>`<label class="fld"><span>${label}</span><input id="${prefix}${id}" dir="ltr" placeholder="${ph}"></label>`;
 const showForm=id=>{err.textContent="";qrData="";let h="";
  if(id==="paypal")h=field("PayValue","اسم مستخدم PayPal.Me","ahmedali")+`<p class="pay-preview" id="${prefix}PayPreview" dir="ltr">paypal.me/ahmedali</p>`;
  if(id==="binance")h=`<div class="segmented pay-mode"><button type="button" data-bmode="id" class="on">Binance Pay ID دائم</button><button type="button" data-bmode="link">رابط دفع (30 يومًا)</button></div>
   <div id="${prefix}BinId">${field("PayId","Binance Pay ID","123456789")}<button type="button" class="btn" id="${prefix}QrBtn">رفع صورة QR (اختياري)</button>
   <input type="file" id="${prefix}Qr" accept="image/*" hidden><div id="${prefix}QrPreview"></div></div>
   <div id="${prefix}BinLink" hidden>${field("PayUrl","رابط Binance Pay الرسمي","https://s.binance.com/…")}<p class="fine">رابط طلب الدفع في Binance ينتهي بعد 30 يومًا، بينما Pay ID دائم.</p></div>`;
  if(id==="binance-merchant")h=field("PayValue","رابط دفع Binance Pay Merchant الرسمي","https://app.binance.com/…")+`<p class="fine">من لوحة Binance Merchant: أنشئ رابط الدفع مرة واحدة واضبط Webhook ورابطي العودة paid/cancelled كما في الشرح أعلاه، ثم الصق الرابط الرسمي هنا.</p>`;
  if(id==="nowpayments"){const linked=methods.some(m=>m.platform==="nowpayments"&&m.connected);
   h=`<p class="fine">${linked?"حساب NOWPayments مربوط. لإعادة الربط بمفاتيح جديدة أدخلها أسفل، أو افصل الربط.":"شاشة ربط آمنة: المفاتيح تُرسل لخادم Klear فقط وتُحفظ مشفرة، ولا تبقى في متصفحك."}</p>
   <label class="fld"><span>NOWPayments API Key</span><input id="${prefix}NpApi" type="password" dir="ltr" autocomplete="off" placeholder="API key"></label>
   <label class="fld"><span>NOWPayments IPN Secret</span><input id="${prefix}NpIpn" type="password" dir="ltr" autocomplete="off" placeholder="IPN secret"></label>
   ${linked?`<button type="button" class="btn ghost" id="${prefix}NpDisconnect">فصل ربط NOWPayments</button>`:""}`}
  if(id==="stripe")h=field("PayValue","رابط Stripe Payment Link","https://buy.stripe.com/…");
  if(id==="wise")h=field("PayValue","Wise Tag أو الرابط الرسمي","ahmedali")+`<p class="pay-preview" id="${prefix}PayPreview" dir="ltr">wise.com/pay/me/ahmedali</p>`;
  if(id==="revolut")h=field("PayValue","Revolut Tag أو الرابط الرسمي","ahmedali")+`<p class="pay-preview" id="${prefix}PayPreview" dir="ltr">revolut.me/ahmedali</p>`;
  if(id==="bank")h=field("BankName","اسم البنك","Arab Bank")+field("Holder","اسم صاحب الحساب","Ahmed Ali")+field("Iban","IBAN","JO94 CBJO 0010 0000 0000 0131 0003 02")+field("Swift","SWIFT (اختياري)","ARABJOAX");
  formBox.innerHTML=`<div class="pay-form"><div class="pay-form-head">${icon(id)}<b>${meta(id).name}</b></div>${h}
  <div class="pay-form-actions"><button type="button" class="btn primary" id="${prefix}PaySave">إضافة ${meta(id).name}</button>
  <button type="button" class="btn ghost" id="${prefix}PayCancel">إلغاء</button></div></div>`;
  const val=$("#"+prefix+"PayValue"),prev=$("#"+prefix+"PayPreview");
  if(val&&prev)val.oninput=()=>{const v=cleanTag(val.value)||"ahmedali";
   prev.textContent=id==="paypal"?"paypal.me/"+v:id==="wise"?"wise.com/pay/me/"+v:"revolut.me/"+v};
  let bmode="id";
  formBox.querySelectorAll("[data-bmode]").forEach(b=>b.onclick=()=>{bmode=b.dataset.bmode;
   formBox.querySelectorAll("[data-bmode]").forEach(x=>x.classList.toggle("on",x===b));
   $("#"+prefix+"BinId").hidden=bmode!=="id";$("#"+prefix+"BinLink").hidden=bmode!=="link"});
  const qrBtn=$("#"+prefix+"QrBtn");if(qrBtn){qrBtn.onclick=()=>$("#"+prefix+"Qr").click();
   $("#"+prefix+"Qr").onchange=async e=>{const f=e.target.files[0];if(!f)return;
    try{qrData=await compressImageFile(f,{max:512,quality:.82});$("#"+prefix+"QrPreview").innerHTML=`<img class="qr-preview" src="${qrData}" alt="Binance QR" style="max-width:160px;border-radius:12px">`}
    catch(ex){err.textContent=ex.message||"تعذر قراءة صورة QR."}}};
  $("#"+prefix+"PayCancel").onclick=()=>{formBox.innerHTML="";err.textContent=""};
  const npDisc=$("#"+prefix+"NpDisconnect");
  if(npDisc)npDisc.onclick=async()=>{if(!opts.sb)return err.textContent="سجّل الدخول أولًا لفصل الربط.";
   npDisc.disabled=true;const{error}=await opts.sb.functions.invoke("connect-nowpayments",{body:{action:"disconnect"}});
   npDisc.disabled=false;if(error)return err.textContent="تعذر فصل الربط، حاول مجددًا.";
   methods=methods.filter(m=>m.platform!=="nowpayments");formBox.innerHTML="";render();toast("فُصل ربط NOWPayments")};
  $("#"+prefix+"PaySave").onclick=async()=>{let f={};
   if(id==="nowpayments"){if(!opts.sb)return err.textContent="سجّل الدخول أولًا لربط NOWPayments.";
    const apiEl=$("#"+prefix+"NpApi"),ipnEl=$("#"+prefix+"NpIpn");
    const api_key=apiEl.value.trim(),ipn_secret=ipnEl.value.trim();
    apiEl.value="";ipnEl.value="";
    if(api_key.length<10||ipn_secret.length<6)return err.textContent="أدخل API Key وIPN Secret من حساب NOWPayments.";
    const btn=$("#"+prefix+"PaySave");btn.disabled=true;btn.textContent="جارٍ الربط الآمن…";
    const{data,error}=await opts.sb.functions.invoke("connect-nowpayments",{body:{api_key,ipn_secret}});
    btn.disabled=false;
    if(error||!data||!data.connected)return err.textContent="تعذر الربط: تأكد من المفاتيح أو أن خدمة الربط مفعّلة على الخادم.";
    methods=normalizeMethods([...methods.filter(m=>m.platform!=="nowpayments"),{platform:"nowpayments",connected:true,auto:true}]);
    formBox.innerHTML="";err.textContent="";render();toast("رُبط NOWPayments بنجاح — المفاتيح مشفرة على الخادم");return}
   if(id==="binance")f={mode:bmode,payId:$("#"+prefix+"PayId")?.value,url:$("#"+prefix+"PayUrl")?.value,qr:qrData};
   else if(id==="bank")f={bankName:$("#"+prefix+"BankName").value,holder:$("#"+prefix+"Holder").value,iban:$("#"+prefix+"Iban").value,swift:$("#"+prefix+"Swift").value};
   else f={value:val.value};
   const r=makeMethod(id,f);if(r.error){err.textContent=r.error;return}
   methods=normalizeMethods([...methods.filter(m=>m.platform!==id),r.method]);formBox.innerHTML="";err.textContent="";render();toast("أُضيفت وسيلة "+meta(id).name)}};
 document.querySelectorAll("#"+prefix+"PayEditor [data-pay-add]").forEach(b=>b.onclick=()=>showForm(b.dataset.payAdd));
 render();
 if(opts.sb)(async()=>{try{const{data}=await opts.sb.functions.invoke("connect-nowpayments",{body:{action:"status"}});
  if(data&&data.connected&&!methods.some(m=>m.platform==="nowpayments"&&m.connected)){
   methods=normalizeMethods([...methods.filter(m=>m.platform!=="nowpayments"),{platform:"nowpayments",connected:true,auto:true}]);render()}}catch{}})();
 return {get:()=>JSON.parse(JSON.stringify(methods)),hasOpenForm:()=>!!formBox.innerHTML}}


/* One-time NOWPayments link card (dashboard + profile).
   The link lives on the owner's account: saved encrypted server-side once,
   it applies automatically to all current and future posts + public link. */
function withOwnerNowPayments(methods,connected){
 const list=normalizeMethods(methods).filter(m=>!(m.platform==="nowpayments"&&m.connected));
 if(connected)return normalizeMethods([{platform:"nowpayments",connected:true,auto:true},...list]);
 return list}
function nowPaymentsCardHTML(prefix){return `<div class="np-card np-card-hero" id="${prefix}NpCard">
 <div class="np-head"><span class="np-ico">${icon("nowpayments")}</span>
  <div class="np-title"><b>بطاقة ربط NOWPayments — مرة واحدة فقط</b>
  <small>هنا تبدأ: أنشئ حسابك، ثم اربطه، ويعمل الدفع التلقائي على كل منشوراتك</small></div>
  <span class="np-badge" id="${prefix}NpBadge">جارٍ التحقق…</span></div>
 <ol class="np-steps" aria-label="خطوات ربط NOWPayments">
  <li><b>1</b><span>اضغط «إنشاء حساب NOWPayments» وأنشئ حسابك الرسمي</span></li>
  <li><b>2</b><span>أضف محفظة الاستلام وانسخ API Key وIPN Secret</span></li>
  <li><b>3</b><span>ارجع هنا واضغط «ربط حسابي الآن» والصق المفاتيح مرة واحدة</span></li>
 </ol>
 <p class="np-note">الربط <b>محفوظ ومشفر على الخادم</b> على حسابك الشخصي، وينطبق <b>تلقائيًا على كل منشوراتك الحالية والجديدة</b> وعلى رابط تبرعك العام — بدون إعادة إدخال أبدًا. المفاتيح لا تُحفظ في متصفحك ولا ترسلها في المحادثة.</p>
 <div class="np-actions np-main-actions" id="${prefix}NpActions"></div>
 <div id="${prefix}NpForm" hidden>
  <label class="fld"><span>NOWPayments API Key</span><input id="${prefix}NpApi" type="password" dir="ltr" autocomplete="off" placeholder="API key"></label>
  <label class="fld"><span>NOWPayments IPN Secret</span><input id="${prefix}NpIpn" type="password" dir="ltr" autocomplete="off" placeholder="IPN secret"></label>
  <div class="np-actions"><button type="button" class="btn primary" id="${prefix}NpConnect">ربط الآن وحفظه على حسابي</button>
  <button type="button" class="btn ghost" id="${prefix}NpCancel">إلغاء</button></div>
 </div>
 <p class="error" id="${prefix}NpError" role="alert"></p></div>`}
function bindNowPaymentsCard(prefix,opts={}){
 const $=q=>document.querySelector(q),badge=$("#"+prefix+"NpBadge"),
  actions=$("#"+prefix+"NpActions"),form=$("#"+prefix+"NpForm"),err=$("#"+prefix+"NpError");
 if(!badge)return{connected:()=>false};
 let connected=!!opts.initialConnected,known=opts.initialConnected!==undefined;
 const render=()=>{badge.textContent=!known?"جارٍ التحقق…":connected?"مربوط — يعمل على كل منشوراتك":"غير مربوط بعد";
  badge.classList.toggle("on",known&&connected);
  actions.innerHTML=connected
   ?`<a class="btn np-create" href="https://nowpayments.io/" target="_blank" rel="noopener noreferrer">إنشاء حساب NOWPayments</a>
     <button type="button" class="btn" id="${prefix}NpTest">اختبار الربط</button>
     <button type="button" class="btn ghost" id="${prefix}NpRelink">إعادة الربط بمفاتيح جديدة</button>
     <button type="button" class="btn ghost" id="${prefix}NpDisconnect">فصل الربط</button>`
   :`<a class="btn primary np-create" href="https://nowpayments.io/" target="_blank" rel="noopener noreferrer">إنشاء حساب NOWPayments</a>
     <button type="button" class="btn primary np-connect-now" id="${prefix}NpOpen">ربط حسابي الآن</button>
     <button type="button" class="btn" id="${prefix}NpTest">اختبار الربط</button>`;
  const open=$("#"+prefix+"NpOpen"),relink=$("#"+prefix+"NpRelink"),
   test=$("#"+prefix+"NpTest"),disc=$("#"+prefix+"NpDisconnect");
  if(open)open.onclick=()=>{form.hidden=false;$("#"+prefix+"NpApi").focus()};
  if(relink)relink.onclick=()=>{form.hidden=false;$("#"+prefix+"NpApi").focus()};
  if(test)test.onclick=async()=>{if(!opts.sb)return err.textContent="سجّل الدخول أولًا.";
   test.disabled=true;test.textContent="جارٍ الاختبار…";err.textContent="";
   try{const{data,error}=await opts.sb.functions.invoke("connect-nowpayments",{body:{action:"status"}});
    if(error||!data)throw new Error("x");
    connected=!!data.connected;known=true;render();
    toast(connected?"الربط يعمل: NOWPayments مربوط بحسابك وينطبق على كل منشوراتك.":"لا يوجد ربط بعد. اربط مرة واحدة من الزر أعلاه.")}
   catch{err.textContent="تعذر اختبار الربط الآن، حاول مجددًا."}
   test.disabled=false};
  if(disc)disc.onclick=async()=>{if(!opts.sb)return err.textContent="سجّل الدخول أولًا.";
   if(!confirm("فصل ربط NOWPayments؟ سيتوقف الدفع التلقائي عن كل منشوراتك حتى تعيد الربط."))return;
   disc.disabled=true;
   const{error}=await opts.sb.functions.invoke("connect-nowpayments",{body:{action:"disconnect"}});
   disc.disabled=false;
   if(error)return err.textContent="تعذر فصل الربط، حاول مجددًا.";
   connected=false;known=true;form.hidden=true;render();
   toast("فُصل ربط NOWPayments عن حسابك");
   if(opts.onChange)opts.onChange(false)}};
 $("#"+prefix+"NpCancel").onclick=()=>{form.hidden=true;err.textContent=""};
 $("#"+prefix+"NpConnect").onclick=async()=>{
  if(!opts.sb)return err.textContent="سجّل الدخول أولًا لربط NOWPayments.";
  const apiEl=$("#"+prefix+"NpApi"),ipnEl=$("#"+prefix+"NpIpn");
  const api_key=apiEl.value.trim(),ipn_secret=ipnEl.value.trim();
  apiEl.value="";ipnEl.value="";
  if(api_key.length<10||ipn_secret.length<6)
   return err.textContent="أدخل API Key وIPN Secret من حساب NOWPayments.";
  const btn=$("#"+prefix+"NpConnect");btn.disabled=true;btn.textContent="جارٍ الربط الآمن…";
  const{data,error}=await opts.sb.functions.invoke("connect-nowpayments",{body:{api_key,ipn_secret}});
  btn.disabled=false;btn.textContent="ربط الآن وحفظه على حسابي";
  if(error||!data||!data.connected)
   return err.textContent="تعذر الربط: تأكد من المفاتيح أو أن خدمة الربط مفعّلة على الخادم.";
  connected=true;known=true;form.hidden=true;err.textContent="";render();
  toast("رُبط NOWPayments بحسابك — يعمل الآن على كل منشوراتك الحالية والجديدة");
  if(opts.onChange)opts.onChange(true)};
 render();
 if(opts.sb)(async()=>{try{const{data}=await opts.sb.functions.invoke("connect-nowpayments",{body:{action:"status"}});
  if(data&&typeof data.connected==="boolean"){connected=data.connected;known=true;render();
   if(opts.onChange)opts.onChange(connected)}}catch{known=true;render()}})();
 return{connected:()=>connected}}

async function createNowPaymentsInvoice(sb,target,amount){
 const{data,error}=await sb.functions.invoke("create-nowpayments-payment",
  {body:{case_id:target.case_id||null,profile_id:target.profile_id||null,amount}});
 if(error||!data||!data.invoice_url)throw new Error("تعذر إنشاء فاتورة NOWPayments. تأكد أن صاحب الحالة ربط حسابه وأن خدمة الدفع مفعّلة.");
 return data.invoice_url}
return{esc,initials,fmt,ico,ICONS,PLATFORMS,meta,isAuto,createNowPaymentsInvoice,makeMethod,normalizeMethods,summary,payUrl,icon,b64urlEncode,b64urlDecode,toast,copyText,LOGO,validIban,microText,microLine,polishStory,polishPreview,qrCanvas,downloadQR,makeRefCode,refLineHTML,bindRefCopy,spamBlocked,spamRecord,timeAgo,compressImageFile,makeStoryBlob,storyPreview,editorHTML,bindEditor,withOwnerNowPayments,nowPaymentsCardHTML,bindNowPaymentsCard};
})();
