# Website & Documentation Site Specification

This is the definitive blueprint for building the Systema website and documentation site. Every technology choice, route, page structure, interaction pattern, and deployment detail is specified here. This document is the single source of truth for the site's implementation.

---

## Table of Contents

1. [Tech Stack](#1-tech-stack)
2. [Site Architecture — Complete Route Map](#2-site-architecture--complete-route-map)
3. [Landing Page Design](#3-landing-page-design)
4. [Component Page Anatomy](#4-component-page-anatomy)
5. [Foundations Pages](#5-foundations-pages)
6. [Search (Cmd+K Command Palette)](#6-search-cmdk-command-palette)
7. [Interactive Playground](#7-interactive-playground-playground)
8. [Theming Configurator](#8-theming-configurator)
9. [Navigation & Information Architecture](#9-navigation--information-architecture)
10. [Content Collections Schema](#10-content-collections-schema)
11. [Performance Strategy](#11-performance-strategy)
12. [SEO & Meta](#12-seo--meta)
13. [Accessibility of the Docs Site Itself](#13-accessibility-of-the-docs-site-itself)
14. [Build & Deploy Pipeline](#14-build--deploy-pipeline)

---

## 1. Tech Stack

### 1.1 Framework: Astro Starlight on Astro 6

**Choice:** Astro 6 with the Starlight documentation theme.

**Why Astro:**

- Astro ships zero JavaScript by default. Documentation pages become static HTML with no client-side framework runtime. This is the single most important performance decision for a docs site.
- Astro has first-class Lit/Web Component support via `@astrojs/lit`. Systema components render with Declarative Shadow DOM (DSD) at build time, meaning live component previews appear in the HTML before any JS loads. This is dogfooding: the docs site proves that Systema's SSR story works.
- Astro's island architecture allows surgical hydration. A page with 20 static paragraphs and one interactive demo only ships JS for the demo. Every other framework (Next.js, Nuxt, SvelteKit) hydrates the entire page.
- Astro's content layer (Content Collections) provides type-safe, schema-validated content with Zod, eliminating an entire class of content bugs.

**Why Starlight:**

- Starlight provides production-ready documentation infrastructure: sidebar generation, search integration, i18n routing, versioning, and semantic HTML structure. Building this from scratch would take months and produce an inferior result.
- Starlight's output is standard Astro pages. Every aspect can be overridden: layouts, components, CSS, routing. There is no vendor lock-in.
- Starlight is the documentation framework that Astro itself uses. It receives first-party support and is the most battle-tested Astro documentation solution.

**Competitive comparison:**

| Site | Framework | JS shipped on docs pages | Notes |
|------|-----------|-------------------------|-------|
| **Systema** | **Astro Starlight** | **0 KB (static) to ~8 KB (interactive demos)** | **Islands architecture** |
| shadcn/ui | Next.js | ~90 KB (React runtime) | Full React hydration on every page |
| Radix | Next.js | ~90 KB (React runtime) | Same penalty as shadcn |
| Tailwind CSS | Next.js | ~85 KB (React runtime) | Moving to Astro for v4 docs signals the shift |
| Geist | Next.js | ~90 KB (React runtime) | Vercel-internal, Next.js is the default |

Astro is the only framework where "zero JS docs page" is the default, not an optimization goal.

### 1.2 Content: Markdoc + MDX

**Markdoc** is the primary content format for all documentation pages (guides, foundations, theming, developer docs). Reasons:

- Markdoc is a superset of Markdown that adds structured tags (`{% tag %}`) without introducing a JavaScript runtime. Content is parsed and rendered at build time into static HTML. Zero runtime cost.
- Markdoc's tag system provides custom components (callouts, code blocks, token tables, component previews) without MDX's implicit React dependency.
- Markdoc validates content against a schema at build time. A broken tag or missing attribute fails the build, not the reader's browser.
- Stripe built Markdoc for their documentation. It is proven at scale for technical documentation.

**MDX** is used selectively for pages that require inline JavaScript logic: the landing page, the playground page, and the theming configurator. These pages contain interactive widgets that need access to framework-level reactivity (state, effects, event handlers). MDX is the right tool for pages where content and interactivity are deeply interleaved.

**Rule:** If a page can be written in Markdoc, it must be written in Markdoc. MDX is only permitted when a page requires inline JS expressions or component imports that Markdoc tags cannot express.

**Competitive comparison:**

- shadcn uses MDX for everything, shipping React to every page even when the content is pure prose.
- Tailwind uses MDX with Next.js, same penalty.
- Systema uses Markdoc for prose (zero JS) and MDX only where interactivity demands it.

### 1.3 Schema: Astro Content Collections with Zod

Every content type (components, foundations, patterns, blog posts) is defined as an Astro Content Collection with a Zod schema. This provides:

- **Type safety:** TypeScript knows the shape of every content entry. Accessing `entry.data.status` is typed. Misspelling `entry.data.statsu` is a compile error.
- **Build-time validation:** A blog post missing a `date` field or a component page with an invalid `status` value fails the build with a clear error message, not a runtime crash.
- **Query API:** Content can be queried, filtered, and sorted in `.astro` pages using `getCollection()` and `getEntry()`, enabling auto-generated index pages (component gallery, blog listing, changelog).

Schemas are defined in Section 10.

### 1.4 API Docs: Auto-Generated from Custom Elements Manifest (CEM)

The Custom Elements Manifest (`custom-elements.json`) is the machine-readable description of every Systema component: its tag name, attributes, properties, events, slots, CSS custom properties, CSS parts, and methods. It is generated automatically from TypeScript source via `@custom-elements-manifest/analyzer` as part of the build pipeline (see engineering-strategy.md Section 8.5).

API reference pages at `/api/[component]` are generated at build time by reading the CEM and producing Astro pages. This approach guarantees that API documentation is always in sync with the source code. Hand-written API docs drift. Generated API docs cannot.

**Generation pipeline:**

1. `@custom-elements-manifest/analyzer` parses component TypeScript source files.
2. It produces `custom-elements.json` following the CEM schema.
3. An Astro build script reads `custom-elements.json` and generates one `.astro` page per component in `src/pages/api/[component].astro` using `getStaticPaths()`.
4. Each generated page renders structured tables for properties, events, slots, parts, CSS custom properties, and methods.
5. The CEM is also consumed by the interactive controls panel on component pages (Section 4.6) to auto-generate prop controls.

**What is extracted from the CEM:**

| CEM Field | Rendered As |
|-----------|------------|
| `attributes` | Properties/Attributes table |
| `members` (properties) | Properties/Attributes table (merged with attributes) |
| `members` (methods) | Methods table |
| `events` | Events table |
| `slots` | Slots table |
| `cssProperties` | CSS Custom Properties table |
| `cssParts` | CSS Parts table |
| `superclass` | Inheritance note |
| `summary` / `description` | Component description |

### 1.5 Syntax Highlighting: Shiki + Twoslash

**Shiki** provides syntax highlighting at build time. Code blocks are rendered as pre-colored HTML spans during the Astro build. Zero JavaScript is shipped for syntax highlighting. The browser receives static HTML with inline styles or CSS classes.

**Twoslash** adds TypeScript-aware annotations: hover types, error squiggles, and inline type annotations. This is powered by the TypeScript compiler running at build time, not in the browser.

**Why not Prism:** Prism requires a client-side JavaScript runtime (~12 KB) and a theme CSS file. Shiki produces identical visual output with zero runtime cost.

**Why not highlight.js:** Same runtime cost issue. Shiki's build-time approach is strictly superior for static sites.

**Configuration:**

```typescript
// astro.config.mjs
export default defineConfig({
  markdown: {
    shikiConfig: {
      themes: {
        light: 'github-light-default',
        dark: 'github-dark-default',
      },
      transformers: [
        transformerTwoslash(),
      ],
    },
  },
});
```

The light/dark theme switcher works via CSS: both theme outputs are embedded, and `prefers-color-scheme` or a `data-theme` attribute toggles visibility. No JS needed for theme-aware code blocks.

### 1.6 Search: Pagefind + `<sys-command-palette>`

**Pagefind** is the primary search engine. It indexes the built HTML at build time and produces a static search index (~50-200 KB depending on content volume). Search queries run entirely in the browser via a Web Worker. No server, no API key, no third-party service, no privacy concerns.

**Why Pagefind over Algolia DocSearch:**

- Algolia DocSearch requires sending all content to a third-party service. Pagefind keeps everything local.
- Algolia DocSearch has an application process and usage limits. Pagefind is unconditional.
- Algolia DocSearch requires a client-side JS bundle (~30 KB). Pagefind's JS is smaller (~15 KB) and loaded lazily.
- Pagefind indexes at build time with zero configuration. Algolia requires a crawler configuration and re-indexing pipeline.

**Custom `<sys-command-palette>` Web Component:**

The search UI is a custom Web Component that dogfoods the Systema design system. It is triggered by `Cmd+K` / `Ctrl+K` and provides a command palette interface. Full specification in Section 6.

### 1.7 Navigation: View Transitions

Cross-document View Transitions provide smooth page-to-page morphing animations without a client-side router and without shipping a JavaScript framework. The browser handles the transition natively.

**Implementation:** Astro's View Transitions integration via `astro-vtbot` (View Transition Bag of Tricks). This provides:

- Cross-document transitions using the browser's native View Transitions API.
- Morph animations for persistent elements (sidebar, header, breadcrumbs).
- Fade transitions for page content.
- Zero JavaScript for browsers that support the API natively.
- Graceful degradation to instant navigation for browsers that do not.

**Why not a client-side router (SPA):** A client-side router requires shipping a JavaScript framework to every page, managing client-side state, handling scroll restoration, reimplementing browser navigation, and dealing with memory leaks. View Transitions achieve the same perceived smoothness with zero JS.

### 1.8 Preloading: Speculation Rules API

The Speculation Rules API tells the browser to prefetch or prerender linked pages before the user clicks them. This makes navigation feel instant.

```html
<script type="speculationrules">
{
  "prerender": [
    {
      "where": {
        "href_matches": "/docs/*"
      },
      "eagerness": "moderate"
    }
  ],
  "prefetch": [
    {
      "where": {
        "href_matches": "/*"
      },
      "eagerness": "conservative"
    }
  ]
}
</script>
```

**Eagerness levels:**

- `moderate`: Prerender docs pages on hover (200ms delay). Docs pages are small and the user is likely navigating linearly.
- `conservative`: Prefetch all other pages on mousedown. Lower commitment for pages the user may not visit.

**Progressive enhancement:** Speculation Rules are a Chromium-only feature (Chrome 121+, Edge 121+). Firefox and Safari ignore the `<script type="speculationrules">` block entirely. They receive standard link-click navigation, which is perfectly functional. This is a pure progressive enhancement with no degradation for non-supporting browsers.

### 1.9 Live Previews: Direct Web Component Injection

Component previews on documentation pages are live, interactive Web Components rendered directly in the page. No iframe. No bundler. No Storybook embed.

**How it works:**

1. The component's ES module is imported via an import map or a direct `<script type="module">` tag.
2. The custom element tag (e.g., `<sys-button variant="primary">Save</sys-button>`) is placed directly in the page HTML.
3. Astro's `@astrojs/lit` integration renders the component with DSD at build time, so the preview is visible in the static HTML before JS loads.
4. When JS loads (via `client:visible`), the component hydrates and becomes interactive.

**Why not iframes:** Iframes create a separate browsing context with its own CSS, its own theme, its own scroll position, and its own performance overhead. They cannot share the page's theme tokens. They add visual jank (loading spinners, FOUC). They break accessibility (screen readers treat iframe content differently). They are the wrong abstraction for showing a component that lives in the same design system as the page.

**Why not Storybook embeds:** Storybook embeds are iframes pointing at a separate Storybook deployment. They have all the iframe problems plus the additional overhead of loading Storybook's runtime (~200 KB) inside each iframe. They also require maintaining a separate Storybook deployment alongside the docs site.

**Import map for CDN fallback:**

For the playground page and shareable examples, an import map provides zero-config component loading:

```html
<script type="importmap">
{
  "imports": {
    "@systema/components/": "https://esm.sh/@systema/components@latest/",
    "lit": "https://esm.sh/lit@3/"
  }
}
</script>
```

### 1.10 Playground: Monaco Editor

The dedicated playground page (`/playground`) provides a full code editor experience using Monaco Editor (the editor powering VS Code). Monaco is lazy-loaded: it is not included in any page bundle except the playground page itself, and even there it loads after the page is interactive.

**Why Monaco over CodeMirror:** Monaco provides richer language services (autocomplete, hover types, error diagnostics) out of the box for HTML, CSS, and JavaScript. CodeMirror is lighter but requires more manual configuration for multi-language support. The playground is the one page where editor richness justifies the bundle size (~1.2 MB lazy-loaded).

**Why lazy-loaded:** Monaco is large. It must never appear in any critical path. It loads after the page is interactive via dynamic `import()`, with a loading skeleton shown during download.

Full playground specification in Section 7.

### 1.11 Complex Sandboxes: StackBlitz

Multi-file examples that cannot be expressed in a single code block (e.g., a full form composition with validation, a custom theme with multiple token files, a framework integration example) are linked as "Open in StackBlitz" buttons. StackBlitz runs a full development environment in the browser via WebContainers.

**Why StackBlitz over CodeSandbox:** StackBlitz runs Node.js in the browser (WebContainers), eliminating server round-trips. Cold start is faster. The editing experience is closer to a real development environment. StackBlitz also has better support for Web Components and non-React projects.

**Implementation:** Each "Open in StackBlitz" link encodes a project definition (files, dependencies, start command) as URL parameters using the StackBlitz SDK:

```typescript
import sdk from '@stackblitz/sdk';

sdk.openProject({
  title: 'Systema — Form Composition',
  template: 'node',
  files: {
    'index.html': htmlContent,
    'style.css': cssContent,
    'package.json': packageJsonContent,
  },
});
```

### 1.12 Images: AVIF/WebP via Astro `<Image>`

All images use Astro's built-in `<Image>` component, which provides:

- Automatic format negotiation: AVIF for browsers that support it (85%+ global), WebP fallback, original format as final fallback.
- Responsive `srcset` generation: multiple sizes generated at build time, with `sizes` attribute for viewport-aware loading.
- Lazy loading via `loading="lazy"` (native browser API, no JS).
- `width` and `height` attributes always set to prevent Cumulative Layout Shift (CLS).
- Build-time optimization via Sharp.

**Image usage on the docs site:**

- Component preview screenshots for Open Graph cards (auto-generated, see Section 12).
- Blog post hero images.
- Architecture diagrams (SVG preferred, rasterized as PNG fallback).
- Icon previews on the icons foundation page.

Most documentation content is text, code, and live components. Images are the exception, not the rule.

### 1.13 Fonts: Variable WOFF2

**Body text:** A variable-weight WOFF2 font (e.g., Inter Variable or a system font stack). `font-display: optional` is used for body text. This means:

- If the font loads within ~100ms, it is used.
- If it does not load in time, the system font is used for the entire page visit. No flash of unstyled text (FOUT). No layout shift.
- On subsequent page views, the font is cached and loads instantly.

**Code:** A monospace variable font (e.g., JetBrains Mono Variable). `font-display: swap` is acceptable for code blocks because monospace fonts have consistent metrics and layout shift is minimal.

**System font stack fallback:**

```css
--sys-font-family-sans: 'Inter Variable', InterVariable, ui-sans-serif, system-ui,
  -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue',
  Arial, sans-serif;

--sys-font-family-mono: 'JetBrains Mono Variable', ui-monospace, 'Cascadia Code',
  'Source Code Pro', Menlo, Consolas, 'DejaVu Sans Mono', monospace;
```

**Why `font-display: optional` over `swap`:** `swap` guarantees the custom font is always used but causes a visible text reflow (FOUT) when the font loads late. `optional` eliminates all reflow at the cost of occasionally showing the system font. For a documentation site where readability matters more than brand consistency, zero layout shift is the correct trade-off.

**Preloading:** The primary font file is preloaded via `<link rel="preload">` to minimize the optional window:

```html
<link rel="preload" href="/fonts/inter-variable.woff2"
      as="font" type="font/woff2" crossorigin>
```

### 1.14 Hosting: Cloudflare Pages

**Why Cloudflare Pages:**

- **Edge network:** Static assets served from 300+ edge locations worldwide. Latency is minimized for every user regardless of geography.
- **Free tier is generous:** Unlimited bandwidth, 500 builds/month, unlimited sites. A documentation site will never exceed these limits.
- **Preview deployments:** Every pull request gets a unique preview URL automatically. Reviewers can see the rendered docs site before merging.
- **Custom domains:** Native support for custom domains with automatic SSL.
- **Headers and redirects:** `_headers` and `_redirects` files provide declarative control over cache headers, security headers, and URL redirects.
- **Cloudflare Workers integration:** If server-side functionality is ever needed (e.g., analytics proxy, API endpoint for theme sharing), Workers can be added to the same project.

**Why not Vercel:** Vercel is optimized for Next.js. Its edge network is smaller than Cloudflare's. Its free tier has bandwidth limits. For a static Astro site, Cloudflare Pages provides better global performance at lower cost.

**Why not Netlify:** Netlify's build times are slower. Its CDN has fewer edge locations. Cloudflare Pages is faster to build and faster to serve.

**Why not GitHub Pages:** GitHub Pages does not support custom headers, does not have a global CDN, and does not provide preview deployments.

### 1.15 Analytics: Plausible

**Why Plausible:**

- Privacy-first: no cookies, no personal data collection, no tracking across sites. GDPR/CCPA compliant without a cookie consent banner.
- Lightweight: ~1 KB script, loaded async. Negligible performance impact.
- Open-source: can be self-hosted if needed.
- Provides the metrics that matter for a docs site: page views, referrers, top pages, geographic distribution, device breakdown.

**Why not Google Analytics:** GA requires a cookie consent banner in the EU, adds 45+ KB of JavaScript, tracks users across the web, and provides far more data than a documentation site needs. The privacy and performance costs are not justified.

**Implementation:**

```html
<script defer data-domain="systema.dev"
        src="https://plausible.io/js/script.js"></script>
```

Loaded with `defer` to avoid blocking rendering. No inline scripts. No cookies. No banner.

### 1.16 Performance Target: 100/100 Lighthouse

Every page in the Systema docs site must score 100/100 on all four Lighthouse categories: Performance, Accessibility, Best Practices, and SEO. This is not aspirational. It is a CI gate. A Lighthouse score below 100 on any category fails the build.

This is achievable because:

- Astro ships zero JS by default (Performance).
- Starlight produces semantic HTML with correct ARIA (Accessibility).
- No third-party scripts except Plausible (Best Practices).
- Content Collections enforce complete meta tags (SEO).

Lighthouse CI runs on every pull request (see Section 14).

---

## 2. Site Architecture — Complete Route Map

### 2.1 URL Design Principles

- All URLs are lowercase, kebab-case, and human-readable.
- No trailing slashes (enforced via Astro config and redirect rules).
- No file extensions in URLs.
- Permanent redirects (`301`) for any URL that changes.
- Canonical URLs on every page to prevent duplicate content.

### 2.2 Marketing / Landing

```
/                             Landing page (hero, value props, live demos, framework badges)
/blog                         Blog listing (paginated, 10 posts per page)
/blog/[slug]                  Individual blog post
/blog/page/[n]                Blog pagination (page 2+)
/releases                     Release notes / changelog (newest first)
/releases/[version]           Individual release notes (e.g., /releases/1.2.0)
```

### 2.3 Getting Started

```
/docs                         Introduction — what Systema is, who it's for, core concepts
/docs/installation            Installation overview — decision tree for choosing a method
/docs/installation/vite       Vite integration guide
/docs/installation/next       Next.js integration guide (App Router + Pages Router)
/docs/installation/nuxt       Nuxt 3 integration guide
/docs/installation/svelte     SvelteKit integration guide
/docs/installation/astro      Astro integration guide
/docs/installation/angular    Angular integration guide
/docs/installation/cdn        CDN usage (esm.sh, unpkg, jsDelivr) — no build step
/docs/installation/html       Plain HTML — <script type="module"> with import map
/docs/quick-start             5-minute hands-on tutorial — build a card component from scratch
```

### 2.4 Foundations

```
/docs/foundations/colors       OKLCH color system, palette generation, primitive + semantic color tokens
/docs/foundations/typography   Type scale, font tokens, responsive typography, fluid type
/docs/foundations/spacing      Spacing scale (4px base), semantic spacing tokens, usage guidelines
/docs/foundations/elevation    Shadow system, elevation tokens, layering principles
/docs/foundations/motion       Duration tokens, easing curves, animation tokens, reduced-motion policy
/docs/foundations/radius       Border radius scale, component radius mapping
/docs/foundations/opacity      Opacity tokens, usage for disabled states and overlays
/docs/foundations/z-index      Z-index layer system, stacking context management
/docs/foundations/breakpoints  Responsive breakpoints, container query breakpoints, media vs. container
/docs/foundations/icons        Icon system, SVG slot pattern, icon sizing, custom icon registration
```

### 2.5 Components

```
/docs/components              Component gallery — visual grid of all components with search/filter
/docs/components/button       sys-button
/docs/components/icon         sys-icon
/docs/components/visually-hidden  sys-visually-hidden
/docs/components/input        sys-input
/docs/components/textarea     sys-textarea
/docs/components/select       sys-select
/docs/components/combobox     sys-combobox
/docs/components/checkbox     sys-checkbox
/docs/components/radio-group  sys-radio-group
/docs/components/switch       sys-switch
/docs/components/slider       sys-slider
/docs/components/field        sys-field
/docs/components/tabs         sys-tabs
/docs/components/accordion    sys-accordion
/docs/components/menu         sys-menu
/docs/components/dialog       sys-dialog
/docs/components/popover      sys-popover
/docs/components/tooltip      sys-tooltip
/docs/components/toast        sys-toast
/docs/components/badge        sys-badge
/docs/components/avatar       sys-avatar
/docs/components/card         sys-card
/docs/components/separator    sys-separator
/docs/components/skeleton     sys-skeleton
/docs/components/toggle-group sys-toggle-group
/docs/components/tag          sys-tag
/docs/components/breadcrumb   sys-breadcrumb
/docs/components/pagination   sys-pagination
/docs/components/progress     sys-progress
/docs/components/alert        sys-alert
```

Every component listed in the component catalog (05-components.md) and additional-components.md has a dedicated page. The route slug matches the component name without the `sys-` prefix.

### 2.6 Patterns

```
/docs/patterns                Patterns overview — what patterns are, how they differ from components
/docs/patterns/forms          Form composition: sys-field + inputs, validation, submission, error handling
/docs/patterns/navigation     Navigation patterns: sidebar, breadcrumb, tabs, pagination composition
/docs/patterns/overlays       Overlay composition: dialog + form, popover + menu, tooltip + icon button
/docs/patterns/data-display   Data display: card grids, list layouts, table alternatives, empty states
/docs/patterns/feedback       Feedback patterns: loading states, skeleton screens, error states, toast notifications
/docs/patterns/layout         Page layout: responsive strategies, sidebar layouts, content widths, container queries
```

### 2.7 Theming

```
/docs/theming                 Theming overview — how Systema's theming system works, the three usage modes
/docs/theming/tokens          Token customization — overriding primitives, semantics, and component tokens
/docs/theming/dark-mode       Dark mode implementation — how it works, how to toggle, how to customize
/docs/theming/custom-themes   Creating brand themes — step-by-step guide from seed colors to production CSS
/docs/theming/css-parts       Styling with ::part() — targeting component internals, specificity rules
/docs/theming/css-layers      Cascade layer architecture — @layer order, where consumer CSS lives, overrides
```

### 2.8 Developer Guide

```
/docs/developer/ssr           Server-side rendering — DSD strategy, @lit-labs/ssr, framework-specific SSR
/docs/developer/testing       Testing components — Vitest, @open-wc/testing, a11y testing, visual regression
/docs/developer/performance   Performance budgets — bundle sizes, Lighthouse targets, monitoring
/docs/developer/typescript    TypeScript integration — JSX types, generic components, type exports
/docs/developer/accessibility Accessibility testing — axe-core, screen reader testing, keyboard audit checklist
/docs/developer/contributing  Contribution guide — setup, conventions, PR process, component authoring guide
```

### 2.9 Playground

```
/playground                   Interactive playground — Monaco editor + live preview (full specification in Section 7)
/playground/[shared-id]       Shared playground state — base64url-encoded state in the URL path segment
```

### 2.10 API Reference

```
/api                          API overview — how to read API docs, CEM explanation, link to every component
/api/button                   sys-button API (auto-generated from CEM)
/api/icon                     sys-icon API (auto-generated from CEM)
/api/input                    sys-input API (auto-generated from CEM)
...                           (one page per component, auto-generated)
```

API pages are generated from the CEM at build time. The route is `/api/[component]` where `[component]` is the tag name without the `sys-` prefix. Every attribute, property, event, slot, CSS custom property, CSS part, and public method is documented.

### 2.11 Utility Routes

```
/404                          Custom 404 page (with search, popular links, and fun illustration)
/sitemap.xml                  Auto-generated XML sitemap
/robots.txt                   Crawl directives
/rss.xml                      RSS feed (blog + releases combined)
/og/[...path].png             Auto-generated Open Graph images (see Section 12)
```

### 2.12 Redirect Rules

```
# Legacy/common paths redirect to canonical locations
/components/*        → /docs/components/*       (301)
/getting-started     → /docs                    (301)
/guide               → /docs                    (301)
/tokens              → /docs/theming/tokens     (301)
/themes              → /docs/theming            (301)
```

---

## 3. Landing Page Design

The landing page is the first impression. It must communicate what Systema is, why it matters, and how to start using it, in under 10 seconds of scanning.

### 3.1 Visual Aesthetic

**Dark mode first.** The landing page defaults to dark mode, matching the aesthetic of Linear, Vercel, and Raycast. Dark backgrounds make colored components pop. The light mode version is equally polished but dark is the default.

**Color:** The landing page dogfoods Systema's OKLCH color system. All gradients, accents, and highlights use `oklch()` values from the design token palette. No hex colors. No named CSS colors. Every color on the page traces back to a Systema token.

**Glassmorphism:** Subtle frosted-glass effects on cards and panels using `backdrop-filter: blur()` and semi-transparent OKLCH backgrounds. Used sparingly: hero section cards, the token playground panel, and the comparison table. Never used on text-heavy areas where readability is paramount.

**Grid background:** A subtle dot-grid or line-grid pattern behind the hero section, created with CSS gradients (no image). The grid uses `oklch()` at very low opacity (0.04-0.08) and fades out below the fold. This provides visual texture without competing with content.

**Scroll-driven animations:** Section reveal effects triggered by scroll position using the CSS Scroll-Driven Animations API (`animation-timeline: view()`). Elements fade in and slide up as they enter the viewport. This is a progressive enhancement: browsers that do not support scroll-driven animations see the content immediately with no animation. No JavaScript animation libraries. No IntersectionObserver polyfill.

```css
.reveal-section {
  animation: reveal linear both;
  animation-timeline: view();
  animation-range: entry 0% entry 30%;
}

@keyframes reveal {
  from {
    opacity: 0;
    translate: 0 2rem;
  }
  to {
    opacity: 1;
    translate: 0 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .reveal-section {
    animation: none;
  }
}
```

**Responsive:** Mobile-first. The layout is a single column on mobile, expanding to multi-column grids on larger viewports. All interactive demos are touch-friendly. The hero section adapts from a stacked layout (mobile) to a side-by-side layout (desktop).

### 3.2 Section-by-Section Specification

#### Section 1: Hero

**Layout:** Full viewport height. Left side: headline, subheadline, CTA buttons. Right side: animated live component showcase.

**Headline:** "The design system built on the platform." — Short, declarative, no jargon.

**Subheadline:** "Web Components. OKLCH color. W3C tokens. Zero runtime CSS. Works in every framework." — Hits every key differentiator in one line.

**CTA buttons:**
- Primary: "Get Started" (links to `/docs`)
- Secondary: "View on GitHub" (links to GitHub repo, opens in new tab)

**Right side animation:** A rotating showcase of live Systema components. Not screenshots. Not video. Actual `<sys-button>`, `<sys-input>`, `<sys-dialog>`, `<sys-tabs>` elements rendered in the page, with a subtle entrance animation as each component rotates into view. The user can interact with these components (click buttons, type in inputs, switch tabs). This immediately demonstrates that Systema components are real, interactive, and fast.

**Background:** The dot-grid pattern with a radial gradient glow behind the component showcase, using the primary OKLCH color at low opacity.

#### Section 2: Value Proposition Cards

**Layout:** Four cards in a 2x2 grid (desktop) or stacked column (mobile).

| Card | Icon | Title | Description |
|------|------|-------|-------------|
| 1 | Platform icon | **Platform-Native** | Built on Web Components, CSS custom properties, and native HTML. Works in every framework. No runtime. |
| 2 | Token icon | **Tokens-First** | W3C Design Tokens define every color, spacing, and motion value. One source of truth for CSS, Figma, iOS, and Android. |
| 3 | A11y icon | **Accessible by Construction** | Every component implements ARIA Authoring Practices. Contrast ratios verified algorithmically. Keyboard navigation built in. |
| 4 | Gauge icon | **Zero Runtime CSS** | No CSS-in-JS. No style injection. @layer, @property, oklch(), container queries, popover API. The browser does the work. |

Cards use the glassmorphism treatment: `backdrop-filter: blur(12px)`, semi-transparent background, subtle border. On hover, a gentle OKLCH gradient shift on the border.

#### Section 3: Interactive Token Playground

**Purpose:** Let the user experience the OKLCH color system in real-time.

**Layout:** A panel with a color picker (hue wheel + lightness/chroma sliders) on the left and a generated palette on the right. The user picks a seed color. The OKLCH color engine generates the full 11-step palette in real-time (in the browser, using the same algorithm as the build tool). The palette renders as colored swatches with their `oklch()` values displayed.

Below the palette, 2-3 live Systema components (button, input, card) render with the generated theme applied via CSS custom property overrides on a scoped container. The user sees how their chosen color flows through the entire component system.

**Technical implementation:** The OKLCH palette generation algorithm is compiled to a small ES module (~3 KB) and loaded with `client:visible`. It runs entirely in the browser. No server round-trips.

#### Section 4: Component Showcase

**Layout:** A horizontally scrollable strip (desktop) or vertically stacked (mobile) showing 8-10 live components in context.

Each showcase panel shows a component in a realistic usage context:
- A form with `sys-field`, `sys-input`, and `sys-button`
- A `sys-dialog` with content and actions
- `sys-tabs` switching between panels
- A `sys-card` with media, title, and action button
- `sys-toast` notifications appearing on trigger

Every component is live and interactive. The user can click, type, and interact. This is the most compelling proof that Systema works.

#### Section 5: Framework Compatibility

**Layout:** A horizontal row of framework logos/badges.

Frameworks displayed: React, Vue, Svelte, Angular, Astro, SvelteKit, Nuxt, Next.js, HTMX, Vanilla HTML.

Each badge links to the corresponding installation guide (`/docs/installation/[framework]`).

Below the badges, a code snippet showing the same `<sys-button>` rendered in three frameworks (HTML, React, Vue) side by side, demonstrating that the API is identical across frameworks.

#### Section 6: "Get Started in 30 Seconds"

**Layout:** A single code block with a copy button.

```html
<!-- 1. Add the script -->
<script type="module" src="https://esm.sh/@systema/components"></script>

<!-- 2. Use components -->
<sys-button variant="primary">Get Started</sys-button>
```

Below: "Or install via package manager:" with a tabbed code block (pnpm/npm/yarn/bun).

```bash
pnpm add @systema/components
```

Each tab has a copy button. The active tab is persisted in `localStorage` so returning users see their preferred package manager.

#### Section 7: Performance Metrics

**Layout:** Three large metric displays in a row.

| Metric | Value | Label |
|--------|-------|-------|
| ~5.8 KB | Lit runtime (gzipped) | Framework overhead |
| < 2 KB | Per component (gzipped) | Individual component size |
| 100/100 | Lighthouse score | Every page, every build |

Below: "No CSS-in-JS runtime. No virtual DOM. No hydration penalty. Just HTML, CSS, and the platform."

#### Section 8: Comparison Table

**Layout:** A horizontal table comparing Systema to other design systems.

| Feature | Systema | shadcn/ui | Radix | Material UI | Headless UI |
|---------|---------|-----------|-------|-------------|-------------|
| Framework | Web Components (any) | React only | React only | React only | React/Vue |
| CSS approach | Native CSS (zero runtime) | Tailwind (utility) | CSS-in-JS (runtime) | Emotion (runtime) | Tailwind |
| Tokens | W3C DTCG standard | None (Tailwind) | None | MD3 tokens (custom) | None |
| Color system | OKLCH (perceptual) | Tailwind palette | Custom | HSL | Tailwind |
| SSR | Declarative Shadow DOM | React SSR | React SSR | React SSR | React SSR |
| Accessibility | ARIA APG patterns | Radix-based | Full | Partial | Full |
| Bundle (button) | ~2 KB + 5.8 KB runtime | ~0 KB (copy-paste) | ~5 KB + React | ~15 KB + React | ~3 KB + React |

#### Section 9: Call to Action

**Layout:** Full-width section with centered text and large CTA button.

"Build something." — Large heading.

"Read the docs" — Primary CTA button linking to `/docs`.

"Star on GitHub" — Secondary link with GitHub stars count badge (fetched at build time via GitHub API, cached for 1 hour).

#### Section 10: Footer

**Layout:** Multi-column footer.

Columns:
- **Docs:** Getting Started, Components, Foundations, Theming, API Reference
- **Community:** GitHub, Discord (if applicable), Contributing, Releases
- **Resources:** Blog, Playground, StackBlitz Examples
- **Meta:** License (MIT), npm downloads badge, GitHub stars badge

---

## 4. Component Page Anatomy

Every component page at `/docs/components/[name]` follows an identical structure. Consistency across all 30 component pages is mandatory. This structure is implemented as a shared Astro layout component (`ComponentPageLayout.astro`) that receives structured data from the content collection entry and the CEM.

### 4.1 Header

**Elements:**

- **Component name:** `<h1>` with the human-readable name (e.g., "Button", not "sys-button").
- **Tag name:** Displayed as inline code below the heading: `<sys-button>`.
- **One-line description:** A single sentence describing the component's purpose. Pulled from the content collection frontmatter.
- **Status badge:** One of: `Stable` (green), `Beta` (amber), `Experimental` (red). Rendered as a `<sys-badge>` component (dogfooding).
- **Version since:** "Since v1.0" — the version in which the component was introduced.
- **Source link:** Small link to the component source on GitHub (e.g., `src/components/button/button.ts`).
- **Figma link:** If a Figma component exists, a link to the Figma file (optional, from frontmatter).

### 4.2 Live Preview

Immediately below the header, the component's default variant is rendered live. This is an actual `<sys-button>` (or whichever component) in the page, fully interactive. Not a screenshot. Not an iframe.

The preview sits in a bordered container with a light/dark mode toggle button in the top-right corner (so the user can see both themes). The container has a subtle background that distinguishes it from the page content.

The component is rendered at build time with DSD (visible immediately in static HTML) and hydrated with `client:visible` (interactive when scrolled into view).

### 4.3 Installation

A tabbed code block showing installation commands:

**Tab 1: CLI (recommended)**
```bash
npx @systema/cli add button
```

**Tab 2: pnpm**
```bash
pnpm add @systema/components
```

**Tab 3: npm**
```bash
npm install @systema/components
```

**Tab 4: yarn**
```bash
yarn add @systema/components
```

**Tab 5: bun**
```bash
bun add @systema/components
```

**Tab 6: CDN**
```html
<script type="module" src="https://esm.sh/@systema/components/button"></script>
```

Every tab has a copy button. The selected tab is persisted in `localStorage` across the site.

### 4.4 Usage

Minimal usage example showing the import and HTML:

```html
<script type="module">
  import '@systema/components/button';
</script>

<sys-button variant="primary">Save</sys-button>
```

For framework-specific usage, a tabbed block shows HTML, React, Vue, and Svelte:

**HTML:**
```html
<sys-button variant="primary" @click="handleSave">Save</sys-button>
```

**React:**
```tsx
import { SysButton } from '@systema/react/button';

<SysButton variant="primary" onSysClick={handleSave}>Save</SysButton>
```

**Vue:**
```vue
<sys-button variant="primary" @sys-click="handleSave">Save</sys-button>
```

### 4.5 Examples Gallery

A series of live examples, each showing a specific variant, state, or composition. Every example consists of:

1. **Label:** What the example demonstrates (e.g., "Variants", "Sizes", "Disabled state", "Loading state", "With icon", "Button group").
2. **Live preview:** The actual rendered components.
3. **"View Code" toggle:** A collapsible code block below the preview. Collapsed by default to keep the page scannable. When expanded, shows the exact HTML used to produce the preview.

**Standard examples for every component (where applicable):**

| Example | Description |
|---------|-------------|
| Variants | All visual variants side by side |
| Sizes | All size options (sm, md, lg) |
| Disabled | Disabled state |
| Loading | Loading state with spinner |
| With icon | Combined with `sys-icon` |
| Composition | Used with other Systema components |
| Responsive | Behavior at different viewport widths |
| RTL | Right-to-left rendering |
| Dark mode | Dark mode rendering (if not already shown by theme toggle) |

Each example's code is stored in the content collection entry as a named code block, ensuring examples are validated and syntax-highlighted at build time.

### 4.6 Interactive Controls Panel

A Storybook-style panel that allows the user to modify the component's properties in real-time and see the result. This panel is auto-generated from the CEM.

**How it works:**

1. The CEM is read at build time to extract the component's attributes, their types, and their default values.
2. For each attribute, an appropriate control is generated:
   - **String enum** (`variant: 'primary' | 'secondary' | 'ghost'`): Dropdown select
   - **Boolean** (`disabled`, `loading`): Toggle switch
   - **String** (free text): Text input
   - **Number** (`min`, `max`, `step`): Number input or slider
   - **Color** (CSS custom properties): Color picker
3. When the user changes a control, the corresponding attribute on the live component is updated via JavaScript.
4. The generated HTML code below the preview updates in real-time to reflect the current attribute values.

The controls panel is hydrated with `client:visible`. Before hydration, it shows the static default state.

**Implementation:**

```astro
---
// ComponentControls.astro
import { getComponentFromCEM } from '../lib/cem-reader';

const { componentName } = Astro.props;
const manifest = await getComponentFromCEM(componentName);
const attributes = manifest.attributes ?? [];
---

<sys-component-controls
  client:visible
  component-tag={manifest.tagName}
  attributes={JSON.stringify(attributes)}
>
  <!-- Renders controls for each attribute -->
</sys-component-controls>
```

`<sys-component-controls>` is a custom Web Component built specifically for the docs site (not part of the public Systema library). It dogfoods Systema form components (`sys-select`, `sys-switch`, `sys-input`, `sys-slider`) for the controls.

### 4.7 API Reference

Auto-generated from the CEM. Rendered as a series of tables.

**Properties / Attributes Table:**

| Attribute | Property | Type | Default | Description | Reflects |
|-----------|----------|------|---------|-------------|----------|
| `variant` | `variant` | `'primary' \| 'secondary' \| 'ghost' \| 'danger'` | `'primary'` | The visual style of the button. | Yes |
| `size` | `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | The size of the button. | Yes |
| `disabled` | `disabled` | `boolean` | `false` | Whether the button is disabled. | Yes |
| `loading` | `loading` | `boolean` | `false` | Whether the button shows a loading spinner. | Yes |
| `type` | `type` | `'button' \| 'submit' \| 'reset'` | `'button'` | The button type for form submission. | Yes |

**Slots Table:**

| Slot | Description | Default Content |
|------|-------------|-----------------|
| *(default)* | The button label text or content. | None |
| `icon-start` | Icon placed before the label. | None |
| `icon-end` | Icon placed after the label. | None |

**CSS Custom Properties Table:**

| Property | Syntax | Default | Description |
|----------|--------|---------|-------------|
| `--sys-button-radius` | `<length>` | `var(--sys-radius-default)` | Border radius of the button. |
| `--sys-button-primary-bg` | `<color>` | `var(--sys-color-primary)` | Background color of the primary variant. |
| `--sys-button-primary-text` | `<color>` | `var(--sys-color-on-primary)` | Text color of the primary variant. |
| `--sys-button-primary-bg-hover` | `<color>` | *computed* | Background color on hover. |

**CSS Parts Table:**

| Part | Element | Description |
|------|---------|-------------|
| `button` | `<button>` | The inner button element. Target for structural overrides. |
| `label` | `<span>` | The label wrapper. |
| `spinner` | `<span>` | The loading spinner (visible when `loading` is true). |

**Events Table:**

| Event | Detail Type | Bubbles | Composed | Cancelable | When Fired |
|-------|------------|---------|----------|------------|------------|
| `sys-click` | `{}` | Yes | Yes | No | When the button is activated (click or keyboard). |
| `sys-focus` | `{}` | Yes | Yes | No | When the button receives focus. |
| `sys-blur` | `{}` | Yes | Yes | No | When the button loses focus. |

**Methods Table (if applicable):**

| Method | Parameters | Return Type | Description |
|--------|-----------|-------------|-------------|
| `focus()` | `options?: FocusOptions` | `void` | Moves focus to the button. |
| `click()` | — | `void` | Programmatically activates the button. |

### 4.8 Accessibility

A dedicated accessibility section for each component, containing:

- **ARIA roles and states:** Which ARIA attributes the component sets and when.
- **Keyboard interaction table:**
  | Key | Action |
  |-----|--------|
  | `Enter` | Activates the button. |
  | `Space` | Activates the button. |
  | `Tab` | Moves focus to the next focusable element. |
- **Screen reader behavior:** What a screen reader announces when the component is focused, activated, or changes state.
- **APG reference:** Link to the W3C ARIA Authoring Practices Guide pattern that the component implements.

### 4.9 Design Tokens Used

A list of all design tokens consumed by this component, grouped by category:

- **Color:** `--sys-color-primary`, `--sys-color-on-primary`, `--sys-color-danger`, ...
- **Spacing:** `--sys-spacing-sm`, `--sys-spacing-md`, ...
- **Radius:** `--sys-radius-default`, ...
- **Typography:** `--sys-font-size-sm`, `--sys-font-weight-semibold`, ...
- **Motion:** `--sys-duration-fast`, `--sys-ease-default`, ...

Each token links to its definition on the corresponding foundations page.

### 4.10 Related Components

A list of related or commonly composed components:

- "See also: `sys-icon` (for icon buttons), `sys-field` (for form buttons), `sys-menu` (for dropdown trigger)."

Each link goes to the related component's page.

### 4.11 Source Link

A direct link to the component's source file on GitHub:

"Source: [`src/components/button/button.ts`](https://github.com/systema-ds/systema/blob/main/src/components/button/button.ts)"

---

## 5. Foundations Pages

Each page in `/docs/foundations/[category]` follows a consistent structure optimized for token discovery, visual understanding, and practical usage.

### 5.1 Page Structure

#### 5.1.1 Introduction

A brief explanation of what this token category is, why it matters, and how Systema approaches it. For example, the colors page explains the OKLCH color space, perceptual uniformity, and why Systema chose it over HSL.

#### 5.1.2 Token Table

The primary content: a table listing every token in the category.

**Color token table:**

| Token | Value | Preview | CSS Property | Dark Mode Value |
|-------|-------|---------|-------------|-----------------|
| `--sys-color-primary` | `oklch(0.58 0.22 260)` | [color swatch] | `color`, `background` | `oklch(0.72 0.18 260)` |
| `--sys-color-on-primary` | `oklch(0.99 0 0)` | [color swatch] | `color` | `oklch(0.15 0 0)` |

**Spacing token table:**

| Token | Value | Preview | Usage |
|-------|-------|---------|-------|
| `--sys-spacing-xs` | `0.25rem` (4px) | [horizontal bar] | Tight internal padding |
| `--sys-spacing-sm` | `0.5rem` (8px) | [horizontal bar] | Default internal padding |
| `--sys-spacing-md` | `1rem` (16px) | [horizontal bar] | Section spacing |

The **Preview** column renders a visual representation of the token value: color swatches for colors, horizontal bars for spacing, rounded rectangles for radius, shadow boxes for elevation. These are rendered as inline SVG or CSS-styled elements, not images.

#### 5.1.3 Interactive Playground

Each foundation page includes an interactive playground specific to that token category:

- **Colors:** Hue wheel + lightness/chroma sliders that regenerate the palette in real-time.
- **Spacing:** A slider that scales the base unit and shows all derived spacing values updating.
- **Typography:** Font size slider with a live text sample at every scale step.
- **Elevation:** A stack of cards with adjustable shadow levels.
- **Motion:** Animated elements with adjustable duration and easing controls. "Play" button to trigger animations.
- **Radius:** A shape with an adjustable border-radius slider showing all radius tokens.

Playgrounds are hydrated with `client:visible`. Before hydration, a static representation of the default values is shown.

#### 5.1.4 DTCG JSON Source

A collapsible code block showing the raw W3C Design Tokens Community Group JSON source for this category:

```json
{
  "spacing": {
    "xs": {
      "$type": "dimension",
      "$value": "0.25rem",
      "$description": "Tight internal padding"
    },
    "sm": {
      "$type": "dimension",
      "$value": "0.5rem",
      "$description": "Default internal padding"
    }
  }
}
```

Collapsed by default. Useful for consumers who want to extend or override the token source.

#### 5.1.5 CSS Output

A collapsible code block showing the generated CSS custom properties:

```css
:root {
  --sys-spacing-xs: 0.25rem;
  --sys-spacing-sm: 0.5rem;
  --sys-spacing-md: 1rem;
  --sys-spacing-lg: 1.5rem;
  --sys-spacing-xl: 2rem;
  --sys-spacing-2xl: 3rem;
  --sys-spacing-3xl: 4rem;
}
```

This shows consumers exactly what they get when they include the Systema tokens CSS file.

#### 5.1.6 Usage Examples

2-3 examples showing the tokens used in component context:

```html
<!-- Spacing tokens in a card layout -->
<sys-card style="padding: var(--sys-spacing-lg); gap: var(--sys-spacing-md);">
  <h3 slot="title">Card Title</h3>
  <p>Content with consistent spacing.</p>
</sys-card>
```

Each example is a live component preview with a code toggle, identical to the component page examples.

#### 5.1.7 Dark Mode Comparison

For token categories that differ between light and dark mode (colors, elevation, opacity), a side-by-side comparison panel:

Left: Light mode rendering of sample components.
Right: Dark mode rendering of the same components.

Both panels are live components with forced color schemes (not screenshots). Implemented via `color-scheme` and `data-theme` attributes on scoped containers.

---

## 6. Search (Cmd+K Command Palette)

### 6.1 Overview

The search interface is a custom `<sys-command-palette>` Web Component. It dogfoods the Systema design system: it is built with Lit 3, uses Systema's design tokens for all styling, and demonstrates that the component system is capable of building complex, polished UI.

The command palette is not part of the public Systema component library. It is a docs-site-specific component that lives in the site's source code. It serves as a reference implementation and a proof of capability.

### 6.2 Triggering

- **Keyboard:** `Cmd+K` (macOS) or `Ctrl+K` (Windows/Linux). A global `keydown` listener (inline `<script>`, not framework-dependent) opens the palette.
- **Click:** A search button in the site header with a magnifying glass icon and "Cmd+K" keyboard shortcut hint.
- **Mobile:** The header search button is the primary trigger. No keyboard shortcut hint on mobile.

### 6.3 Search Engine: Pagefind JS API

The search index is generated by Pagefind at build time. The Pagefind JS API is loaded lazily when the command palette is first opened (not on page load).

```typescript
// Loaded on first Cmd+K press
const pagefind = await import('/pagefind/pagefind.js');
await pagefind.init();

// Search
const results = await pagefind.search(query);
const pages = await Promise.all(results.results.slice(0, 10).map(r => r.data()));
```

Search runs in a Web Worker (provided by Pagefind). The main thread remains responsive during search.

### 6.4 UI Structure

```
┌──────────────────────────────────────────┐
│  🔍  [Search Systema...]            ⌘K   │  ← Input field
├──────────────────────────────────────────┤
│  RECENT                                  │  ← Section header (if recent searches exist)
│  ┌ Button                          →  ┐  │
│  └ Dark Mode                       →  ┘  │
├──────────────────────────────────────────┤
│  COMPONENTS                              │  ← Section header
│  ┌ sys-button         Component    →  ┐  │  ← Result with category badge
│  │ sys-dialog         Component    →  │  │
│  └ sys-input          Component    →  ┘  │
│  FOUNDATIONS                             │
│  ┌ Colors             Foundation   →  ┐  │
│  └ Typography         Foundation   →  ┘  │
│  PATTERNS                                │
│  ┌ Form Composition   Pattern      →  ┐  │
│  └ Navigation         Pattern      →  ┘  │
├──────────────────────────────────────────┤
│  ↑↓ Navigate   ↵ Select   Esc Close     │  ← Keyboard hints footer
└──────────────────────────────────────────┘
```

### 6.5 Behavior

- **Fuzzy matching:** Pagefind provides built-in fuzzy matching. Typos and partial matches return results.
- **Debounced input:** Search triggers after 150ms of no typing (debounce).
- **Result categories:** Results are grouped by content type (Components, Foundations, Patterns, Developer Guide, API, Blog) using Pagefind's metadata filters. Each category has an icon.
- **Highlighted terms:** The search query terms are highlighted in result titles and excerpts using `<mark>` elements.
- **Recent searches:** The last 5 successful searches (queries that led to a navigation) are stored in `localStorage` and shown when the palette opens with an empty input.
- **Keyboard navigation:**
  | Key | Action |
  |-----|--------|
  | `ArrowDown` | Move to next result |
  | `ArrowUp` | Move to previous result |
  | `Enter` | Navigate to selected result |
  | `Escape` | Close the palette |
  | `Cmd+K` / `Ctrl+K` | Toggle the palette open/closed |
- **Focus trap:** When open, focus is trapped inside the palette. Tab cycles between the input and the results list.
- **Backdrop:** A semi-transparent dark backdrop covers the page when the palette is open. Clicking the backdrop closes the palette.
- **Scroll lock:** Page scrolling is disabled while the palette is open (via `overflow: hidden` on `<body>`).

### 6.6 Loading States

- **Initial load:** When the palette is opened for the first time, Pagefind JS loads asynchronously (~15 KB). During loading, the input is shown with a subtle loading indicator and the text "Loading search index..." in the results area.
- **Searching:** While a search is in progress, a subtle spinner appears in the input field.
- **No results:** "No results for '[query]'. Try a different search term." with a link to browse the component gallery.

### 6.7 Hydration Strategy

The `<sys-command-palette>` component is loaded with `client:idle`. This means:

1. The page loads and becomes interactive.
2. After the main thread is idle, the palette component JS loads.
3. Before hydration, the header search button is visible but the Cmd+K shortcut is registered via a tiny inline script (~200 bytes) that shows a "Loading..." state if triggered before hydration completes.

---

## 7. Interactive Playground (/playground)

### 7.1 Overview

The playground at `/playground` is a standalone interactive environment where users can write HTML/CSS/JavaScript using Systema components and see the result live. It is the most JS-heavy page on the site and the only page where `client:load` (immediate hydration) is used.

### 7.2 Layout

```
┌─────────────────────────────────────────────────────────────────┐
│  Systema Playground                    [Templates ▾] [Share] [⚙]│  ← Header
├─────────────────────────┬───────────────────────────────────────┤
│                         │                                       │
│   Monaco Editor         │   Live Preview                        │
│                         │                                       │
│   (HTML / CSS / JS      │   (Rendered Web Components)           │
│    tabs or split)       │                                       │
│                         │                                       │
│                         │                                       │
│                         │                                       │
│                         ├───────────────────────────────────────┤
│                         │   Console Output (collapsible)        │
│                         │   > [log] Button clicked              │
│                         │   > [warn] Missing label attribute    │
├─────────────────────────┴───────────────────────────────────────┤
│  [📱 Mobile] [📱 Tablet] [🖥 Desktop]  [☀ Light] [🌙 Dark]     │  ← Preview controls
└─────────────────────────────────────────────────────────────────┘
```

### 7.3 Code Editor: Monaco

**Monaco Editor** is lazy-loaded via dynamic `import()`. A loading skeleton (code-editor-shaped placeholder with animated lines) is shown during download.

**Language support:**

- HTML with custom element tag completion (generated from CEM at build time).
- CSS with Systema custom property completion (generated from token definitions at build time).
- JavaScript with ES module import completion for `@systema/components/*`.

**Editor configuration:**

```typescript
const editor = monaco.editor.create(container, {
  value: defaultTemplate,
  language: 'html',
  theme: prefersDark ? 'vs-dark' : 'vs-light',
  minimap: { enabled: false },
  fontSize: 14,
  fontFamily: 'var(--sys-font-family-mono)',
  lineNumbers: 'on',
  wordWrap: 'on',
  scrollBeyondLastLine: false,
  automaticLayout: true,
  tabSize: 2,
});
```

### 7.4 Live Preview

The preview pane renders Web Components directly in the page. No iframe.

**How it works:**

1. An import map is injected into the page pointing to the CDN:
   ```html
   <script type="importmap">
   {
     "imports": {
       "@systema/components/": "https://esm.sh/@systema/components@latest/",
       "lit": "https://esm.sh/lit@3/",
       "lit/": "https://esm.sh/lit@3/"
     }
   }
   </script>
   ```
2. When the user modifies code, the playground clears the preview container and inserts the user's HTML.
3. If the code contains `<script type="module">` blocks, they are extracted, the import map resolves `@systema/components/*` to the CDN, and the scripts execute.
4. User CSS is applied via a scoped `<style>` element inside the preview container.

**Update strategy:** The preview updates on every keystroke with a 300ms debounce. On each update:

1. The previous preview content is removed.
2. New HTML is inserted via `innerHTML` on the preview container.
3. Custom element definitions from the import map are already registered (persistent across updates), so new instances upgrade immediately.
4. User scripts are re-executed.

**Security:** The preview container is sandboxed from the main page via a Shadow DOM boundary. User CSS cannot leak outside the preview container. User scripts run in the main thread (necessary for Web Component registration) but the playground is a trusted environment.

### 7.5 Templates

A dropdown menu provides pre-built starting templates:

| Template | Description |
|----------|-------------|
| **Blank** | Empty HTML file with Systema imports |
| **Button Variants** | All button variants and sizes |
| **Form Layout** | `sys-field` + `sys-input` + `sys-select` + `sys-button` |
| **Dialog Pattern** | `sys-dialog` with trigger button and form content |
| **Card Grid** | Responsive grid of `sys-card` components |
| **Custom Theme** | CSS custom properties overriding the default theme |
| **Dark Mode** | Theme toggle implementation with `prefers-color-scheme` |
| **Tabs + Accordion** | Navigation pattern composition |

Selecting a template replaces the editor content (with a confirmation dialog if the current content has been modified).

### 7.6 Sharing

The **Share** button encodes the current editor state into a URL.

**Encoding strategy:**

1. The editor content (HTML/CSS/JS) is serialized as a JSON object.
2. The JSON is compressed using `CompressionStream` (native browser API, no library).
3. The compressed bytes are Base64url-encoded.
4. The encoded string is appended to the URL: `/playground/[encoded-state]`.

**Decoding:** When the playground loads with a `[shared-id]` path segment, the process is reversed: Base64url decode, `DecompressionStream`, JSON parse, populate editor.

**URL length:** For typical playground content (< 2 KB of source code), the encoded URL is under 4,000 characters, well within URL length limits.

**Clipboard:** Clicking "Share" copies the URL to the clipboard and shows a toast notification confirming the copy.

### 7.7 Preview Controls

**Responsive preview:** Three buttons toggle the preview container width:

| Button | Width |
|--------|-------|
| Mobile | 375px |
| Tablet | 768px |
| Desktop | 100% (fill available space) |

The preview container animates its width change smoothly. A CSS container query on the preview container ensures that components respond to the container width, not the viewport width.

**Theme toggle:** Light/Dark mode toggle switches the `data-theme` attribute on the preview container, toggling between the light and dark token values.

### 7.8 Console Output

A collapsible panel at the bottom of the preview pane captures and displays:

- `console.log()`, `console.warn()`, `console.error()` output from user scripts.
- Systema development mode warnings (e.g., "Missing accessible label").
- JavaScript errors from user code.

Console output is captured by patching `console.log/warn/error` within the playground scope.

### 7.9 "Open in StackBlitz"

A button that takes the current playground content and opens it in StackBlitz as a full project. The StackBlitz project includes:

- `index.html` with the user's HTML
- `style.css` with the user's CSS (if any)
- `main.js` with the user's JavaScript (if any)
- `package.json` with `@systema/components` as a dependency

This is the escape hatch for when the single-file playground is not sufficient.

---

## 8. Theming Configurator

### 8.1 Overview

The theming configurator is an interactive page (accessible from `/docs/theming/custom-themes` or linked from the landing page token playground) that lets the user build a complete Systema theme from seed colors and export it.

### 8.2 Interface

```
┌────────────────────────────────────────────────────────────────────────┐
│  Theme Configurator                                                    │
├──────────────────────────┬─────────────────────────────────────────────┤
│                          │                                             │
│  SEED COLORS             │  PALETTE PREVIEW                            │
│                          │                                             │
│  Primary:  [🎨 #3b82f6]  │  Primary scale:                             │
│  Secondary:[🎨 #8b5cf6]  │  [1][2][3][4][5][6][7][8][9][10][11]       │
│  Neutral:  [🎨 #64748b]  │                                             │
│                          │  Secondary scale:                           │
│  ─────────────────────── │  [1][2][3][4][5][6][7][8][9][10][11]       │
│                          │                                             │
│  ADJUSTMENTS             │  Neutral scale:                             │
│                          │  [1][2][3][4][5][6][7][8][9][10][11]       │
│  Chroma boost:  [──●───] │                                             │
│  Contrast:      [───●──] │  Semantic tokens:                           │
│  Radius scale:  [──●───] │  surface / on-surface / border / ...        │
│                          │                                             │
├──────────────────────────┼─────────────────────────────────────────────┤
│                          │                                             │
│  COMPONENT PREVIEW       │  COMPONENT PREVIEW                          │
│  ☀ Light Mode            │  🌙 Dark Mode                               │
│                          │                                             │
│  [Button] [Input]        │  [Button] [Input]                           │
│  [Card with content]     │  [Card with content]                        │
│  [Dialog preview]        │  [Dialog preview]                           │
│                          │                                             │
├──────────────────────────┴─────────────────────────────────────────────┤
│  EXPORT                                                                │
│  [CSS Custom Properties] [DTCG JSON] [Tailwind Config] [Download All] │
│                                                                        │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │ :root {                                                          │  │
│  │   --sys-color-primary: oklch(0.58 0.22 260);                     │  │
│  │   --sys-color-on-primary: oklch(0.99 0 0);                       │  │
│  │   ...                                                            │  │
│  │ }                                                                │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                                                          [📋 Copy]     │
└────────────────────────────────────────────────────────────────────────┘
```

### 8.3 Seed Color Pickers

Three color pickers for primary, secondary, and neutral seed colors. Each picker is a `<sys-input type="color">` backed by a custom OKLCH-aware color picker (the native browser color picker works in sRGB only, which is insufficient for OKLCH).

The custom color picker shows:
- An OKLCH hue wheel (0-360 degrees).
- A lightness slider (0-1).
- A chroma slider (0 to max for the selected hue).
- A gamut boundary indicator showing where sRGB ends and P3 begins.
- The resulting `oklch()` value in real-time.

### 8.4 Palette Generation

When the user changes a seed color, the OKLCH color engine runs in the browser and generates:

1. **Primitive palette:** 11-step scales for each seed color (following the same algorithm as the build-time tool).
2. **Semantic tokens:** Surface, on-surface, border, focus-ring, danger, success, warning, info — derived algorithmically from the seed colors.
3. **Dark mode counterparts:** Every token has a light and dark variant, generated by adjusting lightness and chroma according to the perceptual rules defined in the color system spec.
4. **Contrast verification:** APCA contrast ratios are calculated and displayed for each foreground/background pairing. Failing pairs are highlighted in red.

### 8.5 Component Preview

The bottom half of the configurator shows live Systema components rendered with the generated theme. The theme is applied via CSS custom property overrides on a scoped container (`style` attribute with all generated custom properties).

Two panels side by side: light mode (left) and dark mode (right). Both update in real-time as the user adjusts seed colors.

Components shown:
- `sys-button` (all variants)
- `sys-input` (with label, placeholder, and error state)
- `sys-card` (with media, title, body, and action)
- `sys-badge` (multiple variants)
- `sys-switch` (on and off states)
- `sys-tabs` (with panels)

### 8.6 Export Formats

The user can export the generated theme in multiple formats:

| Format | Output | Use Case |
|--------|--------|----------|
| **CSS Custom Properties** | `:root { --sys-color-primary: oklch(...); ... }` | Direct CSS import |
| **DTCG JSON** | W3C Design Tokens JSON with `$type` and `$value` | Feed into Style Dictionary pipeline |
| **Tailwind Config** | `@theme { --color-primary: oklch(...); }` for Tailwind v4 | Tailwind integration |

Each export format is shown in a syntax-highlighted code block with a copy button. A "Download All" button downloads a ZIP containing all three formats.

### 8.7 URL Persistence

The current theme state (seed colors, adjustments) is encoded in the URL query string so that themes can be shared:

```
/docs/theming/custom-themes?primary=oklch(0.58+0.22+260)&secondary=oklch(0.55+0.2+300)&neutral=oklch(0.5+0.02+260)
```

---

## 9. Navigation & Information Architecture

### 9.1 Sidebar (Left)

The primary navigation is a persistent left sidebar.

**Desktop:** Always visible. 280px wide. Collapsible groups for each section (Getting Started, Foundations, Components, Patterns, Theming, Developer Guide). Current page is highlighted with a distinct background color and left border accent. Scroll position is preserved across navigations via View Transitions (the sidebar is a persistent element that morphs between pages).

**Structure:**

```
Getting Started
  Introduction
  Installation
  Quick Start

Foundations
  Colors
  Typography
  Spacing
  Elevation
  Motion
  Radius
  Opacity
  Z-Index
  Breakpoints
  Icons

Components
  ★ Overview
  Button          [Stable]
  Icon            [Stable]
  Input           [Stable]
  Textarea        [Stable]
  Select          [Beta]
  Combobox        [Beta]
  Checkbox        [Stable]
  Radio Group     [Stable]
  Switch          [Stable]
  Slider          [Stable]
  Field           [Stable]
  Tabs            [Stable]
  Accordion       [Stable]
  Menu            [Stable]
  Dialog          [Stable]
  Popover         [Stable]
  Tooltip         [Stable]
  Toast           [Stable]
  Badge           [Stable]
  Avatar          [Stable]
  Card            [Stable]
  Separator       [Stable]
  Skeleton        [Beta]
  Toggle Group    [Beta]
  Tag             [Beta]
  Breadcrumb      [Beta]
  Pagination      [Beta]
  Progress        [Beta]
  Alert           [Stable]

Patterns
  Forms
  Navigation
  Overlays
  Data Display
  Feedback
  Layout

Theming
  Overview
  Tokens
  Dark Mode
  Custom Themes
  CSS Parts
  CSS Layers

Developer Guide
  SSR
  Testing
  Performance
  TypeScript
  Accessibility
  Contributing
```

**Status badges:** Inline badges next to component names: `[Stable]` (green dot), `[Beta]` (amber dot), `[Experimental]` (red dot), `[New]` (blue badge, shown for 30 days after a component is added), `[Updated]` (purple badge, shown for 14 days after a significant update).

**CSS-only implementation:** The sidebar does not require JavaScript for basic functionality. Group collapse/expand uses `<details>` and `<summary>` elements. The current page highlight is set at build time (server-rendered). Scroll position preservation is handled by the browser's native behavior combined with View Transitions.

### 9.2 Table of Contents (Right)

A right sidebar showing the current page's heading structure with scroll spy.

**Desktop:** Visible on pages wider than 1280px (large screens only). 220px wide. Shows `<h2>` and `<h3>` headings.

**Scroll spy:** The current section is highlighted as the user scrolls. Implemented with `IntersectionObserver` in a small inline script (~500 bytes). No framework dependency.

**Behavior:**
- Clicking a heading in the ToC smooth-scrolls to that section.
- The URL hash updates to match the current section (for deep linking).
- On mobile/tablet: the ToC is hidden. Heading anchors are still available via click-to-copy-link icons next to each heading.

### 9.3 Breadcrumbs

A breadcrumb trail below the header on every page except the landing page.

```
Docs > Components > Button
Docs > Foundations > Colors
Docs > Theming > Custom Themes
```

Breadcrumbs are generated automatically from the URL structure. Each segment is a link to the parent page. The last segment (current page) is not a link.

Semantic HTML: `<nav aria-label="Breadcrumb">` with an ordered list (`<ol>`) and `aria-current="page"` on the current page item.

### 9.4 Previous/Next Links

At the bottom of every documentation page, links to the previous and next pages in the sidebar order.

```
← Previous: Spacing              Next: Elevation →
```

Generated automatically from the sidebar navigation order. The first page in the sidebar has no "Previous" link. The last page has no "Next" link.

### 9.5 Mobile Navigation

On viewports below 1024px:

- The sidebar is hidden by default.
- A hamburger button in the header opens the sidebar as a drawer overlay (slides in from the left).
- The drawer uses the Popover API or `<dialog>` for native focus trapping and backdrop.
- Swipe-to-close gesture on the drawer (implemented with touch event listeners, ~300 bytes of JS).
- The ToC (right sidebar) is hidden entirely on mobile. Heading anchors remain accessible via link icons.

### 9.6 Version Switcher

A dropdown in the site header that allows switching between major versions of the documentation.

**Implementation:** Each major version has its own subdomain or path prefix:

```
systema.dev          → Latest (v2)
v1.systema.dev       → v1 documentation
```

The version switcher is a `<select>` element (or a `<sys-select>` if the component is available) that navigates to the equivalent page on the selected version's site. If the page does not exist on the target version, it falls back to the target version's root page.

**When to show:** The version switcher only appears after the second major version is released. For v1, it is not rendered.

### 9.7 Header

The site header is fixed at the top of the viewport.

**Contents (left to right):**

1. Systema logo (links to `/`)
2. Primary nav links: Docs, Components, Playground
3. Search button with "Cmd+K" hint
4. Version switcher (when applicable)
5. Theme toggle (light/dark)
6. GitHub link (icon)

**Mobile header:** Logo, hamburger menu button, search button, theme toggle.

**Theme toggle:** A `<sys-switch>` or a custom toggle button that switches between light and dark mode. Implementation:

```html
<script>
  // Inline script: reads preference, sets attribute, no FOUC
  const theme = localStorage.getItem('theme')
    ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.dataset.theme = theme;
</script>
```

The toggle updates `document.documentElement.dataset.theme` and persists the choice in `localStorage`. This is an inline `<script>` (not a framework component) to avoid FOUC.

---

## 10. Content Collections Schema

### 10.1 Components Collection

```typescript
// src/content/config.ts
import { z, defineCollection } from 'astro:content';

const components = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),                          // Human-readable name: "Button"
    tagName: z.string().startsWith('sys-'),     // Custom element tag: "sys-button"
    description: z.string(),                    // One-line description
    status: z.enum(['stable', 'beta', 'experimental']),
    since: z.string(),                          // Version introduced: "1.0.0"
    package: z.string().default('@systema/components'),
    category: z.enum([
      'foundations',   // button, icon, visually-hidden
      'forms',         // input, textarea, select, combobox, checkbox, radio-group, switch, slider, field
      'navigation',    // tabs, accordion, menu, breadcrumb, pagination
      'overlays',      // dialog, popover, tooltip, toast
      'data-display',  // badge, avatar, card, separator, skeleton, progress, alert
      'composition',   // toggle-group, tag
    ]),
    tags: z.array(z.string()).default([]),       // Searchable tags: ["form", "input", "text"]
    relatedComponents: z.array(z.string()).default([]),  // Slugs: ["icon", "field"]
    figmaUrl: z.string().url().optional(),       // Link to Figma component
    sourceUrl: z.string().optional(),            // Relative path to source file
  }),
});
```

### 10.2 Foundations Collection

```typescript
const foundations = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),                          // "Colors", "Typography", "Spacing"
    description: z.string(),                    // One-line description
    category: z.enum([
      'color', 'typography', 'spacing', 'elevation',
      'motion', 'radius', 'opacity', 'z-index',
      'breakpoints', 'icons',
    ]),
    order: z.number(),                          // Sort order in sidebar (1 = first)
    tokenFile: z.string().optional(),           // Path to DTCG JSON source
  }),
});
```

### 10.3 Patterns Collection

```typescript
const patterns = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),                          // "Form Composition"
    description: z.string(),
    componentsUsed: z.array(z.string()),        // ["sys-field", "sys-input", "sys-button"]
    complexity: z.enum(['basic', 'intermediate', 'advanced']),
    order: z.number(),
  }),
});
```

### 10.4 Blog Collection

```typescript
const blog = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    date: z.date(),                             // Publication date
    updatedDate: z.date().optional(),           // Last update date
    author: z.object({
      name: z.string(),
      avatar: z.string().optional(),            // Path to avatar image
      url: z.string().url().optional(),         // Author's website/social
    }),
    tags: z.array(z.string()).default([]),
    excerpt: z.string().max(300),               // Used in listing and OG description
    heroImage: z.string().optional(),           // Path to hero image
    draft: z.boolean().default(false),          // Draft posts excluded from build
  }),
});
```

### 10.5 Releases Collection

```typescript
const releases = defineCollection({
  type: 'content',
  schema: z.object({
    version: z.string(),                        // "1.2.0"
    date: z.date(),
    title: z.string(),                          // "Combobox, Breadcrumb, and Performance Improvements"
    highlights: z.array(z.string()),            // Bullet points for the release listing
    breaking: z.boolean().default(false),       // Whether this release has breaking changes
  }),
});
```

### 10.6 API Reference (Auto-Generated)

API reference pages are **not** a content collection. They are generated at build time from the CEM using dynamic routes:

```typescript
// src/pages/api/[component].astro
---
import { readCEM } from '../../lib/cem-reader';

export async function getStaticPaths() {
  const cem = await readCEM();
  return cem.modules
    .flatMap(m => m.declarations ?? [])
    .filter(d => d.kind === 'class' && d.customElement)
    .map(d => ({
      params: { component: d.tagName.replace('sys-', '') },
      props: { declaration: d },
    }));
}

const { declaration } = Astro.props;
---

<!-- Renders API tables from declaration -->
```

This ensures the API reference is always exactly in sync with the component source.

---

## 11. Performance Strategy

### 11.1 Zero JS by Default

The fundamental performance principle: documentation pages ship zero JavaScript by default. Every byte of JS on a documentation page must be explicitly opted into via Astro's hydration directives.

### 11.2 Hydration Strategy by Page Type

| Page Type | JS Strategy | Rationale |
|-----------|------------|-----------|
| **Docs pages** (guides, foundations text, patterns text) | Zero JS. Static HTML. | Prose content has no interactivity. Shiki highlights code at build time. |
| **Component previews** (live examples on component pages) | `client:visible`. Hydrate when scrolled into view. | Components below the fold should not block initial load. DSD provides the visual preview before JS loads. |
| **Interactive controls panel** | `client:visible`. Hydrate when scrolled into view. | The controls panel is always below the hero preview. |
| **Search (Cmd+K)** | `client:idle`. Hydrate after the page is interactive. | Search is not needed immediately. Loading it during idle time ensures it is ready when the user presses Cmd+K. |
| **Playground** (`/playground`) | `client:load`. Immediate hydration. | The playground IS the interactive content. There is nothing useful to show without JS. |
| **Theming configurator** | `client:load`. Immediate hydration. | Same rationale as playground. |
| **Theme toggle** | Inline `<script>` (~200 bytes). No framework. | Must execute before first paint to prevent FOUC. Framework loading is too slow. |
| **Sidebar collapse/expand** | CSS-only (`<details>`/`<summary>`). Zero JS. | Native HTML elements handle this without JavaScript. |
| **ToC scroll spy** | Inline `<script>` (~500 bytes). No framework. | `IntersectionObserver` is a browser API. No framework needed. |
| **Copy buttons on code blocks** | Inline `<script>` (~300 bytes). No framework. | `navigator.clipboard.writeText()` is a browser API. |
| **Mobile sidebar drawer** | Inline `<script>` (~300 bytes) for Popover API trigger. | Popover API handles focus trapping and backdrop natively. |

### 11.3 Speculation Rules

The Speculation Rules API is injected on every page as a progressive enhancement:

```html
<script type="speculationrules">
{
  "prerender": [
    {
      "where": { "and": [
        { "href_matches": "/docs/*" },
        { "not": { "selector_matches": "[data-no-prerender]" } }
      ]},
      "eagerness": "moderate"
    }
  ],
  "prefetch": [
    {
      "where": { "href_matches": "/*" },
      "eagerness": "conservative"
    }
  ]
}
</script>
```

**Moderate prerendering** for docs pages: when the user hovers over a sidebar link for 200ms, the browser prerenders the target page. The subsequent navigation is instant.

**Conservative prefetching** for all other links: when the user presses mousedown on a link, the browser prefetches the HTML. By the time the click event fires and the browser navigates, the HTML is already cached.

**Exclusions:** External links, playground links (too heavy to prerender), and links marked with `data-no-prerender` are excluded from speculation rules.

### 11.4 View Transitions

Astro's View Transitions via `astro-vtbot` provide smooth morphing between pages:

- **Sidebar:** Morphs in place (persistent). No re-render, no scroll jump.
- **Header:** Morphs in place (persistent).
- **Page content:** Cross-fades (old content fades out, new content fades in).
- **Breadcrumbs:** Morph transition.

View Transitions are a progressive enhancement. Browsers that do not support the View Transitions API receive standard full-page navigation.

### 11.5 Performance Targets

| Metric | Target | Measurement |
|--------|--------|-------------|
| Largest Contentful Paint (LCP) | < 1.2s | Lighthouse CI on every PR |
| Interaction to Next Paint (INP) | < 100ms | Lighthouse CI on every PR |
| Cumulative Layout Shift (CLS) | 0 | Lighthouse CI on every PR |
| First Contentful Paint (FCP) | < 0.8s | Lighthouse CI on every PR |
| Total Blocking Time (TBT) | < 50ms | Lighthouse CI on every PR |
| Lighthouse Performance score | 100 | CI gate (fails build if < 100) |
| Lighthouse Accessibility score | 100 | CI gate |
| Lighthouse Best Practices score | 100 | CI gate |
| Lighthouse SEO score | 100 | CI gate |

### 11.6 Asset Optimization

- **CSS:** Minified via Lightning CSS at build time. Inlined in `<style>` for critical CSS, external with `<link>` for non-critical CSS.
- **JavaScript:** Tree-shaken, minified, and code-split by Astro's Vite-based build pipeline. Each island's JS is a separate chunk.
- **Fonts:** Preloaded primary font. `font-display: optional` prevents layout shift.
- **Images:** AVIF/WebP, responsive srcset, lazy-loaded below the fold.
- **HTML:** Minified at build time (Astro config).

---

## 12. SEO & Meta

### 12.1 Structured Data (JSON-LD)

Every page includes JSON-LD structured data. The schema type depends on the page:

**Documentation pages:**

```json
{
  "@context": "https://schema.org",
  "@type": "TechArticle",
  "headline": "Button — Systema",
  "description": "A button component for triggering actions.",
  "datePublished": "2025-06-01",
  "dateModified": "2025-08-15",
  "author": {
    "@type": "Organization",
    "name": "Systema"
  },
  "publisher": {
    "@type": "Organization",
    "name": "Systema",
    "url": "https://systema.dev"
  },
  "mainEntityOfPage": "https://systema.dev/docs/components/button"
}
```

**Blog posts:** `BlogPosting` schema with author, date, and image.

**Landing page:** `SoftwareApplication` schema with the project's description, license, and repository URL.

### 12.2 Open Graph Tags

Every page includes Open Graph meta tags:

```html
<meta property="og:title" content="Button — Systema">
<meta property="og:description" content="A button component for triggering actions.">
<meta property="og:type" content="article">
<meta property="og:url" content="https://systema.dev/docs/components/button">
<meta property="og:image" content="https://systema.dev/og/docs/components/button.png">
<meta property="og:site_name" content="Systema">
```

### 12.3 Open Graph Image Generation

OG images are auto-generated at build time for every page. Each image shows:

- The Systema logo in the top-left.
- The page title in large text.
- The page category (e.g., "Components", "Foundations") as a subtitle.
- For component pages: a rendered preview of the component (screenshot captured at build time via Playwright).
- A dark background using the Systema color palette.

**Implementation:** An Astro endpoint at `/og/[...path].png` uses `@vercel/og` or `satori` to generate PNG images from a React-like JSX template at build time. The images are generated once during the build and served as static assets.

```typescript
// src/pages/og/[...path].png.ts
import { getOgImage } from '../../lib/og-image';

export async function getStaticPaths() {
  // Generate paths for every page in the site
}

export async function GET({ params }) {
  const image = await getOgImage(params.path);
  return new Response(image, {
    headers: { 'Content-Type': 'image/png' },
  });
}
```

### 12.4 Twitter Cards

```html
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Button — Systema">
<meta name="twitter:description" content="A button component for triggering actions.">
<meta name="twitter:image" content="https://systema.dev/og/docs/components/button.png">
```

### 12.5 Canonical URLs

Every page includes a canonical URL:

```html
<link rel="canonical" href="https://systema.dev/docs/components/button">
```

Trailing-slash variants and www variants redirect to the canonical form via Cloudflare redirect rules.

### 12.6 Sitemap

Astro's `@astrojs/sitemap` integration generates `sitemap.xml` at build time. All public pages are included. The playground's shared state pages (`/playground/[shared-id]`) are excluded (they are infinite and user-generated).

```xml
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://systema.dev/</loc>
    <lastmod>2025-08-15</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://systema.dev/docs/components/button</loc>
    <lastmod>2025-08-15</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
  <!-- ... all pages ... -->
</urlset>
```

### 12.7 robots.txt

```
User-agent: *
Allow: /
Disallow: /playground/
Sitemap: https://systema.dev/sitemap.xml
```

The `/playground/` path is excluded because shared playground URLs are infinite, user-generated content that should not be indexed.

### 12.8 RSS Feed

An RSS feed at `/rss.xml` combines blog posts and release notes. Generated at build time.

```xml
<rss version="2.0">
  <channel>
    <title>Systema Blog & Releases</title>
    <link>https://systema.dev</link>
    <description>Updates from the Systema design system.</description>
    <item>
      <title>Systema 1.2.0: Combobox, Breadcrumb, and Performance</title>
      <link>https://systema.dev/releases/1.2.0</link>
      <pubDate>Fri, 15 Aug 2025 00:00:00 GMT</pubDate>
    </item>
    <!-- ... -->
  </channel>
</rss>
```

---

## 13. Accessibility of the Docs Site Itself

The Systema docs site is a demonstration of the design system's accessibility capabilities. If the docs site is not accessible, the design system's accessibility claims are undermined. This section defines the accessibility requirements for the site itself.

### 13.1 WCAG 2.2 AA Compliance

The site meets WCAG 2.2 Level AA for all success criteria. This is verified via:

- Automated testing: axe-core runs on every page in CI (via Lighthouse CI and `@axe-core/playwright`).
- Manual testing: Screen reader testing with VoiceOver (macOS) and NVDA (Windows) before every major release.
- Keyboard audit: Every feature is tested for keyboard-only access before launch.

### 13.2 Skip Navigation

The first focusable element on every page is a "Skip to main content" link:

```html
<a href="#main-content" class="skip-link">Skip to main content</a>
```

```css
.skip-link {
  position: absolute;
  top: -100%;
  left: 0;
  z-index: 9999;
  padding: var(--sys-spacing-sm) var(--sys-spacing-md);
  background: var(--sys-color-surface);
  color: var(--sys-color-on-surface);
}

.skip-link:focus {
  top: 0;
}
```

### 13.3 Landmark Regions

Every page uses semantic HTML landmark elements:

```html
<body>
  <a href="#main-content" class="skip-link">Skip to main content</a>
  <header role="banner">
    <!-- Site header: logo, nav, search, theme toggle -->
  </header>
  <nav aria-label="Primary">
    <!-- Left sidebar navigation -->
  </nav>
  <main id="main-content">
    <nav aria-label="Breadcrumb">
      <!-- Breadcrumbs -->
    </nav>
    <article>
      <!-- Page content -->
    </article>
    <nav aria-label="Pagination">
      <!-- Previous/Next links -->
    </nav>
  </main>
  <aside aria-label="Table of contents">
    <!-- Right sidebar ToC -->
  </aside>
  <footer role="contentinfo">
    <!-- Site footer -->
  </footer>
</body>
```

### 13.4 Focus Management on Route Transitions

When the user navigates between pages (via View Transitions or standard navigation):

1. Focus moves to the `<main>` element (or the `<h1>` within it).
2. The document title updates (announced by screen readers).
3. A `role="status"` live region announces "Navigated to [page title]" for screen readers that do not announce title changes.

Implementation (inline script, ~300 bytes):

```javascript
document.addEventListener('astro:page-load', () => {
  const main = document.getElementById('main-content');
  if (main) {
    main.setAttribute('tabindex', '-1');
    main.focus({ preventScroll: true });
    main.removeAttribute('tabindex');
  }
});
```

### 13.5 Reduced Motion

All animations on the docs site respect `prefers-reduced-motion`:

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

This applies to:
- View Transitions (cross-page morphing and fading).
- Scroll-driven reveal animations on the landing page.
- Component demo animations.
- Loading spinners (reduced to a static indicator).

### 13.6 Color Contrast

All text on the docs site meets APCA contrast requirements:

| Text Type | Minimum APCA Lc | Equivalent Approx. WCAG Ratio |
|-----------|-----------------|-------------------------------|
| Body text (16px) | Lc 60+ | ~4.5:1 |
| Large text (24px+) | Lc 45+ | ~3:1 |
| Non-text UI (icons, borders) | Lc 30+ | ~3:1 |

Contrast is verified algorithmically: the OKLCH color system guarantees contrast ratios between any foreground/background pairing in the token palette. The docs site uses these tokens exclusively.

### 13.7 Screen Reader Testing Protocol

Before every major release, the following screen reader tests are performed:

| Screen Reader | Browser | Platform | Tester |
|--------------|---------|----------|--------|
| VoiceOver | Safari | macOS | Manual |
| VoiceOver | Safari | iOS | Manual |
| NVDA | Firefox | Windows | Manual |
| NVDA | Chrome | Windows | Manual |

Test scenarios:
1. Navigate the sidebar, open a component page, read the content.
2. Use the search (Cmd+K) to find a component, navigate to it.
3. Interact with a live component preview (activate a button, toggle a switch).
4. Use the interactive controls panel to modify a component.
5. Navigate the playground page, edit code, hear the preview update.

### 13.8 Keyboard Navigation

Every feature on the site is accessible without a mouse:

| Feature | Keyboard Interaction |
|---------|---------------------|
| Sidebar navigation | Tab to focus, Enter to navigate, Arrow keys within groups |
| Sidebar collapse/expand | Enter or Space on `<summary>` elements |
| Search (Cmd+K) | Cmd+K to open, type to search, Arrow keys to navigate results, Enter to select, Escape to close |
| Theme toggle | Tab to focus, Enter or Space to toggle |
| Code block copy button | Tab to focus, Enter to copy |
| View Code toggle | Tab to focus, Enter to expand/collapse |
| Interactive controls | Tab between controls, standard form control keyboard interactions |
| Playground editor | Standard Monaco keyboard shortcuts |
| Mobile drawer | Escape to close (handled by Popover API) |
| Table of Contents | Tab to focus links, Enter to navigate |

---

## 14. Build & Deploy Pipeline

### 14.1 Build Process

```
Source Files
    │
    ├── Content Collections (Markdoc + MDX)
    │       │
    │       └── Zod validation at build time
    │
    ├── CEM (custom-elements.json)
    │       │
    │       └── API reference page generation
    │
    ├── Astro Build
    │       │
    │       ├── Static HTML generation (all pages)
    │       ├── Shiki syntax highlighting (build-time)
    │       ├── Image optimization (Sharp → AVIF/WebP)
    │       ├── OG image generation (Satori → PNG)
    │       ├── CSS minification (Lightning CSS)
    │       ├── JS tree-shaking and code splitting (Vite)
    │       └── Font subsetting (optional)
    │
    ├── Pagefind Indexing
    │       │
    │       └── Build-time HTML indexing → static search index
    │
    ├── Sitemap Generation
    │       │
    │       └── sitemap.xml from all routes
    │
    └── Output: dist/
            │
            ├── *.html (static pages)
            ├── _astro/ (hashed assets: JS, CSS, images)
            ├── pagefind/ (search index)
            ├── fonts/ (WOFF2)
            ├── og/ (generated OG images)
            ├── sitemap.xml
            ├── robots.txt
            └── rss.xml
```

### 14.2 CI Pipeline (GitHub Actions)

```yaml
name: Docs Site CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm

      - run: pnpm install --frozen-lockfile

      # Generate CEM from component source
      - run: pnpm run cem:build

      # Build the Astro site
      - run: pnpm run docs:build

      # Run Pagefind indexing
      - run: pnpm run docs:index

      # Lighthouse CI (performance gate)
      - name: Lighthouse CI
        uses: treosh/lighthouse-ci-action@v12
        with:
          configPath: ./lighthouserc.json
          uploadArtifacts: true

      # Accessibility audit
      - name: axe-core audit
        run: pnpm run docs:a11y-audit

      # Link checker
      - name: Check links
        run: pnpm run docs:check-links

  deploy-preview:
    if: github.event_name == 'pull_request'
    needs: build
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to Cloudflare Pages (Preview)
        uses: cloudflare/wrangler-action@v3
        with:
          command: pages deploy dist/ --project-name=systema-docs --branch=${{ github.head_ref }}

  deploy-production:
    if: github.ref == 'refs/heads/main'
    needs: build
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to Cloudflare Pages (Production)
        uses: cloudflare/wrangler-action@v3
        with:
          command: pages deploy dist/ --project-name=systema-docs --branch=main
```

### 14.3 Lighthouse CI Configuration

```json
{
  "ci": {
    "collect": {
      "url": [
        "http://localhost:4321/",
        "http://localhost:4321/docs",
        "http://localhost:4321/docs/components/button",
        "http://localhost:4321/docs/foundations/colors",
        "http://localhost:4321/playground"
      ],
      "startServerCommand": "pnpm run docs:preview",
      "numberOfRuns": 3
    },
    "assert": {
      "assertions": {
        "categories:performance": ["error", { "minScore": 1 }],
        "categories:accessibility": ["error", { "minScore": 1 }],
        "categories:best-practices": ["error", { "minScore": 1 }],
        "categories:seo": ["error", { "minScore": 1 }]
      }
    }
  }
}
```

### 14.4 Preview Deployments

Every pull request that touches the docs site receives a unique preview deployment URL via Cloudflare Pages:

```
https://<branch-name>.systema-docs.pages.dev
```

The preview URL is posted as a comment on the PR by a GitHub Actions step. Reviewers can verify content changes, layout, and visual rendering before merging.

### 14.5 Cache Strategy

**Cloudflare Pages `_headers` file:**

```
# Immutable assets (hashed filenames)
/_astro/*
  Cache-Control: public, max-age=31536000, immutable

# Fonts (hashed or versioned)
/fonts/*
  Cache-Control: public, max-age=31536000, immutable

# OG images (regenerated on build)
/og/*
  Cache-Control: public, max-age=86400

# Search index (regenerated on build)
/pagefind/*
  Cache-Control: public, max-age=3600

# HTML pages (short TTL, revalidate on deploy)
/*
  Cache-Control: public, max-age=0, must-revalidate
```

**Rationale:**

- **Immutable assets** (`/_astro/*`): Astro generates content-hashed filenames for all JS, CSS, and image assets. These filenames change when the content changes. They can be cached indefinitely because a new filename means new content.
- **HTML pages** (`/*`): Short TTL (must-revalidate) ensures users always get the latest content after a deployment. Cloudflare's edge cache serves stale content while revalidating, so the user sees the previous version instantly while the new version is fetched.
- **Search index** (`/pagefind/*`): 1-hour TTL. Search index updates are less critical than page content updates.

### 14.6 Security Headers

```
/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  X-XSS-Protection: 0
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://plausible.io https://esm.sh; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; connect-src 'self' https://plausible.io https://esm.sh; font-src 'self'; frame-src https://stackblitz.com
```

**Notes:**
- `unsafe-inline` for scripts is required for the theme toggle inline script and Astro's View Transitions inline scripts. A hash-based CSP (`'sha256-...'`) is preferred and should replace `unsafe-inline` once all inline scripts are enumerated.
- `unsafe-inline` for styles is required for Shiki's inline syntax highlighting styles and Astro's scoped component styles.
- `frame-src https://stackblitz.com` allows "Open in StackBlitz" to work.
- `connect-src https://esm.sh` allows the playground to import modules from the CDN.

### 14.7 Monitoring

- **Lighthouse CI** runs on every PR and blocks merges if scores drop below 100.
- **Cloudflare Web Analytics** (built into Cloudflare Pages) provides Core Web Vitals data from real users.
- **Plausible** provides page view analytics.
- **Broken link checker** runs in CI and catches dead links before deployment.
- **axe-core audit** runs in CI and catches accessibility regressions.

---

## Appendix A: File Structure of the Docs Site

```
apps/docs/
├── astro.config.mjs            # Astro + Starlight + Lit configuration
├── package.json
├── tsconfig.json
├── lighthouserc.json           # Lighthouse CI configuration
├── public/
│   ├── fonts/
│   │   ├── inter-variable.woff2
│   │   └── jetbrains-mono-variable.woff2
│   ├── robots.txt
│   └── _headers                # Cloudflare Pages headers
├── src/
│   ├── content/
│   │   ├── config.ts           # Content Collections schemas (Zod)
│   │   ├── components/         # Component doc pages (Markdoc)
│   │   │   ├── button.mdoc
│   │   │   ├── input.mdoc
│   │   │   └── ...
│   │   ├── foundations/         # Foundation pages (Markdoc)
│   │   │   ├── colors.mdoc
│   │   │   ├── typography.mdoc
│   │   │   └── ...
│   │   ├── patterns/           # Pattern pages (Markdoc)
│   │   │   ├── forms.mdoc
│   │   │   └── ...
│   │   ├── theming/            # Theming pages (Markdoc)
│   │   ├── developer/          # Developer guide pages (Markdoc)
│   │   ├── blog/               # Blog posts (Markdoc)
│   │   └── releases/           # Release notes (Markdoc)
│   ├── pages/
│   │   ├── index.astro         # Landing page (MDX or Astro)
│   │   ├── playground.astro    # Playground page (MDX)
│   │   ├── api/
│   │   │   ├── index.astro     # API overview
│   │   │   └── [component].astro  # Auto-generated from CEM
│   │   ├── og/
│   │   │   └── [...path].png.ts   # OG image generation
│   │   ├── rss.xml.ts          # RSS feed generation
│   │   └── 404.astro           # Custom 404 page
│   ├── layouts/
│   │   ├── DocsLayout.astro    # Standard docs page layout
│   │   ├── ComponentPageLayout.astro  # Component page layout
│   │   ├── BlogLayout.astro    # Blog post layout
│   │   └── PlaygroundLayout.astro     # Playground layout
│   ├── components/             # Astro components for the site
│   │   ├── ComponentPreview.astro     # Live component preview container
│   │   ├── CodeBlock.astro            # Enhanced code block with copy button
│   │   ├── TokenTable.astro           # Token visualization table
│   │   ├── ExampleGallery.astro       # Example gallery with code toggles
│   │   ├── InstallTabs.astro          # Package manager tab switcher
│   │   ├── FrameworkTabs.astro        # Framework code tab switcher
│   │   ├── ApiTable.astro             # CEM-generated API table
│   │   └── OgImage.tsx                # OG image template (Satori)
│   ├── web-components/         # Docs-site-specific Web Components
│   │   ├── sys-command-palette.ts     # Search command palette
│   │   ├── sys-component-controls.ts  # Interactive prop controls
│   │   ├── sys-theme-configurator.ts  # Theme builder widget
│   │   └── sys-playground.ts          # Playground editor + preview
│   ├── lib/
│   │   ├── cem-reader.ts       # CEM JSON parser and query functions
│   │   ├── og-image.ts         # OG image generation logic
│   │   └── color-engine.ts     # Browser-compatible OKLCH palette generator
│   └── styles/
│       ├── global.css          # Global styles, @layer imports, font-face
│       ├── starlight-overrides.css  # Starlight theme overrides
│       └── landing.css         # Landing page styles
└── scripts/
    ├── generate-api-pages.ts   # CEM → API page generator
    └── check-links.ts          # Broken link checker
```

## Appendix B: Technology Decision Summary

| Decision | Choice | Runner-Up | Why the Choice Wins |
|----------|--------|-----------|-------------------|
| Framework | Astro 6 + Starlight | Next.js | Zero JS by default. Islands architecture. First-class Lit support. |
| Content format | Markdoc (primary) + MDX (interactive) | MDX everywhere | Markdoc is zero-runtime. MDX only where interactivity demands it. |
| Search | Pagefind | Algolia DocSearch | Self-hosted, no third-party dependency, build-time indexed, privacy-first. |
| Syntax highlighting | Shiki + Twoslash | Prism | Build-time rendering, zero client JS, TypeScript-aware annotations. |
| Navigation | View Transitions | Client-side router (SPA) | Zero JS, native browser API, graceful degradation. |
| Preloading | Speculation Rules | `<link rel="prefetch">` | Prerendering (not just prefetching), eagerness control, browser-managed resource limits. |
| Hosting | Cloudflare Pages | Vercel | Larger edge network, generous free tier, no bandwidth limits, native Workers. |
| Analytics | Plausible | Google Analytics | Privacy-first, no cookie banner, 1 KB script, open-source. |
| Code editor | Monaco | CodeMirror | Richer language services for multi-language playground. |
| Complex sandboxes | StackBlitz | CodeSandbox | WebContainers (in-browser Node.js), faster cold start, better WC support. |
| Images | Astro `<Image>` (AVIF/WebP) | Manual optimization | Automatic format negotiation, srcset, lazy loading, CLS prevention. |
| Fonts | Variable WOFF2 + `font-display: optional` | `font-display: swap` | Zero layout shift, system font fallback is acceptable for docs. |
