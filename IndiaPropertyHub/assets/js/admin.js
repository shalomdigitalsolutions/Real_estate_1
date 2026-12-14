/* ==========================================================================
   IndiaPropertyHub - Super Admin SaaS Dashboard & CRUD Controls
   ========================================================================== */

(function (global) {
  'use strict';

  function initAdminShell(activeId) {
    const sidebar = document.getElementById('adminSidebar');
    const topbar = document.getElementById('adminTopbar');
    const overlay = document.getElementById('adminOverlay');
    const store = global.IPHStore.getAll();
    const pendingProps = store.properties.filter(p => p.status === 'pending').length;
    const pendingAgents = store.agents.filter(a => a.status === 'pending').length;

    const groups = [
      {
        title: 'Overview',
        items: [
          { id: 'dashboard', label: 'Dashboard', href: 'index.html' },
          { id: 'reports', label: 'Reports & Analytics', href: 'reports.html' }
        ]
      },
      {
        title: 'Inventory & Approvals',
        items: [
          { id: 'properties', label: 'Property Management', href: 'properties.html', count: store.properties.length },
          { id: 'approvals', label: 'Property Approvals', href: 'approvals.html', count: pendingProps },
          { id: 'rera', label: 'RERA Verification', href: 'agents.html?tab=rera' },
          { id: 'locations', label: 'Location Management', href: 'locations.html' }
        ]
      },
      {
        title: 'Users & CRM',
        items: [
          { id: 'customers', label: 'Customer Management', href: 'customers.html', count: store.users.filter(u => u.role === 'customer').length },
          { id: 'agents', label: 'Agent Management', href: 'agents.html', count: pendingAgents || undefined },
          { id: 'builders', label: 'Builder Management', href: 'agents.html?tab=builders' },
          { id: 'enquiries', label: 'Enquiry Management', href: 'enquiries.html', count: store.enquiries.length },
          { id: 'visits', label: 'Site Visit Management', href: 'enquiries.html?tab=visits' }
        ]
      },
      {
        title: 'Revenue & Marketing',
        items: [
          { id: 'subscriptions', label: 'Subscription Plans', href: 'subscriptions.html' },
          { id: 'payments', label: 'Payments', href: 'payments.html' },
          { id: 'banners', label: 'Banner Management', href: 'banners.html' },
          { id: 'ads', label: 'Advertisements', href: 'banners.html?tab=ads' },
          { id: 'testimonials', label: 'Testimonials', href: 'banners.html?tab=testimonials' }
        ]
      },
      {
        title: 'Platform & System',
        items: [
          { id: 'cms', label: 'CMS Management', href: 'settings.html?tab=cms' },
          { id: 'seo', label: 'SEO Management', href: 'settings.html?tab=seo' },
          { id: 'notifications', label: 'Notifications', href: 'settings.html?tab=notifications' },
          { id: 'roles', label: 'Roles & Permissions', href: 'settings.html?tab=roles' },
          { id: 'logs', label: 'Activity Logs', href: 'settings.html?tab=logs' },
          { id: 'settings', label: 'General Settings', href: 'settings.html' }
        ]
      }
    ];

    if (sidebar) {
      sidebar.innerHTML = `
        <div style="padding:4px 8px 14px;border-bottom:1px solid rgba(255,255,255,0.1);margin-bottom:6px;">
          <a href="../index.html"><img src="../assets/images/logo/logo-white.svg" alt="IndiaPropertyHub" style="height:36px;"></a>
          <div style="margin-top:8px;font-size:0.72rem;font-weight:700;color:var(--gold);letter-spacing:0.06em;text-transform:uppercase;">Super Admin Console (Demo)</div>
        </div>
        ${groups.map(g => `
          <div class="admin-sidebar-section">${g.title}</div>
          ${g.items.map(it => `
            <a href="${it.href}" class="admin-nav-link ${activeId === it.id ? 'active' : ''}">
              <span class="admin-nav-link-left">${it.label}</span>
              ${it.count !== undefined ? `<span class="admin-count-pill">${it.count}</span>` : ''}
            </a>
          `).join('')}
        `).join('')}
        <div style="margin-top:16px;padding-top:12px;border-top:1px solid rgba(255,255,255,0.1);display:flex;flex-direction:column;gap:4px;">
          <a href="../index.html" class="admin-nav-link">← Public Website</a>
          <a href="../agent/dashboard.html" class="admin-nav-link">Agent Portal</a>
        </div>
      `;
    }

    if (topbar) {
      topbar.innerHTML = `
        <div style="display:flex;align-items:center;gap:12px;">
          <button type="button" class="sidebar-toggle-btn" id="adminSidebarToggle" aria-label="Toggle Admin Menu">☰</button>
          <div>
            <strong style="color:var(--navy);font-size:1rem;">IndiaPropertyHub Super Admin</strong>
            <div style="font-size:0.75rem;color:var(--text-muted);">Frontend Demo Console · LocalStorage Live Sync</div>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:10px;">
          <a href="approvals.html" class="btn btn-outline btn-sm">Pending (${pendingProps})</a>
          <button type="button" id="adminResetDemoBtn" class="btn btn-ghost btn-sm" title="Reset Demo Data">Reset Demo Data</button>
        </div>
      `;

      const toggleBtn = document.getElementById('adminSidebarToggle');
      if (toggleBtn && sidebar && overlay) {
        toggleBtn.addEventListener('click', () => {
          sidebar.classList.toggle('open');
          overlay.classList.toggle('open');
        });
        overlay.addEventListener('click', () => {
          sidebar.classList.remove('open');
          overlay.classList.remove('open');
        });
      }

      const resetBtn = document.getElementById('adminResetDemoBtn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          if (confirm('Reset all demo properties, enquiries, users and LocalStorage changes back to initial seed data?')) {
            global.IPHStore.resetAll();
            window.location.reload();
          }
        });
      }
    }
  }

  function exportCSV(filename, headers, rows) {
    const csv = [headers.join(',')]
      .concat(rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    global.IPHApp.showToast(`Exported ${filename}`, 'success');
  }

  function renderAdminDashboard() {
    const kpiMount = document.getElementById('adminKpiGrid');
    if (!kpiMount) return;

    const s = global.IPHStore.getAll();
    const totalProps = s.properties.length;
    const activeProps = s.properties.filter(p => p.status === 'active').length;
    const pendingProps = s.properties.filter(p => p.status === 'pending').length;
    const totalCustomers = s.users.filter(u => u.role === 'customer').length;
    const totalAgents = s.agents.length;
    const totalEnquiries = s.enquiries.length;
    const totalVisits = s.siteVisits.length;
    const revenue = s.payments.filter(p => p.status === 'paid').reduce((sum, p) => sum + Number(p.amount || 0), 0);

    const kpis = [
      { label: 'Total Properties', value: totalProps, sub: `${activeProps} Active` },
      { label: 'Active Properties', value: activeProps, sub: 'Published nationwide' },
      { label: 'Pending Approvals', value: pendingProps, sub: 'Awaiting review' },
      { label: 'Total Customers', value: totalCustomers, sub: 'Registered buyers/tenants' },
      { label: 'Total Agents', value: totalAgents, sub: `${s.builders.length} Builders onboarded` },
      { label: 'Total Enquiries', value: totalEnquiries, sub: 'Active lead pipeline' },
      { label: 'Site Visits', value: totalVisits, sub: 'Scheduled across India' },
      { label: 'Demo Revenue', value: global.IPHUI.formatINRFull(revenue), sub: `${s.payments.length} Transactions` }
    ];

    kpiMount.innerHTML = kpis.map(k => `
      <div class="kpi-card">
        <div>
          <div class="kpi-label">${k.label}</div>
          <div class="kpi-value">${k.value}</div>
          <div class="kpi-sub">${k.sub}</div>
        </div>
        <div class="kpi-icon">★</div>
      </div>
    `).join('');

    // Recent Pending Table
    const recentTable = document.getElementById('adminRecentSubmissions');
    if (recentTable) {
      recentTable.innerHTML = s.properties.slice(0, 6).map(p => `
        <tr>
          <td><strong>${p.id}</strong></td>
          <td>${global.IPHUI.escapeHtml(p.title)}</td>
          <td>${global.IPHUI.escapeHtml(p.city)}, ${global.IPHUI.escapeHtml(p.state)}</td>
          <td><strong>${global.IPHUI.formatINR(p.price, p.priceType)}</strong></td>
          <td><span class="status-pill status-${p.status}">${p.status}</span></td>
          <td>
            <div class="action-btn-group">
              ${p.status !== 'active' ? `<button class="btn btn-success btn-sm" data-quick-approve="${p.id}">Approve</button>` : ''}
              <a href="../property-details.html?id=${encodeURIComponent(p.id)}" class="btn btn-ghost btn-sm">View</a>
            </div>
          </td>
        </tr>
      `).join('');

      recentTable.querySelectorAll('[data-quick-approve]').forEach(btn => {
        btn.addEventListener('click', () => {
          global.IPHStore.updateProperty(btn.dataset.quickApprove, { status: 'active', verified: true });
          global.IPHApp.showToast('Property approved & published!', 'success');
          renderAdminDashboard();
        });
      });
    }

    // Recent Registrations & Payments
    const recentReg = document.getElementById('adminRecentUsers');
    if (recentReg) {
      recentReg.innerHTML = s.users.slice(0, 5).map(u => `
        <tr>
          <td>${global.IPHUI.escapeHtml(u.name)}</td>
          <td>${global.IPHUI.escapeHtml(u.role)}</td>
          <td>${global.IPHUI.escapeHtml(u.city || '-')}</td>
          <td><span class="status-pill status-${u.status}">${u.status}</span></td>
        </tr>
      `).join('');
    }

    // Chart.js charts
    if (typeof global.Chart !== 'undefined') {
      const cityCounts = {};
      s.properties.forEach(p => { cityCounts[p.city] = (cityCounts[p.city] || 0) + 1; });

      const propCtx = document.getElementById('propertiesByCityChart');
      if (propCtx) {
        new global.Chart(propCtx, {
          type: 'bar',
          data: {
            labels: Object.keys(cityCounts),
            datasets: [{
              label: 'Properties Listed',
              data: Object.values(cityCounts),
              backgroundColor: '#142743',
              borderRadius: 6
            }]
          },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
        });
      }

      const catCounts = {};
      s.properties.forEach(p => { catCounts[p.category] = (catCounts[p.category] || 0) + 1; });
      const catCtx = document.getElementById('categorySplitChart');
      if (catCtx) {
        new global.Chart(catCtx, {
          type: 'doughnut',
          data: {
            labels: Object.keys(catCounts),
            datasets: [{
              data: Object.values(catCounts),
              backgroundColor: ['#142743', '#16A34A', '#C69B58', '#7C3AED', '#0F766E']
            }]
          },
          options: { responsive: true, maintainAspectRatio: false }
        });
      }

      const trendCtx = document.getElementById('monthlyTrendsChart');
      if (trendCtx) {
        new global.Chart(trendCtx, {
          type: 'line',
          data: {
            labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
            datasets: [
              { label: 'Registrations', data: [42, 58, 65, 81, 96, 114], borderColor: '#142743', tension: 0.35 },
              { label: 'Enquiries', data: [75, 92, 110, 134, 158, 190], borderColor: '#C69B58', tension: 0.35 }
            ]
          },
          options: { responsive: true, maintainAspectRatio: false }
        });
      }
    }
  }

  global.IPHAdmin = {
    initAdminShell,
    renderAdminDashboard,
    exportCSV
  };
})(window);
