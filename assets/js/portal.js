// Ajay's Art - Student Portal
import { isSupabaseConfigured, getClient } from './supabase-client.js';

const LS_STUDENTS_KEY = 'ajays_students';
const LS_INVOICES_KEY = 'ajays_invoices';

function lsGet(key) {
  return JSON.parse(localStorage.getItem(key) || '[]');
}

function statusBadge(status) {
  const map = {
    paid: 'success',
    sent: 'warning',
    overdue: 'danger',
    draft: 'muted',
    cancelled: 'muted',
  };
  return `<span class="badge badge--${map[status] || 'muted'}">${status}</span>`;
}

function currencyFmt(n) {
  return `$${parseFloat(n || 0).toFixed(2)}`;
}

async function lookupStudent(email) {
  if (isSupabaseConfigured()) {
    const client = await getClient();
    if (!client) return null;
    const { data, error } = await client.from('students').select('*').eq('email', email.toLowerCase().trim()).single();
    if (error || !data) return null;
    return data;
  }
  // localStorage fallback
  const students = lsGet(LS_STUDENTS_KEY);
  return students.find(s => s.email?.toLowerCase() === email.toLowerCase().trim()) || null;
}

async function lookupInvoices(student) {
  if (isSupabaseConfigured()) {
    const client = await getClient();
    if (!client) return [];
    let query = client.from('invoices').select('*');
    if (student.id) {
      query = query.or(`student_id.eq.${student.id},customer_email.eq.${student.email}`);
    } else {
      query = query.eq('customer_email', student.email);
    }
    const { data } = await query.order('created_at', { ascending: false });
    return data || [];
  }
  const invoices = lsGet(LS_INVOICES_KEY);
  return invoices.filter(inv =>
    inv.student_id === student.id || inv.customer_email?.toLowerCase() === student.email?.toLowerCase()
  );
}

function renderStudentInfo(student, invoices) {
  const resultEl = document.getElementById('portal-result');
  if (!resultEl) return;

  const invoiceRows = invoices.length === 0
    ? '<tr><td colspan="5" class="muted">No invoices found.</td></tr>'
    : invoices.map(inv => `
        <tr>
          <td>${inv.invoice_number || '—'}</td>
          <td>${inv.issue_date ? new Date(inv.issue_date).toLocaleDateString() : '—'}</td>
          <td>${currencyFmt(inv.total)}</td>
          <td>${currencyFmt(inv.amount_paid || 0)}</td>
          <td>${statusBadge(inv.status || 'draft')}</td>
        </tr>
      `).join('');

  resultEl.innerHTML = `
    <div class="portal-card">
      <h2>Hello, ${student.first_name || student.name || 'Student'}!</h2>
      <div class="portal-info-grid">
        <div><span class="label">Full Name</span><span>${[student.first_name, student.last_name].filter(Boolean).join(' ')}</span></div>
        <div><span class="label">Email</span><span>${student.email || '—'}</span></div>
        <div><span class="label">Phone</span><span>${student.phone || '—'}</span></div>
        <div><span class="label">Class / Interest</span><span>${student.current_class || student.class_interest || '—'}</span></div>
        <div><span class="label">Student Type</span><span>${student.student_type || '—'}</span></div>
        <div><span class="label">Status</span><span>${statusBadge(student.status || 'active')}</span></div>
      </div>

      <h3 style="margin-top:2rem;">Your Invoices</h3>
      <div class="table-wrapper">
        <table class="data-table">
          <thead>
            <tr>
              <th>Invoice #</th>
              <th>Date</th>
              <th>Total</th>
              <th>Paid</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>${invoiceRows}</tbody>
        </table>
      </div>

      <p class="muted" style="margin-top:1.5rem;font-size:.9rem;">
        For questions about your account or invoices, please <a href="contact.html">contact us</a>.
      </p>
    </div>
  `;
  resultEl.style.display = 'block';
}

function renderNotFound(email) {
  const resultEl = document.getElementById('portal-result');
  if (!resultEl) return;
  resultEl.innerHTML = `
    <div class="portal-card portal-card--empty">
      <h2>No account found</h2>
      <p>We could not find a student record for <strong>${email}</strong>.</p>
      <p>If you have registered with us, please make sure you are using the same email address.</p>
      <a href="register.html" class="btn btn--accent">Register Now</a>
      <a href="contact.html" class="btn btn--ghost" style="margin-left:.75rem;">Contact Us</a>
    </div>
  `;
  resultEl.style.display = 'block';
}

async function initPortal() {
  const form = document.getElementById('portal-lookup-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const emailInput = form.querySelector('[name="email"]');
    const email = emailInput?.value?.trim();
    if (!email) return;

    const resultEl = document.getElementById('portal-result');
    if (resultEl) {
      resultEl.innerHTML = '<p class="muted">Looking up your account…</p>';
      resultEl.style.display = 'block';
    }

    const student = await lookupStudent(email);
    if (!student) {
      renderNotFound(email);
      return;
    }
    const invoices = await lookupInvoices(student);
    renderStudentInfo(student, invoices);
  });
}

export { initPortal };
