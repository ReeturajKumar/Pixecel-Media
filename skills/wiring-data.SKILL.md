---
name: wiring-data
description: How to wire up media-react (provider, hooks, auth, events) to fetch and browse Pexels photos/videos. Use this whenever a component needs media data, loading/pagination state, or needs to react to SDK activity events — before writing any fetch/state code by hand.
---

# Wiring data with media-react

`media-react` is the only layer that talks to `media-core`. Never import from
`../core` (or any path containing `/core/`) inside `src/app`. If you need a
core type, import it from `../react` — it re-exports what the app needs.

## 1. The app is already wrapped in `<MediaProvider>`

`src/app/main.tsx` wraps `<App />` in:

```tsx
<MediaProvider config={{ apiKey: import.meta.env.VITE_PEXELS_API_KEY }}>
```

Do not create a second `MediaProvider`, and do not call `createMediaCore`
directly anywhere under `src/app` or `src/ui` — the API key must only ever
be read in `main.tsx`. If a hook needs the client, it calls
`useMediaCoreClient()` (from `media-react`), not `createMediaCore()` itself.

## 2. Fetching a list — always `useSearch`, never a raw `fetch`

```tsx
import { useSearch } from '../react';

const { items, loading, error, hasMore, loadMore } = useSearch({
  query,          // '' (or omitted) means "browse curated/popular", not "no results"
  kind: 'photos', // or 'videos'
  perPage: 20,    // optional, defaults to 20
});
```

- `items` accumulates across pages — page 1 replaces it, `loadMore()` appends.
- Changing `query` or `kind` auto-resets to page 1. Don't manually clear `items`.
- `hasMore` is `false` once `nextPage` comes back `null` — gate "Load more" UI on it.
- Stale requests are already discarded internally (a request-id ref guards
  against a slow page-1 response landing after a newer query). Don't add your
  own cancellation logic on top of this hook.

## 3. Fetching one item — `useMediaItem`, not `items.find(...)`

```tsx
const { item, loading, error } = useMediaItem(id, 'photos'); // pass null id to skip fetching
```

Use this only when you need an item that ISN'T already in a list you fetched
with `useSearch` (e.g. a deep link to a single photo). If the item is already
in `items`, just index into that array — don't refetch it.

## 4. Firing activity events — `useMediaActions`, at the moment of the real action

```tsx
const { trackView, trackDownload } = useMediaActions();

// call trackView when the item is actually shown to the user (e.g. lightbox open),
// not on hover, not on mount of the whole grid.
trackView(photo);

// call trackDownload on the real download action, not on trackView.
trackDownload(photo);
```

These map to `media-core`'s event emitter (`view` / `download`). A default
console listener is already wired up inside `MediaCoreClient` — you do not
need to `console.log` these yourself.

## 5. Listening for activity independently — `useMediaEvents`

Use this for anything beyond the console — an activity panel, analytics, etc.
It does **not** replace the default logger; both fire.

```tsx
useMediaEvents('view', (payload) => {
  // payload: { itemId: string, kind: 'photos' | 'videos' }
});
```

The handler doesn't need `useCallback` — identity changes don't resubscribe
(it's stored in a ref internally). Don't wrap it in `useMemo`/`useCallback`
"to be safe"; it's unnecessary here and the hook already handles it.

## Common mistakes to avoid

- **Importing `media-core` directly in app code.** If TypeScript complains a
  type is missing, add it to the re-export list in `src/react/index.ts`
  instead of reaching past the wrapper.
- **Treating an empty query as "no results."** `useSearch({ query: '' })` is
  the curated/popular browse feed, not an empty state.
- **Re-implementing pagination.** `useSearch` already tracks `page`/`nextPage`
  internally — don't add a second `page` state in the component.
- **Calling `trackView` on every render or on hover.** It should correspond to
  one real user action per call, since it drives the activity log/analytics.
- **Putting business logic in a component under `src/ui`.** If you're about
  to import `useSearch` or any `media-react` hook inside `src/ui/**`, stop —
  that's a boundary violation `npm run check:boundaries` will fail on.
