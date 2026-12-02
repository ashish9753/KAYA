# 🏺 KAYA — Online Personalized Home Décor Store (Django Templates + SQLite)

[![Python](https://img.shields.io/badge/Python-v3.12+-3776AB?style=flat-square&logo=python&logoColor=white)](https://www.python.org/)
[![Django](https://img.shields.io/badge/Django-v5.x-092E20?style=flat-square&logo=django&logoColor=white)](https://www.djangoproject.com/)
[![Django Templates](https://img.shields.io/badge/Frontend-Django_Templates-0c4b33?style=flat-square&logo=django&logoColor=white)](https://docs.djangoproject.com/en/stable/topics/templates/)
[![Django REST Framework](https://img.shields.io/badge/DRF-v3.15-A30000?style=flat-square)](https://www.django-rest-framework.org/)
[![SQLite](https://img.shields.io/badge/SQLite-v3.x-003B57?style=flat-square&logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v3.x-38bdf8.svg?style=flat-square&logo=tailwind-css)](https://tailwindcss.com)

**KAYA** is an artisanal personalized home décor platform. 100% of the luxury aesthetic, 3D interactive customization studio, AI Wall Art Spec generator, Brevo OTP authentication, and customer/admin workflows are natively rendered via **Django Templates (HTML5 + DTL + Vanilla JS)** and backed by a modern **Python Django REST Framework** backend and a **SQLite** database.

---

## 🏛️ System Architecture

```
KAYA/
├── Backend/                      # Django Full-Stack Application & API
│   ├── manage.py                      # Django CLI Management Script
│   ├── db.sqlite3                     # Local database, created at runtime and excluded from Git
│   ├── config/                        # Django Project Settings & Root Routing
│   │   ├── settings.py                # Database, Static, Templates, CORS & Auth
│   │   ├── urls.py                    # Global API Router & Template Routes
│   │   ├── wsgi.py                    # WSGI Server Interface
│   │   └── asgi.py                    # ASGI Server Interface
│   ├── apps/
│   │   ├── frontend/                  # Django Template Views & URL Controller
│   │   ├── accounts/                  # Auth, JWT, OTP, User Details & Bcrypt
│   │   ├── products/                  # Catalog, Categories & Stock Management
│   │   ├── orders/                    # Cart, Checkout, Order Ledger & Items
│   │   ├── designs/                   # Custom Canvas State & Room Visualizer
│   │   ├── ai_services/               # Google Gemini Wall Art Palette Generator
│   │   └── admin_panel/               # Administrative Analytics & Order Management
│   ├── templates/                     # Django HTML Templates (DTL)
│   │   ├── base.html                  # Master Layout (Header, Footer, Dark Mode, Concierge)
│   │   ├── partials/
│   │   │   ├── navbar.html            # Responsive Navigation Bar
│   │   │   ├── footer.html            # Luxury Footer & Brand Bio
│   │   │   ├── theme_pull_chain.html  # Interactive Tactile Theme Pull Chain (Web Audio)
│   │   │   ├── cart_drawer.html       # Slide-Over Cart Drawer
│   │   │   ├── concierge.html         # KaYa Concierge AI Chatbot
│   │   │   ├── notifications.html     # Floating Toast Notifications
│   │   │   └── sidebar.html           # Reusable Navigation Sidebar
│   │   └── pages/
│   │       ├── home.html              # Ken Burns Hero Slider, Aesthetic Quiz
│   │       ├── products.html          # Luxury Showroom Catalog & Quick View
│   │       ├── product_detail.html    # Dedicated Product Detail Page
│   │       ├── customize_index.html   # Step 1: Canvas Product Selection
│   │       ├── customize.html         # Step 2: Canvas Studio & AI Wall Art Generator
│   │       ├── design_preview.html    # Step 3: Review & Razorpay Checkout
│   │       ├── cart.html              # Cart Ledger & Checkout Modal
│   │       ├── checkout.html          # Direct Checkout Redirect
│   │       ├── dashboard.html         # Profile, Change Password, Order Milestones
│   │       ├── order_confirmation.html# Order Confirmation Receipt & Tracking
│   │       ├── ai_designer.html       # Bespoke Spatial Harmonizer Scanner
│   │       ├── login.html             # Login & Brevo OTP Password Reset Modal
│   │       ├── register.html          # Registration with Live Strength Checker
│   │       ├── verify_otp.html        # Dedicated OTP Verification
│   │       └── admin_dashboard.html   # Admin Control Panel & Catalog CRUD
│   ├── static/                        # Static Assets (Styles, Scripts, Images)
│   │   ├── css/styles.css             # Compiled Tailwind CSS + Animations
│   │   ├── js/
│   │   │   ├── kaya-core.js           # Theme Pull Chain, Audio, Toast, Concierge
│   │   │   ├── cart.js                # Shared Cart Engine (LocalStorage)
│   │   │   ├── razorpay-mock.js       # Razorpay Gateway Simulator (Cards, UPI, OTP)
│   │   │   └── customize-studio.js    # Canvas Customization Studio Engine
│   │   └── images/                    # Masterpiece Imagery & Cutouts
│   ├── fixtures/
│   │   └── products.json              # Public starter catalog data
│   └── scripts/
│       ├── verify_all_endpoints.py    # Automated Test Suite (18 Integration Checks)
│       └── migrate_mongo_to_sqlite.py # SQLite Data Seed & Migration Script
│
├── Dockerfile                         # Production Build Container (Python 3.12)
└── package.json                       # Convenience Scripts
```

---

## 🚀 Running the Django Templates Application

### 1. Install Backend Dependencies
```bash
pip install -r Backend/requirements.txt
```

### 2. Initialize the Local Database
```bash
python Backend/manage.py migrate
python Backend/scripts/migrate_mongo_to_sqlite.py
python Backend/manage.py createsuperuser
```

The migration script loads the public product catalog fixture. User and order data are not included in the repository.

### 3. Start the Django Server
```bash
python Backend/manage.py runserver 0.0.0.0:5000
```
Open your browser to: **http://localhost:5000/**

All pages are served directly via Django Templates:
- **Home:** `http://localhost:5000/`
- **Showroom Catalog:** `http://localhost:5000/products/`
- **Product Detail:** `http://localhost:5000/products/1/`
- **Customization Studio:** `http://localhost:5000/customize/`
- **Design Studio (Product):** `http://localhost:5000/products/1/customize/`
- **Shopping Cart:** `http://localhost:5000/cart/`
- **Spatial Harmonizer:** `http://localhost:5000/ai-designer/`
- **Patron Dashboard:** `http://localhost:5000/dashboard/`
- **Admin Control Panel:** `http://localhost:5000/admin/`
- **Sign In:** `http://localhost:5000/login/`
- **Register:** `http://localhost:5000/register/`

---

## 🧪 Verification & Testing

Run the comprehensive integration test suite to verify all 18 backend endpoints:
```bash
python Backend/scripts/verify_all_endpoints.py
```
npm run test:api
```

Compile the production React client:
```bash
npm run build
```

---

## 🔐 Local Accounts

Create an administrator account after database migrations with `python Backend/manage.py createsuperuser`. Register customer accounts through the application. Do not commit account data or credentials.

The integration verification script uses environment variables for existing test accounts: `KAYA_TEST_CUSTOMER_EMAIL`, `KAYA_TEST_CUSTOMER_PASSWORD`, `KAYA_TEST_ADMIN_EMAIL`, and `KAYA_TEST_ADMIN_PASSWORD`.
