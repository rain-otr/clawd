// Ajay's Art - Admin Dashboard
import { isSupabaseConfigured, safeInsert, safeSelect, safeUpdate, safeDelete, safeUpsert, getClient } from './supabase-client.js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

// ── LocalStorage fallback keys ────────────────────────────────────────────────
const LS = {
  forms: 'ajays_form_submissions',
  students: 'ajays_students',
  invoices: 'ajays_invoices',
  payments: 'ajays_payments',
  products: 'ajays_products',
};

function lsGet(key) { return JSON.parse(localStorage.getItem(LS[key]) || '[]'); }
function lsSet(key, data) { localStorage.setItem(LS[key], JSON.stringify(data)); }
function lsSave(key, record) {
  const arr = lsGet(key);
  const idx = arr.findIndex(r => r.id === record.id);
  if (idx > -1) arr[idx] = record; else arr.unshift({ ...record, id: record.id || crypto.randomUUID(), created_at: new Date().toISOString() });
  lsSet(key, arr);
  return record;
}
function lsDelete(key, id) { lsSet(key, lsGet(key).filter(r => r.id !== id)); }

// ── Fetch helpers ─────────────────────────────────────────────────────────────
async function fetchAll(table, lsKey, opts = {}) {
  if (isSupabaseConfigured()) {
    const { data, error } = await safeSelect(table, { order: { column: 'created_at', ascending: false }, ...opts });
    if (!error && data) return data;
  }
  return lsGet(lsKey);
}

async function dbInsert(table, lsKey, record) {
  const id = crypto.randomUUID();
  const full = { ...record, id, created_at: new Date().toISOString() };
  if (isSupabaseConfigured()) {
    const { data, error } = await safeInsert(table, record);
    if (!error && data?.[0]) return data[0];
  }
  lsSave(lsKey, full);
  return full;
}

async function dbUpdate(table, lsKey, id, data) {
  if (isSupabaseConfigured()) {
    const { data: d, error } = await safeUpdate(table, id, data);
    if (!error && d?.[0]) return d[0];
  }
  const arr = lsGet(lsKey);
  const idx = arr.findIndex(r => r.id === id);
  if (idx > -1) { arr[idx] = { ...arr[idx], ...data }; lsSet(lsKey, arr); return arr[idx]; }
  return null;
}

async function dbDelete(table, lsKey, id) {
  if (isSupabaseConfigured()) { await safeDelete(table, id); }
  lsDelete(lsKey, id);
}

// ── Utility ───────────────────────────────────────────────────────────────────
function fmt(d) { if (!d) return '—'; return new Date(d).toLocaleDateString(); }
function money(n) { return `$${parseFloat(n || 0).toFixed(2)}`; }
function esc(s) { return String(s || '').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

function badge(status) {
  const map = { new: 'info', reviewed: 'success', archived: 'muted', active: 'success', inactive: 'muted', waitlist: 'warning', paid: 'success', sent: 'warning', overdue: 'danger', draft: 'muted', cancelled: 'muted' };
  return `<span class="badge badge--${map[status] || 'muted'}">${esc(status)}</span>`;
}

function toast(msg, type = 'success') {
  let el = document.getElementById('admin-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'admin-toast';
    document.body.appendChild(el);
  }
  el.className = `admin-toast admin-toast--${type}`;
  el.textContent = msg;
  el.style.display = 'block';
  setTimeout(() => { el.style.display = 'none'; }, 4000);
}

// ── Modal ─────────────────────────────────────────────────────────────────────
let modalEl = null;

function openModal(title, bodyHTML, footerHTML = '') {
  if (!modalEl) {
    modalEl = document.createElement('div');
    modalEl.className = 'modal-overlay';
    modalEl.innerHTML = `
      <div class="modal">
        <div class="modal__header">
          <h3 class="modal__title"></h3>
          <button class="modal__close" id="modal-close-btn">&times;</button>
        </div>
        <div class="modal__body"></div>
        <div class="modal__footer"></div>
      </div>`;
    document.body.appendChild(modalEl);
    modalEl.addEventListener('click', (e) => { if (e.target === modalEl) closeModal(); });
    document.getElementById('modal-close-btn').addEventListener('click', closeModal);
  }
  modalEl.querySelector('.modal__title').textContent = title;
  modalEl.querySelector('.modal__body').innerHTML = bodyHTML;
  modalEl.querySelector('.modal__footer').innerHTML = footerHTML;
  modalEl.style.display = 'flex';
  document.body.classList.add('modal-open');
}

function closeModal() {
  if (modalEl) modalEl.style.display = 'none';
  document.body.classList.remove('modal-open');
}

// ── Tab navigation ────────────────────────────────────────────────────────────
function initTabs() {
  const tabs = document.querySelectorAll('[data-tab]');
  const panels = document.querySelectorAll('[data-panel]');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      panels.forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      const panel = document.querySelector(`[data-panel="${tab.dataset.tab}"]`);
      if (panel) panel.classList.add('active');
    });
  });

  // Activate first tab
  if (tabs[0]) tabs[0].click();
}

// ── FORMS TAB ─────────────────────────────────────────────────────────────────
async function loadForms() {
  const container = document.getElementById('forms-table-body');
  if (!container) return;
  container.innerHTML = '<tr><td colspan="7" class="muted">Loading…</td></tr>';

  const forms = await fetchAll('form_submissions', 'forms');

  if (forms.length === 0) {
    container.innerHTML = '<tr><td colspan="7" class="muted">No submissions yet.</td></tr>';
    return;
  }

  container.innerHTML = forms.map(f => `
    <tr data-id="${esc(f.id)}">
      <td>${fmt(f.created_at)}</td>
      <td><span class="tag">${esc(f.submission_type || '—')}</span></td>
      <td>${esc(f.name || [f.first_name, f.last_name].filter(Boolean).join(' ') || '—')}</td>
      <td>${esc(f.email || '—')}</td>
      <td>${esc(f.phone || '—')}</td>
      <td>${esc((f.message || '').substring(0, 60))}${(f.message || '').length > 60 ? '…' : ''}</td>
      <td>${badge(f.status || 'new')}</td>
      <td class="td-actions">
        <button class="btn btn--xs btn--ghost" data-action="view-form" data-id="${esc(f.id)}">View</button>
        <button class="btn btn--xs btn--ghost" data-action="mark-reviewed" data-id="${esc(f.id)}">Reviewed</button>
        <button class="btn btn--xs btn--ghost" data-action="archive-form" data-id="${esc(f.id)}">Archive</button>
        <button class="btn btn--xs btn--accent" data-action="log-student" data-id="${esc(f.id)}">Log Student</button>
      </td>
    </tr>
  `).join('');

  // Store forms for quick lookup
  window.__adminForms = forms;
}

async function handleFormAction(action, id) {
  const forms = window.__adminForms || [];
  const form = forms.find(f => f.id === id);

  if (action === 'view-form') {
    if (!form) return;
    const payload = form.payload || {};
    const entries = Object.entries(payload).map(([k, v]) => `<tr><td><strong>${esc(k)}</strong></td><td>${esc(String(v))}</td></tr>`).join('');
    openModal(`Submission — ${form.submission_type || ''}`,
      `<div class="detail-grid">
        <div><strong>Date:</strong> ${fmt(form.created_at)}</div>
        <div><strong>Type:</strong> ${esc(form.submission_type)}</div>
        <div><strong>Name:</strong> ${esc([form.first_name, form.last_name].filter(Boolean).join(' ') || form.name)}</div>
        <div><strong>Email:</strong> ${esc(form.email)}</div>
        <div><strong>Phone:</strong> ${esc(form.phone)}</div>
        <div><strong>Message:</strong> ${esc(form.message)}</div>
        <div><strong>Status:</strong> ${badge(form.status)}</div>
      </div>
      <h4 style="margin:1rem 0 .5rem">Full Payload</h4>
      <table class="data-table"><tbody>${entries}</tbody></table>`
    );
  }

  if (action === 'mark-reviewed') {
    await dbUpdate('form_submissions', 'forms', id, { status: 'reviewed' });
    if (window.__adminForms) { const f = window.__adminForms.find(f => f.id === id); if (f) f.status = 'reviewed'; }
    toast('Marked as reviewed.');
    loadForms();
  }

  if (action === 'archive-form') {
    await dbUpdate('form_submissions', 'forms', id, { status: 'archived' });
    toast('Archived.');
    loadForms();
  }

  if (action === 'log-student') {
    if (!form) return;
    const payload = form.payload || {};
    const studentData = {
      first_name: form.first_name || payload.first_name || '',
      last_name: form.last_name || payload.last_name || '',
      email: form.email || '',
      phone: form.phone || '',
      student_type: payload.student_type || '',
      class_interest: payload.class_interest || '',
      notes: form.message || '',
      source_submission_id: form.id,
      status: 'active',
    };
    const body = `
      <form id="log-student-form">
        <div class="form-grid">
          <div class="field"><label>First Name</label><input name="first_name" value="${esc(studentData.first_name)}" /></div>
          <div class="field"><label>Last Name</label><input name="last_name" value="${esc(studentData.last_name)}" /></div>
          <div class="field"><label>Email</label><input name="email" type="email" value="${esc(studentData.email)}" /></div>
          <div class="field"><label>Phone</label><input name="phone" value="${esc(studentData.phone)}" /></div>
          <div class="field"><label>Student Type</label>
            <select name="student_type">
              <option value="">— Select —</option>
              ${['Adult','Teen','Child'].map(t => `<option ${t===studentData.student_type?'selected':''}>${t}</option>`).join('')}
            </select>
          </div>
          <div class="field"><label>Class Interest</label><input name="class_interest" value="${esc(studentData.class_interest)}" /></div>
          <div class="field field--full"><label>Notes</label><textarea name="notes">${esc(studentData.notes)}</textarea></div>
        </div>
      </form>`;
    openModal('Log / Update Student', body,
      `<button class="btn btn--accent" id="confirm-log-student">Save Student</button>
       <button class="btn btn--ghost" onclick="closeModal()">Cancel</button>`
    );
    document.getElementById('confirm-log-student').addEventListener('click', async () => {
      const f = document.getElementById('log-student-form');
      const fd = new FormData(f);
      const data = {};
      fd.forEach((v, k) => { data[k] = v; });
      data.source_submission_id = form.id;
      data.status = 'active';

      if (isSupabaseConfigured()) {
        await safeUpsert('students', data, 'email');
      } else {
        const students = lsGet('students');
        const idx = students.findIndex(s => s.email === data.email);
        const record = { ...data, id: idx > -1 ? students[idx].id : crypto.randomUUID(), created_at: new Date().toISOString() };
        if (idx > -1) students[idx] = record; else students.unshift(record);
        lsSet('students', students);
      }

      // Mark form as reviewed
      await dbUpdate('form_submissions', 'forms', form.id, { status: 'reviewed' });
      closeModal();
      toast('Student saved successfully.');
      loadForms();
    });
  }
}

// ── STUDENTS TAB ──────────────────────────────────────────────────────────────
async function loadStudents(search = '') {
  const container = document.getElementById('students-table-body');
  if (!container) return;
  container.innerHTML = '<tr><td colspan="7" class="muted">Loading…</td></tr>';

  let students = await fetchAll('students', 'students');
  if (search) {
    const q = search.toLowerCase();
    students = students.filter(s =>
      (s.first_name || '').toLowerCase().includes(q) ||
      (s.last_name || '').toLowerCase().includes(q) ||
      (s.email || '').toLowerCase().includes(q) ||
      (s.phone || '').includes(q)
    );
  }
  window.__adminStudents = students;

  if (students.length === 0) {
    container.innerHTML = '<tr><td colspan="7" class="muted">No students found.</td></tr>';
    return;
  }

  container.innerHTML = students.map(s => `
    <tr>
      <td>${esc([s.first_name, s.last_name].filter(Boolean).join(' ') || '—')}</td>
      <td>${esc(s.email || '—')}</td>
      <td>${esc(s.phone || '—')}</td>
      <td>${esc(s.student_type || '—')}</td>
      <td>${esc(s.class_interest || s.current_class || '—')}</td>
      <td>${badge(s.status || 'active')}</td>
      <td class="td-actions">
        <button class="btn btn--xs btn--ghost" data-action="edit-student" data-id="${esc(s.id)}">Edit</button>
        <button class="btn btn--xs btn--danger" data-action="archive-student" data-id="${esc(s.id)}">Archive</button>
      </td>
    </tr>
  `).join('');
}

function openAddStudentModal() {
  openModal('Add Student', studentFormHTML({}),
    `<button class="btn btn--accent" id="save-student-btn" data-mode="add">Save Student</button>
     <button class="btn btn--ghost" onclick="document.dispatchEvent(new Event('closeModal'))">Cancel</button>`
  );
  bindStudentSave('add');
}

function studentFormHTML(s) {
  return `
    <form id="student-form" class="form-grid">
      <div class="field"><label>First Name*</label><input name="first_name" required value="${esc(s.first_name||'')}" /></div>
      <div class="field"><label>Last Name</label><input name="last_name" value="${esc(s.last_name||'')}" /></div>
      <div class="field"><label>Email</label><input name="email" type="email" value="${esc(s.email||'')}" /></div>
      <div class="field"><label>Phone</label><input name="phone" value="${esc(s.phone||'')}" /></div>
      <div class="field">
        <label>Student Type</label>
        <select name="student_type">
          ${['','Adult','Teen','Child'].map(t => `<option value="${t}" ${t===(s.student_type||'')?'selected':''}>${t||'— Select —'}</option>`).join('')}
        </select>
      </div>
      <div class="field"><label>Class Interest</label><input name="class_interest" value="${esc(s.class_interest||'')}" /></div>
      <div class="field"><label>Current Class</label><input name="current_class" value="${esc(s.current_class||'')}" /></div>
      <div class="field">
        <label>Status</label>
        <select name="status">
          ${['active','inactive','waitlist'].map(t => `<option ${t===(s.status||'active')?'selected':''}>${t}</option>`).join('')}
        </select>
      </div>
      <div class="field field--full"><label>Notes</label><textarea name="notes">${esc(s.notes||'')}</textarea></div>
      <input type="hidden" name="id" value="${esc(s.id||'')}" />
    </form>`;
}

function bindStudentSave(mode) {
  const btn = document.getElementById('save-student-btn');
  if (!btn) return;
  btn.addEventListener('click', async () => {
    const f = document.getElementById('student-form');
    if (!f.reportValidity()) return;
    const fd = new FormData(f);
    const data = {};
    fd.forEach((v, k) => { data[k] = v; });
    const id = data.id || null;
    delete data.id;

    if (mode === 'edit' && id) {
      await dbUpdate('students', 'students', id, data);
      toast('Student updated.');
    } else {
      await dbInsert('students', 'students', data);
      toast('Student added.');
    }
    closeModal();
    loadStudents();
  });
}

async function handleStudentAction(action, id) {
  const students = window.__adminStudents || [];
  const student = students.find(s => s.id === id);

  if (action === 'edit-student' && student) {
    openModal('Edit Student', studentFormHTML(student),
      `<button class="btn btn--accent" id="save-student-btn" data-mode="edit">Save Changes</button>
       <button class="btn btn--ghost" onclick="document.dispatchEvent(new Event('closeModal'))">Cancel</button>`
    );
    bindStudentSave('edit');
  }
  if (action === 'archive-student') {
    if (!confirm('Archive this student?')) return;
    await dbUpdate('students', 'students', id, { status: 'inactive' });
    toast('Student archived.');
    loadStudents();
  }
}

// ── INVOICES TAB ──────────────────────────────────────────────────────────────
async function loadInvoices() {
  const container = document.getElementById('invoices-table-body');
  if (!container) return;
  container.innerHTML = '<tr><td colspan="7" class="muted">Loading…</td></tr>';

  const invoices = await fetchAll('invoices', 'invoices');
  window.__adminInvoices = invoices;

  if (invoices.length === 0) {
    container.innerHTML = '<tr><td colspan="7" class="muted">No invoices yet.</td></tr>';
    return;
  }

  container.innerHTML = invoices.map(inv => `
    <tr>
      <td>${esc(inv.invoice_number || '—')}</td>
      <td>${esc(inv.customer_name || '—')}</td>
      <td>${fmt(inv.issue_date)}</td>
      <td>${fmt(inv.due_date)}</td>
      <td>${money(inv.total)}</td>
      <td>${badge(inv.status || 'draft')}</td>
      <td class="td-actions">
        <button class="btn btn--xs btn--ghost" data-action="edit-invoice" data-id="${esc(inv.id)}">Edit</button>
        <button class="btn btn--xs btn--accent" data-action="record-payment" data-id="${esc(inv.id)}">Payment</button>
        <button class="btn btn--xs btn--ghost" data-action="print-invoice" data-id="${esc(inv.id)}">Print</button>
        <button class="btn btn--xs btn--danger" data-action="delete-invoice" data-id="${esc(inv.id)}">Delete</button>
      </td>
    </tr>
  `).join('');
}

function generateInvoiceNumber() {
  const year = new Date().getFullYear();
  const n = Math.floor(Math.random() * 9000) + 1000;
  return `AJ-${year}-${n}`;
}

function lineItemsHTML(items = []) {
  if (!items.length) items = [{ description: '', quantity: 1, unit_price: 0, amount: 0 }];
  return items.map((item, i) => `
    <tr class="line-item-row" data-idx="${i}">
      <td><input name="li_desc_${i}" class="li-desc" value="${esc(item.description||'')}" placeholder="Description" /></td>
      <td><input name="li_qty_${i}" class="li-qty" type="number" min="1" value="${item.quantity||1}" style="width:60px" /></td>
      <td><input name="li_price_${i}" class="li-price" type="number" step="0.01" value="${parseFloat(item.unit_price||0).toFixed(2)}" style="width:80px" /></td>
      <td class="li-amount">${money(item.amount || 0)}</td>
      <td><button type="button" class="btn btn--xs btn--danger remove-line-item">−</button></td>
    </tr>
  `).join('');
}

function invoiceFormHTML(inv = {}) {
  const items = inv.line_items || [];
  const today = new Date().toISOString().split('T')[0];
  return `
    <form id="invoice-form">
      <div class="form-grid">
        <div class="field"><label>Invoice Number*</label><input name="invoice_number" required value="${esc(inv.invoice_number || generateInvoiceNumber())}" /></div>
        <div class="field">
          <label>Status</label>
          <select name="status">
            ${['draft','sent','paid','overdue','cancelled'].map(s => `<option ${s===(inv.status||'draft')?'selected':''}>${s}</option>`).join('')}
          </select>
        </div>
        <div class="field"><label>Customer Name*</label><input name="customer_name" required value="${esc(inv.customer_name||'')}" /></div>
        <div class="field"><label>Customer Email</label><input name="customer_email" type="email" value="${esc(inv.customer_email||'')}" /></div>
        <div class="field"><label>Issue Date</label><input name="issue_date" type="date" value="${inv.issue_date || today}" /></div>
        <div class="field"><label>Due Date</label><input name="due_date" type="date" value="${inv.due_date || ''}" /></div>
        <div class="field"><label>Tax ($)</label><input name="tax" id="inv-tax" type="number" step="0.01" value="${parseFloat(inv.tax||0).toFixed(2)}" /></div>
        <div class="field"><label>Discount ($)</label><input name="discount" id="inv-discount" type="number" step="0.01" value="${parseFloat(inv.discount||0).toFixed(2)}" /></div>
        <div class="field field--full"><label>Notes</label><textarea name="notes">${esc(inv.notes||'')}</textarea></div>
      </div>

      <h4 style="margin:1rem 0 .5rem">Line Items</h4>
      <table class="data-table" id="line-items-table">
        <thead><tr><th>Description</th><th>Qty</th><th>Unit Price</th><th>Amount</th><th></th></tr></thead>
        <tbody id="line-items-body">${lineItemsHTML(items)}</tbody>
      </table>
      <button type="button" class="btn btn--ghost btn--sm" id="add-line-item" style="margin-top:.5rem">+ Add Line</button>

      <div class="invoice-totals" style="margin-top:1rem;text-align:right">
        <div>Subtotal: <strong id="inv-subtotal">$0.00</strong></div>
        <div>Tax: <strong id="inv-tax-display">$0.00</strong></div>
        <div>Discount: <strong id="inv-discount-display">$0.00</strong></div>
        <div style="font-size:1.2rem">Total: <strong id="inv-total">$0.00</strong></div>
      </div>
      <input type="hidden" name="id" value="${esc(inv.id||'')}" />
    </form>`;
}

function calcInvoiceTotals() {
  const rows = document.querySelectorAll('.line-item-row');
  let subtotal = 0;
  rows.forEach((row, i) => {
    const qty = parseFloat(row.querySelector('.li-qty')?.value || 1);
    const price = parseFloat(row.querySelector('.li-price')?.value || 0);
    const amount = qty * price;
    const amountCell = row.querySelector('.li-amount');
    if (amountCell) amountCell.textContent = money(amount);
    subtotal += amount;
  });
  const tax = parseFloat(document.getElementById('inv-tax')?.value || 0);
  const discount = parseFloat(document.getElementById('inv-discount')?.value || 0);
  const total = subtotal + tax - discount;
  const setT = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = money(val); };
  setT('inv-subtotal', subtotal);
  setT('inv-tax-display', tax);
  setT('inv-discount-display', discount);
  setT('inv-total', total);
  return { subtotal, tax, discount, total };
}

function bindInvoiceFormEvents() {
  const body = document.getElementById('line-items-body');
  if (!body) return;

  body.addEventListener('input', calcInvoiceTotals);
  body.addEventListener('click', (e) => {
    if (e.target.classList.contains('remove-line-item')) {
      e.target.closest('.line-item-row').remove();
      reindexLines();
      calcInvoiceTotals();
    }
  });

  document.getElementById('add-line-item')?.addEventListener('click', () => {
    const idx = document.querySelectorAll('.line-item-row').length;
    const tr = document.createElement('tr');
    tr.className = 'line-item-row';
    tr.dataset.idx = idx;
    tr.innerHTML = `
      <td><input name="li_desc_${idx}" class="li-desc" placeholder="Description" /></td>
      <td><input name="li_qty_${idx}" class="li-qty" type="number" min="1" value="1" style="width:60px" /></td>
      <td><input name="li_price_${idx}" class="li-price" type="number" step="0.01" value="0.00" style="width:80px" /></td>
      <td class="li-amount">$0.00</td>
      <td><button type="button" class="btn btn--xs btn--danger remove-line-item">−</button></td>`;
    body.appendChild(tr);
    tr.querySelector('.li-desc')?.focus();
  });

  document.getElementById('inv-tax')?.addEventListener('input', calcInvoiceTotals);
  document.getElementById('inv-discount')?.addEventListener('input', calcInvoiceTotals);

  calcInvoiceTotals();
}

function reindexLines() {
  document.querySelectorAll('.line-item-row').forEach((row, i) => {
    row.dataset.idx = i;
    const desc = row.querySelector('.li-desc'); if (desc) desc.name = `li_desc_${i}`;
    const qty = row.querySelector('.li-qty'); if (qty) qty.name = `li_qty_${i}`;
    const price = row.querySelector('.li-price'); if (price) price.name = `li_price_${i}`;
  });
}

function collectInvoiceData() {
  const form = document.getElementById('invoice-form');
  const fd = new FormData(form);
  const data = {};
  fd.forEach((v, k) => { data[k] = v; });

  const rows = document.querySelectorAll('.line-item-row');
  const line_items = [];
  rows.forEach((row, i) => {
    const desc = row.querySelector('.li-desc')?.value || '';
    const qty = parseFloat(row.querySelector('.li-qty')?.value || 1);
    const price = parseFloat(row.querySelector('.li-price')?.value || 0);
    if (desc || price > 0) {
      line_items.push({ description: desc, quantity: qty, unit_price: price, amount: qty * price });
    }
  });
  data.line_items = line_items;

  const { subtotal, tax, discount, total } = calcInvoiceTotals();
  data.subtotal = subtotal;
  data.tax = parseFloat(data.tax || 0);
  data.discount = parseFloat(data.discount || 0);
  data.total = total;

  const id = data.id || null;
  delete data.id;
  return { id, data };
}

async function saveInvoice(mode, existingId) {
  const { id, data } = collectInvoiceData();
  const resolvedId = existingId || id;

  if (mode === 'edit' && resolvedId) {
    await dbUpdate('invoices', 'invoices', resolvedId, data);
    toast('Invoice updated.');
  } else {
    await dbInsert('invoices', 'invoices', data);
    toast('Invoice created.');
  }
  closeModal();
  loadInvoices();
}

function openAddInvoiceModal() {
  openModal('New Invoice', invoiceFormHTML(),
    `<button class="btn btn--accent" id="save-invoice-btn">Create Invoice</button>
     <button class="btn btn--ghost" onclick="document.dispatchEvent(new Event('closeModal'))">Cancel</button>`
  );
  bindInvoiceFormEvents();
  document.getElementById('save-invoice-btn')?.addEventListener('click', () => saveInvoice('add', null));
}

async function handleInvoiceAction(action, id) {
  const invoices = window.__adminInvoices || [];
  const inv = invoices.find(i => i.id === id);

  if (action === 'edit-invoice' && inv) {
    openModal('Edit Invoice', invoiceFormHTML(inv),
      `<button class="btn btn--accent" id="save-invoice-btn">Save Changes</button>
       <button class="btn btn--ghost" onclick="document.dispatchEvent(new Event('closeModal'))">Cancel</button>`
    );
    bindInvoiceFormEvents();
    document.getElementById('save-invoice-btn')?.addEventListener('click', () => saveInvoice('edit', id));
  }

  if (action === 'delete-invoice') {
    if (!confirm('Delete this invoice? This cannot be undone.')) return;
    await dbDelete('invoices', 'invoices', id);
    toast('Invoice deleted.');
    loadInvoices();
  }

  if (action === 'print-invoice' && inv) {
    printInvoice(inv);
  }

  if (action === 'record-payment' && inv) {
    openPaymentModal(inv);
  }
}

function printInvoice(inv) {
  const items = (inv.line_items || []).map(li => `
    <tr>
      <td>${esc(li.description)}</td>
      <td style="text-align:center">${li.quantity}</td>
      <td style="text-align:right">${money(li.unit_price)}</td>
      <td style="text-align:right">${money(li.amount)}</td>
    </tr>`).join('');

  const win = window.open('', '_blank');
  win.document.write(`
    <!DOCTYPE html><html><head><title>Invoice ${esc(inv.invoice_number)}</title>
    <style>
      body { font-family: sans-serif; padding: 2rem; color: #333; }
      h1 { font-size: 1.5rem; }
      table { width: 100%; border-collapse: collapse; margin: 1rem 0; }
      th, td { border: 1px solid #ddd; padding: .5rem .75rem; }
      th { background: #f5f5f5; }
      .totals { text-align: right; margin-top: 1rem; }
      .totals div { margin: .25rem 0; }
      .total-line { font-size: 1.2rem; font-weight: bold; }
    </style></head><body>
    <h1>INVOICE</h1>
    <p><strong>Ajay's Art</strong></p>
    <hr/>
    <p><strong>Invoice Number:</strong> ${esc(inv.invoice_number)}</p>
    <p><strong>Date:</strong> ${fmt(inv.issue_date)}</p>
    <p><strong>Due:</strong> ${fmt(inv.due_date)}</p>
    <p><strong>To:</strong> ${esc(inv.customer_name)} — ${esc(inv.customer_email)}</p>
    <table>
      <thead><tr><th>Description</th><th>Qty</th><th>Unit Price</th><th>Amount</th></tr></thead>
      <tbody>${items}</tbody>
    </table>
    <div class="totals">
      <div>Subtotal: ${money(inv.subtotal)}</div>
      <div>Tax: ${money(inv.tax)}</div>
      <div>Discount: −${money(inv.discount)}</div>
      <div class="total-line">Total: ${money(inv.total)}</div>
      <div>Amount Paid: ${money(inv.amount_paid)}</div>
      <div class="total-line">Balance Due: ${money(inv.balance_due)}</div>
    </div>
    ${inv.notes ? `<p><em>${esc(inv.notes)}</em></p>` : ''}
    <script>window.print();<\/script>
    </body></html>`);
  win.document.close();
}

// ── PAYMENTS TAB ──────────────────────────────────────────────────────────────
function openPaymentModal(inv) {
  const today = new Date().toISOString().split('T')[0];
  openModal(`Record Payment — ${inv.invoice_number}`,
    `<form id="payment-form" class="form-grid">
      <div class="field"><label>Amount*</label><input name="amount" type="number" step="0.01" required placeholder="0.00" /></div>
      <div class="field"><label>Date</label><input name="payment_date" type="date" value="${today}" /></div>
      <div class="field">
        <label>Method</label>
        <select name="method">
          ${['cash','eft','card','other'].map(m => `<option>${m}</option>`).join('')}
        </select>
      </div>
      <div class="field"><label>Reference</label><input name="reference" placeholder="Receipt / ref number" /></div>
      <div class="field field--full"><label>Notes</label><textarea name="notes"></textarea></div>
      <input type="hidden" name="invoice_id" value="${inv.id}" />
    </form>`,
    `<button class="btn btn--accent" id="confirm-payment-btn">Record Payment</button>
     <button class="btn btn--ghost" onclick="document.dispatchEvent(new Event('closeModal'))">Cancel</button>`
  );

  document.getElementById('confirm-payment-btn')?.addEventListener('click', async () => {
    const f = document.getElementById('payment-form');
    if (!f.reportValidity()) return;
    const fd = new FormData(f);
    const paymentData = {};
    fd.forEach((v, k) => { paymentData[k] = v; });
    paymentData.amount = parseFloat(paymentData.amount);

    await dbInsert('payments', 'payments', paymentData);

    // Update invoice amount_paid and balance_due
    const currentPaid = parseFloat(inv.amount_paid || 0);
    const newPaid = currentPaid + paymentData.amount;
    const total = parseFloat(inv.total || 0);
    const balanceDue = Math.max(0, total - newPaid);
    const newStatus = balanceDue <= 0 ? 'paid' : inv.status;

    await dbUpdate('invoices', 'invoices', inv.id, {
      amount_paid: newPaid,
      balance_due: balanceDue,
      status: newStatus,
    });

    closeModal();
    toast(`Payment of ${money(paymentData.amount)} recorded.`);
    loadInvoices();
    loadPayments();
  });
}

async function loadPayments() {
  const container = document.getElementById('payments-table-body');
  if (!container) return;
  container.innerHTML = '<tr><td colspan="6" class="muted">Loading…</td></tr>';

  const payments = await fetchAll('payments', 'payments');
  const invoices = window.__adminInvoices || await fetchAll('invoices', 'invoices');

  if (payments.length === 0) {
    container.innerHTML = '<tr><td colspan="6" class="muted">No payments recorded yet.</td></tr>';
    return;
  }

  container.innerHTML = payments.map(p => {
    const inv = invoices.find(i => i.id === p.invoice_id);
    return `
    <tr>
      <td>${fmt(p.payment_date || p.created_at)}</td>
      <td>${esc(inv?.invoice_number || p.invoice_id || '—')}</td>
      <td>${money(p.amount)}</td>
      <td>${esc(p.method || '—')}</td>
      <td>${esc(p.reference || '—')}</td>
      <td>${esc(p.notes || '—')}</td>
    </tr>`;
  }).join('');
}

// ── PRODUCTS TAB ──────────────────────────────────────────────────────────────
async function loadProducts() {
  const container = document.getElementById('products-table-body');
  if (!container) return;
  container.innerHTML = '<tr><td colspan="5" class="muted">Loading…</td></tr>';

  const products = await fetchAll('products', 'products');
  window.__adminProducts = products;

  if (products.length === 0) {
    container.innerHTML = '<tr><td colspan="5" class="muted">No products. Shop is using built-in fallback data.</td></tr>';
    return;
  }

  container.innerHTML = products.map(p => `
    <tr>
      <td>${esc(p.title)}</td>
      <td>${esc(p.category || '—')}</td>
      <td>${money(p.price)}</td>
      <td>${badge(p.status || 'active')}</td>
      <td class="td-actions">
        <button class="btn btn--xs btn--ghost" data-action="edit-product" data-id="${esc(p.id)}">Edit</button>
        <button class="btn btn--xs btn--danger" data-action="delete-product" data-id="${esc(p.id)}">Delete</button>
      </td>
    </tr>
  `).join('');
}

function productFormHTML(p = {}) {
  return `
    <form id="product-form" class="form-grid">
      <div class="field"><label>Title*</label><input name="title" required value="${esc(p.title||'')}" /></div>
      <div class="field"><label>Category</label><input name="category" value="${esc(p.category||'')}" /></div>
      <div class="field"><label>Price</label><input name="price" type="number" step="0.01" value="${parseFloat(p.price||0).toFixed(2)}" /></div>
      <div class="field">
        <label>Status</label>
        <select name="status">
          ${['active','inactive'].map(s => `<option ${s===(p.status||'active')?'selected':''}>${s}</option>`).join('')}
        </select>
      </div>
      <div class="field field--full"><label>Description</label><textarea name="description">${esc(p.description||'')}</textarea></div>
      <div class="field field--full"><label>Image URL</label><input name="image_url" value="${esc(p.image_url||'')}" placeholder="assets/img/..." /></div>
      <input type="hidden" name="id" value="${esc(p.id||'')}" />
    </form>`;
}

function openAddProductModal() {
  openModal('Add Product', productFormHTML(),
    `<button class="btn btn--accent" id="save-product-btn" data-mode="add">Save Product</button>
     <button class="btn btn--ghost" onclick="document.dispatchEvent(new Event('closeModal'))">Cancel</button>`
  );
  bindProductSave('add');
}

function bindProductSave(mode) {
  document.getElementById('save-product-btn')?.addEventListener('click', async () => {
    const f = document.getElementById('product-form');
    if (!f.reportValidity()) return;
    const fd = new FormData(f);
    const data = {};
    fd.forEach((v, k) => { data[k] = v; });
    const id = data.id || null;
    delete data.id;

    if (mode === 'edit' && id) {
      await dbUpdate('products', 'products', id, data);
      toast('Product updated.');
    } else {
      await dbInsert('products', 'products', data);
      toast('Product added.');
    }
    closeModal();
    loadProducts();
  });
}

async function handleProductAction(action, id) {
  const products = window.__adminProducts || [];
  const product = products.find(p => p.id === id);

  if (action === 'edit-product' && product) {
    openModal('Edit Product', productFormHTML(product),
      `<button class="btn btn--accent" id="save-product-btn" data-mode="edit">Save Changes</button>
       <button class="btn btn--ghost" onclick="document.dispatchEvent(new Event('closeModal'))">Cancel</button>`
    );
    bindProductSave('edit');
  }
  if (action === 'delete-product') {
    if (!confirm('Delete this product?')) return;
    await dbDelete('products', 'products', id);
    toast('Product deleted.');
    loadProducts();
  }
}

// ── SETTINGS TAB ─────────────────────────────────────────────────────────────
function renderSettings() {
  const configured = isSupabaseConfigured();
  const el = document.getElementById('settings-panel');
  if (!el) return;

  el.innerHTML = `
    <div class="settings-grid">
      <div class="settings-card">
        <h3>Supabase Status</h3>
        <p>Configured: <strong class="${configured ? 'text-success' : 'text-danger'}">${configured ? 'Yes ✓' : 'No — using localStorage demo mode'}</strong></p>
        <p>URL present: <strong>${SUPABASE_URL && SUPABASE_URL !== 'PASTE_SUPABASE_URL_HERE' ? 'Yes' : 'No'}</strong></p>
        <p>Key present: <strong>${SUPABASE_ANON_KEY && SUPABASE_ANON_KEY !== 'PASTE_SUPABASE_ANON_KEY_HERE' ? 'Yes' : 'No'}</strong></p>
        <button class="btn btn--ghost" id="test-supabase-btn" style="margin-top:1rem">Test Connection</button>
        <div id="test-result" style="margin-top:.75rem"></div>
      </div>
      <div class="settings-card">
        <h3>LocalStorage Demo Data</h3>
        <p>Use these buttons to inspect or clear local demo data.</p>
        <button class="btn btn--ghost btn--sm" id="view-ls-btn">View LocalStorage Data</button>
        <button class="btn btn--danger btn--sm" id="clear-ls-btn" style="margin-left:.5rem">Clear Demo Data</button>
        <div id="ls-result" style="margin-top:.75rem;font-size:.85rem"></div>
      </div>
    </div>`;

  document.getElementById('test-supabase-btn')?.addEventListener('click', async () => {
    const resultEl = document.getElementById('test-result');
    resultEl.textContent = 'Testing…';
    if (!configured) {
      resultEl.innerHTML = '<span class="text-warning">Supabase is not configured. Edit assets/js/config.js first.</span>';
      return;
    }
    const { data, error } = await safeInsert('form_submissions', {
      submission_type: 'diagnostics_test',
      source_page: 'admin',
      name: 'Diagnostics Test',
      email: 'test@test.com',
      status: 'archived',
      payload: { test: true },
    });
    if (error) {
      resultEl.innerHTML = `<span class="text-danger">Error: ${esc(error.message)}</span>`;
    } else {
      resultEl.innerHTML = '<span class="text-success">✓ Connection works! Test row inserted.</span>';
    }
  });

  document.getElementById('view-ls-btn')?.addEventListener('click', () => {
    const lsEl = document.getElementById('ls-result');
    const summary = Object.entries(LS).map(([k, key]) => {
      const data = JSON.parse(localStorage.getItem(key) || '[]');
      return `<strong>${k}:</strong> ${data.length} records`;
    }).join('<br/>');
    lsEl.innerHTML = summary || 'No data.';
  });

  document.getElementById('clear-ls-btn')?.addEventListener('click', () => {
    if (!confirm('Clear all localStorage demo data?')) return;
    Object.values(LS).forEach(key => localStorage.removeItem(key));
    document.getElementById('ls-result').innerHTML = '<span class="text-success">Cleared.</span>';
    toast('LocalStorage demo data cleared.');
  });
}

// ── Event delegation ──────────────────────────────────────────────────────────
function bindTableActions() {
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    const id = btn.dataset.id;

    if (action.startsWith('view-form') || action.startsWith('mark-') || action.startsWith('archive-form') || action === 'log-student') {
      await handleFormAction(action, id);
    } else if (action.startsWith('edit-student') || action.startsWith('archive-student')) {
      await handleStudentAction(action, id);
    } else if (action.startsWith('edit-invoice') || action.startsWith('delete-invoice') || action === 'print-invoice' || action === 'record-payment') {
      await handleInvoiceAction(action, id);
    } else if (action.startsWith('edit-product') || action.startsWith('delete-product')) {
      await handleProductAction(action, id);
    }
  });

  // Close modal via event (for onclick in innerHTML)
  document.addEventListener('closeModal', closeModal);
}

// ── Search ────────────────────────────────────────────────────────────────────
function bindSearch() {
  document.getElementById('student-search')?.addEventListener('input', (e) => {
    loadStudents(e.target.value);
  });
}

// ── Init ──────────────────────────────────────────────────────────────────────
async function initAdmin() {
  initTabs();
  bindTableActions();
  bindSearch();

  // Buttons to open add modals
  document.getElementById('add-student-btn')?.addEventListener('click', openAddStudentModal);
  document.getElementById('add-invoice-btn')?.addEventListener('click', openAddInvoiceModal);
  document.getElementById('add-product-btn')?.addEventListener('click', openAddProductModal);

  // Load initial data for first visible tab
  await loadForms();

  // Tab-specific data loading
  document.querySelectorAll('[data-tab]').forEach(tab => {
    tab.addEventListener('click', () => {
      const t = tab.dataset.tab;
      if (t === 'forms') loadForms();
      if (t === 'students') loadStudents();
      if (t === 'invoices') loadInvoices();
      if (t === 'payments') { loadInvoices().then(() => loadPayments()); }
      if (t === 'products') loadProducts();
      if (t === 'settings') renderSettings();
    });
  });
}

export { initAdmin };
