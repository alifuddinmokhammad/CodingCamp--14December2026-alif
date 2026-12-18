# Design Document

## Overview

The To-Do List Life Dashboard is a zero-dependency, single-page web app. One HTML file (`index.html`) loads one stylesheet (`css/style.css`) and one JavaScript module (`js/app.js`). Every widget is initialised on `DOMContentLoaded`. All state is held in memory and synchronised to `localStorage` after every mutation. No build step, bundler, or framework is involved.

### Key Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| State model | Plain JS objects + arrays | Matches Local Storage's JSON serialisation without extra ceremony |
| Timer implementation | `setInterval` (1 s) | Straightforward; accuracy is sufficient for a Pomodoro timer |
| Clock implementation | `setInterval` (1 s) | Updates HH:MM:SS display and date string each tick |
| Persistence | `localStorage` only | Satisfies TC-2; no IndexedDB complexity required |
| Layout | CSS Grid + Flexbox | Responsive without media-query overload; supports 320 px–1440 px |
| No test framework | Manual/browser testing | NFR-1 explicitly excludes a test setup |

---

## Architecture

```mermaid
flowchart TD
    HTML[index.html] -->|loads| CSS[css/style.css]
    HTML -->|loads| JS[js/app.js]
    JS --> G[Greeting Module]
    JS --> T[Timer Module]
    JS --> TD[Todo Module]
    JS --> QL[QuickLinks Module]
    G & T & TD & QL --> LS[(localStorage)]
```

`js/app.js` is organised as an immediately-invoked module with four named sections (Greeting, Timer, Todo, QuickLinks). Each section owns its DOM queries, event listeners, and Local Storage keys. A thin `Storage` helper wraps `JSON.parse`/`JSON.stringify` to avoid repetition.

---

## Components and Interfaces

### Storage Helper

```js
// Reads a JSON value from localStorage; returns fallback on parse error or missing key.
function storageGet(key, fallback) { ... }

// Serialises value to JSON and writes it to localStorage.
function storageSet(key, value) { ... }
```

**Keys used:**

| Key | Type | Owner |
|-----|------|-------|
| `dashboard_name` | `string` | Greeting |
| `dashboard_todos` | `Task[]` | Todo |
| `dashboard_links` | `Link[]` | QuickLinks |

---

### Greeting Module

**Responsibilities:** display name, time-based salutation, live clock, live date.

**Data:**
- Name string read from `dashboard_name`; defaults to `"Friend"`.

**Behaviour:**
- On load, render name and salutation immediately.
- Start a `setInterval` (1 000 ms) that updates the clock (`HH:MM:SS`) and date string.
- Date string format: `"Friday, 18 December 2026"` (uses `toLocaleDateString` with explicit options).
- Salutation mapping:

| Hours | Greeting |
|-------|---------|
| 5–11 | Good morning |
| 12–17 | Good afternoon |
| 18–20 | Good evening |
| 21–23, 0–4 | Good night |

- An inline `<span>` or small input lets the user click to edit their name; saving writes to `dashboard_name`.

**Validates:** Requirements 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8

---

### Timer Module

**Responsibilities:** 25-minute countdown with start / stop / reset controls.

**State (in-memory only, not persisted):**
```js
{
  remaining: 1500,   // seconds; 25 * 60
  intervalId: null,  // reference to active setInterval, or null
  running: false
}
```

**Behaviour:**
- `start()`: guard against double-start; call `setInterval(tick, 1000)`.
- `tick()`: decrement `remaining`; if `remaining <= 0`, call `complete()`.
- `stop()`: clear interval; `running = false`; re-render controls.
- `reset()`: call `stop()`; set `remaining = 1500`; re-render display.
- `complete()`: call `stop()`; show visual cue (e.g., add class `timer--done` to widget, optionally `alert()`).
- Control state rules: Start disabled while running; Stop disabled while not running.

**Display format:** `MM:SS` padded to two digits (`String(m).padStart(2, '0')`).

**Validates:** Requirements 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8

---

### Todo Module

**Data model:**
```js
// Task object
{
  id: string,       // crypto.randomUUID() or Date.now().toString()
  text: string,
  done: boolean,
  createdAt: number // Date.now()
}
```

**Persistence key:** `dashboard_todos` → `Task[]`

**Operations:**

| Operation | Trigger | Validation | Storage |
|-----------|---------|-----------|---------|
| `addTask(text)` | Form submit | Reject blank/whitespace | Write after push |
| `editTask(id, newText)` | Inline save | Reject blank; revert on cancel | Write after update |
| `toggleTask(id)` | Checkbox / toggle button | — | Write after flip |
| `deleteTask(id)` | Delete button | — | Write after splice |

**Render:**
- Each task row: checkbox toggle, text span (editable on edit mode), edit button, delete button.
- Completed tasks: `text-decoration: line-through` via `.task--done` class.
- Counter: `"{done} / {total} done"` recalculated after every mutation.

**Validates:** Requirements 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8, 3.9

---

### QuickLinks Module

**Data model:**
```js
// Link object
{
  id: string,
  label: string,
  url: string     // validated with new URL()
}
```

**Persistence key:** `dashboard_links` → `Link[]`

**Operations:**

| Operation | Trigger | Validation | Storage |
|-----------|---------|-----------|---------|
| `addLink(label, url)` | Form submit | Label non-empty; URL parseable via `new URL()` | Write after push |
| `deleteLink(id)` | Delete button on card | — | Write after splice |

**Render:**
- Each link: a `<button>` (or `<a target="_blank">`) showing the label; a small ✕ delete control.
- Click opens `window.open(url, '_blank', 'noopener,noreferrer')`.

**Validates:** Requirements 4.1, 4.2, 4.3, 4.4, 4.5, 4.6

---

## File Structure

```
index.html
css/
  style.css
js/
  app.js
```

`index.html` layout sections (in order):
1. `<header>` — Greeting widget (name, salutation, clock, date)
2. `<section id="timer">` — Focus Timer widget
3. `<section id="todos">` — To-Do List widget
4. `<section id="links">` — Quick Links widget

---

## Data Models

### Task (full)
```js
{
  id: "1734521600000",
  text: "Review pull request",
  done: false,
  createdAt: 1734521600000
}
```

### Link (full)
```js
{
  id: "1734521700000",
  label: "GitHub",
  url: "https://github.com"
}
```

---

## Error Handling

| Scenario | Handling |
|----------|---------|
| Empty task text on add | Show inline error `"Task cannot be empty"` below input; do not add |
| Empty task text on edit save | Revert to original text; optionally flash the field red |
| Missing label on link add | Show inline error `"Label is required"` |
| Invalid URL on link add | Show inline error `"Please enter a valid URL (include https://)"` |
| `localStorage` read fails | `storageGet` returns the supplied fallback value |
| `localStorage` write fails | Error caught silently (storage quota exceeded is non-critical for this scope) |
| `crypto.randomUUID` unavailable | Fall back to `Date.now().toString()` as ID |

---

## Testing Strategy

No automated test framework is required (NFR-1). Manual browser testing covers:

- Open `index.html` directly in Chrome, Firefox, Edge, and Safari.
- Verify greeting text, clock ticking, and date display on load.
- Test all four time-of-day greetings by temporarily patching `new Date().getHours()` in the console.
- Exercise timer start → stop → resume → reset → auto-complete (shorten to 3 s via console patch for auto-complete).
- Add, edit, complete, delete tasks; reload and confirm Local Storage restoration.
- Attempt adding blank tasks and blank/invalid links; confirm rejection messages appear.
- Add quick links; click each to verify new-tab opening; delete and reload to confirm persistence.
- Resize browser window from 320 px to 1440 px and confirm layout integrity.

## Correctness Properties

The majority of this feature consists of UI rendering and side-effect-only operations (DOM mutation, `localStorage` reads/writes, timer ticks), which are best verified through the example-based and edge-case tests described in the Testing Strategy section. One structural invariant does hold universally and is worth stating explicitly.

### Property 1: Local Storage Round-Trip Integrity

For any sequence of add, edit, toggle, and delete operations on tasks or links, serialising the in-memory array to `localStorage` and immediately deserialising it must produce a value that is deeply equal to the original array.

**Formally:** `storageGet(key, [])` after `storageSet(key, arr)` returns an array where every element has the same `id`, `text`/`label`/`url`, and `done`/boolean fields as the corresponding element in `arr`.

**Validates: Requirements 3.3, 3.4, 4.4, 4.5**

This property is verified through manual browser testing (reload after each mutation and confirm restored state) rather than a generative test library, consistent with NFR-1 (no test setup required).
