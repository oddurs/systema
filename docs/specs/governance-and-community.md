# Governance & Community

This document is the operational playbook for running Systema as a world-class open-source project. It defines how the project is governed, how decisions are made, how contributions flow, how releases ship, what developer tooling exists, and how the community operates. Every section here is designed to be actionable — not aspirational, but executable.

---

## Table of Contents

1. [Open Source Strategy](#1-open-source-strategy)
2. [Governance Model](#2-governance-model)
3. [RFC Process](#3-rfc-process)
4. [Contribution Guide](#4-contribution-guide)
5. [Release Process](#5-release-process)
6. [Developer Tooling](#6-developer-tooling)
7. [Community Channels](#7-community-channels)
8. [Adoption & Migration](#8-adoption--migration)
9. [Usage Analytics (Opt-in)](#9-usage-analytics-opt-in)
10. [Quality Gates](#10-quality-gates)

---

## 1. Open Source Strategy

### 1.1 License: MIT

Systema is licensed under the MIT License. This is a deliberate, permanent decision.

```
MIT License

Copyright (c) 2025 Systema Contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### 1.2 Why MIT Over Apache 2.0 or Others

| Criterion | MIT | Apache 2.0 | GPL |
|---|---|---|---|
| **Permissiveness** | Maximum | High (with conditions) | Copyleft |
| **Patent grant** | Implicit (no explicit clause) | Explicit patent grant + retaliation clause | Explicit |
| **Attribution requirements** | License notice only | License notice + NOTICE file + modification marking | Full source disclosure |
| **GPL compatibility** | GPLv2 + GPLv3 | GPLv3 only (not GPLv2) | N/A |
| **Adoption friction** | Zero | Low (NOTICE file requirement) | High (copyleft concerns) |
| **Legal review burden** | Minimal | Moderate | Significant |
| **Used by peers** | Shoelace, Lit, shadcn/ui, Radix | Carbon (IBM) | None in this space |

The reasoning:

1. **Maximum adoption is the primary goal.** Systema is a design system foundation. The more projects that use it, the better it gets. MIT removes every legal barrier to adoption. Enterprise legal teams approve MIT without review. Startups adopt MIT without thinking. Agencies ship MIT to clients without concern.

2. **Patent risk is negligible.** Apache 2.0's explicit patent grant matters in domains with heavy patent portfolios (cloud infrastructure, codecs, cryptography). A UI component library is not a patent minefield. The implicit patent exhaustion doctrine under MIT provides sufficient protection for this domain.

3. **GPL compatibility matters.** MIT is compatible with both GPLv2 and GPLv3. Apache 2.0 is only compatible with GPLv3. This means MIT-licensed Systema components can be embedded in GPLv2-licensed projects — a real scenario for WordPress and other GPLv2 ecosystems.

4. **Simplicity signals intent.** MIT's brevity communicates that Systema truly wants to be used everywhere, without conditions. Apache 2.0's NOTICE file requirement and modification marking, while reasonable, add friction that undermines the "just use it" philosophy.

5. **Ecosystem alignment.** Lit (BSD-3-Clause, functionally equivalent to MIT), Shoelace/Web Awesome (MIT), shadcn/ui (MIT), and Radix (MIT) all use maximally permissive licenses. Systema belongs in this family.

### 1.3 Contributor License Agreement (CLA)

**Decision: No CLA required.**

Systema does not require contributors to sign a Contributor License Agreement. Here is why:

1. **CLAs deter contributions.** Research and community experience consistently show that requiring a CLA — even a lightweight one like the Apache Individual CLA — causes a measurable drop in first-time contributions. Contributors encounter the CLA, feel uncertain about the legal implications, and close the tab.

2. **CLAs add administrative overhead.** CLA bots, signature tracking, and compliance auditing consume maintainer time that should go toward code review and community support.

3. **MIT already grants sufficient rights.** Under the "inbound=outbound" principle (widely accepted in open source), contributions submitted under MIT are automatically licensed under MIT. The contributor, by submitting a pull request to an MIT-licensed repository, grants the project the right to distribute their contribution under MIT terms.

4. **No relicensing intent.** CLAs are most useful when a project might need to relicense in the future (e.g., MongoDB's move to SSPL, or Elasticsearch's move to a dual license). Systema has no such intent. MIT is permanent.

5. **DCO as lightweight alternative.** If legal assurance becomes necessary in the future, Systema will adopt the Developer Certificate of Origin (DCO) — a lightweight mechanism where contributors sign off on their commits with `Signed-off-by:` lines, attesting that they have the right to submit the contribution. This is what the Linux kernel and many other projects use. It adds minimal friction compared to a formal CLA.

### 1.4 Code of Conduct

Systema adopts the [Contributor Covenant v2.1](https://www.contributor-covenant.org/version/2/1/code_of_conduct/), the most widely used code of conduct in open source.

The `CODE_OF_CONDUCT.md` file lives at the repository root and is linked from the contributing guide, README, and documentation site.

Key points:

- **Scope**: Applies to all project spaces — GitHub, Discord, documentation site, events, and any other communication channel.
- **Enforcement**: Reports go to `conduct@systema.dev` (a private alias to core maintainers). Response time target: 48 hours.
- **Consequences**: Warning, temporary ban, or permanent ban, proportional to the severity and pattern of behavior.
- **Transparency**: Enforcement actions (anonymized) are logged and available to the core team for precedent. Major enforcement decisions are communicated to the community without identifying the parties.

The code of conduct is not decorative. It is enforced. A project that tolerates hostile behavior loses contributors faster than one that lacks features.

### 1.5 Security Policy (SECURITY.md)

The `SECURITY.md` file at the repository root defines how security vulnerabilities are reported and handled.

```markdown
# Security Policy

## Supported Versions

| Version | Supported |
|---------|-----------|
| Latest stable (e.g., 2.x) | Yes |
| Previous major (e.g., 1.x) | Security fixes only, for 12 months after next major release |
| Older versions | No |

## Reporting a Vulnerability

**Do NOT open a public GitHub issue for security vulnerabilities.**

Report vulnerabilities via GitHub's private vulnerability reporting:
https://github.com/systema-org/systema/security/advisories/new

Alternatively, email security@systema.dev.

### What to include

- Description of the vulnerability
- Steps to reproduce
- Affected versions
- Impact assessment (what can an attacker do?)

### Response timeline

- **Acknowledgment**: Within 48 hours
- **Initial assessment**: Within 7 days
- **Fix for critical vulnerabilities**: Within 14 days
- **Fix for moderate vulnerabilities**: Within 30 days
- **Public disclosure**: After the fix is released, coordinated with the reporter

### Process

1. Reporter submits a private vulnerability report.
2. Core maintainer acknowledges receipt and assigns severity (Critical, High, Medium, Low).
3. Fix is developed in a private fork or branch.
4. Fix is released as a patch version with a security advisory.
5. GitHub Advisory is published with CVE (if applicable).
6. Reporter is credited (unless they prefer anonymity).
```

**Scope of security concerns for a design system**: While Systema is a UI component library (not a database or authentication system), security issues can still arise:

- **XSS through slot content or attribute reflection**: A component that reflects user-provided attribute values into `innerHTML` without sanitization.
- **DOM clobbering**: Named elements that collide with global properties.
- **Prototype pollution**: Through configuration objects or token processing.
- **Supply chain**: Compromised dependencies in the build pipeline.
- **CSS injection**: Through design token values that break out of `var()` contexts.

---

## 2. Governance Model

### 2.1 Model: Founder-Led with Graduated Authority

Systema uses a **Founder-Led** governance model — sometimes called Benevolent Dictator for Life (BDFL) — with a clear succession plan and graduated authority levels.

Why not a committee from day one:

- Committees work for large, mature projects with many stakeholders (e.g., Node.js TSC, Rust core team). For a new project, committees create coordination overhead without corresponding value.
- A single technical leader with strong opinions and good taste can move faster and maintain coherence. Design systems especially benefit from a consistent vision — too many cooks produce inconsistent APIs.
- As the project grows, governance naturally transitions. The plan below describes when and how.

**Governance evolution plan:**

| Stage | Trigger | Model |
|---|---|---|
| **Stage 1**: Foundation | 0-50 contributors, <1000 GitHub stars | Founder-led. All final decisions by project founder. |
| **Stage 2**: Growth | 50-200 contributors, >1000 stars, >3 core maintainers | Core team consensus with founder tiebreak. Formal RFC process for all architectural decisions. |
| **Stage 3**: Maturity | >200 contributors, >5000 stars, >5 core maintainers | Technical Steering Committee (TSC) with elected members. Founder becomes emeritus or TSC member. |

The transitions are not automatic — they are deliberate decisions made by the current leadership when the project's needs outgrow the current model.

### 2.2 Roles and Responsibilities

#### Contributor

Anyone who has had a pull request merged. No formal onboarding required.

**Permissions:**
- Open issues and pull requests
- Participate in GitHub Discussions and RFCs
- Submit changesets with PRs

**Expectations:**
- Follow the contributing guide and code of conduct
- Respond to review feedback on their PRs

#### Collaborator

A regular contributor who has demonstrated sustained, quality contributions and understanding of the project's standards.

**How to become a Collaborator:**
- Nominated by a Core Maintainer after 5+ merged PRs over 3+ months
- Approved by majority of Core Maintainers

**Permissions (everything a Contributor has, plus):**
- Triage issues (label, assign, close duplicates)
- Review and approve PRs (but not merge)
- Merge documentation PRs
- Participate in design reviews

**Expectations:**
- Respond to assigned issues within 7 days
- Review at least 2 PRs per month
- Participate in at least one RFC discussion per quarter

#### Core Maintainer

A Collaborator who has demonstrated deep understanding of the project architecture, consistent high-quality contributions, and the ability to mentor others.

**How to become a Core Maintainer:**
- Nominated by an existing Core Maintainer
- Approved unanimously by all existing Core Maintainers
- Must have been a Collaborator for at least 6 months

**Permissions (everything a Collaborator has, plus):**
- Merge PRs to `main`
- Publish releases (trigger release workflows)
- Make final calls on RFC acceptance/rejection
- Commit directly to `main` for urgent fixes (with post-hoc PR for documentation)
- Manage GitHub repository settings
- Moderate community channels

**Expectations:**
- Dedicate at least 4 hours per week to the project
- Review and merge PRs within 3 business days
- Participate in all RFC final decisions
- Mentor at least one Collaborator
- Attend monthly maintainer sync (async-friendly: written update if time zones conflict)

#### Project Founder (BDFL — Stage 1 and 2 only)

All permissions of a Core Maintainer, plus final tiebreak authority on disputed decisions. This role exists to maintain coherence during the project's formative period. It is expected to transition to TSC governance at Stage 3.

### 2.3 Decision-Making Matrix

| Decision Type | Process Required | Approvers | Timeline |
|---|---|---|---|
| **New component** | RFC required | Core Maintainers (consensus) | 2+ weeks RFC discussion |
| **Breaking change** | RFC + migration plan + codemod | Core Maintainers (consensus) | 2+ weeks RFC discussion |
| **Token changes (values)** | Design review required | Core Maintainers + design reviewer | 1 week review |
| **Token changes (structure)** | RFC required | Core Maintainers (consensus) | 2+ weeks RFC discussion |
| **New public API (attribute, event, part)** | PR review with API review label | 2 Core Maintainers | Standard PR review |
| **Bug fix** | PR review | 1 Core Maintainer or 2 Collaborators | Standard PR review |
| **Documentation** | PR review | 1 Collaborator or Core Maintainer | Standard PR review |
| **Dependency update (minor/patch)** | PR review | 1 Core Maintainer | Standard PR review |
| **Dependency update (major)** | PR review + testing | 2 Core Maintainers | Standard PR review |
| **CI/tooling changes** | PR review | 1 Core Maintainer | Standard PR review |
| **Governance changes** | RFC required | All Core Maintainers (unanimous) | 4 weeks discussion |

**Consensus model**: For decisions requiring "Core Maintainer consensus," the decision passes if a majority of active Core Maintainers approve and no Core Maintainer blocks. A block must be accompanied by a written explanation and an alternative proposal. If consensus cannot be reached within 2 weeks, the Project Founder (Stage 1-2) or TSC chair (Stage 3) makes the final call.

### 2.4 Inactivity and Emeritus

- A Collaborator or Core Maintainer who has not contributed for 6 months is moved to **emeritus** status.
- Emeritus members retain recognition in the project's credits but lose active permissions.
- Returning emeritus members can be reinstated by majority vote of the current Core Maintainers, typically after a brief re-onboarding period of active contribution.

---

## 3. RFC Process

### 3.1 When an RFC Is Required

An RFC (Request for Comments) is required for:

- New components
- Removing or renaming existing components
- Breaking changes to any public API (attributes, properties, events, parts, slots, CSS custom properties)
- Changes to the design token architecture (adding/removing token tiers, restructuring naming)
- Changes to the build or release pipeline that affect consumers
- Changes to the governance model

An RFC is NOT required for:

- Bug fixes
- Performance improvements that do not change public APIs
- Documentation updates
- Adding tests
- Refactoring internal implementation (no public API change)
- Dependency updates
- New token values within the existing architecture (e.g., adding a new spacing value)
- Adding a new CSS part or slot to an existing component (this is additive, non-breaking — a standard PR with API review is sufficient)

### 3.2 RFC Template

Every RFC follows this template. The template lives at `.github/RFC_TEMPLATE.md`:

```markdown
# RFC: [Title]

- **RFC ID**: RFCNNNN (assigned by maintainer)
- **Author(s)**: @github-username
- **Status**: Draft | Discussion | Accepted | Implemented | Rejected | Withdrawn
- **Created**: YYYY-MM-DD
- **Last Updated**: YYYY-MM-DD

## Summary

One paragraph explaining the proposal at a high level.

## Motivation

Why are we doing this? What use cases does it support? What is the expected outcome?

Link to issues, community discussions, or usage data that demonstrate the need.

## Detailed Design

The technical design of the proposal. This should be detailed enough that someone
familiar with the codebase could implement it.

### API Design

```html
<!-- Show the proposed HTML usage -->
<sys-new-component attribute="value">
  <span slot="named-slot">Content</span>
</sys-new-component>
```

```typescript
// Show the proposed TypeScript API
interface SysNewComponentProps {
  attribute: 'value1' | 'value2';
}
```

### Behavior

Describe keyboard interactions, focus management, ARIA roles/states.

### Token Integration

List any new design tokens or changes to existing tokens.

### CSS Parts and Custom Properties

List all `::part()` names and `--sys-*` custom properties.

## Alternatives Considered

What other designs were considered and why were they rejected?

## Adoption Strategy

How will existing users adopt this change?

- Is this a breaking change? If yes, what is the migration path?
- Is a codemod provided?
- What documentation needs to be written or updated?

## Unresolved Questions

List any open questions that need to be answered during the RFC discussion period.

## References

Links to related specs, ARIA patterns, prior art in other design systems, etc.
```

### 3.3 RFC Lifecycle

```
Draft → Discussion → Accepted/Rejected → Implemented → Closed
                  ↘ Withdrawn
```

**1. Draft**

The author opens a new discussion in the "RFCs" category of GitHub Discussions using the RFC template. The title is prefixed with `[RFC]`. At this stage, the RFC is a proposal — the author is requesting feedback, not approval.

**2. Discussion**

A Core Maintainer assigns an RFC ID (sequential, e.g., RFC0001) and labels the discussion with `rfc` and relevant package labels (e.g., `pkg:components`, `pkg:tokens`).

The discussion period lasts a **minimum of 2 weeks**. During this time:
- Anyone can comment with questions, concerns, or alternative proposals.
- The author revises the RFC based on feedback, updating the original post (not burying revisions in comments).
- Core Maintainers provide official feedback and flag blocking concerns.

For significant architectural RFCs, the discussion period extends to **4 weeks**.

**3. Accepted**

A Core Maintainer calls for a final decision after the discussion period. If consensus is reached (per section 2.3), the RFC is marked as Accepted. The maintainer updates the status and adds a comment summarizing the decision rationale.

**4. Rejected**

If the proposal does not achieve consensus or has fundamental issues that cannot be resolved, it is marked as Rejected with a written explanation. The author may submit a revised RFC in the future.

**5. Withdrawn**

The author may withdraw their RFC at any time before acceptance.

**6. Implemented**

Once the work described in the RFC is merged and released, the RFC is marked as Implemented with a link to the relevant PRs and the release version.

**7. Closed**

The discussion is locked. The RFC serves as a permanent historical record of the design decision.

### 3.4 Where RFCs Live

RFCs live in **GitHub Discussions** under a dedicated "RFCs" category. This choice is intentional:

- **Searchable and linkable**: Every RFC has a permanent URL that can be referenced from PRs, issues, and documentation.
- **Integrated with GitHub**: Cross-references to issues, PRs, and commits work natively. Contributors do not need to leave GitHub.
- **Lower barrier than a separate repo**: An RFC-specific repository (like Rust's or Ember's) works for large ecosystems but adds unnecessary overhead for a young project. If Systema reaches Stage 3 maturity, migrating to a dedicated RFC repo is a future option.
- **Threaded discussion**: GitHub Discussions supports threaded replies, which are better for multi-topic RFC feedback than flat issue comments.
- **Discoverable**: New contributors browsing the project naturally find the RFC category in Discussions.

Accepted RFCs are also published on the documentation site under an "Architecture Decisions" section, converted from the discussion content to a permanent reference document.

---

## 4. Contribution Guide

### 4.1 How to Contribute a New Component

Contributing a new component is the most involved type of contribution. It requires an RFC, implementation, tests, documentation, and stories.

**Step 1: Open an RFC**

Open a discussion in the "RFCs" category following the RFC template (section 3.2). The RFC must include:
- Motivation: what problem does this component solve?
- Prior art: how do other design systems implement this pattern?
- API design: attributes, properties, events, slots, CSS parts, CSS custom properties
- ARIA: which ARIA Authoring Practices Guide pattern does this follow?
- Edge cases: RTL, reduced motion, forced colors, touch, keyboard

**Step 2: Get Approval**

Wait for the 2-week discussion period and Core Maintainer consensus. Do not begin implementation before acceptance — design changes during review are expected and should inform the implementation.

**Step 3: Fork and Implement**

Fork the repository and create a feature branch. Follow the cross-component patterns spec (`docs/specs/cross-component-patterns.md`) for:
- Component file structure
- Base class usage (`SysElement`)
- Mixin application (form, focus, ARIA)
- Token integration
- CSS part naming
- Event naming and dispatch patterns
- Slot conventions

Component directory structure:

```
packages/components/src/<component-name>/
  <component-name>.ts           # Component implementation
  <component-name>.css          # Component styles
  <component-name>.test.ts      # Component tests
  <component-name>.stories.ts   # Storybook stories
```

**Step 4: Write Tests (95%+ Coverage)**

Every component must have tests covering:
- **Rendering**: Default state, all attribute combinations, slotted content
- **Behavior**: Event dispatch, state changes, form participation (if applicable)
- **Keyboard navigation**: All key bindings per ARIA APG pattern
- **Accessibility**: axe-core audit for every significant state, ARIA attribute verification
- **Edge cases**: Disabled state, empty state, overflow, RTL layout

Tests run in real browsers via Web Test Runner + Playwright (not jsdom). Coverage must be 95%+ for lines, 90%+ for branches.

**Step 5: Write Documentation**

Create a documentation page for the docs site (Astro Starlight) that includes:
- Component overview and use cases
- Live interactive examples
- Full API reference (attributes, properties, events, slots, parts, CSS custom properties)
- Accessibility notes (keyboard shortcuts, screen reader behavior)
- Design guidelines (when to use, when not to use, composition patterns)

**Step 6: Add Storybook Stories**

Create a stories file with:
- Default story (component with default props)
- One story per variant
- Interactive story demonstrating key behaviors
- Accessibility story (demonstrates keyboard nav and screen reader labels)
- Stories for edge cases (long text, empty state, loading state)

**Step 7: Submit Pull Request**

Open a PR against `main` with:
- A changeset (run `pnpm changeset` and select the appropriate bump type — new components are `minor`)
- A clear PR description linking to the accepted RFC
- Screenshots or screen recordings of the component in action

**Step 8: Review Process**

Every new component PR requires three reviews:
1. **Code review**: By 1+ Core Maintainer. Covers implementation quality, adherence to patterns, test coverage.
2. **Design review**: By a Core Maintainer or designated design reviewer. Covers visual implementation, token usage, spacing, and overall design quality.
3. **Accessibility review**: By a Core Maintainer or designated a11y reviewer. Covers ARIA implementation, keyboard navigation, screen reader testing.

All three reviews must approve before the PR is merged.

**Step 9: Merge and Release**

Once approved, a Core Maintainer merges the PR. The changeset flows through the standard release process (section 5). The component ships in the next minor release.

### 4.2 How to Contribute a Bug Fix

1. Check existing issues and PRs to avoid duplicates.
2. Open an issue describing the bug (if one does not exist). Include: steps to reproduce, expected behavior, actual behavior, browser/OS info.
3. Fork and create a branch: `fix/<issue-number>-<short-description>`.
4. Write a failing test that reproduces the bug.
5. Fix the bug.
6. Verify the test passes.
7. Run the full test suite locally: `pnpm test`.
8. Add a changeset: `pnpm changeset` (select `patch`).
9. Open a PR linking the issue.
10. One Core Maintainer or two Collaborators must approve.

### 4.3 How to Contribute Documentation

1. Fork and create a branch: `docs/<short-description>`.
2. Edit files in the `docs/` directory.
3. Preview locally: `pnpm docs:dev`.
4. No changeset required for docs-only changes.
5. Open a PR.
6. One Collaborator or Core Maintainer must approve.

Documentation contributions include: fixing typos, improving examples, adding missing API documentation, writing tutorials, and translating content.

### 4.4 How to Contribute Design Tokens

Token contributions follow different paths based on scope:

**Adding a new token value within existing architecture** (e.g., a new spacing step):
1. Open an issue or discussion explaining the need.
2. Get approval from a Core Maintainer.
3. Add the token to the appropriate `.tokens.json` file following DTCG format.
4. Update the documentation.
5. Add a changeset (select `minor`).
6. PR requires design review.

**Changing the token architecture** (e.g., restructuring the naming scheme, adding a new token tier):
1. Open an RFC. This is a structural change that affects every consumer.
2. Follow the full RFC process (section 3).

### 4.5 First-Time Contributor Experience

Systema actively cultivates first-time contributors:

**Good First Issues**: Issues labeled `good first issue` are specifically written to be approachable. They include:
- A clear description of what needs to change
- Links to the relevant files
- A rough outline of the implementation approach
- An explicit invitation to ask questions

**Mentorship**: Every `good first issue` is assigned a Collaborator or Core Maintainer as a mentor. The mentor is responsible for:
- Answering questions within 48 hours
- Providing constructive code review
- Helping the contributor understand project conventions

**Issue categories for new contributors:**
- `good first issue` — Small, well-defined tasks (fix a typo, add a missing test, improve an error message)
- `help wanted` — Larger tasks that are well-defined but need someone to pick them up
- `needs investigation` — Issues that need reproduction or root cause analysis

**Contributor recognition:**
- All contributors are listed in the project's `CONTRIBUTORS.md` file (automated via `all-contributors` bot)
- First-time contributors get a welcome comment from the maintainer bot
- Significant contributions are highlighted in release notes

### 4.6 Development Setup Guide

```bash
# Prerequisites
# - Node.js 22+ (LTS)
# - pnpm 9+ (corepack enabled)
# - Git

# 1. Fork the repository on GitHub
# 2. Clone your fork
git clone https://github.com/<your-username>/systema.git
cd systema

# 3. Enable corepack (for pnpm)
corepack enable

# 4. Install dependencies
pnpm install

# 5. Build all packages
pnpm build

# 6. Start the development server (Storybook)
pnpm storybook

# 7. Start the documentation site
pnpm docs:dev

# 8. Run tests
pnpm test              # All tests
pnpm test:unit         # Vitest (tokens, CLI, utilities)
pnpm test:components   # Web Test Runner (components in real browsers)
pnpm test:visual       # Playwright visual regression

# 9. Lint and format
pnpm lint              # ESLint
pnpm lint:css          # Stylelint
pnpm format            # Prettier (write)
pnpm format:check      # Prettier (check only)

# 10. Type check
pnpm typecheck         # tsc --noEmit

# 11. Build tokens
pnpm tokens:build      # Build CSS from DTCG source

# 12. Generate Custom Elements Manifest
pnpm cem               # Generate custom-elements.json
```

**Editor setup:**
- VS Code is recommended. The repo includes `.vscode/settings.json` and `.vscode/extensions.json` with recommended extensions.
- ESLint, Prettier, Stylelint, and Lit Plugin extensions are recommended.
- The Systema VS Code extension (section 6.2) provides autocomplete for `sys-*` elements.

---

## 5. Release Process

### 5.1 Changesets Workflow

Systema uses [Changesets](https://github.com/changesets/changesets) for version management and changelog generation. The Changesets workflow is detailed in the engineering strategy spec (section 5.2). This section covers the operational process from a governance perspective.

**Every PR that changes published code must include a changeset.** The only exceptions are:
- Documentation-only changes (files in `docs/` that are not published as an npm package)
- CI/tooling changes that do not affect published packages
- Test-only changes

**Step-by-step for contributors:**

```bash
# 1. After making your changes, create a changeset
pnpm changeset

# 2. Interactive prompts:
#    - Select changed packages (e.g., @systema/components)
#    - Select bump type (major, minor, patch)
#    - Write a summary (this becomes the changelog entry)

# 3. A file is created: .changeset/<random-name>.md
#    Example content:
#    ---
#    "@systema/components": minor
#    ---
#    Add sys-accordion component with keyboard navigation and ARIA support

# 4. Commit the changeset file with your changes
git add .changeset/<random-name>.md
git commit -m "feat: add sys-accordion component"
```

**What happens after merge to `main`:**

1. The Changesets GitHub Action detects unreleased changesets on `main`.
2. It opens (or updates) a "Version Packages" pull request that:
   - Bumps package versions according to the changesets
   - Updates `CHANGELOG.md` files in each affected package
   - Deletes consumed changeset files
3. A Core Maintainer reviews the Version Packages PR (sanity check: are the version bumps correct? are the changelog entries clear?).
4. Merging the Version Packages PR triggers the publish workflow.

### 5.2 Release Cadence

| Release Type | Cadence | Trigger |
|---|---|---|
| **Patch** (bug fixes) | Weekly (Tuesday) | Merge "Version Packages" PR containing patch changesets |
| **Minor** (new features) | Monthly (first Tuesday of month) | Merge "Version Packages" PR containing minor changesets |
| **Major** (breaking changes) | Annually at most | Deliberate release event with migration guide, codemods, and announcement |
| **Canary** | Every merge to `main` | Automatic |
| **Beta** | As needed before major releases | Manual |

Patch and minor releases may be combined — if a weekly release contains both patches and new features, it ships as a minor release.

### 5.3 Release Channels

#### Canary

Canary releases are published automatically on every merge to `main`, regardless of whether a Version Packages PR has been merged.

```bash
# Install the latest canary
pnpm add @systema/components@canary
```

- **Version format**: `0.0.0-canary-<short-git-hash>` (e.g., `0.0.0-canary-a1b2c3d`)
- **npm tag**: `canary`
- **Purpose**: Immediate testing of merged changes before a formal release
- **Stability**: No guarantees. May contain bugs. May include incomplete features.
- **Audience**: Systema contributors, early adopters testing specific fixes

**Implementation** (`.github/workflows/canary.yml`):

```yaml
name: Canary Release

on:
  push:
    branches: [main]

permissions:
  contents: read
  id-token: write  # Required for npm OIDC trusted publishing

jobs:
  canary:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm
          registry-url: 'https://registry.npmjs.org'
      - run: pnpm install --frozen-lockfile
      - run: pnpm build
      - name: Set canary versions
        run: |
          SHORT_SHA=$(git rev-parse --short HEAD)
          pnpm -r exec -- npm version 0.0.0-canary-${SHORT_SHA} --no-git-tag-version
      - name: Publish canary
        run: pnpm -r publish --tag canary --no-git-checks
```

#### Beta

Beta releases are created manually when preparing for a major release.

```bash
# Install the latest beta
pnpm add @systema/components@beta
```

- **Version format**: `X.0.0-beta.N` (e.g., `2.0.0-beta.1`)
- **npm tag**: `beta`
- **Purpose**: Pre-release testing for upcoming major versions
- **Stability**: Feature-complete but may have rough edges. API is frozen (no further breaking changes).
- **Audience**: Early adopters, teams preparing for migration

Beta channels are created using Changesets' pre-release mode:

```bash
# Enter pre-release mode on the beta branch
pnpm changeset pre enter beta

# Continue making changes and adding changesets normally
# Version and publish will produce beta versions

# Exit pre-release mode when ready for stable
pnpm changeset pre exit
```

#### Stable

Stable releases are the default install target.

```bash
# Install the latest stable
pnpm add @systema/components
```

- **Version format**: Standard semver (e.g., `2.1.0`)
- **npm tag**: `latest`
- **Purpose**: Production use
- **Stability**: Fully tested, documented, and supported

### 5.4 Changelog Generation

Changesets generates changelogs automatically from changeset summaries. The `@changesets/changelog-github` plugin enriches changelog entries with:
- Links to the PR that introduced the change
- Links to the contributor's GitHub profile
- Links to related issues

Example generated changelog:

```markdown
# @systema/components

## 1.3.0

### Minor Changes

- Add `sys-accordion` component with keyboard navigation and ARIA support
  ([#142](https://github.com/systema-org/systema/pull/142))
  — [@contributor](https://github.com/contributor)

### Patch Changes

- Fix `sys-button` focus ring not visible in Windows High Contrast Mode
  ([#138](https://github.com/systema-org/systema/pull/138))
  — [@another-contributor](https://github.com/another-contributor)
```

### 5.5 GitHub Release

Every stable and beta release creates a GitHub Release with:
- Tag: `@systema/components@1.3.0` (scoped package tag)
- Title: `@systema/components v1.3.0`
- Body: Changelog content for this version
- Automatically generated by the release workflow

### 5.6 npm Publish with Provenance

All npm publishes use **trusted publishing with OIDC** (no stored npm tokens):

- The GitHub Actions workflow authenticates directly with npm via OIDC.
- npm automatically generates provenance attestations, creating a cryptographic chain of trust from the source commit to the published package.
- Consumers can verify that a package was built from a specific commit in the Systema repository.
- This eliminates the risk of stolen npm tokens being used to publish malicious versions.

Requirements:
- GitHub Actions workflow has `id-token: write` permission
- npm CLI v11.5.1+ (provenance is automatic with trusted publishing)
- Packages are configured for trusted publishing on npmjs.com

### 5.7 Post-Release Checklist

After every stable release:

1. **Verify npm publish**: Check that all packages are published with correct versions and provenance.
2. **Update documentation site**: Deploy the latest docs with updated API references and changelog.
3. **Announce in community channels**: Post in GitHub Discussions (Announcements category), Discord (#releases channel), and Twitter/X.
4. **Update Storybook**: Deploy the latest Storybook with new components/stories.
5. **Tag release**: Ensure GitHub Release is created with changelog.
6. **Monitor**: Watch for regression reports in the first 48 hours after release.

For major releases, additional steps:
- Publish a blog post with migration guide
- Update all migration codemods and verify they work
- Host a community call or AMA
- Update the "Getting Started" documentation

---

## 6. Developer Tooling

### 6.1 CLI Tool (`@systema/cli`)

The Systema CLI is the primary developer interface for working with Systema in projects. It handles project initialization, component management, theme generation, token building, and migrations.

**Installation:**

```bash
# Global install
pnpm add -g @systema/cli

# Or use via npx
npx @systema/cli <command>

# Short alias
npx systema <command>
```

**Built with:**
- [Commander.js](https://github.com/tj/commander.js) for argument parsing
- [Inquirer.js](https://github.com/SBoudrias/Inquirer.js) for interactive prompts
- ESM-only, Node.js 22+
- TypeScript, compiled with `tsc`

#### `systema init`

Initialize Systema in an existing project. Detects the project type (Vite, Next.js, Astro, etc.) and configures accordingly.

```bash
systema init

# Interactive prompts:
# ? Which packages do you want to install?
#   [x] @systema/components (Web Components)
#   [x] @systema/css (Design tokens + reset)
#   [ ] @systema/react (React wrappers)
#   [ ] @systema/icons (Icon library)
#
# ? Which theme do you want to start with?
#   > Light + Dark (default)
#     Light only
#     Custom (launches theme builder)
#
# ? Configure VS Code? (Y/n)
```

What `init` does:
1. Installs selected packages via the project's package manager (detected from lockfile)
2. Creates `systema.config.js` with project-specific settings
3. Adds CSS imports to the project's entry point (with guidance if it cannot auto-detect)
4. Configures framework-specific settings (Vue custom element config, Svelte preprocessor config, etc.)
5. Adds VS Code settings for HTML/CSS custom data (if VS Code detected)
6. Prints a "Getting Started" summary with next steps

#### `systema add <component>`

Add a specific component to the project. Supports two modes:

**Package mode (default):** Installs the component from npm.

```bash
systema add button
# Equivalent to: pnpm add @systema/components
# (All components are in one package, but the CLI communicates which component you're adding)
```

**Copy mode (shadcn-style):** Copies the component source into the project for full ownership.

```bash
systema add button --copy

# Copies to: src/components/systema/button/
#   button.ts
#   button.css
#
# The copied code has no dependency on @systema/components.
# You own it. Modify freely.
```

Copy mode is inspired by shadcn/ui's model: instead of installing a dependency, you get the source code. This is ideal for teams that want to:
- Customize component internals beyond what CSS parts and custom properties allow
- Avoid dependency updates for critical components
- Learn from the implementation

The CLI resolves dependencies: if `sys-button` depends on `@systema/core`, the CLI ensures `@systema/core` is installed (or copies the relevant core utilities in copy mode).

#### `systema theme`

Generate a custom theme from seed colors using the OKLCH color engine.

```bash
# Interactive mode
systema theme

# ? Enter your primary brand color (hex, RGB, or OKLCH):
# > #2563eb
#
# Generating palette using OKLCH perceptual color space...
#
# Primary:   oklch(0.55 0.24 262)
# Secondary: oklch(0.62 0.12 262)  (auto-generated)
# Neutral:   oklch(0.50 0.02 262)  (auto-generated)
#
# ? Adjust secondary color? (Enter to accept, or provide a color)
# > (accept)
#
# Generated: src/tokens/custom-theme.tokens.json
# Generated: src/styles/custom-theme.css

# Non-interactive mode
systema theme --primary "#2563eb" --output src/tokens/theme.tokens.json
```

The theme command:
1. Accepts a seed color in any format (hex, RGB, HSL, OKLCH)
2. Converts to OKLCH and generates a full palette using the color engine
3. Ensures all generated colors meet WCAG 2.2 AA contrast requirements
4. Outputs both DTCG token files and compiled CSS
5. Optionally opens a browser-based preview

#### `systema tokens build`

Build CSS custom properties from DTCG token source files.

```bash
systema tokens build

# Reads: packages/tokens/**/*.tokens.json (or custom config path)
# Writes: packages/css/dist/tokens.css
# Writes: packages/css/dist/properties.css
```

This wraps the token-builder tool (`tools/token-builder/`) with a convenient CLI interface. It runs Style Dictionary under the hood with Systema's custom transforms and formats.

#### `systema tokens sync`

Sync design tokens to Figma variables (requires Figma API token).

```bash
systema tokens sync --figma-token <token> --file-key <key>
```

This is a convenience wrapper for the Figma API integration, pushing DTCG tokens to Figma Variables so designers and developers share a single source of truth.

#### `systema migrate`

Run codemods for major version upgrades.

```bash
# Migrate from v1 to v2
systema migrate --from 1 --to 2

# Dry run (show what would change, don't write files)
systema migrate --from 1 --to 2 --dry-run

# Specify source directory
systema migrate --from 1 --to 2 --src src/
```

Under the hood, this runs jscodeshift with the version-specific transforms from the `codemods/` directory. See section 6.4 for details on codemod authoring.

#### `systema doctor`

Check project setup and validate configuration.

```bash
systema doctor

# Checks:
# [PASS] Node.js version: 22.5.0 (requires 22+)
# [PASS] pnpm version: 9.15.0 (requires 9+)
# [PASS] @systema/components: 1.3.0 (latest: 1.3.0)
# [PASS] @systema/css: 1.3.0 (latest: 1.3.0)
# [WARN] @systema/react: 1.2.0 (latest: 1.3.0) — update available
# [PASS] systema.config.js: valid
# [PASS] Design tokens: building successfully
# [WARN] VS Code custom data: not configured (run `systema init --vscode`)
# [FAIL] ESLint plugin: not installed (run `pnpm add -D eslint-plugin-systema`)
#
# 5 passed, 2 warnings, 1 failure
```

#### `systema component create <name>`

Scaffold a new component (for contributors developing components within the Systema monorepo).

```bash
systema component create accordion

# Creates:
# packages/components/src/accordion/
#   accordion.ts           # Component skeleton with SysElement base class
#   accordion.css          # Empty stylesheet with token imports
#   accordion.test.ts      # Test skeleton with standard test structure
#   accordion.stories.ts   # Storybook story skeleton
```

The generated files follow all conventions from the cross-component patterns spec, including the correct base class, mixin structure, CSS part naming, and test organization.

### 6.2 VS Code Extension

The Systema VS Code extension provides first-class editor support for developing with Systema components.

**Extension name**: "Systema" on the VS Code Marketplace
**Package**: `systema-vscode`

#### HTML Custom Data

Provides autocomplete for `sys-*` elements, their attributes, and attribute values.

```json
// Generated: vscode.html-custom-data.json
{
  "version": 1.1,
  "tags": [
    {
      "name": "sys-button",
      "description": "A button component with multiple variants and sizes.",
      "attributes": [
        {
          "name": "variant",
          "description": "Visual style of the button.",
          "values": [
            { "name": "primary", "description": "High-emphasis action" },
            { "name": "secondary", "description": "Medium-emphasis action" },
            { "name": "outline", "description": "Low-emphasis action" },
            { "name": "ghost", "description": "Minimal-emphasis action" },
            { "name": "destructive", "description": "Dangerous or irreversible action" }
          ]
        },
        {
          "name": "size",
          "description": "Size of the button.",
          "values": [
            { "name": "sm" },
            { "name": "md" },
            { "name": "lg" }
          ]
        },
        {
          "name": "disabled",
          "description": "Disables the button.",
          "valueSet": "v"
        }
      ],
      "references": [
        {
          "name": "Documentation",
          "url": "https://systema.dev/components/button"
        }
      ]
    }
  ]
}
```

This file is **auto-generated from the Custom Elements Manifest (CEM)**. The generation runs as part of the build pipeline so it is always in sync with the actual component API.

#### CSS Custom Data

Provides autocomplete for `--sys-*` custom properties.

```json
// Generated: vscode.css-custom-data.json
{
  "version": 1.1,
  "properties": [
    {
      "name": "--sys-color-primary",
      "description": "Primary brand color. Default: oklch(0.55 0.24 262)",
      "syntax": "<color>",
      "references": [
        {
          "name": "Token reference",
          "url": "https://systema.dev/tokens/colors#primary"
        }
      ]
    },
    {
      "name": "--sys-space-md",
      "description": "Medium spacing value. Default: 1rem",
      "syntax": "<length>"
    }
  ]
}
```

#### Snippets

Common patterns as VS Code snippets:

```json
{
  "Systema Button": {
    "prefix": "sys-button",
    "body": [
      "<sys-button variant=\"${1|primary,secondary,outline,ghost,destructive|}\"${2: size=\"${3|sm,md,lg|}\"}>",
      "  ${4:Label}",
      "</sys-button>"
    ],
    "description": "Systema button component"
  },
  "Systema Dialog": {
    "prefix": "sys-dialog",
    "body": [
      "<sys-dialog id=\"${1:dialog-id}\">",
      "  <span slot=\"heading\">${2:Dialog Title}</span>",
      "  ${3:Content}",
      "  <div slot=\"actions\">",
      "    <sys-button variant=\"outline\" data-dialog-close>Cancel</sys-button>",
      "    <sys-button variant=\"primary\">${4:Confirm}</sys-button>",
      "  </div>",
      "</sys-dialog>"
    ],
    "description": "Systema dialog component"
  },
  "Systema Form Field": {
    "prefix": "sys-field",
    "body": [
      "<sys-field>",
      "  <label slot=\"label\">${1:Label}</label>",
      "  <sys-input name=\"${2:name}\" ${3:required}></sys-input>",
      "  <span slot=\"help\">${4:Help text}</span>",
      "</sys-field>"
    ],
    "description": "Systema form field with label and help text"
  }
}
```

#### Hover Documentation

When hovering over a `sys-*` element or its attributes, the extension shows:
- Component description
- Attribute type and default value
- Links to documentation
- CSS parts available for styling
- Events the component dispatches

This is powered by the CEM and the HTML/CSS custom data files.

#### Diagnostics

The extension provides in-editor warnings for:
- **Deprecated attributes**: Squiggly underline with a message and replacement suggestion
- **Missing required attributes**: Warning when a form component lacks a `name` attribute inside a `<form>`
- **Invalid attribute values**: Warning when an attribute value is not in the allowed set (e.g., `variant="invalid"`)
- **Deprecated components**: Warning when using a component that has been replaced

#### Generation Pipeline

The VS Code extension data is generated, not hand-written:

```
Custom Elements Manifest (CEM)
  → cem-plugin-vs-code-custom-data-generator
    → vscode.html-custom-data.json
    → vscode.css-custom-data.json
  → Snippet generator (custom script)
    → systema.code-snippets
```

The CEM is the single source of truth. When a component's API changes, the VS Code data updates automatically on the next build.

### 6.3 ESLint Plugin (`eslint-plugin-systema`)

A custom ESLint plugin that enforces correct usage of Systema components in consuming projects.

**Installation:**

```bash
pnpm add -D eslint-plugin-systema
```

**Configuration (ESLint flat config):**

```javascript
// eslint.config.js
import systema from 'eslint-plugin-systema';

export default [
  systema.configs.recommended,
  // Or for stricter enforcement:
  // systema.configs.strict,
];
```

#### Rules

##### `systema/no-deprecated-components`

Warn when using a component that has been deprecated.

```html
<!-- BAD -->
<sys-toggle checked></sys-toggle>
<!-- Warning: sys-toggle is deprecated. Use sys-switch instead. -->

<!-- GOOD -->
<sys-switch checked></sys-switch>
```

Deprecation data is read from the CEM, which marks deprecated components with `@deprecated` JSDoc tags.

##### `systema/no-deprecated-attributes`

Warn when using an attribute that has been deprecated.

```html
<!-- BAD -->
<sys-button type="danger">Delete</sys-button>
<!-- Warning: The "type" attribute on sys-button is deprecated. Use variant="destructive" instead. -->

<!-- GOOD -->
<sys-button variant="destructive">Delete</sys-button>
```

##### `systema/require-icon-label`

Require a label on `sys-icon` when used as a meaningful (non-decorative) element.

```html
<!-- BAD: meaningful icon without label -->
<sys-icon name="close"></sys-icon>
<!-- Warning: sys-icon should have a label attribute for accessibility, or aria-hidden="true" if decorative. -->

<!-- GOOD: labeled icon -->
<sys-icon name="close" label="Close dialog"></sys-icon>

<!-- GOOD: decorative icon (explicitly hidden) -->
<sys-icon name="decorative-star" aria-hidden="true"></sys-icon>
```

##### `systema/no-hardcoded-colors`

Enforce design token usage instead of raw color values in styles that coexist with Systema.

```css
/* BAD */
.my-component {
  color: #333333;
  background: rgb(37, 99, 235);
}
/* Warning: Use design tokens instead of hardcoded colors. Consider var(--sys-color-on-surface) or var(--sys-color-primary). */

/* GOOD */
.my-component {
  color: var(--sys-color-on-surface);
  background: var(--sys-color-primary);
}
```

This rule operates on template literal styles and CSS files. It is configurable: teams can allowlist specific colors or disable it for specific selectors.

##### `systema/valid-component-attributes`

Type-check attributes against the CEM. Warn when an attribute is not defined on the component.

```html
<!-- BAD -->
<sys-button colour="primary">Test</sys-button>
<!-- Warning: Unknown attribute "colour" on sys-button. Did you mean "variant"? -->

<!-- GOOD -->
<sys-button variant="primary">Test</sys-button>
```

##### `systema/require-form-label`

Ensure form components have associated labels.

```html
<!-- BAD -->
<sys-input name="email"></sys-input>
<!-- Warning: sys-input should have an associated label. Use a <label> with "for" attribute, wrap in <sys-field> with a label slot, or add aria-label. -->

<!-- GOOD -->
<sys-field>
  <label slot="label">Email</label>
  <sys-input name="email"></sys-input>
</sys-field>

<!-- Also GOOD -->
<sys-input name="email" aria-label="Email address"></sys-input>
```

#### Presets

| Preset | Rules Enabled | Severity |
|---|---|---|
| `recommended` | All rules | `warn` for most, `error` for `require-icon-label` and `require-form-label` |
| `strict` | All rules | `error` for all |

#### CEM-Driven Rule Generation

The ESLint plugin reads the CEM at plugin initialization to build its rule data. This means:
- When a new component is added, the plugin automatically knows about it
- When an attribute is deprecated, the deprecation rule automatically flags it
- No manual rule updates are needed when the component library evolves

The plugin ships with a bundled CEM snapshot for offline use, but can be configured to read a local CEM for monorepo setups:

```javascript
// eslint.config.js
import systema from 'eslint-plugin-systema';

export default [
  systema.configs.recommended,
  {
    settings: {
      systema: {
        // Point to local CEM for development
        manifest: './packages/components/custom-elements.json',
      },
    },
  },
];
```

### 6.4 Codemods

Codemods are jscodeshift transforms that automate migration between major versions.

#### Directory Structure

```
codemods/
  v1-to-v2/
    rename-danger-to-destructive.ts     # Rename variant="danger" to variant="destructive"
    rename-sys-toggle-to-sys-switch.ts  # Rename <sys-toggle> to <sys-switch>
    update-token-names.ts               # Rename --sys-color-* to new naming scheme
    update-event-names.ts               # Rename sys-change to sys-input events
    transform.ts                        # Orchestrator that runs all transforms
    __tests__/
      rename-danger-to-destructive.test.ts
      rename-sys-toggle-to-sys-switch.test.ts
      update-token-names.test.ts
      update-event-names.test.ts
  v2-to-v3/
    ...
```

#### Example Codemod: Rename Attribute Value

```typescript
// codemods/v1-to-v2/rename-danger-to-destructive.ts
import type { API, FileInfo } from 'jscodeshift';

export default function transform(file: FileInfo, api: API) {
  const j = api.jscodeshift;
  const root = j(file.source);

  // Handle HTML template literals (lit-html, etc.)
  root
    .find(j.TemplateLiteral)
    .forEach((path) => {
      path.node.quasis.forEach((quasi) => {
        if (quasi.value.raw.includes('variant="danger"')) {
          quasi.value.raw = quasi.value.raw.replace(
            /variant="danger"/g,
            'variant="destructive"'
          );
          quasi.value.cooked = quasi.value.cooked?.replace(
            /variant="danger"/g,
            'variant="destructive"'
          );
        }
      });
    });

  return root.toSource();
}
```

#### Example Codemod: Rename Component Tag

```typescript
// codemods/v1-to-v2/rename-sys-toggle-to-sys-switch.ts
import type { API, FileInfo } from 'jscodeshift';

export default function transform(file: FileInfo, api: API) {
  const j = api.jscodeshift;
  const root = j(file.source);

  // Replace in template literals
  root.find(j.TemplateLiteral).forEach((path) => {
    path.node.quasis.forEach((quasi) => {
      quasi.value.raw = quasi.value.raw
        .replace(/<sys-toggle/g, '<sys-switch')
        .replace(/<\/sys-toggle>/g, '</sys-switch>');
      if (quasi.value.cooked) {
        quasi.value.cooked = quasi.value.cooked
          .replace(/<sys-toggle/g, '<sys-switch')
          .replace(/<\/sys-toggle>/g, '</sys-switch>');
      }
    });
  });

  // Replace import paths
  root
    .find(j.ImportDeclaration, {
      source: { value: '@systema/components/toggle' },
    })
    .forEach((path) => {
      path.node.source.value = '@systema/components/switch';
    });

  // Replace type references
  root
    .find(j.TSTypeReference, {
      typeName: { name: 'SysToggle' },
    })
    .forEach((path) => {
      if (path.node.typeName.type === 'Identifier') {
        path.node.typeName.name = 'SysSwitch';
      }
    });

  return root.toSource();
}
```

#### Running Codemods

Via the CLI (recommended):

```bash
# Interactive migration
systema migrate --from 1 --to 2

# Dry run
systema migrate --from 1 --to 2 --dry-run

# Target specific directory
systema migrate --from 1 --to 2 --src src/

# Run a specific transform only
systema migrate --from 1 --to 2 --transform rename-danger-to-destructive
```

Via jscodeshift directly:

```bash
npx jscodeshift \
  --transform node_modules/@systema/cli/codemods/v1-to-v2/transform.ts \
  --extensions ts,tsx,js,jsx,html \
  --parser tsx \
  src/
```

#### Codemod Testing

Every codemod has test fixtures:

```typescript
// codemods/v1-to-v2/__tests__/rename-danger-to-destructive.test.ts
import { describe, it, expect } from 'vitest';
import { applyTransform } from 'jscodeshift/src/testUtils';
import transform from '../rename-danger-to-destructive';

describe('rename-danger-to-destructive', () => {
  it('renames variant="danger" to variant="destructive" in template literals', () => {
    const input = `
      const tpl = html\`<sys-button variant="danger">Delete</sys-button>\`;
    `;
    const expected = `
      const tpl = html\`<sys-button variant="destructive">Delete</sys-button>\`;
    `;
    const result = applyTransform(transform, {}, { source: input });
    expect(result).toBe(expected);
  });
});
```

### 6.5 Storybook Integration

Storybook serves as the primary development environment for Systema components.

#### Setup

```bash
# @storybook/web-components-vite is the renderer
pnpm add -D @storybook/web-components-vite @storybook/addon-essentials @storybook/addon-a11y
```

```typescript
// .storybook/main.ts
import type { StorybookConfig } from '@storybook/web-components-vite';

const config: StorybookConfig = {
  stories: ['../packages/components/src/**/*.stories.ts'],
  addons: [
    '@storybook/addon-essentials',  // Controls, Actions, Viewport, etc.
    '@storybook/addon-a11y',        // Accessibility tab with axe-core
  ],
  framework: '@storybook/web-components-vite',
  docs: {
    autodocs: true,  // Auto-generate docs from CEM
  },
};

export default config;
```

```typescript
// .storybook/preview.ts
import '@systema/css/tokens.css';
import '@systema/css/reset.css';

import type { Preview } from '@storybook/web-components';

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;
```

#### Story Conventions

One story file per component, co-located with the component source:

```typescript
// packages/components/src/button/button.stories.ts
import type { Meta, StoryObj } from '@storybook/web-components';
import { html } from 'lit';
import './button.js';

const meta: Meta = {
  title: 'Components/Button',
  component: 'sys-button',
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'outline', 'ghost', 'destructive'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    disabled: { control: 'boolean' },
  },
};

export default meta;
type Story = StoryObj;

export const Primary: Story = {
  args: { variant: 'primary' },
  render: (args) => html`
    <sys-button variant=${args.variant} size=${args.size} ?disabled=${args.disabled}>
      Button
    </sys-button>
  `,
};

export const AllVariants: Story = {
  render: () => html`
    <div style="display: flex; gap: 1rem; align-items: center;">
      <sys-button variant="primary">Primary</sys-button>
      <sys-button variant="secondary">Secondary</sys-button>
      <sys-button variant="outline">Outline</sys-button>
      <sys-button variant="ghost">Ghost</sys-button>
      <sys-button variant="destructive">Destructive</sys-button>
    </div>
  `,
};

export const Disabled: Story = {
  render: () => html`
    <sys-button variant="primary" disabled>Disabled</sys-button>
  `,
};
```

#### Auto-Generated Arg Types from CEM

Storybook reads the Custom Elements Manifest to automatically generate controls for component attributes. This is configured via the `docs.autodocs` setting and the `component` field in story meta.

When `component: 'sys-button'` is specified, Storybook:
1. Looks up `sys-button` in the CEM
2. Reads its attributes, their types, and default values
3. Generates appropriate controls (select for enums, boolean toggle for booleans, text input for strings)
4. Generates an API documentation table

#### Chromatic Integration

For hosted visual regression testing, Systema integrates with [Chromatic](https://www.chromatic.com/):

```yaml
# .github/workflows/chromatic.yml
name: Chromatic

on:
  pull_request:
    branches: [main]

jobs:
  chromatic:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm build
      - uses: chromaui/action@latest
        with:
          projectToken: ${{ secrets.CHROMATIC_PROJECT_TOKEN }}
          buildScriptName: storybook:build
```

Chromatic captures a snapshot of every story and compares it against the baseline. Visual changes appear in the Chromatic UI for review and approval.

#### Addons

| Addon | Purpose |
|---|---|
| `@storybook/addon-essentials` | Controls, Actions, Viewport, Backgrounds, Docs |
| `@storybook/addon-a11y` | Accessibility panel running axe-core on every story |
| Custom theme switcher | Toolbar dropdown to switch between light/dark/custom themes |
| Custom viewport addon | Preset viewports matching common breakpoints |

**Theme switcher** (custom toolbar addon):

```typescript
// .storybook/theme-switcher.ts
import { addons, types } from '@storybook/manager-api';

// Toolbar item that toggles data-theme attribute on the preview iframe's body
addons.register('systema/theme-switcher', () => {
  addons.add('systema/theme-switcher/toolbar', {
    type: types.TOOL,
    title: 'Theme',
    // Implementation switches [data-theme="light|dark"] on the story root
  });
});
```

---

## 7. Community Channels

### 7.1 GitHub Discussions — Primary Community Forum

GitHub Discussions is the primary, asynchronous community space. It is the source of truth for all project discussions.

**Categories:**

| Category | Purpose | Who Posts |
|---|---|---|
| **Announcements** | Release notes, breaking changes, project news | Core Maintainers only |
| **RFCs** | Formal proposals for significant changes | Anyone (follows RFC template) |
| **Q&A** | Help with using Systema | Anyone |
| **Show & Tell** | Projects built with Systema, custom themes, extensions | Anyone |
| **Ideas** | Feature suggestions, informal brainstorming | Anyone |
| **General** | Everything else | Anyone |

**Why GitHub Discussions as primary:**
- Zero additional accounts required — contributors already have GitHub
- Searchable, linkable, and permanently archived
- Cross-references with issues and PRs work natively
- Lower barrier for first-time contributors than Discord (no invite link needed)
- Async-first — works across all time zones

### 7.2 Discord Server — Real-Time Chat

Discord is the secondary, real-time community space. It is for casual conversation, quick questions, and live collaboration.

**Channel structure:**

```
#announcements       — Release announcements (mirrors GitHub Discussions Announcements)
#general             — Casual discussion
#help                — Support questions (encouraged to move to GitHub Q&A for archival)
#contributing        — Coordination between contributors
#design-review       — Share screenshots/recordings for feedback
#showcase            — Projects built with Systema
#off-topic           — Non-Systema conversation
```

**Moderation:**
- Core Maintainers are Discord admins
- Collaborators are Discord moderators
- Bot auto-posts new releases from GitHub
- Code of Conduct applies equally in Discord

**Important policy:** Decisions are NOT made in Discord. If a Discord conversation reaches a conclusion that affects the project, it must be documented in a GitHub Discussion or issue. Discord is ephemeral; GitHub is the record.

### 7.3 Twitter/X — Announcements

The `@systema_dev` account posts:
- Release announcements (major and minor)
- Links to blog posts
- Community highlights (retweeting projects built with Systema)
- Conference talk announcements

Frequency: 2-4 posts per week maximum. No engagement bait, no threads for the sake of threads. Each post should have informational value.

### 7.4 Blog (on Documentation Site)

The documentation site hosts a blog section at `systema.dev/blog/` for:
- **Release posts**: Deep dives into what changed in a major or significant minor release
- **Technical deep dives**: How the color engine works, how tokens flow from DTCG to CSS, how DSD SSR works
- **Tutorials**: Building a theme, creating a custom component, integrating with Next.js
- **Community posts**: Guest posts from teams using Systema, case studies

Blog posts are written in MDX and live in the `docs/` directory. They are reviewed via PR like any other documentation.

### 7.5 YouTube — Video Content

A Systema YouTube channel hosts:
- **Video tutorials**: Screen recordings walking through common tasks
- **Conference talks**: Recordings of talks given about Systema at conferences
- **Release walkthroughs**: Video companion to major release blog posts
- **Community calls**: Recordings of periodic community calls (if held)

Video is supplementary, not primary. All information conveyed in videos must also exist in written documentation.

### 7.6 Newsletter (Optional — Monthly Digest)

An opt-in email newsletter sent monthly with:
- Summary of releases since last newsletter
- Links to new blog posts
- Community highlights
- Upcoming events or milestones

The newsletter is a convenience aggregator, not a primary channel. No exclusive content — everything in the newsletter is available on the docs site and GitHub.

---

## 8. Adoption & Migration

### 8.1 Migration Guides

Systema provides detailed migration guides for teams moving from other design systems. Each guide lives on the documentation site under `systema.dev/guides/migration/`.

#### From Bootstrap to Systema

| Bootstrap | Systema | Notes |
|---|---|---|
| `<button class="btn btn-primary">` | `<sys-button variant="primary">` | Class-based → attribute-based |
| `<div class="modal">` | `<sys-dialog>` | JavaScript plugin → native `<dialog>` |
| `<input class="form-control">` | `<sys-input>` | Class-based → Web Component |
| `$primary` (Sass variable) | `--sys-color-primary` (CSS custom property) | Sass → CSS custom properties |
| `<div class="d-flex gap-3">` | `<sys-stack gap="md">` | Utility classes → component attributes |
| Bootstrap grid | CSS Grid / `<sys-grid>` | 12-column grid → CSS-native layout |

Migration strategy:
1. Install Systema alongside Bootstrap (they do not conflict — different selectors).
2. Add Systema CSS tokens. Map Bootstrap Sass variables to Systema custom properties where possible.
3. Migrate components page by page, starting with simple components (buttons, badges) and moving to complex ones (modals, forms).
4. Remove Bootstrap when all components are migrated.

#### From Material UI / Material Web to Systema

| Material | Systema | Notes |
|---|---|---|
| `<md-filled-button>` | `<sys-button variant="primary">` | Similar Web Component model |
| `<md-dialog>` | `<sys-dialog>` | Both use native `<dialog>` |
| `<md-outlined-text-field>` | `<sys-input variant="outline">` | Similar API patterns |
| Material Design tokens | Systema DTCG tokens | Different token formats, similar concepts |
| `--md-sys-color-primary` | `--sys-color-primary` | Similar naming convention |

Migration strategy:
1. Both are Web Components — they can coexist in the same page.
2. Map Material Design tokens to Systema tokens. The naming is similar enough that a find-and-replace handles most cases.
3. Use the `systema migrate` CLI with a Material-to-Systema transform.
4. Migrate component by component. The API surface is similar enough that most migrations are straightforward.

#### From Shoelace / Web Awesome to Systema

| Shoelace | Systema | Notes |
|---|---|---|
| `<sl-button variant="primary">` | `<sys-button variant="primary">` | Nearly identical API |
| `<sl-dialog>` | `<sys-dialog>` | Similar structure |
| `<sl-input>` | `<sys-input>` | Similar structure |
| `--sl-color-primary-*` | `--sys-color-primary-*` | Different prefix, similar naming |
| Lit-based | Lit-based | Same rendering engine |

Migration strategy:
1. Both are Lit-based Web Components — the code structure is very similar.
2. Primary migration task: rename `sl-` prefix to `sys-` and update token prefixes.
3. A codemod handles the bulk of the migration.
4. Test ARIA and keyboard behavior after migration — implementation details may differ.

#### From shadcn/ui to Systema

| shadcn/ui | Systema | Notes |
|---|---|---|
| React components | Web Components | Framework-specific → framework-agnostic |
| Tailwind classes | CSS custom properties | Utility-first → token-first |
| Copy-paste model | Package install or copy mode | Similar ownership model available |
| Radix primitives | Systema core behaviors | Different behavior layer |

Migration strategy:
1. This is a larger migration because shadcn/ui is React-specific and Systema is framework-agnostic.
2. Use `@systema/react` wrappers for a gradual transition within React apps.
3. Migrate Tailwind tokens to Systema tokens. Systema can generate a Tailwind config from its tokens for coexistence.
4. Replace shadcn/ui components one at a time, starting with simple ones.

#### From Custom Design Systems to Systema

For teams migrating from a bespoke design system:

1. **Audit existing tokens**: Map existing design tokens to Systema's token architecture. The `systema tokens build` command can import tokens from various formats.
2. **Create a custom theme**: Use `systema theme` to generate a theme that matches existing brand colors.
3. **Incremental migration**: Install Systema alongside the existing system. Both can coexist — Web Components use Shadow DOM, so style isolation is built in.
4. **Component mapping**: Document which existing components map to which Systema components. Not everything will have a 1:1 mapping — some custom components may not have Systema equivalents and should remain custom.

### 8.2 Incremental Adoption Strategy

Systema is designed for incremental adoption. There is no "big bang" migration required.

**Phase 1: Tokens only** — Use `@systema/css` for design tokens and reset. Keep existing components.

```html
<link rel="stylesheet" href="@systema/css/tokens.css">
<link rel="stylesheet" href="@systema/css/reset.css">

<!-- Existing components use Systema tokens -->
<button style="background: var(--sys-color-primary); color: var(--sys-color-on-primary);">
  Save
</button>
```

**Phase 2: Component by component** — Replace individual components with Systema equivalents.

```html
<!-- Old -->
<button class="btn btn-primary">Save</button>

<!-- New (coexists with old) -->
<sys-button variant="primary">Save</sys-button>
```

**Phase 3: Full adoption** — Remove the old system when all components are migrated.

**Phase 4: Custom theme** — Create a branded theme using the color engine and token system.

### 8.3 Component-by-Component Migration Path

Recommended migration order (simplest to most complex):

1. **Badge, Separator, Visually Hidden** — Zero interactivity, pure display
2. **Button, Icon** — Simple interaction, high usage
3. **Card, Avatar** — Display containers
4. **Tooltip, Popover** — Overlay primitives
5. **Dialog** — Complex overlay
6. **Input, Textarea, Checkbox, Switch** — Form primitives
7. **Select, Radio Group, Slider** — Complex form components
8. **Tabs, Accordion, Menu** — Composite widgets
9. **Toast** — Notification system (may require app-level integration)

### 8.4 Token Migration Tools

The `systema tokens build` command supports importing tokens from common formats:

```bash
# Import from CSS custom properties
systema tokens import --from css --input existing-tokens.css

# Import from Sass variables
systema tokens import --from sass --input _variables.scss

# Import from JSON (generic key-value)
systema tokens import --from json --input tokens.json

# Import from Style Dictionary format
systema tokens import --from style-dictionary --input tokens/
```

The importer does its best to map existing tokens to Systema's DTCG structure. It generates a report of what was mapped automatically and what needs manual review.

### 8.5 Metrics for Tracking Adoption

| Metric | Source | Purpose |
|---|---|---|
| **npm weekly downloads** | npm registry | Overall adoption trend |
| **GitHub stars** | GitHub | Community interest (vanity, but correlated) |
| **GitHub forks** | GitHub | Active development interest |
| **Open issues / PRs** | GitHub | Community engagement health |
| **Time to first response** | GitHub (measured) | Maintainer responsiveness |
| **Contributor count** | GitHub | Community breadth |
| **Component usage** | Opt-in analytics (section 9) | Which components are actually used |
| **Bundle size impact** | Bundlephobia, size-limit | Performance footprint |
| **Storybook visits** | Docs site analytics | Developer exploration |
| **Discord members** | Discord | Real-time community size |
| **Documentation page views** | Docs site analytics | Which docs are most/least used |

These metrics are reviewed monthly by Core Maintainers to identify:
- Components that need more documentation (high usage, high support questions)
- Components that may be candidates for deprecation (near-zero usage)
- Documentation gaps (pages with high bounce rates)
- Community health trends

---

## 9. Usage Analytics (Opt-in)

### 9.1 Privacy-First Design

Systema does not track users by default. There is no runtime telemetry, no beacons, no analytics scripts injected into consuming applications.

All usage analytics are:
- **Opt-in**: Explicitly enabled by the user
- **Build-time only**: Analysis happens during build, not at runtime
- **Aggregate and anonymous**: No individual user data, no IP addresses, no device fingerprints
- **Transparent**: The exact data collected is documented and the collection code is open source

### 9.2 What Is Tracked (When Opted In)

| Data Point | How Collected | Why |
|---|---|---|
| Which `sys-*` components are imported | Static analysis of import statements | Identify most/least used components |
| Which attributes are used on each component | Static analysis of templates | Understand real-world API usage patterns |
| Systema package versions | Package.json reading | Track version adoption |
| Bundle size contribution | Build-time size analysis | Understand real-world size impact |
| Framework in use | Package.json/config detection | Prioritize framework integrations |

### 9.3 What Is NOT Tracked

- User behavior (clicks, navigation, page views)
- Personal information (IP, device, location)
- Business data (what the consuming application does)
- Anything at runtime

### 9.4 Implementation: Build-Time Analysis

The analytics tool is an optional CLI command and build plugin:

```bash
# CLI command (manual, one-time analysis)
systema analytics

# Output:
# Components used: sys-button (47 instances), sys-input (23), sys-dialog (12), ...
# Most used attributes: variant (89%), size (34%), disabled (21%)
# Bundle size contribution: 12.3 KB gzipped (Lit core + 8 components)
# Framework: Astro 5.x
#
# Share this anonymous data with the Systema team? (y/N)
```

```typescript
// Vite plugin (optional, runs at build time)
// vite.config.ts
import { systemaAnalytics } from '@systema/analytics';

export default {
  plugins: [
    systemaAnalytics({
      enabled: true,  // Must be explicitly enabled
      endpoint: 'https://telemetry.systema.dev/v1/report',
    }),
  ],
};
```

### 9.5 Why Collect This Data

Usage analytics serve the project, not any commercial interest:

- **Deprecation decisions**: If a component has near-zero usage across all reporting projects, it is a candidate for deprecation. Without data, this decision is guesswork.
- **API design**: If 90% of `sys-button` usage uses `variant="primary"`, maybe `primary` should be the default. Data informs defaults.
- **Documentation priorities**: If `sys-select` has the most support questions relative to its usage, its documentation needs improvement.
- **Performance priorities**: If `sys-dialog` is the most size-impactful component, it should be the first target for size optimization.

### 9.6 Data Handling

- Data is sent to a Systema-operated endpoint over HTTPS.
- No cookies, no local storage, no fingerprinting.
- Aggregate data is published quarterly in a transparency report on the documentation site.
- The collection endpoint's source code is open source.
- Any contributor can audit the data pipeline.

---

## 10. Quality Gates

### 10.1 Pull Request Requirements

Every pull request to `main` must pass all of the following automated checks before it can be merged:

| Check | Tool | Failure Means |
|---|---|---|
| **All tests pass** | Vitest (unit) + WTR (component) + axe-core (a11y) | Broken behavior or accessibility regression |
| **Type checking** | `tsc --noEmit` | Type errors in the codebase |
| **Linting** | ESLint (flat config) | Code quality or pattern violations |
| **CSS linting** | Stylelint | CSS quality or convention violations |
| **Formatting** | Prettier (`--check`) | Inconsistent formatting |
| **Bundle size** | size-limit | Size budget exceeded |
| **Visual regression** | Playwright screenshots or Chromatic | Unintended visual changes |
| **CEM generation** | `@custom-elements-manifest/analyzer` | API documentation out of sync with code |
| **Changeset present** | Changesets bot | Missing changelog entry (unless docs-only or CI-only change) |
| **Build succeeds** | `pnpm build` | Compilation errors |

All checks run in parallel where possible in the CI pipeline (see engineering strategy spec, section 10). Total CI time target: under 10 minutes for a typical PR.

### 10.2 Human Review Requirements

Beyond automated checks, certain changes require specific human reviews:

| Change Type | Code Review | Design Review | A11y Review |
|---|---|---|---|
| New component | Required (Core Maintainer) | Required | Required |
| Visual change (CSS, tokens) | Required (Collaborator+) | Required | Not required (unless interaction changes) |
| Token value change | Required (Collaborator+) | Required | Not required |
| Token structure change | Required (Core Maintainer) | Required | Not required |
| Interaction change | Required (Collaborator+) | Not required | Required |
| Bug fix (non-visual) | Required (Collaborator+) | Not required | Not required |
| Documentation | Required (Collaborator+) | Not required | Not required |
| CI/tooling | Required (Core Maintainer) | Not required | Not required |

**Design review** evaluates:
- Token usage (are the correct semantic tokens used?)
- Spacing and alignment (does the component follow the spatial system?)
- Visual consistency with other components
- Theme behavior (light and dark mode)
- Responsive behavior

**Accessibility review** evaluates:
- ARIA roles, states, and properties
- Keyboard navigation (all ARIA APG patterns implemented)
- Screen reader announcements (tested manually)
- Focus management (focus order, focus trapping for overlays)
- Color contrast (automatic via OKLCH engine, but verified)
- Reduced motion behavior
- Forced colors / high contrast mode behavior

### 10.3 Pre-Merge Checklist

For new components, reviewers verify all of the following before approving:

```
- [ ] RFC accepted and linked
- [ ] Component follows SysElement base class pattern
- [ ] All public attributes reflected to properties
- [ ] All CSS parts documented and named per convention
- [ ] All slots documented
- [ ] All custom events documented with types
- [ ] All CSS custom properties documented
- [ ] Tests: 95%+ line coverage, 90%+ branch coverage
- [ ] Tests: axe-core audit for every significant state
- [ ] Tests: keyboard navigation for all ARIA APG interactions
- [ ] Tests: form participation (if form-associated)
- [ ] Storybook: default story + all variants + edge cases
- [ ] Documentation: API reference complete
- [ ] Documentation: usage examples
- [ ] Documentation: accessibility notes
- [ ] Changeset: correct bump type and clear summary
- [ ] Bundle size: within budget
- [ ] Visual regression: screenshots captured
- [ ] CEM: accurately reflects the component API
```

### 10.4 Branch Protection Rules

The `main` branch is protected with the following rules:

- **Require pull request reviews**: Minimum 1 approval (2 for new components)
- **Require status checks to pass**: All CI checks listed in section 10.1
- **Require branches to be up to date**: PR branch must be rebased on latest `main`
- **Require linear history**: Squash merges only (clean, readable history)
- **Restrict pushes**: Only Core Maintainers can push directly (for urgent fixes only, with post-hoc PR)
- **No force pushes**: Force pushing to `main` is never allowed
- **Require conversation resolution**: All review comments must be resolved before merge

### 10.5 Continuous Quality Monitoring

Beyond per-PR checks, the following run on a schedule:

| Check | Schedule | Purpose |
|---|---|---|
| Full cross-browser test suite | Daily | Catch browser-update regressions |
| Dependency vulnerability scan | Daily (Dependabot) | Supply chain security |
| Performance benchmarks | Weekly | Detect performance drift |
| Link checking (docs site) | Weekly | Catch broken links |
| License compliance | On dependency changes | Ensure all dependencies are MIT-compatible |
| Accessibility audit (full suite) | Before every minor/major release | Comprehensive a11y validation |

---

## References

This specification was informed by the governance and community practices of the following projects:

- **GitHub Primer**: Developer-first design system with strong open-source collaboration
- **IBM Carbon Design System**: Apache 2.0 licensed, comprehensive contribution process
- **Adobe Spectrum**: Inclusive design focus, detailed design and interaction guidelines
- **Salesforce Lightning Design System**: Curator-based governance with structured design proposals
- **Shopify Polaris**: Cross-team contribution workflow with design proposals and quality gates
- **Shoelace / Web Awesome**: MIT-licensed Lit-based Web Components with community chat
- **shadcn/ui**: CLI-driven, copy-paste component model with community registries
- **Radix**: Headless component primitives with strong accessibility focus
- **Changesets**: Monorepo versioning and changelog generation
- **Contributor Covenant**: Code of conduct standard for open source communities
- **VS Code Custom Data Format**: Editor integration for web components
- **Custom Elements Manifest**: Machine-readable component API documentation
