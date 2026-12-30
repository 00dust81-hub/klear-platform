"use strict";
const $=s=>document.querySelector(s),esc=KP.esc;$("#logo").innerHTML=KP.LOGO;
const params=new URLSearchParams(location.search),username=(params.get("u")||"").toLowerCase();
let profile=null;
try{const profiles=JSON.parse(localStorage.getItem("klear_public_profiles")||"{}");if(profiles[username]?.enabled)profile=profiles[username]}catch{}
if(!profile&&params.get("d")){try{const p=KP.b64urlDecode(params.get("d"));
 if(p&&p.enabled!==false&&String(p.u||"").toLowerCase()===username&&p.name&&String(p.bio||"").length>=20){p.methods=KP.normalizeMethods(p.methods);if(p.methods.length)profile=p}}catch{}}
if(profile){profile.methods=KP.normalizeMethods(profile.methods);if(!profile.methods.length)profile=null}
$("#reportBtn").onclick=()=>{location.href="mailto:support@klear.app?subject="+encodeURIComponent("إبلاغ عن صفحة تبرع Klear: "+(username||""))};
if(!profile){
 $("#card").innerHTML=`<h1>هذه الصفحة غير مفعّلة حاليًا</h1><p class="sub">قد يكون الرابط ناقصًا أو أوقف صاحب الصفحة رابط التبرع المباشر.</p><a class="btn primary" href="index.html" style="display:inline-grid;place-items:center;text-decoration:none;padding:0 24px">العودة إلى Klear</a>`;
}else{
 document.title="تبرع إلى "+profile.name+" — Klear";
 let amount=25,selected=0,custom=false;
 const goal=Number(profile.goal)||0,raised=Number(profile.raised)||0,pct=goal?Math.min(100,Math.round(raised/goal*100)):0;
 const av=/^(https:\/\/|data:image\/)/.test(profile.av||"")?`<img src="${esc(profile.av)}" alt="">`:esc(KP.initials(profile.name));
 $("#card").innerHTML=`
 <div class="avatar u-avatar">${av}</div>
 <div class="u-name">${esc(profile.name)}</div>
 <div class="sub"><span dir="ltr">@${esc(profile.u)}</span>${profile.country?" · "+esc(profile.country):""} · <span class="badge">ملف مفعّل</span>${profile.verified?' <span class="badge">موثقة</span>':""}</div>
 <p class="bio ${profile.bio.length>220?"clamp":""}" id="bio">${esc(profile.bio)}</p>
 ${profile.bio.length>220?'<button class="text-btn" id="bioMore" type="button">المزيد</button>':""}
 ${goal?`<div style="text-align:right;margin:16px 0"><div style="display:flex;justify-content:space-between"><span>تم جمع <b dir="ltr">$${KP.fmt(raised)}</b> من أصل <b dir="ltr">$${KP.fmt(goal)}</b></span><span dir="ltr">${pct}%</span></div><div class="progress" style="margin-top:8px"><i style="width:${pct}%"></i></div>${KP.microLine(goal,raised)}</div>`:""}
 <div id="donateArea">
 <div class="amounts" id="amounts">${[5,10,25,50,100].map(a=>`<button type="button" class="amount ${a===25?"on":""}" data-amount="${a}">$${a}</button>`).join("")}<button type="button" class="amount" data-amount="custom">مخصص</button></div>
 <input id="customAmount" type="number" min="1" inputmode="decimal" placeholder="المبلغ ($)" hidden>
 <div class="methods" id="methods" role="radiogroup"></div><div id="copyArea"></div>
 <button class="donate" id="donateBtn" type="button"></button>
 <p class="safety">تحويل مباشر 100% إلى حساب المستلم — Klear لا تحفظ بطاقاتك ولا تأخذ عمولة.</p></div>
 <div id="thanks" hidden><h2 style="margin-top:18px">شكرًا لمساهمتك</h2>
 <p class="sub">إثبات التحويل إلزامي: أدخل رقم العملية TxID أو ارفع صورة الإيصال. يبقى التحويل <b>قيد التأكيد</b> ولا يُضاف إلى المجموع حتى يؤكد صاحب الصفحة الاستلام.</p>
 <label style="text-align:right">رقم العملية TxID<input id="txid" dir="ltr" autocomplete="off" placeholder="مثال: 8XJ42K9P"></label>
 <div class="proof-upload"><b>أو صورة إيصال التحويل</b><p class="fine">تُضغط الصورة على جهازك. اطمس رقم الحساب أو الهوية قبل الرفع.</p>
 <button class="btn" id="proofBtn" type="button">رفع صورة الإيصال</button>
 <input id="proofFile" type="file" accept="image/*" hidden><div id="proofPreview"></div></div>
 <p class="error" id="proofError" role="alert"></p>
 <button class="btn primary wide" id="notifyBtn" type="button">إرسال إثبات التحويل قيد التأكيد</button>
 <button class="btn wide" id="backBtn" type="button" style="margin-top:8px">إغلاق / العودة</button></div>`;
 const bioMore=$("#bioMore");if(bioMore)bioMore.onclick=()=>{$("#bio").classList.remove("clamp");bioMore.remove()};
 function methodLabel(m){const amt=amount>0?` — $${KP.fmt(amount)}`:"";if(m.platform==="paypal")return`تبرع الآن عبر PayPal${amt} ↗`;
  if(m.platform==="binance")return m.mode==="link"?"فتح Binance Pay والدفع ↗":"فتح Binance لإكمال التحويل ↗";
  if(m.platform==="stripe")return"الدفع عبر Stripe Checkout ↗";
  if(m.platform==="wise")return`المتابعة عبر Wise${amt} ↗`;
  if(m.platform==="revolut")return`المتابعة عبر Revolut${amt} ↗`;
  return"عرض بيانات التحويل البنكي"}
 function render(){
  $("#methods").innerHTML=profile.methods.map((m,i)=>`<button type="button" class="method ${i===selected?"on":""}" data-i="${i}" role="radio" aria-checked="${i===selected}">${KP.icon(m.platform)}<div><strong>${KP.meta(m.platform).name}</strong><small>${KP.meta(m.platform).desc}</small></div><span class="radio"></span></button>`).join("");
  $("#methods").querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{selected=+b.dataset.i;render()});
  const m=profile.methods[selected];$("#donateBtn").textContent=methodLabel(m);
  const ca=$("#copyArea");
  if(m.platform==="binance"&&m.mode==="id")ca.innerHTML=`<div class="copy-card"><strong>Binance Pay ID</strong><code>${esc(m.payId)}</code><button class="btn" id="copyId" type="button">نسخ Binance ID</button>${m.qr?`<div style="text-align:center;margin-top:12px"><img class="qr-full" src="${esc(m.qr)}" alt="Binance Pay QR"></div>`:""}</div>`;
  else if(m.platform==="bank")ca.innerHTML=`<div class="copy-card"><strong>${esc(m.bankName)}</strong><div class="sub">${esc(m.holder)}</div><code>${esc(m.iban)}</code>${m.swift?`<code>SWIFT: ${esc(m.swift)}</code>`:""}<div class="row"><button class="btn" id="copyIban" type="button">نسخ IBAN</button><button class="btn" id="copyHolder" type="button">نسخ الاسم</button></div></div>`;
  else ca.innerHTML="";
  const ci=$("#copyId");if(ci)ci.onclick=()=>KP.copyText(m.payId,"تم نسخ Binance ID");
  const cb=$("#copyIban");if(cb)cb.onclick=()=>KP.copyText(m.iban,"تم نسخ IBAN");
  const ch=$("#copyHolder");if(ch)ch.onclick=()=>KP.copyText(m.holder,"تم نسخ الاسم");
 }
 $("#amounts").querySelectorAll("[data-amount]").forEach(b=>b.onclick=()=>{
  $("#amounts").querySelectorAll(".amount").forEach(x=>x.classList.toggle("on",x===b));
  custom=b.dataset.amount==="custom";$("#customAmount").hidden=!custom;
  if(custom){$("#customAmount").focus();amount=Number($("#customAmount").value)||0}else amount=+b.dataset.amount;render()});
 $("#customAmount").oninput=e=>{amount=Number(e.target.value)||0;render()};
 $("#donateBtn").onclick=()=>{
  if(!amount||amount<=0){KP.toast("اختر مبلغًا صحيحًا أولًا");return}
  const m=profile.methods[selected],url=KP.payUrl(m,amount);
  if(url)open(url,"_blank","noopener,noreferrer");
  $("#donateArea").hidden=true;$("#thanks").hidden=false;scrollTo({top:0,behavior:"smooth"})};
 let proofData="";
 $("#proofBtn").onclick=()=>$("#proofFile").click();
 $("#proofFile").onchange=async e=>{const f=e.target.files[0];if(!f)return;
  try{proofData=await KP.compressImageFile(f);$("#proofError").textContent="";
   $("#proofPreview").innerHTML=`<img class="proof-preview" src="${proofData}" alt="معاينة إيصال التحويل">`}
  catch(err){proofData="";$("#proofError").textContent=err.message}};
 $("#notifyBtn").onclick=()=>{
  const key="klear_public_donations";let arr=[];
  try{arr=JSON.parse(localStorage.getItem(key)||"[]")}catch{}
  const mine=arr.filter(d=>d.u===username);
  const proof=KP.validateTransferProof({txid:$("#txid").value,receipt:proofData},mine);
  if(proof.error){$("#proofError").textContent=proof.error;KP.toast(proof.error);return}
  arr.push({u:username,amount,method:profile.methods[selected].platform,txid:proof.txid,ref:proof.txid,
   proofReceipt:proofData,proofHash:proof.proofHash,status:"pending",at:Date.now()});
  try{localStorage.setItem(key,JSON.stringify(arr))}catch{}
  KP.toast("أُرسل الإثبات قيد التأكيد، ولم يُحتسب في المجموع بعد");
  $("#notifyBtn").disabled=true;$("#notifyBtn").textContent="قيد التأكيد · غير محتسب بعد"};
 $("#backBtn").onclick=()=>{$("#thanks").hidden=true;$("#donateArea").hidden=false};
 render();
}
