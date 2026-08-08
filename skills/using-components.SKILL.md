---
name: using-components
description: How to consume media-ui-react's headless components (Grid, Lightbox, Reel Swiper) — the prop-getter contract, what CSS you must supply yourself, and the accessibility behavior already built in. Use this before writing any grid/lightbox/swiper markup in src/app.
---

# Using media-ui-react's components

Everything in `src/ui` is headless: no shipped styles, and the hooks take
plain data/callbacks as arguments — they know nothing about Pexels or
`media-core`. Never import from `../react` or `../core` inside `src/ui`.
All markup and CSS live in `src/app`.

## The prop-getter contract

Every hook returns `get*Props()` functions, not JSX. Call them and spread
the result onto **your own** element:

```tsx
const { getGridProps, getItemProps, getLoadMoreTriggerProps } = useGrid({
  hasMore, loading, onLoadMore,
});

<ul {...getGridProps()}>
  {items.map((item, i) => (
    <li key={item.id} {...getItemProps(i)}>...</li>
  ))}
</ul>
<div {...getLoadMoreTriggerProps()} />
```

Don't destructure individual fields out of a `get*Props()` result and hand-pick
which ones to apply ("I'll skip the `role` since I don't need it") — spread
the whole object. The a11y/behavior wiring only works if every field lands
on the element.

## Grid — `useGrid`

- `getLoadMoreTriggerProps()` must be spread onto **its own element** placed
  after the last grid item (not onto the `<ul>` itself) — it's an
  `IntersectionObserver` sentinel, and needs to be a real node that scrolls
  into view.
- The hook fires `onLoadMore` on its own; don't also wire a manual
  "Load more" button unless you want a second, redundant one.
- No layout CSS is provided. Grid columns, gaps, card styling — all yours.

## Lightbox — `useLightbox`

- Escape / ArrowLeft / ArrowRight are already bound globally while it's
  open — don't add your own `keydown` listener on top of it, you'll get
  double navigation.
- `getOverlayProps()` includes `role="dialog"`, `aria-modal`, and a `ref`
  the hook focuses on open. Put it on the outermost overlay element, not on
  the `<figure>`/image inside it.
- Closing returns focus to whatever triggered the open automatically (via
  `document.activeElement` captured in `open()`). Don't manually
  `.focus()` the trigger yourself afterward — you'll fight the hook.
- The hook has no idea what "next" content looks like — it only tracks an
  index and exposes `getNextButtonProps()` / `getPrevButtonProps()`
  (already `disabled` at the array bounds). You render the image/video for
  the current index.

## Reel Swiper — `useReelSwiper`

- **You must supply the snap CSS yourself** — this is the one place it's
  easy to assume the hook does more than it does:
  - Container: `scroll-snap-type: y mandatory; overflow-y: auto;`
  - Each item: `scroll-snap-align: start;`

  Without that CSS, `activeIndex` still updates correctly (it's driven by
  `IntersectionObserver`, not by the snap behavior), but the paging won't
  feel like a reel — it'll just scroll.

- `getItemProps(index)` returns a **callback ref**, not an object ref — don't
  wrap it in your own `useRef` and pass that instead; call the returned
  function through as-is (`ref={getItemProps(index).ref}` inside your own
  ref callback if you need to compose it with something else).
- `data-active="true"` is set on the current item via `getItemProps` — use
  that attribute for any "is this the active reel item" styling/logic (e.g.
  autoplay), rather than re-deriving it from scroll position yourself.

## Styling contract, in one line

If you're adding a `style` prop or a class with visual rules (color, font,
border, shadow) inside `src/ui`, stop — that belongs in `src/app/styles`.
The only exception is _behavioral_ layout the interaction itself depends on
(there isn't one currently shipped; scroll-snap was deliberately left to the
app, per above).

## Accessibility already handled vs. your job

| Behavior                                        | Built in?                                          |
| ----------------------------------------------- | -------------------------------------------------- |
| Dialog role/aria-modal on lightbox              | ✅ via `getOverlayProps()`                         |
| Keyboard nav in lightbox (Esc/←/→)              | ✅ automatic while open                            |
| Focus trap / return-to-trigger                  | ✅ automatic                                       |
| Grid `list`/`listitem` roles                    | ✅ via `getGridProps()`/`getItemProps()`           |
| Alt text on images                              | ❌ your job — pull from the item's own `alt` field |
| Visible focus states (`:focus-visible` styling) | ❌ your job — CSS only                             |
| Reel swiper snap CSS                            | ❌ your job — see above                            |
