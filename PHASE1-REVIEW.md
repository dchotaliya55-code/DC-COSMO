# Phase 1 — DC COSMO CLINIC identity review

Status: prepared for review only. Keep the existing Site audience and deployment unchanged until approval.

Baseline source: `24b334fe790abc5a4868767ba2f522a92ebc3dda` (saved Site version 1). Before editing, the matching source was archived under ignored `outputs/phase1/source-before.zip`. The previous source/content/assets backup was reviewed: it is incomplete for live content and uploads. This update does not change the record model, defaults, database, migrations, file-store API or authentication.

## Changed components

- `app/site.tsx`: public header and footer branding; skip link; sticky navigation shell, active-page indication and Escape dismissal; hero presentation; numbered approach and collection introductions; treatment presentation; added homepage link/image feature for the existing professional-equipment category; events composition; journal presentation; contact band.
- `app/brand.tsx`: reusable original supplied horizontal logo, preserving proportions/colours.
- `app/public-site.css`: scoped public-site design tokens, Cormorant Garamond editorial typography, red actions, white/sage/stone surfaces, responsive composition, accessible focus styles, hover feedback and reduced-motion overrides.
- `app/use-editorial-motion.ts`: progressive IntersectionObserver entrances, preference-change handling and cleanup. Native scrolling is retained; offscreen content remains readable even while pending. No animation library or scroll interception.
- `public/brand/dc-cosmo-full.png`, `dc-cosmo-icon.png`: whitespace-only crops of supplied artwork, without stretching, recolouring or generated substitutes.

`app/studio.tsx`, all API handlers, `app/server.ts`, authentication, `app/content.ts`, database schema/migrations and hosting configuration are unchanged. The public CSS is scoped under `.public-site`; dashboard styling remains on the existing design.

## Motion reference

Rosenmond was opened and scrolled in the available cloud browser. Observed oversized type/image staging and persistent navigation/actions. Those visual compositions are not copied. This site uses its own 600–700 ms offscreen entrances, short link/button feedback and a stable-height sticky header. Exact reference timing was not instrumented or reproduced.

## Review artifact

`SEREIN-Phase1-Review.html` is a downloadable, self-contained visual review generated from the actual before/after React components. It has Before/After and Desktop/Tablet/Phone controls, local bundled imagery and in-file navigation. It uses original sample content; it does not connect to the live database, provide dashboard editing or contain private records. Google Fonts still need network access. Window-focus content refresh is excluded from this review artifact only; the actual Site retains it. The artifact is not a second hosted Site and is not part of the deployment archive.

## Validation

- TypeScript and the five existing content/owner-access tests pass.
- Production build passes; no dependency changes required.
- Browser: actual local desktop homepage and products page, product detail navigation, enquiry dialogue, Escape dismissal and studio sign-in gate were checked.
- Browser: mobile layout/menu and section transitions were checked inside a real 390 px iframe viewport. Its content viewport measured 375 px after the scrollbar; document width matched, with no horizontal overflow in that check. Desktop product page also had matching document/viewport widths (1348 px).
- Browser: the downloadable review was opened and its phone mode was checked.
- Console inspection returned browser-extension metadata errors, not application errors, in the checked output.
- Reduced-motion behavior is implemented and code-reviewed: media query disables transitions/transforms and the hook responds to OS preference changes. Actual OS preference emulation was not available, so an end-to-end reduced-motion toggle is unverified.
- Full authenticated studio editing/upload tests were not repeated; server/dashboard/data code is unchanged. No live content writes or migrations were performed.
- No full automated CLS/performance audit or exhaustive physical-device/browser matrix was run.
- Browser screenshots were displayed during QA. Downloadable screenshot export was unavailable in this browser/executor combination; the before/after review artifact is supplied instead.

Live publication requires separate explicit approval. Saving this code/build version does not apply migrations or change the active site.
