"use strict";
const KP=(()=>{
const esc=s=>String(s??"").replace(/[&<>\"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const initials=n=>String(n||"؟").trim().split(/\s+/).map(w=>w[0]).slice(0,2).join(" ")||"؟";
const fmt=n=>Number(n||0).toLocaleString("en-US");
const ico=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const ICONS={
paypal:`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" opacity=".55" d="M7.2 20.5 8.6 3.8c.1-.5.5-.8 1-.8h4.2c3 0 4.9 1.7 4.7 4.3-.2 3.2-2.5 5-5.8 5H10l-.6 6.8c0 .5-.4.9-.9.9H7.7c-.4 0-.6-.2-.5-.5Z"/><path fill="currentColor" d="M10.2 20.5 11.6 6.7c.1-.5.5-.8 1-.8h3.2c2.4 0 3.9 1.4 3.7 3.5-.2 2.6-2 4.1-4.7 4.1h-2.2l-.5 5.6c0 .5-.4.9-.9.9h-.7c-.3 0-.4-.2-.3-.5Z"/></svg>`,
binance:`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.8 14.6 5.4 12 8 9.4 5.4Zm-6.6 6.6L8 12l-2.6 2.6L2.8 12Zm13.2 0L21.2 12l-2.6 2.6L16 12ZM12 8.9 15.1 12 12 15.1 8.9 12Zm0 7.1 2.6 2.6L12 21.2l-2.6-2.6Z"/></svg>`,
stripe:`<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="currentColor" opacity=".16"/><path fill="currentColor" d="M15.9 8.2c-.5-.4-1.3-.6-2.3-.6-1.8 0-3 .9-3 2.4 0 3.2 5.4 1.9 5.4 4 0 .7-.7 1.1-1.8 1.1-1.2 0-2.3-.4-3.2-1l-.7 2.2c.8.6 2.2 1 3.8 1 2.2 0 3.7-1.1 3.7-2.9 0-3.4-5.4-2-5.4-4 0-.6.6-1 1.6-1 .9 0 1.8.3 2.5.7Z"/></svg>`,
wise:`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M2.5 5.5h3.7l2.5 8.2 2.4-6.2h2.5l2.3 6.2 2.6-8.2h3l-4.3 13h-3.1l-2.3-6-2.4 6H6.3Z"/></svg>`,
revolut:`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 20V4h5.2c3.1 0 5 1.7 5 4.4 0 2-1.1 3.5-2.9 4.1L18 20h-3.8l-3.1-6.8H10V20Zm3-9.4h2.1c1.4 0 2.2-.8 2.2-2s-.8-2-2.2-2H10Z"/></svg>`,
bank:ico('<path d="m3 9 9-5 9 5"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3.5 20h17M4 17h16"/>')};
const PLATFORMS=[{id:"paypal",name:"PayPal",desc:"فتح مباشر مع المبلغ"},{id:"binance",name:"Binance Pay",desc:"صفر عمولة عبر التطبيق"},{id:"stripe",name:"Stripe",desc:"بطاقة / Apple Pay / Google Pay"},{id:"wise",name:"Wise",desc:"تحويل دولي مباشر"},{id:"revolut",name:"Revolut",desc:"فتح مباشر عبر التطبيق"},{id:"bank",name:"تحويل بنكي دولي",desc:"IBAN / SWIFT مع نسخ سريع"}];
const HOSTS=new Set(["paypal.me","www.paypal.com","paypal.com","buy.stripe.com","checkout.stripe.com","www.binance.com","binance.com","app.binance.com","s.binance.com","wise.com","revolut.me"]);
const officialUrl=v=>{try{const u=new URL(v);return u.protocol==="https:"&&HOSTS.has(u.hostname.toLowerCase())?u:null}catch{return null}};
const cleanTag=v=>String(v||"").trim().replace(/^@/,"").replace(/\/+$/,"");
function validIban(v){const x=String(v||"").replace(/\s/g,"").toUpperCase();if(!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(x))return false;let r=x.slice(4)+x.slice(0,4),rem=0;for(const ch of r){const n=/\d/.test(ch)?ch:String(ch.charCodeAt(0)-55);for(const d of n)rem=(rem*10+ +d)%97}return rem===1}
function makeMethod(platform,f={}){const bad=m=>({error:m});
 if(platform==="paypal"){let v=cleanTag(f.value??f.username);const m=v.match(/paypal\.me\/([A-Za-z0-9._-]+)/i);if(m)v=m[1];if(/^https?:/i.test(v)&&!officialUrl(v))return bad("رابط غير رسمي: يُقبل paypal.me فقط.");if(!/^[A-Za-z0-9._-]{1,40}$/.test(v))return bad("أدخل اسم مستخدم PayPal.Me صحيحًا.");return{method:{platform,username:v}}}
 if(platform==="binance"){const mode=f.mode||(f.url?"link":"id");if(mode==="link"){const u=officialUrl(String(f.url||"").trim());if(!u||!u.hostname.includes("binance.com"))return bad("رابط غير رسمي: نطاقات Binance الرسمية فقط.");return{method:{platform,mode,url:u.href}}}const id=String(f.payId||"").trim();if(!/^[A-Za-z0-9_-]{4,40}$/.test(id))return bad("أدخل Binance Pay ID صحيحًا.");return{method:{platform,mode:"id",payId:id,qr:/^data:image\//.test(f.qr||"")?f.qr:""}}}
 if(platform==="stripe"){const u=officialUrl(String(f.value??f.url??"").trim());if(!u||!["buy.stripe.com","checkout.stripe.com"].includes(u.hostname))return bad("رابط غير رسمي: buy.stripe.com أو checkout.stripe.com فقط.");return{method:{platform,url:u.href}}}
 if(platform==="wise"){let v=cleanTag(f.value??f.tag??f.url);const m=v.match(/wise\.com\/pay\/me\/([A-Za-z0-9._-]+)/i);if(m)v=m[1];if(/^https?:/i.test(v)&&!officialUrl(v))return bad("رابط غير رسمي: wise.com/pay/me فقط.");if(!/^[A-Za-z0-9._-]{1,50}$/.test(v))return bad("أدخل Wise Tag صحيحًا.");return{method:{platform,tag:v,url:"https://wise.com/pay/me/"+encodeURIComponent(v)}}}
 if(platform==="revolut"){let v=cleanTag(f.value??f.tag??f.url);const m=v.match(/revolut\.me\/([A-Za-z0-9._-]+)/i);if(m)v=m[1];if(/^https?:/i.test(v)&&!officialUrl(v))return bad("رابط غير رسمي: revolut.me فقط.");if(!/^[A-Za-z0-9._-]{1,50}$/.test(v))return bad("أدخل Revolut Tag صحيحًا.");return{method:{platform,tag:v,url:"https://revolut.me/"+encodeURIComponent(v)}}}
 if(platform==="bank"){const iban=String(f.iban||"").replace(/\s/g,"").toUpperCase(),holder=String(f.holder||"").trim(),bank=String(f.bankName||"").trim(),swift=String(f.swift||"").trim().toUpperCase();if(!bank||!holder)return bad("أدخل اسم البنك واسم صاحب الحساب.");if(!validIban(iban))return bad("رقم IBAN غير صحيح.");if(swift&&!/^[A-Z0-9]{8}([A-Z0-9]{3})?$/.test(swift))return bad("رمز SWIFT غير صحيح.");return{method:{platform,bankName:bank,holder,iban,swift}}}
 return bad("منصة دفع غير معتمدة.")}
const normalizeMethods=a=>[...new Map((a||[]).map(m=>m&&makeMethod(m.platform,m).method).filter(Boolean).map(m=>[m.platform+(m.username||m.url||m.payId||m.iban||""),m])).values()];
const meta=id=>PLATFORMS.find(x=>x.id===id);
const summary=m=>m.platform==="paypal"?"paypal.me/"+m.username:m.platform==="binance"?(m.mode==="link"?m.url:"Binance ID: "+m.payId):m.platform==="bank"?m.bankName+" · "+m.iban:m.url;
function payUrl(m,amount){const a=Math.max(0,Math.round(Number(amount)||0));if(m.platform==="paypal")return"https://paypal.me/"+encodeURIComponent(m.username)+(a?"/"+a+"USD":"");if(m.platform==="revolut")return m.url+(a?"/"+a:"");if(m.platform==="binance")return m.mode==="link"?m.url:"https://www.binance.com/";return m.url||null}
const icon=(id,cls="")=>`<span class="pay-logo ${cls}" data-pay="${id}" aria-hidden="true">${ICONS[id]||""}</span>`;
const b64urlEncode=obj=>{const bytes=new TextEncoder().encode(JSON.stringify(obj));let s="";bytes.forEach(b=>s+=String.fromCharCode(b));return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")};
const b64urlDecode=str=>{const s=str.replace(/-/g,"+").replace(/_/g,"/");const bin=atob(s+"=".repeat((4-s.length%4)%4));return JSON.parse(new TextDecoder().decode(Uint8Array.from(bin,c=>c.charCodeAt(0))))};
let toastT;function toast(m){let t=document.querySelector("#toast");if(!t){t=document.createElement("div");t.id="toast";t.className="toast";t.setAttribute("role","status");document.body.append(t)}t.textContent=m;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>t.hidden=true,3400)}
async function copyText(text,msg){try{await navigator.clipboard.writeText(text)}catch{const ta=document.createElement("textarea");ta.value=text;document.body.append(ta);ta.select();document.execCommand("copy");ta.remove()}toast(msg||"تم النسخ")}
const LOGO=`<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M14 44a20 20 0 1 1 36 0" stroke="#F5F5F7" stroke-width="5" stroke-linecap="round"/><path d="M32 8v14M24 15l8-7 8 7" stroke="#F5F5F7" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/* ===== v17: micro-giving, Kora polish, story card ===== */
function microText(goal,raised){const remaining=Math.max(0,(Number(goal)||0)-(Number(raised)||0));if(!goal||remaining<=0)return"";
 const step=remaining<=50?5:remaining<=200?10:remaining<=1000?20:remaining<=2500?25:50;
 const count=Math.ceil(remaining/step);
 if(count===1)return`تكفي مساهمة شخص واحد بـ $${fmt(remaining)} لتكتمل الحالة`;
 if(count===2)return`تكفي مساهمة شخصين بـ $${fmt(step)} لتكتمل الحالة`;
 if(count<=10)return`تكفي مساهمة ${fmt(count)} أشخاص بـ $${fmt(step)} لتكتمل الحالة`;
 return`تكفي مساهمة ${fmt(count)} شخصًا بـ $${fmt(step)} لتكتمل الحالة`}
function microLine(goal,raised){const t=microText(goal,raised);if(!t)return"";
 return`<p class="micro-line">${esc(t).replace(/\$[\d,]+/g,m=>`<span dir="ltr">${m}</span>`).replace(/(?<![\d$])(\d[\d,]*)(?=\s+(?:أشخاص|شخصًا))/g,'<span dir="ltr">$1</span>')}</p>`}
function polishStory(raw,max=600){let t=String(raw||"").trim();
 const warning=/(\+?\d[\d\s-]{7,}\d|https?:\/\/|www\.|\b\d{9,}\b)/.test(t)
  ?"تنبيه خصوصية: يُفضّل عدم كتابة أرقام حساسة أو روابط داخل النص.":"";
 t=t.replace(/https?:\/\/\S+|www\.\S+/g,"").replace(/\+?\d[\d\s-]{7,}\d/g,"")
  .replace(/([.!؟،؛])\1+/g,"$1").replace(/\s+([.!؟،؛])/g,"$1").replace(/\s+/g," ").trim();
 let parts=t.split(/(?<=[.!؟])\s+/).map(x=>x.trim()).filter(Boolean);
 parts=[...new Map(parts.map(x=>[x.replace(/[.!؟\s]/g,""),x])).values()].slice(0,3);
 t=parts.join(" ");
 t=t.replace(/([.!؟])\./g,"$1");if(t&&!/[.!؟]$/.test(t))t+=".";
 if(parts.length<2&&t)t+=" أي مساهمة مباشرة تساعد على إكمال هذه الحاجة وتخفيف العبء.";
 if(t.length>max){t=t.slice(0,max-1).replace(/\s+\S*$/,"").trim();if(!/[.!؟]$/.test(t))t+="."}
 return{text:t,warning}}
async function ensureQR(){if(window.QRCode)return true;
 return new Promise(res=>{const sc=document.createElement("script");
 sc.src="https://cdn.jsdelivr.net/npm/qrcode@1.5.3/build/qrcode.min.js";
 sc.onload=()=>res(!!window.QRCode);sc.onerror=()=>res(false);document.head.append(sc)})}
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
 if(await ensureQR()){const qc=document.createElement("canvas");
  await QRCode.toCanvas(qc,o.url,{width:252,margin:0,color:{dark:"#000000",light:"#ffffff"}});
  x.drawImage(qc,414,qrY+14,252,252)}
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

return{esc,initials,fmt,ico,ICONS,PLATFORMS,meta,makeMethod,normalizeMethods,summary,payUrl,icon,b64urlEncode,b64urlDecode,toast,copyText,LOGO,validIban,microText,microLine,polishStory,makeStoryBlob,storyPreview};
})();
