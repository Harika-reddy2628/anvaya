# Anvaya Studio

This isolated worktree delivers the approved copy and typography polish, followed by a content-focused hero redesign. The site uses cool pale surfaces, black Inter typography, restrained cobalt accents, and a small Indic signature. The hero explains the four services, the working process, and the collective's strengths through a direct editorial layout.

The separate Lusion-inspired connector-scene implementation continues in the main checkout. This branch does not complete the Three.js hero/poster checkpoint or claim the entire redesign is finished. Integration guidance is in `docs/typography-integration-notes-2026-10-06.md`.

## Development

Use Node 22 LTS and the committed lockfile:

```bash
npm ci
npx playwright install chromium webkit
npm run dev
```

Open http://localhost:3000. Use `npm run dev -- --webpack` if the environment blocks Turbopack worker ports. This worktree's review server uses port 3110 so it can run beside the redesign.

## Verification

```bash
npm run lint
npm run build -- --webpack
npm run test:e2e
```

Build before the suite: it starts its own production server, normally on port 3107. Set `PLAYWRIGHT_PORT=3117` when another checkout is running tests. Coverage includes Chromium desktop, Chromium mobile emulation, reduced motion, WebKit desktop and WebKit mobile emulation. A Chrome executable override applies only to Chromium projects. Actual macOS Safari and physical iPhone checks remain separate from Playwright WebKit coverage.

Screenshots and traces go to ignored `test-results/`. Visual-review evidence and the delivery report are described in `docs/typography-rollout-2026-10-06.md`.

## Delivered behavior

- Immediate HTML heading, four service links, project actions, expectations and specific strengths. No opening overlay, lotus imagery or water runtime loads through the active hero.
- One shared palette across homepage, work, case studies, services, project and legal pages. Shared font roles live in `app/typography.css`; layout stylesheets no longer compete over typography.
- Local Inter for headings, navigation, forms and body copy; Sahitya/Hind for Indic text; Geist Mono for technical previews. Body and inputs use 16px text, navigation/actions 14px, metadata 12px, and the mobile headline starts at 42px.
- No homepage pricing: price cards, estimates, budget fields, payment details and pricing FAQ entries are omitted. The homepage's locally generated and downloaded brief also omits these details. Service pages, `/project` and legal terms retain the existing prices and commercial terms.
- Three homepage project examples; all six projects remain available at `/work`. Portfolio chapters use native scrolling and honest provenance labels.
- Service controls precede their panel and support keyboard navigation. Homepage service selection and the brief stay synchronized in both directions. Changing service or engagement invalidates an outdated prepared result.
- Process and FAQ accordions show expansion controls. Case studies use short semantic headings followed by readable narrative paragraphs.
- The mobile header retains a project action and 44px control heights. Skip links move keyboard focus to the main landmark.
- Briefs are validated, prepared, copied and downloaded locally. Nothing is submitted. Preparation stays disabled until the local handler is available; disabled JavaScript shows an explanation instead of allowing a native form request.

Routes remain `/`, `/work`, six `/work/[slug]` pages, four `/services/[slug]` pages, `/project`, `/privacy` and `/terms`.

## Motion and media

The active hero combines server-rendered text and native links with an original generated connector image. The local 1190 × 595 WebP is 27,148 bytes; `next/image` serves responsive derivatives and reserves its dimensions. The image stays static under all motion preferences. Its committed source, exact prompt and provenance are recorded in [the artwork manifest](docs/anvaya-connectors-art-manifest.md). Regenerate the runtime derivative with `node scripts/prepare-connectors-art.mjs`.

GSAP owns restrained section movement and service-panel transitions. Content stays visible before scripts initialize; reduced-motion changes cancel owned transforms. The interactive spatial work illustration retains its isolated camera animation. No portfolio pinning or blocking introduction is mounted.

Archived glass-lotus components, assets and provenance remain in the repository for historical reproducibility. They are not requested by active routes. The separate connector-scene implementation must supply its own local poster, lifecycle/failure handling, desktop/mobile visual review and measured performance evidence before its checkpoint is complete.

## Content and licensing

`app/lib/studio.ts` holds services, six project studies, prices and confirmed public contact settings. Homepage FAQs describe the working relationship without prices. The public email remains empty. No backend sending, booking service, testimonial, contact address or independently verified performance claim has been added.

Fonts are self-hosted with their OFL notices in `app/fonts/`. Cormorant remains archived but is no longer loaded. Geist Mono comes from the installed Next.js distribution with its license notice. No runtime font service or new third-party visual asset is used. Historical artwork provenance documents are preserved. No deployment was performed.
