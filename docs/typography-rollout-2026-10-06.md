# Anvaya typography, homepage content and artwork rollout

Delivered in the isolated `polish/typography-copy` worktree, based on shared commit `6414b3a`. Work began on 6 October and concluded on 7 October 2026. Review server: http://127.0.0.1:3110.

## Result and scope

The hero now presents the four services with concrete solutions, practical expectations and specific reasons to choose the collective. “Engineering, connected.” leads an editorial layout with a small Indic signature, restrained local connector artwork and direct project/work actions. The artwork was generated at the user's request using the built-in image tool; [its source and exact prompt](anvaya-connectors-art-manifest.md) are committed.

The shared palette uses cool pale canvas `#EEEFF5`, ink `#111218`, secondary text `#555967`, cobalt `#2454FF`, white panels and dark footer `#101116`. These tokens also style supporting routes and the illustrative spatial/robotics previews. Inter owns English headings/body/navigation/forms, Sahitya/Hind Indic text, and Geist Mono technical previews. Body/input text is 16px, actions/navigation 14px, metadata 12px; the hero ranges from 42px on narrow mobile to 89.28px at 1440px. The global layout stylesheets no longer compete over font roles.

Pricing is omitted from the whole homepage, including service estimates, price cards, commercial FAQ answers, budget fields and prepared/downloaded briefs. Service IDs and commercial data remain unchanged in the library. Service pages, `/project` and legal terms retain the existing prices and payment/ownership/warranty conditions.

Immediate HTML and native navigation remain usable before scripts initialize and with JavaScript disabled. Brief preparation and controlled service/engagement controls wait for their local handlers to become available. Preparation validates locally; nothing is submitted. Bidirectional service selection stays synchronized and a changed selection invalidates an outdated prepared brief. Case studies use short semantic headings and readable paragraphs, FAQ/process controls are visible, mobile project actions remain available, and skip links transfer keyboard focus to each main landmark.

Three homepage work examples and all six case-study routes remain available with their provenance labels. Portfolio scrolling is native. The old introduction, lotus image and water runtime are not mounted/requested through active routes. No contact address, client identity, testimonial, booking, backend sending or cloud publication was added.

## Verification

| Check | Result |
| --- | --- |
| `npm run lint` | Passed |
| `npm run build -- --webpack` | Passed; all 19 generated/static route outputs built |
| `npm run test:e2e` | 78 passed, 17 deliberately skipped by browser/viewport scope, 0 failed; 95 configured checks, 1.9 minutes |
| Visual route measurements | 34 viewport/route samples, one H1 each, no horizontal overflow, no page errors |
| Homepage pricing regression | No currency amounts/commercial pricing copy through all four service choices, expanded FAQs, ongoing-engagement selection, brief preparation and downloaded text |
| Local brief | Validation, source context, synchronization, result invalidation and download; no POST submission |
| Native/failure behavior | Navigation with JavaScript disabled, restricted storage, unavailable WebGL and aborted image requests |
| Accessibility interactions | Keyboard tabs, skip-link focus, mobile menu/Escape, native process touch disclosure, visible FAQ controls and reduced-motion preference changes |

Logs and captures are under ignored `output/playwright/typography-rollout/`; browser traces/test attachments use ignored `test-results/`. Production builds were completed before suites started. A fresh build resolved stale cached CSS so the screenshots reflect the delivered cool palette.

### Browsers and environment

- Node 22.22.0, Next.js 16.3.6, React 19.2.8, Playwright 1.63.0.
- Test Chromium 153.0.8010.12, revision 1243: 1440 × 1000 desktop, iPhone 13 emulation at 390 × 844 / DPR 3, and reduced-motion desktop.
- Test WebKit 26.6, revision 2359: 1440 × 1000 desktop and iPhone 13 emulation at 390 × 844 / DPR 3. These are Playwright WebKit, not an installed Apple Safari browser.
- Additional Chromium visual review: 154.0.8037.97 at 1440 × 1000, 1024 × 768, 390 × 844 and 320 × 740. The automated width sweep also checks 768px across home/work/service/project/legal pages.
- Recorded host: Linux 6.17.0-35-generic, AMD Ryzen 7 7435HS. No Mac or physical-phone GPU measurement was made.
- This Linux environment lacked libavif16. Official Ubuntu libavif/libgav1/libyuv packages were extracted into ignored browser-test output and preloaded for WebKit. This is test-environment setup, not a website/Mac runtime requirement. The repository uses architecture-native `npm ci` dependencies and local assets; no machine-specific loader path was committed.

### Visual review and evidence

The selected captures were inspected after the final palette rebuild. Desktop preserves a clear heading/offer hierarchy beside the service index; mobile stacks the entire image without cropping and keeps actions above the service list. The image's reserved dimensions keep its loading independent of surrounding text. Supporting pages retain the same type roles, readable narratives, form controls, panels and footer contrast.

| View | Evidence |
| --- | --- |
| Desktop hero | [1440px](../output/playwright/typography-rollout/hero-1440.png), [WebKit](../output/playwright/typography-rollout/hero-webkit-desktop.png) |
| Tablet / narrow hero | [1024px](../output/playwright/typography-rollout/hero-1024.png), [320px](../output/playwright/typography-rollout/hero-320.png) |
| Mobile hero | [390px](../output/playwright/typography-rollout/hero-390.png), [WebKit](../output/playwright/typography-rollout/hero-webkit-mobile.png) |
| Expectations and strengths | [Desktop](../output/playwright/typography-rollout/hero-details-1440.png), [mobile](../output/playwright/typography-rollout/hero-details-390.png) |
| Services and process | [Services mobile](../output/playwright/typography-rollout/services-390.png), [process desktop](../output/playwright/typography-rollout/process-1440.png) |
| Brief and case study | [Homepage brief](../output/playwright/typography-rollout/project-1440.png), [case-study mobile](../output/playwright/typography-rollout/work-spatial-engine-390.png) |
| Menu and footer | [Menu](../output/playwright/typography-rollout/menu-390.png), [footer](../output/playwright/typography-rollout/footer-1440.png) |
| JavaScript disabled | [Hero](../output/playwright/typography-rollout/hero-no-js-1440.png), [brief explanation](../output/playwright/typography-rollout/brief-no-js-1440.png) |
| All routes / measurements | [Measurements](../output/playwright/typography-rollout/measurements.json), [assets/palette](../output/playwright/typography-rollout/assets-and-palette.json) |

The route captures cover home, work index, all six case studies, all four services, project, privacy, terms and a 404 at desktop/mobile widths. The older [initial UI audit](ui-copy-typography-audit-2026-10-06.md) provides the baseline findings.

Calculated sRGB token contrast: ink/canvas 16.29:1, secondary/canvas 6.08:1, cobalt/canvas 4.83:1, white/cobalt 5.55:1 and secondary/dark 10.15:1. Ordinary text uses these readable pairings rather than low-opacity accent metadata.

### Assets and performance limits

| Asset | Size |
| --- | --- |
| Generated source PNG, 1774 × 887 | 1,626,664 bytes; authoring source, not a runtime request |
| Local hero WebP, 1190 × 595 | 27,148 bytes |
| Observed Next image derivative, 640w / quality 75 | 8,238 bytes in Chromium visual review |
| Observed mobile derivative, 384w / quality 75 | 4,460 bytes; a browser can select a larger derivative according to DPR |
| Inter source WOFF2 | 48,432 bytes |
| Geist Mono source WOFF2 | 31,288 bytes |
| Sahitya Regular source TTF | 261,652 bytes |
| Hind Regular source TTF | 299,532 bytes |

Next's delivered Indic font resources in the captured page were 121,510 and 132,946 bytes. Resource measurements used a warm browser cache, so `transferSize: 0` is not a zero-byte cold download. No old lotus/Palash art was requested in the active-hero regression. No new video or external runtime asset service is used.

The generated hero is static; it has no animation loop or live 3D scene to benchmark. Frame-time/FPS measurements for the separate connector scene, cold-network LCP/CLS profiling, field INP, actual macOS Safari, actual browser 200% zoom and physical iPhone/device performance remain unverified. WebKit/mobile emulation is not real-device validation. Do not claim the entire Lusion/Three.js redesign is complete from these build, browser or image results.

## Integration boundary

The main theme checkout's application/scene files were preserved. The generated source, runtime image, preparation script, manifest and [integration notes](typography-integration-notes-2026-10-06.md) were also placed there as additive files for the concurrent implementation. The notes explain the homepage pricing switches, font/color roles, local brief guards, accessibility changes and remaining live-scene checkpoint issues. The reviewed implementation runs on the isolated branch and port 3110; no merge, push or deployment was performed.
