// Rain — PayFast direct checkout for Open Edition / Limited Edition tiers.
// Collector tier never calls this — see enquiry.js.
import { PAYFAST_MERCHANT_ID, PAYFAST_MERCHANT_KEY, PAYFAST_URL } from './config.js';
import { isSupabaseConfigured, safeInsert } from './supabase-client.js';

// TODO confirm with Rain: live PayFast credentials + signature generation should move
// server-side (Netlify function) before launch — client-side params are fine for sandbox only.
async function startCheckout({ artwork, edition, buyer }) {
  const order = {
    artwork_id: artwork.id,
    artwork_title: artwork.title,
    edition_substrate: edition.substrate,
    edition_size: edition.size,
    amount: edition.price,
    buyer_name: buyer.name,
    buyer_email: buyer.email,
    status: 'pending',
  };

  let orderId = `local-${Date.now()}`;
  if (isSupabaseConfigured()) {
    const { data, error } = await safeInsert('orders', order);
    if (!error && data?.[0]?.id) orderId = data[0].id;
  }

  const params = {
    merchant_id: PAYFAST_MERCHANT_ID,
    merchant_key: PAYFAST_MERCHANT_KEY,
    return_url: `${location.origin}/archive.html?order=success`,
    cancel_url: `${location.origin}/artwork.html?id=${artwork.id}&order=cancelled`,
    notify_url: `${location.origin}/.netlify/functions/payfast-notify`, // TODO build this function before launch
    name_first: buyer.name,
    email_address: buyer.email,
    m_payment_id: String(orderId),
    amount: Number(edition.price).toFixed(2),
    item_name: `${artwork.title} — ${TIER_LABEL(artwork.tier)} (${edition.substrate}, ${edition.size})`,
  };

  const form = document.createElement('form');
  form.method = 'POST';
  form.action = PAYFAST_URL;
  Object.entries(params).forEach(([k, v]) => {
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = k;
    input.value = v;
    form.appendChild(input);
  });
  document.body.appendChild(form);
  form.submit();
}

function TIER_LABEL(tier) {
  return tier === 'open' ? 'Archive Print' : tier === 'limited' ? 'Collector Print' : 'Private Release';
}

export { startCheckout };
