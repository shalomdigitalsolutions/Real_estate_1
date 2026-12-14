/* ==========================================================================
   IndiaPropertyHub - Property Formatting, Card Renderers & Location Dropdowns
   ========================================================================== */

(function (global) {
  'use strict';

  function basePrefix() {
    if (typeof global.IPH_BASE === 'string') return global.IPH_BASE;
    const p = window.location.pathname;
    if (/\/(customer|agent|admin)\//i.test(p)) return '../';
    return '';
  }

  function resolveAsset(path) {
    if (!path) return basePrefix() + 'assets/images/icons/fallback-property.svg';
    if (/^(https?:|data:|blob:)/i.test(path)) return path;
    return basePrefix() + path.replace(/^\.?\//, '');
  }

  function formatINR(amount, priceType) {
    const num = Number(amount) || 0;
    if (priceType === 'rent') {
      if (num >= 100000) {
        return '₹' + (num / 100000).toFixed(2).replace(/\.00$/, '') + ' Lakhs / Mo';
      }
      return '₹' + num.toLocaleString('en-IN') + ' / Month';
    }
    if (num >= 10000000) {
      return '₹' + (num / 10000000).toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1') + ' Crore';
    }
    if (num >= 100000) {
      return '₹' + (num / 100000).toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1') + ' Lakhs';
    }
    return '₹' + num.toLocaleString('en-IN');
  }

  function formatINRFull(amount) {
    const num = Number(amount) || 0;
    return '₹' + num.toLocaleString('en-IN');
  }

  function formatDateDDMMYYYY(isoOrStr) {
    if (!isoOrStr) return '';
    if (/^\d{2}-\d{2}-\d{4}$/.test(isoOrStr)) return isoOrStr;
    const d = new Date(isoOrStr);
    if (Number.isNaN(d.getTime())) return isoOrStr;
    return `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`;
  }

  function getCategoryBadgeClass(cat) {
    if (cat === 'Rent') return 'badge-rent';
    if (cat === 'Commercial') return 'badge-commercial';
    if (cat === 'Plots & Land') return 'badge-plot';
    if (cat === 'New Projects') return 'badge-project';
    return 'badge-sale';
  }

  function getCategoryBadgeText(p) {
    if (p.category === 'Buy') return 'For Sale';
    if (p.category === 'Rent') return 'For Rent';
    return p.category;
  }

  function renderPropertyCard(p) {
    const store = global.IPHStore.getAll();
    const isFav = store.favourites.includes(p.id);
    const isComp = store.comparisons.includes(p.id);
    const imgSrc = resolveAsset(p.images && p.images[0]);
    const fallback = resolveAsset('assets/images/icons/fallback-property.svg');
    const bhkLabel = p.bhk > 0 ? `${p.bhk} BHK` : p.type;
    const psf = p.area > 0 && p.priceType !== 'rent'
      ? `₹${Math.round(p.price / p.area).toLocaleString('en-IN')}/${p.areaUnit.replace('.', '')}`
      : (p.possession || '');

    return `
      <article class="property-card" data-property-id="${p.id}">
        <div class="property-media">
          <a href="${basePrefix()}property-details.html?id=${encodeURIComponent(p.id)}">
            <img src="${imgSrc}" alt="${escapeHtml(p.title)}" loading="lazy" onerror="this.onerror=null;this.src='${fallback}';">
          </a>
          <div class="badge-row">
            ${p.featured ? '<span class="badge badge-featured">Featured</span>' : ''}
            <span class="badge ${getCategoryBadgeClass(p.category)}">${getCategoryBadgeText(p)}</span>
            ${p.verified ? '<span class="badge badge-verified">Verified</span>' : ''}
          </div>
          <button type="button" class="fav-icon-btn ${isFav ? 'active' : ''}" data-fav-id="${p.id}" aria-label="Save property to favourites" title="Save to Favourites">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
          </button>
        </div>
        <div class="property-body">
          <div class="property-price-row">
            <span class="property-price">${formatINR(p.price, p.priceType)}</span>
            <span class="property-psf">${escapeHtml(psf)}</span>
          </div>
          <a href="${basePrefix()}property-details.html?id=${encodeURIComponent(p.id)}" class="property-title">${escapeHtml(p.title)}</a>
          <div class="property-location">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
            <span>${escapeHtml(p.locality)}, ${escapeHtml(p.city)}</span>
          </div>
          <div class="property-specs">
            <span class="spec-item" title="Configuration">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 4v16"/><path d="M2 8h18a2 2 0 0 1 2 2v10"/><path d="M2 17h20"/><path d="M6 8v9"/></svg>
              ${escapeHtml(bhkLabel)}
            </span>
            <span class="spec-item" title="Area">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>
              ${p.area.toLocaleString('en-IN')} ${escapeHtml(p.areaUnit)}
            </span>
            <span class="spec-item" title="Parking">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/></svg>
              ${escapeHtml(p.parking || 'Available')}
            </span>
          </div>
          <div class="property-footer">
            <button type="button" class="compare-toggle-btn ${isComp ? 'active' : ''}" data-compare-id="${p.id}">
              <span>${isComp ? '✓ Compared' : '+ Compare'}</span>
            </button>
            <a href="${basePrefix()}property-details.html?id=${encodeURIComponent(p.id)}" class="btn btn-primary btn-sm">View Details</a>
          </div>
        </div>
      </article>
    `;
  }

  function renderCityCard(c) {
    const imgSrc = resolveAsset(c.image);
    const fallback = resolveAsset('assets/images/icons/fallback-property.svg');
    return `
      <a class="city-card" href="${basePrefix()}property-listing.html?city=${encodeURIComponent(c.name)}">
        <img src="${imgSrc}" alt="${escapeHtml(c.name)} skyline" loading="lazy" onerror="this.onerror=null;this.src='${fallback}';">
        <div class="city-card-overlay">
          <div class="city-card-name">${escapeHtml(c.name)}</div>
          <div class="city-card-count">${escapeHtml(c.count)}</div>
        </div>
      </a>
    `;
  }

  function renderProjectCard(proj) {
    const imgSrc = resolveAsset(proj.image);
    const fallback = resolveAsset('assets/images/icons/fallback-property.svg');
    return `
      <article class="project-card">
        <div class="project-media">
          <img src="${imgSrc}" alt="${escapeHtml(proj.name)}" loading="lazy" onerror="this.onerror=null;this.src='${fallback}';">
          <div class="badge-row">
            <span class="badge badge-project">RERA Registered</span>
            <span class="badge badge-verified">${escapeHtml(proj.possession)}</span>
          </div>
        </div>
        <div class="project-body">
          <span class="project-builder">${escapeHtml(proj.builder)}</span>
          <h3 class="project-name">${escapeHtml(proj.name)}</h3>
          <div class="property-location" style="margin-bottom:4px;">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
            <span>${escapeHtml(proj.location)}</span>
          </div>
          <div class="project-price">${escapeHtml(proj.priceRange)}</div>
          <div class="project-meta">${escapeHtml(proj.config)}</div>
          <div class="project-meta" style="font-size:0.76rem;">RERA ID: ${escapeHtml(proj.rera)}</div>
          <div style="margin-top:auto; padding-top:12px;">
            <a href="${basePrefix()}property-listing.html?city=${encodeURIComponent(proj.city)}" class="btn btn-outline btn-sm" style="width:100%;">Explore Project Properties</a>
          </div>
        </div>
      </article>
    `;
  }

  function initLocationDropdowns(opts) {
    const stateEl = document.getElementById(opts.stateId);
    const districtEl = opts.districtId ? document.getElementById(opts.districtId) : null;
    const cityEl = opts.cityId ? document.getElementById(opts.cityId) : null;
    const localityEl = opts.localityId ? document.getElementById(opts.localityId) : null;
    const pinEl = opts.pinId ? document.getElementById(opts.pinId) : null;

    if (!stateEl) return;
    const locations = global.IPHStore.getAll().locations || [];

    function populateStates() {
      const current = stateEl.value;
      stateEl.innerHTML = `<option value="">${opts.statePlaceholder || 'All States & UTs'}</option>` +
        locations.map(st => `<option value="${escapeHtml(st.name)}">${escapeHtml(st.name)} (${st.type})</option>`).join('');
      if (current) stateEl.value = current;
    }

    function getSelectedStateObj() {
      return locations.find(s => s.name === stateEl.value) || null;
    }

    function populateDistricts() {
      if (!districtEl) return;
      const st = getSelectedStateObj();
      const districts = st ? st.districts : locations.flatMap(s => s.districts);
      districtEl.innerHTML = `<option value="">${opts.districtPlaceholder || 'All Districts'}</option>` +
        districts.map(d => `<option value="${escapeHtml(d.name)}">${escapeHtml(d.name)}</option>`).join('');
    }

    function populateCities() {
      if (!cityEl) return;
      const st = getSelectedStateObj();
      let cityNames = [];
      if (districtEl && districtEl.value && st) {
        const dist = st.districts.find(d => d.name === districtEl.value);
        if (dist) cityNames = dist.cities.map(c => c.name);
      } else if (st) {
        cityNames = st.districts.flatMap(d => d.cities.map(c => c.name));
      } else {
        cityNames = locations.flatMap(s => s.districts.flatMap(d => d.cities.map(c => c.name)));
      }
      const uniqueCities = [...new Set(cityNames)];
      cityEl.innerHTML = `<option value="">${opts.cityPlaceholder || 'All Cities'}</option>` +
        uniqueCities.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
    }

    function populateLocalities() {
      if (!localityEl) return;
      const selectedCity = cityEl ? cityEl.value : '';
      const selectedState = stateEl.value;
      let locs = [];
      locations.forEach(s => {
        if (selectedState && s.name !== selectedState) return;
        s.districts.forEach(d => {
          d.cities.forEach(c => {
            if (selectedCity && c.name !== selectedCity) return;
            locs = locs.concat(c.localities);
          });
        });
      });
      if (localityEl.tagName === 'SELECT') {
        localityEl.innerHTML = `<option value="">${opts.localityPlaceholder || 'All Localities'}</option>` +
          locs.map(l => `<option value="${escapeHtml(l.name)}" data-pin="${escapeHtml(l.pin)}">${escapeHtml(l.name)} (${escapeHtml(l.pin)})</option>`).join('');
      }
    }

    populateStates();
    populateDistricts();
    populateCities();
    populateLocalities();

    stateEl.addEventListener('change', () => {
      populateDistricts();
      populateCities();
      populateLocalities();
      if (typeof opts.onChange === 'function') opts.onChange();
    });

    if (districtEl) {
      districtEl.addEventListener('change', () => {
        populateCities();
        populateLocalities();
        if (typeof opts.onChange === 'function') opts.onChange();
      });
    }

    if (cityEl) {
      cityEl.addEventListener('change', () => {
        populateLocalities();
        if (typeof opts.onChange === 'function') opts.onChange();
      });
    }

    if (localityEl) {
      localityEl.addEventListener('change', () => {
        if (pinEl && localityEl.tagName === 'SELECT') {
          const opt = localityEl.options[localityEl.selectedIndex];
          if (opt && opt.dataset.pin) pinEl.value = opt.dataset.pin;
        }
        if (typeof opts.onChange === 'function') opts.onChange();
      });
    }
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  global.IPHUI = {
    basePrefix,
    resolveAsset,
    formatINR,
    formatINRFull,
    formatDateDDMMYYYY,
    renderPropertyCard,
    renderCityCard,
    renderProjectCard,
    initLocationDropdowns,
    escapeHtml
  };
})(window);
