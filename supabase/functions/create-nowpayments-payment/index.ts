// Klear create-nowpayments-payment — one NOWPayments invoice per donation,
// created server-side with the case/profile owner's own API key (decrypted
// here only). order_id = "case:<uuid>:<nonce>" or "profile:<uuid>:<nonce>"
// and a row in public.auto_payment_orders maps it back for the IPN webhook.
// Deploy: supabase functions deploy create-nowpayments-payment
// Secrets: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, KLEAR_ENCRYPTION_KEY,
//          KLEAR_PUBLIC_URL (default GitHub Pages), optional
//          KLEAR_IPN_CALLBACK_URL, NOWPAYMENTS_API_BASE.
import {
  adminClient,
  cors,
  decryptSecret,
  json,
  nowPaymentsBase,
} from "../_shared/klear.ts";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);
  const supabase = adminClient();
  if (!supabase) return json({ error: "server not configured" }, 500);

  let body: any;
  try {
    body = await req.json();
  } catch {
    return json({ error: "invalid json" }, 400);
  }
  const caseId = body?.case_id ? String(body.case_id) : null;
  const profileId = body?.profile_id ? String(body.profile_id) : null;
  const amount = Math.round(Number(body?.amount) * 100) / 100;
  if ((caseId === null) === (profileId === null)) {
    return json({ error: "exactly one target required" }, 422);
  }
  if ((caseId && !UUID.test(caseId)) || (profileId && !UUID.test(profileId))) {
    return json({ error: "invalid target" }, 422);
  }
  if (!(amount >= 1 && amount <= 100000)) {
    return json({ error: "invalid amount" }, 422);
  }

  let ownerId = "", username = "", description = "Klear donation";
  if (caseId) {
    const { data: c } = await supabase.from("cases")
      .select("owner_id,title,amount,raised,status").eq("id", caseId)
      .maybeSingle();
    if (!c) return json({ error: "case not found" }, 404);
    if (c.status !== "open") return json({ error: "case is settled" }, 422);
    const remaining = Number(c.amount) - Number(c.raised);
    if (remaining <= 0) return json({ error: "case is settled" }, 422);
    if (amount > remaining + 0.01) {
      return json({ error: "amount exceeds remaining", remaining }, 422);
    }
    ownerId = c.owner_id;
    description = `Klear: ${String(c.title).slice(0, 80)}`;
  } else {
    const { data: p } = await supabase.from("profiles")
      .select("id,username,public_enabled,goal_enabled,goal,raised")
      .eq("id", profileId).maybeSingle();
    if (!p || !p.public_enabled) return json({ error: "profile not found" }, 404);
    if (p.goal_enabled && Number(p.goal) > 0) {
      const remaining = Number(p.goal) - Number(p.raised);
      if (remaining <= 0) return json({ error: "goal reached" }, 422);
      if (amount > remaining + 0.01) {
        return json({ error: "amount exceeds remaining", remaining }, 422);
      }
    }
    ownerId = p.id;
    username = p.username ?? "";
  }

  const { data: secret } = await supabase
    .from("payment_provider_secrets")
    .select("api_key_ciphertext")
    .eq("owner_id", ownerId).eq("provider", "nowpayments").maybeSingle();
  if (!secret) return json({ error: "owner has not connected nowpayments" }, 422);

  let apiKey: string;
  try {
    apiKey = await decryptSecret(secret.api_key_ciphertext);
  } catch {
    return json({ error: "encryption not configured" }, 500);
  }

  const nonce = crypto.randomUUID().replace(/-/g, "").slice(0, 16);
  const orderId = caseId ? `case:${caseId}:${nonce}` : `profile:${profileId}:${nonce}`;
  const { error: orderErr } = await supabase.from("auto_payment_orders")
    .insert({
      provider: "nowpayments",
      external_ref: orderId,
      case_id: caseId,
      profile_id: profileId,
      owner_id: ownerId,
      amount,
      status: "created",
    });
  if (orderErr) return json({ error: orderErr.message }, 500);

  const pub = (Deno.env.get("KLEAR_PUBLIC_URL") ??
    "https://00dust81-hub.github.io/klear-platform").replace(/\/$/, "");
  const successUrl = caseId
    ? `${pub}/index.html?status=paid`
    : `${pub}/u.html?u=${encodeURIComponent(username)}&status=paid`;
  const cancelUrl = caseId
    ? `${pub}/index.html?status=cancelled`
    : `${pub}/u.html?u=${encodeURIComponent(username)}&status=cancelled`;
  const ipnUrl = Deno.env.get("KLEAR_IPN_CALLBACK_URL") ??
    `${Deno.env.get("SUPABASE_URL")}/functions/v1/payment-webhook`;

  let invoice: any;
  try {
    const res = await fetch(`${nowPaymentsBase()}/invoice`, {
      method: "POST",
      headers: { "x-api-key": apiKey, "content-type": "application/json" },
      body: JSON.stringify({
        price_amount: amount,
        price_currency: "usd",
        order_id: orderId,
        order_description: description,
        ipn_callback_url: ipnUrl,
        success_url: successUrl,
        cancel_url: cancelUrl,
      }),
    });
    invoice = await res.json().catch(() => null);
    if (!res.ok || !invoice?.invoice_url) {
      await supabase.from("auto_payment_orders")
        .update({ status: "cancelled" }).eq("external_ref", orderId);
      return json({ error: "nowpayments invoice failed" }, 502);
    }
  } catch {
    await supabase.from("auto_payment_orders")
      .update({ status: "cancelled" }).eq("external_ref", orderId);
    return json({ error: "could not reach nowpayments" }, 502);
  }

  const invoiceUrl = String(invoice.invoice_url);
  try {
    const u = new URL(invoiceUrl);
    if (u.protocol !== "https:" ||
      !["nowpayments.io", "www.nowpayments.io"].includes(u.hostname)) {
      return json({ error: "unexpected invoice url" }, 502);
    }
  } catch {
    return json({ error: "unexpected invoice url" }, 502);
  }
  await supabase.from("auto_payment_orders")
    .update({ invoice_id: String(invoice.id ?? "") })
    .eq("external_ref", orderId);
  return json({ invoice_url: invoiceUrl, order_id: orderId });
});
