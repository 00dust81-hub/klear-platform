"use strict";
/* Klear v32 — Supabase production — Supabase only. No seed/demo/local data. */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=KP.esc,db=window.KlearDB, sb=db&&db.client;
let user=null,profile=null,cases=[],comments=[],likes=[],donations=[],reports=[];
let authMode="login",activeFilter="all",ramadanCat="all",view="feed";
const money=n=>`<span class="money" dir="ltr">$${KP.fmt(Math.round(Number(n)||0))}</span>`;
const moneyText=n=>"$"+KP.fmt(Math.round(Number(n)||0));
const pct=c=>c.amount>0?Math.min(100,Math.round(c.raised/c.amount*100)):0;
const toast=KP.toast;
const ICONS={like:KP.ico('<path d="M12 20s-7-4.5-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.5-9 9-9 9Z"/>'),
comment:KP.ico('<path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5Z"/>'),
share:KP.ico('<path d="M12 3v13M7 8l5-5 5 5"/><path d="M5 13v8h14v-8"/>'),
eye:KP.ico('<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>'),
dots:KP.ico('<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>'),
check:KP.ico('<path d="m4 12 5 5L20 6"/>'),shield:KP.ico('<path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6l7-3z"/><path d="m9 12 2 2 4-4"/>'),
moon:KP.ico('<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z"/>'),
home:KP.ico('<path d="m3 11 9-7 9 7"/><path d="M5 10v10h14V10"/>'),
grid:KP.ico('<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>'),
checkCircle:KP.ico('<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.5 2.5L16 9.5"/>'),
sparkle:KP.ico('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/>'),
globe:KP.ico('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3Z"/>'),
inbox:KP.ico('<path d="M3 13h5l2 3h4l2-3h5"/><path d="M5 5h14l2 8v6H3v-6l2-8Z"/>')};
$$("[data-ico]").forEach(el=>el.innerHTML=ICONS[el.dataset.ico]||"");
$("#logoMain").innerHTML=KP.LOGO;$("#logoTop").innerHTML=KP.LOGO;
$("#koraLogo").innerHTML=KP.LOGO;$("#koraLogo2").innerHTML=KP.LOGO;

/* stars + typewriter */
(()=>{const cv=$("#stars"),ctx=cv.getContext("2d");let stars=[];
const size=()=>{cv.width=innerWidth;cv.height=innerHeight;
stars=Array.from({length:Math.min(220,innerWidth/6)},()=>({x:Math.random()*cv.width,y:Math.random()*cv.height,r:Math.random()*1.2+.2,p:Math.random()*6.28}))};
size();addEventListener("resize",size);
(function draw(t){ctx.clearRect(0,0,cv.width,cv.height);ctx.fillStyle="#fff";
for(const s of stars){ctx.globalAlpha=.25+.55*Math.abs(Math.sin(t/1600+s.p));ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,6.28);ctx.fill()}
ctx.globalAlpha=1;requestAnimationFrame(draw)})(0);
const lines=["مرحبًا بك في Klear — تسديد ديون","تبرع مباشر لصاحب الحالة · 0% عمولة","Kora AI يتحقق ويرشدك"];
let li=0,ci=0,del=false;const el=$("#typeText");
(function tick(){const s=lines[li];el.textContent=s.slice(0,ci);
if(!del){ci++;if(ci>s.length){del=true;setTimeout(tick,1600);return}}
else{ci--;if(ci===0){del=false;li=(li+1)%lines.length}}
setTimeout(tick,del?26:58)})()})();

function isRamadanOpen(){let ov="auto";try{ov=localStorage.getItem("klear_ramadan_override")||"auto"}catch{}
if(ov==="force_on")return true;if(ov==="force_off")return false;
if(new URLSearchParams(location.search).get("preview_ramadan")==="1")return true;
const now=new Date();return now>=new Date("2027-02-07T00:00:00")&&now<=new Date("2027-03-11T23:59:59")}
function applyRamadan(){const open=isRamadanOpen();
$$(".ramadan-nav").forEach(b=>b.hidden=!open);
$("#ramadanPreviewBadge").hidden=!(open&&new URLSearchParams(location.search).get("preview_ramadan")==="1");
if(!open&&view==="ramadan")switchView("feed")}



/* ===== Auth ===== */
function setAuthMode(m){authMode=m;$("#tabLogin").classList.toggle("active",m==="login");
$("#tabRegister").classList.toggle("active",m==="register");$("#nameField").hidden=m!=="register";
$("#forgotBtn").hidden=m!=="login";
$("#authSubmit").textContent=m==="login"?"دخول إلى Klear":"إنشاء حسابي";
$("#authPass").autocomplete=m==="login"?"current-password":"new-password";$("#authError").textContent=""}
$("#tabLogin").onclick=()=>setAuthMode("login");
$("#tabRegister").onclick=()=>setAuthMode("register");
function authMsg(e){const m=String(e&&e.message||e||"");
if(/invalid login/i.test(m))return"البريد أو كلمة المرور غير صحيحة.";
if(/already registered|already exists/i.test(m))return"هذا البريد مسجل مسبقًا. سجّل الدخول.";
if(/password/i.test(m))return"كلمة المرور يجب أن تكون 8 أحرف على الأقل.";
if(/rate|too many/i.test(m))return"محاولات كثيرة. انتظر قليلًا ثم حاول مجددًا.";
if(/otp|token|expired/i.test(m))return"الرمز غير صحيح أو منتهي الصلاحية.";
if(/email/i.test(m))return"تحقق من صحة البريد الإلكتروني.";
return m||"حدث خطأ. حاول مرة أخرى."}
/* ===== Email OTP (6 digits) ===== */
let otpState=null,otpTimer=null,otpBusy=false,recoveryPending=false;
const otpBoxes=()=>$$("#otpBoxes .otp-box");
function showAuthPanel(which){
 $("#authForm").hidden=which!=="form";
 $(".tabs").hidden=which!=="form";
 $("#otpPanel").hidden=which!=="otp";
 $("#forgotPanel").hidden=which!=="forgot";
 $("#recoveryPanel").hidden=which!=="recovery";
}
function clearOtp(){otpBoxes().forEach(b=>{b.value="";b.classList.remove("filled","bad")});
 $("#otpBoxes").classList.remove("shake");$("#otpError").textContent=""}
function startResendCountdown(){
 const btn=$("#otpResendBtn");let left=60;clearInterval(otpTimer);
 btn.disabled=true;btn.textContent="إعادة إرسال الرمز ("+left+")";
 otpTimer=setInterval(()=>{left--;
  if(left<=0){clearInterval(otpTimer);btn.disabled=false;btn.textContent="إعادة إرسال الرمز"}
  else btn.textContent="إعادة إرسال الرمز ("+left+")"},1000);
}
function openOtp(email,type){
 otpState={email,type};clearOtp();
 $("#otpEmail").textContent=email;
 $("#otpTitle").textContent=type==="recovery"?"رمز استعادة كلمة المرور":"تحقق من بريدك الإلكتروني";
 $("#otpSub").textContent=type==="recovery"
  ?"أرسلنا رمز استعادة من 6 أرقام إلى بريدك الإلكتروني"
  :"أرسلنا رمز تحقق من 6 أرقام إلى بريدك الإلكتروني";
 showAuthPanel("otp");startResendCountdown();
 setTimeout(()=>otpBoxes()[0].focus(),60);
}
async function verifyOtpCode(){
 if(otpBusy||!otpState)return;
 const token=otpBoxes().map(b=>b.value).join("");
 if(token.length!==6)return;
 otpBusy=true;if(otpState.type==="recovery")recoveryPending=true;$("#otpVerifyBtn").disabled=true;$("#otpError").textContent="";
 try{
  const{data,error}=await sb.auth.verifyOtp({email:otpState.email,token,type:otpState.type});
  if(error)throw error;
  clearInterval(otpTimer);
  if(otpState.type==="recovery"){showAuthPanel("recovery");$("#newPass").focus()}
  else if(data&&data.user){
   const name=data.user.user_metadata&&(data.user.user_metadata.full_name||data.user.user_metadata.name);
   if(name)await sb.from("profiles").upsert({id:data.user.id,name},{onConflict:"id",ignoreDuplicates:true});
   /* onAuthStateChange opens the platform */
  }
 }catch(err){recoveryPending=false;
  const boxes=$("#otpBoxes");boxes.classList.remove("shake");void boxes.offsetWidth;
  boxes.classList.add("shake");
  otpBoxes().forEach(b=>b.classList.add("bad"));
  $("#otpError").textContent="الرمز غير صحيح أو منتهي الصلاحية. تحقق من بريدك وحاول مجددًا.";
  setTimeout(()=>{clearOtp();otpBoxes()[0].focus()},650);
 }finally{otpBusy=false;$("#otpVerifyBtn").disabled=false}
}
otpBoxes().forEach((box,i,boxes)=>{
 box.addEventListener("input",()=>{
  box.value=box.value.replace(/\D/g,"").slice(-1);
  box.classList.toggle("filled",!!box.value);box.classList.remove("bad");
  if(box.value&&i<5)boxes[i+1].focus();
  if(boxes.every(b=>b.value))verifyOtpCode();
 });
 box.addEventListener("keydown",e=>{
  if(e.key==="Backspace"&&!box.value&&i>0){boxes[i-1].focus();boxes[i-1].value="";
   boxes[i-1].classList.remove("filled");e.preventDefault()}
  if(e.key==="Enter")verifyOtpCode();
 });
 box.addEventListener("paste",e=>{
  e.preventDefault();
  const digits=(e.clipboardData.getData("text")||"").replace(/\D/g,"").slice(0,6);
  digits.split("").forEach((d,j)=>{boxes[j].value=d;boxes[j].classList.add("filled")});
  if(digits.length===6)verifyOtpCode();
  else if(digits.length)boxes[Math.min(digits.length,5)].focus();
 });
});
$("#otpVerifyBtn").onclick=verifyOtpCode;
$("#otpResendBtn").onclick=async()=>{
 if(!otpState)return;const btn=$("#otpResendBtn");btn.disabled=true;
 try{
  const{error}=otpState.type==="recovery"
   ?await sb.auth.resetPasswordForEmail(otpState.email)
   :await sb.auth.resend({type:"signup",email:otpState.email});
  if(error)throw error;
  $("#otpError").textContent="";toast("أُرسل رمز جديد إلى بريدك الإلكتروني.");
  clearOtp();startResendCountdown();otpBoxes()[0].focus();
 }catch(err){$("#otpError").textContent=authMsg(err);btn.disabled=false;btn.textContent="إعادة إرسال الرمز"}
};
$("#otpChangeBtn").onclick=()=>{clearInterval(otpTimer);otpState=null;showAuthPanel("form");$("#authEmail").focus()};
$("#forgotBtn").onclick=()=>{
 $("#forgotEmail").value=$("#authEmail").value.trim();
 $("#forgotError").textContent="";showAuthPanel("forgot");$("#forgotEmail").focus();
};
$("#forgotBackBtn").onclick=()=>showAuthPanel("form");
$("#sendRecoveryBtn").onclick=async()=>{
 const email=$("#forgotEmail").value.trim();
 if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){
  $("#forgotError").textContent="أدخل بريدًا إلكترونيًا صحيحًا.";return}
 $("#sendRecoveryBtn").disabled=true;$("#forgotError").textContent="";
 try{
  const{error}=await sb.auth.resetPasswordForEmail(email);
  if(error)throw error;
  openOtp(email,"recovery");
 }catch(err){$("#forgotError").textContent=authMsg(err)}
 finally{$("#sendRecoveryBtn").disabled=false}
};
$("#savePassBtn").onclick=async()=>{
 const pass=$("#newPass").value;
 if(pass.length<8){$("#recoveryError").textContent="كلمة المرور يجب أن تكون 8 أحرف على الأقل، أو ادخل مباشرة دون تغييرها.";return}
 $("#savePassBtn").disabled=true;$("#recoveryError").textContent="";
 try{
  const{error}=await sb.auth.updateUser({password:pass});
  if(error)throw error;
  recoveryPending=false;otpState=null;toast("حُفظت كلمة المرور الجديدة. مرحبًا بعودتك.");
  const{data}=await sb.auth.getSession();
  user=data.session&&data.session.user||user;
  if(user)await enterApp();
 }catch(err){$("#recoveryError").textContent=authMsg(err)}
 finally{$("#savePassBtn").disabled=false}
};
$("#directEnterBtn").onclick=async()=>{recoveryPending=false;otpState=null;
 const{data}=await sb.auth.getSession();
 user=data.session&&data.session.user||user;
 if(user)await enterApp();else showAuthPanel("form");
};
$("#authForm").addEventListener("submit",async e=>{e.preventDefault();
const email=$("#authEmail").value.trim(),pass=$("#authPass").value,name=$("#authName").value.trim();
$("#authError").textContent="";
if(authMode==="register"&&name.length<2){$("#authError").textContent="أدخل اسمك الكامل.";return}
if(pass.length<8){$("#authError").textContent="كلمة المرور يجب أن تكون 8 أحرف على الأقل.";return}
$("#authSubmit").disabled=true;
try{
 if(authMode==="register"){
  const{data,error}=await sb.auth.signUp({email,password:pass,
   options:{data:{full_name:name,name}}});
  if(error)throw error;
  if(!data.session)openOtp(email,"signup");
 }else{
  const{error}=await sb.auth.signInWithPassword({email,password:pass});
  if(error){
   if(/email not confirmed/i.test(error.message||"")){openOtp(email,"signup");return}
   throw error;
  }
 }
}catch(err){$("#authError").textContent=authMsg(err)}
finally{$("#authSubmit").disabled=false}});
$("#logoutBtn").onclick=async()=>{await sb.auth.signOut()};
$("#menuProfile").onclick=()=>location.href="profile.html";
$("#profileBtn").onclick=e=>{e.stopPropagation();$("#avatarMenu").hidden=!$("#avatarMenu").hidden};
document.addEventListener("click",e=>{if(!e.target.closest(".avatar-wrap"))$("#avatarMenu").hidden=true});

/* ===== Data ===== */
async function loadAll(){
 const[c,cm,lk,dn]=await Promise.all([
  sb.from("cases").select("*").order("created_at",{ascending:false}),
  sb.from("case_comments").select("*").order("created_at",{ascending:true}),
  sb.from("case_likes").select("*"),
  sb.from("donations").select("*").order("created_at",{ascending:false})]);
 if(c.error)throw c.error;
 cases=c.data||[];comments=cm.data||[];likes=lk.data||[];donations=dn.data||[];
 if(profile&&profile.role==="admin"){
  const r=await sb.from("reports").select("*").order("created_at",{ascending:false});
  reports=r.data||[];
 }else reports=[];
 refresh();
}
async function loadProfile(){
 const{data}=await sb.from("profiles").select("*").eq("id",user.id).maybeSingle();
 profile=data||null;
 if(!profile){
  const name=user.user_metadata&&(user.user_metadata.full_name||user.user_metadata.name)||user.email.split("@")[0];
  const ins=await sb.from("profiles").insert({id:user.id,name}).select().single();
  profile=ins.data||{id:user.id,name,methods:[],role:"user"};
 }
 $("#avatarTxt").textContent=KP.initials(profile.name||user.email);const ca=$("#composerAvatar");if(ca)ca.textContent=KP.initials(profile.name||user.email);
 $$(".admin-nav").forEach(b=>b.hidden=profile.role!=="admin");
}
let enteringApp=null;
async function enterApp(){
 if(recoveryPending)return;
 if(enteringApp)return enteringApp;
 enteringApp=(async()=>{
 $("#authView").hidden=true;$("#appView").hidden=false;$("#koraFab").hidden=false;
 applyRamadan();
 try{await loadProfile();await loadAll()}
 catch(e){toast("تعذر تحميل البيانات: "+(e.message||e))}
 })();
 try{await enteringApp}finally{enteringApp=null}
}
function exitApp(){user=null;profile=null;cases=[];comments=[];likes=[];donations=[];
 $("#appView").hidden=true;$("#authView").hidden=false;$("#koraFab").hidden=true;closeKora();
 if(!otpState||otpState.type!=="recovery")showAuthPanel("form")} 

function switchView(v){view=v;
 $$(".view").forEach(s=>s.hidden=s.id!=="view-"+v);
 $$(".nav-btn[data-view]").forEach(b=>b.classList.toggle("active",b.dataset.view===v));
 window.scrollTo({top:0,behavior:"smooth"})}
$$(".nav-btn[data-view]").forEach(b=>b.onclick=()=>switchView(b.dataset.view));
$("#searchInput").addEventListener("input",renderFeed);
$$("[data-filter]").forEach(b=>b.onclick=()=>{activeFilter=b.dataset.filter;
 $$("[data-filter]").forEach(x=>x.classList.toggle("on",x===b));renderFeed()});
$$("[data-ramadan-cat]").forEach(b=>b.onclick=()=>{ramadanCat=b.dataset.ramadanCat;
 $$("[data-ramadan-cat]").forEach(x=>x.classList.toggle("on",x===b));renderRamadan()});

/* ===== Cards ===== */
function emptyState(icon,title,sub,btn=""){return`<div class="empty-state"><span class="ico-well">${icon}</span>
<p><strong>${title}</strong></p><p class="sub">${sub}</p>${btn}</div>`}
function caseCard(c){const p=pct(c),done=p>=100||c.status==="settled";
 const liked=likes.some(l=>l.case_id===c.id&&l.user_id===user.id);
 const likeN=likes.filter(l=>l.case_id===c.id).length;
 const comN=comments.filter(x=>x.case_id===c.id).length;
 const methods=KP.normalizeMethods(c.methods);
 const lastConfirmed=donations.find(d=>d.case_id===c.id&&String(d.status).startsWith("confirmed"));
 const due=c.due_date?new Date(c.due_date+"T00:00:00"):null;
 const dueSoon=due&&!done&&(due-Date.now())<7*864e5;
 const img=c.image_url||c.proof_url||(done?c.settlement_receipt_url:"");
 const meta=[KP.timeAgo(c.created_at),[c.city,c.country].filter(Boolean).join("، "),c.category||"",c.zakat?"مؤهل للزكاة":"",c.ramadan_category||""].filter(Boolean);
 return`<article class="card case-card" data-case="${c.id}">
 <div class="card-head"><span class="post-avatar">${esc(KP.initials(c.owner_name))}</span>
 <div class="card-who"><div class="card-name">${esc(c.owner_name)} ${c.verified?`<span class="verified-badge" title="موثقة">${ICONS.check}</span>`:""}</div>
 <div class="card-tags">${meta.map(esc).join(" · ")} <span class="globe-ico">${ICONS.globe}</span></div></div>
 <div class="card-menu-wrap"><button class="icon-btn" data-act="menu" aria-label="خيارات">${ICONS.dots}</button>
 <div class="card-menu" hidden>
  <button data-act="story">بطاقة ستوري 9:16</button>
  <button data-act="share">مشاركة</button>
  <button data-act="report">بلاغ</button>
 </div></div></div>
 <h3 class="card-title">${esc(c.title)}</h3>
 <p class="story">${esc(c.story)}</p>
 ${c.story&&c.story.length>180?`<button class="more-btn" data-act="more" type="button">عرض المزيد</button>`:""}
 ${dueSoon?`<p class="due">موعد الاستحقاق قريب: ${due.toLocaleDateString("ar",{day:"numeric",month:"long",year:"numeric"})}</p>`:""}
 ${img?`<button class="post-image" data-act="image" type="button"><img src="${esc(img)}" alt="صورة الحالة" loading="lazy"></button>`:""}
 <div class="fundraiser">
  <div class="amounts"><span>${money(c.raised)} <small>من ${money(c.amount)}</small></span>
  <span class="percent" dir="ltr">${p}%</span></div>
  <div class="progress"><i style="width:${p}%"></i></div>
  ${done?"":KP.microLine(c.amount,c.raised)}
  ${lastConfirmed?`<p class="fine">آخر مساهمة مؤكدة: ${money(lastConfirmed.amount)} عبر ${esc(KP.meta(lastConfirmed.platform)?.name||lastConfirmed.platform)}</p>`:""}
  ${done&&c.thank_you_note?`<div class="thanks-box"><small>رسالة شكر بعد الإغلاق</small><p>${esc(c.thank_you_note)}</p></div>`:""}
  <div class="card-cta-row">
   ${done?`<span class="badge done">${ICONS.check} تم السداد <span dir="ltr">100%</span></span>`
         :`<button class="btn primary donate-btn" data-act="donate">تبرع مباشر</button>
           <span class="card-pay-icons">${methods.slice(0,6).map(m=>KP.icon(m.platform)).join("")}</span>`}
  </div>
 </div>
 <div class="engagement-row">
  <span>${ICONS.like} <span dir="ltr">${KP.fmt(likeN)}</span> إعجاب · <span dir="ltr">${KP.fmt(c.dwell_reads||0)}</span> قراءة</span>
  <button type="button" data-act="comments"><span dir="ltr">${KP.fmt(comN)}</span> تعليقات</button>
 </div>
 <div class="card-social-bar">
  <button class="act ${liked?"on":""}" data-act="like" aria-label="إعجاب">${ICONS.like}<span>إعجاب</span></button>
  <button class="act" data-act="comments" aria-label="تعليق">${ICONS.comment}<span>تعليق</span></button>
  <button class="act" data-act="share" aria-label="مشاركة">${ICONS.share}<span>مشاركة</span></button>
  <button class="act" data-act="kora" aria-label="Kora AI">${KP.LOGO}<span>Kora AI</span></button>
 </div></article>`}
function bindCards(root){root.querySelectorAll("[data-case]").forEach(card=>{
 const c=cases.find(x=>x.id===card.dataset.case);if(!c)return;
 card.querySelectorAll("[data-act]").forEach(b=>b.onclick=async e=>{
  e.stopPropagation();const act=b.dataset.act;
  if(act==="menu"){const m=card.querySelector(".card-menu");m.hidden=!m.hidden;return}
  card.querySelector(".card-menu").hidden=true;
  if(act==="more"){const st=card.querySelector(".story"),open=st.classList.toggle("open");b.textContent=open?"عرض أقل":"عرض المزيد";return}
  if(act==="donate")donateModal(c);
  if(act==="like")toggleLike(c);
  if(act==="comments")commentsModal(c);
  if(act==="share")shareCase(c);
  if(act==="story")storyCard(c);
  if(act==="report")reportModal("case",c.id,c.title);
  if(act==="kora")koraVerify(c,true);
  if(act==="image"){const im=card.querySelector(".post-image img");if(im)openModal(`<h2>صورة الحالة</h2><img src="${esc(im.src)}" alt="صورة الحالة" style="width:100%;border-radius:14px">`);return}
  if(act==="receipt")openModal(`<h2>إيصال السداد</h2><img src="${esc(c.settlement_receipt_url)}" alt="إيصال السداد" style="width:100%;border-radius:14px">`);
 })});
 observeDwell(root)}
function renderList(el,list,emptyHTML){el.innerHTML=list.length?list.map(caseCard).join(""):emptyHTML;bindCards(el)}
function renderFeed(){const q=($("#searchInput").value||"").trim();
 let list=cases.filter(c=>c.status!=="settled"&&pct(c)<100);
 if(!isRamadanOpen())list=list.filter(c=>!c.ramadan_category);
 if(activeFilter==="verified")list=list.filter(c=>c.verified);
 if(activeFilter==="zakat")list=list.filter(c=>c.zakat);
 if(activeFilter==="near")list=list.filter(c=>pct(c)>=70);
 if(activeFilter==="urgent")list=[...list].sort((a,b)=>(a.due_date||"9999")<(b.due_date||"9999")?-1:1);
 if(q)list=list.filter(c=>(c.title+c.story+c.owner_name+c.city+c.country).includes(q));
 renderList($("#feedList"),list,emptyState(ICONS.inbox,
  "لا توجد حالات منشورة حاليًا — كن أول من ينشر حالة سداد دين بشفافية كاملة.","",
  `<button class="btn primary" id="emptyNewCase" type="button">+ نشر حالة جديدة</button>`));
 const b=$("#emptyNewCase");if(b)b.onclick=newCaseModal}
function renderSettled(){const list=cases.filter(c=>c.status==="settled"||pct(c)>=100);
 const total=list.reduce((s,c)=>s+Number(c.raised||0),0);
 $("#impactStrip").innerHTML=list.length?`اكتمل سداد <b dir="ltr">${list.length}</b> حالة بنجاح · إجمالي المساهمات المباشرة ${money(total)}`:"";
 renderList($("#settledList"),list,emptyState(ICONS.checkCircle,
  "ستظهر هنا الحالات التي يكتمل سدادها بنسبة 100% مع رسائل الشكر.",""))}
function renderRamadan(){if(!isRamadanOpen())return;
 let list=cases.filter(c=>c.ramadan_category&&c.status!=="settled");
 if(ramadanCat!=="all")list=list.filter(c=>c.ramadan_category===ramadanCat);
 renderList($("#ramadanList"),list,emptyState(ICONS.moon,"لا توجد حالات رمضانية في هذا التصنيف بعد.",
  "انشر حالة واختر تصنيفها الرمضاني لتظهر هنا."))}
function refresh(){renderFeed();renderSettled();renderRamadan();renderDashboard();renderAdmin()}

let dwellObs;
function observeDwell(root){if(dwellObs)dwellObs.disconnect();
 dwellObs=new IntersectionObserver(entries=>{entries.forEach(en=>{
  if(en.intersectionRatio>=.6&&!en.target.dataset.dwellTimer){
   en.target.dataset.dwellTimer=setTimeout(async()=>{
    const id=en.target.dataset.case,key="klear_dwell_"+id;
    try{if(sessionStorage.getItem(key))return;sessionStorage.setItem(key,"1")}catch{}
    await sb.rpc("increment_dwell",{p_case_id:id});
    const c=cases.find(x=>x.id===id);if(c)c.dwell_reads=(c.dwell_reads||0)+1;
   },5000)}
  if(en.intersectionRatio<.6&&en.target.dataset.dwellTimer){
   clearTimeout(+en.target.dataset.dwellTimer);delete en.target.dataset.dwellTimer}
 })},{threshold:[.6]});
 root.querySelectorAll("[data-case]").forEach(el=>dwellObs.observe(el))}

async function toggleLike(c){const mine=likes.find(l=>l.case_id===c.id&&l.user_id===user.id);
 if(mine){const{error}=await sb.from("case_likes").delete().eq("case_id",c.id).eq("user_id",user.id);
  if(error)return toast(error.message);likes=likes.filter(l=>l!==mine)}
 else{const{error}=await sb.from("case_likes").insert({case_id:c.id,user_id:user.id});
  if(error)return toast(error.message);likes.push({case_id:c.id,user_id:user.id})}
 refresh()}
function commentsModal(c){const list=comments.filter(x=>x.case_id===c.id);
 openModal(`<h2>تعليقات الحالة</h2><p class="sub">${esc(c.title)}</p>
 <div class="comments">${list.length?list.map(x=>`<div class="comment"><span class="avatar-circle small">${esc(KP.initials(x.author_name))}</span>
 <div><b>${esc(x.author_name)}</b><p>${esc(x.body)}</p>
 <small>${new Date(x.created_at).toLocaleString("ar")}</small></div></div>`).join("")
 :'<p class="sub">لا تعليقات بعد. كن أول من يكتب كلمة طيبة.</p>'}</div>
 <form id="commentForm" class="comment-form"><input id="commentBody" maxlength="2000" placeholder="اكتب تعليقًا داعمًا…">
 <button class="btn primary" type="submit">نشر</button></form>`);
 $("#commentForm").onsubmit=async e=>{e.preventDefault();
  const body=$("#commentBody").value.trim();if(!body)return;
  const{data,error}=await sb.from("case_comments").insert({case_id:c.id,user_id:user.id,
   author_name:profile.name||"مستخدم Klear",body}).select().single();
  if(error)return toast(error.message);
  comments.push(data);refresh();commentsModal(c)}}
function shareCase(c){const url=location.origin+location.pathname+"#case-"+c.id;
 const text=`${c.title} — ${c.owner_name} يحتاج ${moneyText(Math.max(0,c.amount-c.raised))} لإكمال سداد دينه على Klear`;
 openModal(`<h2>مشاركة الحالة</h2><p>${esc(text)}</p><div class="row-actions">
 <button class="btn primary" id="shareStoryBtn">بطاقة ستوري 9:16</button>
 <button class="btn" id="shareCopyBtn">نسخ النص والرابط</button>
 <button class="btn" id="shareNativeBtn">مشاركة عبر التطبيقات</button></div>`);
 $("#shareCopyBtn").onclick=()=>KP.copyText(text+"\n"+url,"تم نسخ نص المشاركة");
 $("#shareNativeBtn").onclick=async()=>{if(navigator.share)await navigator.share({title:c.title,text,url});
  else KP.copyText(text+"\n"+url,"تم نسخ نص المشاركة")};
 $("#shareStoryBtn").onclick=()=>storyCard(c,url)}
async function storyCard(c,url){await KP.storyPreview({name:c.owner_name,title:c.title,story:c.story,
 goal:c.amount,raised:c.raised,url:url||location.origin+location.pathname+"#case-"+c.id,
 country:[c.city,c.country].filter(Boolean).join("، ")})}
function reportModal(type,id,label){openModal(`<h2>إبلاغ</h2><p class="sub">${esc(label)}</p>
 <label class="fld"><span>سبب البلاغ</span><textarea id="reportReason" maxlength="1000" placeholder="اشرح باختصار ما يثير الشك…"></textarea></label>
 <button class="btn primary wide" id="reportSend">إرسال البلاغ بسرية</button>`);
 $("#reportSend").onclick=async()=>{const reason=$("#reportReason").value.trim();
  if(reason.length<5)return toast("اكتب سبب البلاغ باختصار.");
  const{error}=await sb.from("reports").insert({target_type:type,target_id:String(id),
   reason,reporter_id:user?user.id:null});
  if(error)return toast(error.message);
  closeModal();toast("وصل بلاغك إلى إدارة المنصة. شكرًا لحمايتك المجتمع.")}}

/* ===== Modal ===== */
function openModal(html,cls=""){const md=document.querySelector(".modal");
 md.className="modal "+cls;$("#modalBody").innerHTML=html;$("#modalBack").hidden=false}
function closeModal(){$("#modalBack").hidden=true;$("#modalBody").innerHTML="";
 document.querySelector(".modal").className="modal"}
$("#modalClose").onclick=closeModal;
$("#modalBack").addEventListener("click",e=>{if(e.target.id==="modalBack")closeModal()});
addEventListener("keydown",e=>{if(e.key==="Escape"){closeModal();closeKora()}});

/* ===== New case ===== */
$("#newCaseBtn").onclick=newCaseModal;
["#composerOpen","#composerNew"].forEach(s=>{const el=$(s);if(el)el.onclick=newCaseModal});
const ck=$("#composerKora");if(ck)ck.onclick=()=>{newCaseModal();setTimeout(()=>{const t=$("#ncStory");if(t)t.focus()},80)};
const cm=$("#composerMethods");if(cm)cm.onclick=()=>location.href="profile.html";
function newCaseModal(){
 const methods0=KP.normalizeMethods(profile&&profile.methods);
 openModal(`<h2>نشر حالة سداد دين</h2>
 <label class="fld"><span>عنوان الحالة</span><input id="ncTitle" maxlength="120" placeholder="مثال: دين إيجار ثلاثة أشهر"></label>
 <div class="polish-head"><label for="ncStory" style="margin:0">قصة الحالة</label>
 <button class="polish-btn" id="ncPolish" type="button">${ICONS.sparkle}<span>حسّن الصياغة بـ Kora AI</span></button></div>
 <textarea id="ncStory" maxlength="600" placeholder="اشرح وضعك بصدق واختصار: ما الدين؟ ولماذا هو عاجل؟"></textarea>
 <div id="ncPolishBox" hidden></div>
 <div class="nc-grid">
  <label class="fld"><span>الدولة</span><input id="ncCountry" value="${esc(profile.country||"")}"></label>
  <label class="fld"><span>المدينة</span><input id="ncCity" value="${esc(profile.city||"")}"></label>
 </div>
 <div class="nc-grid">
  <label class="fld"><span>المبلغ المطلوب ($)</span><input id="ncAmount" type="number" min="1" inputmode="decimal"></label>
  <label class="fld"><span>موعد الاستحقاق (اختياري)</span><input id="ncDue" type="date"></label>
 </div>
 <label class="check-row"><input type="checkbox" id="ncZakat"> مؤهلة للزكاة</label>
 ${isRamadanOpen()?`<label class="fld"><span>التصنيف الرمضاني</span><select id="ncRamadan">
  <option value="">بدون تصنيف رمضاني</option><option>صدقة جارية</option><option>إفطار صائم</option>
  <option>سداد دين</option><option>زكاة مال</option><option>كسوة عيد</option></select></label>`:""}
 <h3>وسائل الاستلام المباشرة</h3>
 <p class="fine">منصة عالمية رسمية واحدة على الأقل. تُحفظ أيضًا في ملفك الشخصي.</p>
 ${KP.editorHTML("nc")}
 <p class="error" id="ncError" role="alert"></p>
 <button class="btn primary wide" id="ncPublish">نشر الحالة الآن</button>`,"sheet");
 const editor=KP.bindEditor("nc",methods0);
 $("#ncPolish").onclick=()=>KP.polishPreview($("#ncPolishBox"),$("#ncStory").value,
  {max:600,context:"case",onAccept:t=>$("#ncStory").value=t});
 $("#ncPublish").onclick=async()=>{
  const title=$("#ncTitle").value.trim(),story=$("#ncStory").value.trim(),
   amount=Number($("#ncAmount").value),methods=editor.get(),err=$("#ncError");
  if(title.length<5)return err.textContent="أدخل عنوانًا واضحًا للحالة.";
  if(story.length<20)return err.textContent="اكتب قصة الحالة في 20 حرفًا على الأقل.";
  if(!(amount>0))return err.textContent="أدخل المبلغ المطلوب.";
  if(editor.hasOpenForm())return err.textContent="أكمل إضافة وسيلة الدفع المفتوحة أو ألغها أولًا.";
  if(!methods.length)return err.textContent="لا يمكن نشر حالة بدون وسيلة استلام رسمية واحدة على الأقل.";
  $("#ncPublish").disabled=true;
  const row={owner_id:user.id,owner_name:profile.name||"مستخدم Klear",
   country:$("#ncCountry").value.trim(),city:$("#ncCity").value.trim(),title,story,amount,
   zakat:$("#ncZakat").checked,due_date:$("#ncDue").value||null,
   ramadan_category:isRamadanOpen()?($("#ncRamadan").value||null):null,methods};
  const{error}=await sb.from("cases").insert(row);
  if(error){$("#ncPublish").disabled=false;return err.textContent=error.message}
  await sb.from("profiles").update({methods,country:row.country,city:row.city}).eq("id",user.id);
  profile.methods=methods;profile.country=row.country;profile.city=row.city;
  closeModal();toast("نُشرت حالتك بنجاح.");await loadAll();switchView("feed")};
}

/* ===== Donate: calm direct flow, thanks only ===== */
function donateModal(c){const remain=Math.max(0,c.amount-c.raised);
 const methods=KP.normalizeMethods(c.methods);
 let amount=25,custom=false,sel=methods[0];
 const chips=[10,25,50,100];
 openModal(`<div class="sheet-handle"></div><h2>تبرع مباشر ذكي</h2>
 <p class="sub">${esc(c.title)} — المتبقي ${money(remain)}</p>
 <h3>1. اختيار المبلغ</h3>
 <div class="amount-chips">${chips.map(a=>`<button type="button" data-amt="${a}" class="${a===25?"on":""}">$${a}</button>`).join("")}
 <button type="button" data-amt="remain">المبلغ المتبقي $${KP.fmt(remain)}</button>
 <button type="button" data-amt="custom">مخصص</button></div>
 <label class="fld" id="customWrap" hidden><span>المبلغ ($)</span>
 <input id="customAmount" type="number" min="1" inputmode="decimal" placeholder="25"></label>
 <h3>2. اختيار منصة الدفع الرسمية</h3>
 <div class="pay-grid">${methods.map((m,i)=>`<button type="button" class="pay-card ${i===0?"on":""}" data-method="${i}">
  ${KP.icon(m.platform)}<span class="pay-card-txt"><b>${KP.meta(m.platform).name}</b><small>${KP.meta(m.platform).desc}</small></span>
  <span class="radio-dot"></span></button>`).join("")}</div>
 <div id="methodDetail"></div>
 <button class="btn primary wide smart-main" id="smartBtn"></button>
 <p class="trust-line">الدفع يتم مباشرة عبر المنصة الرسمية المختارة — لا نحتفظ بأي بطاقات أو أموال.</p>
 <div id="thanksBox" hidden>
  <div class="thanks-card"><span class="ico-well">${KP.ico('<circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 4.5-5"/>')}</span>
  <h3>شكرًا لعطائك</h3>
  <p class="sub">تحويلك يتم مباشرة إلى حساب المستلم دون أي عمولة. سيقوم صاحب الحالة بتحديث شريط التقدم فور استلام المبلغ.</p>
  <button class="btn primary wide" id="thanksClose" type="button">إغلاق</button>
  <button class="text-btn" id="thanksAgain" type="button">التبرع بطريقة أخرى</button></div>
 </div>`,"sheet");
 const detail=()=>{const box=$("#methodDetail");
  if(sel.platform==="binance"&&sel.mode==="id")box.innerHTML=`<div class="binance-id">
   <span>Binance Pay ID</span><b dir="ltr">${esc(sel.payId)}</b>
   <button class="btn small" id="copyBinId">نسخ Binance ID</button>
   ${sel.qr?`<img src="${esc(sel.qr)}" alt="Binance QR" style="max-width:190px;border-radius:14px;display:block;margin:10px auto">`:""}</div>`;
  else if(sel.platform==="bank")box.innerHTML=`<div class="binance-id">
   <span>${esc(sel.bankName)} — ${esc(sel.holder)}</span><b dir="ltr">${esc(sel.iban)}</b>
   ${sel.swift?`<small dir="ltr">SWIFT: ${esc(sel.swift)}</small>`:""}
   <div class="row-actions"><button class="btn small" id="copyIban">نسخ IBAN</button>
   <button class="btn small" id="copyHolder">نسخ الاسم</button></div></div>`;
  else box.innerHTML="";
  const cb=$("#copyBinId");if(cb)cb.onclick=()=>KP.copyText(sel.payId,"تم نسخ Binance ID");
  const ci=$("#copyIban");if(ci)ci.onclick=()=>KP.copyText(sel.iban,"تم نسخ IBAN");
  const ch=$("#copyHolder");if(ch)ch.onclick=()=>KP.copyText(sel.holder,"تم نسخ الاسم");
  label()};
 const label=()=>{const amt=amount>0?` — $${KP.fmt(amount)}`:"";
  $("#smartBtn").textContent=
   sel.platform==="paypal"?`المتابعة عبر PayPal${amt} ↗`:
   sel.platform==="binance"?(sel.mode==="link"?"فتح تطبيق Binance Pay ↗":"فتح Binance وإكمال التحويل ↗"):
   sel.platform==="stripe"?"الدفع عبر Stripe Checkout ↗":
   sel.platform==="wise"?`المتابعة عبر Wise${amt} ↗`:
   sel.platform==="revolut"?`المتابعة عبر Revolut${amt} ↗`:"عرض بيانات التحويل البنكي"};
 $$(".amount-chips [data-amt]").forEach(b=>b.onclick=()=>{
  $$(".amount-chips [data-amt]").forEach(x=>x.classList.toggle("on",x===b));
  custom=b.dataset.amt==="custom";$("#customWrap").hidden=!custom;
  amount=custom?Number($("#customAmount").value)||0:b.dataset.amt==="remain"?remain:Number(b.dataset.amt);
  label();if(custom)$("#customAmount").focus()});
 $("#customAmount").oninput=e=>{amount=Number(e.target.value)||0;label()};
 $$("[data-method]").forEach(b=>b.onclick=()=>{sel=methods[+b.dataset.method];
  $$("[data-method]").forEach(x=>x.classList.toggle("on",x===b));detail()});
 $("#smartBtn").onclick=async()=>{if(custom&&amount<=0){$("#customAmount").focus();toast("أدخل مبلغ التبرع أولًا");return}
  if(amount<=0)return toast("اختر مبلغًا صحيحًا أولًا");
  const url=KP.payUrl(sel,amount);
  if(url&&sel.platform!=="bank")window.open(url,"_blank","noopener,noreferrer");
  $("#thanksBox").hidden=false;$("#thanksBox").scrollIntoView({behavior:"smooth"})};
 $("#thanksClose").onclick=closeModal;
 $("#thanksAgain").onclick=()=>{$("#thanksBox").hidden=true};
 detail();
}

/* ===== Dashboard ===== */
function statusBadge(s){return s==="pending"?'<span class="badge warn">قيد التأكيد</span>'
 :s==="rejected"?'<span class="badge">مرفوض</span>':'<span class="badge done">مؤكّد من المستلم</span>'}
function renderDashboard(){if(!user||!profile)return;
 const mine=cases.filter(c=>c.owner_id===user.id);
 const myIds=new Set(mine.map(c=>c.id));
 const confirmed=donations.filter(d=>String(d.status).startsWith("confirmed")&&(myIds.has(d.case_id)||d.profile_id===user.id));
 const raised=mine.reduce((s,c)=>s+Number(c.raised||0),0);
 const dwell=mine.reduce((s,c)=>s+(c.dwell_reads||0),0);
 $("#kpiGrid").innerHTML=[
  ["جُمع لحالاتي",money(raised)],["حالاتي",`<span dir="ltr">${mine.length}</span>`],
  ["قراءات عميقة لحالاتي",`<span dir="ltr">${KP.fmt(dwell)}</span>`],
  ["تحويلات مؤكدة",`<span dir="ltr">${confirmed.length}</span>`]
 ].map(([l,v])=>`<div class="kpi"><span>${l}</span><b>${v}</b></div>`).join("");
 const profileGoal=profile.goal_enabled&&Number(profile.goal)>0;
 $("#receivedBox").innerHTML=
  (profileGoal?`<div class="pending-row"><div><b>رابط التبرع الشخصي</b>
   <small>${money(profile.raised)} من ${money(profile.goal)}</small></div>
   <button class="btn primary" data-record-profile="1">+ تسجيل مبلغ وصلني</button></div>`:"")
  +(confirmed.length?confirmed.slice(0,12).map(d=>{
   const c=cases.find(x=>x.id===d.case_id);
   return`<div class="pending-row"><div><b>تم تأكيد مساهمة بقيمة ${money(d.amount)} عبر ${esc(KP.meta(d.platform)?.name||d.platform)}</b>
   <small>${KP.timeAgo(d.created_at)}${c?" · "+esc(c.title):" · رابطك العام"}</small></div>
   ${statusBadge(d.status)}</div>`}).join("")
  :'<p class="sub">لا مبالغ مستلمة مسجلة بعد. عند وصول مبلغ لحسابك سجّله من زر «+ تسجيل مبلغ وصلني» بجانب حالتك.</p>');
 const rp=$("#receivedBox [data-record-profile]");
 if(rp)rp.onclick=()=>recordReceivedModal(null,user.id,"رابط التبرع الشخصي");
 $("#myCases").innerHTML=mine.length?mine.map(c=>`<div class="pending-row"><div>
  <b>${esc(c.title)}</b><small>${money(c.raised)} من ${money(c.amount)} · <span dir="ltr">${pct(c)}%</span></small></div>
  <div class="row-actions">
  ${pct(c)>=100?`<button class="btn" data-thanks="${c.id}">إضافة رسالة شكر / إيصال سداد</button>`
   :`<button class="btn primary" data-record-case="${c.id}">+ تسجيل مبلغ وصلني</button>`}
  <button class="btn ghost" data-del-case="${c.id}">حذف الحالة</button></div></div>`).join("")
  :emptyState(ICONS.inbox,"لم تنشر أي حالة بعد.","ابدأ بنشر حالتك الأولى بشفافية كاملة.",
   `<button class="btn primary" id="dashNewCase" type="button">+ نشر حالة جديدة</button>`);
 const dn=$("#dashNewCase");if(dn)dn.onclick=newCaseModal;
 $$("#myCases [data-del-case]").forEach(b=>b.onclick=async()=>{
  if(!confirm("حذف هذه الحالة نهائيًا؟"))return;
  const{error}=await sb.from("cases").delete().eq("id",b.dataset.delCase);
  if(error)return toast(error.message);toast("حُذفت الحالة.");await loadAll()});
 $$("#myCases [data-thanks]").forEach(b=>b.onclick=()=>thanksModal(cases.find(c=>c.id===b.dataset.thanks)));
 $$("#myCases [data-record-case]").forEach(b=>b.onclick=()=>{
  const c=cases.find(x=>x.id===b.dataset.recordCase);recordReceivedModal(c.id,null,c.title)});
 const myDon=donations.filter(d=>d.donor_id===user.id);
 $("#myDonations").innerHTML=myDon.length?myDon.map(d=>`<div class="pending-row"><div>
  <b>${money(d.amount)}</b> عبر ${esc(KP.meta(d.platform)?.name||d.platform)}
  <small>${new Date(d.created_at).toLocaleString("ar")}</small></div>${statusBadge(d.status)}</div>`).join("")
  :'<p class="sub">لا تبرعات مسجلة من حسابك بعد.</p>';
 drawChart(confirmed);coach(mine)}
function drawChart(confirmed){const cv=$("#chart");if(!cv)return;const x=cv.getContext("2d");
 x.clearRect(0,0,cv.width,cv.height);x.fillStyle="#8E8E93";x.font="13px Inter";
 const days=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-(6-i));
  const key=d.toDateString();
  return{label:d.toLocaleDateString("ar",{weekday:"short"}),
   sum:confirmed.filter(t=>new Date(t.created_at).toDateString()===key)
    .reduce((s,t)=>s+Number(t.amount),0)}});
 const max=Math.max(1,...days.map(d=>d.sum)),bw=cv.width/7;
 days.forEach((d,i)=>{const h=(cv.height-60)*d.sum/max;
  x.fillStyle="#F5F5F7";x.fillRect(i*bw+18,cv.height-34-h,bw-36,Math.max(h,2));
  x.fillStyle="#8E8E93";x.textAlign="center";x.fillText(d.label,i*bw+bw/2,cv.height-12);
  if(d.sum)x.fillText("$"+KP.fmt(d.sum),i*bw+bw/2,cv.height-42-h)})}
let coachI=0;
function coach(mine){const tips=[];const myIds=new Set(mine.map(c=>c.id));
const pending=donations.filter(d=>d.status==="pending"&&(myIds.has(d.case_id)||d.profile_id===user.id));
 if(!mine.length)tips.push("انشر حالتك الأولى بعنوان واضح وقصة صادقة ووسيلة استلام رسمية.");
 if(pending.length)tips.push(`لديك ${pending.length} تحويل قيد التأكيد. تأكد من حسابك ثم أكّد أو ارفض.`);
 if(mine.some(c=>pct(c)>=70&&pct(c)<100))tips.push("إحدى حالاتك قاربت الاكتمال. شارك بطاقة الستوري 9:16 الآن.");
 if(profile&&!profile.public_enabled)tips.push("فعّل رابط التبرع المباشر من ملفك الشخصي ليصلك الدعم دون حساب للمتبرع.");
 if(!tips.length)tips.push("شارك حالتك ببطاقة ستوري، وحدّث قصتك عند كل تقدم حقيقي.");
 $("#coachBox").innerHTML=`<p>${esc(tips[coachI%tips.length])}</p>`;
 $("#coachBtn").onclick=()=>{coachI++;coach(mine)}}
function recordReceivedModal(caseId,profileId,label){
 openModal(`<h2>تسجيل مبلغ وصلني</h2><p class="sub">${esc(label||"")}</p>
 <label class="fld"><span>المبلغ الذي وصلك ($)</span>
 <input id="recAmount" type="number" min="1" inputmode="decimal" required placeholder="25"></label>
 <label class="fld"><span>المنصة التي وصلك عليها المبلغ</span>
 <select id="recPlatform"><option value="paypal">PayPal</option>
 <option value="binance">Binance Pay</option><option value="stripe">Stripe</option>
 <option value="wise">Wise</option><option value="revolut">Revolut</option>
 <option value="bank">تحويل بنكي</option></select></label>
 <label class="fld"><span>ملاحظة قصيرة (اختياري)</span>
 <input id="recNote" maxlength="80" placeholder="فاعل خير"></label>
 <p class="error" id="recError" role="alert"></p>
 <button class="btn primary wide" id="recSave" type="button">حفظ وتحديث الشريط</button>`);
 $("#recAmount").focus();
 $("#recSave").onclick=async()=>{
  const amount=Number($("#recAmount").value),err=$("#recError");
  if(!(amount>0)){err.textContent="أدخل مبلغًا صحيحًا أكبر من صفر.";$("#recAmount").focus();return}
  $("#recSave").disabled=true;
  const{error}=await sb.rpc("record_received_donation",{
   p_case_id:caseId||null,p_profile_id:profileId||null,p_amount:amount,
   p_platform:$("#recPlatform").value,p_note:$("#recNote").value.trim()});
  $("#recSave").disabled=false;
  if(error){err.textContent=error.message;return}
  closeModal();toast("تم تحديث شريط التقدم بنجاح");
  await loadProfile();await loadAll()};}
function thanksModal(c){let receiptUrl=c.settlement_receipt_url||"";
 openModal(`<h2>رسالة شكر / إيصال سداد</h2><p class="sub">${esc(c.title)}</p>
 <label class="fld"><span>رسالة الشكر (220 حرفًا كحد أقصى)</span>
 <textarea id="thanksText" maxlength="220">${esc(c.thank_you_note||"")}</textarea></label>
 <p class="fine">احرص على طمس رقم الهوية أو الحساب البنكي قبل رفع الإيصال.</p>
 <button class="btn" id="thanksReceiptBtn" type="button">رفع صورة إيصال السداد</button>
 <input type="file" id="thanksReceipt" accept="image/*" hidden><div id="thanksPreview"></div>
 <button class="btn primary wide" id="thanksSave">حفظ ونشر في تم سدادها</button>`);
 $("#thanksReceiptBtn").onclick=()=>$("#thanksReceipt").click();
 $("#thanksReceipt").onchange=async e=>{const f=e.target.files[0];if(!f)return;
  try{const dataUrl=await KP.compressImageFile(f,{max:900,quality:.78});
   const blob=await(await fetch(dataUrl)).blob();
   const path=`${user.id}/settlement-${c.id}.jpg`;
   const{error}=await sb.storage.from("avatars").upload(path,blob,{contentType:"image/jpeg",upsert:true});
   if(error)throw error;
   receiptUrl=sb.storage.from("avatars").getPublicUrl(path).data.publicUrl;
   $("#thanksPreview").innerHTML=`<img src="${esc(receiptUrl)}" alt="" style="max-width:220px;border-radius:12px;margin-top:10px">`}
  catch(err){toast("تعذر رفع الإيصال: "+(err.message||err))}};
 $("#thanksSave").onclick=async()=>{
  const{error}=await sb.from("cases").update({thank_you_note:$("#thanksText").value.trim(),
   settlement_receipt_url:receiptUrl}).eq("id",c.id);
  if(error)return toast(error.message);
  closeModal();toast("نُشرت رسالة الشكر.");await loadAll()}}

/* ===== Admin ===== */
function renderAdmin(){if(!profile||profile.role!=="admin")return;
 $("#adminBox").innerHTML=`<article class="panel"><h3>البلاغات (${reports.length})</h3>
 ${reports.length?reports.map(r=>`<div class="pending-row"><div><b>${esc(r.target_type)}</b>
 <small dir="ltr">${esc(r.target_id)}</small><p>${esc(r.reason)}</p></div>
 <button class="btn ghost" data-del-report="${r.id}">معالجة وحذف</button></div>`).join("")
 :'<p class="sub">لا بلاغات.</p>'}</article>
 <article class="panel"><h3>توثيق الحالات</h3>
 ${cases.length?cases.map(c=>`<div class="pending-row"><div><b>${esc(c.title)}</b>
 <small>${esc(c.owner_name)} · ${c.verified?"موثقة":"غير موثقة"}</small></div>
 <button class="btn" data-verify="${c.id}">${c.verified?"إلغاء التوثيق":"توثيق"}</button></div>`).join("")
 :'<p class="sub">لا حالات بعد.</p>'}</article>`;
 $$("#adminBox [data-del-report]").forEach(b=>b.onclick=async()=>{
  const{error}=await sb.from("reports").delete().eq("id",b.dataset.delReport);
  if(error)return toast(error.message);await loadAll()});
 $$("#adminBox [data-verify]").forEach(b=>b.onclick=async()=>{
  const c=cases.find(x=>x.id===b.dataset.verify);
  const{error}=await sb.from("cases").update({verified:!c.verified}).eq("id",c.id);
  if(error)return toast(error.message);await loadAll()})}

/* ===== Kora AI: DeepSeek via secure Edge Function + local fallback ===== */
let koraHistory=[],koraCaseId=null,koraBusy=false;
function koraSay(text,mine){const box=$("#koraMsgs");
 box.innerHTML+=`<div class="msg ${mine?"me":"bot"}">${esc(text).replace(/\n/g,"<br>")}</div>`;
 box.scrollTop=box.scrollHeight;return box.lastElementChild}
function openKora(){$("#koraPop").hidden=false;
 if(!$("#koraMsgs").innerHTML)koraSay("مرحبًا، أنا Kora AI. أفحص بيانات الحالة والحساب والمستندات المتاحة داخل Klear وأعطيك تقييم مصداقية ومخاطر وأسئلة ناقصة. لا أبحث في الإنترنت الخارجي حاليًا، وتقييمي لا يغني عن تحقق الإدارة.")}
function closeKora(){$("#koraPop").hidden=true}
$("#koraFab").onclick=openKora;$("#koraClose").onclick=closeKora;
function koraLocal(q,c){
 if(c){const methods=KP.normalizeMethods(c.methods);
  return `تقييم داخلي مبدئي لحالة «${c.title}»:\n`+
  `• صاحبها: ${c.owner_name} — ${c.verified?"موثقة من الإدارة":"غير موثقة بعد"}.\n`+
  `• جُمع ${moneyText(c.raised)} من ${moneyText(c.amount)} (${pct(c)}%)، وسائل رسمية: ${methods.map(m=>KP.meta(m.platform).name).join("، ")||"لا وسائل"}.\n`+
  `• قراءات عميقة ${c.dwell_reads||0}، وإيصال سداد ${c.settlement_receipt_url?"موجود":"غير موجود"}.\n`+
  `المخاطر/النواقص: ${c.verified?"لا توجد علامة خطر ظاهرة من هذه البيانات وحدها.":"غياب توثيق الإدارة يرفع الحذر."} اسأل عن مستند الدين وإثبات الاستحقاق قبل التبرع الكبير.\n`+
  `ملاحظة: هذا فحص محلي احتياطي داخل Klear فقط، وليس بحثًا في الإنترنت.`}
 if(/تبرع|دفع/.test(q))return "تبرع فقط عبر المنصات الرسمية داخل البطاقة. بعد التحويل يسجّل صاحب الحالة المبلغ الواصل من لوحته فيتحرك شريط التقدم. لا ترسل كلمات مرور أو رموز تحقق لأي شخص.";
 if(/نشر|حالة/.test(q))return "لنشر حالة اضغط + واربط وسيلة استلام رسمية واحدة على الأقل، واكتب قصة صادقة دون أرقام هوية أو هاتف في النص.";
 return "اكتب اسم حالة أو صاحبها، أو افتح Kora من بطاقة الحالة، لأفحص بياناتها وحساب صاحبها والمستندات المتاحة داخل Klear."}
async function askKora(message,mode="chat",caseObj=null){
 if(koraBusy)return;openKora();koraBusy=true;
 const c=caseObj||cases.find(x=>x.id===koraCaseId)||cases.find(x=>(x.title+x.owner_name).includes(message));
 if(c)koraCaseId=c.id;
 koraSay(message,true);
 const wait=koraSay("Kora يفحص بيانات Klear الآن…");
 const btn=$("#koraForm button");if(btn)btn.disabled=true;
 try{
  const{data,error}=await sb.functions.invoke("kora-chat",{body:{
   message,mode,case_id:c?c.id:null,history:koraHistory.slice(-8)}});
  if(error||!data||!data.reply)throw error||new Error("empty");
  wait.innerHTML=esc(data.reply).replace(/\n/g,"<br>");
  koraHistory.push({role:"user",content:message},{role:"assistant",content:data.reply});
 }catch(e){
  const fallback=koraLocal(message,c)+"\n\n(Kora الحقيقي غير مفعّل على الخادم بعد، فهذا رد احتياطي محلي.)";
  wait.innerHTML=esc(fallback).replace(/\n/g,"<br>");
  koraHistory.push({role:"user",content:message},{role:"assistant",content:fallback});
 }finally{koraBusy=false;if(btn)btn.disabled=false;$("#koraMsgs").scrollTop=$("#koraMsgs").scrollHeight}}
function koraVerify(c,open){if(open)openKora();if(c)koraCaseId=c.id;
 askKora(`تحقق من مصداقية حالة «${c.title}» داخل Klear: قيّم الأدلة والمخاطر والمستندات الناقصة والأسئلة اللازمة.`,"verify",c)}
$$("[data-chip]").forEach(b=>b.onclick=()=>{openKora();const k=b.dataset.chip;
 const c=cases.find(x=>x.id===koraCaseId)||cases.find(x=>pct(x)<100);
 if(k==="verify"){if(c)koraVerify(c);else koraSay("لا حالات مفتوحة حاليًا لفحصها.")}
 if(k==="account"){if(c)askKora(`افحص حساب صاحب حالة «${c.title}» داخل Klear: عمر الحساب، التوثيق، حالاته السابقة والمكتملة، وعلامات الخطر.`,"account",c);
  else koraSay("لا حالة متاحة لفحص حساب صاحبها.")}
 if(k==="documents"){if(c)askKora(`قيّم المستندات المتاحة لحالة «${c.title}» داخل Klear، واذكر ما ينقص لإثبات الدين والاستحقاق.`,"documents",c);
  else koraSay("لا حالة متاحة لتقييم مستنداتها.")}
 if(k==="donate")askKora("كيف أتبرع بأمان داخل Klear؟","chat",c)});
$("#koraForm").onsubmit=e=>{e.preventDefault();const q=$("#koraInput").value.trim();if(!q)return;
 $("#koraInput").value="";askKora(q,"chat")};

/* ===== Boot ===== */
if(!db||!db.configured){
 $("#authForm").hidden=true;$(".tabs").hidden=true;
 const holder=document.createElement("div");$(".auth-card").prepend(holder);db.mountSetup(holder);
}else{
 sb.auth.onAuthStateChange(async(_event,session)=>{
  user=session&&session.user||null;
  if(user)await enterApp();else exitApp()});
 sb.auth.getSession().then(({data})=>{user=data.session&&data.session.user||null;
  if(user)enterApp()});
}
