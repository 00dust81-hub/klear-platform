// Klear payment-webhook — REFERENCE ONLY. Not deployed by v26.
//
// Purpose: when Stripe Checkout / PayPal Business is linked later, verify the
// gateway webhook signature on the server and record the donation as
// confirmed_auto via public.apply_auto_donation (see supabase_schema.sql v25
// section; run that SQL once before deploying this function).
//
// Required Supabase Edge Function secrets (server-side only, never in browser):
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
//   STRIPE_WEBHOOK_SECRET                 (for Stripe events)
//   PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET, PAYPAL_WEBHOOK_ID,
//   PAYPAL_API_BASE (optional, default https://api-m.paypal.com;
//                    sandbox: https://api-m.sandbox.paypal.com)
//   NOWPAYMENTS_IPN_SECRET                (for NOWPayments IPN events)
//   BINANCE_PAY_API_KEY, BINANCE_PAY_API_SECRET
//                                         (to fetch Binance cert public key)
//   BINANCE_PAY_PUBLIC_KEY_PEM (optional override, skips cert fetch)
//
// Checkout must carry metadata: { case_id } or { profile_id }.
// Stripe: session.metadata.case_id / profile_id, amount_total (cents).
// PayPal: purchase_units[0].custom_id = JSON {"case_id":"..."} or
//         {"profile_id":"..."}; capture amount.value.
// NOWPayments: order_id = "case:<uuid>" / "profile:<uuid>" (or a row in
//         public.auto_payment_orders); price_amount is the USD amount.
// Binance Pay Merchant: merchantTradeNo must match a row in
//         public.auto_payment_orders (inserted when the order is created
//         server-side); totalFee in USDT/USD is credited.
//
// Deploy later with: supabase functions deploy payment-webhook --no-verify-jwt
// (gateway webhooks carry no Supabase JWT; signature checks below are the gate.)

import { createClient } from "jsr:@supabase/supabase-js@2";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(message),
  );
  return [...new Uint8Array(sig)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// Stripe-Signature: t=<unix>,v1=<hex hmac of "<t>.<raw body>">
async function verifyStripe(raw: string, header: string | null): Promise<boolean> {
  const secret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
  if (!secret || !header) return false;
  const parts = Object.fromEntries(
    header.split(",").map((p) => p.split("=", 2) as [string, string]),
  );
  const t = Number(parts.t);
  if (!t || Math.abs(Date.now() / 1000 - t) > 300) return false;
  const expected = await hmacSha256Hex(secret, `${parts.t}.${raw}`);
  return timingSafeEqual(expected, parts.v1 ?? "");
}

// PayPal: verify via the official verify-webhook-signature API.
async function verifyPayPal(
  req: Request,
  event: unknown,
): Promise<boolean> {
  const id = Deno.env.get("PAYPAL_CLIENT_ID");
  const secret = Deno.env.get("PAYPAL_CLIENT_SECRET");
  const webhookId = Deno.env.get("PAYPAL_WEBHOOK_ID");
  if (!id || !secret || !webhookId) return false;
  const base = Deno.env.get("PAYPAL_API_BASE") ?? "https://api-m.paypal.com";
  const tokenRes = await fetch(`${base}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      authorization: "Basic " + btoa(`${id}:${secret}`),
      "content-type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  if (!tokenRes.ok) return false;
  const { access_token } = await tokenRes.json();
  const res = await fetch(`${base}/v1/notifications/verify-webhook-signature`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${access_token}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      auth_algo: req.headers.get("paypal-auth-algo"),
      cert_url: req.headers.get("paypal-cert-url"),
      transmission_id: req.headers.get("paypal-transmission-id"),
      transmission_sig: req.headers.get("paypal-transmission-sig"),
      transmission_time: req.headers.get("paypal-transmission-time"),
      webhook_id: webhookId,
      webhook_event: event,
    }),
  });
  if (!res.ok) return false;
  const data = await res.json();
  return data.verification_status === "SUCCESS";
}


// ---- NOWPayments IPN: HMAC-SHA512 over recursively key-sorted JSON ----
function sortDeep(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(sortDeep);
  if (v && typeof v === "object") {
    return Object.fromEntries(
      Object.entries(v as Record<string, unknown>)
        .sort(([a], [b]) => (a < b ? -1 : 1))
        .map(([k, val]) => [k, sortDeep(val)]),
    );
  }
  return v;
}

async function hmacHex(
  algo: string,
  secret: string,
  message: string,
): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: algo },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(message),
  );
  return [...new Uint8Array(sig)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function verifyNowPayments(
  event: unknown,
  header: string | null,
): Promise<boolean> {
  const secret = Deno.env.get("NOWPAYMENTS_IPN_SECRET");
  if (!secret || !header) return false;
  const expected = await hmacHex(
    "SHA-512",
    secret,
    JSON.stringify(sortDeep(event)),
  );
  return timingSafeEqual(expected, header.trim().toLowerCase());
}

function parseTargetRef(ref: string): { caseId: string | null; profileId: string | null } {
  try {
    const md = JSON.parse(ref || "{}");
    if (md.case_id || md.profile_id) {
      return { caseId: md.case_id || null, profileId: md.profile_id || null };
    }
  } catch { /* fall through */ }
  if (ref.startsWith("case:")) return { caseId: ref.slice(5), profileId: null };
  if (ref.startsWith("profile:")) return { caseId: null, profileId: ref.slice(8) };
  return { caseId: null, profileId: null };
}

function parseNowPayments(event: any): Target | null {
  if (event?.payment_status !== "finished") return null;
  const t = parseTargetRef(String(event.order_id ?? ""));
  return {
    ...t,
    amount: Number(event.price_amount),
    platform: "nowpayments",
    txId: `nowpayments_${String(event.payment_id || "")}`,
    orderRef: String(event.order_id ?? ""),
  };
}

// ---- Binance Pay Merchant: RSA-SHA256 over "ts\nnonce\nbody\n" ----
const binanceCertCache = new Map<string, string>();

async function binancePublicKey(certSerial: string): Promise<string | null> {
  const override = Deno.env.get("BINANCE_PAY_PUBLIC_KEY_PEM");
  if (override) return override;
  const cached = binanceCertCache.get(certSerial);
  if (cached) return cached;
  const apiKey = Deno.env.get("BINANCE_PAY_API_KEY");
  const apiSecret = Deno.env.get("BINANCE_PAY_API_SECRET");
  if (!apiKey || !apiSecret) return null;
  const ts = String(Date.now());
  const nonce = crypto.randomUUID().replace(/-/g, "");
  const body = "{}";
  const signature = (
    await hmacHex("SHA-512", apiSecret, `${ts}\n${nonce}\n${body}\n`)
  ).toUpperCase();
  const res = await fetch(
    "https://bpay.binanceapi.com/binancepay/openapi/certificates",
    {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "BinancePay-Timestamp": ts,
        "BinancePay-Nonce": nonce,
        "BinancePay-Certificate-SN": apiKey,
        "BinancePay-Signature": signature,
      },
      body,
    },
  );
  if (!res.ok) return null;
  const data = await res.json();
  const certs = Array.isArray(data?.data) ? data.data : [];
  for (const c of certs) {
    if (c?.certSerial && c?.certPublic) {
      binanceCertCache.set(String(c.certSerial), String(c.certPublic));
    }
  }
  return binanceCertCache.get(certSerial) ?? null;
}

async function verifyBinance(req: Request, raw: string): Promise<boolean> {
  const ts = req.headers.get("binancepay-timestamp");
  const nonce = req.headers.get("binancepay-nonce");
  const signature = req.headers.get("binancepay-signature");
  const certSerial = req.headers.get("binancepay-certificate-sn") ?? "";
  if (!ts || !nonce || !signature) return false;
  if (Math.abs(Date.now() - Number(ts)) > 5 * 60 * 1000) return false;
  const pem = await binancePublicKey(certSerial);
  if (!pem) return false;
  try {
    const der = Uint8Array.from(
      atob(pem.replace(/-----[^-]+-----/g, "").replace(/\s/g, "")),
      (c) => c.charCodeAt(0),
    );
    const key = await crypto.subtle.importKey(
      "spki",
      der,
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
      false,
      ["verify"],
    );
    const sig = Uint8Array.from(atob(signature), (c) => c.charCodeAt(0));
    return await crypto.subtle.verify(
      "RSASSA-PKCS1-v1_5",
      key,
      sig,
      new TextEncoder().encode(`${ts}\n${nonce}\n${raw}\n`),
    );
  } catch {
    return false;
  }
}

function parseBinance(event: any): Target | null {
  if (event?.bizType !== "PAY" || event?.bizStatus !== "PAY_SUCCESS") {
    return null;
  }
  let data: any = {};
  try {
    data = typeof event.data === "string" ? JSON.parse(event.data) : event.data ?? {};
  } catch {
    return null;
  }
  if (!["USDT", "USD", "BUSD"].includes(String(data.currency || "USDT"))) {
    return null;
  }
  return {
    caseId: null,
    profileId: null,
    amount: Number(data.totalFee),
    platform: "binance-merchant",
    txId: `binance_${String(data.transactionId || event.bizId || "")}`,
    orderRef: String(data.merchantTradeNo ?? ""),
  };
}

type Target = { caseId: string | null; profileId: string | null; amount: number; platform: string; txId: string; orderRef?: string };

function parseStripe(event: any): Target | null {
  if (event?.type !== "checkout.session.completed") return null;
  const s = event.data?.object ?? {};
  if (s.payment_status && s.payment_status !== "paid") return null;
  const md = s.metadata ?? {};
  return {
    caseId: md.case_id || null,
    profileId: md.profile_id || null,
    amount: Number(s.amount_total) / 100,
    platform: "stripe",
    txId: `stripe_${String(s.payment_intent || s.id || "")}`,
  };
}

function parsePayPal(event: any): Target | null {
  if (event?.event_type !== "PAYMENT.CAPTURE.COMPLETED") return null;
  const r = event.resource ?? {};
  let md: Record<string, string> = {};
  const custom = String(r.custom_id ?? "");
  try {
    md = JSON.parse(custom || "{}");
  } catch {
    if (custom.startsWith("case:")) md = { case_id: custom.slice(5) };
    else if (custom.startsWith("profile:")) md = { profile_id: custom.slice(8) };
  }
  return {
    caseId: md.case_id || null,
    profileId: md.profile_id || null,
    amount: Number(r.amount?.value),
    platform: "paypal",
    txId: `paypal_${String(r.id || "")}`,
  };
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);
  const raw = await req.text();
  let event: any;
  try {
    event = JSON.parse(raw);
  } catch {
    return json({ error: "invalid json" }, 400);
  }

  const provider = req.headers.get("stripe-signature")
    ? "stripe"
    : req.headers.get("x-nowpayments-sig")
    ? "nowpayments"
    : req.headers.get("binancepay-signature")
    ? "binance-merchant"
    : "paypal";
  const verified = provider === "stripe"
    ? await verifyStripe(raw, req.headers.get("stripe-signature"))
    : provider === "nowpayments"
    ? await verifyNowPayments(event, req.headers.get("x-nowpayments-sig"))
    : provider === "binance-merchant"
    ? await verifyBinance(req, raw)
    : await verifyPayPal(req, event);
  if (!verified) return json({ error: "invalid signature" }, 401);

  const target = provider === "stripe"
    ? parseStripe(event)
    : provider === "nowpayments"
    ? parseNowPayments(event)
    : provider === "binance-merchant"
    ? parseBinance(event)
    : parsePayPal(event);
  if (!target) {
    // Binance expects an explicit SUCCESS acknowledgement for every event.
    return provider === "binance-merchant"
      ? json({ returnCode: "SUCCESS", returnMessage: null })
      : json({ received: true, ignored: true });
  }
  if (!(target.amount > 0) || target.txId.length < 6) {
    return json({ error: "missing amount or tx id" }, 422);
  }

  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !serviceKey) return json({ error: "server not configured" }, 500);
  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false },
  });

  // Resolve target from the server-side order mapping when the gateway
  // reference does not carry case/profile directly (Binance merchantTradeNo).
  if (!target.caseId && !target.profileId && target.orderRef) {
    const { data: order } = await supabase
      .from("auto_payment_orders")
      .select("case_id, profile_id, amount")
      .eq("external_ref", target.orderRef)
      .maybeSingle();
    if (order) {
      target.caseId = order.case_id;
      target.profileId = order.profile_id;
      if (Number(order.amount) > 0) target.amount = Number(order.amount);
    }
  }
  if (!target.caseId && !target.profileId) {
    return json({ error: "missing target" }, 422);
  }

  // Atomic + idempotent (unique tx_id): inserts confirmed_auto, raises
  // `raised`, settles the case at 100%. See supabase_schema.sql v25.
  const { error } = await supabase.rpc("apply_auto_donation", {
    p_case_id: target.caseId,
    p_profile_id: target.profileId,
    p_amount: target.amount,
    p_platform: target.platform,
    p_tx_id: target.txId,
  });
  if (error) return json({ error: error.message }, 500);
  if (target.orderRef) {
    await supabase.from("auto_payment_orders")
      .update({ status: "paid" }).eq("external_ref", target.orderRef);
  }
  return provider === "binance-merchant"
    ? json({ returnCode: "SUCCESS", returnMessage: null })
    : json({ received: true });
});
