"use strict";
/* Klear production connection. Replace the two placeholders with the project's
   URL and anon/public key only. Never put a service_role key in browser code. */
const SUPABASE_URL = "https://zstuswkvrkceyagjhccl.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpzdHVzd2t2cmtjZXlhZ2poY2NsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg2NzcwMTAsImV4cCI6MjExNDI1MzAxMH0.tBPqIAbEmCPo1i4b7Wr_Fz3GXVFfzeNHbXOjtm2nQCc";
window.KlearDB = (() => {
  const configured = /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(SUPABASE_URL)
    && SUPABASE_ANON_KEY.length > 40 && !SUPABASE_ANON_KEY.includes("[YOUR_");
  let client = null, error = "";
  if (configured) {
    if (window.supabase && typeof window.supabase.createClient === "function") {
      client = window.supabase.createClient(SUPABASE_URL.replace(/\/$/, ""), SUPABASE_ANON_KEY, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
      });
    } else error = "تعذر تحميل مكتبة الاتصال بقاعدة البيانات. تحقق من الاتصال ثم حدّث الصفحة.";
  }
  const setupHTML = `<section class="setup-card" role="status">
    <span class="setup-logo" aria-hidden="true">${window.KP ? KP.LOGO : ""}</span>
    <h2>ربط قاعدة البيانات مطلوب</h2>
    <p>${error || "منصة Klear جاهزة للإنتاج، لكنها تنتظر ربط مشروع Supabase الخاص بها. لا توجد حسابات أو حالات محفوظة على هذا الجهاز."}</p>
    <ol>
      <li>أنشئ مشروعًا في Supabase.</li>
      <li>شغّل ملف <code dir="ltr">supabase_schema.sql</code> من SQL Editor.</li>
      <li>ضع رابط المشروع والمفتاح العام <code dir="ltr">anon</code> في <code dir="ltr">supabase-client.js</code>.</li>
    </ol>
    <p class="fine">لا تضع مفتاح <code dir="ltr">service_role</code> في المتصفح أبدًا.</p>
  </section>`;
  return {
    configured: configured && !!client,
    client,
    setupHTML,
    mountSetup(el) { if (el) { el.innerHTML = setupHTML; el.hidden = false; } }
  };
})();
