// Rain — Archive grid + artwork detail rendering.
import { FALLBACK_ARTWORKS, TIER_LABELS } from './data.js';
import { isSupabaseConfigured, safeSelect } from './supabase-client.js';

async function loadArtworks() {
  if (isSupabaseConfigured()) {
    const { data, error } = await safeSelect('artworks', { order: { column: 'year', ascending: false } });
    if (!error && data && data.length > 0) {
      const { data: editions } = await safeSelect('editions', {});
      return data.map((a) => ({
        ...a,
        editions: (editions || []).filter((e) => e.artwork_id === a.id),
      }));
    }
  }
  return FALLBACK_ARTWORKS;
}

function lowestPrice(artwork) {
  if (!artwork.editions || artwork.editions.length === 0) return null;
  return Math.min(...artwork.editions.map((e) => parseFloat(e.price)));
}

function artworkCard(a) {
  const price = lowestPrice(a);
  const priceLabel = a.tier === 'collector' ? 'On enquiry' : (price ? `From R${price.toLocaleString('en-ZA')}` : '');
  return `
    <a class="art-card fade-in" href="artwork.html?id=${a.id}">
      <div class="art-card__img">
        <span class="art-card__tier">${TIER_LABELS[a.tier] || a.tier}</span>
        <img src="${a.image_url}" alt="${a.title}" loading="lazy" />
      </div>
      <h3 class="art-card__title">${a.title}</h3>
      <div class="art-card__meta">
        <span>${a.year || ''}</span>
        <span class="art-card__price">${priceLabel}</span>
      </div>
    </a>
  `;
}

async function renderArchiveGrid(containerId = 'archive-grid', filterBarId = 'archive-filters') {
  const grid = document.getElementById(containerId);
  if (!grid) return;
  const artworks = await loadArtworks();
  grid.innerHTML = artworks.map(artworkCard).join('');

  const filterBar = document.getElementById(filterBarId);
  if (filterBar) {
    const tiers = ['all', 'open', 'limited', 'collector'];
    filterBar.innerHTML = tiers.map((t) => `
      <button data-tier="${t}" class="${t === 'all' ? 'active' : ''}">${t === 'all' ? 'All Works' : TIER_LABELS[t]}</button>
    `).join('');
    filterBar.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-tier]');
      if (!btn) return;
      filterBar.querySelectorAll('button').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const tier = btn.dataset.tier;
      const filtered = tier === 'all' ? artworks : artworks.filter((a) => a.tier === tier);
      grid.innerHTML = filtered.map(artworkCard).join('');
    });
  }
}

async function renderFeatured(containerId = 'featured-grid', limit = 3) {
  const grid = document.getElementById(containerId);
  if (!grid) return;
  const artworks = await loadArtworks();
  const featured = artworks.slice(0, limit);
  grid.innerHTML = featured.map((a) => `
    <a class="art-card fade-in" href="artwork.html?id=${a.id}">
      <div class="art-card__img">
        <span class="art-card__tier">${TIER_LABELS[a.tier] || a.tier}</span>
        <img src="${a.image_url}" alt="${a.title}" loading="lazy" />
      </div>
      <h3 class="art-card__title">${a.title}</h3>
      <p>${a.story || ''}</p>
    </a>
  `).join('');
}

async function getArtworkById(id) {
  const artworks = await loadArtworks();
  return artworks.find((a) => String(a.id) === String(id));
}

export { loadArtworks, renderArchiveGrid, renderFeatured, getArtworkById, lowestPrice, artworkCard };
