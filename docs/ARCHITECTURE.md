# Frontend Architecture Guide — Hesten USA

## Overview

The Hesten USA frontend is a zero-build-step, ES-module (`type="module"`) multi-page web application designed to run directly under Apache / XAMPP (`c:\xampp\htdocs\hesten-usa`) while keeping clean separation of concerns between environment configuration, typed errors, API transport, reactive state, pure business logic, reusable UI components, and route controllers.

---

## Folder Structure

```text
hesten-usa/
├── *.html                         # Root MPA entry pages (preserving clean Apache URLs)
├── package.json                   # Pinned vendor dependency manifest (Bootstrap 5, Icons, GSAP, Lenis, Swiper)
├── docs/
│   └── ARCHITECTURE.md            # Frontend architecture & conventions reference
└── assets/
    ├── css/                       # Global tokens + page-scoped stylesheets (loaded after vendor CSS)
    │   ├── global.css             # Theme tokens, shared layout, form status & toast styles
    │   ├── style.css              # Shared header, footer, marquee, modal, homepage layout
    │   ├── about.css              # About page styles (cleaned of dead legacy hero/diff rules)
    │   ├── contact.css            # Contact page styles
    │   ├── portfolio.css          # Portfolio page styles
    │   ├── services.css           # Services index page styles
    │   └── service-pages.css      # Service detail page styles
    ├── fonts/                     # Self-hosted typography assets
    ├── img/                       # Pruned & organized image assets (dead/stock files removed)
    │   ├── banner/                # Hero & feature visuals
    │   ├── brand/                 # Brand logo (navbar, footer & favicon)
    │   ├── clients/               # Partner & client logos
    │   ├── footer/                # Footer social icons
    │   ├── services/              # Service detail icons & illustrations
    │   └── tech/                  # Technology & platform marquee SVG icons
    └── js/
        ├── app.js                 # Single application bootstrapper loaded by every page
        ├── config/
        │   ├── dependencies.js    # Vendor CDN registry & startup availability verification
        │   ├── env.js             # Runtime environment detection & immutable APP_CONFIG
        │   └── routes.js          # Canonical page routes & active route resolver
        ├── core/
        │   ├── errors.js          # AppError, ValidationError, ApiError, TimeoutError, global error handlers
        │   ├── logger.js          # Environment-aware structured console logger
        │   └── httpClient.js      # Fetch wrapper with AbortController timeouts, JSON parsing & retries
        ├── api/
        │   ├── endpoints.js       # Versioned REST endpoint registry (/v1/...)
        │   └── consultationApi.js # Consultation, call booking & contact inquiry API client
        ├── state/
        │   ├── store.js           # Generic immutable pub/sub Store class
        │   └── appStore.js        # Global application state (nav, dropdown, modal, forms, toast)
        ├── services/
        │   ├── validationService.js      # Pure domain validation rules (no DOM access)
        │   └── formSubmissionService.js  # Orchestrates validation -> API -> appStore updates
        ├── components/
        │   ├── animations.js      # Lenis smooth scroll & shared GSAP footer parallax
        │   ├── blogSlider.js      # Swiper + sticky scroll subservices slider with vanilla fallback
        │   ├── bookCallModal.js   # Strategy call dialog wired to appStore & formSubmissionService
        │   ├── consultationForm.js# Unified form controller for #consultationForm & #contactPageForm
        │   ├── counters.js        # Animated numeric counter widget (.about-metric-number)
        │   ├── diffSwitcher.js    # Tabbed showcase switcher (.dm-diff-stage-grid)
        │   ├── flipCards.js       # Interactive card flip handler
        │   ├── navbar.js          # Mobile nav & services dropdown synchronized with appStore
        │   └── toast.js           # Accessible global status/error toast banner
        └── pages/
            ├── aboutPage.js
            ├── contactPage.js
            ├── homePage.js
            ├── portfolioPage.js
            ├── serviceDetailPage.js
            └── servicesIndexPage.js
```

---

## Core Architectural Principles

### 1. Environment Configuration (`assets/js/config/env.js`)
- Automatically detects `development` (`localhost`, `127.0.0.1`), `staging`, or `production` based on hostname, with optional pre-boot overrides via `window.__HESTEN_ENV__`.
- Centralizes `apiBaseUrl`, `submissionMode` (`"demo"` vs `"live"`), `requestTimeoutMs`, `retryAttempts`, legal/brand URLs (`privacyPolicyUrl`), and feature flags (`enableSmoothScroll`, `enableAnimations`, `enableDebugLogs`).
- Switching from static demo form responses to a real backend requires only setting `window.__HESTEN_ENV__ = { submissionMode: "live", apiBaseUrl: "https://your-api.example.com" }` before `app.js` loads (or updating `ENV_DEFAULTS` in `env.js`).

### 2. Business Logic vs UI Separation
- `validationService.js` contains pure validation logic (`validateLeadPayload`) throwing typed `ValidationError`s with zero DOM dependencies.
- `formSubmissionService.js` coordinates validation, `consultationApi` transport, normalized `getUserFriendlyErrorMessage`, and `appStore` updates.
- `components/` handle only DOM querying, accessibility attributes, event binding, and rendering state from `appStore`.

### 3. State Management (`assets/js/state/`)
- `Store` provides immutable snapshot updates (`getState()`, `setState()`, `subscribe()`).
- `appStore` tracks `activePage`, `env`, `navMenuOpen`, `servicesDropdownOpen`, `bookCallModalOpen`, per-form submission states (`forms[formId]`), and `toast` notifications.

### 4. Error Handling (`assets/js/core/errors.js`)
- Global `error` and `unhandledrejection` listeners capture uncaught failures cleanly.
- Every UI module/page controller initializes inside `safeRun(...)` so an error in one widget cannot crash the entire page.
- `httpClient.js` enforces `AbortController` timeouts (`TimeoutError`), non-2xx normalization (`ApiError`), and idempotent `GET` retries.

### 5. Naming Conventions
- JS files/functions/variables: `camelCase` (`consultationApi.js`, `initBookCallModal`)
- Classes: `PascalCase` (`Store`, `AppError`, `ValidationError`, `ApiError`)
- Constants/config maps: `UPPER_SNAKE_CASE` (`APP_CONFIG`, `API_ENDPOINTS`, `ROUTES`)
- Shared UI feedback classes: `.hs-*` prefix (`.hs-toast`, `.hs-form-status`)
