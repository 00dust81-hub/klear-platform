// Klear payment-webhook — REFERENCE ONLY. Not deployed by v25.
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
//
// Checkout must carry metadata: { case_id } or { profile_id }.
// Stripe: session.metadata.case_id / profile_id, amount_total (cents).
// PayPal: purchase_units[0].custom_id = JSON {"case_id":"..."} or
//         {"profile_id":"..."}; capture amount.value.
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

type Target = { caseId: string | null; profileId: string | null; amount: number; platform: string; txId: string };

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

  const isStripe = Boolean(req.headers.get("stripe-signature"));
  const verified = isStripe
    ? await verifyStripe(raw, req.headers.get("stripe-signature"))
    : await verifyPayPal(req, event);
  if (!verified) return json({ error: "invalid signature" }, 401);

  const target = isStripe ? parseStripe(event) : parsePayPal(event);
  if (!target) return json({ received: true, ignored: true });
  if (
    (!target.caseId && !target.profileId) ||
    !(target.amount > 0) ||
    target.txId.length < 6
  ) {
    return json({ error: "missing target, amount or tx id" }, 422);
  }

  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !serviceKey) return json({ error: "server not configured" }, 500);
  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false },
  });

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
  return json({ received: true });
});
