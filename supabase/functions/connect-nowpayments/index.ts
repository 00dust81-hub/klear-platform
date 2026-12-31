// Klear connect-nowpayments — owner links their own NOWPayments account.
// API key + IPN secret arrive over HTTPS from the signed-in owner, are
// AES-256-GCM encrypted with KLEAR_ENCRYPTION_KEY (Edge env only) and stored
// in public.payment_provider_secrets (service_role only). They are never
// returned to the browser and never saved in localStorage.
// Deploy: supabase functions deploy connect-nowpayments
// Secrets: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, KLEAR_ENCRYPTION_KEY
//          (base64 of 32 random bytes), optional NOWPAYMENTS_API_BASE.
import {
  cors,
  decryptSecret,
  encryptSecret,
  json,
  nowPaymentsBase,
  requireUser,
} from "../_shared/klear.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);
  const { supabase, user } = await requireUser(req);
  if (!supabase) return json({ error: "server not configured" }, 500);
  if (!user) return json({ error: "sign in required" }, 401);

  let body: any;
  try {
    body = await req.json();
  } catch {
    return json({ error: "invalid json" }, 400);
  }
  const action = String(body?.action ?? "connect");

  if (action === "status") {
    const { data } = await supabase
      .from("payment_provider_secrets")
      .select("owner_id")
      .eq("owner_id", user.id)
      .eq("provider", "nowpayments")
      .maybeSingle();
    return json({ connected: !!data });
  }

  if (action === "disconnect") {
    await supabase.from("payment_provider_secrets")
      .delete().eq("owner_id", user.id).eq("provider", "nowpayments");
    await supabase.from("profiles")
      .update({ nowpayments_connected: false }).eq("id", user.id);
    return json({ connected: false });
  }

  const apiKey = String(body?.api_key ?? "").trim();
  const ipnSecret = String(body?.ipn_secret ?? "").trim();
  if (apiKey.length < 10 || apiKey.length > 300) {
    return json({ error: "invalid api key" }, 422);
  }
  if (ipnSecret.length < 6 || ipnSecret.length > 300) {
    return json({ error: "invalid ipn secret" }, 422);
  }

  // Validate the key against NOWPayments before storing anything.
  try {
    const res = await fetch(`${nowPaymentsBase()}/status`, {
      headers: { "x-api-key": apiKey },
    });
    if (!res.ok) return json({ error: "nowpayments rejected api key" }, 422);
  } catch {
    return json({ error: "could not reach nowpayments" }, 502);
  }

  let apiCipher: string, ipnCipher: string;
  try {
    apiCipher = await encryptSecret(apiKey);
    ipnCipher = await encryptSecret(ipnSecret);
    // Round-trip guard: never store a secret we cannot decrypt later.
    if ((await decryptSecret(apiCipher)) !== apiKey) throw new Error("x");
  } catch {
    return json({ error: "encryption not configured" }, 500);
  }

  const { error } = await supabase.from("payment_provider_secrets").upsert({
    owner_id: user.id,
    provider: "nowpayments",
    api_key_ciphertext: apiCipher,
    ipn_secret_ciphertext: ipnCipher,
    updated_at: new Date().toISOString(),
  }, { onConflict: "owner_id,provider" });
  if (error) return json({ error: error.message }, 500);

  await supabase.from("profiles")
    .update({ nowpayments_connected: true }).eq("id", user.id);
  return json({ connected: true });
});
