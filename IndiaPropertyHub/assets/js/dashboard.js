/* ==========================================================================
   IndiaPropertyHub - Customer & Owner/Agent Portal Logic + 6-Step Wizard
   ========================================================================== */

(function (global) {
  'use strict';

  function initPortalChrome(portalType, activePage) {
    const sidebar = document.getElementById('portalSidebar');
    const topbar = document.getElementById('portalTopbar');
    const overlay = document.getElementById('portalOverlay');
    const prefix = global.IPHUI.basePrefix();
    let session = global.IPHAuth.getSession();

    // Auto-create demo session notice or allow demo viewing cleanly
    if (!session) {
      session = portalType === 'agent'
        ? global.IPHAuth.quickDemoLogin('agent').user
        : global.IPHAuth.quickDemoLogin('customer').user;
    }

    const customerLinks = [
      { id: 'dashboard', label: 'Dashboard', href: 'dashboard.html', icon: 'layout-dashboard' },
      { id: 'favourites', label: 'Saved Properties', href: 'favourites.html', icon: 'heart' },
      { id: 'compare', label: 'Compared Properties', href: '../compare-properties.html', icon: 'columns-2' },
      { id: 'enquiries', label: 'My Enquiries & Visits', href: 'enquiries.html', icon: 'message-square' },
      { id: 'profile', label: 'Profile & Settings', href: 'profile.html', icon: 'user-cog' }
    ];

    const agentLinks = [
      { id: 'dashboard', label: 'Dashboard', href: 'dashboard.html', icon: 'layout-dashboard' },
      { id: 'properties', label: 'My Properties', href: 'properties.html', icon: 'building-2' },
      { id: 'add-property', label: 'Add Property', href: 'add-property.html', icon: 'plus-circle' },
      { id: 'enquiries', label: 'Enquiries & Leads', href: 'enquiries.html', icon: 'inbox' },
      { id: 'site-visits', label: 'Site Visits', href: 'site-visits.html', icon: 'calendar-check' },
      { id: 'profile', label: 'Profile & Subscription', href: 'profile.html', icon: 'credit-card' }
    ];

    const links = portalType === 'agent' ? agentLinks : customerLinks;

    if (sidebar) {
      sidebar.innerHTML = `
        <div class="portal-brand">
          <a href="${prefix}index.html">
            <img src="${prefix}assets/images/logo/logo-white.svg" alt="IndiaPropertyHub">
          </a>
          <div class="portal-role-badge">${portalType === 'agent' ? 'Owner / Agent Portal (Demo)' : 'Customer Portal (Demo)'}</div>
        </div>
        <nav class="portal-nav">
          ${links.map(l => `
            <a href="${l.href}" class="portal-link ${activePage === l.id ? 'active' : ''}">
              <span>${l.label}</span>
            </a>
          `).join('')}
        </nav>
        <div style="border-top:1px solid rgba(255,255,255,0.1);padding-top:14px;display:flex;flex-direction:column;gap:8px;">
          <a href="${prefix}index.html" class="portal-link">← Public Website</a>
          <a href="${prefix}admin/index.html" class="portal-link">Super Admin Panel</a>
          <button type="button" id="portalLogoutBtn" class="portal-link" style="text-align:left;color:#FCA5A5;">Logout Demo</button>
        </div>
      `;
    }

    if (topbar) {
      topbar.innerHTML = `
        <div class="portal-topbar-left">
          <button type="button" class="sidebar-toggle-btn" id="portalSidebarToggle" aria-label="Toggle Menu">☰</button>
          <div>
            <strong style="color:var(--navy);font-size:1rem;">Welcome, ${global.IPHUI.escapeHtml(session.name)}</strong>
            <div style="font-size:0.76rem;color:var(--text-muted);">Frontend Demo Session · Data saved in browser LocalStorage</div>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:10px;">
          ${portalType === 'agent'
            ? `<a href="add-property.html" class="btn btn-gold btn-sm">+ Post Property</a>`
            : `<a href="../property-listing.html" class="btn btn-primary btn-sm">Browse Properties</a>`
          }
        </div>
      `;

      const toggleBtn = document.getElementById('portalSidebarToggle');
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
    }

    const logoutBtn = document.getElementById('portalLogoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        global.IPHAuth.logout();
        window.location.href = prefix + 'login.html';
      });
    }
  }

  function initPropertyWizard(containerId, options = {}) {
    const root = document.getElementById(containerId);
    if (!root) return;

    const session = global.IPHAuth.getSession();
    const fallbackImages = [
      { label: 'Hyderabad Luxury Apartment', path: 'assets/images/properties/hyd-gachibowli-apt.jpg' },
      { label: 'Hyderabad Independent Villa', path: 'assets/images/properties/hyd-kompally-villa.jpg' },
      { label: 'Bengaluru Whitefield Apartment', path: 'assets/images/properties/blr-whitefield-apt.jpg' },
      { label: 'Vijayawada Residential Flat', path: 'assets/images/properties/vja-benz-circle-apt.jpg' },
      { label: 'Chennai Independent House', path: 'assets/images/properties/che-adyar-house.jpg' },
      { label: 'Commercial IT Space', path: 'assets/images/properties/commercial-it-park.jpg' },
      { label: 'Gated Plotted Layout', path: 'assets/images/properties/blr-gated-community.jpg' }
    ];

    root.innerHTML = `
      <div class="wizard-steps" id="wizStepHeader">
        <div class="wizard-step-pill active" data-step="1"><span class="wizard-step-num">1</span>Category</div>
        <div class="wizard-step-pill" data-step="2"><span class="wizard-step-num">2</span>Location</div>
        <div class="wizard-step-pill" data-step="3"><span class="wizard-step-num">3</span>Details</div>
        <div class="wizard-step-pill" data-step="4"><span class="wizard-step-num">4</span>Pricing</div>
        <div class="wizard-step-pill" data-step="5"><span class="wizard-step-num">5</span>Images &amp; RERA</div>
        <div class="wizard-step-pill" data-step="6"><span class="wizard-step-num">6</span>Preview &amp; Submit</div>
      </div>

      <form id="propertyWizardForm" class="card-box">
        <!-- Step 1 -->
        <div class="wizard-pane active" data-pane="1">
          <h3 style="color:var(--navy);margin-bottom:16px;">Step 1: Property Category &amp; Title</h3>
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label">Listing Category *</label>
              <select id="wizCategory" class="form-control" required>
                <option value="Buy">Sale / Buy</option>
                <option value="Rent">Rent / Lease</option>
                <option value="Commercial">Commercial</option>
                <option value="Plots & Land">Plots &amp; Land</option>
                <option value="New Projects">New Projects</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Property Type *</label>
              <select id="wizType" class="form-control" required>
                <option value="Apartment">Apartment</option>
                <option value="Flat">Flat</option>
                <option value="Independent House">Independent House</option>
                <option value="Villa">Villa</option>
                <option value="Residential Plot">Residential Plot</option>
                <option value="Commercial Plot">Commercial Plot</option>
                <option value="Office Space">Office Space</option>
                <option value="Shop">Shop</option>
                <option value="Showroom">Showroom</option>
                <option value="Warehouse">Warehouse</option>
                <option value="Agricultural Land">Agricultural Land</option>
              </select>
            </div>
          </div>
          <div class="form-group" style="margin-top:14px;">
            <label class="form-label">Property Title *</label>
            <input type="text" id="wizTitle" class="form-control" placeholder="e.g. 3 BHK East-Facing Apartment in Gachibowli" required>
          </div>
          <div class="form-group" style="margin-top:14px;">
            <label class="form-label">Description *</label>
            <textarea id="wizDesc" class="form-control" placeholder="Describe key highlights, proximity to metro/IT hubs, Vaastu, and community features..." required></textarea>
          </div>
        </div>

        <!-- Step 2 -->
        <div class="wizard-pane" data-pane="2">
          <h3 style="color:var(--navy);margin-bottom:16px;">Step 2: Indian Location Details</h3>
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label">State / Union Territory *</label>
              <select id="wizState" class="form-control" required></select>
            </div>
            <div class="form-group">
              <label class="form-label">District *</label>
              <select id="wizDistrict" class="form-control" required></select>
            </div>
            <div class="form-group">
              <label class="form-label">City *</label>
              <select id="wizCity" class="form-control" required></select>
            </div>
            <div class="form-group">
              <label class="form-label">Locality *</label>
              <input type="text" id="wizLocality" class="form-control" placeholder="e.g. Gachibowli, Benz Circle, Whitefield" required>
            </div>
            <div class="form-group">
              <label class="form-label">PIN Code *</label>
              <input type="text" id="wizPin" class="form-control" maxlength="6" pattern="[1-9][0-9]{5}" placeholder="6-digit Indian PIN (e.g. 500032)" required>
            </div>
            <div class="form-group">
              <label class="form-label">Posted By</label>
              <select id="wizPostedBy" class="form-control">
                <option value="Owner">Owner</option>
                <option value="Agent">RERA Agent</option>
                <option value="Builder">Builder</option>
              </select>
            </div>
          </div>
          <div class="form-group" style="margin-top:14px;">
            <label class="form-label">Full Indian Address *</label>
            <input type="text" id="wizAddress" class="form-control" placeholder="Plot/Flat No, Street, Landmark, City - PIN" required>
          </div>
        </div>

        <!-- Step 3 -->
        <div class="wizard-pane" data-pane="3">
          <h3 style="color:var(--navy);margin-bottom:16px;">Step 3: Property Specifications &amp; Amenities</h3>
          <div class="form-grid-3">
            <div class="form-group">
              <label class="form-label">BHK</label>
              <select id="wizBhk" class="form-control">
                <option value="0">N/A (Plot / Commercial)</option>
                <option value="1">1 BHK</option>
                <option value="2">2 BHK</option>
                <option value="3" selected>3 BHK</option>
                <option value="4">4 BHK</option>
                <option value="5">5+ BHK</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Bathrooms</label>
              <input type="number" id="wizBath" class="form-control" min="0" value="2">
            </div>
            <div class="form-group">
              <label class="form-label">Balconies</label>
              <input type="number" id="wizBalconies" class="form-control" min="0" value="2">
            </div>
            <div class="form-group">
              <label class="form-label">Built-up / Plot Area *</label>
              <input type="number" id="wizArea" class="form-control" min="50" value="1500" required>
            </div>
            <div class="form-group">
              <label class="form-label">Area Unit</label>
              <select id="wizAreaUnit" class="form-control">
                <option value="Sq.ft.">Sq.ft.</option>
                <option value="Sq.yd.">Sq.yd.</option>
                <option value="Sq.m.">Sq.m.</option>
                <option value="Acres">Acres</option>
                <option value="Cents">Cents</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Furnishing</label>
              <select id="wizFurnishing" class="form-control">
                <option value="Unfurnished">Unfurnished</option>
                <option value="Semi-Furnished" selected>Semi-Furnished</option>
                <option value="Fully Furnished">Fully Furnished</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Floor Details</label>
              <input type="text" id="wizFloor" class="form-control" placeholder="e.g. 5 of 14" value="4 of 12">
            </div>
            <div class="form-group">
              <label class="form-label">Possession Status</label>
              <select id="wizPossession" class="form-control">
                <option value="Ready to Move">Ready to Move</option>
                <option value="Immediate">Immediate</option>
                <option value="Under Construction">Under Construction</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Parking</label>
              <input type="text" id="wizParking" class="form-control" value="1 Covered">
            </div>
          </div>
          <div style="margin-top:16px;">
            <label class="form-label" style="display:block;margin-bottom:8px;">Amenities</label>
            <div class="amenity-checks" style="grid-template-columns:repeat(4,minmax(0,1fr));">
              ${['Clubhouse', 'Swimming Pool', '24x7 Security', 'Power Backup', 'Gymnasium', 'Lift', 'EV Charging', 'Vaastu Compliant'].map(a => `
                <label class="check-label"><input type="checkbox" class="wiz-amenity" value="${a}" checked> ${a}</label>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- Step 4 -->
        <div class="wizard-pane" data-pane="4">
          <h3 style="color:var(--navy);margin-bottom:16px;">Step 4: Pricing in INR (₹)</h3>
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label">Expected Price / Monthly Rent (₹) *</label>
              <input type="number" id="wizPrice" class="form-control" min="1000" value="8500000" required>
              <small id="wizPriceFormatted" style="color:var(--success);font-weight:700;margin-top:4px;">₹85 Lakhs</small>
            </div>
            <div class="form-group">
              <label class="form-label">Maintenance Charges (₹ / Month)</label>
              <input type="number" id="wizMaint" class="form-control" min="0" value="3500">
            </div>
            <div class="form-group">
              <label class="form-label">Security Deposit (if Rent) (₹)</label>
              <input type="number" id="wizDeposit" class="form-control" min="0" value="0">
            </div>
            <div class="form-group">
              <label class="form-label">Price Negotiable?</label>
              <select id="wizNegotiable" class="form-control">
                <option value="true">Yes, Negotiable</option>
                <option value="false">Fixed Price</option>
              </select>
            </div>
          </div>
          <div class="form-grid-2" style="margin-top:14px;">
            <div class="form-group">
              <label class="form-label">Owner / Contact Name *</label>
              <input type="text" id="wizOwnerName" class="form-control" value="${global.IPHUI.escapeHtml(session ? session.name : '')}" required>
            </div>
            <div class="form-group">
              <label class="form-label">Indian Mobile Number (+91) *</label>
              <input type="tel" id="wizOwnerPhone" class="form-control" value="${global.IPHUI.escapeHtml(session ? session.phone : '+91 98490 11223')}" required>
            </div>
          </div>
        </div>

        <!-- Step 5 -->
        <div class="wizard-pane" data-pane="5">
          <h3 style="color:var(--navy);margin-bottom:16px;">Step 5: Images &amp; RERA Verification Details</h3>
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label">Select Sample Indian Property Photo</label>
              <select id="wizPresetImage" class="form-control">
                ${fallbackImages.map(im => `<option value="${im.path}">${im.label}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Or Upload Local Image (Optional Demo Preview)</label>
              <input type="file" id="wizFileUpload" class="form-control" accept="image/*" style="padding-top:9px;">
            </div>
          </div>
          <div style="margin-top:14px;">
            <img id="wizImagePreview" src="${global.IPHUI.resolveAsset(fallbackImages[0].path)}" alt="Property Preview" style="width:280px;height:175px;object-fit:cover;border-radius:10px;border:1px solid var(--border);">
          </div>
          <div class="form-grid-2" style="margin-top:14px;">
            <div class="form-group">
              <label class="form-label">RERA Registration ID (Where Applicable)</label>
              <input type="text" id="wizRera" class="form-control" placeholder="e.g. P02400004812">
            </div>
            <div class="form-group">
              <label class="form-label">Property Age</label>
              <select id="wizAge" class="form-control">
                <option value="New Construction">New Construction</option>
                <option value="1-3 Years">1-3 Years</option>
                <option value="3-5 Years">3-5 Years</option>
                <option value="5-10 Years">5-10 Years</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Step 6 -->
        <div class="wizard-pane" data-pane="6">
          <h3 style="color:var(--navy);margin-bottom:16px;">Step 6: Preview &amp; Submit to Approval Queue</h3>
          <div id="wizPreviewBox" style="background:var(--bg);padding:18px;border-radius:12px;border:1px solid var(--border);"></div>
          <p style="font-size:0.82rem;color:var(--text-muted);margin-top:12px;">
            Note: Submitted listings are saved in LocalStorage and enter the Super Admin approval queue (<code>pending</code>) unless auto-approval is enabled in Admin Settings.
          </p>
        </div>

        <div style="display:flex;justify-content:space-between;margin-top:24px;padding-top:16px;border-top:1px solid var(--border);">
          <button type="button" id="wizPrevBtn" class="btn btn-ghost" style="visibility:hidden;">← Previous</button>
          <div style="display:flex;gap:10px;">
            <button type="button" id="wizNextBtn" class="btn btn-primary">Next Step →</button>
            <button type="submit" id="wizSubmitBtn" class="btn btn-gold" style="display:none;">Submit Property Listing</button>
          </div>
        </div>
      </form>
    `;

    let step = 1;
    let uploadedDataUrl = '';

    global.IPHUI.initLocationDropdowns({
      stateId: 'wizState',
      districtId: 'wizDistrict',
      cityId: 'wizCity',
      statePlaceholder: 'Select State / UT',
      districtPlaceholder: 'Select District',
      cityPlaceholder: 'Select City'
    });

    const priceEl = document.getElementById('wizPrice');
    const catEl = document.getElementById('wizCategory');
    const priceFmt = document.getElementById('wizPriceFormatted');
    function updatePricePreview() {
      priceFmt.textContent = global.IPHUI.formatINR(priceEl.value, catEl.value === 'Rent' ? 'rent' : 'sale');
    }
    priceEl.addEventListener('input', updatePricePreview);
    catEl.addEventListener('change', updatePricePreview);

    const presetImgEl = document.getElementById('wizPresetImage');
    const previewImgEl = document.getElementById('wizImagePreview');
    presetImgEl.addEventListener('change', () => {
      uploadedDataUrl = '';
      previewImgEl.src = global.IPHUI.resolveAsset(presetImgEl.value);
    });

    document.getElementById('wizFileUpload').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        uploadedDataUrl = reader.result;
        previewImgEl.src = uploadedDataUrl;
      };
      reader.readAsDataURL(file);
    });

    function showStep(target) {
      step = target;
      root.querySelectorAll('.wizard-pane').forEach(p => {
        p.classList.toggle('active', Number(p.dataset.pane) === step);
      });
      root.querySelectorAll('.wizard-step-pill').forEach(pill => {
        const s = Number(pill.dataset.step);
        pill.classList.toggle('active', s === step);
        pill.classList.toggle('done', s < step);
      });
      document.getElementById('wizPrevBtn').style.visibility = step === 1 ? 'hidden' : 'visible';
      document.getElementById('wizNextBtn').style.display = step === 6 ? 'none' : 'inline-flex';
      document.getElementById('wizSubmitBtn').style.display = step === 6 ? 'inline-flex' : 'none';
      if (step === 6) renderPreview();
    }

    function validateStep(s) {
      const pane = root.querySelector(`.wizard-pane[data-pane="${s}"]`);
      const inputs = pane.querySelectorAll('[required]');
      for (const inp of inputs) {
        if (!inp.checkValidity()) {
          inp.reportValidity();
          return false;
        }
      }
      if (s === 4 && !global.IPHAuth.validateIndianPhone(document.getElementById('wizOwnerPhone').value)) {
        global.IPHApp.showToast('Please enter a valid +91 Indian mobile number.', 'error');
        return false;
      }
      return true;
    }

    function collectData() {
      const cat = document.getElementById('wizCategory').value;
      const img = uploadedDataUrl || document.getElementById('wizPresetImage').value;
      const amenities = Array.from(document.querySelectorAll('.wiz-amenity:checked')).map(c => c.value);
      return {
        title: document.getElementById('wizTitle').value.trim(),
        category: cat,
        type: document.getElementById('wizType').value,
        price: Number(document.getElementById('wizPrice').value),
        priceType: cat === 'Rent' ? 'rent' : 'sale',
        negotiable: document.getElementById('wizNegotiable').value === 'true',
        maintenance: Number(document.getElementById('wizMaint').value) || 0,
        deposit: Number(document.getElementById('wizDeposit').value) || 0,
        state: document.getElementById('wizState').value,
        district: document.getElementById('wizDistrict').value,
        city: document.getElementById('wizCity').value,
        locality: document.getElementById('wizLocality').value.trim(),
        pin: document.getElementById('wizPin').value.trim(),
        address: document.getElementById('wizAddress').value.trim(),
        bhk: Number(document.getElementById('wizBhk').value) || 0,
        bathrooms: Number(document.getElementById('wizBath').value) || 0,
        balconies: Number(document.getElementById('wizBalconies').value) || 0,
        area: Number(document.getElementById('wizArea').value) || 1000,
        carpetArea: Math.round((Number(document.getElementById('wizArea').value) || 1000) * 0.82),
        areaUnit: document.getElementById('wizAreaUnit').value,
        floor: document.getElementById('wizFloor').value.trim(),
        age: document.getElementById('wizAge').value,
        furnishing: document.getElementById('wizFurnishing').value,
        possession: document.getElementById('wizPossession').value,
        parking: document.getElementById('wizParking').value.trim(),
        rera: document.getElementById('wizRera').value.trim() || 'Applied / In Progress',
        postedBy: document.getElementById('wizPostedBy').value,
        agentId: session ? session.id : 'AGT-101',
        ownerName: document.getElementById('wizOwnerName').value.trim(),
        ownerPhone: document.getElementById('wizOwnerPhone').value.trim(),
        amenities,
        images: [img],
        description: document.getElementById('wizDesc').value.trim()
      };
    }

    function renderPreview() {
      const d = collectData();
      document.getElementById('wizPreviewBox').innerHTML = `
        <div style="display:flex;gap:18px;flex-wrap:wrap;align-items:center;">
          <img src="${global.IPHUI.resolveAsset(d.images[0])}" style="width:200px;height:130px;object-fit:cover;border-radius:10px;">
          <div style="flex:1;min-width:220px;">
            <span class="badge badge-sale">${global.IPHUI.escapeHtml(d.category)} · ${global.IPHUI.escapeHtml(d.type)}</span>
            <h4 style="color:var(--navy);font-size:1.15rem;margin:6px 0;">${global.IPHUI.escapeHtml(d.title)}</h4>
            <div style="font-size:1.2rem;font-weight:800;color:var(--success);">${global.IPHUI.formatINR(d.price, d.priceType)}</div>
            <div style="font-size:0.86rem;color:var(--text-muted);margin-top:4px;">${global.IPHUI.escapeHtml(d.locality)}, ${global.IPHUI.escapeHtml(d.city)}, ${global.IPHUI.escapeHtml(d.state)} - ${global.IPHUI.escapeHtml(d.pin)}</div>
            <div style="font-size:0.84rem;margin-top:6px;">${d.bhk > 0 ? d.bhk + ' BHK · ' : ''}${d.area} ${d.areaUnit} · ${d.furnishing} · RERA: ${global.IPHUI.escapeHtml(d.rera)}</div>
          </div>
        </div>
      `;
    }

    document.getElementById('wizNextBtn').addEventListener('click', () => {
      if (validateStep(step) && step < 6) showStep(step + 1);
    });
    document.getElementById('wizPrevBtn').addEventListener('click', () => {
      if (step > 1) showStep(step - 1);
    });

    document.getElementById('propertyWizardForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const record = global.IPHStore.addProperty(collectData());
      global.IPHApp.showToast(`Property ${record.id} submitted (${record.status})!`, 'success');
      if (typeof options.onSuccess === 'function') {
        options.onSuccess(record);
      } else {
        setTimeout(() => {
          window.location.href = global.IPHUI.basePrefix() + 'agent/properties.html';
        }, 700);
      }
    });
  }

  global.IPHPortal = {
    initPortalChrome,
    initPropertyWizard
  };
})(window);
