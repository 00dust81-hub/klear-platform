"use strict";
const $=s=>document.querySelector(s),esc=KP.esc;
$("#logo").innerHTML=KP.LOGO;$("#camBtn").innerHTML=KP.ico('<path d="M4 8h3l2-2.5h6L17 8h3v11H4Z"/><circle cx="12" cy="13" r="3.2"/>');
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){localStorage.setItem(k,JSON.stringify(v))}};
let users=store.get("klear_users",[]),session=store.get("klear_session",null),u=users.find(x=>x.email===session);
if(!u){$("#loginNeeded").hidden=false}else{$("#main").hidden=false;init()}
function init(){
let methods=KP.normalizeMethods(u.methods),photo=u.photo||"",thumb64=u.thumb64||"",goalOn=!!u.goalEnabled,enabled=!!u.publicEnabled,qrData="";
$("#name").value=u.name||"";$("#username").value=u.username||"";$("#country").value=u.country||"";$("#city").value=u.city||"";$("#bio").value=u.bio||"";
$("#goal").value=u.goal||"";$("#raised").value=u.raised||0;
const cleanUser=v=>v.toLowerCase().replace(/[^a-z0-9_]/g,"").slice(0,24);
function payload(av,compact=false){return{name:$("#name").value.trim(),u:cleanUser($("#username").value),country:[$("#city").value.trim(),$("#country").value.trim()].filter(Boolean).join("، "),bio:$("#bio").value.trim(),goal:goalOn?Number($("#goal").value)||0:0,raised:goalOn?Number($("#raised").value)||0:0,verified:!!u.verified,methods:compact?methods.map(({qr,...m})=>m):methods,av:av||"",enabled:true}}
function publicUrl(){let p=payload("",true);let url=new URL("u.html",location.href);url.searchParams.set("u",p.u);
 let d=KP.b64urlEncode(p);
 const shortAv=/^https:\/\//.test(photo)&&photo.length<=180?photo:(thumb64.length<=900?thumb64:"");
 if(shortAv){const p2={...p,av:shortAv},d2=KP.b64urlEncode(p2);if(d2.length<=1500)d=d2}
 url.searchParams.set("d",d);return url.href}
function checks(){return[
 {ok:!!$("#name").value.trim(),label:"الاسم الظاهر",target:"#name"},
 {ok:/^[a-z0-9_]{3,24}$/.test(cleanUser($("#username").value)),label:"اسم المستخدم الفريد (@username)",target:"#username"},
 {ok:$("#bio").value.trim().length>=20,label:"النبذة التعريفية (20 حرفًا على الأقل)",target:"#bio"},
 {ok:methods.length>0,label:"وسيلة استلام رسمية واحدة على الأقل",target:"#payAdd"}]}
function renderAvatar(){$("#avatarInner").innerHTML=photo?`<img src="${photo}" alt="">`:esc(KP.initials($("#name").value));$("#removePhoto").hidden=!photo}
function render(){
 $("#username").value=cleanUser($("#username").value);$("#userPreview").textContent=$("#username").value||"username";
 $("#bioCount").textContent=$("#bio").value.length;$("#headName").textContent=$("#name").value.trim()||"ملفي الشخصي";renderAvatar();
 const cs=checks(),done=cs.filter(c=>c.ok).length;
 $("#readyText").textContent=`جاهزية رابط التبرع: ${done}/4 ${done===4?"مكتمل":""}`;$("#readyBar").style.width=(done/4*100)+"%";
 $("#checklist").innerHTML=cs.map(c=>`<div class="${c.ok?"done":""}"><span class="dot">${c.ok?KP.ico('<path d="m5 12.5 4.5 4.5L19 7.5"/>'):""}</span>${c.label} <span class="badge">${c.ok?"مكتمل":"ناقص"}</span></div>`).join("")+
 `<div class="${photo?"done":""}"><span class="dot">${photo?KP.ico('<path d="m5 12.5 4.5 4.5L19 7.5"/>'):""}</span>الصورة الشخصية <span class="badge">موصى بها لرفع الثقة</span></div>`;
 $("#goalToggle").classList.toggle("on",goalOn);$("#goalToggle").setAttribute("aria-checked",goalOn);$("#goalFields").hidden=!goalOn;
 if(enabled&&done<4)enabled=false;
 $("#enableToggle").classList.toggle("on",enabled);$("#enableToggle").setAttribute("aria-checked",enabled);
 $("#linkCard").hidden=!enabled;
 if(enabled){const url=publicUrl();$("#publicLink").textContent=url;$("#previewLink").href=url}
 renderMethods();
}
function renderMethods(){
 $("#payList").innerHTML=methods.length?methods.map((m,i)=>`<div class="pay-chip">${KP.icon(m.platform)}<div><strong>${KP.meta(m.platform).name}</strong><small>${esc(KP.summary(m))}</small></div><button class="remove" type="button" data-remove="${i}" aria-label="حذف">×</button></div>`).join(""):'<p class="fine">لا وسائل محفوظة بعد.</p>';
 $("#payList").querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>{methods.splice(+b.dataset.remove,1);render()});
}
$("#payAdd").innerHTML=KP.PLATFORMS.map(x=>`<button type="button" class="pay-add" data-add="${x.id}">${KP.icon(x.id)}<span>+ ${x.name}</span></button>`).join("");
const field=(id,label,ph,type="text")=>`<label>${label}<input id="pf${id}" type="${type}" placeholder="${ph}" ${type==="text"?'dir="ltr"':""}></label>`;
$("#payAdd").querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>{
 const id=b.dataset.add;qrData="";let h="";
 if(id==="paypal")h=field("Value","اسم مستخدم PayPal.Me","ahmedali")+`<p class="fine" dir="ltr" id="pfPreview">paypal.me/ahmedali</p>`;
 if(id==="binance")h=`<div class="row"><button type="button" class="btn primary" data-bmode="id">Binance Pay ID دائم</button><button type="button" class="btn" data-bmode="link">رابط دفع (30 يومًا)</button></div>
 <div id="binId">${field("PayId","Binance Pay ID","123456789")}<button type="button" class="btn" id="qrUploadBtn">رفع صورة QR (اختياري)</button><input id="qrInput" type="file" accept="image/*" hidden><div id="qrPreview"></div></div>
 <div id="binLink" hidden>${field("Url","رابط Binance Pay الرسمي","https://s.binance.com/…")}<p class="fine">رابط طلب الدفع ينتهي بعد 30 يومًا، بينما Pay ID دائم.</p></div>`;
 if(id==="stripe")h=field("Value","رابط Stripe Payment Link","https://buy.stripe.com/…");
 if(id==="wise")h=field("Value","Wise Tag أو الرابط","wise.com/pay/me/tag");
 if(id==="revolut")h=field("Value","Revolut Tag أو الرابط","revolut.me/tag");
 if(id==="bank")h=field("Bank","اسم البنك","Arab Bank")+field("Holder","اسم صاحب الحساب","Ahmed Ali")+field("Iban","IBAN","JO94…")+field("Swift","SWIFT (اختياري)","ARABJOAX");
 $("#payForm").innerHTML=`<div class="pay-form"><strong>${KP.meta(id).name}</strong>${h}<button type="button" class="btn primary wide" id="addMethod" style="margin-top:12px">إضافة الوسيلة</button></div>`;
 let bmode="id";
 $("#payForm").querySelectorAll("[data-bmode]").forEach(x=>x.onclick=()=>{bmode=x.dataset.bmode;$("#binId").hidden=bmode!=="id";$("#binLink").hidden=bmode!=="link";$("#payForm").querySelectorAll("[data-bmode]").forEach(y=>y.classList.toggle("primary",y===x))});
 const pv=$("#pfPreview");if(pv)$("#pfValue").oninput=e=>pv.textContent="paypal.me/"+(e.target.value.trim()||"ahmedali");
 const qb=$("#qrUploadBtn");if(qb){qb.onclick=()=>$("#qrInput").click();$("#qrInput").onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{qrData=r.result;$("#qrPreview").innerHTML=`<img class="qr-full" src="${qrData}" alt="Binance QR">`};r.readAsDataURL(f)}}
 $("#addMethod").onclick=()=>{
  const v=id2=>($("#pf"+id2)?.value||"").trim();
  const f=id==="binance"?{mode:bmode,payId:v("PayId"),url:v("Url"),qr:qrData}:id==="bank"?{bankName:v("Bank"),holder:v("Holder"),iban:v("Iban"),swift:v("Swift")}:{value:v("Value")};
  const r=KP.makeMethod(id,f);if(r.error){$("#payError").textContent=r.error;return}
  methods=KP.normalizeMethods([...methods.filter(m=>m.platform!==id),r.method]);$("#payForm").innerHTML="";$("#payError").textContent="";render();KP.toast("أُضيفت وسيلة "+KP.meta(id).name)};
});
["name","username","country","city","bio","goal","raised"].forEach(id=>$("#"+id).addEventListener("input",render));
$("#goalToggle").onclick=()=>{goalOn=!goalOn;render()};
function compress(file,size,q,cb){const img=new Image(),url=URL.createObjectURL(file);img.onload=()=>{const c=document.createElement("canvas");c.width=c.height=size;const x=c.getContext("2d"),s=Math.min(img.width,img.height);x.drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,size,size);URL.revokeObjectURL(url);let out=c.toDataURL("image/webp",q);if(!out.startsWith("data:image/webp"))out=c.toDataURL("image/jpeg",q);cb(out)};img.src=url}
$("#camBtn").onclick=$("#changePhoto").onclick=()=>$("#photoInput").click();
$("#photoInput").onchange=e=>{const f=e.target.files[0];if(!f)return;compress(f,256,.82,out=>{photo=out;render()});compress(f,40,.55,out=>{thumb64=out;if(enabled)render()})};
$("#removePhoto").onclick=()=>{photo="";thumb64="";render()};
function save(showToast=true){
 const username=cleanUser($("#username").value);
 if(username&&users.some(x=>x.email!==u.email&&x.username===username)){KP.toast("اسم المستخدم مستخدم من حساب آخر على هذا الجهاز");return false}
 Object.assign(u,{name:$("#name").value.trim(),username,country:$("#country").value.trim(),city:$("#city").value.trim(),bio:$("#bio").value.trim(),photo,thumb64,methods,goalEnabled:goalOn,goal:Number($("#goal").value)||0,raised:Number($("#raised").value)||0,publicEnabled:enabled,profileDone:true});
 store.set("klear_users",users);
 if(username){const profiles=store.get("klear_public_profiles",{});profiles[username]={...payload(photo),enabled};store.set("klear_public_profiles",profiles)}
 if(showToast)KP.toast("تم حفظ ملفك الشخصي");return true}
$("#saveBtn").onclick=()=>{save();render()};
$("#enableToggle").onclick=()=>{const cs=checks(),missing=cs.find(c=>!c.ok);
 if(!enabled&&missing){KP.toast("أكمل: "+missing.label);document.querySelector(missing.target)?.scrollIntoView({behavior:"smooth",block:"center"});document.querySelector(missing.target)?.focus?.();return}
 enabled=!enabled;save(false);render();KP.toast(enabled?"تم تفعيل رابط التبرع المباشر":"تم إيقاف صفحة التبرع العامة")};
$("#copyLink").onclick=()=>KP.copyText(publicUrl(),"تم نسخ رابط التبرع المباشر");
$("#shareLink").onclick=async()=>{const url=publicUrl(),data={title:"تبرع مباشر عبر Klear",text:"ادعم "+$("#name").value.trim()+" عبر Klear",url};
 if(navigator.share){try{await navigator.share(data);return}catch{}}open("https://wa.me/?text="+encodeURIComponent(data.text+" "+url),"_blank","noopener")};
$("#polishBio").innerHTML=KP.ico('<path d="M12 3l1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7Z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8Z"/>')+"<span>حسّن الصياغة بـ Kora AI</span>";
$("#polishBio").onclick=()=>KP.polishPreview($("#bioPolishBox"),$("#bio").value,
 {max:280,context:"profile",onAccept:text=>{$("#bio").value=text;render()}});
$("#storyBtn").onclick=()=>KP.storyPreview({name:$("#name").value.trim()||"Klear",
 subtitle:"@"+cleanUser($("#username").value)+($("#country").value.trim()?" · "+$("#country").value.trim():""),
 story:$("#bio").value.trim(),goal:goalOn?Number($("#goal").value)||0:0,
 raised:goalOn?Number($("#raised").value)||0:0,url:publicUrl(),photo});
$("#qrBtn").onclick=async()=>{const box=$("#qrBox");box.hidden=!box.hidden;if(box.hidden)return;
 box.innerHTML='<p class="fine">جارٍ إنشاء QR بهوية Klear…</p>';
 const cv=await KP.qrCanvas(publicUrl(),720);
 if(!cv){box.innerHTML='<p class="fine">تعذر تحميل مولّد QR، انسخ الرابط بدلًا من ذلك.</p>';return}
 cv.className="branded-qr";cv.setAttribute("role","img");cv.setAttribute("aria-label","رمز QR لرابط التبرع المباشر");
 box.innerHTML="";box.append(cv);
 const dl=document.createElement("button");dl.type="button";dl.className="btn";dl.textContent="تنزيل QR PNG";
 dl.onclick=()=>KP.downloadQR(publicUrl(),"klear-qr-"+cleanUser($("#username").value)+".png");
 const note=document.createElement("p");note.className="fine";note.textContent="QR بتصحيح خطأ H وشعار Klear في المنتصف ومنطقة هدوء حول الرمز.";
 box.append(dl,note)};
render();
}
