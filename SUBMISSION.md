# Submission — Headless Media SDK + Component Library

**Candidate task:** Headless Media SDK + Component Library (take-home)
**Scope:** Web platform (React). See [Why React Native is out of scope](README.md#why-react-native-is-out-of-scope-here) in the README.

---

## Links

| #   | Item                                | Link                                               | Status     |
| --- | ----------------------------------- | -------------------------------------------------- | ---------- |
| 1   | GitHub repo                         | **https://github.com/ReeturajKumar/Pixecel-Media** | ✅ Live    |
| 2   | Deployed web app                    | _add your URL here once deployed_                  | ⏳ Pending |
| 3   | Deployed SDK docs (TypeDoc)         | _add your URL here once deployed_                  | ⏳ Pending |
| 4   | Deployed component docs (Storybook) | _add your URL here once deployed_                  | ⏳ Pending |
| 5   | AI chat transcript                  | _add a shareable link to this conversation_        | ⏳ Pending |

> Rows 2–4 build locally right now (`npm run build`, `npm run docs:sdk`,
> `npm run docs:components`) and just need a static host — see
> [Deploying](#deploying-rows-2-4) below. Row 5 needs you to share this
> conversation from wherever you're reading it and paste the link — that's
> not something that can be generated from inside the conversation itself.

---

## What this is

A framework-agnostic media SDK for Pexels (photos + videos), a headless
React component library, and the web app that wires them together —
demonstrating a strict layering rule: **data flows through one path,
display flows through another, and only the app is allowed to touch both.**

```
        app  ──────────────┬──────────────
         │                 │
         ▼                 ▼
      media-react   ⊘ never    media-ui-react
     (data/auth/events) talks   (headless UI)
         │             to each        │
         ▼             other          ▼
     media-core                  (nothing —
  (pure TS, zero UI)              pure props in)
```

## App flow

Search or leave the box empty to browse the curated/popular feed → results
land in an infinite-scroll grid → tap any item to open it full-size in a
keyboard-navigable Lightbox (image or video) → switch to Videos and toggle
into a vertical, swipeable Reels view → every view/download fires an SDK
event, logged by the SDK's own listener **and** shown independently in an
in-app Activity panel. Full diagram in the [README](README.md#app-flow).

## Self-assessment against the evaluation criteria

| Criteria                | What's there                                                                                                                                                                                                                                                                                                          |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Architecture**        | `core → wrapper → app` and `app → components` enforced by a build-blocking script (`scripts/check-boundaries.mjs`), verified live by injecting a fake violation and watching it fail, then reverting.                                                                                                                 |
| **SDK design**          | `media-core`: typed Pexels client (search/curated/pagination/single-item), `init({apiKey})` auth with no key leakage, a subscribe/unsubscribe event emitter (`view`/`download`, default console logger + independent app subscription), in-memory cache with request de-dupe, typed errors. Covered by 46 unit tests. |
| **Headless components** | `media-ui-react`'s Grid/Lightbox/Reel Swiper are hooks + prop-getters only — no shipped styles, no imports from `media-core` or the wrappers. Proven live in Storybook against fake data (zero SDK code on the page).                                                                                                 |
| **Skills quality**      | Two `SKILL.md` docs written against this codebase's actual hook/prop-getter names, not generic advice — and demonstrably used: adding video support to the Lightbox followed 3 explicit skill-doc rules, documented diff-by-diff in the [README](README.md#how-the-skill-docs-were-used).                             |
| **Judgment**            | React Native (`media-native`/`media-ui-native`) scoped out deliberately, with reasoning — see [README](README.md#why-react-native-is-out-of-scope-here). Nothing silently dropped; everything cut is named.                                                                                                           |

## Tech stack

TypeScript (strict) · React 18 · Vite · a single **modular monolith**
package (`src/core` / `src/react` / `src/ui` / `src/app`) instead of a
multi-package monorepo · Vitest + React Testing Library (46 tests) ·
Storybook (component docs) · TypeDoc (SDK docs) · ESLint (flat config,
`eslint-plugin-react-hooks` v7) + Prettier.

## AI-assisted vs. hand-written

Built with Claude Code (Sonnet 5) end to end — SDK, hooks, headless
components, the app, tests, tooling config, and documentation — from a plan
produced after reading the brief. Full disclosure and a reviewer checklist
in the [README](README.md#ai-assisted-vs-hand-written).

## What was cut, and why

- **React Native** (`media-native`, `media-ui-native`) — no submission link
  or evaluation-table row depends on it; `media-core`/`media-react`'s
  contracts are already platform-agnostic, so porting later is mechanical,
  not a redesign. Full reasoning in the README.
- Nothing else. The test suite and lint/format tooling that were originally
  scoped as "if time allows" got done.

## Deploying rows 2–4

```bash
npm run build            # -> dist/               (the app)
npm run docs:sdk         # -> dist-docs/sdk        (TypeDoc)
npm run docs:components  # -> storybook-static/    (Storybook)
```

Push each of those three folders to a static host (Vercel, Netlify, or
GitHub Pages all work — Vercel is the fewest steps via `vercel --prod` run
once per folder). Paste the resulting URLs into the table above before
submitting.

---

**Full technical documentation:** [README.md](README.md)
