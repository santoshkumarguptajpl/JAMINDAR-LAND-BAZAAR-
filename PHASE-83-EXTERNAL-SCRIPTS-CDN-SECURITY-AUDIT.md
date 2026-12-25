# Phase 83 — External Scripts & CDN Security Audit

**Repository:** `santoshkumarguptajpl/JAMINDAR-LAND-BAZAAR-`  
**Branch:** `main`  
**Audit type:** Static source inspection of repository HTML/JavaScript; no browser runtime, deployment, Firebase Rules, or third-party account configuration was tested.

## Scope reviewed
- `index.html`
- `admin.html`
- `agent.html`
- `js/jamindar-ai-saathi.js`

## Findings

### 1. Multiple third-party scripts/styles are loaded remotely
The main page loads Google Analytics/Tag Manager, Tailwind Play CDN, Font Awesome from cdnjs, Google Fonts, and Firebase compat SDK 9.23.0 from Google-hosted CDN. `admin.html` separately loads Firebase SDK 8.10.1. These remote resources execute or affect the page and are dependencies on external service availability and integrity.

**Risk / impact:** A compromised or changed third-party resource could affect page behavior; outages or network filtering can break parts of the site. This is a supply-chain and availability exposure, not evidence that any vendor is compromised.

**Recommended action:** For production, pin and self-host where appropriate; use a production Tailwind build rather than the Play CDN; adopt a consistent supported Firebase SDK version; add Subresource Integrity (SRI) where the provider offers stable compatible assets, and consider a restrictive Content Security Policy after testing all required origins.

### 2. No SRI attributes observed on external CDN script/style tags
The inspected external script and stylesheet tags do not include `integrity` / `crossorigin` attributes.

**Recommended action:** Add SRI to eligible fixed-version CDN assets or serve them from controlled hosting. Google-hosted dynamic/analytics resources may not be suitable for SRI; evaluate individually.

### 3. Cloudinary image upload uses a client-side upload preset
`index.html` posts user-selected images directly to Cloudinary using a hard-coded cloud name and upload preset (`sanvi_store_upload`). The source does not establish whether that preset is unsigned, restricted, or protected in Cloudinary account settings.

**Risk / impact:** If the preset is unsigned and insufficiently restricted, it may allow unauthorized uploads/abuse or storage/bandwidth costs. This is a configuration-dependent concern, not a confirmed exploit.

**Recommended action:** Verify preset mode and restrictions in Cloudinary; restrict allowed formats, size, folders and transformations; monitor usage; consider a server-side signed upload flow if suitable backend infrastructure exists. Do not put API secrets in client HTML.

### 4. Firebase client configuration is embedded in public HTML
The Firebase web app configuration, including project identifiers and API key, appears in `index.html`. Firebase web config is normally public client configuration and the API key alone is not a server secret.

**Critical follow-up:** Access control must be enforced by Firebase Authentication, Firestore Security Rules, and relevant service restrictions—not by hiding the config. Firebase Rules and API-key restrictions were not inspected in this phase.

### 5. Dynamic HTML rendering needs a focused XSS review
The main page uses many `innerHTML` templates and inserts data from listings, user forms, and database records. Some visible paths apply `escapeHtml`, but this phase did not prove that every inserted value is escaped or that URL attributes are safely validated.

**Recommended action:** Perform a dedicated source-to-sink review of every untrusted value reaching `innerHTML`, inline handlers, `src`, and `href`. Prefer DOM APIs and `textContent`; validate image/link URLs against allowed schemes and hosts; avoid interpolating user-controlled data into inline event handlers.

### 6. Firebase SDK versions differ between pages
The main site uses Firebase compat 9.23.0, while `admin.html` uses Firebase 8.10.1 and appears to load only app and Firestore scripts. This indicates version drift; compatibility and admin authentication behavior need separate testing.

**Recommended action:** Consolidate on a supported SDK version and test all public, owner, agent, and admin flows before rollout.

## Audit status
- **Confirmed:** External dependencies and SDK versions are present in source; Cloudinary upload is initiated client-side; dynamic HTML sinks exist.
- **Not confirmed:** Any active exploit, insecure Cloudinary preset configuration, Firebase Rules weakness, compromised CDN, or production runtime failure.
- **Not tested:** CSP, SRI behavior, dependency CVE scanning, deployed headers, Firebase/Cloudinary console settings, and live-site functionality.

## Suggested next phase
**Phase 84 — XSS / DOM Injection Source-to-Sink Review** across listing cards, reviews, admin tables, property/rental edit forms, and URL construction. Fixes should be staged separately and tested before production deployment.
