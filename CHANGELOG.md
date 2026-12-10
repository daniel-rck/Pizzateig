# Changelog

All notable changes to this project are documented here. The format loosely
follows Keep a Changelog; the app itself is unversioned (`0.0.0`, see
`docs/specs/` for the rationale) — entries are grouped by milestone.

## web-base 0.6.0 — oxlint + oxfmt, owned building blocks

### Changed

- Lint and format moved from Biome to oxlint + oxfmt (`bun run lint` is
  `oxlint && oxfmt --check`); Biome and its configs are gone.
- The app sits on web-base 0.6.0: the layout primitives, `tokens.css`, the
  service-worker base, the worker router, the storage helpers, the error and
  404 pages and the test setup are owned files; `web-base check --strict`
  passes. `theme.css` keeps only the accent hue (50) and the warm palette.
- A new service-worker version now waits for the user: an „Update verfügbar"
  prompt offers „Neu laden" instead of activating under an open page.
- Security headers (CSP, HSTS, Permissions-Policy, …) moved from the Worker
  to `public/_headers`; static assets are served without invoking the Worker
  (`run_worker_first` is gone). A stale `/assets/*` URL now answers 404.
- Unknown URLs show a „Seite nicht gefunden" page inside the shell; route
  errors render an error page with „Neu laden".
- Accent shades are one step darker for WCAG AA contrast (web-base tokens);
  `theme_color` is `#aa3100`. Dark-mode subtle text is lighter (0.56 → 0.62).
- The header shows an offline badge; the header title is no longer the page's
  `<h1>` — „Rezepte" is, and the calculator carries a visually hidden one.
- CI pins the reusable workflows to `@v0.6.0` (Dependabot raises the tag).

## v1.0.2 — UX-Politur & Updates

### Fixed

- The yeast amount in the result sheet was rounded to whole grams, so small
  doses (e.g. dry yeast for a two-day plan) showed as "0 g"; it now uses one
  decimal like the preset previews.
- The result sheet respects the iOS safe area and no longer covers the bottom
  nav; on desktop it sits beside the sidebar instead of over it.
- Saving or deleting a recipe no longer fails silently on storage errors; a
  toast reports it, and double submits are blocked while IndexedDB writes.
- Ferment preset highlighting follows the plan values, so "Neu" or opening
  "Eigener Plan" can no longer leave no preset marked.

### Changed

- The collapsed result sheet shows the yeast amount and has Speichern/Teilen
  icon buttons — no need to expand it first. Escape collapses it.
- "Neu" asks before discarding the loaded recipe's unsaved changes.
- Toasts are app-wide: loading and deleting a recipe now confirm too.
- The delete button in the recipe list has a 44 px touch target.
- Dependencies bumped within their ranges (React 19.3, Vite 8.3, lucide,
  react-router, Biome, wrangler, types); a stale nested Vite copy under
  vitest was dropped from the lockfile. Vitest 5 is left for a separate step.

## v1.0.1 — Härtung & Politur

### Fixed

- Shared `#r=` payloads are clamped to the UI value ranges on decode; hostile
  links can no longer produce infinite/negative gram amounts.
- The auto yeast suggestion is capped at 3 % — very short cold-only plans
  previously suggested absurd doses.
- Switching fresh⇄dry with a manual yeast override now converts the
  percentage so the physical dose stays equivalent.
- Loading or saving a recipe clears a lingering `#r=` share hash, so a reload
  no longer re-imports the stale shared draft.
- New **Neu** action in the result sheet detaches from a loaded recipe;
  previously every save overwrote the loaded recipe in place.
- Theme persistence no longer crashes in private-browsing modes.
- The reactive recipe list is latest-wins; overlapping refreshes can no
  longer show stale data.

### Changed

- A11y: modal dialogs use `aria-modal` with a focus trap and safe initial
  focus; chip groups use screen-reader legends; subtle text now passes
  WCAG AA contrast in light mode.
- The last English label ("Custom") is now "Eigener Stil".
- The worker sends security headers (strict CSP with a hashed inline theme
  script, nosniff, Referrer-Policy, Permissions-Policy) on all responses via
  `run_worker_first`; `/healthz` is `no-store`.
- CI runs explicit lint/typecheck/test/build steps instead of an unpinned
  reusable workflow; new worker tests cover routing and headers.
- PWA manifest: stable `id`/`scope`, the manifest itself is precached, and
  the installed-app identity is capitalized ("Pizzateig").
- Dead code removed (unused SW message handler, theme-script export, unused
  design tokens); ferment preset previews are memoized.

## v1 — Initial release

### Added

- Baker's-percent dough calculator: flour, water, salt, oil and yeast derived
  live from style, ball count, ball weight and the ferment plan (no
  "calculate" button).
- Physically-grounded Q10 yeast suggestion (`dough.ts`), with fresh⇄dry
  conversion and an auto/manual mode. Two documented, tunable knobs: `Q10`
  and the per-style trieb-dose constant `K`.
- Dough-style presets (Napoletana, Teglia, New York, Pan, Custom) with
  sensible hydration/salt/oil/ball-weight defaults.
- Mobile-first UI: style chips, steppers, ferment-plan preset cards with inline
  yeast preview, a custom-plan slider panel, a fine-tuning accordion, and a
  sticky live result sheet with a bake timeline.
- Local persistence via IndexedDB (`idb`) with a reactive recipe list; save,
  load, update and delete recipes.
- Recipe sharing through a URL-hash codec (`#r=…`) with the Web Share API and a
  copy-link fallback; incoming shared links prefill the draft with a save
  prompt.
- Installable, offline-capable PWA: manifest, orange pizza icons, Workbox
  precache and a navigation fallback for client-side routes.
