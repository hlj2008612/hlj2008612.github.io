# Inquiry Entry Streamlining

- status: `review`
- priority: `P1`
- createdAt: `2026-12-11 13:57`
- updatedAt: `2026-12-11 14:10`
- scope:
  - Streamline inquiry entry points across the public Hugo site.
  - Keep full contact details and the inquiry form on `/contact/`.
  - Keep inquiry forms on the home page and product catalogue only.
  - Replace forms on About, Articles, and Support with lightweight contact actions.
  - Keep product detail quote buttons and prefill the Contact message with the selected product.
  - Add a lightweight project inquiry CTA to case study detail pages.
  - Do not add an email address to the global footer; the owner selected "Do not display email for now".
- outOfScope:
  - Connecting forms to a real backend or email delivery service.
  - Replacing placeholder company contact details with verified real data.
  - Changing product filtering, product layouts, or visual design systems.
- tasks:
  - id: `INQ-001`
    priority: `P1`
    status: `completed`
    summary: Audit existing inquiry forms and contact entry points.
    evidence: All 26 public sitemap URLs were rendered and audited; forms were found on Home, Products, About, Articles, Support, and Contact.
    risk: Low; removing nonessential forms may reduce duplicate conversion surfaces.
    recommendedAction: Keep Home, Products, and Contact forms; convert About, Articles, and Support to CTA-only entry points.
    verification: Count rendered forms by page type after implementation.
  - id: `INQ-002`
    priority: `P1`
    status: `completed`
    summary: Implement lightweight inquiry entry structure.
    evidence: Shared rendering is controlled by `data/page_modules.yaml`, `layouts/partials/page-modules.html`, `layouts/partials/product-detail.html`, `layouts/partials/single-article.html`, and `layouts/partials/case-detail.html`.
    risk: Low; shared templates affect multiple pages and require a full build check.
    recommendedAction: Update section data and targeted template branches without changing the footer or adding an email address.
    verification: Hugo build passes and all public pages return HTTP 200.
  - id: `INQ-003`
    priority: `P1`
    status: `completed`
    summary: Carry product context into the Contact inquiry.
    evidence: Product detail buttons currently link to `/contact/` without product context.
    risk: Low; query-based prefill must degrade gracefully when JavaScript is unavailable.
    recommendedAction: Append the product title to Contact links and prefill the Contact message through progressive enhancement.
    verification: Product links contain the product query and Contact prefill logic passes JavaScript syntax checks.
  - id: `INQ-004`
    priority: `P2`
    status: `completed`
    summary: Validate content, build, and public output.
    evidence: Public copy must remain English-only and editor hooks must remain intact.
    risk: Low.
    recommendedAction: Build with the pinned Hugo binary, audit forms and contact links across the sitemap, check JavaScript syntax, and confirm preview service health.
    verification: Record final counts and HTTP status in this plan and the plan index.
- findings:
  - The global header and footer already provide consistent Contact access.
  - Contact is the only page with a visible clickable email address.
  - Forms currently submit to `/contact/` with GET and are not connected to a delivery backend.
  - Case study detail pages currently have no direct inquiry CTA.
  - The owner explicitly chose not to display an email address globally for now.
- review:
  - Plan fit and scope boundaries: Implemented as planned; no footer email was added and no backend work was attempted.
  - Source-of-truth boundaries: Page section content remains in `data/page_modules.yaml`; shared behavior remains in templates and `static/js/site.js`.
  - Public Hugo output: Hugo build passed with 36 pages and 112 static files; all 26 public sitemap URLs returned HTTP 200.
  - Editor or management workflow impact: No editor schema changes; existing data fields remain compatible.
  - Content and fact safety: No new contact facts, certifications, or performance claims were added; public visible copy remains English-only.
  - Assets and media governance: No new production assets; temporary validation screenshots are under `.preview/shots/`.
  - Security and secrets: No credentials or backend configuration changes.
  - Build and validation: Hugo build and `node --check static/js/site.js` passed; browser screenshots confirmed the new CTA layouts and Contact product prefill.
  - Git and workspace hygiene: This directory is not a Git repository; generated `public/` output is not presented as source.
- verification:
  - Rendered forms remain only on `/`, `/products/`, and `/contact/` (one form each).
  - About, Articles, and Support render lightweight contact actions without forms.
  - All 11 product detail pages include product-specific Contact links.
  - Contact prefill was confirmed in a browser screenshot for `Atlas Office Door`.
  - All 3 case study detail pages render the new project inquiry CTA.
  - Only `/contact/` contains a visible clickable email; the global footer remains email-free.
  - No visible Chinese characters were found across the 26 public sitemap URLs.
  - Local preview remains available at `http://localhost:1313/` with HTTP 200.
- nextPlans:
  - Connect inquiry forms to an owner-approved backend or email service.
  - Replace placeholder contact information after owner verification.
