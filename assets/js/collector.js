// Rain — Collector List signup. Writes directly to collector_signups, no payment.
import { isSupabaseConfigured, safeUpsert } from './supabase-client.js';

const LS_KEY = 'rain_collector_signups';

function wireCollectorForm(form) {
  const btn = form.querySelector('[type="submit"]');
  if (btn) btn.dataset.label = btn.textContent;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const record = {
      name: fd.get('name') || '',
      email: fd.get('email') || '',
      interest: fd.get('interest') || '',
      source_page: 'collector-list',
    };

    if (btn) { btn.disabled = true; btn.textContent = 'Joining…'; }

    let ok = false;
    if (isSupabaseConfigured()) {
      const { error } = await safeUpsert('collector_signups', record, 'email');
      ok = !error;
      if (error) console.error('Collector signup error:', error);
    } else {
      const existing = JSON.parse(localStorage.getItem(LS_KEY) || '[]');
      existing.unshift({ ...record, id: crypto.randomUUID(), created_at: new Date().toISOString() });
      localStorage.setItem(LS_KEY, JSON.stringify(existing));
      ok = true;
    }

    const status = form.querySelector('.form-status') || (() => {
      const el = document.createElement('div');
      el.className = 'form-status';
      form.appendChild(el);
      return el;
    })();
    status.className = `form-status form-status--${ok ? 'success' : 'error'}`;
    status.textContent = ok
      ? "You're on the list. First word on new drops goes to you."
      : 'Something went wrong — please try again or email directly.';

    form.reset();
    if (btn) { btn.disabled = false; btn.textContent = btn.dataset.label; }
  });
}

export { wireCollectorForm };
