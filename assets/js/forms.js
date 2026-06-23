// Ajay's Art - Form Handler
// All public-facing forms use submitFormSubmission().
// Falls back to localStorage if Supabase is not configured.

import { isSupabaseConfigured, safeInsert, safeUpsert } from './supabase-client.js';

const LS_KEY = 'ajays_form_submissions';

// ── LocalStorage helpers ──────────────────────────────────────────────────────

function lsSave(record) {
  const existing = JSON.parse(localStorage.getItem(LS_KEY) || '[]');
  existing.unshift({ ...record, id: crypto.randomUUID(), created_at: new Date().toISOString() });
  localStorage.setItem(LS_KEY, JSON.stringify(existing));
}

// ── Field extractor ───────────────────────────────────────────────────────────

function extractFields(form) {
  const fd = new FormData(form);
  const raw = {};
  fd.forEach((value, key) => { raw[key] = value; });

  // Build payload with everything
  const payload = { ...raw };

  return {
    first_name: raw.first_name || raw.firstName || '',
    last_name: raw.last_name || raw.lastName || '',
    name: [raw.first_name || '', raw.last_name || ''].filter(Boolean).join(' ') || raw.name || '',
    email: raw.email || '',
    phone: raw.phone || '',
    subject: raw.subject || '',
    message: raw.message || raw.notes || '',
    payload,
  };
}

// ── Status message ────────────────────────────────────────────────────────────

function showStatus(form, type, text) {
  let el = form.querySelector('.form-status');
  if (!el) {
    el = document.createElement('div');
    el.className = 'form-status';
    form.appendChild(el);
  }
  el.className = `form-status form-status--${type}`;
  el.textContent = text;
  el.style.display = 'block';
  if (type === 'success') {
    setTimeout(() => { el.style.display = 'none'; }, 6000);
  }
}

function setSubmitState(form, loading) {
  const btn = form.querySelector('[type="submit"]');
  if (!btn) return;
  btn.disabled = loading;
  btn.textContent = loading ? 'Sending…' : (btn.dataset.label || 'Submit');
}

// ── Student upsert (register page only) ──────────────────────────────────────

async function tryUpsertStudent(fields, submissionId) {
  if (!fields.email) return;
  const studentData = {
    first_name: fields.first_name,
    last_name: fields.last_name,
    email: fields.email,
    phone: fields.phone,
    student_type: fields.payload.student_type || '',
    class_interest: fields.payload.class_interest || '',
    experience_level: fields.payload.experience_level || '',
    notes: fields.message,
    source_submission_id: submissionId || null,
    status: 'active',
  };
  try {
    await safeUpsert('students', studentData, 'email');
  } catch (err) {
    console.warn('Student upsert failed (non-blocking):', err);
  }
}

// ── Main export ───────────────────────────────────────────────────────────────

async function submitFormSubmission(form, submissionType, sourcePage, options = {}) {
  const fields = extractFields(form);

  const record = {
    submission_type: submissionType,
    source_page: sourcePage,
    first_name: fields.first_name,
    last_name: fields.last_name,
    name: fields.name,
    email: fields.email,
    phone: fields.phone,
    subject: fields.subject,
    message: fields.message,
    status: 'new',
    payload: fields.payload,
  };

  setSubmitState(form, true);

  let submissionId = null;

  if (isSupabaseConfigured()) {
    const { data, error } = await safeInsert('form_submissions', record);
    if (error) {
      console.error('Supabase insert error:', error);
      // Fall back to localStorage so the user's submission is not lost
      lsSave(record);
      showStatus(form, 'warning', 'Saved locally (Supabase error). Please contact us directly if urgent.');
    } else {
      submissionId = data?.[0]?.id || null;
      showStatus(form, 'success', options.successMessage || 'Thank you! We will be in touch soon.');
    }
  } else {
    lsSave(record);
    showStatus(form, 'success', options.successMessage || 'Thank you! Your message has been received.');
  }

  // Auto-create student on registration page
  if (options.upsertStudent && fields.email) {
    await tryUpsertStudent(fields, submissionId);
  }

  form.reset();
  setSubmitState(form, false);
}

// ── Wire up a form with data-attributes ──────────────────────────────────────
// Usage: <form data-submit-type="contact" data-source-page="contact">

function wireForm(form, options = {}) {
  const btn = form.querySelector('[type="submit"]');
  if (btn) btn.dataset.label = btn.textContent;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const type = form.dataset.submitType || options.type || 'contact';
    const page = form.dataset.sourcePage || options.page || document.title;
    await submitFormSubmission(form, type, page, options);
  });
}

export { submitFormSubmission, wireForm, lsSave, showStatus };
