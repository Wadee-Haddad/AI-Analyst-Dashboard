# AI Analyst Dashboard

A single-page React dashboard that streams AI-generated insights from static JSON data stores, with dark/light theming, confidence scoring, and a pinned-insights sidebar.

---

## Tech Stack

| | |
|---|---|
| **Framework** | Create React App (react-scripts 5.0.1) |
| **React** | 19.2.4 |
| **Styling** | Inline styles + CSS custom properties (no CSS-in-JS library) |
| **Icons** | Inline SVG components (no icon library) |
| **Fonts** | DM Sans · DM Mono · DM Serif Display (Google Fonts) |
| **State** | useState + useContext (no external store) |
| **Data** | Static JSON files served from `public/json/` |

---

## Project Structure

```
ai-analyst-dashboard/
├── public/
│   ├── index.html
│   ├── favicon.ico
│   ├── logo192.png
│   ├── logo512.png
│   ├── manifest.json
│   ├── robots.txt
│   └── json/                   ← data stores (one file = one store)
│       ├── insights.json       ← insight cards fetched by the app
│       ├── sources.json        ← connected data sources (reference)
│       └── stats.json          ← aggregate counters (reference)
└── src/
    ├── App.js                  ← entire application (single-file)
    ├── index.js                ← React root mount
    ├── index.css               ← base reset only
    ├── reportWebVitals.js
    └── setupTests.js
```

---

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm start
```

The app runs at **http://localhost:3000**. The JSON files in `public/json/` are served automatically by the CRA dev server — no backend needed.

---

## Data Layer

Each file inside `public/json/` acts as an independent data store. The app fetches `insights.json` on load and on every manual refresh.

```
public/json/insights.json  →  fetched by fetchInsights()  →  useInsights()  →  Dashboard
```

### Swapping to a real API

Only one line needs to change in `App.js`:

```js
// Current (static JSON)
const fetchInsights = () =>
  fetch('/json/insights.json').then(res => res.json());

// Real API — hook signature and all components stay the same
const fetchInsights = () =>
  fetch('/api/v1/insights').then(res => res.json());
```

### insights.json shape

```json
[
  {
    "id": "uuid-1234",
    "meta": {
      "generated_at": "2024-02-14T10:00:00Z",
      "model_version": "v2.1",
      "confidence_score": 0.89
    },
    "payload": {
      "type": "text_summary",
      "content": "Sales increased by 15% due to new marketing channels.",
      "sources": ["campaign_report.pdf", "q3_financials.xlsx"]
    },
    "status": "completed"
  }
]
```

| Field | Type | Description |
|---|---|---|
| `id` | string | Unique identifier used for pinning |
| `meta.confidence_score` | number 0–1 | Drives badge color, bar fill, and sidebar accent |
| `meta.generated_at` | ISO string | Displayed as HH:MM in the card footer |
| `meta.model_version` | string | Displayed in the card footer |
| `payload.type` | `"text_summary"` \| `"alert"` | Card type label |
| `payload.content` | string | Main body text |
| `payload.sources` | string[] | File extensions become source tags (PDF, CSV, SQL, XLS) |
| `status` | `"completed"` \| `"processing"` | Drives the status chip |

---

## Architecture

The app is written as a **single file** (`App.js`) but follows a strict layered structure internally.

### Layer 1 — Data & Side Effects

```
fetchInsights()     pure async function, zero React coupling
useInsights()       hook: loading | data | error | refetch
```

`useInsights` manages the full async lifecycle (loading flag, error state, refetch trigger). It is the correct integration point for SWR or React Query if caching is needed — the hook return signature would stay the same.

### Layer 2 — State

| Hook | Responsibility |
|---|---|
| `useInsights()` | Async data, loading, error |
| `usePinnedInsights()` | Set of pinned insight IDs |
| `useState(filterOn)` | High-confidence filter toggle (local to Dashboard) |

Pinning is stored by **ID** (not object reference), so toggling the confidence filter has zero effect on the pinned list — both draw from the same source array independently.

### Layer 3 — Theme

Dark/light theme is delivered via `ThemeContext`. Both themes are defined as objects of CSS custom properties applied inline on the root `div`. Leaf components that only read CSS vars never re-render on theme change.

```
ThemeContext → VARS.dark / VARS.light → CSS custom properties on root div
```

### Layer 4 — Component Tree

```
App
└── ThemeProvider              context: theme + toggle
    └── Dashboard              state: insights, filter, pins
        ├── Header             reads ThemeContext (theme toggle + refresh)
        ├── StatsBar           derived stats from insights array
        ├── FilterBar          controlled toggle: high-confidence filter
        ├── main
        │   ├── Skeleton × 3   loading state
        │   ├── ErrorBanner    error state
        │   └── InsightCard × N happy path
        └── Sidebar            pinned insights (derived from allInsights + pinnedIds)
```

**Primitive components** — `Badge`, `Bar`, `Tag`, `StatusChip`, `Btn` — are stateless props-in/JSX-out functions with no side effects.

**SVG icons** — `PinIco`, `XIco`, `RefIco`, `SunIco`, `MoonIco`, `IcoChart`, `IcoActive`, `IcoZap`, `IcoAlert`, `IcoPinLarge` — are inline SVG components. No icon library dependency.

---

## Confidence Scoring

A three-tier system drives all visual confidence indicators:

```js
const getTier = (score) =>
  score >= 0.8 ? 'high' :   // green  — var(--g)
  score >= 0.5 ? 'med'  :   // yellow — var(--y)
                 'low';     // red    — var(--r)
```

The tier string is the single source of truth. Badge color, bar fill width, and sidebar left-accent all derive from it via `getTierVars(tier)`. To change thresholds, update `getTier` only.

---

## Theme Tokens

All colors are CSS custom properties scoped to the root div. Both themes are defined in the `VARS` object in `App.js`.

| Token | Role |
|---|---|
| `--bg` | Page background |
| `--surface` / `--surface-2` | Card and sidebar backgrounds |
| `--border` / `--border-h` | Default and hover border |
| `--tp` / `--ts` / `--tm` | Text: primary / secondary / muted |
| `--accent` / `--accent-g` | Blue accent and its ghost background |
| `--g` / `--gb` | Green (high confidence) + ghost |
| `--y` / `--yb` | Yellow (medium confidence) + ghost |
| `--r` / `--rb` | Red (low confidence / error) + ghost |
| `--sk` / `--sk2` | Skeleton shimmer colors |
| `--shad` | Card box-shadow |

---


## Available Scripts

```bash
npm start        # dev server at localhost:3000
npm run build    # production build → /build
npm test         # Jest + React Testing Library
```
