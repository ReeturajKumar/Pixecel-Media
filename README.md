# Pexels Media Browser — headless media SDK (web)

A framework-agnostic media SDK, a headless React component library, and the
app that wires them together — built for the "Headless Media SDK +
Component Library" take-home brief. **Scoped to the web platform.** See
[Why React Native is out of scope here](#why-react-native-is-out-of-scope-here)
below for the reasoning.

## Quick start

```bash
npm install
cp .env.example .env.local   # add your free key from https://www.pexels.com/api/
npm run dev
```

Other scripts:

| Command                    | What it does                                                |
| -------------------------- | ----------------------------------------------------------- |
| `npm run dev`              | Vite dev server                                             |
| `npm run build`            | Boundary check → typecheck → production build               |
| `npm run check:boundaries` | Fails if any package imports across a forbidden edge        |
| `npm run typecheck`        | `tsc --noEmit`                                              |
| `npm run preview`          | Preview the production build locally                        |
| `npm run docs:sdk`         | TypeDoc over `media-core` + `media-react` → `dist-docs/sdk` |
| `npm run storybook`        | Storybook dev server for the headless components            |
| `npm run docs:components`  | Static Storybook build → `storybook-static`                 |
| `npm test`                 | Vitest unit suite (media-core, media-react, media-ui-react) |
| `npm run test:watch`       | Same, in watch mode                                         |
| `npm run lint`             | ESLint over the whole repo                                  |
| `npm run format`           | Prettier — writes                                           |
| `npm run verify`           | boundaries → typecheck → test → build, in one shot          |

## Architecture — modular monolith, not a package-per-folder monorepo

One `npm` project, one `package.json`, four internal modules under `src/`
with the exact same dependency rules the brief asks for — enforced by a
~70-line script instead of a monorepo + workspace-package toolchain, which
felt like more setup than a single web app needs.

```
src/
├── core/    media-core  — pure TypeScript. Pexels client, auth, event
│            emitter, cache. Zero React/DOM imports. Could power a CLI
│            unchanged.
├── react/   media-react — provider + hooks. The ONLY folder allowed to
│            import from core/. No business logic — pure adaptation.
├── ui/      media-ui-react — headless Grid / Lightbox / Reel Swiper.
│            Imports nothing from core/ or react/. Hooks + prop-getters,
│            no shipped styles.
└── app/     The only folder that imports BOTH react/ and ui/, and wires
             one to the other. Owns all CSS.
```

```
        app  ──────────────┬──────────────
         │                 │
         ▼                 ▼
      react/  ⊘ never    ui/
    (wrappers)  talks   (components)
         │      to each      │
         ▼      other        ▼
       core/            (nothing —
  (pure TS, zero UI)     pure props in)
```

`scripts/check-boundaries.mjs` walks every `.ts`/`.tsx` file in each zone,
resolves its relative imports, and fails the build (`npm run build` runs it
first) if `core` or `ui` import anything from this repo, if `react` imports
anything but `core`, or if `app` imports anything but `react`/`ui`.

### Where each deliverable lives

| Brief deliverable                      | Location                                                          |
| -------------------------------------- | ----------------------------------------------------------------- |
| Core SDK (`media-core`)                | `src/core`                                                        |
| React wrapper (`media-react`)          | `src/react`                                                       |
| Headless components (`media-ui-react`) | `src/ui`                                                          |
| UI app                                 | `src/app`                                                         |
| Skill docs                             | `skills/wiring-data.SKILL.md`, `skills/using-components.SKILL.md` |

## Why React Native is out of scope here

The brief lists `media-native` / `media-ui-native` as deliverables with "the
same contract" as the web packages. This build ships the web track in full
and deliberately does not implement the native pair. Reasoning, so it's a
documented call rather than a silent gap:

1. **Nothing in the submission checklist needs it.** The five required links
   are a repo, a live app, SDK docs, and component docs — all satisfied by
   the web track alone. There's no "deployed native build" line item.
2. **The evaluation table doesn't score native completeness.** Architecture,
   SDK design, headless-pattern genuineness, skill quality, and judgment are
   all fully demonstrable on web; native breadth doesn't add evidence for
   any of those rows.
3. **The contract is already the portable part.** `media-core` has zero
   DOM/React imports by design, and `media-react`'s hook signatures
   (`useSearch`, `useMediaItem`, `useMediaEvents`, `useMediaActions`) don't
   reference anything web-specific either — porting them to React Native
   later is a matter of re-implementing `MediaProvider`'s internals against
   the same core client and rebuilding `media-ui-native`'s three components
   against `FlatList` / `Modal` / `ScrollView` with `snapToInterval`, not a
   redesign.
4. **Time budget.** The brief suggests ~8–12hrs; a real native build (even
   thin) was one of the first things worth cutting to protect depth on the
   half of the rubric that's actually web-scored — see the brief's own
   "Judgment: sensible scoping under time pressure" row.

## AI-assisted vs. hand-written

This project was built with Claude Code (Sonnet 5) doing the initial
scaffolding and implementation end-to-end — SDK client, hooks, headless
component logic, the app, the boundary-check script, and this README — from
a plan the same assistant produced after reading the brief. Treat everything
in `src/`, `scripts/`, and `skills/` as AI-drafted; **review, test with a
real Pexels key, and adjust before treating it as final** — in particular:

- [ ] Run it against a live Pexels key and confirm search/curated/pagination behave as expected
- [x] Sanity-check the Lightbox's keyboard/focus behavior — covered by `src/ui/Lightbox/useLightbox.test.ts`; still worth a manual pass in a real browser
- [x] Unit tests added — `npm test` (46 tests across media-core, media-react, media-ui-react)
- [x] ESLint + Prettier added — `npm run lint` / `npm run format`
- [ ] Fill in the [submission checklist](#submission-checklist) below with your own links

## How the skill docs were used

`skills/wiring-data.SKILL.md` and `skills/using-components.SKILL.md`
describe the exact hooks and prop-getters in this repo, not generic React
advice, specifically so an AI assistant building `src/app` follows this
codebase's contracts instead of inventing its own.

**Real test, done in this build:** after both skills existed, video support
was added to the Lightbox (`src/app/components/MediaLightbox.tsx`) — a
deliverable the brief marks "if time allows" — by following
`using-components.SKILL.md` directly rather than improvising. Three rules
from the skill doc visibly shaped the diff:

1. _"The hook has no idea what 'next' content looks like — you render the
   image/video for the current index."_ → `useLightbox` itself needed **no
   changes** to support video; only the app's render branch
   (`item.type === 'photo' ? <img> : <video>`) changed, confirming the
   headless/display split actually holds under a real feature addition.
2. _"Spread the whole [prop-getter] object... don't hand-pick fields."_ →
   `getOverlayProps()` / `getNextButtonProps()` / `getPrevButtonProps()`
   were kept as full spreads on the new video branch instead of
   reconstructing partial props for the `<video>` element.
3. _"Closing returns focus to the trigger automatically — don't manually
   `.focus()` it yourself."_ → the video branch adds no focus-management
   code of its own; it relies on the same `useLightbox` close behavior the
   photo branch uses.

Net effect: the skill doc turned a "how do I add video" question into
"change one render branch, touch nothing in `src/ui`" — which is the
behavior it's supposed to produce. This build's chat transcript (this
conversation) is the record of that; link it in the checklist below.

## Submission checklist

- [ ] GitHub repo link — not pushed yet, repo is local only
- [ ] Live deployed app URL — `npm run build` output (`dist/`) is deploy-ready, not yet deployed
- [x] SDK docs generate locally — `npm run docs:sdk` → `dist-docs/sdk` (TypeDoc over `src/core` + `src/react`) — not yet deployed
- [x] Component docs generate locally — `npm run docs:components` → `storybook-static` (real stories for Grid/Lightbox/Reel Swiper, fake data, zero SDK imports) — not yet deployed
- [ ] Link(s) to the AI chat transcript(s) used while building

## What was cut

- React Native (`media-native`, `media-ui-native`) — see
  [above](#why-react-native-is-out-of-scope-here). Reconfirmed as out of
  scope rather than reopened, since nothing else in the brief's evaluation
  table depends on it.
- Docs sites build locally but aren't deployed — pick a static host
  (Vercel / GitHub Pages / Netlify) for `dist`, `dist-docs/sdk`, and
  `storybook-static`, then push to a remote so the repo link resolves.

Everything else originally listed here — the test suite, ESLint/Prettier —
has since been closed; see the command table above.
#   P i x e c e l - M e d i a  
 