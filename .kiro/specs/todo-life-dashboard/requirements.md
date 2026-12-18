# Requirements Document

## Introduction

The To-Do List Life Dashboard is a single-page web application built with HTML, CSS, and vanilla JavaScript. It provides a personal productivity hub combining a greeting widget, a live clock, a Pomodoro-style focus timer, a full-featured to-do list, and a quick-links launcher. All data is persisted in the browser's Local Storage, requiring no backend server. The app targets modern desktop and mobile browsers and is intentionally simple to set up and use.

## Glossary

| Term | Definition |
|------|-----------|
| Dashboard | The single HTML page that hosts all widgets |
| Widget | A self-contained UI section (Greeting, Timer, To-Do List, Quick Links) |
| Task | A to-do item consisting of at least a text label, a completion state, and a creation timestamp |
| Focus Timer | A countdown timer pre-set to 25 minutes following the Pomodoro technique |
| Quick Link | A user-defined label and URL pair rendered as a clickable button |
| Local Storage | The browser's `localStorage` API used for all client-side persistence |
| Session | A single browser tab lifecycle; data persists across sessions via Local Storage |

## Requirements

### Requirement 1: Greeting Widget

**User Story:** As a user, I want to see a personalised greeting and the current date and time so I can quickly orient myself when I open the dashboard.

#### Acceptance Criteria

1.1 THE Dashboard SHALL display the user's first name in the greeting text, defaulting to "Friend" when no name has been stored.

1.2 WHEN the current local time is between 05:00 and 11:59, THE Dashboard SHALL display the greeting "Good morning".

1.3 WHEN the current local time is between 12:00 and 17:59, THE Dashboard SHALL display the greeting "Good afternoon".

1.4 WHEN the current local time is between 18:00 and 20:59, THE Dashboard SHALL display the greeting "Good evening".

1.5 WHEN the current local time is between 21:00 and 04:59, THE Dashboard SHALL display the greeting "Good night".

1.6 THE Dashboard SHALL display the current time updated every second in HH:MM:SS format.

1.7 THE Dashboard SHALL display the current full date, including the day of the week, day number, month name, and year (e.g., "Friday, 18 December 2026").

1.8 WHEN a user edits and saves their name in the greeting widget, THE Dashboard SHALL persist the name to Local Storage and reflect it immediately.

---

### Requirement 2: Focus Timer

**User Story:** As a user, I want a 25-minute countdown timer with start, stop, and reset controls so I can manage focused work sessions.

#### Acceptance Criteria

2.1 THE Focus Timer SHALL initialise to 25:00 (twenty-five minutes, zero seconds) on page load and after a reset.

2.2 WHEN the user activates the Start control, THE Focus Timer SHALL begin counting down one second at a time.

2.3 WHILE the Focus Timer is running, THE Focus Timer SHALL update the displayed MM:SS value every second.

2.4 WHEN the user activates the Stop control, THE Focus Timer SHALL pause the countdown and retain the remaining time.

2.5 WHEN the user activates the Reset control, THE Focus Timer SHALL stop any active countdown and restore the display to 25:00.

2.6 WHEN the Focus Timer countdown reaches 00:00, THE Focus Timer SHALL stop automatically and notify the user (e.g., a visual cue or browser alert).

2.7 WHILE the Focus Timer is running, THE Dashboard SHALL disable the Start control and enable the Stop and Reset controls.

2.8 WHILE the Focus Timer is stopped or paused, THE Dashboard SHALL enable the Start control and disable the Stop control.

---

### Requirement 3: To-Do List

**User Story:** As a user, I want to add, edit, complete, and delete tasks that persist between browser sessions so I can track my work reliably.

#### Acceptance Criteria

3.1 WHEN a user submits a non-empty task label via the add-task input, THE To-Do List SHALL create a new task and append it to the list.

3.2 IF the user submits an empty or whitespace-only task label, THEN THE To-Do List SHALL reject the input and display an inline validation message.

3.3 THE To-Do List SHALL persist all tasks to Local Storage after every add, edit, complete, or delete action.

3.4 WHEN the Dashboard loads, THE To-Do List SHALL restore all tasks previously saved in Local Storage, preserving their text, completion state, and order.

3.5 WHEN a user activates the edit control for a task, THE To-Do List SHALL allow the user to modify the task text inline and save the change.

3.6 IF a user saves an edited task with an empty or whitespace-only label, THEN THE To-Do List SHALL reject the change and revert to the original text.

3.7 WHEN a user activates the complete toggle for a task, THE To-Do List SHALL toggle the task's completion state and apply a visual struck-through style to completed tasks.

3.8 WHEN a user activates the delete control for a task, THE To-Do List SHALL permanently remove the task from the list and from Local Storage.

3.9 THE To-Do List SHALL display the total task count and the count of completed tasks (e.g., "3 / 7 done").

---

### Requirement 4: Quick Links

**User Story:** As a user, I want to save and launch favourite websites as buttons so I can reach them with one click from the dashboard.

#### Acceptance Criteria

4.1 WHEN a user submits a label and a valid URL via the add-link form, THE Quick Links widget SHALL create a new link button and add it to the grid.

4.2 IF a user submits the add-link form with a missing label or an invalid URL, THEN THE Quick Links widget SHALL reject the input and display an inline validation message.

4.3 WHEN a user clicks a Quick Link button, THE Dashboard SHALL open the saved URL in a new browser tab.

4.4 THE Quick Links widget SHALL persist all links to Local Storage after every add or delete action.

4.5 WHEN the Dashboard loads, THE Quick Links widget SHALL restore all links previously saved in Local Storage.

4.6 WHEN a user activates the delete control on a Quick Link button, THE Quick Links widget SHALL remove that link from the grid and from Local Storage.

---

### Requirement 5: Technology and Storage Constraints

**User Story:** As a developer, I want the app to run entirely in the browser with no build tools, no frameworks, and a single CSS file and a single JavaScript file so the project remains simple to maintain.

#### Acceptance Criteria

5.1 THE Dashboard SHALL be implemented using only HTML, CSS, and vanilla JavaScript with no third-party frameworks or libraries.

5.2 THE Dashboard SHALL require no backend server and SHALL function when opened directly as a local file (`file://`) or served from any static host.

5.3 THE Dashboard SHALL use the browser Local Storage API as the sole persistence mechanism; no cookies, IndexedDB, or remote storage shall be used.

5.4 THE Dashboard SHALL include exactly one CSS file located at `css/style.css` and exactly one JavaScript file located at `js/app.js`.

5.5 THE Dashboard SHALL load and render correctly in the latest stable versions of Chrome, Firefox, Edge, and Safari.

---

### Requirement 6: Visual Design and Performance

**User Story:** As a user, I want the dashboard to look clean and load quickly so it feels pleasant and responsive to use.

#### Acceptance Criteria

6.1 THE Dashboard SHALL apply a consistent visual theme with clear typographic hierarchy, sufficient colour contrast, and readable font sizes across all widgets.

6.2 THE Dashboard SHALL be responsive and display usably on screen widths from 320 px to at least 1440 px.

6.3 THE Dashboard SHALL complete its initial render in under 1 second on a modern device over a local or fast network connection.

6.4 WHEN any user interaction updates the UI (adding, editing, deleting a task or link, timer tick), THE Dashboard SHALL reflect the change with no perceptible lag (under 100 ms visual response).
