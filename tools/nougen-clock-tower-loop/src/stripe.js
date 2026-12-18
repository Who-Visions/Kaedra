// Stripe Checkout with one switch: STRIPE_MODE = "test" (default) or "live". Dave flips it himself.
// Keys are read by name only: STRIPE_SECRET_KEY_TEST / _LIVE and STRIPE_WEBHOOK_SECRET_TEST / _LIVE.
// A key, session or event from the other mode is refused, so test and live money never cross.
import { hex, hmac, safeEqual, HttpError } from "./util.js";

const API = "https://api.stripe.com/v1";

export function stripeMode(env) {
  return env.STRIPE_MODE === "live" ? "live" : "test";
}

export function secretKey(env) {
  const mode = stripeMode(env);
  const k = env[`STRIPE_SECRET_KEY_${mode.toUpperCase()}`];
  if (!k) throw new HttpError(503, `payments not configured for ${mode} mode`);
  if (!k.startsWith(`sk_${mode}_`) && !k.startsWith(`rk_${mode}_`))
    throw new HttpError(503, `refusing a key that isn't a ${mode} key while STRIPE_MODE is ${mode}`);
  return k;
}

function form(obj, prefix = "", out = new URLSearchParams()) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}[${k}]` : k;
    if (v !== null && typeof v === "object") form(v, key, out);
    else if (v !== undefined) out.append(key, String(v));
  }
  return out;
}

export async function createCheckout({ env, fetchImpl, galleryId, label, amountCents, currency, successUrl, cancelUrl, idempotencyKey }) {
  const res = await fetchImpl(`${API}/checkout/sessions`, {
    method: "POST",
    headers: { authorization: `Bearer ${secretKey(env)}`, "content-type": "application/x-www-form-urlencoded", "idempotency-key": idempotencyKey },
    body: form({
      mode: "payment",
      client_reference_id: galleryId,
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: { gallery_id: galleryId },
      line_items: { 0: { quantity: 1, price_data: { currency, unit_amount: amountCents, product_data: { name: label } } } },
    }).toString(),
  });
  const body = await res.json();
  if (!res.ok) throw new HttpError(502, `stripe: ${body?.error?.message ?? res.status}`);
  if (Boolean(body.livemode) !== (stripeMode(env) === "live")) throw new HttpError(503, "stripe returned a session from the other mode");
  return body;
}

export async function retrieveCheckout({ env, fetchImpl, id }) {
  const res = await fetchImpl(`${API}/checkout/sessions/${encodeURIComponent(id)}`, {
    headers: { authorization: `Bearer ${secretKey(env)}` },
  });
  if (!res.ok) throw new HttpError(502, `stripe retrieve ${res.status}`);
  return res.json();
}

// Stripe-Signature: t=<unix>,v1=<hex hmac of "t.payload">. Tolerance 5 minutes.
export async function verifyWebhook({ env, payload, header, nowMs }) {
  const mode = stripeMode(env);
  const secret = env[`STRIPE_WEBHOOK_SECRET_${mode.toUpperCase()}`];
  if (!secret) throw new HttpError(503, "webhook secret not configured");
  const parts = Object.groupBy((header ?? "").split(",").map((p) => p.split("=", 2)), ([k]) => k);
  const t = parts.t?.[0]?.[1];
  const sigs = (parts.v1 ?? []).map(([, v]) => v);
  if (!t || !sigs.length) throw new HttpError(400, "bad signature header");
  if (Math.abs(nowMs / 1000 - Number(t)) > 300) throw new HttpError(400, "signature too old");
  const expected = hex(await hmac(secret, `${t}.${payload}`));
  if (!sigs.some((s) => safeEqual(s, expected))) throw new HttpError(400, "signature mismatch");
  const event = JSON.parse(payload);
  if (Boolean(event.livemode) !== (mode === "live")) throw new HttpError(400, `event from the other mode refused (STRIPE_MODE is ${mode})`);
  return event;
}
