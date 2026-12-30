"use strict";
/* Klear + Kora AI — localStorage MVP (8 phases) */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=n=>Number(n||0).toLocaleString("ar-EG");
const money=(n,c)=>fmt(n)+" "+(c||"$");
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},
 set(k,v){localStorage.setItem(k,JSON.stringify(v))}};

const LOGO=`<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M14 44a20 20 0 1 1 36 0" stroke="#F5F5F7" stroke-width="5" stroke-linecap="round"/><path d="M32 8v14M24 15l8-7 8 7" stroke="#F5F5F7" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const KORA=`<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M32 6 56 32 32 58 8 32Z" stroke="#000" stroke-width="5" stroke-linejoin="round"/><path d="m21 33 8 8 15-17" stroke="#000" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const KORA_W=KORA.replaceAll("#000","#F5F5F7");
["logoMain","logoTop"].forEach(id=>$("#"+id).innerHTML=LOGO);
$("#koraLogo").innerHTML=KORA;$("#koraLogo2").innerHTML=KORA_W;
const ico=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const ICONS={like:ico('<path d="M12 20s-7-4.5-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.5-9 9-9 9Z"/>'),
comment:ico('<path d="M4 5h16v11H9l-5 4Z"/>'),share:ico('<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6"/>'),
globe:ico('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3Z"/>'),
shield:ico('<path d="M12 3 5 6v6c0 4.5 3 7.6 7 9 4-1.4 7-4.5 7-9V6Z"/><path d="m9 12 2 2 4-4"/>'),
flag:ico('<path d="M5 21V4h11l-2 4 2 4H5"/>'),heart:ico('<path d="M12 20s-7-4.5-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.5-9 9-9 9Z"/>')};

const METHODS=["تحويل بنكي","محفظة جوال","PayPal","USDT","Western Union","نقدًا باليد"];
const seedCases=[
{id:"c1",owner:"demo@klear.app",name:"أبو سامي",country:"فلسطين",city:"غزة",title:"دين علاج ودواء شهري",story:"أب لثلاثة أطفال، تراكم دين الصيدلية بعد عملية جراحية. أحتاج سداد المبلغ المتبقي لاستئناف العلاج دون انقطاع.",amount:1200,raised:860,currency:"$",verified:true,phone:"+970 59 000 0001",phonePublic:true,methods:[{type:"محفظة جوال",detail:"0590000001"},{type:"PayPal",detail:"paypal.me/abusami"}],likes:42,likedBy:[],comments:[{name:"أم ليلى",text:"بارك الله في كل من ساهم، قربنا نكمل.",at:Date.now()-864e5}],created:Date.now()-6*864e5},
{id:"c2",owner:"sara@example.com",name:"سارة م.",country:"الأردن",city:"عمّان",title:"رسوم جامعية متأخرة",story:"طالبة تمريض في السنة الأخيرة، مهددة بإيقاف التسجيل بسبب رسوم فصلين. أي مساهمة تقربني من التخرج.",amount:2400,raised:410,currency:"$",verified:true,phone:"",phonePublic:false,methods:[{type:"تحويل بنكي",detail:"IBAN: JO00 0000 0000 0000"},{type:"USDT",detail:"TXyzDemoWalletAddress"}],likes:18,likedBy:[],comments:[],created:Date.now()-3*864e5},
{id:"c3",owner:"omar@example.com",name:"عمر خ.",country:"مصر",city:"القاهرة",title:"دين إيجار ثلاثة أشهر",story:"فقدت عملي مؤقتًا وتراكم الإيجار. عدت للعمل وأحتاج جسرًا قصيرًا حتى لا نفقد السكن.",amount:900,raised:900,currency:"$",verified:true,phone:"+20 100 000 0002",phonePublic:true,methods:[{type:"محفظة جوال",detail:"01000000002"}],likes:97,likedBy:[],comments:[{name:"محمود",text:"الحمد لله اكتملت، بالتوفيق.",at:Date.now()-2*864e5}],created:Date.now()-12*864e5},
{id:"c4",owner:"layla@example.com",name:"ليلى ع.",country:"لبنان",city:"بيروت",title:"أقساط مدرسة الأطفال",story:"أم وحيدة، أقساط طفلين تراكمت بعد انخفاض الدخل. المدرسة أمهلتنا حتى نهاية الشهر.",amount:1500,raised:230,currency:"$",verified:false,phone:"",phonePublic:false,methods:[{type:"Western Union",detail:"Layla A. — Beirut"}],likes:7,likedBy:[],comments:[],created:Date.now()-864e5}];
let users=store.get("klear_users",[]), cases=store.get("klear_cases",null),
 donations=store.get("klear_donations",[]), reports=store.get("klear_reports",[]);
if(!cases){cases=seedCases;saveCases()}
let session=store.get("klear_session",null), authMode="login", openComments=new Set(), translated=new Set();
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
phonePublic:true,photo:"",methods:[{type:"محفظة جوال",detail:"0591112222"}],role:"admin",profileDone:true};
users.push(u);saveAll()}
session=u.email;store.set("klear_session",session);enterApp();toast("دخلت بالحساب التجريبي (صلاحيات إدارة للعرض)")};
$("#logoutBtn").onclick=()=>{session=null;store.set("klear_session",null);location.reload()};

function enterApp(){const u=me();if(!u)return;
$("#authView").hidden=true;$("#appView").hidden=false;$("#koraFab").hidden=false;
$("#adminNav").hidden=u.role!=="admin";
$("#avatarTxt").innerHTML=u.photo?`<img src="${u.photo}" alt="">`:esc(u.name.trim()[0]||"؟");
renderFeed();renderSettled();renderDashboard();renderAdmin();
if(!u.profileDone)onboarding()}

/* Modal helpers */
function openModal(html){$("#modalBody").innerHTML=html;$("#modalBack").hidden=false}
function closeModal(){$("#modalBack").hidden=true;$("#modalBody").innerHTML=""}
$("#modalClose").onclick=closeModal;
$("#modalBack").addEventListener("click",e=>{if(e.target.id==="modalBack")closeModal()});
addEventListener("keydown",e=>{if(e.key==="Escape"){closeModal();$("#koraPop").hidden=true}});

/* Onboarding: permissions + profile (Phase 2) */
function onboarding(){const u=me();if(!u)return;
openModal(`<h2>أهلًا ${esc(u.name)} 👋</h2><p>خطوتان سريعتان لتجهيز حسابك. الصلاحيات اختيارية تمامًا.</p>
<div class="method"><span>🔔 إشعارات عند اكتمال حالة أو تأكيد تحويل</span>
<button class="btn small" id="permNotif" type="button">تفعيل</button></div>
<div class="method"><span>📍 الموقع لعرض حالات قريبة منك</span>
<button class="btn small" id="permLoc" type="button">تفعيل</button></div>
<form id="profileForm">
<label>الصورة الشخصية (اختيارية)<input type="file" id="pfPhoto" accept="image/*"></label>
<div id="photoPrev"></div>
<label>الاسم الظاهر<input id="pfName" value="${esc(u.name)}" required></label>
<label>الدولة<input id="pfCountry" value="${esc(u.country)}" placeholder="مثال: فلسطين"></label>
<label>رقم الهاتف<input id="pfPhone" value="${esc(u.phone)}" placeholder="+970 …" dir="ltr"></label>
<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="pfPhonePublic" style="width:auto;margin:0" ${u.phonePublic?"checked":""}> إظهار هاتفي علنًا في حالاتي</label>
<h3>وسائل الاستلام المعتمدة</h3><div class="checks">${METHODS.map(m=>
`<label><input type="checkbox" name="pfMethod" value="${m}" ${u.methods.some(x=>x.type===m)?"checked":""}>${m}</label>`).join("")}</div>
<div id="methodDetails"></div>
<button class="btn primary wide" type="submit">حفظ وإكمال</button>
<button class="btn ghost wide" type="button" id="skipProfile">تخطي الآن</button></form>`);
let photoData=u.photo||"";
const drawDetails=()=>{$("#methodDetails").innerHTML=$$('input[name=pfMethod]:checked').map(c=>{
const old=u.methods.find(x=>x.type===c.value);
return `<label>${c.value} — البيانات<input data-method="${c.value}" value="${esc(old?.detail||"")}" placeholder="رقم / حساب / رابط"></label>`}).join("")};
$$('input[name=pfMethod]').forEach(c=>c.onchange=drawDetails);drawDetails();
$("#pfPhoto").onchange=e=>{const f=e.target.files[0];if(!f)return;
const r=new FileReader();r.onload=()=>{photoData=r.result;
$("#photoPrev").innerHTML=`<img src="${photoData}" alt="معاينة" style="width:84px;height:84px;border-radius:50%;object-fit:cover">`};r.readAsDataURL(f)};
$("#permNotif").onclick=async e=>{try{const p=await Notification.requestPermission();
e.target.textContent=p==="granted"?"مفعّلة ✓":"غير مفعّلة"}catch{e.target.textContent="غير متاحة"}};
$("#permLoc").onclick=e=>{if(!navigator.geolocation)return e.target.textContent="غير متاح";
navigator.geolocation.getCurrentPosition(()=>e.target.textContent="مفعّل ✓",()=>e.target.textContent="غير مفعّل")};
$("#skipProfile").onclick=()=>{u.profileDone=true;saveAll();closeModal()};
$("#profileForm").onsubmit=e=>{e.preventDefault();
u.name=$("#pfName").value.trim()||u.name;u.country=$("#pfCountry").value.trim();
u.phone=$("#pfPhone").value.trim();u.phonePublic=$("#pfPhonePublic").checked;u.photo=photoData;
u.methods=$$("[data-method]").map(i=>({type:i.dataset.method,detail:i.value.trim()})).filter(m=>m.detail);
u.profileDone=true;saveAll();closeModal();enterApp();toast("اكتمل ملفك الشخصي ✓")}}
$("#profileBtn").onclick=onboarding;

/* Navigation */
$$(".nav-btn").forEach(b=>b.onclick=()=>{$$(".nav-btn").forEach(x=>x.classList.toggle("active",x===b));
["feed","settled","dashboard","admin"].forEach(v=>$("#view-"+v).hidden=v!==b.dataset.view);
if(b.dataset.view==="dashboard")renderDashboard();if(b.dataset.view==="admin")renderAdmin();
scrollTo({top:0,behavior:"smooth"})});

/* Feed (Phase 3) */
function caseCard(c){const p=pct(c),done=p>=100,u=me(),liked=c.likedBy.includes(u?.email);
const story=translated.has(c.id)?translateDemo(c.story):c.story;
return `<article class="card" data-case="${c.id}">
<div class="card-head"><span class="person">${c.photo?`<img src="${c.photo}" alt="">`:esc(c.name[0])}</span>
<div><h3>${esc(c.title)}</h3><span class="meta">${esc(c.name)} · ${esc(c.city)}، ${esc(c.country)}</span></div>
<span style="margin-inline-start:auto">${done?'<span class="badge done">تم السداد ✓</span>':
c.verified?'<span class="badge"><span class="dot"></span>موثقة</span>':'<span class="badge warn">قيد التحقق</span>'}</span></div>
<p>${esc(story)}</p>
${c.phonePublic&&c.phone?`<p class="meta">📞 <span dir="ltr">${esc(c.phone)}</span></p>`:""}
<div class="progress"><i style="width:${p}%"></i></div>
<div class="amounts"><span>جُمع <b class="num">${money(c.raised,c.currency)}</b></span>
<span class="num">${p}%</span><span>الهدف <b class="num">${money(c.amount,c.currency)}</b></span></div>
<div class="actions">
<button class="act donate" data-act="donate" ${done?"disabled":""}>${ICONS.heart}${done?"اكتملت":"تبرع مباشر"}</button>
<button class="act ${liked?"on":""}" data-act="like">${ICONS.like}<span class="num">${fmt(c.likes)}</span></button>
<button class="act" data-act="comment">${ICONS.comment}<span class="num">${fmt(c.comments.length)}</span></button>
<button class="act" data-act="share">${ICONS.share}مشاركة</button>
<button class="act" data-act="translate">${ICONS.globe}${translated.has(c.id)?"الأصل":"ترجمة"}</button>
<button class="act" data-act="kora">${ICONS.shield}Kora</button>
<button class="act" data-act="report">${ICONS.flag}بلاغ</button></div>
<div class="comments" ${openComments.has(c.id)?"":"hidden"}>
${c.comments.map(cm=>`<div class="comment"><b>${esc(cm.name)}</b> <small>${new Date(cm.at).toLocaleDateString("ar")}</small><br>${esc(cm.text)}</div>`).join("")||'<p class="meta">لا تعليقات بعد، كن أول من يشجع.</p>'}
<form class="comment-form" data-comment="${c.id}"><input placeholder="اكتب تعليقًا مشجعًا…" required maxlength="300">
<button class="btn small primary" type="submit">نشر</button></form></div></article>`}
function translateDemo(t){return "[EN demo translation] "+t.replace(/دين/g,"debt").replace(/علاج/g,"treatment")+" — (ترجمة تجريبية داخل النسخة الأولية)"}
function renderFeed(){const q=($("#searchInput").value||"").trim(),f=$("#filterSelect").value;
let list=cases.filter(c=>pct(c)<100);
if(f==="verified")list=list.filter(c=>c.verified);
if(f==="urgent")list=[...list].sort((a,b)=>pct(a)-pct(b));
if(f==="near")list=[...list].sort((a,b)=>pct(b)-pct(a));
if(q)list=list.filter(c=>(c.title+c.name+c.city+c.story).includes(q));
$("#feedList").innerHTML=list.map(caseCard).join("");$("#feedEmpty").hidden=list.length>0;bindCards($("#feedList"))}
function renderSettled(){const list=cases.filter(c=>pct(c)>=100);
$("#settledList").innerHTML=list.map(caseCard).join("");$("#settledEmpty").hidden=list.length>0;bindCards($("#settledList"))}
$("#searchInput").oninput=renderFeed;$("#filterSelect").onchange=renderFeed;
function refresh(){renderFeed();renderSettled();renderDashboard();renderAdmin()}
function bindCards(root){root.querySelectorAll("[data-act]").forEach(b=>b.onclick=()=>{
const id=b.closest("[data-case]").dataset.case,c=cases.find(x=>x.id===id),u=me();
if(b.dataset.act==="like"){const i=c.likedBy.indexOf(u.email);
if(i>=0){c.likedBy.splice(i,1);c.likes--}else{c.likedBy.push(u.email);c.likes++}saveCases();refresh()}
if(b.dataset.act==="comment"){openComments.has(id)?openComments.delete(id):openComments.add(id);refresh()}
if(b.dataset.act==="share")shareCase(c);
if(b.dataset.act==="translate"){translated.has(id)?translated.delete(id):translated.add(id);refresh()}
if(b.dataset.act==="donate")donateModal(c);
if(b.dataset.act==="kora")koraVerify(c,true);
if(b.dataset.act==="report")reportModal(c)});
root.querySelectorAll("[data-comment]").forEach(f=>f.onsubmit=e=>{e.preventDefault();
const c=cases.find(x=>x.id===f.dataset.comment),text=f.querySelector("input").value.trim();if(!text)return;
c.comments.push({name:me().name,text,at:Date.now()});saveCases();refresh();toast("نُشر تعليقك ✓")})}
async function shareCase(c){const text=`${c.title} — ${c.name} يحتاج ${money(c.amount-c.raised,c.currency)} لإكمال سداد دينه على Klear`;
const url=location.href.split("#")[0]+"#case-"+c.id;
try{if(navigator.share)await navigator.share({title:"Klear",text,url});
else{await navigator.clipboard.writeText(text+"\n"+url);toast("نُسخ رابط الحالة ✓")}}catch{}}
function reportModal(c){openModal(`<h2>بلاغ عن حالة</h2><p>${esc(c.title)}</p>
<form id="reportForm"><label>سبب البلاغ<select id="repReason">
<option>معلومات غير دقيقة</option><option>اشتباه احتيال</option><option>محتوى مسيء</option><option>أخرى</option></select></label>
<label>تفاصيل<textarea id="repText" rows="3" placeholder="اشرح باختصار…"></textarea></label>
<button class="btn primary wide" type="submit">إرسال البلاغ</button></form>`);
$("#reportForm").onsubmit=e=>{e.preventDefault();
reports.push({id:uid(),caseId:c.id,by:me().email,reason:$("#repReason").value,text:$("#repText").value,at:Date.now(),status:"new"});
saveAll();closeModal();toast("وصل بلاغك للإدارة، شكرًا لحرصك ✓")}}

/* Create case */
$("#newCaseBtn").onclick=()=>{const u=me();
openModal(`<h2>نشر حالة دين</h2><p>كن صادقًا ومحددًا. الحالات الجديدة تبدأ «قيد التحقق» حتى تراجعها الإدارة أو Kora.</p>
<form id="caseForm">
<label>عنوان الحالة<input id="ncTitle" required maxlength="80" placeholder="مثال: دين دواء شهري"></label>
<label>قصتك باختصار<textarea id="ncStory" rows="4" required maxlength="600"></textarea></label>
<label>المدينة<input id="ncCity" required></label>
<label>المبلغ المطلوب ($)<input id="ncAmount" type="number" min="10" required></label>
<h3>وسائل الاستلام</h3><div class="checks">${METHODS.map(m=>
`<label><input type="checkbox" name="ncMethod" value="${m}" ${u.methods.some(x=>x.type===m)?"checked":""}>${m}</label>`).join("")}</div>
<div id="ncDetails"></div>
<button class="btn primary wide" type="submit">نشر الحالة</button></form>`);
const draw=()=>{$("#ncDetails").innerHTML=$$('input[name=ncMethod]:checked').map(c=>{
const old=u.methods.find(x=>x.type===c.value);
return `<label>${c.value}<input data-ncm="${c.value}" value="${esc(old?.detail||"")}" placeholder="البيانات"></label>`}).join("")};
$$('input[name=ncMethod]').forEach(c=>c.onchange=draw);draw();
$("#caseForm").onsubmit=e=>{e.preventDefault();
const methods=$$("[data-ncm]").map(i=>({type:i.dataset.ncm,detail:i.value.trim()})).filter(m=>m.detail);
if(!methods.length)return toast("اختر وسيلة استلام واحدة على الأقل مع بياناتها");
cases.unshift({id:uid(),owner:u.email,name:u.name,country:u.country||"—",city:$("#ncCity").value.trim(),
title:$("#ncTitle").value.trim(),story:$("#ncStory").value.trim(),amount:+$("#ncAmount").value,raised:0,
currency:"$",verified:false,phone:u.phone,phonePublic:u.phonePublic,photo:u.photo,methods,
likes:0,likedBy:[],comments:[],created:Date.now()});
saveCases();closeModal();refresh();toast("نُشرت حالتك وهي قيد التحقق ✓")}};

/* Donate (Phase 5) */
function methodLink(m,c){const d=m.detail;
if(m.type==="PayPal")return d.startsWith("http")?d:"https://"+d;
if(m.type==="محفظة جوال"&&c.phonePublic&&c.phone)return "https://wa.me/"+c.phone.replace(/\D/g,"");
return null}
function donateModal(c){const remain=c.amount-c.raised;
openModal(`<h2>تبرع مباشر</h2><p><b>${esc(c.title)}</b> — ${esc(c.name)}<br>
المتبقي لإكمال السداد: <b class="num">${money(remain,c.currency)}</b>. التحويل يصل صاحب الحالة مباشرة.</p>
${c.methods.map((m,i)=>{const link=methodLink(m,c);return `<div class="method">
<span><b>${esc(m.type)}</b><br><code>${esc(m.detail)}</code></span>
<span>${link?`<a class="btn small primary" href="${esc(link)}" target="_blank" rel="noopener">فتح الرابط</a>`:""}
<button class="btn small" type="button" data-copy="${esc(m.detail)}">نسخ</button></span></div>`}).join("")}
<form id="donateForm">
<label>مبلغ تبرعك ($)<input id="dnAmount" type="number" min="1" max="${remain}" value="${Math.min(25,remain)}" required></label>
<label>وسيلة التحويل<select id="dnMethod">${c.methods.map(m=>`<option>${esc(m.type)}</option>`).join("")}</select></label>
<label>رقم العملية / ملاحظة (اختياري)<input id="dnRef" placeholder="مثال: آخر 4 أرقام من العملية"></label>
<button class="btn primary wide" type="submit">حوّلت، سجّل تبرعي</button>
<p class="fine">سيظهر تبرعك «قيد التأكيد» حتى يؤكده صاحب الحالة من لوحته، ثم يُحتسب في شريط التقدم.</p></form>`);
$$("[data-copy]").forEach(b=>b.onclick=async()=>{try{await navigator.clipboard.writeText(b.dataset.copy);toast("نُسخت البيانات ✓")}catch{toast(b.dataset.copy)}});
$("#donateForm").onsubmit=e=>{e.preventDefault();
const d={id:uid(),caseId:c.id,from:me().email,fromName:me().name,to:c.owner,
amount:+$("#dnAmount").value,method:$("#dnMethod").value,ref:$("#dnRef").value.trim(),
status:"pending",at:Date.now()};
donations.push(d);saveAll();receiptModal(d,c);refresh();toast("سُجل تبرعك قيد التأكيد، جزاك الله خيرًا")}}
function receiptModal(d,c){openModal(`<h2>إيصال تبرع</h2><div class="receipt">
<p><b>Klear</b> — إيصال ${d.status==="confirmed"?"مؤكد":"قيد التأكيد"}</p>
<p>الحالة: ${esc(c.title)}<br>المتبرع: ${esc(d.fromName)}<br>
المبلغ: <b>${money(d.amount,c.currency)}</b> عبر ${esc(d.method)}<br>
التاريخ: ${new Date(d.at).toLocaleString("ar")}<br>رقم الإيصال: <span dir="ltr">${d.id}</span></p></div>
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
["بانتظار تأكيدي",fmt(pendingIn.length)]].map(([t,v])=>`<div class="kpi"><b class="num">${v}</b><span>${t}</span></div>`).join("");
drawChart();coach();
$("#pendingBox").innerHTML=pendingIn.length?pendingIn.map(d=>{const c=cases.find(x=>x.id===d.caseId);
return `<div class="row"><span><b>${esc(d.fromName)}</b> حوّل <b class="num">${money(d.amount)}</b>
عبر ${esc(d.method)} لحالة «${esc(c?.title||"")}» ${d.ref?"· "+esc(d.ref):""}</span>
<span><button class="btn small primary" data-confirm="${d.id}">تأكيد الاستلام</button>
<button class="btn small ghost" data-reject="${d.id}">لم يصل</button></span></div>`}).join("")
:'<p class="meta">لا تحويلات بانتظار التأكيد.</p>';
$$("[data-confirm]").forEach(b=>b.onclick=()=>{const d=donations.find(x=>x.id===b.dataset.confirm);
const c=cases.find(x=>x.id===d.caseId);d.status="confirmed";
if(c){c.raised=Math.min(c.amount,c.raised+d.amount);
if(pct(c)>=100)toast("اكتمل سداد الحالة وقُفلت تلقائيًا 🎉")}
saveAll();refresh();toast("تم تأكيد الاستلام واحتسابه ✓")});
$$("[data-reject]").forEach(b=>b.onclick=()=>{donations.find(x=>x.id===b.dataset.reject).status="rejected";
saveAll();refresh();toast("سُجل أن التحويل لم يصل")});
$("#myCases").innerHTML=mine.length?mine.map(c=>`<div class="row"><span><b>${esc(c.title)}</b>
<span class="meta"> · ${pct(c)}% · ${c.verified?"موثقة":"قيد التحقق"}</span></span>
<button class="btn small" data-share-my="${c.id}">مشاركة</button></div>`).join("")
:'<p class="meta">لم تنشر حالة بعد. اضغط «حالة جديدة» بالأعلى.</p>';
$$("[data-share-my]").forEach(b=>b.onclick=()=>shareCase(cases.find(c=>c.id===b.dataset.shareMy)));
$("#myDonations").innerHTML=myDon.length?myDon.map(d=>{const c=cases.find(x=>x.id===d.caseId);
return `<div class="row"><span><b class="num">${money(d.amount)}</b> لـ«${esc(c?.title||"حالة")}»
<span class="badge ${d.status==="confirmed"?"done":"warn"}">${d.status==="confirmed"?"مؤكد":d.status==="rejected"?"مرفوض":"قيد التأكيد"}</span></span>
<button class="btn small" data-receipt="${d.id}">الإيصال</button></div>`}).join("")
:'<p class="meta">لا تبرعات بعد.</p>';
$$("[data-receipt]").forEach(b=>b.onclick=()=>{const d=donations.find(x=>x.id===b.dataset.receipt);
receiptModal(d,cases.find(c=>c.id===d.caseId)||{title:"حالة",currency:"$"})})}
function drawChart(){const cv=$("#chart");if(!cv)return;const ctx=cv.getContext("2d");
const days=[...Array(7)].map((_,i)=>{const day=new Date();day.setDate(day.getDate()-(6-i));
return{label:day.toLocaleDateString("ar",{weekday:"short"}),
v:donations.filter(d=>new Date(d.at).toDateString()===day.toDateString()).reduce((s,d)=>s+d.amount,0)+[40,65,30,90,55,120,75][i]}});
const max=Math.max(...days.map(d=>d.v),1);ctx.clearRect(0,0,cv.width,cv.height);
days.forEach((d,i)=>{const w=cv.width/7,h=(cv.height-56)*d.v/max,x=i*w+w*.22,y=cv.height-34-h;
ctx.fillStyle="#fff";ctx.beginPath();ctx.roundRect(x,y,w*.56,h,7);ctx.fill();
ctx.fillStyle="#A1A1AA";ctx.font="15px system-ui";ctx.textAlign="center";
ctx.fillText(d.label,i*w+w/2,cv.height-10);ctx.fillText("$"+d.v,i*w+w/2,y-7)})}
const COACH=["شارك حالتك مع 3 أشخاص تثق بهم اليوم؛ المشاركة الشخصية أقوى من النشر العام.",
"حدّث قصتك برقم واحد واضح: كم تبقى بالضبط ولماذا هذا الأسبوع مهم.",
"اشكر كل متبرع بتعليق علني؛ الشكر يضاعف الثقة ويجلب متبرعين جددًا.",
"فعّل وسيلة استلام ثانية على الأقل؛ خيار واحد يخسرك متبرعين.",
"اطلب توثيق حالتك من الإدارة؛ الحالات الموثقة تجمع أسرع بثقة أعلى."];
let coachI=0;function coach(){$("#coachBox").innerHTML=`<p>${COACH[coachI%COACH.length]}</p>`}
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
["تقدم الجمع",pct(c)+"% ("+money(c.raised,c.currency)+" من "+money(c.amount,c.currency)+")"],
["بلاغات",reports.filter(r=>r.caseId===c.id).length+" بلاغ"],
["تفاعل المجتمع",c.likes+" إعجاب و"+c.comments.length+" تعليق"]];
const score=(c.verified?40:10)+Math.min(20,c.methods.length*10)+(c.story.length>60?20:5)+Math.min(20,c.likes);
koraSay(`تحقق Kora من «${c.title}»:\n`+checks.map(([k,v])=>"• "+k+": "+v).join("\n")+
`\nدرجة الثقة الداخلية: ${Math.min(100,score)}/100. `+
(c.verified?"مؤشرات جيدة، وتبرع دائمًا عبر الوسائل المعلنة داخل الحالة فقط.":
"الحالة غير موثقة بعد؛ تبرع بحذر أو انتظر التوثيق."))}
$$("[data-chip]").forEach(b=>b.onclick=()=>{const k=b.dataset.chip;
if(k==="verify"){const c=cases.find(x=>pct(x)<100);koraSay("تحقق من أول حالة نشطة:",true);koraVerify(c)}
if(k==="donate")koraSay("للتبرع بأمان: افتح الحالة، استخدم وسيلة الاستلام المعلنة داخلها فقط، حوّل مباشرة، ثم اضغط «تبرع مباشر» وسجّل تحويلك ليؤكده صاحب الحالة. لا ترسل مالًا لوسيط يدّعي تمثيل Klear.",true);
if(k==="publish")koraSay("لنشر حالتك: أكمل ملفك ووسائل الاستلام، اضغط «حالة جديدة»، اكتب قصة صادقة ومبلغًا محددًا. تبدأ حالتك «قيد التحقق» ثم توثقها الإدارة.",true);
if(k==="web"){const q=encodeURIComponent("Klear سداد ديون حالة موثقة");
koraSay("بحث ويب خارجي (يفتح في نافذة جديدة من الرابط بالأسفل):",true);
$("#koraMsgs").innerHTML+=`<div class="msg bot"><a href="https://www.google.com/search?q=${q}" target="_blank" rel="noopener">فتح بحث الويب ↗</a></div>`}});
$("#koraForm").onsubmit=e=>{e.preventDefault();const q=$("#koraInput").value.trim();if(!q)return;
$("#koraInput").value="";koraSay(q,true);
const hit=cases.find(c=>q.includes(c.name)||q.includes(c.title.slice(0,8)));
setTimeout(()=>{if(hit)koraVerify(hit);
else if(/تبرع|ادفع|حوّل/.test(q))koraSay("افتح أي حالة واضغط «تبرع مباشر»، حوّل بالوسيلة المعلنة ثم سجّل تحويلك. صاحب الحالة يؤكده من لوحته فيُحتسب فورًا.");
else if(/انشر|حالة|دين/.test(q))koraSay("اضغط «حالة جديدة» بالأعلى، واكتب عنوانًا وقصة ومبلغًا ووسيلة استلام. أنصحك بإكمال ملفك أولًا من صورتك بالأعلى.");
else if(/لوحة|إحص|تأكيد/.test(q))koraSay("لوحتك تعرض مؤشراتك ورسم نشاط التبرعات وصندوق تأكيد التحويلات الواردة لحالاتك.");
else koraSay("أستطيع التحقق من أي حالة بذكر اسم صاحبها، وشرح التبرع الآمن، ونشر الحالات، ولوحة التحكم. جرّب أحد الأزرار السريعة.")},350)};

/* Admin (Phase 7) */
function renderAdmin(){const u=me();if(!u||u.role!=="admin")return;
$("#adminBox").innerHTML=`
<div class="kpis"><div class="kpi"><b class="num">${fmt(cases.length)}</b><span>حالة</span></div>
<div class="kpi"><b class="num">${fmt(cases.filter(c=>c.verified).length)}</b><span>موثقة</span></div>
<div class="kpi"><b class="num">${money(donations.filter(d=>d.status==="confirmed").reduce((s,d)=>s+d.amount,0))}</b><span>تبرعات مؤكدة</span></div>
<div class="kpi"><b class="num">${fmt(reports.filter(r=>r.status==="new").length)}</b><span>بلاغ جديد</span></div></div>
<article class="panel"><h3>توثيق الحالات</h3>${cases.map(c=>`<div class="row">
<span><b>${esc(c.title)}</b> <span class="meta">${esc(c.name)} · ${pct(c)}%</span></span>
<button class="btn small ${c.verified?"ghost":"primary"}" data-verify="${c.id}">${c.verified?"إلغاء التوثيق":"توثيق"}</button></div>`).join("")}</article>
<article class="panel"><h3>البلاغات</h3>${reports.length?reports.map(r=>{const c=cases.find(x=>x.id===r.caseId);
return `<div class="row"><span><b>${esc(r.reason)}</b> عن «${esc(c?.title||"")}» <span class="meta">${esc(r.text)}</span></span>
<button class="btn small" data-report-done="${r.id}" ${r.status==="done"?"disabled":""}>${r.status==="done"?"عولج":"تعليم كمعالج"}</button></div>`}).join("")
:'<p class="meta">لا بلاغات.</p>'}</article>`;
$$("[data-verify]").forEach(b=>b.onclick=()=>{const c=cases.find(x=>x.id===b.dataset.verify);
c.verified=!c.verified;saveCases();refresh();toast(c.verified?"وُثقت الحالة ✓":"أُلغي توثيق الحالة")});
$$("[data-report-done]").forEach(b=>b.onclick=()=>{reports.find(r=>r.id===b.dataset.reportDone).status="done";
saveAll();renderAdmin();toast("عولج البلاغ ✓")})}

/* Init */
if(me())enterApp();
