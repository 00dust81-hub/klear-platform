// Kora AI — Klear internal verification assistant.
// DeepSeek key stays in Supabase Edge Function secrets (DEEPSEEK_API_KEY).
// Data access uses the caller's JWT, so Row Level Security decides visibility.
// This function does NOT browse the external web.
import { createClient } from "jsr:@supabase/supabase-js@2";

const cors = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "authorization, x-client-info, apikey, content-type",
  "access-control-allow-methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "content-type": "application/json; charset=utf-8" },
  });

const MAX_MESSAGE = 2000;
const MAX_HISTORY = 8;
const RATE_LIMIT = 20;
const RATE_WINDOW_MS = 60_000;
const hits = new Map<string, number[]>();

function rateLimited(userId: string) {
  const now = Date.now();
  const recent = (hits.get(userId) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  recent.push(now);
  hits.set(userId, recent);
  return recent.length > RATE_LIMIT;
}

const clean = (v: unknown, max = 1000) => String(v ?? "").trim().slice(0, max);
const isUuid = (v: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v);

function methodPlatforms(methods: unknown): string[] {
  if (!Array.isArray(methods)) return [];
  return [...new Set(methods.map((m: any) => clean(m?.platform, 40)).filter(Boolean))];
}

async function buildInternalContext(sb: any, userId: string, caseId: string, message: string) {
  let target: any = null;
  if (caseId && isUuid(caseId)) {
    const { data } = await sb.from("cases")
      .select("id,owner_id,owner_name,country,city,title,story,amount,raised,currency,verified,zakat,ramadan_category,due_date,methods,status,thank_you_note,settlement_receipt_url,likes_count,dwell_reads,created_at")
      .eq("id", caseId).maybeSingle();
    target = data;
  }
  if (!target) {
    // Search only inside Klear cases by a few meaningful words from the question.
    const words = message.split(/\s+/).map((w) => w.replace(/[^\p{L}\p{N}]/gu, ""))
      .filter((w) => w.length >= 3).slice(0, 4);
    for (const word of words) {
      const { data } = await sb.from("cases")
        .select("id,owner_id,owner_name,country,city,title,story,amount,raised,currency,verified,zakat,ramadan_category,due_date,methods,status,thank_you_note,settlement_receipt_url,likes_count,dwell_reads,created_at")
        .or(`title.ilike.%${word}%,owner_name.ilike.%${word}%`)
        .order("created_at", { ascending: false }).limit(1);
      if (data?.[0]) { target = data[0]; break; }
    }
  }

  const { data: me } = await sb.from("profiles")
    .select("id,username,name,country,city,verified,public_enabled,goal,raised,methods,role,created_at")
    .eq("id", userId).maybeSingle();

  if (!target) {
    const { data: recent } = await sb.from("cases")
      .select("title,owner_name,amount,raised,verified,status,created_at")
      .order("created_at", { ascending: false }).limit(10);
    return {
      scope: "klear_internal_only",
      web_search_available: false,
      current_user: me ? {
        username: me.username, name: me.name, country: me.country, city: me.city,
        verified: me.verified, public_enabled: me.public_enabled,
        goal: me.goal, raised: me.raised, role: me.role, created_at: me.created_at,
        payment_platforms: methodPlatforms(me.methods),
      } : null,
      recent_cases: recent ?? [],
      note: "لم تُحدد حالة بعينها؛ هذه أحدث حالات Klear الظاهرة للمستخدم.",
    };
  }

  const [ownerRes, ownerCasesRes, commentsRes, likesRes, donationsRes, reportsRes] =
    await Promise.all([
      sb.from("profiles")
        .select("id,username,name,country,city,bio,phone_public,goal,raised,public_enabled,verified,methods,created_at")
        .eq("id", target.owner_id).maybeSingle(),
      sb.from("cases")
        .select("id,title,amount,raised,verified,status,created_at,settlement_receipt_url")
        .eq("owner_id", target.owner_id).order("created_at", { ascending: false }).limit(20),
      sb.from("case_comments")
        .select("author_name,body,created_at").eq("case_id", target.id)
        .order("created_at", { ascending: false }).limit(10),
      sb.from("case_likes").select("user_id", { count: "exact", head: true }).eq("case_id", target.id),
      sb.from("donations")
        .select("amount,platform,status,receipt_url,tx_id,created_at").eq("case_id", target.id)
        .order("created_at", { ascending: false }).limit(50),
      // RLS: only admins can read reports; others get an empty/error result.
      sb.from("reports").select("reason,created_at")
        .eq("target_type", "case").eq("target_id", target.id).limit(20),
    ]);

  const ownerCases = ownerCasesRes.data ?? [];
  const donations = donationsRes.data ?? [];
  const reports = reportsRes.data ?? [];
  const similar = ownerCases.filter((c: any) =>
    c.id !== target.id && clean(c.title).toLowerCase() === clean(target.title).toLowerCase());
  const confirmed = donations.filter((d: any) => ["confirmed", "confirmed_auto"].includes(d.status));
  const signals = {
    case_verified_by_admin: !!target.verified,
    owner_verified: !!ownerRes.data?.verified,
    owner_profile_visible: !!ownerRes.data,
    owner_account_created_at: ownerRes.data?.created_at ?? null,
    owner_total_cases_visible: ownerCases.length,
    owner_settled_cases_visible: ownerCases.filter((c: any) => c.status === "settled").length,
    duplicate_title_cases_by_owner: similar.length,
    payment_platforms: methodPlatforms(target.methods),
    payment_methods_count: Array.isArray(target.methods) ? target.methods.length : 0,
    settlement_receipt_present: !!target.settlement_receipt_url,
    donation_receipts_present: donations.filter((d: any) => !!d.receipt_url).length,
    donation_tx_ids_present: donations.filter((d: any) => !!d.tx_id).length,
    confirmed_donations_visible: confirmed.length,
    confirmed_amount_visible: confirmed.reduce((s: number, d: any) => s + Number(d.amount || 0), 0),
    comments_visible: (commentsRes.data ?? []).length,
    likes_count: likesRes.count ?? target.likes_count ?? 0,
    reports_visible_to_caller: reports.length,
    progress_percent: Number(target.amount) > 0
      ? Math.min(100, Math.round(Number(target.raised || 0) / Number(target.amount) * 100)) : 0,
  };

  return {
    scope: "klear_internal_only",
    web_search_available: false,
    case: {
      id: target.id, title: target.title, story: clean(target.story, 2000),
      owner_name: target.owner_name, country: target.country, city: target.city,
      amount: target.amount, raised: target.raised, currency: target.currency,
      verified: target.verified, zakat: target.zakat, due_date: target.due_date,
      status: target.status, created_at: target.created_at,
      thank_you_note_present: !!target.thank_you_note,
      dwell_reads: target.dwell_reads,
    },
    owner_profile_public_fields: ownerRes.data ? {
      username: ownerRes.data.username, name: ownerRes.data.name,
      country: ownerRes.data.country, city: ownerRes.data.city,
      bio: clean(ownerRes.data.bio, 500), verified: ownerRes.data.verified,
      public_enabled: ownerRes.data.public_enabled, goal: ownerRes.data.goal,
      raised: ownerRes.data.raised, created_at: ownerRes.data.created_at,
      payment_platforms: methodPlatforms(ownerRes.data.methods),
    } : null,
    owner_cases_visible: ownerCases.map((c: any) => ({
      title: c.title, amount: c.amount, raised: c.raised, verified: c.verified,
      status: c.status, created_at: c.created_at,
      settlement_receipt_present: !!c.settlement_receipt_url,
    })),
    recent_comments: (commentsRes.data ?? []).map((c: any) => ({
      author_name: c.author_name, body: clean(c.body, 300), created_at: c.created_at,
    })),
    donations_visible_summary: donations.map((d: any) => ({
      amount: d.amount, platform: d.platform, status: d.status, created_at: d.created_at,
      receipt_present: !!d.receipt_url, tx_id_present: !!d.tx_id,
    })),
    reports_visible_to_caller: reports.map((r: any) => ({
      reason: clean(r.reason, 300), created_at: r.created_at,
    })),
    deterministic_signals: signals,
    privacy_note: "روابط الدفع وأرقام الحسابات والهاتف وروابط المستندات محجوبة؛ يظهر وجودها فقط.",
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  const auth = req.headers.get("authorization") ?? "";
  const token = auth.replace(/^Bearer\s+/i, "");
  if (!token) return json({ error: "unauthorized", message: "سجّل الدخول أولًا." }, 401);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!supabaseUrl || !anonKey) return json({ error: "server_not_configured" }, 503);

  const sb = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false },
  });
  const { data: userData, error: userError } = await sb.auth.getUser(token);
  const user = userData?.user;
  if (userError || !user) return json({ error: "unauthorized", message: "انتهت الجلسة، سجّل الدخول مجددًا." }, 401);
  if (rateLimited(user.id)) {
    return json({ error: "rate_limited", message: "طلبات كثيرة بسرعة؛ انتظر دقيقة ثم حاول مجددًا." }, 429);
  }

  let body: any;
  try { body = await req.json(); } catch { return json({ error: "bad_json" }, 400); }
  const message = clean(body?.message, MAX_MESSAGE);
  if (!message) return json({ error: "empty_message", message: "اكتب سؤالك أولًا." }, 400);
  const caseId = clean(body?.case_id, 80);
  const mode = ["chat", "verify", "account", "documents"].includes(body?.mode) ? body.mode : "chat";
  const history = Array.isArray(body?.history)
    ? body.history.slice(-MAX_HISTORY).map((h: any) => ({
        role: h?.role === "assistant" ? "assistant" : "user",
        content: clean(h?.content, 1000),
      })).filter((h: any) => h.content)
    : [];

  const apiKey = Deno.env.get("DEEPSEEK_API_KEY");
  if (!apiKey) {
    return json({
      error: "deepseek_not_configured",
      message: "Kora الحقيقي غير مفعّل بعد على الخادم.",
    }, 503);
  }

  const context = await buildInternalContext(sb, user.id, caseId, message);
  const system = [
    "أنت Kora AI، مساعد التحقق والتوجيه داخل منصة Klear لسداد الديون والتكافل المباشر.",
    "أجب بالعربية الواضحة والمختصرة، بنبرة هادئة ومحترمة.",
    "اعتمد فقط على سياق Klear الداخلي المرفق. لا تدّعِ أنك بحثت في الإنترنت أو اطلعت على مستندات خارج السياق؛ البحث الخارجي غير متاح في هذه الوظيفة ويحتاج مزود بحث منفصل.",
    "عند طلب التحقق أو فحص حساب أو مستندات، رتّب الرد: تقييم مصداقية نوعي (منخفض/متوسط/مرتفع مع سبب)، الأدلة الداخلية، المخاطر أو التناقضات، المستندات/المعلومات الناقصة، أسئلة يجب طرحها، وتوصية عملية حذرة.",
    "لا تصدر حكمًا قاطعًا بالصدق أو الاحتيال، ولا تطلب كلمات مرور أو رموز تحقق أو بيانات بطاقة. نبّه أن التقييم مساعد ولا يغني عن تحقق الإدارة أو الجهات الرسمية.",
    "لا تكشف بيانات دفع أو هاتف أو روابط مستندات؛ السياق يحجبها عمدًا.",
    `وضع الطلب: ${mode}.`,
    `سياق Klear الداخلي (JSON): ${JSON.stringify(context).slice(0, 14000)}`,
  ].join("\n");

  const model = Deno.env.get("DEEPSEEK_MODEL") || "deepseek-v4-flash";
  let upstream: Response;
  try {
    upstream = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: system },
          ...history,
          { role: "user", content: message },
        ],
        temperature: 0.3,
        max_tokens: 900,
        stream: false,
      }),
    });
  } catch {
    return json({ error: "deepseek_unreachable", message: "تعذر الوصول إلى DeepSeek حاليًا." }, 502);
  }

  if (!upstream.ok) {
    return json({
      error: "deepseek_error",
      status: upstream.status,
      message: "تعذر إكمال رد Kora حاليًا؛ تحقق من رصيد/مفتاح DeepSeek على الخادم.",
    }, 502);
  }
  const data = await upstream.json().catch(() => null);
  const reply = clean(data?.choices?.[0]?.message?.content, 6000);
  if (!reply) return json({ error: "empty_reply", message: "وصل رد فارغ من Kora." }, 502);

  return json({
    reply,
    provider: "deepseek",
    model,
    scope: "klear_internal_only",
    web_search_available: false,
  });
});
