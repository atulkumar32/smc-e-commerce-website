# Shree Mahaveer Collections (SMC) — E-Commerce Platform

A production-grade, full-featured e-commerce platform specializing in school bags, backpacks, laptop bags, ladies bags, sling bags, travel bags, and accessories. Built with **React 19 + Vite 8**, featuring the **VORANO Luxury Redesign** design system, Progressive Web App (PWA) capabilities, a dedicated customer account portal, and a pure-white enterprise Admin Management Panel.

- **Live Storefront:** [https://shreemahaveercollections.com](https://shreemahaveercollections.com)
- **API Base:** `https://shreemahaveercollections.com/apis/v1/`
- **Current Active Branch:** `new-design`

---

## Table of Contents

1. [Tech Stack & Architecture](#tech-stack--architecture)
2. [Getting Started](#getting-started)
3. [Project Structure](#project-structure)
4. [Design System & Styling (VORANO & Zero-MUI Shim)](#design-system--styling-vorano--zero-mui-shim)
5. [Progressive Web App (PWA)](#progressive-web-app-pwa)
6. [Public Web Storefront](#public-web-storefront)
7. [Customer User Portal](#customer-user-portal)
8. [Admin Management Panel](#admin-management-panel)
9. [Complete API Endpoints Directory](#complete-api-endpoints-directory)
10. [State Management & Local Storage](#state-management--local-storage)
11. [SEO & Open Graph](#seo--open-graph)
12. [Environment Configuration](#environment-configuration)
13. [Build & Deployment](#build--deployment)

---

## Tech Stack & Architecture

| Layer | Technology | Details |
|---|---|---|
| **Core Framework** | React 19.2.6 + Vite 8.0.12 | ESM build system with Fast Refresh (`@vitejs/plugin-react` v6.0.1) |
| **TypeScript Support** | TypeScript ~6.0.2 | Used for Vite config and typed PWA modules (`src/pwa/*.ts`, `*.tsx`) |
| **Routing** | React Router DOM v7.15.1 | Nested layouts (`StoreLayout`, `AdminLayout`, `UserLayout`) with auth guards |
| **UI & Icons** | Zero-MUI React/SCSS Shim + Lucide React v1.61.0 | Custom `muiShimPlugin()` in `vite.config.ts` aliases `@mui/*` & `@emotion/*` to pure React + SCSS (`src/shims/mui/`) |
| **Styling** | Sass / SCSS (v1.100) + VORANO Tokens | 1440px container standard, 900px tablet breakpoint, pure-white (`#ffffff`) admin UI |
| **Typography** | Google Fonts | `Space Grotesk`, `Inter`, `Playfair Display`, and `DM Sans` tokens |
| **PWA** | Custom Service Worker (`public/sw.js`) + `vite-plugin-pwa` v2.0.0 | Offline shell caching, install prompt, iOS guide, network bar, update toast |
| **Notifications** | React Toastify v11.1.0 | Top-right feedback toasts (`ToastContainer` in `src/App.jsx`) & `toastNotify.js` |
| **SEO & Meta** | React Helmet Async v3.0.0 | Dynamic title, meta description, canonical URL, Open Graph, and JSON-LD schema |
| **Spreadsheet / Bulk Import** | `xlsx` v0.18.5 | Client-side `.xlsx`, `.xls`, and `.csv` parsing and template export |
| **External APIs** | India Post API | Automated state and city lookup by 6-digit postal pincode |
| **Payment Gateway** | PhonePe Online Payment | Hosted checkout redirect with merchant order status polling |
| **Backend Integration** | PHP RESTful Services | Fetch-based action modules supporting `FormData` multipart & JSON payloads |

---

## Getting Started

### Prerequisites
- Node.js >= 18.x
- npm >= 9.x

### Installation & Run

```bash
# Clone the repository
git clone <repo-url>
cd schoolbags-ecommerce

# Install dependencies
npm install

# Start Vite development server (runs on http://localhost:5173)
npm run dev

# Build for production
npm run build

# Preview production build locally
npm run preview

# Run ESLint across project
npm run lint
```

---

## Project Structure

```
schoolbags-ecommerce/
├── public/                             # Static assets, PWA files & Netlify SPA rules
│   ├── icons/                          # Apple touch & standard app icons (192/512)
│   ├── screenshots/                    # PWA wide desktop & narrow mobile screenshots
│   ├── manifest.json                   # Web App Manifest (standalone, shortcuts, icons)
│   ├── manifest.webmanifest            # Alternate manifest link
│   ├── offline.html                    # Branded offline fallback page
│   ├── sw.js                           # Service worker (smc-v1.0.0)
│   └── _redirects                      # SPA fallback rule (/* /index.html 200)
├── src/
│   ├── Actions/                        # API action dispatchers
│   │   ├── Users/                      # DashboardCountActions, FetchUserOrderAction, FetchUserProfile, UserAddressActions
│   │   ├── Web/                        # CreateOrderActions, GetProductDetailsActions, GetProductListAction, PaymentStatus
│   │   ├── AuthAction.js               # Customer & admin login/register/logout
│   │   ├── BulkUploadColorsActions.js  # Color code bulk upload & listing
│   │   ├── CategoryAction.js           # Main & sub-category CRUD
│   │   ├── CheckPinCodeAction.js       # Public pincode serviceability lookup
│   │   ├── DashboardAction.js          # Admin dashboard KPI statistics
│   │   ├── fetchCategoriesForProduct.js# Live category selector loader
│   │   ├── FetchShipmentDeatilsActions.js # Admin shipment data fetcher
│   │   ├── GetAdminOrderDetailsActions.js # Admin order listing, filtering & stats
│   │   ├── GetProductIdToReviewsActions.js # Reviews & ratings CRUD
│   │   ├── GetProductsActions.js       # Master products list fetcher
│   │   ├── OrderStatusAction.js        # Order status, invoice PDF & Ready-to-Dispatch
│   │   ├── ProductUploadAction.js      # Master product create/update/delete
│   │   ├── ProductVariantAction.js     # Variant bulk create, update, delete & fetch
│   │   ├── ReviewNotificationActions.js# Inactive/pending reviews fetcher for notifications & KPI
│   │   ├── SavePincodeAction.js        # Single pincode save
│   │   ├── ShipmentActions.js          # Shipment status operations
│   │   ├── UploadloadPinCodesActions.js# Pincode listing & Excel/CSV bulk upload
│   │   ├── UserAction.js               # Admin registered user directory
│   │   └── UserOrderDashboardAction.js # User order overview helper
│   ├── assets/                         # Brand logos, banners, illustrations & category photography
│   ├── components/                     # Shared UI components
│   │   ├── AdminComponent/             # Shared admin helper widgets
│   │   ├── AdminFilters/               # Reusable admin filter toolbar
│   │   ├── AdminHeader/                # Admin topbar with live pending-reviews notification bell
│   │   ├── AdminLayout/                # Pure React + SCSS admin shell layout
│   │   ├── BackToTop/                  # Floating scroll-to-top button
│   │   ├── BottomNav/                  # Mobile storefront bottom navigation bar
│   │   ├── Breadcrumbs/                # Storefront breadcrumb trail
│   │   ├── Card/ & CardSlider/         # Presentation cards and multi-card slider
│   │   ├── CartDrawer/                 # Slide-out mini-cart drawer
│   │   ├── CommonDropdown/             # Standard admin dropdown
│   │   ├── CommonInput/                # Standard admin text/number input
│   │   ├── CustomDropdown/             # VORANO luxury dropdown
│   │   ├── CustomSelect/               # Styled select control
│   │   ├── ExpandSlider/               # Interactive expanding showcase slider
│   │   ├── Footer/                     # Multi-column branded storefront footer
│   │   ├── Header/                     # Sticky header with Imported/Vorano toggle, search & cart badge
│   │   ├── Modal/ & ModalComponent/    # Reusable modal wrappers
│   │   ├── NavDrawer/                  # Mobile navigation drawer
│   │   ├── OrderActionDialog/          # Order approve/reject reason dialog
│   │   ├── Paginations/                # Pagination controls
│   │   ├── ProductCard/                # Storefront product card with color swatches & quick actions
│   │   ├── RecentlyViewedSlider/       # Recently viewed / related products carousel
│   │   ├── RevealOnScroll/             # IntersectionObserver scroll animation trigger
│   │   ├── ScrollProgress/             # Top page scroll progress bar
│   │   ├── ScrollToTop/                # Route-change scroll reset
│   │   ├── SearchableDropdown/         # Floating-notch searchable dropdown with swatch & hex support
│   │   ├── Seo/                        # ProductDetailSeo & ProductListSeo (JSON-LD & OG tags)
│   │   ├── Sidebar/                    # Admin dark sidebar with collapsible/flyout submenus
│   │   ├── SkeletonCard/               # Storefront product grid loading skeleton
│   │   ├── SkeletonProductDetail/      # Product detail loading skeleton
│   │   ├── StaggerReveal/              # Staggered reveal animation wrapper
│   │   ├── StatsCard/                  # Reusable KPI metric card
│   │   ├── TableComponent/             # Pure React + SCSS SaaS table with server/client pagination
│   │   ├── Topbar/                     # Storefront announcement bar
│   │   ├── UserSidebar/                # Customer portal sidebar drawer
│   │   └── UserTopbar/                 # Customer portal top header
│   ├── Config/
│   │   ├── ApiConfig.js                # Origin-based environment resolver (Production / UAT / Dev)
│   │   ├── brandConfig.js              # Centralized brand name, social links, helpline & showroom info
│   │   └── UrlsConfig.js               # Complete API endpoints & media/upload base URLs
│   ├── context/
│   │   ├── AdminContext.jsx            # Admin state cache
│   │   ├── CartContext.jsx             # Persistent cart & wishlist (localStorage) + toast feedback
│   │   └── CartDrawerContext.jsx       # Global cart drawer open/close state
│   ├── data/
│   │   ├── mockCategories.js           # Fallback category definitions
│   │   └── mockData.js                 # Fallback mock catalog/metrics
│   ├── hooks/
│   │   └── useScrollDirection.js       # Scroll direction detector hook
│   ├── layouts/
│   │   ├── StoreLayout.jsx             # Storefront wrapper (Header + Outlet + Footer + BottomNav)
│   │   └── UserLayout.jsx              # Customer account portal wrapper (UserSidebar + UserTopbar)
│   ├── pages/
│   │   ├── about/                      # Brand heritage, craftsmanship, sustainability & care guide
│   │   ├── admin/                      # Enterprise Admin Panel (pure white UI)
│   │   │   ├── AddNewPinCode/          # Pincode CRUD, India Post auto-fill & Excel bulk upload
│   │   │   ├── AddReviewRatings/       # Review moderation & admin review authoring
│   │   │   ├── BulkColorsUpload/       # Color palette Excel/CSV import & live swatch directory
│   │   │   ├── Categories/             # Main category & sub-category management
│   │   │   ├── Coupons/                # Promotional coupons, rules & targeting
│   │   │   ├── Dashboard/              # Refactored Store Intelligence (useDashboard, hero & grouped KPI cards)
│   │   │   ├── Login/                  # Standalone admin login page
│   │   │   ├── Orders/                 # Order processing lifecycle, filter KPI cards & invoice PDF
│   │   │   ├── Products/               # Master products + expandable variants + AddNewProduct/AddNewVarient/AddVarients
│   │   │   ├── SendEmails/             # Rich text email campaign composer & history
│   │   │   ├── Shipment/               # Logistics tracking & shipment approval
│   │   │   └── Users/                  # Registered customer directory
│   │   ├── auth/                       # Customer Login & Register pages
│   │   ├── cart/                       # Full cart page with free-shipping progress
│   │   ├── checkout/                   # 3-step checkout (Address -> Payment -> Review) & PhonePe
│   │   ├── contact/                    # Customer inquiry, shipping & store locator
│   │   ├── home/                       # VORANO homepage (VHero, VCategories, VBestsellers, VSignatureCollection, VBrandSpotlight, VPromoBanners, VBenefits)
│   │   ├── payment/                    # PaymentLoading, PaymentSuccess, PaymentFailed
│   │   ├── product/                    # ProductList & ProductDetail (zoom lens, lightbox, reviews modal)
│   │   ├── upComingPage/               # Standalone coming-soon page (`/upcoming`)
│   │   ├── user/                       # Customer account portal (`Dashboard`, `Orders`, `Profile`)
│   │   └── wishlist/                   # Saved favorites page
│   ├── pwa/                            # Progressive Web App UI & hooks
│   │   ├── components/                 # Re-exported modular PWA wrappers
│   │   ├── IOSInstallGuide.tsx         # Safari "Add to Home Screen" bottom sheet
│   │   ├── NetworkStatusBar.tsx        # Online/offline live status indicator
│   │   ├── PWAInstallPrompt.tsx        # Home-page install widget with 10s auto-minimize countdown
│   │   ├── PWAUpdateToast.tsx          # New service worker version prompt
│   │   ├── PWA.scss                    # PWA widget styling
│   │   ├── usePWA.ts                   # beforeinstallprompt, SW lifecycle & online/offline hook
│   │   └── index.ts                    # Barrel exports
│   ├── routes/
│   │   ├── AdminRoutes.jsx             # AdminShell wrapping ThemeProvider + AdminProvider + AdminLayout
│   │   ├── AppRoutes.jsx               # Root route table & AdminGuard / AdminLoginGuard
│   │   ├── UserGuard.jsx               # Customer auth guard
│   │   └── UserRoutes.jsx              # Protected `/user/*` routes
│   ├── services/
│   │   ├── api.js                      # Base fetch wrapper
│   │   ├── apiClients.js               # Admin & user localStorage auth helpers
│   │   └── productApi.js               # Offline-tolerant product storage fallback
│   ├── shims/mui/                      # Zero-MUI drop-in React/SCSS implementations of @mui/* & @emotion/*
│   ├── Styles/                         # Global styles, color palette tokens, mixins & toast overrides
│   ├── theme/
│   │   └── adminTheme.js               # Theme tokens for AdminShell
│   └── utils/
│       ├── adminValidation.js          # Admin form validation helpers
│       ├── apiDebug.js                 # Structured console API debugger
│       ├── numberValidation.js         # Non-negative & positive number validation across admin/web forms
│       ├── seo.js                      # Title, meta description, canonical & JSON-LD builders
│       ├── slug.js                     # SEO product slug & title casing helpers
│       ├── toastNotify.js              # Toastify notification wrapper
│       └── validators.js               # Checkout, shipping & numeric input key/paste guards
├── eslint.config.js
├── index.html                          # Root HTML with PWA meta tags & early SW/prompt capture
├── package.json
├── tsconfig.json
└── vite.config.ts                      # Vite 8 config with muiShimPlugin & /smc dev proxy
```

---

## Design System & Styling (VORANO & Zero-MUI Shim)

- **VORANO Storefront System:**
  - Typography: `Playfair Display` (editorial headings), `Space Grotesk` / `Inter` / `DM Sans` (body & UI).
  - Container standard: `1440px` desktop max width, `1.75rem` (`28px`) padding, `@media (max-width: 900px)` tablet breakpoint.
- **Zero-MUI Compatibility Layer (`src/shims/mui/` + `vite.config.ts`):**
  - Instead of bundling heavy external `@mui/material`, `@mui/icons-material`, or `@emotion/*` packages, `muiShimPlugin()` in `vite.config.ts` resolves all MUI imports to lightweight pure React + SCSS components (`Dialog`, `TextField`, `Tooltip`, `Alert`, `Autocomplete`, `Pagination`, etc.) paired with `lucide-react`.
- **Pure-White Admin UI & Custom Controls:**
  - Admin pages, cards, tables, and modals enforce a clean pure-white (`#ffffff`) background with `#e2e8f0` hairline borders.
  - **`SearchableDropdown` (`src/components/SearchableDropdown/`):** Floating notched border label, integrated top search input, keyboard navigation, clear button, and built-in circular color swatch + monospace hex code badges.
  - **`TableComponent` (`src/components/TableComponent/`):** Zero-MUI responsive table supporting both client-side and server-side pagination, loading skeletons, and status pills.

---

## Progressive Web App (PWA)

The storefront ships with an installable PWA experience:

- **Manifest (`public/manifest.json`):** Configured with `display: "standalone"`, `start_url: "/"`, adaptive/maskable icons (`192x192`, `512x512`, SVG), wide/narrow screenshots, and app shortcuts (*New Arrivals*, *School Bags*, *Backpacks*, *Cart*).
- **Service Worker (`public/sw.js` — `smc-v1.0.0`):**
  - **Precache & Cache-First:** App shell, offline page (`/offline.html`), and core icons/assets.
  - **Stale-While-Revalidate:** Media & image cache with LRU size limit (`MAX_IMAGE_ENTRIES = 120`).
  - **Network-First:** Page navigation with `/offline.html` fallback when offline.
  - **Strictly Network-Only:** Sensitive endpoints (`/checkout`, `/api/payment`, `/api/checkout`, `/api/auth`, `/api/user`, `/orders/create`, `razorpay`, `stripe`, `paypal`) are never cached.
- **Home-Page Install Prompt Scope:**
  - `index.html` captures `beforeinstallprompt` early and registers `/sw.js`.
  - Both `PWAInstallPrompt.tsx` (10-second auto-minimize floating widget) and the `Header` install buttons currently display **only on the website Home Page routes** (`/`, `/home`, `/uat`, `/uat/`), keeping inner pages and the `/admin/*` panel unobstructed.
- **Connectivity & Updates:** `NetworkStatusBar` alerts users when offline/restored, `IOSInstallGuide` assists Safari users, and `PWAUpdateToast` triggers `SKIP_WAITING` for new releases.

---

## Public Web Storefront

### Pages & Routing

| Route | Page | Description |
|---|---|---|
| `/`, `/home`, `/uat`, `/uat/` | `HomePage` | VORANO luxury homepage with curated storefront sections |
| `/upcoming` | `UpcomingPage` | Standalone launch / coming-soon page |
| `/products` | `ProductList` | Search, sorting, price range, brand (`Vorano`/`Imported`), and category filters |
| `/products/:slug` | `ProductDetail` | 2×2 mosaic gallery, magnifying lens zoom, lightbox, swatches, pincode & reviews |
| `/products/school-bags`, `/products/purses`, `/products/wallets`, `/products/new-arrivals` | `ProductList` | Dedicated collection/category entry routes |
| `/cart` | `CartPage` | Cart items, quantity steppers, tax & free-shipping progress meter |
| `/checkout` | `CheckoutPage` | 3-step checkout (Address → Payment → Review) with PhonePe redirect |
| `/wishlist` | `WishlistPage` | Saved favorites with quick move-to-cart |
| `/payment/loading` | `PaymentLoadingPage` | Polls PhonePe merchant order payment status |
| `/payment/success` | `PaymentSuccessPage` | Order confirmation screen |
| `/payment/failed` | `PaymentFailedPage` | Payment failure screen with retry link |
| `/login` | `LoginPage` | Customer authentication |
| `/register`, `/signup` | `RegisterPage` | Customer account registration |
| `/about`, `/craftsmanship`, `/sustainability`, `/privacy-policy`, `/care-guide` | `AboutPage` | Brand heritage, craft, sustainability, and care guide |
| `/contact`, `/shipping-returns`, `/store-locator` | `ContactPage` | Customer support form, shipping policy, and showroom details |

### Key Storefront Features

1. **VORANO Homepage Composition (`src/pages/home/index.jsx`):**
   - Renders `VHero` → `VCategories` → `VBestsellers` → `VSignatureCollection` → `VBrandSpotlight` → `VPromoBanners` → `VBenefits`.
   - Sticky `Header` features an **Imported / Vorano** collection toggle, contextual search bar, wishlist badge, cart drawer button, and mobile `BottomNav` / `NavDrawer`.
2. **Interactive Product Detail Page (`src/pages/product/ProductDetail/`):**
   - **2×2 Image Mosaic & Magnifying Lens Zoom:** Real-time cursor-tracked `2.6×` optical zoom portal with safe CSS background URL escaping (`formatBgUrl`).
   - **Full-Screen Lightbox:** High-resolution gallery viewer with thumbnail strip and `ArrowLeft`/`ArrowRight`/`Escape` keyboard controls.
   - **Live Variant & Color Swatches:** Dynamic switching of gallery images, MRP, selling price, discount, SKU, and stock.
   - **Pincode Serviceability & Reviews Modal:** Real-time pincode delivery check (`checkPincode.php`) and customer review viewer/submission dialog.
3. **Cart & Slide-Out Cart Drawer (`CartContext` + `CartDrawer`):**
   - Persisted via `smc_cart` and `smc_wishlist` in `localStorage`.
   - Automatic `8%` tax estimation and free-shipping threshold (`₹5,000`).
4. **Checkout & PhonePe Integration:**
   - Validated 3-step flow (`Address → Payment → Review`) creating orders via `CreateOrderOnline.php` and polling completion at `/payment/loading`.

---

## Customer User Portal

Accessible under `/user/*` and protected by `UserGuard`:

| Route | Page | Description |
|---|---|---|
| `/user/dashboard` (or `/dashboard`) | `UserDashboardPage` | Account KPI metrics, order overview, recent addresses, wishlist & tracking |
| `/user/orders` (or `/orders`) | `UserOrders` | Paginated order history with interactive delivery progress stepper |
| `/user/profile` (or `/profile`) | `UserProfile` | Profile editor, saved shipping addresses (`AddressTab`), and password tab |
| `/user/security` | `UserProfile` | Direct link to Security / Password tab (`initialTab={1}`) |
| `/user/wishlist` | `WishlistPage` | Customer portal wishlist view |
| `/user/cart` | `CartPage` | Customer portal cart view |

---

## Admin Management Panel

Protected by `AdminGuard` under `/admin/*`, featuring a pure-white (`#ffffff`) SaaS UI, dark navigation `Sidebar` with hover flyouts, and `AdminHeader` with live pending-review alerts.

### Admin Routes

| Route | Page | Description |
|---|---|---|
| `/admin/login` | `AdminLoginPage` | Standalone branded admin sign-in |
| `/admin/dashboard` | `DashboardPage` | Store Intelligence KPI cards (hero Revenue & Orders spotlights + 12 grouped metrics) |
| `/admin/products` | `ProductsPage` | Master products table with expandable variants drawer and status filters |
| `/admin/add-variant` | `AddVarientsPage` | Dedicated variant manager with searchable master-product selector & bulk staging |
| `/admin/categories` | `CategoriesPage` | Main categories and sub-categories CRUD with image uploads |
| `/admin/orders` | `OrdersPage` | Order lifecycle workflow, 6-card KPI filter strip, invoice PDF & Ready-to-Dispatch |
| `/admin/users` | `UsersPage` | Registered customer directory with search and pagination |
| `/admin/shipments` | `ShipmentPage` | Shipment tracking & status approvals |
| `/admin/pincodes`, `/admin/add-pin-code` | `PincodePage` | Pincode manager with India Post auto-fill & Excel bulk upload |
| `/admin/bulk-upload-colors` | `BulkColorsUploadPage` | Color palette Excel/CSV import with downloadable template & swatches |
| `/admin/reviews` | `AddReviewRatingsPage` | Customer review moderation & official admin review creation |
| `/admin/coupons` | `CouponsPage` | Promotional coupon builder with product/user targeting |
| `/admin/send-emails` | `SendEmailsPage` | Rich text email marketing campaigns & analytics |

### Key Admin Highlights

- **Store Intelligence Dashboard (`src/pages/admin/Dashboard/`):**
  - Cleanly separated into [`useDashboard.js`](src/pages/admin/Dashboard/useDashboard.js), [`DashboardData.js`](src/pages/admin/Dashboard/DashboardData.js), [`index.jsx`](src/pages/admin/Dashboard/index.jsx), and [`style.scss`](src/pages/admin/Dashboard/style.scss).
  - Features a 2-column Hero Spotlight (**Total Revenue** with Avg. Order Value & Delivery Rate; **Total Orders** with segmented pipeline progress bar) and 3 symmetrical 4-column card groups (**Order Pipeline**, **Catalog & Inventory**, **Customers & Reviews**), pure-white shimmer skeleton loader, and manual Refresh control.
- **Master Product Creation (`AddNewProduct`):**
  - Defaults GST to `18%` (`DEFAULT_GST = '18'`), validates numeric fields against negative inputs (`numberValidation.js`), and uses `SearchableDropdown` for category selection.
- **Product Variants Management (`AddVarients` & `AddNewVarient`):**
  - Searchable master product selection (`SearchableDropdown`) and custom `SKU ID` field (30–50 characters).
  - Live color selection from `GetColorToProductsVarients.php` rendered via `SearchableDropdown` with circular color swatches and hex codes.
  - First uploaded variant image automatically becomes primary `main_img`, with remaining slots sent as `images[]` / `other_images[]`.
  - Deletion uses a rich confirmation `<Dialog>` (displaying Product ID, Variant ID, SKU ID, swatch, and stock), sends `product_id` alongside variant identifiers in both URL params and JSON body, and reports status via `react-toastify`.
- **Pincodes, Colors, Reviews, Coupons & Email Campaigns:**
  - India Post (`api.postalpincode.in`) state/city auto-resolution and `xlsx` bulk imports for pincodes and color palettes.
  - Built-in Rich Text Editor (`SendEmails`), customer audience filtering (`all_users`, `all_customers`, `inactive_users`, `custom`), and review moderation notifications in `AdminHeader`.

---

## Complete API Endpoints Directory

All endpoints resolve relative to `BASE_URL` in `src/Config/ApiConfig.js` and are centralized in `src/Config/UrlsConfig.js`:

### 1. Customer & Authentication Endpoints

| Domain | Action | Method | Path |
|---|---|---|---|
| **Auth** | Customer Login | POST | `smc/user/api/login.php` |
| **Auth** | Customer Register | POST | `smc/user/api/register.php` |
| **Auth** | Logout | POST | `smc/api/Logout.php` |
| **User** | Dashboard Metrics | GET | `smc/user/api/userDashboardTotalCount.php` |
| **User** | Orders History | GET | `smc/user/api/userOrderDetailsList.php` |
| **User** | Get Profile | GET | `smc/user/api/GetUserProfileDetails.php` |
| **User** | Update Profile | POST | `smc/user/api/userProfileUpdate.php` |
| **User** | Update Password | POST | `smc/user/api/userPasswordUpdate.php` |
| **User** | Save Shipping Address | POST | `smc/user/api/SaveUserAddress.php` |
| **User** | List Shipping Addresses | GET | `smc/user/api/GetUserAddresses.php` |

### 2. Storefront Web Endpoints

| Domain | Action | Method | Path |
|---|---|---|---|
| **Catalog** | Product List | GET | `smc/api/v1/data/GetProductList.php` |
| **Catalog** | Product Details | GET | `smc/api/v1/data/GetProductDetails.php?product_id=` |
| **Catalog** | Main Categories & Subs | GET | `smc/api/v1/data/getMainCategories.php` |
| **Pincode** | Check Serviceability | GET | `smc/api/v1/data/checkPincode.php?pincode=` |
| **Reviews** | Public Reviews List | GET | `smc/api/v1/data/GetReviewAndRatings.php` |
| **Reviews** | Submit Review | POST JSON | `smc/admin/api/saveReviewsAndRating.php` |
| **Checkout** | Create Online Order | POST JSON | `smc/api/v1/data/CreateOrderOnline.php` |
| **Payment** | PhonePe Order Status | GET | `smc/payments/paymentStatus.php?merchantOrderId=` |

### 3. Admin Control Endpoints

| Domain | Action | Method | Path |
|---|---|---|---|
| **Auth** | Admin Login | POST | `smc/admin/api/AdminLogin.php` |
| **Dashboard** | Total KPI Counts | GET | `smc/admin/api/DashboardGetTotalCount.php` |
| **Products** | Fetch Master Products | GET | `smc/admin/api/GetProducts.php?page=&limit=` |
| **Products** | Create Master Product | POST multipart | `smc/admin/api/CreateProducts.php` |
| **Products** | Update Master Product | POST multipart | `smc/admin/api/UpdateProducts.php` |
| **Products** | Delete Master Product | POST JSON | `smc/admin/api/DeleteProducts.php` |
| **Variants** | Fetch Product Variants | GET | `smc/admin/api/GetProductVariants.php?product_id=` |
| **Variants** | Bulk/Create Variants | POST multipart | `smc/admin/api/CreateProductVariant.php` |
| **Variants** | Update Variant | POST multipart | `smc/admin/api/UpdateProductVariant.php` |
| **Variants** | Delete Variant | POST JSON + Query | `smc/admin/api/DeleteProductVariant.php` |
| **Variants** | Get Variant Colors | GET | `smc/admin/api/GetColorToProductsVarients.php` |
| **Categories** | Fetch Sub-Categories | GET | `smc/admin/api/GetCategory.php` |
| **Categories** | Create Sub-Category | POST multipart | `smc/admin/api/CreateCategory.php` |
| **Categories** | Update Sub-Category | POST JSON | `smc/admin/api/UpdateCategory.php` |
| **Categories** | Delete Sub-Category | DELETE | `smc/admin/api/DeleteCategory.php?category_id=` |
| **Categories** | Fetch Main Categories | GET | `smc/admin/api/getMainCategories.php` |
| **Categories** | Create Main Category | POST multipart | `smc/admin/api/createMainCategory.php` |
| **Orders** | Get Order List & Stats | GET | `smc/admin/api/GetOrderDetails.php` |
| **Orders** | Update Order Status | POST | `smc/admin/api/OrderStatusActions.php` |
| **Orders** | Generate PDF Invoice | POST | `smc/admin/api/GenerateAdminInvoice.php` |
| **Orders** | Ready to Dispatch | POST | `smc/admin/api/ReadyToDispatch.php` |
| **Shipments** | Get Shipment List | GET | `smc/admin/api/GetShipmentDetails.php` |
| **Users** | Get Registered Users | GET | `smc/admin/api/GetResigerteduserList.php` |
| **Users** | Get User Directory | GET | `smc/admin/api/GetUsers.php` |
| **Pincodes** | Fetch Pincodes List | GET | `smc/admin/api/GetPincodeList.php` |
| **Pincodes** | Save Single Pincode | POST JSON | `smc/admin/api/savePincodes.php` |
| **Pincodes** | Bulk Upload Pincodes | POST multipart | `smc/admin/api/BulkUploadPincodes.php` |
| **Colors** | Bulk Upload Colors | POST multipart | `smc/admin/api/BulkUploadColors.php` |
| **Colors** | Get Uploaded Colors | GET | `smc/admin/api/getColorsList.php` |
| **Reviews** | Get Products for Reviews | GET | `smc/admin/api/getProductDataToReviews.php` |
| **Reviews** | Get All Reviews List | GET | `smc/admin/api/GetAllReviews.php` |
| **Reviews** | Update Review / Status | POST | `smc/admin/api/UpdateReviewAndRating.php` |
| **Reviews** | Delete Review | POST | `smc/admin/api/DeleteReview.php` |
| **Coupons** | Create Coupon | POST JSON | `smc/admin/api/AddNewCoupans.php` |
| **Coupons** | Get Coupons List | GET | `smc/admin/api/GetCoupanLists.php` |
| **Coupons** | Update Coupon | POST JSON | `smc/admin/api/UpdateCoupon.php` |
| **Coupons** | Delete Coupon | POST JSON | `smc/admin/api/DeleteCoupon.php` |
| **Campaigns** | Create / Send Campaign | POST multipart | `smc/admin/api/CreateEmailCampaign.php` |
| **Campaigns** | Fetch Campaigns History | GET | `smc/admin/api/GetEmailCampaigns.php` |

---

## State Management & Local Storage

| Store / Key | Scope | Mechanism | Description |
|---|---|---|---|
| `smc_cart` | Storefront | `localStorage` via `CartContext` | Persists cart items, quantities, and selected variants |
| `smc_wishlist` | Storefront | `localStorage` via `CartContext` | Persists saved wishlist product IDs and details |
| `smc_pwa_install_dismissed_until` | PWA | `localStorage` via `usePWA` | Stores temporary dismissal expiry timestamp for install banner |
| `schoolbags_products` | Fallback | `localStorage` via `productApi.js` | Offline-tolerant local product fallback store |
| `user_logged_in` | User Portal | `localStorage` via `apiClients` | Customer session authentication flag |
| `user_token` | User Portal | `localStorage` via `apiClients` | Customer session authentication token |
| `user_profile` | User Portal | `localStorage` via `apiClients` | Cached customer profile object |
| `admin_logged_in` | Admin Panel | `localStorage` via `apiClients` | Admin session authentication flag |
| `admin_token` | Admin Panel | `localStorage` via `apiClients` | Admin Bearer authentication token |
| `admin_user` | Admin Panel | `localStorage` via `apiClients` | Cached admin user profile details |

---

## SEO & Open Graph

- **Provider:** `react-helmet-async` wraps the entire root application in `src/App.jsx`.
- **Product Detail Pages (`ProductDetailSeo`):**
  - Dynamic `<title>` (`buildTitle`), `<meta name="description">` (`buildMetaDesc`), and canonical URL (`canonicalUrl`).
  - Open Graph (`og:title`, `og:description`, `og:image`, `og:price:amount`, `og:price:currency`) and Twitter Card (`summary_large_image`).
  - JSON-LD `Product` and `BreadcrumbList` structured data (`src/utils/seo.js`).
- **Product Listing Pages (`ProductListSeo`):**
  - Category-specific meta titles, descriptions, and `CollectionPage` JSON-LD schema.
- **Slug Format:** SEO-friendly slugs embedding product IDs (e.g., `/products/classic-school-bag-smc-00042`).

---

## Environment Configuration

Environment URLs are resolved automatically from `window.location.origin` in `src/Config/ApiConfig.js`:

```javascript
const ENVIRONMENTS = {
  production: {
    FRONTEND_URL: "https://shreemahaveercollections.com",
    BASE_URL: "https://shreemahaveercollections.com/apis/v1/",
  },
  uat: {
    FRONTEND_URL: "https://shreemahaveercollections.com",
    BASE_URL: "https://shreemahaveercollections.com/apis/v1/",
  },
  development: {
    FRONTEND_URL: "http://localhost:5173",
    BASE_URL: "https://shreemahaveercollections.com/apis/v1/",
  },
};
```

`vite.config.ts` also configures a local `/smc` dev proxy targeting `http://localhost` when testing against a local PHP server.

---

## Build & Deployment

1. **Compile Application:**
   ```bash
   npm run build
   ```
   Outputs optimized production assets to the `dist/` directory.

2. **Server SPA Routing:**
   Route all unmatched requests to `index.html`.
   *(Included `public/_redirects`: `/*  /index.html  200` for Netlify/Cloudflare Pages)*.

3. **Apache `.htaccess` Example:**
   ```apache
   <IfModule mod_rewrite.c>
     RewriteEngine On
     RewriteBase /
     RewriteRule ^index\.html$ - [L]
     RewriteCond %{REQUEST_FILENAME} !-f
     RewriteCond %{REQUEST_FILENAME} !-d
     RewriteRule . /index.html [L]
   </IfModule>
   ```

---

## License

Private and Confidential &copy; **Shree Mahaveer Collections (SMC)**. All rights reserved.
