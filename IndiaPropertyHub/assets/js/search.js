/* ==========================================================================
   IndiaPropertyHub - Interactive Property Search, Filtering & Sorting
   ========================================================================== */

(function (global) {
  'use strict';

  function initListingPage(defaultCategory) {
    const gridEl = document.getElementById('listingResultsGrid');
    if (!gridEl) return;

    const params = new URLSearchParams(window.location.search);
    const stateEl = document.getElementById('filterState');
    const districtEl = document.getElementById('filterDistrict');
    const cityEl = document.getElementById('filterCity');
    const localityEl = document.getElementById('filterLocality');
    const pinEl = document.getElementById('filterPin');
    const queryEl = document.getElementById('filterQuery');
    const categoryEl = document.getElementById('filterCategory');
    const typeEl = document.getElementById('filterType');
    const minPriceEl = document.getElementById('filterMinPrice');
    const maxPriceEl = document.getElementById('filterMaxPrice');
    const bhkEl = document.getElementById('filterBhk');
    const minAreaEl = document.getElementById('filterMinArea');
    const furnishingEl = document.getElementById('filterFurnishing');
    const possessionEl = document.getElementById('filterPossession');
    const parkingEl = document.getElementById('filterParking');
    const sortEl = document.getElementById('sortSelect');
    const countEl = document.getElementById('resultsCount');
    const paginationEl = document.getElementById('listingPagination');
    const resetBtn = document.getElementById('resetFiltersBtn');
    const gridBtn = document.getElementById('gridViewBtn');
    const listBtn = document.getElementById('listViewBtn');

    let currentPage = 1;
    const pageSize = 8;

    // Bind dependent dropdowns
    global.IPHUI.initLocationDropdowns({
      stateId: 'filterState',
      districtId: 'filterDistrict',
      cityId: 'filterCity',
      localityId: 'filterLocality',
      pinId: 'filterPin',
      onChange: () => { currentPage = 1; applyFilters(); }
    });

    // Hydrate from URL params or page default category
    if (defaultCategory && categoryEl) categoryEl.value = defaultCategory;
    if (params.get('category') && categoryEl) categoryEl.value = params.get('category');
    if (params.get('state') && stateEl) {
      stateEl.value = params.get('state');
      stateEl.dispatchEvent(new Event('change'));
    }
    if (params.get('city') && cityEl) {
      cityEl.value = params.get('city');
      cityEl.dispatchEvent(new Event('change'));
    }
    if (params.get('type') && typeEl) typeEl.value = params.get('type');
    if (params.get('maxPrice') && maxPriceEl) maxPriceEl.value = params.get('maxPrice');
    if (params.get('bhk') && bhkEl) bhkEl.value = params.get('bhk');
    if (params.get('q') && queryEl) queryEl.value = params.get('q');

    function applyFilters() {
      const allActive = global.IPHStore.getProperties(false);
      const q = (queryEl ? queryEl.value : '').trim().toLowerCase();
      const state = stateEl ? stateEl.value : '';
      const district = districtEl ? districtEl.value : '';
      const city = cityEl ? cityEl.value : '';
      const locality = localityEl ? localityEl.value : '';
      const pin = (pinEl ? pinEl.value : '').trim();
      const category = categoryEl ? categoryEl.value : '';
      const type = typeEl ? typeEl.value : '';
      const minPrice = Number(minPriceEl ? minPriceEl.value : 0) || 0;
      const maxPrice = Number(maxPriceEl ? maxPriceEl.value : 0) || 0;
      const bhk = bhkEl ? bhkEl.value : '';
      const minArea = Number(minAreaEl ? minAreaEl.value : 0) || 0;
      const furnishing = furnishingEl ? furnishingEl.value : '';
      const possession = possessionEl ? possessionEl.value : '';
      const parking = parkingEl ? parkingEl.value : '';
      const checkedAmenities = Array.from(document.querySelectorAll('.filter-amenity:checked')).map(c => c.value.toLowerCase());

      let filtered = allActive.filter(p => {
        if (q) {
          const hay = `${p.title} ${p.locality} ${p.city} ${p.state} ${p.pin} ${p.type} ${p.ownerName}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (state && p.state !== state) return false;
        if (district && p.district !== district) return false;
        if (city && p.city !== city) return false;
        if (locality && p.locality !== locality) return false;
        if (pin && !String(p.pin || '').includes(pin)) return false;
        if (category) {
          if (category === 'Lease') {
            if (p.category !== 'Rent' && p.category !== 'Commercial') return false;
          } else if (p.category !== category) {
            return false;
          }
        }
        if (type && p.type !== type) return false;
        if (minPrice && p.price < minPrice) return false;
        if (maxPrice && p.price > maxPrice) return false;
        if (bhk) {
          if (bhk === '4+' && p.bhk < 4) return false;
          else if (bhk !== '4+' && Number(p.bhk) !== Number(bhk)) return false;
        }
        if (minArea && Number(p.area) < minArea) return false;
        if (furnishing && p.furnishing !== furnishing) return false;
        if (possession && p.possession !== possession) return false;
        if (parking && !String(p.parking || '').toLowerCase().includes(parking.toLowerCase())) return false;
        if (checkedAmenities.length) {
          const propAms = (p.amenities || []).map(a => a.toLowerCase());
          const hasAll = checkedAmenities.every(req => propAms.some(pa => pa.includes(req)));
          if (!hasAll) return false;
        }
        return true;
      });

      const sortVal = sortEl ? sortEl.value : 'featured';
      if (sortVal === 'price_asc') {
        filtered.sort((a, b) => a.price - b.price);
      } else if (sortVal === 'price_desc') {
        filtered.sort((a, b) => b.price - a.price);
      } else if (sortVal === 'newest') {
        filtered.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
      } else {
        filtered.sort((a, b) => Number(b.featured) - Number(a.featured) || String(b.createdAt).localeCompare(String(a.createdAt)));
      }

      const total = filtered.length;
      const totalPages = Math.max(1, Math.ceil(total / pageSize));
      if (currentPage > totalPages) currentPage = totalPages;
      const start = (currentPage - 1) * pageSize;
      const pageItems = filtered.slice(start, start + pageSize);

      if (countEl) {
        countEl.textContent = `Showing ${pageItems.length} of ${total} matching propert${total === 1 ? 'y' : 'ies'}`;
      }

      if (pageItems.length === 0) {
        gridEl.innerHTML = `
          <div class="empty-state" style="grid-column:1 / -1;">
            <h3 style="color:var(--navy);margin-bottom:8px;">No Matching Properties Found</h3>
            <p style="color:var(--text-muted);margin-bottom:16px;">Try clearing a few filters or selecting another Indian city or budget range.</p>
            <button type="button" class="btn btn-primary btn-sm" id="emptyResetBtn">Reset All Filters</button>
          </div>
        `;
        const eb = document.getElementById('emptyResetBtn');
        if (eb) eb.addEventListener('click', resetAll);
      } else {
        gridEl.innerHTML = pageItems.map(p => global.IPHUI.renderPropertyCard(p)).join('');
      }

      if (paginationEl) {
        if (totalPages <= 1) {
          paginationEl.innerHTML = '';
        } else {
          let html = '';
          for (let i = 1; i <= totalPages; i++) {
            html += `<button type="button" class="page-btn ${i === currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
          }
          paginationEl.innerHTML = html;
          paginationEl.querySelectorAll('.page-btn').forEach(btn => {
            btn.addEventListener('click', () => {
              currentPage = Number(btn.dataset.page);
              applyFilters();
              window.scrollTo({ top: 180, behavior: 'smooth' });
            });
          });
        }
      }
    }

    function resetAll() {
      [queryEl, stateEl, districtEl, cityEl, localityEl, pinEl, typeEl, minPriceEl, maxPriceEl, bhkEl, minAreaEl, furnishingEl, possessionEl, parkingEl].forEach(el => {
        if (el) el.value = '';
      });
      if (categoryEl) categoryEl.value = defaultCategory || '';
      document.querySelectorAll('.filter-amenity').forEach(c => { c.checked = false; });
      if (stateEl) stateEl.dispatchEvent(new Event('change'));
      currentPage = 1;
      applyFilters();
    }

    [queryEl, pinEl, minPriceEl, maxPriceEl, minAreaEl].forEach(el => {
      if (el) el.addEventListener('input', () => { currentPage = 1; applyFilters(); });
    });

    [categoryEl, typeEl, bhkEl, furnishingEl, possessionEl, parkingEl, sortEl].forEach(el => {
      if (el) el.addEventListener('change', () => { currentPage = 1; applyFilters(); });
    });

    document.querySelectorAll('.filter-amenity').forEach(cb => {
      cb.addEventListener('change', () => { currentPage = 1; applyFilters(); });
    });

    if (resetBtn) resetBtn.addEventListener('click', resetAll);

    if (gridBtn && listBtn) {
      gridBtn.addEventListener('click', () => {
        gridEl.classList.remove('list-view');
        gridBtn.classList.add('active');
        listBtn.classList.remove('active');
      });
      listBtn.addEventListener('click', () => {
        gridEl.classList.add('list-view');
        listBtn.classList.add('active');
        gridBtn.classList.remove('active');
      });
    }

    applyFilters();
  }

  function mountAndInitListing(mountId, defaultCategory) {
    const mount = document.getElementById(mountId);
    if (!mount) return;
    mount.innerHTML = `
      <aside class="filter-sidebar">
        <div class="filter-header">
          <h2 style="font-size:1.05rem;color:var(--navy);">Filters</h2>
          <button type="button" id="resetFiltersBtn" style="font-size:0.8rem;color:var(--gold-hover);font-weight:700;">Reset All</button>
        </div>
        <div class="filter-stack">
          <div class="form-group">
            <label class="form-label" for="filterQuery">Keyword / Locality / PIN</label>
            <input type="text" id="filterQuery" class="form-control" placeholder="Search city, locality, title...">
          </div>
          <div class="form-group">
            <label class="form-label" for="filterCategory">Listing Category</label>
            <select id="filterCategory" class="form-control">
              <option value="">All Categories</option>
              <option value="Buy">Buy</option>
              <option value="Rent">Rent</option>
              <option value="Lease">Lease</option>
              <option value="Commercial">Commercial</option>
              <option value="Plots & Land">Plots &amp; Land</option>
              <option value="New Projects">New Projects</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="filterState">State / UT</label>
            <select id="filterState" class="form-control"></select>
          </div>
          <div class="form-group">
            <label class="form-label" for="filterDistrict">District</label>
            <select id="filterDistrict" class="form-control"></select>
          </div>
          <div class="form-group">
            <label class="form-label" for="filterCity">City</label>
            <select id="filterCity" class="form-control"></select>
          </div>
          <div class="form-group">
            <label class="form-label" for="filterLocality">Locality</label>
            <select id="filterLocality" class="form-control"></select>
          </div>
          <div class="form-group">
            <label class="form-label" for="filterPin">PIN Code</label>
            <input type="text" id="filterPin" class="form-control" maxlength="6" placeholder="e.g. 500032">
          </div>
          <div class="form-group">
            <label class="form-label" for="filterType">Property Type</label>
            <select id="filterType" class="form-control">
              <option value="">All Types</option>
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
          <div class="form-grid-2" style="gap:10px;">
            <div class="form-group">
              <label class="form-label" for="filterMinPrice">Min Budget (₹)</label>
              <select id="filterMinPrice" class="form-control">
                <option value="">Min</option>
                <option value="20000">₹20,000</option>
                <option value="2500000">₹25 Lakhs</option>
                <option value="5000000">₹50 Lakhs</option>
                <option value="10000000">₹1 Crore</option>
                <option value="20000000">₹2 Crore</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="filterMaxPrice">Max Budget (₹)</label>
              <select id="filterMaxPrice" class="form-control">
                <option value="">Max</option>
                <option value="50000">₹50,000</option>
                <option value="100000">₹1 Lakh</option>
                <option value="5000000">₹50 Lakhs</option>
                <option value="10000000">₹1 Crore</option>
                <option value="20000000">₹2 Crore</option>
                <option value="50000000">₹5 Crore</option>
              </select>
            </div>
          </div>
          <div class="form-grid-2" style="gap:10px;">
            <div class="form-group">
              <label class="form-label" for="filterBhk">BHK</label>
              <select id="filterBhk" class="form-control">
                <option value="">Any</option>
                <option value="1">1 BHK</option>
                <option value="2">2 BHK</option>
                <option value="3">3 BHK</option>
                <option value="4+">4+ BHK</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="filterMinArea">Min Area</label>
              <input type="number" id="filterMinArea" class="form-control" placeholder="e.g. 1000">
            </div>
          </div>
          <div class="form-group">
            <label class="form-label" for="filterFurnishing">Furnishing</label>
            <select id="filterFurnishing" class="form-control">
              <option value="">Any</option>
              <option value="Fully Furnished">Fully Furnished</option>
              <option value="Semi-Furnished">Semi-Furnished</option>
              <option value="Unfurnished">Unfurnished</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="filterPossession">Possession</label>
            <select id="filterPossession" class="form-control">
              <option value="">Any</option>
              <option value="Ready to Move">Ready to Move</option>
              <option value="Immediate">Immediate</option>
              <option value="Under Construction">Under Construction</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="filterParking">Parking</label>
            <select id="filterParking" class="form-control">
              <option value="">Any</option>
              <option value="Covered">Covered Parking</option>
              <option value="Open">Open Parking</option>
              <option value="Reserved">Reserved Slots</option>
            </select>
          </div>
          <div>
            <label class="form-label" style="display:block;margin-bottom:8px;">Amenities</label>
            <div class="amenity-checks">
              <label class="check-label"><input type="checkbox" class="filter-amenity" value="Clubhouse"> Clubhouse</label>
              <label class="check-label"><input type="checkbox" class="filter-amenity" value="Swimming Pool"> Pool</label>
              <label class="check-label"><input type="checkbox" class="filter-amenity" value="Lift"> Lift</label>
              <label class="check-label"><input type="checkbox" class="filter-amenity" value="Security"> Security</label>
              <label class="check-label"><input type="checkbox" class="filter-amenity" value="Power Backup"> Backup</label>
              <label class="check-label"><input type="checkbox" class="filter-amenity" value="Gymnasium"> Gym</label>
            </div>
          </div>
        </div>
      </aside>
      <section>
        <div class="results-toolbar">
          <strong id="resultsCount" style="color:var(--navy);font-size:0.95rem;">Loading properties...</strong>
          <div style="display:flex;align-items:center;gap:10px;">
            <select id="sortSelect" class="form-control" style="height:38px;width:auto;">
              <option value="featured">Featured First</option>
              <option value="newest">Newest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
            <div class="view-toggle">
              <button type="button" id="gridViewBtn" class="active" title="Grid View">Grid</button>
              <button type="button" id="listViewBtn" title="List View">List</button>
            </div>
          </div>
        </div>
        <div class="property-grid property-grid-3" id="listingResultsGrid"></div>
        <div class="pagination" id="listingPagination"></div>
      </section>
    `;
    initListingPage(defaultCategory);
  }

  global.IPHSearch = { initListingPage, mountAndInitListing };
})(window);
