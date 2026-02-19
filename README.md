# AI Analyst Dashboard — Implementation Notes

## Running the App

```bash
npx create-react-app ai-analyst-dashboard
cd ai-analyst-dashboard
# Replace src/App.js with the provided dashboard.jsx content
npm start
```

Or with Vite (recommended):

```bash
npm create vite@latest ai-analyst-dashboard -- --template react
cd ai-analyst-dashboard
npm install
# Replace src/App.jsx with the provided file
npm run dev
```

---

## Architecture Overview

The implementation is organized as a **single-file React module** for portability, but the internal structure strictly follows a **layered separation of concerns** that maps directly onto a scalable multi-file project.

### Layer 1 — Data & Side Effects (`useInsights`, `fetchInsights`)

```
fetchInsights()          ← pure async function, zero React coupling
useInsights()            ← hook: loading | data | error | refetch
```

`fetchInsights` is a plain async function that currently returns mock data after a simulated delay. Swapping it for a real API call requires changing exactly one line:

```js
// Before (mock)
const fetchInsights = () =>
  new Promise(resolve => setTimeout(() => resolve(MOCK_INSIGHTS), 1400));

// After (real API)
const fetchInsights = () =>
  fetch('/api/v1/insights').then(r => r.json());
```

`useInsights` encapsulates the entire async lifecycle (loading flag, error boundary, refetch trigger) so no component ever manages raw Promise state. In a larger codebase this is the integration point for **SWR** or **React Query** — the hook signature stays the same.

---

### Layer 2 — State Management

Two independent pieces of client state:

| Hook | Responsibility | Why separate? |
|---|---|---|
| `usePinnedInsights()` | Tracks which insight IDs are pinned | Pinned state must survive filter changes — storing it in a `Set<id>` outside the filtered list makes this trivially correct |
| `useState(filterHighOnly)` | UI filter flag | Local to `Dashboard`, no cross-cutting concerns |

**Key decision — pinning by ID, not by object reference.**  
The pinned sidebar derives its data from `allInsights.filter(i => pinnedIds.has(i.id))`. This means toggling the high-confidence filter (which changes which cards render in the feed) has zero effect on the pinned list — they draw from the same source array independently.

---

### Layer 3 — Theme (`ThemeContext`, `ThemeProvider`)

Theme is delivered via React Context rather than prop-drilling or a global store. The `vars` object maps both themes to CSS custom properties applied on the root `div`. This gives:

- **Zero re-renders on theme change** for leaf components that only read CSS vars
- **No external CSS file required** — self-contained for portability
- **Easy extension** — add a third theme by adding a key to `vars`

---

### Layer 4 — Component Hierarchy

```
App
└── ThemeProvider          (context: theme + toggle)
    └── Dashboard          (state: insights, filter, pins)
        ├── Header          (reads ThemeContext directly)
        ├── FilterBar       (controlled: filter flag in/out)
        ├── main
        │   ├── SkeletonCard × N   (loading state)
        │   ├── ErrorBanner        (error state)
        │   └── InsightCard × N    (happy path)
        └── Sidebar         (derived: allInsights + pinnedIds)
```

**Primitive components** (`ConfidenceBadge`, `ConfidenceBar`, `SourceTag`, `StatusPill`, `IconBtn`) are kept as dumb, props-in/JSX-out functions. They own no state and have no side effects — easy to unit test and reuse.

---

### Confidence Color System

Confidence scoring uses a three-tier classification with a single helper:

```js
function getConfidenceTier(score) {
  if (score >= 0.8) return 'high';   // green
  if (score >= 0.5) return 'med';    // yellow
  return 'low';                       // red
}
```

The tier string is the single source of truth — badge color, bar fill color, and sidebar accent all derive from it via `getConfidenceVars(tier)`. To adjust thresholds, change one function.

---

### Scalability Checklist

| Concern | Decision |
|---|---|
| **Real API** | Replace `fetchInsights()` body — hook API unchanged |
| **Auth headers** | Add to `fetchInsights()` only |
| **Pagination / infinite scroll** | Extend `useInsights` with cursor state |
| **Caching** | Drop-in replace `useInsights` internals with SWR or React Query |
| **Global pinned persistence** | Lift `usePinnedInsights` state to a context or Zustand store |
| **New source types** | Add entry to `getSourceIcon()` map |
| **New confidence tiers** | Add entry to `getConfidenceTier()` and `getConfidenceVars()` |
| **Testing** | `fetchInsights`, `getConfidenceTier`, `usePinnedInsights` are all independently unit-testable |

---

### What Was Deliberately Excluded

- **No TypeScript** — per the brief. The architecture above makes type-adding straightforward: every function signature and hook return is explicit.
- **No external state library** — the data shape is simple enough that `useState` + Context is proportionate. A Zustand or Jotai store would be the next step if pinned insights needed to sync across tabs or persist to `localStorage`.
- **No CSS-in-JS library** — inline styles + CSS variables keeps the bundle minimal and removes a build-time dependency, while still supporting theming.

---

## File Structure (multi-file expansion)

```
src/
├── api/
│   └── fetchInsights.js       ← pure async function
├── hooks/
│   ├── useInsights.js
│   └── usePinnedInsights.js
├── context/
│   └── ThemeContext.jsx
├── components/
│   ├── primitives/
│   │   ├── ConfidenceBadge.jsx
│   │   ├── ConfidenceBar.jsx
│   │   ├── SourceTag.jsx
│   │   └── StatusPill.jsx
│   ├── InsightCard.jsx
│   ├── SkeletonCard.jsx
│   ├── FilterBar.jsx
│   ├── Sidebar.jsx
│   └── Header.jsx
├── utils/
│   └── confidence.js          ← getConfidenceTier, getConfidenceVars
└── App.jsx
```