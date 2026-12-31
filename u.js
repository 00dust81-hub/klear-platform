"use strict";
/* Klear public donation page v21 — Supabase profile by clean username, no login. */
const $=s=>document.querySelector(s),esc=KP.esc,db=window.KlearDB,sb=db&&db.client;
$("#logo").innerHTML=KP.LOGO;
const username=(new URLSearchParams(location.search).get("u")||"").toLowerCase();
let profile=null,amount=25,custom=false,sel=null;const refCode=KP.makeRefCode();
function invalid(msg){$("#card").innerHTML=`<div class="empty-state">
 <span class="ico-well">${KP.ico('<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.5"/>')}</span>
 <h1>هذه الصفحة غير مفعّلة حاليًا</h1><p class="sub">${esc(msg)}</p>
 <a class="btn primary" href="index.html" style="display:inline-grid;place-items:center;text-decoration:none;padding:0 22px">العودة إلى Klear</a></div>`}
async function init(){
 if(!db||!db.configured){$("#card").innerHTML=db.setupHTML;return}
 if(!/^[a-z0-9_]{3,24}$/.test(username))
  return invalid("قد يكون الرابط ناقصًا أو أوقف صاحب الصفحة رابط التبرع المباشر.");
 const{data,error}=await sb.from("profiles").select("*")
  .eq("username",username).eq("public_enabled",true).maybeSingle();
 if(error||!data)return invalid("قد يكون الرابط ناقصًا أو أوقف صاحب الصفحة رابط التبرع المباشر.");
 profile=data;render();
}
function render(){
 const methods=KP.normalizeMethods(profile.methods);sel=methods[0]||null;
 const goal=profile.goal_enabled?Number(profile.goal)||0:0,raised=Number(profile.raised)||0;
 const p=goal?Math.min(100,Math.round(raised/goal*100)):0;
 document.title="تبرع مباشر — "+profile.name+" · Klear";
 $("#card").innerHTML=`
 <div class="avatar big">${profile.avatar_url?`<img src="${esc(profile.avatar_url)}" alt="">`
  :`<span>${esc(KP.initials(profile.name))}</span>`}</div>
 <h1>${esc(profile.name)}</h1>
 <p class="sub" dir="ltr">@${esc(profile.username)}</p>
 <p class="sub">${esc([profile.city,profile.country].filter(Boolean).join("، "))}
 ${profile.verified?" · ملف موثق":" · ملف مفعّل"}</p>
 <p class="bio" id="bioText">${esc(profile.bio||"")}</p>
 ${goal?`<div style="text-align:right;margin:16px 0">
  <div style="display:flex;justify-content:space-between">
  <span>تم جمع <b dir="ltr">$${KP.fmt(raised)}</b> من أصل <b dir="ltr">$${KP.fmt(goal)}</b></span>
  <span dir="ltr">${p}%</span></div>
  <div class="progress" style="margin-top:8px"><i style="width:${p}%"></i></div>
  ${KP.microLine(goal,raised)}</div>`:""}
 ${methods.length?`
 <h2 class="donate-step">اختر المبلغ</h2>
 <div class="amount-chips">${[5,10,25,50,100].map(a=>
  `<button type="button" data-amt="${a}" class="${a===25?"on":""}">$${a}</button>`).join("")}
 <button type="button" data-amt="custom">مخصص</button></div>
 <label class="fld" id="customWrap" hidden><span>المبلغ ($)</span>
 <input id="customAmount" type="number" min="1" inputmode="decimal" placeholder="25"></label>
 <h2 class="donate-step">اختر وسيلة الدفع الرسمية</h2>
 <div class="pay-grid">${methods.map((m,i)=>`<button type="button" class="pay-card ${i===0?"on":""}" data-method="${i}">
  ${KP.icon(m.platform)}<span class="pay-card-txt"><b>${KP.meta(m.platform).name}</b>
  <small>${KP.meta(m.platform).desc}</small></span><span class="radio-dot"></span></button>`).join("")}</div>
 <div id="methodDetail"></div>
 ${KP.refLineHTML(refCode)}
 <button class="btn primary wide smart-main" id="donateBtn" type="button"></button>
 <p class="trust-line">تحويل مباشر 100% إلى حساب المستلم — Klear لا تحفظ بطاقاتك ولا تأخذ عمولة.</p>
 <div id="proofBox" hidden>
  <h2 class="donate-step" id="confirmTitle"></h2>
  <p class="fine">لن يزيد المجموع إلا بعد تأكيد صاحب الصفحة وصول المبلغ فعلًا في حسابه.</p>
  <p class="error" id="proofError" role="alert"></p>
  <button class="btn primary wide" id="proofSend" type="button">نعم، أتممت التحويل ✓</button>
  <details class="optional-note"><summary>إضافة ملاحظة أو رقم مرجع (اختياري)</summary>
   <label class="fld"><span>اسمك (أو اتركه فارغًا: فاعل خير)</span><input id="donorName" maxlength="80"></label>
   <label class="fld"><span>رقم مرجع إضافي (اختياري)</span><input id="txId" dir="ltr" maxlength="80"></label>
  </details>
  <button class="text-btn" id="proofBack" type="button">العودة / لم أحوّل بعد</button>
 </div>`
 :`<p class="sub">لا وسائل استلام مفعّلة في هذه الصفحة حاليًا.</p>`}`;
 if(!methods.length)return;
 const label=()=>{const amt=amount>0?` — $${KP.fmt(amount)}`:"";
  $("#donateBtn").textContent=
   sel.platform==="paypal"?`تبرع الآن عبر PayPal${amt} ↗`:
   sel.platform==="binance"?(sel.mode==="link"?"فتح Binance Pay والدفع ↗":"فتح Binance وإكمال التحويل ↗"):
   sel.platform==="stripe"?"تبرع الآن عبر Stripe ↗":
   sel.platform==="wise"?`المتابعة عبر Wise${amt} ↗`:
   sel.platform==="revolut"?`المتابعة عبر Revolut${amt} ↗`:"عرض بيانات التحويل البنكي"};
 const detail=()=>{const box=$("#methodDetail");
  if(sel.platform==="binance"&&sel.mode==="id")box.innerHTML=`<div class="binance-id">
   <span>Binance Pay ID</span><b dir="ltr">${esc(sel.payId)}</b>
   <button class="btn small" id="copyBinId" type="button">نسخ Binance ID</button>
   ${sel.qr?`<img src="${esc(sel.qr)}" alt="Binance QR" style="max-width:190px;border-radius:14px;display:block;margin:10px auto">`:""}</div>`;
  else if(sel.platform==="bank")box.innerHTML=`<div class="binance-id">
   <span>${esc(sel.bankName)} — ${esc(sel.holder)}</span><b dir="ltr">${esc(sel.iban)}</b>
   ${sel.swift?`<small dir="ltr">SWIFT: ${esc(sel.swift)}</small>`:""}
   <div class="row-actions"><button class="btn small" id="copyIban" type="button">نسخ IBAN</button>
   <button class="btn small" id="copyHolder" type="button">نسخ الاسم</button></div></div>`;
  else box.innerHTML="";
  const cb=$("#copyBinId");if(cb)cb.onclick=()=>KP.copyText(sel.payId,"تم نسخ Binance ID");
  const ci=$("#copyIban");if(ci)ci.onclick=()=>KP.copyText(sel.iban,"تم نسخ IBAN");
  const ch=$("#copyHolder");if(ch)ch.onclick=()=>KP.copyText(sel.holder,"تم نسخ الاسم");
  label()};
 document.querySelectorAll("[data-amt]").forEach(b=>b.onclick=()=>{
  document.querySelectorAll("[data-amt]").forEach(x=>x.classList.toggle("on",x===b));
  custom=b.dataset.amt==="custom";$("#customWrap").hidden=!custom;
  amount=custom?Number($("#customAmount").value)||0:Number(b.dataset.amt);
  label();if(custom)$("#customAmount").focus()});
 $("#customAmount").oninput=e=>{amount=Number(e.target.value)||0;label()};
 document.querySelectorAll("[data-method]").forEach(b=>b.onclick=()=>{
  sel=methods[+b.dataset.method];
  document.querySelectorAll("[data-method]").forEach(x=>x.classList.toggle("on",x===b));
  detail()});
 $("#donateBtn").onclick=()=>{
  if(amount<=0){$("#customAmount").focus();KP.toast("أدخل مبلغ التبرع أولًا");return}
  const url=KP.payUrl(sel,amount);
  if(url&&sel.platform!=="bank")window.open(url,"_blank","noopener,noreferrer");
  $("#confirmTitle").textContent=`هل أتممت التحويل بقيمة $${KP.fmt(amount)} عبر ${KP.meta(sel.platform).name}؟`;
  $("#proofBox").hidden=false;$("#proofBox").scrollIntoView({behavior:"smooth"})};
 $("#proofBack").onclick=()=>{$("#proofBox").hidden=true};
 KP.bindRefCopy();
 $("#proofSend").onclick=async()=>{
  if(KP.spamBlocked("profile:"+profile.id)){$("#proofError").textContent="لديك تحويلات قيد التأكيد بالفعل";return}
  $("#proofSend").disabled=true;
  const{data:{session}}=await sb.auth.getSession();
  const row={profile_id:profile.id,donor_id:session?session.user.id:null,
   donor_name:$("#donorName").value.trim()||"فاعل خير",amount,platform:sel.platform,
   tx_id:$("#txId").value.trim()||null,ref_code:refCode,status:"pending"};
  let{error}=await sb.from("donations").insert(row);
  if(error&&/ref_code/i.test(error.message)){delete row.ref_code;
   ({error}=await sb.from("donations").insert(row))}
  $("#proofSend").disabled=false;
  if(error){$("#proofError").textContent=/duplicate|unique/i.test(error.message)
   ?"كود المرجع هذا مسجّل مسبقًا، حدّث الصفحة لتوليد كود جديد.":error.message;return}
  KP.spamRecord("profile:"+profile.id);
  $("#proofBox").innerHTML=`<h2 class="donate-step">شكرًا لعطائك</h2>
   <p class="sub">تم إشعار صاحب الصفحة لتأكيد وصول المبلغ وتحديث شريط التقدم.</p>
   <a class="btn" href="index.html" style="display:inline-grid;place-items:center;text-decoration:none;padding:0 20px">إغلاق / العودة إلى Klear</a>`};
 detail();
}
$("#reportBtn").onclick=async()=>{
 if(!profile)return KP.toast("لا صفحة مفعّلة للإبلاغ عنها.");
 const reason=prompt("سبب البلاغ باختصار:");
 if(!reason||reason.trim().length<5)return;
 const{data:{session}}=await sb.auth.getSession();
 const{error}=await sb.from("reports").insert({target_type:"profile",
  target_id:profile.id,reason:reason.trim(),
  reporter_id:session?session.user.id:null});
 KP.toast(error?error.message:"وصل بلاغك إلى إدارة المنصة.")};
init();
