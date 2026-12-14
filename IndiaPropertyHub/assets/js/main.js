/* ==========================================================================
   IndiaPropertyHub - Shared Header/Footer, Toast, Favourites, Compare & Home
   ========================================================================== */

(function (global) {
  'use strict';

  function showToast(msg, type = 'info') {
    let container = document.getElementById('iphToastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'iphToastContainer';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = msg;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 220);
    }, 3200);
  }

  function renderPublicShell() {
    const headerMount = document.getElementById('iph-header');
    const footerMount = document.getElementById('iph-footer');
    const prefix = global.IPHUI.basePrefix();
    const store = global.IPHStore.getAll();
    const session = global.IPHAuth.getSession();
    const currentFile = window.location.pathname.split('/').pop() || 'index.html';

    const navItems = [
      { label: 'Home', href: 'index.html' },
      { label: 'Buy', href: 'buy-properties.html' },
      { label: 'Rent', href: 'rent-properties.html' },
      { label: 'Commercial', href: 'commercial.html' },
      { label: 'Plots & Land', href: 'plots-land.html' },
      { label: 'New Projects', href: 'new-projects.html' },
      { label: 'Agents', href: 'agents.html' },
      { label: 'Saved Properties', href: 'saved-properties.html', badgeId: 'navSavedCount', badgeVal: store.favourites.length }
    ];

    if (headerMount) {
      const accountHref = session ? global.IPHAuth.getDashboardUrl(session.role) : `${prefix}login.html`;
      const accountLabel = session ? `${session.name.split(' ')[0]} (${session.role})` : 'Login / Register';

      headerMount.innerHTML = `
        <div class="prototype-notice">
          <strong>Frontend Prototype Mode:</strong> Sample Indian listings, LocalStorage persistence &amp; demo authentication only (not production security).
        </div>
        <div class="top-bar">
          <div class="container top-bar-inner">
            <div class="top-bar-left">
              <a href="tel:+9118001204800" class="top-bar-item">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                <span>+91 1800-120-4800</span>
              </a>
              <span class="top-bar-divider"></span>
              <a href="mailto:support@indiapropertyhub.in" class="top-bar-item top-bar-email">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                <span>support@indiapropertyhub.in</span>
              </a>
            </div>
            <div class="top-bar-right">
              <a href="${prefix}admin/index.html" class="top-bar-item">Super Admin</a>
              <span class="top-bar-divider"></span>
              <a href="${prefix}agent/dashboard.html" class="top-bar-item">Agent Portal</a>
              <span class="top-bar-divider"></span>
              ${session
                ? `<a href="${accountHref}" class="top-bar-item"><strong>Dashboard: ${global.IPHUI.escapeHtml(session.name.split(' ')[0])}</strong></a>
                   <span class="top-bar-divider"></span>
                   <button type="button" class="top-bar-item" id="topLogoutBtn">Logout</button>`
                : `<a href="${prefix}login.html" class="top-bar-item">Login</a>
                   <span class="top-bar-divider"></span>
                   <a href="${prefix}register.html" class="top-bar-item">Register</a>`
              }
            </div>
          </div>
        </div>
        <header class="site-header">
          <div class="container navbar">
            <a href="${prefix}index.html" class="brand-logo">
              <img src="${prefix}assets/images/logo/logo.svg" alt="IndiaPropertyHub Logo">
            </a>
            <nav class="nav-links" aria-label="Main navigation">
              ${navItems.map(item => `
                <a href="${prefix}${item.href}" class="nav-link ${currentFile === item.href ? 'active' : ''}">
                  ${item.label}
                  ${item.badgeId ? `<span class="saved-badge" id="${item.badgeId}">${item.badgeVal}</span>` : ''}
                </a>
              `).join('')}
            </nav>
            <div class="nav-actions">
              <a href="${accountHref}" class="btn btn-outline btn-sm auth-desktop-only">${global.IPHUI.escapeHtml(accountLabel)}</a>
              <a href="${prefix}post-property.html" class="btn btn-gold btn-sm">Post Property <span class="free-pill">Free</span></a>
              <button type="button" class="hamburger-btn" id="mobileMenuBtn" aria-label="Open Menu">
                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>
              </button>
            </div>
          </div>
        </header>
        <div class="mobile-nav-overlay" id="mobileNavOverlay"></div>
        <aside class="mobile-nav-drawer" id="mobileNavDrawer" aria-label="Mobile Navigation">
          <div class="mobile-nav-header">
            <img src="${prefix}assets/images/logo/logo.svg" alt="IndiaPropertyHub" style="height:34px;">
            <button type="button" id="mobileCloseBtn" style="font-size:1.5rem;color:var(--navy);">&times;</button>
          </div>
          <div class="mobile-nav-list">
            ${navItems.map(item => `
              <a href="${prefix}${item.href}" class="nav-link ${currentFile === item.href ? 'active' : ''}">
                <span>${item.label}</span>
                ${item.badgeId ? `<span class="saved-badge">${item.badgeVal}</span>` : ''}
              </a>
            `).join('')}
            <a href="${prefix}compare-properties.html" class="nav-link">Compare Properties</a>
            <a href="${prefix}cities.html" class="nav-link">Popular Cities</a>
            <a href="${prefix}post-property.html" class="nav-link">Post Property</a>
            <hr style="border:none;border-top:1px solid var(--border);margin:8px 0;">
            <a href="${accountHref}" class="btn btn-primary" style="width:100%;">${global.IPHUI.escapeHtml(accountLabel)}</a>
            <a href="${prefix}agent/dashboard.html" class="btn btn-outline" style="width:100%;margin-top:6px;">Owner / Agent Portal</a>
            <a href="${prefix}admin/index.html" class="btn btn-ghost" style="width:100%;margin-top:6px;">Super Admin Panel</a>
          </div>
        </aside>
      `;

      const mobileBtn = document.getElementById('mobileMenuBtn');
      const mobileClose = document.getElementById('mobileCloseBtn');
      const overlay = document.getElementById('mobileNavOverlay');
      const drawer = document.getElementById('mobileNavDrawer');

      function closeDrawer() {
        overlay && overlay.classList.remove('open');
        drawer && drawer.classList.remove('open');
      }

      mobileBtn && mobileBtn.addEventListener('click', () => {
        overlay.classList.add('open');
        drawer.classList.add('open');
      });
      mobileClose && mobileClose.addEventListener('click', closeDrawer);
      overlay && overlay.addEventListener('click', closeDrawer);

      const logoutBtn = document.getElementById('topLogoutBtn');
      if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
          global.IPHAuth.logout();
          showToast('Logged out of demo session.', 'success');
          setTimeout(() => { window.location.href = `${prefix}index.html`; }, 400);
        });
      }
    }

    if (footerMount) {
      footerMount.innerHTML = `
        <footer class="site-footer">
          <div class="container">
            <div class="footer-grid">
              <div>
                <img src="${prefix}assets/images/logo/logo-white.svg" alt="IndiaPropertyHub" style="height:42px;margin-bottom:14px;">
                <p style="font-size:0.86rem;line-height:1.65;color:#94A3B8;">
                  IndiaPropertyHub is India’s modern digital real estate marketplace connecting buyers, tenants, owners, and RERA-verified agents across 28 States and 8 Union Territories.
                </p>
                <div class="social-row">
                  <a href="${prefix}contact.html" class="social-btn" aria-label="Facebook">FB</a>
                  <a href="${prefix}contact.html" class="social-btn" aria-label="Instagram">IG</a>
                  <a href="${prefix}contact.html" class="social-btn" aria-label="LinkedIn">IN</a>
                  <a href="${prefix}contact.html" class="social-btn" aria-label="YouTube">YT</a>
                </div>
              </div>
              <div>
                <div class="footer-title">Explore Properties</div>
                <ul class="footer-links">
                  <li><a href="${prefix}buy-properties.html">Buy Properties</a></li>
                  <li><a href="${prefix}rent-properties.html">Rent Properties</a></li>
                  <li><a href="${prefix}commercial.html">Commercial Spaces</a></li>
                  <li><a href="${prefix}plots-land.html">Plots &amp; Land</a></li>
                  <li><a href="${prefix}new-projects.html">New Projects</a></li>
                </ul>
              </div>
              <div>
                <div class="footer-title">Popular Cities</div>
                <ul class="footer-links">
                  <li><a href="${prefix}property-listing.html?city=Hyderabad">Hyderabad</a></li>
                  <li><a href="${prefix}property-listing.html?city=Bengaluru">Bengaluru</a></li>
                  <li><a href="${prefix}property-listing.html?city=Mumbai">Mumbai</a></li>
                  <li><a href="${prefix}property-listing.html?city=Chennai">Chennai</a></li>
                  <li><a href="${prefix}property-listing.html?city=Vijayawada">Vijayawada</a></li>
                  <li><a href="${prefix}cities.html">All 12+ Cities →</a></li>
                </ul>
              </div>
              <div>
                <div class="footer-title">Company &amp; Support</div>
                <ul class="footer-links">
                  <li><a href="${prefix}about.html">About Us</a></li>
                  <li><a href="${prefix}contact.html">Contact Us</a></li>
                  <li><a href="${prefix}faq.html">Help &amp; FAQ</a></li>
                  <li><a href="${prefix}privacy-policy.html">Privacy Policy</a></li>
                  <li><a href="${prefix}terms.html">Terms &amp; Conditions</a></li>
                </ul>
              </div>
              <div>
                <div class="footer-title">Portals &amp; Tools</div>
                <ul class="footer-links">
                  <li><a href="${prefix}customer/dashboard.html">Customer Dashboard</a></li>
                  <li><a href="${prefix}agent/dashboard.html">Owner &amp; Agent Portal</a></li>
                  <li><a href="${prefix}admin/index.html">Super Admin Panel</a></li>
                  <li><a href="${prefix}compare-properties.html">Compare Properties</a></li>
                  <li><a href="${prefix}post-property.html">Post Property Free</a></li>
                </ul>
              </div>
            </div>
            <div class="footer-bottom">
              <span>© 2026 IndiaPropertyHub. All rights reserved. Currency: INR (₹) · Timezone: Asia/Kolkata</span>
              <span>Frontend Prototype · Sample Demo Data &amp; LocalStorage Persistence</span>
            </div>
          </div>
        </footer>
      `;
    }

    ensureCompareTray();
  }

  function ensureCompareTray() {
    let tray = document.getElementById('iphCompareTray');
    if (!tray) {
      tray = document.createElement('div');
      tray.id = 'iphCompareTray';
      tray.className = 'compare-tray';
      document.body.appendChild(tray);
    }
    const store = global.IPHStore.getAll();
    const prefix = global.IPHUI.basePrefix();
    const count = store.comparisons.length;
    if (count > 0 && !/\/(admin|agent)\//i.test(window.location.pathname)) {
      tray.classList.add('visible');
      tray.innerHTML = `
        <span style="font-size:0.86rem;font-weight:600;">${count} Propert${count === 1 ? 'y' : 'ies'} in Compare</span>
        <div style="display:flex;gap:8px;align-items:center;">
          <a href="${prefix}compare-properties.html" class="btn btn-gold btn-sm">Compare Now</a>
          <button type="button" id="clearCompareTrayBtn" style="color:#CBD5E1;font-size:0.8rem;padding:4px 8px;">Clear</button>
        </div>
      `;
      document.getElementById('clearCompareTrayBtn').addEventListener('click', () => {
        const s = global.IPHStore.getAll();
        s.comparisons = [];
        global.IPHStore.saveAll(s);
        ensureCompareTray();
        document.querySelectorAll('[data-compare-id]').forEach(b => {
          b.classList.remove('active');
          b.innerHTML = '<span>+ Compare</span>';
        });
        showToast('Comparison list cleared.');
      });
    } else {
      tray.classList.remove('visible');
    }
  }

  function updateSavedCounters() {
    const count = global.IPHStore.getAll().favourites.length;
    const badge = document.getElementById('navSavedCount');
    if (badge) badge.textContent = count;
  }

  // Global event delegation for Favourite & Compare buttons
  document.addEventListener('click', function (e) {
    const favBtn = e.target.closest('[data-fav-id]');
    if (favBtn) {
      e.preventDefault();
      const id = favBtn.dataset.favId;
      const added = global.IPHStore.toggleFavourite(id);
      favBtn.classList.toggle('active', added);
      const svg = favBtn.querySelector('svg');
      if (svg) svg.setAttribute('fill', added ? 'currentColor' : 'none');
      updateSavedCounters();
      showToast(added ? 'Property saved to Favourites!' : 'Removed from Favourites.', added ? 'success' : 'info');
      if (typeof global.onFavouritesChanged === 'function') global.onFavouritesChanged();
      return;
    }

    const compBtn = e.target.closest('[data-compare-id]');
    if (compBtn) {
      e.preventDefault();
      const id = compBtn.dataset.compareId;
      const res = global.IPHStore.toggleCompare(id);
      if (res.limitReached) {
        showToast('You can compare up to 4 properties at a time.', 'error');
        return;
      }
      compBtn.classList.toggle('active', res.added);
      compBtn.innerHTML = `<span>${res.added ? '✓ Compared' : '+ Compare'}</span>`;
      ensureCompareTray();
      showToast(res.added ? 'Added to property comparison.' : 'Removed from comparison.', res.added ? 'success' : 'info');
    }
  });

  function initHomepage() {
    if (!document.getElementById('homeSearchForm')) return;

    const store = global.IPHStore.getAll();
    const activeProps = global.IPHStore.getProperties(false);

    // Search tabs
    let activeCategory = 'Buy';
    document.querySelectorAll('#homeSearchTabs .search-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('#homeSearchTabs .search-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        activeCategory = tab.dataset.category;
      });
    });

    // Dependent dropdowns for homepage search
    global.IPHUI.initLocationDropdowns({
      stateId: 'heroState',
      cityId: 'heroCity',
      statePlaceholder: 'All India States',
      cityPlaceholder: 'All Cities'
    });

    document.getElementById('homeSearchForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const params = new URLSearchParams();
      if (activeCategory) params.set('category', activeCategory);
      const st = document.getElementById('heroState').value;
      const ct = document.getElementById('heroCity').value;
      const loc = document.getElementById('heroLocality').value.trim();
      const type = document.getElementById('heroType').value;
      const budget = document.getElementById('heroBudget').value;
      const bhk = document.getElementById('heroBhk').value;

      if (st) params.set('state', st);
      if (ct) params.set('city', ct);
      if (loc) params.set('q', loc);
      if (type) params.set('type', type);
      if (budget) params.set('maxPrice', budget);
      if (bhk) params.set('bhk', bhk);

      window.location.href = `property-listing.html?${params.toString()}`;
    });

    // Featured properties (showcase top 8 active properties)
    const featuredContainer = document.getElementById('featuredPropertiesGrid');
    if (featuredContainer) {
      const featured = activeProps.filter(p => p.featured).slice(0, 8);
      const list = featured.length ? featured : activeProps.slice(0, 8);
      featuredContainer.innerHTML = list.map(p => global.IPHUI.renderPropertyCard(p)).join('');
    }

    // Popular Cities
    const citiesContainer = document.getElementById('popularCitiesGrid');
    if (citiesContainer) {
      citiesContainer.innerHTML = store.cities.map(c => global.IPHUI.renderCityCard(c)).join('');
    }

    // Premium Projects
    const projectsContainer = document.getElementById('premiumProjectsGrid');
    if (projectsContainer) {
      projectsContainer.innerHTML = store.projects.slice(0, 3).map(pr => global.IPHUI.renderProjectCard(pr)).join('');
    }

    // Testimonials
    const testContainer = document.getElementById('testimonialsGrid');
    if (testContainer) {
      testContainer.innerHTML = store.testimonials.map(t => `
        <article class="testimonial-card">
          <div class="rating-stars">${'★'.repeat(t.rating || 5)}</div>
          <p class="testimonial-text">“${global.IPHUI.escapeHtml(t.review)}”</p>
          <div class="testimonial-author">
            <div class="avatar-circle">${global.IPHUI.escapeHtml(t.name.split(' ').map(w => w[0]).join('').slice(0, 2))}</div>
            <div>
              <strong style="display:block;font-size:0.94rem;color:var(--navy);">${global.IPHUI.escapeHtml(t.name)}</strong>
              <span style="font-size:0.8rem;color:var(--text-muted);">${global.IPHUI.escapeHtml(t.city)}, India</span>
            </div>
          </div>
        </article>
      `).join('');
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderPublicShell();
    initHomepage();
  });

  global.IPHApp = {
    showToast,
    renderPublicShell,
    ensureCompareTray,
    updateSavedCounters
  };
})(window);
