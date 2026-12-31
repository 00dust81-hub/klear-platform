// Klear shared Edge helpers — server only. Secrets come from Supabase
// Edge Function environment variables, never from browser code.
import { createClient } from "jsr:@supabase/supabase-js@2";

export const cors = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers":
    "authorization, x-client-info, apikey, content-type",
  "access-control-allow-methods": "POST, OPTIONS",
};

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "content-type": "application/json" },
  });

export function adminClient() {
  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

export async function requireUser(req: Request) {
  const supabase = adminClient();
  if (!supabase) return { supabase: null, user: null };
  const auth = req.headers.get("authorization") ?? "";
  const token = auth.replace(/^Bearer\s+/i, "");
  if (!token) return { supabase, user: null };
  const { data } = await supabase.auth.getUser(token);
  return { supabase, user: data?.user ?? null };
}

const b64 = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes));
const unb64 = (s: string) =>
  Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function encryptionKey(): Promise<CryptoKey> {
  const raw = Deno.env.get("KLEAR_ENCRYPTION_KEY") ?? "";
  let bytes: Uint8Array;
  try {
    bytes = unb64(raw);
  } catch {
    throw new Error("KLEAR_ENCRYPTION_KEY must be base64 of 32 bytes");
  }
  if (bytes.length !== 32) {
    throw new Error("KLEAR_ENCRYPTION_KEY must be base64 of 32 bytes");
  }
  return crypto.subtle.importKey("raw", bytes, "AES-GCM", false, [
    "encrypt",
    "decrypt",
  ]);
}

// AES-256-GCM. Stored format: base64(iv).base64(ciphertext)
export async function encryptSecret(plain: string): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    await encryptionKey(),
    new TextEncoder().encode(plain),
  );
  return `${b64(iv)}.${b64(new Uint8Array(ct))}`;
}

export async function decryptSecret(stored: string): Promise<string> {
  const [ivB64, ctB64] = String(stored || "").split(".");
  if (!ivB64 || !ctB64) throw new Error("invalid stored secret");
  const pt = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: unb64(ivB64) },
    await encryptionKey(),
    unb64(ctB64),
  );
  return new TextDecoder().decode(pt);
}

export function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function sortDeep(v: unknown): unknown {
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

export async function hmacHex(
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

export const nowPaymentsBase = () =>
  (Deno.env.get("NOWPAYMENTS_API_BASE") ?? "https://api.nowpayments.io/v1")
    .replace(/\/$/, "");
