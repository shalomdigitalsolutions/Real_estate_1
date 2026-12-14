# IndiaPropertyHub — Indian Real Estate Platform (Frontend Prototype)

**Tagline:** Buy · Rent · Invest in India

> **Important Prototype Notice:** This is a pure frontend prototype built with **HTML5, CSS3, Vanilla JavaScript, Chart.js, and Google Fonts (Inter)**. All user sessions, property submissions, favourites, comparisons, enquiries, site visits, and admin updates are stored locally in your browser via `localStorage` (`IndiaPropertyHub_v1`). LocalStorage authentication and sample listings are for UI/UX demonstration only and are not production security.

---

## Quick Start / Setup Instructions

1. **Recommended (Local HTTP Server):**
   Serve the `IndiaPropertyHub/` directory using any static server (VS Code Live Server, Python, or Node):
   ```powershell
   cd IndiaPropertyHub
   python -m http.server 8080
   ```
   Then open `http://localhost:8080/index.html`.
2. **Direct File Open:**
   You can also open `IndiaPropertyHub/index.html` directly in Chrome, Edge, or Firefox.

---

## Demo Accounts (LocalStorage Prototype)

Use 1-click demo login buttons on `login.html`, or sign in with:

- **Customer Portal (`customer/dashboard.html`):**
  - Email: `customer@indiapropertyhub.in`
  - Password: `DemoUser@123`
- **Owner & Agent Portal (`agent/dashboard.html`):**
  - Email: `agent@indiapropertyhub.in`
  - Password: `DemoAgent@123`
- **Super Admin Console (`admin/index.html`):**
  - Email: `admin@indiapropertyhub.in`
  - Password: `DemoAdmin@123`

To reset all demo data back to the initial Indian seed records, click **Reset Demo Data** in the top right of `admin/index.html`.

---

## Project Structure

- **Public Pages (21):** `index.html`, `buy-properties.html`, `rent-properties.html`, `commercial.html`, `plots-land.html`, `new-projects.html`, `property-listing.html`, `property-details.html`, `compare-properties.html`, `saved-properties.html`, `cities.html`, `agents.html`, `agent-profile.html`, `login.html`, `register.html`, `post-property.html`, `about.html`, `contact.html`, `faq.html`, `privacy-policy.html`, `terms.html`
- **Customer Portal (`customer/`):** `dashboard.html`, `favourites.html`, `enquiries.html`, `profile.html`
- **Owner & Agent Portal (`agent/`):** `dashboard.html`, `properties.html`, `add-property.html`, `enquiries.html`, `site-visits.html`, `profile.html`
- **Super Admin Panel (`admin/`):** `index.html`, `properties.html`, `approvals.html`, `customers.html`, `agents.html`, `enquiries.html`, `locations.html`, `payments.html`, `subscriptions.html`, `banners.html`, `reports.html`, `settings.html`
- **Assets (`assets/`):** `css/`, `js/`, `images/` (local Indian real estate & landmark images + SVG fallback)
