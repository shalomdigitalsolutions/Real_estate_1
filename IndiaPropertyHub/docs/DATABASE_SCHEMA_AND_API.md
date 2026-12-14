# IndiaPropertyHub — MySQL 8+ Database Schema & Django REST API Mapping

## 1. MySQL Relational Schema (`indiapropertyhub`)

### Core Accounts & Profiles
- **`users`** (`AbstractUser` extension): `id`, `username`, `email` (unique), `password` (Django PBKDF2/Argon2 hash), `full_name`, `phone` (+91 validated, indexed), `role` (`customer`, `agent`, `admin`), `is_email_verified`, `is_phone_verified`, `account_status` (`active`, `blocked`, `suspended`), `city`, `state`, `created_at`, `updated_at`.
- **`customer_profiles`**: `id`, `user_id` (FK -> `users`, unique), `preferred_city`, `budget_min`, `budget_max`, `created_at`, `updated_at`.
- **`agent_profiles`**: `id`, `user_id` (FK -> `users`, unique), `account_type` (`Owner`, `Agent`, `Builder`), `business_name`, `rera_number`, `experience_years`, `speciality`, `rating`, `deals_closed`, `verification_status` (`pending`, `verified`, `rejected`, `suspended`), `active_plan_id` (FK -> `subscription_plans`, nullable), `created_at`, `updated_at`.
- **`builders`**: `id`, `name`, `city`, `state`, `projects_count`, `rera_number`, `status` (`verified`, `pending`), `created_at`.

### Indian Location Hierarchy
- **`states`**: `id`, `name` (unique), `location_type` (`State` | `Union Territory`), `code` (indexed).
- **`districts`**: `id`, `state_id` (FK -> `states`), `name` (unique together `state_id, name`).
- **`cities`**: `id`, `district_id` (FK -> `districts`), `state_id` (FK -> `states`), `name`, `is_popular`, `tagline`, `image_path`.
- **`localities`**: `id`, `city_id` (FK -> `cities`), `name`, `pin_code` (6-digit Indian PIN, indexed).

### Properties, Media & Projects
- **`amenities`**: `id`, `name` (unique), `icon`.
- **`properties`**:
  - `id`, `property_uid` (unique e.g. `IPH-10001`), `slug` (unique, indexed)
  - `owner_id` (FK -> `users`), `agent_id` (FK -> `agent_profiles`, nullable)
  - `title`, `description`, `category` (`Buy`, `Rent`, `Commercial`, `Plots & Land`, `New Projects`), `property_type`
  - `state_id` (FK -> `states`), `district_id` (FK -> `districts`), `city_id` (FK -> `cities`), `locality_id` (FK -> `localities`, nullable), `locality_name`, `pin_code`, `full_address`, `latitude`, `longitude`
  - `expected_price` (BIGINT/Decimal), `rent_amount`, `price_type` (`sale` | `rent`), `maintenance_charges`, `security_deposit`, `is_negotiable`
  - `bhk`, `bathrooms`, `balconies`, `builtup_area`, `carpet_area`, `plot_area`, `area_unit`, `furnishing`, `floor_number`, `total_floors`, `parking`, `property_age`, `possession_status`
  - `posted_by` (`Owner`, `Agent`, `Builder`), `rera_id`, `approval_status` (`pending`, `active`, `rejected`, `sold`, `rented`, `suspended`), `rejection_reason`, `is_featured`, `is_verified`, `is_sample_demo`, `expiry_date`, `is_deleted` (soft delete), `created_at`, `updated_at`.
- **`property_images`**: `id`, `property_id` (FK -> `properties`), `image` (ImageField -> `media/properties/`), `is_primary`, `display_order`, `created_at`.
- **`property_documents`**: `id`, `property_id` (FK -> `properties`), `document` (FileField -> `media/private_docs/`), `doc_type`, `uploaded_by_id` (FK -> `users`), `created_at`.
- **`property_amenities`**: M2M through `properties` <-> `amenities`.
- **`projects`**: `id`, `name`, `builder_id` (FK -> `builders`), `city_id` (FK -> `cities`), `location_text`, `price_range`, `configuration`, `possession`, `rera_id`, `image_path`, `created_at`.

### Customer Interactions & CRM
- **`favourites`**: `id`, `user_id` (FK -> `users`), `property_id` (FK -> `properties`), `created_at` (unique together `user_id, property_id`).
- **`property_comparisons`**: `id`, `user_id` (FK -> `users`, nullable), `session_key`, `property_id` (FK -> `properties`), `created_at`.
- **`enquiries`**: `id`, `enquiry_uid` (unique e.g. `ENQ-501`), `property_id` (FK -> `properties`, nullable), `property_title`, `city_name`, `customer_id` (FK -> `users`, nullable), `agent_id` (FK -> `users`, nullable), `customer_name`, `customer_email`, `customer_phone`, `message`, `status`, `internal_note`, `created_at`, `updated_at`.
- **`site_visits`**: `id`, `visit_uid` (unique), `property_id` (FK -> `properties`), `customer_id` (FK -> `users`, nullable), `agent_id` (FK -> `users`, nullable), `customer_name`, `customer_phone`, `visit_date`, `time_slot`, `notes`, `status` (`pending`, `confirmed`, `rejected`, `rescheduled`, `cancelled`), `created_at`.

### Monetization, Marketing, CMS & System
- **`subscription_plans`**: `id`, `name`, `price_inr`, `duration_days`, `duration_label`, `listings_limit`, `featured_slots`, `badge`, `features_json`.
- **`payments`**: `id`, `payment_uid`, `order_id` (Razorpay order ref), `razorpay_payment_id`, `razorpay_signature`, `user_id` (FK -> `users`), `plan_id` (FK -> `subscription_plans`), `amount_inr`, `method`, `status` (`created`, `paid`, `failed`, `refunded`), `created_at`.
- **`banners`**, **`advertisements`**, **`testimonials`**, **`notifications`**, **`cms_pages`**, **`seo_metadata`**, **`site_settings`**, **`activity_logs`**.

---

## 2. Django REST API Endpoints (`/api/`)

| Group | Endpoints | Auth & Role Rules |
| :--- | :--- | :--- |
| **Auth** | `POST /api/auth/register/`, `POST /api/auth/login/`, `POST /api/auth/logout/`, `GET/PATCH /api/auth/me/`, `POST /api/auth/change-password/`, `POST /api/auth/forgot-password/` | Public for login/register; Authenticated for `me`/`change-password` |
| **Locations** | `GET /api/locations/states/`, `GET /api/locations/districts/?state_id=`, `GET /api/locations/cities/?district_id=&state_id=`, `GET /api/locations/localities/?city_id=`, `GET /api/locations/popular-cities/` | Public `GET` |
| **Public Properties & Projects** | `GET /api/public/home/`, `GET /api/properties/`, `GET /api/properties/<uid_or_slug>/`, `GET /api/projects/`, `GET /api/agents/`, `GET /api/agents/<id>/`, `GET /api/cms/<slug>/` | Public `GET` (only `active` properties) |
| **Property CRUD & Media** | `POST /api/properties/`, `PATCH/DELETE /api/properties/<uid>/`, `POST /api/properties/<uid>/images/`, `DELETE /api/properties/<uid>/images/<img_id>/`, `POST /api/properties/<uid>/documents/` | Authenticated `agent` (owner) or `admin` |
| **Favourites & Comparisons** | `GET /api/favourites/`, `POST /api/favourites/toggle/`, `GET /api/comparisons/`, `POST /api/comparisons/toggle/`, `DELETE /api/comparisons/clear/` | Authenticated `customer` (favourites) / Session (comparisons) |
| **Enquiries & Site Visits** | `POST /api/enquiries/`, `GET /api/customer/enquiries/`, `GET /api/agent/enquiries/`, `PATCH /api/enquiries/<id>/`, `POST /api/site-visits/`, `GET /api/customer/site-visits/`, `GET /api/agent/site-visits/`, `PATCH /api/site-visits/<id>/` | Role-scoped: Customer sees own; Agent sees own properties; Admin sees all |
| **Customer & Agent Dashboards** | `GET /api/customer/dashboard/`, `GET /api/notifications/`, `POST /api/notifications/mark-read/`, `GET /api/agent/dashboard/`, `GET /api/agent/properties/`, `GET/PATCH /api/agent/profile/`, `GET /api/subscriptions/`, `POST /api/payments/create-order/`, `POST /api/payments/verify/` | Strict Role Guards (`IsCustomer`, `IsAgent`, `IsAdmin`) |
| **Super Admin APIs** | `GET /api/admin/dashboard/`, `GET/PATCH/DELETE /api/admin/properties/`, `POST /api/admin/properties/<uid>/review/`, `GET/PATCH /api/admin/customers/`, `GET/PATCH /api/admin/agents/`, `GET /api/admin/builders/`, `POST /api/admin/locations/`, `GET/POST/PATCH /api/admin/banners/`, `GET/POST /api/admin/subscription-plans/`, `GET/POST /api/admin/payments/`, `GET/PUT /api/admin/settings/`, `GET /api/admin/reports/<type>/` | `IsSuperAdmin` (`user.role == 'admin'` or `is_superuser`) |
