// Ajay's Art - Shop & Cart
import { FALLBACK_PRODUCTS } from './data.js';
import { isSupabaseConfigured, safeSelect } from './supabase-client.js';
import { wireForm } from './forms.js';

const CART_KEY = 'ajays_cart';

// ── Cart ──────────────────────────────────────────────────────────────────────

function getCart() {
  return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  renderCartBadge();
}

function addToCart(product) {
  const cart = getCart();
  const existing = cart.find(i => i.id === product.id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  saveCart(cart);
  showCartNotice(`"${product.title}" added to cart.`);
}

function removeFromCart(id) {
  saveCart(getCart().filter(i => i.id !== id));
  renderCartDrawer();
}

function updateQty(id, qty) {
  const cart = getCart();
  const item = cart.find(i => i.id === id);
  if (item) item.qty = Math.max(1, parseInt(qty, 10) || 1);
  saveCart(cart);
  renderCartDrawer();
}

function cartTotal() {
  return getCart().reduce((sum, i) => sum + i.price * i.qty, 0);
}

function renderCartBadge() {
  const badge = document.getElementById('cart-badge');
  if (!badge) return;
  const count = getCart().reduce((n, i) => n + i.qty, 0);
  badge.textContent = count;
  badge.style.display = count > 0 ? 'inline-flex' : 'none';
}

function showCartNotice(msg) {
  const el = document.getElementById('cart-notice');
  if (!el) return;
  el.textContent = msg;
  el.style.display = 'block';
  setTimeout(() => { el.style.display = 'none'; }, 3000);
}

// ── Cart drawer ───────────────────────────────────────────────────────────────

function renderCartDrawer() {
  const container = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total');
  if (!container) return;

  const cart = getCart();
  if (cart.length === 0) {
    container.innerHTML = '<p class="muted">Your cart is empty.</p>';
    if (totalEl) totalEl.textContent = '$0.00';
    return;
  }

  container.innerHTML = cart.map(item => `
    <div class="cart-item" data-id="${item.id}">
      <div class="cart-item__info">
        <strong>${item.title}</strong>
        <span class="muted">$${item.price.toFixed(2)}</span>
      </div>
      <div class="cart-item__controls">
        <button class="btn btn--sm btn--ghost" data-qty-minus="${item.id}">−</button>
        <input type="number" min="1" value="${item.qty}" class="cart-qty-input" data-qty-input="${item.id}" />
        <button class="btn btn--sm btn--ghost" data-qty-plus="${item.id}">+</button>
        <button class="btn btn--sm btn--danger" data-remove="${item.id}">Remove</button>
      </div>
      <div class="cart-item__subtotal">$${(item.price * item.qty).toFixed(2)}</div>
    </div>
  `).join('');

  if (totalEl) totalEl.textContent = `$${cartTotal().toFixed(2)}`;

  // Populate hidden checkout field
  const cartDataInput = document.getElementById('cart-data-input');
  if (cartDataInput) cartDataInput.value = JSON.stringify(cart);
  const cartTotalInput = document.getElementById('cart-total-input');
  if (cartTotalInput) cartTotalInput.value = cartTotal().toFixed(2);
}

function bindCartDrawerEvents() {
  const container = document.getElementById('cart-items');
  if (!container) return;

  container.addEventListener('click', (e) => {
    const id = e.target.dataset.remove;
    const minus = e.target.dataset.qtyMinus;
    const plus = e.target.dataset.qtyPlus;
    if (id) removeFromCart(id);
    if (minus) {
      const cart = getCart();
      const item = cart.find(i => i.id === minus);
      if (item) { item.qty = Math.max(1, item.qty - 1); saveCart(cart); renderCartDrawer(); }
    }
    if (plus) {
      const cart = getCart();
      const item = cart.find(i => i.id === plus);
      if (item) { item.qty += 1; saveCart(cart); renderCartDrawer(); }
    }
  });

  container.addEventListener('change', (e) => {
    const id = e.target.dataset.qtyInput;
    if (id) updateQty(id, e.target.value);
  });
}

// ── Cart drawer toggle ────────────────────────────────────────────────────────

function bindCartToggle() {
  const toggle = document.getElementById('cart-toggle');
  const drawer = document.getElementById('cart-drawer');
  const close = document.getElementById('cart-close');
  const overlay = document.getElementById('cart-overlay');

  function openCart() {
    if (drawer) drawer.classList.add('open');
    if (overlay) overlay.style.display = 'block';
    renderCartDrawer();
  }
  function closeCart() {
    if (drawer) drawer.classList.remove('open');
    if (overlay) overlay.style.display = 'none';
  }

  if (toggle) toggle.addEventListener('click', openCart);
  if (close) close.addEventListener('click', closeCart);
  if (overlay) overlay.addEventListener('click', closeCart);
}

// ── Product grid ──────────────────────────────────────────────────────────────

async function loadProducts() {
  if (isSupabaseConfigured()) {
    const { data, error } = await safeSelect('products', {
      filters: { status: 'active' },
      order: { column: 'created_at', ascending: false },
    });
    if (!error && data && data.length > 0) return data;
  }
  return FALLBACK_PRODUCTS;
}

function renderProducts(products, containerId = 'product-grid') {
  const grid = document.getElementById(containerId);
  if (!grid) return;

  const categories = [...new Set(products.map(p => p.category))].filter(Boolean);

  grid.innerHTML = products.map(p => `
    <div class="product-card" data-category="${p.category || ''}">
      <div class="product-card__img">
        <img src="${p.image_url || 'assets/img/placeholder-art-1.jpg'}" alt="${p.title}" loading="lazy" />
      </div>
      <div class="product-card__body">
        <span class="product-card__cat">${p.category || ''}</span>
        <h3 class="product-card__title">${p.title}</h3>
        <p class="product-card__desc">${p.description || ''}</p>
        <div class="product-card__footer">
          <strong class="product-card__price">$${parseFloat(p.price || 0).toFixed(2)}</strong>
          <button class="btn btn--accent btn--sm" data-add-to-cart='${JSON.stringify({ id: p.id, title: p.title, price: parseFloat(p.price || 0), image_url: p.image_url || '' })}'>Add to Cart</button>
        </div>
      </div>
    </div>
  `).join('');

  grid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-add-to-cart]');
    if (btn) {
      const product = JSON.parse(btn.dataset.addToCart);
      addToCart(product);
    }
  });

  // Category filter
  const filterEl = document.getElementById('category-filter');
  if (filterEl && categories.length > 0) {
    filterEl.innerHTML = `<button class="btn btn--ghost btn--sm active" data-cat="">All</button>` +
      categories.map(c => `<button class="btn btn--ghost btn--sm" data-cat="${c}">${c}</button>`).join('');

    filterEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cat]');
      if (!btn) return;
      filterEl.querySelectorAll('[data-cat]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.dataset.cat;
      grid.querySelectorAll('.product-card').forEach(card => {
        card.style.display = (!cat || card.dataset.category === cat) ? '' : 'none';
      });
    });
  }
}

// ── Init ──────────────────────────────────────────────────────────────────────

async function initShop() {
  renderCartBadge();
  bindCartToggle();
  bindCartDrawerEvents();

  const products = await loadProducts();
  renderProducts(products);

  // Wire checkout form
  const checkoutForm = document.getElementById('checkout-form');
  if (checkoutForm) {
    wireForm(checkoutForm, {
      type: 'shop_order',
      page: 'shop',
      successMessage: 'Your order enquiry has been sent! We will confirm your order shortly.',
    });
  }
}

export { initShop, getCart, addToCart, renderCartBadge };
