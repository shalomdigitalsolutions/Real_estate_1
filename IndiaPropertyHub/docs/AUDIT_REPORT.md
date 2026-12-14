# IndiaPropertyHub — Complete Project Audit Report

**Scope Audited:** 43 HTML pages, 4 CSS stylesheets, 7 JavaScript modules (`IndiaPropertyHub/`)
**Current Architecture:** Frontend HTML5/CSS3/Vanilla JS prototype backed by `localStorage` (`IndiaPropertyHub_v1` in `assets/js/storage.js`).
**Target Architecture:** Python 3.12+ · Django 5.2 LTS · Django REST Framework · MySQL 8+ · Fetch API (`assets/js/api.js`) while preserving all 43 HTML pages, 4 CSS files, layout, colour palette, and image assets.

---

## 1. Critical Security & Functional Findings

| Area | Current Prototype Behaviour (`storage.js`, `auth.js`, `dashboard.js`, `admin.js`) | Gap / Risk | Required Backend Resolution |
| :--- | :--- | :--- | :--- |
| **Data Persistence** | `IPHStore` reads/writes `localStorage['IndiaPropertyHub_v1']`. | Data is browser-local only, lost on cache clear, not shared across users. | Replace with Django ORM models in MySQL 8+ and DRF endpoints via `assets/js/api.js`. |
| **Authentication** | `IPHAuth.login()` compares plaintext passwords in `localStorage`; `quickDemoLogin()` allows 1-click admin sign-in; `admin/index.html` and `agent/dashboard.html` load without server-side session checks. | Anyone can open `/admin/index.html` or `/agent/dashboard.html` directly; plaintext passwords in client storage; no CSRF/session validation. | Django Session/Token Auth with PBKDF2/Argon2 hashing, server-side role verification (`customer`, `agent`, `admin`), remove demo login shortcuts from production auth, enforce `@role_required` / DRF Permission classes on all APIs & protected views. |
| **Property Submission & Media** | `initPropertyWizard()` stores base64 `FileReader` strings or preset paths in `localStorage`. | Base64 inflates storage, no MIME/size validation, no media compression, no private document protection. | Multipart `POST /api/properties/` & `/api/properties/<id>/images/` storing validated JPG/PNG/WebP in `MEDIA_ROOT` (with Pillow optimization) and private docs in protected storage. |
| **Search & Dependent Locations** | `search.js` filters a 16-item JS array in memory; `INDIAN_STATES_AND_UTS` is hardcoded in `storage.js`. | Cannot scale to nationwide PIN codes/listings or support combined SQL indexes. | MySQL normalized `states`, `districts`, `cities`, `localities`, `pin_codes` tables + DRF `django-filter` / `Q` query filters + server-side pagination & sorting. |
| **Enquiries & Site Visits** | `addEnquiry()` and `addSiteVisit()` write to `localStorage`; no duplicate guard or owner isolation. | Agents see all enquiries globally; no server notification or audit record. | `POST /api/enquiries/` & `POST /api/site-visits/` with duplicate-submission guard, ownership scoping (`request.user`), and DB notifications. |
| **Admin KPIs & Reports** | `admin.js` computes KPIs from `localStorage` and hardcodes monthly chart arrays (`[42,58,...]`). | Monthly registration/enquiry/revenue charts are static demo arrays. | Aggregate KPIs and monthly time-series directly via Django ORM `Count`, `Sum`, `TruncMonth` queries; server-side CSV export endpoints. |

---

## 2. Page-by-Page Audit Matrix (All 43 HTML Pages)

### A. Public Website (21 Pages)

| Page | Existing UI Elements & Functionality | Current Data Source | Required Backend API | Required DB Tables | Permissions |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `index.html` | Top bar, sticky header, hero search (`homeSearchForm`, 5 tabs, dependent State/City), Featured grid, 12 Popular Cities, Premium Projects, Testimonials, CTA, Footer | `IPHStore` (`localStorage`) | `GET /api/public/home/`, `GET /api/locations/states/`, `GET /api/locations/cities/` | `properties`, `cities`, `projects`, `banners`, `testimonials`, `states` | Public (`AllowAny`) |
| `property-listing.html` | 13 filter selects (`filterCategory`..`sortSelect`), keyword/PIN inputs, amenity checkboxes, Grid/List toggle, pagination | `IPHStore` via `search.js` | `GET /api/properties/` (paginated + multi-filter + sort) | `properties`, `property_images`, `amenities`, `states`, `districts`, `cities`, `localities` | Public (`active` only) |
| `buy-properties.html` | Mounts shared filter sidebar & listing grid defaulted to `Buy` | `IPHStore` via `search.js` | `GET /api/properties/?category=Buy` | `properties`, `property_images`, location tables | Public (`active` only) |
| `rent-properties.html` | Mounts shared filter sidebar & listing grid defaulted to `Rent` | `IPHStore` via `search.js` | `GET /api/properties/?category=Rent` | `properties`, `property_images`, location tables | Public (`active` only) |
| `commercial.html` | Mounts shared filter sidebar & listing grid defaulted to `Commercial` | `IPHStore` via `search.js` | `GET /api/properties/?category=Commercial` | `properties`, `property_images`, location tables | Public (`active` only) |
| `plots-land.html` | Mounts shared filter sidebar & listing grid defaulted to `Plots & Land` | `IPHStore` via `search.js` | `GET /api/properties/?category=Plots+%26+Land` | `properties`, `property_images`, location tables | Public (`active` only) |
| `new-projects.html` | Builder Projects grid (`allProjectsGrid`) + filtered `New Projects` listings | `IPHStore` (`projects`, `properties`) | `GET /api/projects/`, `GET /api/properties/?category=New+Projects` | `projects`, `builders`, `properties` | Public |
| `property-details.html` | Image gallery, specs, RERA, amenities, Google Maps link, WhatsApp, `detailEnquiryForm`, `detailVisitForm`, Save/Compare, Similar Properties | `IPHStore` | `GET /api/properties/<id_or_slug>/`, `POST /api/enquiries/`, `POST /api/site-visits/`, `POST /api/favourites/toggle/`, `POST /api/comparisons/toggle/` | `properties`, `property_images`, `amenities`, `enquiries`, `site_visits`, `favourites`, `comparisons` | Public read; Auth or validated guest enquiry/visit |
| `compare-properties.html` | Side-by-side table (`compareMount`), Remove & Clear buttons | `IPHStore.comparisons` | `GET /api/comparisons/`, `POST /api/comparisons/toggle/`, `DELETE /api/comparisons/clear/` | `property_comparisons`, `properties` | Session / Authenticated Customer |
| `saved-properties.html` | Saved properties grid (`savedPropertiesGrid`), heart toggle | `IPHStore.favourites` | `GET /api/favourites/`, `POST /api/favourites/toggle/` | `favourites`, `properties` | Authenticated (`customer` / session) |
| `cities.html` | 12 Popular Indian City cards with counts | `IPHStore.cities` | `GET /api/cities/` (live property counts) | `cities`, `states`, `properties` | Public |
| `agents.html` | Agent directory + live search input | `IPHStore.agents` | `GET /api/agents/` | `agent_profiles`, `users` | Public (`verified` agents) |
| `agent-profile.html` | Agent profile card, RERA details, agent's active listings | `IPHStore.agents`, `properties` | `GET /api/agents/<id>/` | `agent_profiles`, `properties` | Public |
| `login.html` | `loginForm` + insecure 1-click demo buttons | `IPHAuth.login()` | `POST /api/auth/login/`, `POST /api/auth/password-reset/` | `users`, `django_session` | Public (anonymous) |
| `register.html` | `registerForm` (Customer / Owner / Agent tabs, +91 phone, State/City dropdowns) | `IPHAuth.register()` | `POST /api/auth/register/`, `POST /api/auth/verify-otp/` | `users`, `customer_profiles`, `agent_profiles` | Public (anonymous) |
| `post-property.html` | Hosts 6-step `initPropertyWizard` | `IPHStore.addProperty()` | `POST /api/properties/`, `POST /api/properties/<id>/images/` | `properties`, `property_images`, `property_documents` | Authenticated (`agent`/`owner`/`admin`) |
| `about.html` | CMS About heading & body | `IPHStore.cms` | `GET /api/cms/about/` | `cms_pages` | Public |
| `contact.html` | `contactUsForm` + office details | `IPHStore.cms`, `addEnquiry` | `GET /api/cms/contact/`, `POST /api/enquiries/` | `cms_pages`, `enquiries` | Public |
| `faq.html` | Accordion FAQs | Static HTML | `GET /api/cms/faq/` (optional CMS driven) | `cms_pages` | Public |
| `privacy-policy.html` | Static prototype privacy notice | Static HTML | `GET /api/cms/privacy/` | `cms_pages` | Public |
| `terms.html` | Static prototype terms | Static HTML | `GET /api/cms/terms/` | `cms_pages` | Public |

### B. Customer Portal (`customer/` — 4 Pages)

| Page | Existing UI & Controls | Current Source | Required Backend API | Required DB Tables | Permissions |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `customer/dashboard.html` | 4 KPI cards, Recent Saved, Notifications (`markReadBtn`) | `IPHStore` | `GET /api/customer/dashboard/`, `POST /api/notifications/mark-read/` | `favourites`, `comparisons`, `enquiries`, `site_visits`, `notifications` | Authenticated `customer` |
| `customer/favourites.html` | Saved properties grid with un-heart | `IPHStore.favourites` | `GET /api/favourites/`, `POST /api/favourites/toggle/` | `favourites`, `properties` | Authenticated `customer` |
| `customer/enquiries.html` | `custEnqBody`, `custVisitBody` + Cancel Visit button | `IPHStore.enquiries`, `siteVisits` | `GET /api/customer/enquiries/`, `GET /api/customer/site-visits/`, `PATCH /api/site-visits/<id>/` | `enquiries`, `site_visits` | Authenticated `customer` (owner-scoped) |
| `customer/profile.html` | `custProfileForm`, `custPwdForm` | `IPHStore.users` | `GET/PATCH /api/auth/me/`, `POST /api/auth/change-password/` | `users`, `customer_profiles` | Authenticated `customer` |

### C. Owner & Agent Portal (`agent/` — 6 Pages)

| Page | Existing UI & Controls | Current Source | Required Backend API | Required DB Tables | Permissions |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `agent/dashboard.html` | 4 KPIs, `agentLeadsChart`, Recent Leads, Listing preview | `IPHStore` | `GET /api/agent/dashboard/` | `properties`, `enquiries`, `site_visits` | Authenticated `agent`/`owner` |
| `agent/properties.html` | Searchable table, `editPropModal` (`editPropForm`), Mark Sold/Rented, Delete | `IPHStore` | `GET /api/agent/properties/`, `PATCH/DELETE /api/properties/<id>/` | `properties`, `property_images` | Authenticated `agent` (own records only) |
| `agent/add-property.html` | 6-step Property Submission Wizard + image upload | `IPHStore.addProperty()` | `POST /api/properties/`, `POST /api/properties/<id>/images/` | `properties`, `property_images`, `amenities` | Authenticated `agent`/`owner` |
| `agent/enquiries.html` | Lead pipeline table, status select, follow-up note save | `IPHStore.enquiries` | `GET /api/agent/enquiries/`, `PATCH /api/enquiries/<id>/` | `enquiries`, `enquiry_notes` | Authenticated `agent` (own properties only) |
| `agent/site-visits.html` | Confirm / Reject / Reschedule visit buttons | `IPHStore.siteVisits` | `GET /api/agent/site-visits/`, `PATCH /api/site-visits/<id>/` | `site_visits` | Authenticated `agent` (own properties only) |
| `agent/profile.html` | `agentProfForm`, Subscription plans, Razorpay payment history | `IPHStore` | `GET/PATCH /api/agent/profile/`, `GET /api/subscriptions/`, `POST /api/payments/create-order/`, `POST /api/payments/verify/` | `agent_profiles`, `subscription_plans`, `subscriptions`, `payments` | Authenticated `agent` |

### D. Super Admin Dashboard (`admin/` — 12 Pages)

| Page | Existing UI & Controls | Current Source | Required Backend API | Required DB Tables | Permissions |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `admin/index.html` | 8 KPI cards, 3 Chart.js charts, Recent Users, Recent Submissions + Quick Approve | `IPHStore` | `GET /api/admin/dashboard/` | All core tables (aggregated via ORM) | `admin` (Superuser / Staff) |
| `admin/properties.html` | Search, status filter, pagination, `admEditModal`, Feature/Approve/Reject/Delete, CSV Export | `IPHStore` | `GET /api/admin/properties/`, `PATCH/DELETE /api/admin/properties/<id>/`, `GET /api/admin/reports/properties.csv` | `properties`, `activity_logs` | `admin` |
| `admin/approvals.html` | Pending listings table, Approve / Reject (with reason) | `IPHStore` | `GET /api/admin/properties/?status=pending`, `POST /api/admin/properties/<id>/review/` | `properties`, `notifications`, `activity_logs` | `admin` |
| `admin/customers.html` | Search customers, Block / Unblock toggle | `IPHStore.users` | `GET /api/admin/customers/`, `PATCH /api/admin/users/<id>/status/` | `users`, `customer_profiles`, `activity_logs` | `admin` |
| `admin/agents.html` | Agents & RERA Verification + Builders tabs; Verify / Suspend | `IPHStore.agents`, `builders` | `GET /api/admin/agents/`, `PATCH /api/admin/agents/<id>/verify/`, `GET /api/admin/builders/` | `agent_profiles`, `builders`, `activity_logs` | `admin` |
| `admin/enquiries.html` | Enquiries & Site Visits tabs, status updates, CSV export | `IPHStore` | `GET /api/admin/enquiries/`, `PATCH /api/enquiries/<id>/`, `GET /api/admin/site-visits/` | `enquiries`, `site_visits` | `admin` |
| `admin/locations.html` | `addLocationForm`, filterable Indian States/Districts/Cities/Localities/PINs table | `IPHStore.locations` | `GET /api/locations/`, `POST /api/admin/locations/` | `states`, `districts`, `cities`, `localities`, `pin_codes` | `admin` |
| `admin/payments.html` | Payments log, Mark Refunded, CSV Export | `IPHStore.payments` | `GET /api/admin/payments/`, `POST /api/admin/payments/<id>/refund/` | `payments`, `subscriptions` | `admin` |
| `admin/subscriptions.html` | Plans grid + `addPlanForm` | `IPHStore.subscriptions` | `GET/POST /api/admin/subscription-plans/` | `subscription_plans` | `admin` |
| `admin/banners.html` | Banners, Advertisements, Testimonials tabs + Enable/Disable | `IPHStore` | `GET/PATCH/POST /api/admin/banners/`, `/api/admin/ads/`, `/api/admin/testimonials/` | `banners`, `advertisements`, `testimonials` | `admin` |
| `admin/reports.html` | 5 CSV export buttons + `revenueChart` | `IPHStore` | `GET /api/admin/reports/<type>/` (CSV & Chart JSON) | `properties`, `users`, `enquiries`, `payments` | `admin` |
| `admin/settings.html` | `genSettingsForm`, `cmsForm`, `seoForm`, Notifications, Roles, Activity Logs | `IPHStore` | `GET/PUT /api/admin/settings/`, `/api/admin/cms/`, `/api/admin/seo/`, `/api/admin/logs/` | `site_settings`, `cms_pages`, `seo_metadata`, `activity_logs`, `notifications` | `admin` |
