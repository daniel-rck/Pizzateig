# Claude-Code-Hinweise für Pizzateig

Teigrechner für Pizza: Personen, Stil, Zeit und Temperatur rein, Mengen und
Hefe raus. Rezepte liegen lokal im Browser oder stecken in einem geteilten
Link. Kein Account, kein Backend, keine Telemetrie.

## Quelle der Wahrheit

1. **`docs/specs/pizzateig.md`** — die App-Spec. Vor jeder Arbeit lesen; bei
   Designänderungen im selben Change aktualisieren (living document).
   `docs/specs/PLAN.md` ist nur noch Historie: alle Phasen sind umgesetzt, auch
   wenn die Checkboxen offen stehen.
2. **Foundation [`daniel-rck/web-base`](https://github.com/daniel-rck/web-base)**
   — Stack, Layout-System, Storage-/PWA-/Router-/CI-Konventionen. Bei
   ungeklärten Entscheidungen die minimale, zu den bestehenden Mustern passende
   Variante wählen. Scaffolding & Updates über die CLI
   (`bunx github:daniel-rck/web-base …`), nicht von Hand kopieren.
   `.github/workflows/ci.yml` fährt den Drift-Guard `web-base-check` mit
   `strict: true` — wer eine *owned* Datei anfasst, bricht die CI.

## Quality Gates

Vor jedem Commit grün halten:

```bash
bun run lint        # oxlint + oxfmt --check
bun run typecheck   # tsc (App + SW + Worker)
bun run test        # Vitest
bun run build       # SPA + PWA
```

## Konventionen (gemäß web-base)

- **Bun** als Runtime & Package-Manager (kein npm/yarn-Lockfile).
- **oxlint + oxfmt** für Lint + Format. `oxlint.base.json` und `.oxfmtrc.json`
  gehören web-base; App-Regeln in `.oxlintrc.json`, Format-Ausnahmen in
  `.prettierignore`.
- **TypeScript 7 strict** inkl. `noUncheckedIndexedAccess`;
  `verbatimModuleSyntax` (→ `import type`); `type` statt `interface`.
- **Deutsche UI + README, englischer Quellcode** (Bezeichner, Kommentare,
  Commits, `docs/specs/`).
- **App-Daten in IndexedDB** (`src/lib/db/`), `localStorage` nur für das Theme.
- Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`).

## App-spezifische Leitplanken

- **Bäckerprozente als Anteil, Mehl = 1.0.** Alle Prozentwerte in
  `src/types/recipe.ts` sind Brüche (`0.65` = 65 %), nie ganze Prozent.
  Umgerechnet wird nur in der Anzeige.
- **`src/lib/dough.ts` ist rein und getestet** (kein DOM, kein React). Gramm
  werden auf 1 g gerundet, Hefe auf 0,1 g.
- **Hefemodell: `Q10 = 5.6` ist Absicht**, kein Tippfehler für 2 — so passt die
  Kühlgare (Spec §3.2). Hefe = `k / effektive Stunden bei 20 °C`, gedeckelt auf
  3 % Frischhefe, Trockenhefe = × 0,33. Stellschrauben sind nur `Q10` und das
  `k` je Stil in `src/lib/styles.ts`; jede Änderung dort verschiebt die
  Hefemenge gespeicherter und geteilter Rezepte.
- **Share-Link** (`src/lib/share.ts`): `#r=<base64url(JSON)>` mit kurzen Keys
  und `v: 1`. Links sind im Umlauf — Keys nie umdeuten; ein inkompatibles
  Format bekommt eine neue Version neben der alten. `decodeDraft` behandelt den
  Hash als fremde Eingabe: prüfen, auf `LIMITS` klemmen, sonst `null`. `LIMITS`
  spiegelt die min/max der Regler in der UI — beides zusammen ändern.
- **Ein geöffneter Link füllt nur den Entwurf** (`src/state/DraftContext.tsx`),
  gespeichert wird erst auf Knopfdruck. Läuft die App im selben Tab schon, lädt
  der Browser nicht neu: Dann kommt der Link nur über `hashchange` an.
- **`currentRecipeId` entscheidet zwischen „Speichern“ und „Aktualisieren“.** Wer
  den Entwurf ersetzt oder ein Rezept löscht, muss es mit zurücksetzen.
- **IndexedDB** (`src/lib/db/db.ts`): Name `pizzateig`, Version 1, Store
  `recipes`. Den Namen nie ändern (leert die Daten), einen ausgelieferten
  Upgrade-Schritt nie editieren, sondern Version erhöhen und Stufe anhängen.
- **`preferment`, `notes` und Hefetyp `sourdough`** stehen für v1.1 im Schema
  und haben keine UI. Nicht als toten Code entfernen.
- **Akzent ist `--accent-h: 50`**, `theme_color` `#aa3100` in `vite.config.ts`
  und `index.html` — alle drei zusammen ändern.
- **Keine Netzwerk-Requests.** Die CSP in `public/_headers` erlaubt nur
  `'self'`; kein Inline-`<script>` in `index.html`. Der Worker hat keine API,
  `handleApi` antwortet immer 404.

## Bewusste Abweichungen

- **Warme Palette**: `src/lib/ui/theme.css` überschreibt neben dem Akzent auch
  die Neutralen (Hue 65) und bringt eigene Effekte mit (`.slider-warm`,
  `--shadow-warm`). Der Dark-Block steht dort doppelt (OS-Präferenz und
  `data-theme="dark"`) — beide synchron halten.
- **`src/lib/ui/index.ts`** exportiert zusätzlich das app-eigene
  `useFocusTrap.ts`.
- **`web-base-check` läuft ohne `pins`**: einige Abhängigkeiten stehen über
  web-bases Pin-Tabelle. `web-base pins --apply` würde sie zurückstufen.
