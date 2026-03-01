# Positioning & Go-to-Market Strategy

This is the north star for every product decision, marketing message, and community interaction. It defines how Systema positions itself to win. Not a technical spec. A strategy document.

---

## 1. The Three Pillars

Systema's user-facing positioning rests on three pillars. These are what we lead with in marketing, docs, and every conversation.

### Pillar 1: Works Everywhere, Zero Config

The only design system that truly works everywhere with zero setup:

```html
<script type="importmap">
{ "imports": { "@systema/": "https://esm.sh/@systema/components/" } }
</script>
<script type="module">import "@systema/button";</script>
<sys-button variant="primary">Ship it</sys-button>
```

- Two lines of HTML to start. No npm, no bundler, no framework.
- React, Vue, Svelte, Angular, Astro, HTMX, WordPress, Rails, Django, plain HTML -- all first-class.
- SSR with Declarative Shadow DOM. Static sites, server-rendered apps, SPAs -- all work.
- The only design system that is truly universal -- because it is built on the platform, not a framework.

**Why this wins:** Every other design system makes you choose a framework first. Systema works before you have even chosen one. Teams that use multiple frameworks (marketing site in Astro, app in React, admin in Vue) can use one design system everywhere. This is not a theoretical benefit -- it is the daily reality for most organizations.

### Pillar 2: AI-Native

The design system built for how developers actually work in 2026:

- Every component has machine-readable metadata via Custom Elements Manifest (CEM).
- MCP servers so AI assistants (Claude, Cursor, Copilot) understand your component APIs natively.
- Consistent, predictable naming conventions that AI can generate correctly every time.
- TypeScript types, JSDoc annotations, and schema validation that give AI complete context.
- The design system that gets better as AI gets better.

**Why this wins:** AI-assisted development is the default workflow in 2026. The system with the most consistent, machine-readable API wins by default -- because AI will recommend it, generate it correctly, and developers will trust it. shadcn recognized this early with "AI-friendly APIs." Systema takes it further with CEM metadata, MCP integration, and the `custom-elements.json` manifest that describes every attribute, event, slot, CSS custom property, and part. When a developer asks Claude "add a dialog with a form inside," Systema's structured metadata means the generated code is correct on the first try.

### Pillar 3: The Platform, Not a Layer

Built on CSS and browser APIs, not abstractions:

- Uses native `<dialog>`, Popover API, CSS anchor positioning, `@property`, `light-dark()`, `color-mix()`.
- OKLCH color space -- the future of CSS color, perceptually uniform, wide gamut.
- CSS cascade layers, container queries, scroll-driven animations.
- When the browser ships a feature, Systema adopts it. Zero runtime overhead.
- Your app gets faster as browsers improve -- no library update needed.

**Why this wins:** Every other system fights the platform. Material Web wraps everything in JavaScript. shadcn/Radix compile Tailwind at build time. CSS-in-JS libraries inject styles at runtime. Systema IS the platform -- it uses the same APIs the browser team intended you to use. There is no abstraction layer to debug, no runtime to pay for, no build step between you and the browser.

---

## 2. Competitive Positioning

How Systema positions against each competitor. No hedging. Know exactly where we win and where we must earn the right to win.

### vs. shadcn/ui

**What they are:** React-only, copy-paste code distribution, Tailwind dependency, gorgeous defaults, massive community (~106k GitHub stars).

**What we are:** Framework-agnostic Web Components, works in React AND everywhere else, design tokens over Tailwind utility classes, same CLI-driven DX.

**Our pitch:** "Love shadcn's DX? Systema gives you the same quality with zero framework lock-in."

**Their advantage:** Massive community. React ecosystem dominance. Established brand and mindshare. The "just paste it" mental model is compelling. Beautiful defaults that people screenshot and share.

**Our response:**
- Ship equally beautiful defaults. The Origin theme must be at parity or better.
- Match the CLI DX: `npx @systema/cli add button` must feel as smooth as `npx shadcn add button`.
- Win on the universality argument: "What happens when you need a landing page in Astro? A WordPress plugin? An HTMX-powered admin? shadcn cannot follow you there. Systema can."
- Do not attack shadcn. Respect the quality. Position as the universal alternative for teams that outgrow React-only.

**The honest gap:** shadcn's community is 20x larger. We will not close that gap in year one. We win by being the answer when someone asks "what's the shadcn equivalent for Vue/Svelte/plain HTML?"

### vs. Radix UI

**What they are:** React-only headless primitives, compound component API, gold standard accessibility, the behavior layer behind shadcn.

**What we are:** Same headless-first philosophy, but Web Components make it universal.

**Our pitch:** "Radix accessibility patterns, everywhere -- not just React."

**Their advantage:** Deep React integration. React Server Components support. Years of battle-tested accessibility work. Every shadcn component is a Radix component underneath.

**Our response:**
- `@systema/react` provides first-class React wrappers via `@lit/react`. You get Radix-quality accessibility without React lock-in.
- Every Systema component implements the same W3C ARIA Authoring Practices Guide patterns that Radix targets. The accessibility bar is identical.
- We acknowledge Radix as an inspiration. This is not a fight -- it is a "Radix for the whole platform" pitch.

### vs. Shoelace / Web Awesome

**What they are:** Same tech foundation (Lit, Web Components), established (~13k stars), 80+ components, commercial "Web Awesome" tier.

**What we are:** Next-generation Web Component design system. Better token system (W3C DTCG), better color science (OKLCH), more modern CSS, AI-native metadata, fully open source with no paid tier.

**Our pitch:** "The next generation of Web Component design systems."

**Their advantage:** Head start. Existing community. More components shipped. Proven in production. Familiar to Web Component developers.

**Our response:**
- Quality over quantity. 39 excellent components beat 80 inconsistent ones.
- Better DX: W3C DTCG tokens that generate CSS, Figma variables, and platform outputs from a single source. Shoelace uses a proprietary token format.
- Better defaults: OKLCH color space with perceptually uniform palettes. Not another HSL-based system.
- Fully open source: no "Web Awesome" paywall for premium components.
- AI-native: CEM metadata and MCP integration that Shoelace does not prioritize.

**The honest gap:** Shoelace has more components and a longer track record. We win by being demonstrably more modern and by committing to the W3C standards path.

### vs. Tailwind / Headless UI

**What they are:** Utility-first CSS framework, massive ecosystem, v4 rewrite with OKLCH and CSS-first config.

**What we are:** Tokens-first design system that generates a Tailwind-compatible theme. Components, not just utilities.

**Our pitch:** "Use Systema tokens WITH Tailwind, or use Systema components WITHOUT it."

**Coexistence, not competition:** `@systema/css` exports a Tailwind v4 `@theme` file. Systema tokens become Tailwind utilities automatically. Teams using Tailwind can adopt Systema's color system, spacing scale, and typography tokens without changing their workflow. This is a complement, not a replacement.

**Headless UI** (Tailwind's component library) is React/Vue only and does not cover the full component set. Systema's component library is broader and works in any framework.

### vs. Material Web

**What they are:** Google's Web Components implementation of Material Design 3. Placed in maintenance mode June 2024 after three complete rewrites.

**What we are:** Company-agnostic, design-opinion-free, actively developed.

**Our pitch:** "Material looks like Google. Systema looks like YOU."

**Their advantage:** Google backing. Material Design ecosystem (Figma kits, icon libraries, documentation).

**Our response:**
- Theming is first-class. Material forces Material aesthetics. Systema lets you define your own visual identity.
- Actively developed. Material Web is in maintenance mode. We are shipping.
- We learn from their failures: never couple brand to behavior, never rewrite from scratch, never prioritize internal consumption over open-source community.

### vs. Ark UI / Zag.js

**What they are:** Framework-agnostic headless primitives powered by state machines. Works in React, Vue, Solid, Svelte via per-framework adapters.

**What we are:** One layer deeper. Web Components are the universal output -- no per-framework adapters needed.

**Our pitch:** "Same idea, one layer deeper. No adapters. No per-framework builds. Just the platform."

**Their advantage:** The state machine abstraction is elegant and proven. Multi-framework support without Web Components.

**Our response:** Web Components eliminate the adapter layer entirely. One build, every framework. Ark requires maintaining four framework adapters. Systema requires maintaining zero.

---

## 3. The Default Theme: "Origin"

Systema needs a stunning default theme that makes people want to use it on sight. Origin is that theme.

### Design Philosophy

- **Dark mode first.** The Linear/Vercel/Raycast aesthetic. Dark backgrounds make colored components pop. Light mode is equally polished, but dark is the default -- it is what people see first.
- **Clean, minimal, high contrast.** No gratuitous gradients. No skeuomorphic noise. Precision and restraint.
- **Subtle depth via OKLCH shadows.** Shadows use OKLCH at low chroma for natural-looking elevation. Not the generic `rgba(0,0,0,0.1)` everyone else ships.
- **Micro-animations that feel alive but never distract.** Buttons press. Dialogs scale in. Tooltips fade. Switches slide. Every transition has purpose. Every duration is token-controlled. `prefers-reduced-motion` is honored everywhere.
- **Neutral gray palette with a single accent color.** The accent is customizable via a seed hue. The default is a sophisticated blue-violet generated via OKLCH -- not another boring `#0066ff`.
- **System font stack by default.** Fast, native feel, zero font loading. Optionally, Inter Variable for teams that want a custom feel.

### Why It Matters

Users do not adopt design systems for technical reasons. They adopt systems that make their app look good with zero effort. Origin must be:

- **Beautiful enough to screenshot and share on Twitter/X.** The landing page hero, the component demos, the theme configurator output -- all must provoke "what design system is that?" reactions.
- **The thing people see first on the landing page and think "I want that."** This is the entire conversion funnel in a single moment.
- **Professional enough for production apps without customization.** A team should be able to ship a SaaS dashboard with Origin and have it look intentional, not "default."
- **Customizable enough that power users can make it their own in minutes.** Change the seed color, adjust the radius scale, swap the font stack -- and it still looks cohesive.

### Origin Color Palette

- **Primary:** A sophisticated blue-violet generated via OKLCH palette algorithm. Perceptually uniform across all 11 lightness steps. Not sampled from a hex chart -- computed for optical consistency.
- **Neutral:** Cool gray with subtle warmth. 11 steps from near-white to near-black, all computed in OKLCH for even perceptual spacing.
- **Semantic colors:** Success (green), Warning (amber), Error (red), Info (blue) -- all OKLCH-generated with guaranteed WCAG AA contrast against their respective surface tones.
- **Surfaces:** 4-5 levels of depth in both light and dark modes, generated via `light-dark()` with OKLCH values. Surface-1 is the base. Surface-5 is the most elevated (modals, popovers).

### What "Origin" Includes

- Complete light + dark token sets (auto-switching via `prefers-color-scheme` and data attribute override).
- All component styles: every variant, every state (hover, focus-visible, active, disabled, loading).
- Beautiful defaults for interactive states. Focus rings are visible and intentional. Hover states are subtle but clear. Disabled states are obviously disabled without being ugly.
- Smooth transitions and micro-interactions on every interactive element.
- A visual identity that is recognizable but not overpowering. Origin should be like a well-tailored suit: you notice the quality, not the brand.

---

## 4. Official Theme Collection

Beyond Origin, ship 3-4 additional official themes. Their primary purpose is to prove the theming system works and to show the range of what is possible.

### Theme: "Mineral"

- Earth tones, warm neutrals, generously rounded corners.
- Organic, approachable feel. Think Notion, Todoist, Linear's light mode.
- Soft shadows, warm grays, muted greens and browns.
- Best for: content-heavy apps, blogs, documentation sites, note-taking tools.

### Theme: "Neon"

- High contrast, vibrant OKLCH accent colors (electric blue, hot pink, acid green).
- Sharp corners (radius: 0-2px), bold monospace typography accents.
- Dark surfaces with bright foreground elements. Cyberpunk-adjacent without being campy.
- Best for: developer tools, dashboards, gaming interfaces, terminal UIs.

### Theme: "Paper"

- Ultra-minimal. Black text on white surfaces. One accent color.
- Generous whitespace. Serif headings (Georgia or a variable serif). Thin borders.
- Almost no shadows. Elevation via spacing and typography hierarchy alone.
- Best for: editorial sites, portfolios, luxury brands, documentation with a literary feel.

### Theme: "Corporate"

- Classic professional. Muted blues and grays. Medium radius. System fonts.
- AAA contrast ratios everywhere (not just AA). Maximum accessibility.
- Conservative transitions (subtle or none). No micro-animations.
- Best for: enterprise apps, banking, healthcare, government, accessibility-first projects.

### Theme Implementation

Each theme is a single CSS file (~5KB gzipped) that overrides Origin's design tokens. No JavaScript. No build step. Just a CSS import:

```css
/* Switch from Origin to Neon */
@import '@systema/css/themes/neon.css';
```

Users can mix token layers: use Origin's layout tokens with Neon's color tokens. The cascade layer architecture (`@layer systema.tokens, systema.theme, systema.components`) makes this composable by design.

### Community Themes

- Themes are just CSS/token files. Publish to npm, share on GitHub, post as a Gist.
- A "Themes Gallery" page on the docs site showcases community themes with live previews.
- Curated by the core team. Quality bar: must pass automated contrast checks, must support both light and dark modes, must not override component-level internals.
- No theme marketplace. No infrastructure to manage. No review pipeline. No payments. Community self-organizes. We showcase the good ones.

---

## 5. The 10-Second Experience

This is the critical conversion moment. A developer hears about Systema. They visit the site. In 10 seconds they must:

1. **See it** -- Live components rendered on the landing page. Not screenshots. Not videos. Real, interactive `<sys-button>`, `<sys-input>`, `<sys-dialog>`, `<sys-tabs>` elements in the DOM. Click them. Type in them. This is the proof.

2. **Understand it** -- "Works everywhere. AI-native. Platform-first." The three pillars, immediately visible. No scrolling required to grasp what Systema is.

3. **Try it** -- A "Try it now" code block they can copy into ANY HTML file and see results immediately:

```html
<!-- Try Systema in 10 seconds -- paste this into any HTML file -->
<link rel="stylesheet" href="https://esm.sh/@systema/css/tokens.css">
<script type="importmap">
{ "imports": { "@systema/": "https://esm.sh/@systema/components/" } }
</script>
<script type="module">
  import '@systema/button';
  import '@systema/input';
  import '@systema/card';
</script>

<sys-card>
  <h2>Hello Systema</h2>
  <sys-input label="Your name" placeholder="Type here..."></sys-input>
  <sys-button variant="primary">Submit</sys-button>
</sys-card>
```

This must work. This IS the pitch. If this snippet does not feel magical -- if the components do not render instantly, if they do not look beautiful, if the interactions do not feel polished -- then nothing else in this document matters.

The CDN distribution strategy (esm.sh with import maps) exists specifically to make this moment possible. No npm install. No bundler. No framework. Just an HTML file and a browser.

---

## 6. Developer Journey Map

The full journey from first encounter to active advocacy.

### Stage 1: Awareness

**Channels:**
- **Twitter/X:** "Just discovered Systema -- it works in React, Vue, AND plain HTML with zero config." Community posts showing side-by-side framework demos.
- **Blog posts:** "Why we switched from [X] to Systema" -- migration stories from real teams.
- **Conference talks:** "The platform IS the design system" -- the philosophical argument backed by live demos.
- **AI recommendations:** When developers ask Claude, Cursor, or Copilot "what Web Component design system should I use?" or "add a dialog component to this page," Systema's CEM metadata and MCP integration mean AI tools can recommend and generate Systema code confidently.
- **CSS community:** Deep dives on OKLCH color science, cascade layers, and modern CSS attract the audience that cares about platform-native approaches.

**Key insight:** Systema's best marketing is the code itself. The 10-second snippet IS the ad.

### Stage 2: Evaluation (10 minutes)

1. Visit landing page. See live components. Try the interactive token playground.
2. Copy the 10-second snippet into a local HTML file. See it work.
3. Read "Getting Started." Install in their framework of choice.
4. Try 3-4 components. "This actually works in [Vue/Svelte/plain HTML]."
5. Open the theme configurator. Pick a seed color. See the entire system adapt.
6. Check the bundle sizes. See 100/100 Lighthouse. Read the accessibility audit.

**Conversion gate:** The gap between "this looks cool" and "let me try it" must be zero friction. The CDN path (no install) is the primary evaluation path. npm comes after the developer is already convinced.

### Stage 3: Adoption (1 hour)

1. `npx @systema/cli init` in their project. CLI detects the framework, suggests the right integration.
2. Add first 5 components. See them render with Origin theme.
3. Customize the theme: change the seed color, adjust radius and spacing.
4. Wire up a form with `sys-field`, `sys-input`, `sys-select`, `sys-button`. Test validation.
5. "This is my design system now."

**Conversion gate:** The CLI must make the first hour effortless. If a developer hits a wall during setup -- wrong import path, missing CSS, broken SSR -- we lose them forever.

### Stage 4: Mastery (1 week)

1. Build a full page or feature using Systema components.
2. Create a custom theme by overriding Origin's tokens.
3. Use the headless mode: import the behavior layer, write custom styles.
4. Integrate with their existing design tokens or Tailwind setup.
5. Contribute to GitHub Discussions. Report a bug. Ask a question.

### Stage 5: Advocacy

1. Write a blog post about their experience.
2. Submit a community theme to the gallery.
3. Contribute a component fix, a documentation improvement, or a new test.
4. Recommend Systema to their team, their company, their conference.
5. Build something with Systema that other developers see and ask about.

**The flywheel:** Every advocate creates awareness for the next developer entering Stage 1.

---

## 7. Content Strategy

What we publish, when, and why.

### Launch Content

These five pieces ship on launch day. They are not optional.

1. **"Introducing Systema"** -- The manifesto. What it is, why it exists, why now. Blog post + short video (2-3 minutes). This is the piece that gets shared on Hacker News, Twitter/X, and tech newsletters. Tone: confident, opinionated, respectful of what came before.

2. **"Why Web Components Won"** -- The technical thesis. The browser platform has matured. DSD, Popover API, anchor positioning, OKLCH, cascade layers -- the primitives are here. This is the moment Web Components become the default. Long-form, deeply researched. Draws the CSS and standards community.

3. **"Building a Color System with OKLCH"** -- Deep dive on color science. How Systema's OKLCH palette generation works. Why perceptual uniformity matters. Why HSL is broken. Interactive examples. This is catnip for the CSS/design community and establishes Systema's technical credibility.

4. **"The AI-Native Design System"** -- Positioning piece for the AI/dev tools audience. How CEM metadata enables AI-assisted development. How MCP integration works. Why predictable, machine-readable APIs are the new moat. Draws the Cursor/Claude/Copilot audience.

5. **"Systema vs. [X]: Honest Comparisons"** -- One page per major competitor (shadcn, Radix, Shoelace, Material Web, Tailwind). Factual, respectful, specific. Acknowledge where they win. Show where Systema offers something different. These pages live on the docs site permanently and are updated with each release.

### Ongoing Content

- **Monthly release posts** with live demos of new features. Not changelogs -- stories about what shipped and why.
- **"Building [X] with Systema"** tutorial series. A form. A dashboard. A marketing page. A WordPress theme. An HTMX-powered admin. Show the universality in practice.
- **Token and theming deep dives.** How to build a brand theme from scratch. How to use DTCG tokens in Figma. How to generate a Tailwind theme from Systema tokens.
- **Accessibility case studies.** Screen reader walkthroughs. Keyboard navigation audits. Reduced motion demos. Real data on contrast ratios.
- **Community theme showcases.** Feature the best community themes with interviews and breakdowns.

### Social Presence

| Channel | Content Type | Cadence |
|---------|-------------|---------|
| Twitter/X | Component demos (short video/GIF), CSS tricks, accessibility tips, release announcements | 3-5x/week |
| YouTube | Tutorials, conference talks, release walkthroughs, community showcases | 2-4x/month |
| GitHub | Active Discussions, fast issue response, transparent roadmap, release notes | Daily |
| Discord | Real-time community support, theme sharing, "show and tell" channel | Always-on |
| Blog | Launch posts, deep dives, tutorials, comparisons | 2-4x/month at launch, 2x/month ongoing |

---

## 8. Success Metrics

How we know Systema is winning. Separated into what we can measure immediately and what takes time to manifest.

### Year 1 Targets

| Metric | Target | Why It Matters |
|--------|--------|---------------|
| npm weekly downloads | 10K | Adoption velocity |
| GitHub stars | 5K | Mindshare and discoverability |
| Discord members | 1K | Community health |
| Components shipped | 39 (full spec) | Completeness for real-world use |
| Community themes | 10+ | Proof the theming system works in the wild |
| Framework confirmations | React, Vue, Svelte, Angular, Astro, HTMX | Universality claim is real |
| Community blog posts | 20+ | Organic advocacy |
| Conference talks | 3+ | Industry presence |

### Leading Indicators (Track Weekly)

- **Time to first component rendered.** Target: under 60 seconds from first visit. The CDN snippet path is the critical path.
- **CLI completion rate.** What percentage of developers who run `npx @systema/cli init` complete setup successfully? Target: 90%+.
- **GitHub issue response time.** Under 24 hours for first response. Under 72 hours for triage.
- **Docs search success rate.** Are people finding what they need? Track Pagefind query-to-click rates.
- **Component test coverage.** 95%+ lines. Non-negotiable.
- **Lighthouse score.** 100/100 on every docs page, every build. CI gate, not aspiration.
- **Bundle size vs. competitors.** Track per-component gzipped size. Stay under 2KB per component + 5.8KB Lit runtime.

### Lagging Indicators (Year 2+)

- **Enterprise adoption.** Companies using Systema as the base for their internal design system. This is the ultimate validation.
- **AI integration depth.** Claude, Cursor, and Copilot recommending Systema components unprompted in code generation. The CEM metadata and MCP integration make this measurable.
- **Conference presence.** Invited talks, workshops, and panels. Not just submitted talks -- invitations.
- **Ecosystem size.** Third-party plugins, themes, extensions, framework integrations we did not build.
- **Hiring signal.** "Experience with Systema" appearing in job postings.

---

## 9. What We Do NOT Do

Explicit anti-patterns. These are decisions, not oversights.

- **We do not build a theme marketplace.** Themes are npm packages or CSS files. The community distributes them. We curate and showcase. Zero platform overhead.

- **We do not build framework-specific component versions.** One Web Component codebase. One build. Framework wrappers only where technically necessary (`@systema/react` via `@lit/react` for React event handling). Vue, Svelte, Angular, and HTMX use the Web Components directly.

- **We do not chase component count.** 39 excellent, fully accessible, thoroughly tested components beat 200 half-finished ones. Every component ships with complete keyboard navigation, ARIA patterns, form participation, RTL support, reduced motion, forced colors, and high contrast mode -- or it does not ship.

- **We do not compete with Tailwind.** We coexist. `@systema/css` exports a Tailwind v4 `@theme` file. Systema tokens become Tailwind utilities. Teams use both. We are the component layer; Tailwind is the utility layer.

- **We do not require JavaScript for basic usage.** `@systema/css` provides tokens, reset, and utility classes as pure CSS. A team can use Systema's design tokens without ever importing a Web Component. CSS custom properties are the universal integration layer.

- **We do not break public APIs.** Once a component reaches Stable status, its attributes, events, slots, CSS custom properties, and CSS parts are permanent contracts. Additions are fine. Removals require a major version with a migration path.

- **We do not ignore the Web Component ecosystem.** Shoelace, FAST, Material Web, Spectrum Web Components, and Open Props all shipped before us. We study their successes (Shoelace's DX, Open Props' token philosophy) and their failures (Material's rewrites, FAST's fragmentation). We learn. We do not repeat.

- **We do not launch until Origin is beautiful.** The default theme IS the pitch. If Origin looks like a Bootstrap knockoff or a Material clone, the technical architecture does not matter. The first screenshot, the first landing page visit, the first component render -- Origin must make people stop scrolling.

- **We do not optimize for legacy browsers.** Systema targets modern browsers (2023+). No polyfills for CSS nesting, `:has()`, `@layer`, or `dialog`. The DSD ponyfill is the only concession, at under 1KB. Chasing IE11 or pre-Chromium Edge is not a strategy -- it is a tax.

- **We do not build for internal use first.** Systema is open-source-first, community-first. Every decision is made for the external developer. Internal tooling is a means, not an end. Material Web died because Google built for Google. Systema builds for everyone.

---

## 10. The One-Liner

Different phrasings for different audiences. Every team member should know these by heart.

| Context | One-liner |
|---------|-----------|
| **Technical** | Web Components + OKLCH + DTCG tokens. Works everywhere. Zero runtime. |
| **For developers** | The design system that works in every framework -- or no framework at all. |
| **For managers** | One design system for every team, every stack, every project. |
| **For designers** | Beautiful defaults, unlimited customization, real OKLCH color science. |
| **For AI context** | The AI-native design system with machine-readable component APIs via Custom Elements Manifest. |
| **Tagline** | **The platform is the design system.** |
| **Elevator pitch** | Systema is an open-source Web Component design system with OKLCH color, W3C design tokens, and zero-runtime CSS. It works in React, Vue, Svelte, Angular, Astro, HTMX, or plain HTML -- with zero configuration. Two lines of HTML to start. |

---

## Appendix: Decision Framework

When making any product, marketing, or engineering decision, run it through these filters in order:

1. **Does it make the 10-second experience better?** If yes, prioritize it.
2. **Does it strengthen one of the three pillars?** If yes, it is on-strategy.
3. **Does it make Systema work in more places with less effort?** If yes, it is on-mission.
4. **Does it add complexity for the end user?** If yes, it needs extraordinary justification.
5. **Would we be embarrassed to explain this to someone who read this document?** If yes, do not do it.

This document is a living artifact. It evolves as the market evolves. But the three pillars, the competitive positioning, and the anti-patterns are load-bearing walls. Change them only with full-team consensus and clear evidence that the market has shifted.
