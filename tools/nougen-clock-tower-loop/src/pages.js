// Minimal server-rendered pages. Previews are watermarked low-res files made on Phoebus/Blade;
// the original is never reachable from these pages before payment.
import { escapeHtml as e } from "./util.js";

const shell = (title, inner, status = 200) => new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>${e(title)}</title><style>
body{font:16px/1.5 system-ui,sans-serif;margin:0;background:#111;color:#eee}main{max-width:960px;margin:auto;padding:24px}
h1{font-weight:600;font-size:22px}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px}
img{width:100%;border-radius:6px;display:block}button,.btn{background:#eee;color:#111;border:0;border-radius:6px;padding:12px 20px;font-size:16px;cursor:pointer;text-decoration:none;display:inline-block}
.note{color:#aaa;font-size:14px}</style></head><body><main>${inner}</main></body></html>`,
  { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "referrer-policy": "no-referrer",
    "content-security-policy": "default-src 'none'; img-src https:; style-src 'unsafe-inline'; form-action 'self' https://checkout.stripe.com" } });

const money = ({ cents, currency }) => new Intl.NumberFormat("en-US", { style: "currency", currency }).format(cents / 100);

export function gallery({ gid, token, clientRef, count, paid, price }) {
  const imgs = Array.from({ length: count }, (_, i) =>
    `<img loading="lazy" alt="Preview ${i + 1}" src="/g/${gid}/${token}/p/${i + 1}">`).join("");
  const action = paid
    ? `<p>Paid. Use the download link from your receipt page, or ask for a fresh one.</p>`
    : price
      ? `<form method="post" action="/g/${gid}/${token}/checkout"><button>Get all ${count} photos, ${e(money(price))}</button></form>`
      : `<p class="note">Checkout opens soon.</p>`;
  return shell("Your Clock Tower portraits", `<h1>${e(clientRef)}, your Clock Tower portraits</h1>
<p class="note">Previews are watermarked and low resolution. Full files download after payment.</p>
<div class="grid">${imgs}</div><p>${action}</p>
<p class="note">Every photo here is a real capture, edited by hand-set adjustments only, never used for AI training.</p>`);
}

export function paid({ grant, count }) {
  const links = Array.from({ length: count }, (_, i) => `<li><a class="btn" href="/d/${grant}/${i + 1}">Download photo ${i + 1}</a></li>`).join("");
  return shell("Your photos", `<h1>Thank you. Your photos are ready.</h1><ul style="list-style:none;padding:0;display:grid;gap:8px">${links}</ul>
<p class="note">Bookmark this page. The link works for 7 days; after that, ask and you'll get a fresh one.</p>`);
}

export function message(title, text, status = 200) {
  return shell(title, `<h1>${e(title)}</h1><p>${e(text)}</p>`, status);
}
