# Responsive banner review — 30 November 2026

Undeployed changes based on deployed version 6 / a7c257a99a332f55c8d3db2ffce8a8f9658b7125.
Recovery branch: recovery/responsive-2026-11-30.

## Diagnosis

The existing React carousel's `onPointerMove` called `activity()` at up to 500 ms intervals; `interaction` was an effect dependency that cancelled and restarted its 6000 ms timeout. A baseline-hook reproduction ran 60 movements over 30 seconds without a single advance, then advanced after movement stopped. Mobile touch does not generate this stream. The cloud desktop advanced while idle outside the hero, so the specific user's laptop/OS preferences have not been independently inspected. All 3 live banners were published, enabled and had no explicit autoplay-off setting. Both desktop and mobile use the same hook, not separate carousels.

## Implementation

- Removed pointer-move timer resets. Mouse/pen enter/leave explicitly pause and resume; touch does not latch a hover pause. Focus, explicit pause, tab visibility and reduced motion independently gate one cleaned-up six-second timer. Manual next/previous/dots reset its countdown. Equivalent record objects do not reset it.
- Kept per-slide Studio autoplay semantics. A slide with autoplay disabled waits for manual navigation.
- Shared BannerSlide renderer: contained landscape desktop panel; arrows inside; centred dots below; stable grid track; stacked image/text on phones. Existing portrait images default to contain, preserving all subjects. Optional image-only layout hides HTML copy to avoid duplicating baked-in text. Current copy and image references are untouched.
- Optional mobile image, desktop/mobile fit and horizontal/vertical positioning in Studio; original/default image field remains. Device previews use the public renderer in isolated iframes. All new JSON fields are optional and validated. No database migration.
- Fluid containers, typography and minimum tracks across all pages; compact header CTA conflict fixed; no global overflow clipping; wrapped breadcrumbs/specifications; protected product/equipment images; responsive local WebP variants via srcset/sizes without modifying original files. Uploaded media keep their original source; optional mobile images supply art direction.

## Verification

- Production build and TypeScript pass.
- 23 automated tests pass, including the actual hook under controlled timers for timing, wrapping, hover/focus, explicit pause, hidden/visible, reduced motion, unmount, equivalent-data re-rendering, and autoplay-setting changes; optional fields validate and round-trip with legacy content intact.
- Chrome browser: 3 consecutive automatic changes sampled 6.1 seconds apart, including wrapping: banner → third banner → first banner → banner; no pause condition applied.
- Browser rendering/asset/overflow audit of 9 public pages and 12 detail views at 320, 375, 390, 430, 768, 1024, 1280, 1440, 1920, 2560 CSS px in isolated frames. No broken images or persistent horizontal overflow found. Some initial entrance frames briefly measured up to 2 px of edge overflow before settling.
- Actual Studio fitting/positioning and mobile preview inspected. Image-only mode removes visible duplicate headline/description. Focus on a slide dot prevented automatic advancement for >6 seconds. Dots and manual next changed the selected slide.
- Actual browser native hover/exit and swipe were not reliably exercised by available automation; hook behavior is verified by tests. System reduced-motion and tab visibility are controlled-timer tested, not end-to-end browser-emulated. Browser zoom shortcut did not alter this cloud browser; OS text scaling, Edge and physical DPR 1.25/1.5/2/3 were not verified. Cloud browser used DPR 1. Image sources are never upscaled beyond their available resolution.
- Published content/media read-only snapshot used for isolated review. Live authentication, actual uploads and live Studio publishing were intentionally not exercised. Authentication/upload API source remains unchanged.
- Laneige desktop reference and supplied screenshot reviewed for contained layout and control placement. Its mobile behavior was not browser-tested; no reference assets or code were copied.

## Publication

Save-only. No deployment, live content writes, upload replacements, domain or access changes are authorized or performed by this change. The temporary preview uses an in-memory copy of published content; writes there cannot modify production.
