# Implementation Plan: To-Do List Life Dashboard

## Overview

Build a zero-dependency, single-page productivity dashboard using HTML, CSS, and vanilla JavaScript. Implementation proceeds in five waves: scaffold → storage helper → four feature widgets in parallel → styling → cross-browser verification.

## Tasks

- [x] 1. Scaffold project files and folder structure
  - [x] 1.1. Create `index.html` with semantic `<header>`, `<section id="timer">`, `<section id="todos">`, and `<section id="links">` elements, plus `<link>` and `<script>` tags pointing to `css/style.css` and `js/app.js`
    _Requirements: 5.4_
  - [x] 1.2. Create `css/style.css` as an empty file
    _Requirements: 5.4_
  - [x] 1.3. Create `js/app.js` with a `DOMContentLoaded` listener and stub sections for Greeting, Timer, Todo, and QuickLinks modules
    _Requirements: 5.1, 5.4_

- [x] 2. Implement the Storage helper
  - [x] 2.1. Write `storageGet(key, fallback)` that calls `JSON.parse(localStorage.getItem(key))` and returns `fallback` on any error or missing key
    _Requirements: 5.3_
  - [x] 2.2. Write `storageSet(key, value)` that calls `localStorage.setItem(key, JSON.stringify(value))` wrapped in a try/catch
    _Requirements: 5.3_

- [x] 3. Implement the Greeting widget
  - [x] 3.1. On load, read `dashboard_name` from Local Storage and render it in the greeting, defaulting to `"Friend"`
    _Requirements: 1.1, 1.8_
  - [x] 3.2. Implement `getSalutation(hour)` mapping hour ranges to "Good morning", "Good afternoon", "Good evening", "Good night"
    _Requirements: 1.2, 1.3, 1.4, 1.5_
  - [x] 3.3. Start a 1-second `setInterval` that updates the HH:MM:SS clock display each tick
    _Requirements: 1.6_
  - [x] 3.4. Format and render the full date string (e.g., "Friday, 18 December 2026") each tick using `toLocaleDateString` with explicit options
    _Requirements: 1.7_
  - [x] 3.5. Add an inline edit control so the user can change and save their name; persist the new value to `dashboard_name` and re-render the greeting immediately
    _Requirements: 1.8_

- [x] 4. Implement the Focus Timer widget
  - [x] 4.1. Initialise in-memory timer state `{ remaining: 1500, intervalId: null, running: false }` and render `25:00` on page load
    _Requirements: 2.1_
  - [x] 4.2. Implement `startTimer()`: guard against double-start, call `setInterval(tick, 1000)`, update `running` flag, re-render controls
    _Requirements: 2.2, 2.7_
  - [x] 4.3. Implement `tick()`: decrement `remaining`, update MM:SS display; call `completeTimer()` when `remaining` reaches 0
    _Requirements: 2.3, 2.6_
  - [x] 4.4. Implement `stopTimer()`: clear interval, set `running = false`, re-render controls; retain remaining time
    _Requirements: 2.4, 2.8_
  - [x] 4.5. Implement `resetTimer()`: call `stopTimer()`, set `remaining = 1500`, re-render display to `25:00`
    _Requirements: 2.5_
  - [x] 4.6. Implement `completeTimer()`: call `stopTimer()`, apply `.timer--done` CSS class as visual cue
    _Requirements: 2.6_
  - [x] 4.7. Wire Start, Stop, and Reset buttons to their functions; apply disabled attribute based on `running` state after each state change
    _Requirements: 2.7, 2.8_

- [x] 5. Implement the To-Do List widget
  - [x] 5.1. On load, call `storageGet('dashboard_todos', [])` and render all restored tasks
    _Requirements: 3.4_
  - [x] 5.2. Implement `addTask(text)`: trim input, reject blank with inline error "Task cannot be empty", otherwise create a Task object (id, text, done, createdAt), push, persist, and re-render
    _Requirements: 3.1, 3.2, 3.3_
  - [x] 5.3. Implement `renderTasks()`: build the task list from the in-memory array; apply `.task--done` class and strikethrough to completed tasks; show "{done} / {total} done" counter
    _Requirements: 3.7, 3.9_
  - [x] 5.4. Implement inline edit mode: clicking edit switches task text to an `<input>`, saving replaces text (reject blank, revert on empty), persists, and re-renders
    _Requirements: 3.5, 3.6_
  - [x] 5.5. Implement `toggleTask(id)`: flip `done`, persist, re-render
    _Requirements: 3.7_
  - [x] 5.6. Implement `deleteTask(id)`: splice from array, persist, re-render
    _Requirements: 3.8_

- [x] 6. Implement the Quick Links widget
  - [x] 6.1. On load, call `storageGet('dashboard_links', [])` and render all restored link buttons
    _Requirements: 4.5_
  - [x] 6.2. Implement `addLink(label, url)`: validate label non-empty and URL parseable via `new URL()`; show inline errors on failure; otherwise create Link object, push, persist, re-render
    _Requirements: 4.1, 4.2_
  - [x] 6.3. Implement `renderLinks()`: for each link render a `<button>` with the label and a ✕ delete control
    _Requirements: 4.1_
  - [x] 6.4. Wire link button click to `window.open(url, '_blank', 'noopener,noreferrer')`
    _Requirements: 4.3_
  - [x] 6.5. Implement `deleteLink(id)`: splice from array, persist, re-render
    _Requirements: 4.6_

- [x] 7. Style all widgets in `css/style.css`
  - [x] 7.1. Define CSS custom properties for the colour palette, font stack, and spacing scale
    _Requirements: 6.1_
  - [x] 7.2. Implement CSS Grid layout so widgets arrange responsively from 320 px to 1440 px
    _Requirements: 6.2_
  - [x] 7.3. Style the Greeting widget: large clock, readable date, greeting text, name edit control
    _Requirements: 6.1_
  - [x] 7.4. Style the Timer widget: large MM:SS display, three control buttons, `.timer--done` visual state
    _Requirements: 6.1_
  - [x] 7.5. Style the To-Do List widget: input row, task rows with toggle/edit/delete controls, `.task--done` strikethrough, counter badge
    _Requirements: 6.1_
  - [x] 7.6. Style the Quick Links widget: link button grid, ✕ delete control, add-link form
    _Requirements: 6.1_
  - [x] 7.7. Add focus and hover states with sufficient colour contrast
    _Requirements: 6.1_

- [x] 8. Cross-browser and performance verification
  - [x] 8.1. Open `index.html` directly (file://) in Chrome, Firefox, Edge, and Safari; verify all widgets render and function correctly
    _Requirements: 5.2, 5.5_
  - [x] 8.2. Verify initial render completes in under 1 second using browser DevTools
    _Requirements: 6.3_
  - [x] 8.3. Confirm UI response to interactions (add/edit/delete task, timer tick) is under 100 ms
    _Requirements: 6.4_
  - [x] 8.4. Verify Local Storage round-trip: perform add/edit/toggle/delete operations, reload, confirm state is restored correctly
    _Requirements: 3.3, 3.4, 4.4, 4.5_

## Notes

- No test framework is required (NFR-1). All verification is manual in-browser testing.
- Tasks 3–6 have no internal dependencies on each other and can be implemented in any order within wave 2.
- Use `crypto.randomUUID()` for task and link IDs; fall back to `Date.now().toString()` if unavailable.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "1.3"] },
    { "id": 1, "tasks": ["2.1", "2.2"] },
    { "id": 2, "tasks": ["3.1", "3.2", "3.3", "3.4", "3.5", "4.1", "4.2", "4.3", "4.4", "4.5", "4.6", "4.7", "5.1", "5.2", "5.3", "5.4", "5.5", "5.6", "6.1", "6.2", "6.3", "6.4", "6.5"] },
    { "id": 3, "tasks": ["7.1", "7.2", "7.3", "7.4", "7.5", "7.6", "7.7"] },
    { "id": 4, "tasks": ["8.1", "8.2", "8.3", "8.4"] }
  ]
}
```
