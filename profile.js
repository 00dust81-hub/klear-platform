"use strict";
/* Klear profile v20 — Supabase profile, avatar storage, clean public link. */
const $=s=>document.querySelector(s),esc=KP.esc,db=window.KlearDB,sb=db&&db.client;
let user=null,profile=null,editor=null,goalOn=false,enabled=false,photo="";
$("#logo").innerHTML=KP.LOGO;
$("#camBtn").innerHTML=KP.ico('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>');
$("#polishBio").innerHTML=KP.ico('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/>')+"<span>حسّن الصياغة بـ Kora AI</span>";
const cleanUser=v=>String(v||"").toLowerCase().replace(/[^a-z0-9_]/g,"").slice(0,24);
function publicUrl(){const u=new URL("u.html",location.href);
 u.searchParams.set("u",cleanUser($("#username").value));return u.href}
function checks(){return[
 ["الاسم الظاهر",$("#name").value.trim().length>=2,"#name"],
 ["اسم المستخدم الفريد",/^[a-z0-9_]{3,24}$/.test(cleanUser($("#username").value)),"#username"],
 ["النبذة التعريفية (20 حرفًا على الأقل)",$("#bio").value.trim().length>=20,"#bio"],
 ["وسيلة استلام رسمية واحدة على الأقل",!!((editor&&editor.get().length)||(profile&&profile.nowpayments_connected)),null]]}
function renderAvatar(){$("#avatarInner").innerHTML=photo?`<img src="${esc(photo)}" alt="">`
 :esc(KP.initials($("#name").value));$("#removePhoto").hidden=!photo}
function render(){const list=checks(),done=list.filter(x=>x[1]).length;
 $("#headName").textContent=$("#name").value.trim()||"ملفي الشخصي";
 $("#readyText").textContent=`جاهزية رابط التبرع: ${done}/4${done===4?" مكتمل":""}`;
 $("#readyBar").style.width=(done/4*100)+"%";
 $("#bioCount").textContent=$("#bio").value.length;
 $("#userPreview").textContent=cleanUser($("#username").value);
 $("#checklist").innerHTML=list.map(([label,ok])=>`<div class="check-row ${ok?"ok":""}">
  <span class="check-ico">${ok?KP.ico('<path d="m4 12 5 5L20 6"/>'):KP.ico('<circle cx="12" cy="12" r="8"/>')}</span>
  <span>${label}</span><small>${ok?"مكتمل":"ناقص"}</small></div>`).join("")
  +`<div class="check-row ${photo?"ok":""}"><span class="check-ico">${KP.ico('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>')}</span>
   <span>الصورة الشخصية</span><small>موصى بها</small></div>`;
 $("#goalToggle").classList.toggle("on",goalOn);
 $("#goalToggle").setAttribute("aria-checked",goalOn);$("#goalFields").hidden=!goalOn;
 $("#enableToggle").classList.toggle("on",enabled);
 $("#enableToggle").setAttribute("aria-checked",enabled);
 $("#linkCard").hidden=!enabled;
 if(enabled){$("#publicLink").textContent=publicUrl();
  $("#previewLink").href=publicUrl()}
 renderAvatar()}
async function save(showToast=true){
 const username=cleanUser($("#username").value)||null;
 const row={id:user.id,name:$("#name").value.trim(),username,
  country:$("#country").value.trim(),city:$("#city").value.trim(),
  bio:$("#bio").value.trim(),avatar_url:photo,goal_enabled:goalOn,
  goal:goalOn?Number($("#goal").value)||0:0,
  public_enabled:enabled,methods:KP.withOwnerNowPayments(editor?editor.get():[],profile&&profile.nowpayments_connected)};
 const{data,error}=await sb.from("profiles").upsert(row,{onConflict:"id"}).select().single();
 if(error){KP.toast(/duplicate|unique/i.test(error.message)
   ?"اسم المستخدم محجوز. اختر اسمًا آخر.":error.message);return false}
 profile=data;if(showToast)KP.toast("تم حفظ ملفك الشخصي");render();return true}
async function init(){
 if(!db||!db.configured){$("#loginNeeded").hidden=false;
  $("#loginNeeded .card").innerHTML=db.setupHTML;return}
 const{data}=await sb.auth.getSession();
 user=data.session&&data.session.user;
 if(!user){$("#loginNeeded").hidden=false;return}
 let{data:p}=await sb.from("profiles").select("*").eq("id",user.id).maybeSingle();
 if(!p){const name=user.user_metadata&&user.user_metadata.name||user.email.split("@")[0];
  const ins=await sb.from("profiles").insert({id:user.id,name}).select().single();p=ins.data}
 profile=p||{};photo=profile.avatar_url||"";goalOn=!!profile.goal_enabled;
 enabled=!!profile.public_enabled;
 $("#name").value=profile.name||"";$("#username").value=profile.username||"";
 $("#country").value=profile.country||"";$("#city").value=profile.city||"";
 $("#bio").value=profile.bio||"";$("#goal").value=profile.goal||"";
 $("#raised").value=profile.raised||0;$("#raised").readOnly=true;
 $("#payAdd").outerHTML=KP.editorHTML("pf");
 $("#payList").remove();$("#payForm").remove();$("#payError").remove();
 editor=KP.bindEditor("pf",KP.withOwnerNowPayments(profile.methods,profile.nowpayments_connected),{sb});
 $("#npCardBox").innerHTML=KP.nowPaymentsCardHTML("prof");
 KP.bindNowPaymentsCard("prof",{sb,initialConnected:!!profile.nowpayments_connected,
  onChange:conn=>{profile.nowpayments_connected=conn;render()}});
 $("#main").hidden=false;render();
 ["name","country","city","bio","goal"].forEach(id=>$("#"+id).addEventListener("input",render));
 let userTimer;
 $("#username").addEventListener("input",e=>{e.target.value=cleanUser(e.target.value);render();
  clearTimeout(userTimer);const v=e.target.value;
  if(v.length>=3)userTimer=setTimeout(async()=>{
   const{data:ok}=await sb.rpc("username_available",{p_username:v});
   if(ok===false)KP.toast("اسم المستخدم محجوز. اختر اسمًا آخر.")},450)});
 $("#goalToggle").onclick=()=>{goalOn=!goalOn;render()};
 $("#enableToggle").onclick=async()=>{
  if(!enabled){const missing=checks().find(x=>!x[1]);
   if(missing){KP.toast("أكمل أولًا: "+missing[0]);
    if(missing[2])$(missing[2]).focus();return}
   enabled=true;render();
   if(await save(false))KP.toast("فُعّل رابط التبرع المباشر");
   else{enabled=false;render()}
  }else{enabled=false;render();await save(false);KP.toast("أُوقف رابط التبرع العام")}};
 $("#saveBtn").onclick=()=>save(true);
 $("#polishBio").onclick=()=>KP.polishPreview($("#bioPolishBox"),$("#bio").value,
  {max:280,context:"profile",onAccept:t=>{$("#bio").value=t;render()}});
 const pick=()=>$("#photoInput").click();
 $("#camBtn").onclick=pick;$("#changePhoto").onclick=pick;
 $("#photoInput").onchange=async e=>{const f=e.target.files[0];if(!f)return;
  KP.toast("جارٍ رفع صورتك…");
  try{const dataUrl=await KP.compressImageFile(f,{max:256,quality:.82});
   const blob=await(await fetch(dataUrl)).blob();
   const path=`${user.id}/avatar.jpg`;
   const{error}=await sb.storage.from("avatars").upload(path,blob,
    {contentType:"image/jpeg",upsert:true});
   if(error)throw error;
   photo=sb.storage.from("avatars").getPublicUrl(path).data.publicUrl+"?v="+Date.now();
   render();await save(false);KP.toast("حُدّثت صورتك الشخصية")}
  catch(err){KP.toast("تعذر رفع الصورة: "+(err.message||err))}};
 $("#removePhoto").onclick=async()=>{photo="";render();await save(false)};
 $("#copyLink").onclick=()=>KP.copyText(publicUrl(),"تم نسخ رابط التبرع المباشر");
 $("#shareLink").onclick=async()=>{const url=publicUrl();
  if(navigator.share)await navigator.share({title:"تبرع مباشر — "+$("#name").value,url});
  else KP.copyText(url,"تم نسخ رابط التبرع المباشر")};
 $("#storyBtn").onclick=()=>KP.storyPreview({name:$("#name").value.trim(),
  title:"@"+cleanUser($("#username").value),story:$("#bio").value.trim(),
  goal:goalOn?Number($("#goal").value)||0:0,raised:Number(profile.raised)||0,
  avatar:photo,url:publicUrl(),
  country:[$("#city").value,$("#country").value].filter(Boolean).join("، ")});
 $("#qrBtn").onclick=async()=>{const box=$("#qrBox");box.hidden=!box.hidden;
  if(box.hidden)return;box.innerHTML="<p class='fine'>جارٍ إنشاء الباركود…</p>";
  const cv=await KP.qrCanvas(publicUrl(),720);
  box.innerHTML="";cv.style.maxWidth="280px";cv.style.width="100%";box.append(cv);
  const b=document.createElement("button");b.className="btn";b.type="button";
  b.textContent="تنزيل الباركود PNG";
  b.onclick=()=>KP.downloadQR(publicUrl(),"klear-qr-"+cleanUser($("#username").value)+".png");
  box.append(b)};
}
init();
