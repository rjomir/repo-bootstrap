---
name: frontend
description: Frontend review checklist and conventions — components, server/client boundaries, data fetching, forms, accessibility, i18n, performance and styling. Use when reviewing or building UI code.
---

# Frontend baseline

## Review checklist (rank each finding high / medium / low)

**Correctness and states**
- Every data-driven view has loading, empty and error states.
- Forms: client validation mirrors the server schema (share it when possible),
  submit button disabled while pending, server errors shown next to the field,
  no double submit.
- No secrets or server-only env vars in client bundles (only `NEXT_PUBLIC_*` /
  `VITE_*` style public vars).

**Accessibility (WCAG 2.2 AA basics)**
- Every input has a label; buttons are `<button>`, links are `<a href>`.
- Images have meaningful `alt` (or `alt=""` if decorative).
- Visible focus, logical tab order, dialogs trap and restore focus, `Esc` closes.
- Colour contrast ≥ 4.5:1 for text; information not by colour alone.
- One `<h1>` per page, headings in order, landmarks (`header`, `nav`, `main`, `footer`).
- `lang` on `<html>` matches the active locale.

**Performance**
- Ship less JavaScript: in React Server Component frameworks keep components on
  the server unless they need state/effects/browser APIs; push `"use client"`
  down to the leaves.
- Images through the framework's image component with sizes; above-the-fold
  image prioritized, others lazy.
- Fonts via the framework's font loader (no layout shift).
- Lists virtualized or paginated past ~100 items; heavy widgets loaded lazily.
- No data fetching waterfalls (parallel fetches, or fetch on the server).

**Structure**
- Shared UI in one place (`components/ui` or the project's equivalent); no
  copy-pasted variants of the same component.
- Components < ~200 lines; logic in hooks or helpers, not in JSX.
- One styling approach (e.g. Tailwind + a `cn()` helper); no dead CSS.
- One form library and one validation library across the app.

**i18n**
- No hard-coded user-facing strings when the app is translated; keys exist in
  every locale file; dates, numbers and currency formatted with `Intl` for the
  active locale.

**SEO (public sites)**
- Title and description per page, canonical URL, Open Graph image, sitemap and
  robots, structured data for products/articles where relevant.

## Framework notes
- **Next.js App Router:** `loading.tsx` / `error.tsx` / `not-found.tsx` per
  segment where useful; `generateMetadata` for dynamic pages; `next/image`,
  `next/font`; avoid `useEffect` fetching when a server component can fetch.
- **React Router / Remix:** loaders and actions for data; `ErrorBoundary` per route.
- **Vue/Nuxt:** composables for logic; `useFetch`/`useAsyncData` with keys.

## Review file format
`docs/bootstrap/review-frontend.md`: frontend map, then a table
| severity | file:line | problem | fix | status (fixed / open) |,
then `FOR OTHER AGENTS`.
