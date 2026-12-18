/**
 * Life Dashboard — app.js
 * Zero-dependency vanilla JavaScript.
 * All modules are initialised inside DOMContentLoaded.
 */

// =============================================================================
// Storage Helper
// =============================================================================

/**
 * Reads a JSON value from localStorage.
 * Returns `fallback` on any parse error or missing key.
 * @param {string} key
 * @param {*} fallback
 * @returns {*}
 */
function storageGet(key, fallback) {
  try {
    var raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch (e) {
    return fallback;
  }
}

/**
 * Serialises `value` to JSON and writes it to localStorage.
 * Errors (e.g. quota exceeded) are caught silently.
 * @param {string} key
 * @param {*} value
 */
function storageSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    // non-critical — storage quota exceeded or private-browsing restriction
  }
}

document.addEventListener('DOMContentLoaded', function () {

  // =========================================================================
  // Greeting Module
  // =========================================================================
  // Responsibilities:
  //   - Display the user's name (default "Friend") from localStorage
  //   - Show a time-of-day salutation (morning / afternoon / evening / night)
  //   - Run a 1-second interval updating the HH:MM:SS clock
  //   - Run a 1-second interval updating the full date string
  //   - Provide an inline edit control to change and persist the user's name
  //
  // localStorage key: "dashboard_name" → string
  // =========================================================================

  function initGreeting() {
    // -------------------------------------------------------------------------
    // DOM refs
    // -------------------------------------------------------------------------
    var nameEl         = document.getElementById('greeting-name');
    var greetingTextEl = document.getElementById('greeting-text');
    var clockEl        = document.getElementById('clock');
    var dateEl         = document.getElementById('date');
    var nameInput      = document.getElementById('name-input');
    var nameSaveBtn    = document.getElementById('name-save-btn');
    var nameEditBtn    = document.getElementById('name-edit-btn');
    var greetingEditEl = document.querySelector('.greeting-edit');

    // -------------------------------------------------------------------------
    // State
    // -------------------------------------------------------------------------
    var currentName = storageGet('dashboard_name', '') || '';

    // -------------------------------------------------------------------------
    // Helpers
    // -------------------------------------------------------------------------

    /** Display value: blank stored name falls back to "Friend". */
    function displayName(name) {
      return (name && name.trim()) ? name.trim() : 'Friend';
    }

    /** Re-render the name span from currentName. */
    function renderName() {
      nameEl.textContent = displayName(currentName);
    }

    // 3.2 — Map hour to salutation string (Requirements 1.2–1.5)
    function getSalutation(hour) {
      if (hour >= 5  && hour <= 11) return 'Good morning';
      if (hour >= 12 && hour <= 17) return 'Good afternoon';
      if (hour >= 18 && hour <= 20) return 'Good evening';
      return 'Good night';
    }

    // 3.3 / 3.4 — 1-second tick: clock, date, salutation (Requirements 1.6, 1.7, 1.2–1.5)
    function tick() {
      var now = new Date();

      // Salutation
      greetingTextEl.textContent = getSalutation(now.getHours());

      // HH:MM:SS clock (Requirement 1.6)
      var hh = String(now.getHours()).padStart(2, '0');
      var mm = String(now.getMinutes()).padStart(2, '0');
      var ss = String(now.getSeconds()).padStart(2, '0');
      clockEl.textContent = hh + ':' + mm + ':' + ss;

      // Full date string, e.g. "Friday, 18 December 2026" (Requirement 1.7)
      dateEl.textContent = now.toLocaleDateString('en-GB', {
        weekday: 'long',
        day:     'numeric',
        month:   'long',
        year:    'numeric'
      });
    }

    // -------------------------------------------------------------------------
    // 3.5 — Inline name edit (Requirement 1.8)
    // -------------------------------------------------------------------------

    /** Show the edit controls and pre-fill the input with the current name. */
    function enterEditMode() {
      nameInput.value = currentName;
      greetingEditEl.style.display = '';
      nameEditBtn.style.display = 'none';
      nameInput.focus();
      nameInput.select();
    }

    /** Hide the edit controls and restore the Edit button. */
    function exitEditMode() {
      greetingEditEl.style.display = 'none';
      nameEditBtn.style.display = '';
    }

    /**
     * Commit the name from the input, persist to localStorage,
     * and re-render the greeting name immediately.
     * Blank input defaults to "Friend" (stored as empty string).
     */
    function saveName() {
      currentName = nameInput.value.trim();
      storageSet('dashboard_name', currentName);
      renderName();
      exitEditMode();
    }

    // "Edit Name" button — enter edit mode
    nameEditBtn.addEventListener('click', function () {
      enterEditMode();
    });

    // "Save" button — commit
    nameSaveBtn.addEventListener('click', function () {
      saveName();
    });

    // Enter key inside input — commit
    nameInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        saveName();
      }
      // Escape — cancel without saving
      if (e.key === 'Escape') {
        exitEditMode();
      }
    });

    // Blur on input — save-on-blur; defer so a Save-button click can fire first
    nameInput.addEventListener('blur', function () {
      setTimeout(function () {
        if (greetingEditEl.style.display !== 'none') {
          saveName();
        }
      }, 150);
    });

    // -------------------------------------------------------------------------
    // Initial render
    // -------------------------------------------------------------------------
    exitEditMode();   // hide edit area on load
    renderName();     // show stored name (or "Friend")
    tick();           // render clock/date/salutation immediately
    setInterval(tick, 1000);
  }

  // =========================================================================
  // Timer Module
  // =========================================================================
  // Responsibilities:
  //   - Initialise in-memory state: { remaining: 1500, intervalId: null, running: false }
  //   - Render "25:00" on load
  //   - Start / stop / reset / complete the countdown
  //   - Disable / enable Start and Stop buttons based on running state
  //   - Apply ".timer--done" class on completion
  //
  // Not persisted to localStorage.
  // =========================================================================

  function initTimer() {
    // -------------------------------------------------------------------------
    // DOM refs
    // -------------------------------------------------------------------------
    var timerDisplayEl = document.getElementById('timer-display');
    var timerStartBtn  = document.getElementById('timer-start-btn');
    var timerStopBtn   = document.getElementById('timer-stop-btn');
    var timerResetBtn  = document.getElementById('timer-reset-btn');
    var timerSection   = document.getElementById('timer');

    // -------------------------------------------------------------------------
    // 4.1 — In-memory state (never persisted)
    // -------------------------------------------------------------------------
    var state = {
      remaining:  1500,  // seconds (25 * 60)
      intervalId: null,
      running:    false
    };

    // -------------------------------------------------------------------------
    // Helpers
    // -------------------------------------------------------------------------

    /** Format seconds as MM:SS, both parts padded to 2 digits. */
    function formatTime(seconds) {
      var m = Math.floor(seconds / 60);
      var s = seconds % 60;
      return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
    }

    /** Push current running state to button disabled attributes. */
    function renderControls() {
      timerStartBtn.disabled = state.running;
      timerStopBtn.disabled  = !state.running;
      // Reset is always enabled (no disabled set here)
    }

    /** Write state.remaining to the display element. */
    function renderDisplay() {
      timerDisplayEl.textContent = formatTime(state.remaining);
    }

    // -------------------------------------------------------------------------
    // 4.3 — tick(): called every second while running
    // -------------------------------------------------------------------------
    function tick() {
      state.remaining -= 1;
      renderDisplay();
      if (state.remaining <= 0) {
        completeTimer();
      }
    }

    // -------------------------------------------------------------------------
    // 4.4 — stopTimer(): pause without resetting remaining time
    // -------------------------------------------------------------------------
    function stopTimer() {
      clearInterval(state.intervalId);
      state.intervalId = null;
      state.running    = false;
      renderControls();
    }

    // -------------------------------------------------------------------------
    // 4.2 — startTimer(): guard against double-start
    // -------------------------------------------------------------------------
    function startTimer() {
      if (state.running) return;
      timerSection.classList.remove('timer--done');
      state.running    = true;
      state.intervalId = setInterval(tick, 1000);
      renderControls();
    }

    // -------------------------------------------------------------------------
    // 4.5 — resetTimer(): stop + restore 25:00
    // -------------------------------------------------------------------------
    function resetTimer() {
      stopTimer();
      state.remaining = 1500;
      renderDisplay();
    }

    // -------------------------------------------------------------------------
    // 4.6 — completeTimer(): stop + visual cue
    // -------------------------------------------------------------------------
    function completeTimer() {
      stopTimer();
      timerSection.classList.add('timer--done');
    }

    // -------------------------------------------------------------------------
    // 4.7 — Wire buttons
    // -------------------------------------------------------------------------
    timerStartBtn.addEventListener('click', startTimer);
    timerStopBtn.addEventListener('click',  stopTimer);
    timerResetBtn.addEventListener('click', resetTimer);

    // -------------------------------------------------------------------------
    // Initial render
    // -------------------------------------------------------------------------
    renderDisplay();   // show 25:00
    renderControls();  // Start enabled, Stop disabled
  }

  // =========================================================================
  // Todo Module
  // =========================================================================
  // Responsibilities:
  //   - Restore tasks from localStorage on load
  //   - Add tasks (reject blank input with inline error "Task cannot be empty")
  //   - Render task rows: checkbox toggle, text, edit button, delete button
  //   - Inline edit mode: save (reject blank → revert) or cancel
  //   - Toggle done state with ".task--done" strikethrough class
  //   - Delete tasks
  //   - Display "{done} / {total} done" counter
  //   - Persist after every mutation
  //
  // localStorage key: "dashboard_todos" → Task[]
  // Task shape: { id, text, done, createdAt }
  // =========================================================================

  function initTodo() {
    // -------------------------------------------------------------------------
    // DOM refs
    // -------------------------------------------------------------------------
    var todoForm    = document.getElementById('todo-form');
    var todoInput   = document.getElementById('todo-input');
    var todoError   = document.getElementById('todo-error');
    var todoList    = document.getElementById('todo-list');
    var todoCounter = document.getElementById('todo-counter');

    // -------------------------------------------------------------------------
    // 5.1 — In-memory state: restore from localStorage
    // -------------------------------------------------------------------------
    var tasks = storageGet('dashboard_todos', []);

    // -------------------------------------------------------------------------
    // Helpers
    // -------------------------------------------------------------------------

    /** Persist current tasks array to localStorage. */
    function persist() {
      storageSet('dashboard_todos', tasks);
    }

    /** Generate a unique ID. */
    function newId() {
      if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
      }
      return Date.now().toString();
    }

    /** Show or hide the inline error message. */
    function showError(msg) {
      todoError.textContent = msg;
      todoError.hidden = false;
    }

    function clearError() {
      todoError.textContent = '';
      todoError.hidden = true;
    }

    // -------------------------------------------------------------------------
    // 5.3 — renderTasks(): rebuild the list DOM from the in-memory array
    // -------------------------------------------------------------------------
    function renderTasks() {
      // Update counter
      var total = tasks.length;
      var done  = tasks.filter(function (t) { return t.done; }).length;
      todoCounter.textContent = done + ' / ' + total + ' done';

      // Rebuild list
      todoList.innerHTML = '';

      tasks.forEach(function (task) {
        var li = document.createElement('li');
        if (task.done) {
          li.classList.add('task--done');
        }

        // Checkbox toggle
        var checkbox = document.createElement('input');
        checkbox.type    = 'checkbox';
        checkbox.checked = task.done;
        checkbox.setAttribute('aria-label', 'Mark task done');
        checkbox.addEventListener('change', function () {
          toggleTask(task.id);
        });

        // Text span
        var span = document.createElement('span');
        span.className   = 'task-text';
        span.textContent = task.text;

        // Edit button
        var editBtn = document.createElement('button');
        editBtn.type      = 'button';
        editBtn.textContent = 'Edit';
        editBtn.setAttribute('aria-label', 'Edit task');
        editBtn.addEventListener('click', function () {
          enterEditMode(task.id, li, span, editBtn);
        });

        // Delete button
        var deleteBtn = document.createElement('button');
        deleteBtn.type        = 'button';
        deleteBtn.textContent = '✕';
        deleteBtn.setAttribute('aria-label', 'Delete task');
        deleteBtn.addEventListener('click', function () {
          deleteTask(task.id);
        });

        li.appendChild(checkbox);
        li.appendChild(span);
        li.appendChild(editBtn);
        li.appendChild(deleteBtn);
        todoList.appendChild(li);
      });
    }

    // -------------------------------------------------------------------------
    // 5.4 — Inline edit mode
    // -------------------------------------------------------------------------
    function enterEditMode(id, li, span, editBtn) {
      var originalText = span.textContent;

      // Replace span with an input
      var input = document.createElement('input');
      input.type      = 'text';
      input.className = 'task-edit-input';
      input.value     = originalText;
      input.setAttribute('aria-label', 'Edit task text');
      li.replaceChild(input, span);

      // Swap Edit button for a Save button
      editBtn.textContent = 'Save';
      input.focus();
      input.select();

      function saveEdit() {
        var newText = input.value.trim();
        // Blank → revert to original text
        if (!newText) {
          newText = originalText;
        }
        // Update task in array
        for (var i = 0; i < tasks.length; i++) {
          if (tasks[i].id === id) {
            tasks[i].text = newText;
            break;
          }
        }
        persist();
        renderTasks();
      }

      editBtn.onclick = function () {
        saveEdit();
      };

      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          saveEdit();
        }
        if (e.key === 'Escape') {
          // Revert without saving
          renderTasks();
        }
      });

      input.addEventListener('blur', function () {
        // Defer so a Save button click fires first
        setTimeout(function () {
          if (input.isConnected) {
            saveEdit();
          }
        }, 150);
      });
    }

    // -------------------------------------------------------------------------
    // 5.2 — addTask(text): validate, create, persist, re-render
    // -------------------------------------------------------------------------
    function addTask(text) {
      var trimmed = text.trim();
      if (!trimmed) {
        showError('Task cannot be empty');
        return;
      }
      clearError();

      var task = {
        id:        newId(),
        text:      trimmed,
        done:      false,
        createdAt: Date.now()
      };

      tasks.push(task);
      persist();
      renderTasks();
    }

    // -------------------------------------------------------------------------
    // 5.5 — toggleTask(id): flip done, persist, re-render
    // -------------------------------------------------------------------------
    function toggleTask(id) {
      for (var i = 0; i < tasks.length; i++) {
        if (tasks[i].id === id) {
          tasks[i].done = !tasks[i].done;
          break;
        }
      }
      persist();
      renderTasks();
    }

    // -------------------------------------------------------------------------
    // 5.6 — deleteTask(id): remove from array, persist, re-render
    // -------------------------------------------------------------------------
    function deleteTask(id) {
      for (var i = 0; i < tasks.length; i++) {
        if (tasks[i].id === id) {
          tasks.splice(i, 1);
          break;
        }
      }
      persist();
      renderTasks();
    }

    // -------------------------------------------------------------------------
    // Wire form submit
    // -------------------------------------------------------------------------
    todoForm.addEventListener('submit', function (e) {
      e.preventDefault();
      addTask(todoInput.value);
      todoInput.value = '';
    });

    // Clear error as soon as the user starts typing again
    todoInput.addEventListener('input', function () {
      if (todoError.hidden === false) {
        clearError();
      }
    });

    // -------------------------------------------------------------------------
    // Initial render (sub-task 5.1 — restore and display persisted tasks)
    // -------------------------------------------------------------------------
    renderTasks();
  }

  // =========================================================================
  // QuickLinks Module
  // =========================================================================
  // Responsibilities:
  //   - Restore links from localStorage on load
  //   - Add links (validate label non-empty + URL parseable via new URL())
  //   - Render link buttons with ✕ delete control
  //   - Open links in a new tab: window.open(url, '_blank', 'noopener,noreferrer')
  //   - Delete links
  //   - Persist after every mutation
  //
  // localStorage key: "dashboard_links" → Link[]
  // Link shape: { id, label, url }
  // =========================================================================

  function initQuickLinks() {
    // -------------------------------------------------------------------------
    // DOM refs
    // -------------------------------------------------------------------------
    var linkForm       = document.getElementById('link-form');
    var linkLabelInput = document.getElementById('link-label-input');
    var linkUrlInput   = document.getElementById('link-url-input');
    var linkError      = document.getElementById('link-error');
    var linkGrid       = document.getElementById('link-grid');

    // -------------------------------------------------------------------------
    // 6.1 — In-memory state: restore from localStorage
    // -------------------------------------------------------------------------
    var links = storageGet('dashboard_links', []);

    // -------------------------------------------------------------------------
    // Helpers
    // -------------------------------------------------------------------------

    /** Persist current links array to localStorage. */
    function persist() {
      storageSet('dashboard_links', links);
    }

    /** Generate a unique ID. */
    function newId() {
      if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
      }
      return Date.now().toString();
    }

    /** Show an inline error message. */
    function showError(msg) {
      linkError.textContent = msg;
      linkError.hidden = false;
    }

    /** Hide the inline error message. */
    function clearError() {
      linkError.textContent = '';
      linkError.hidden = true;
    }

    // -------------------------------------------------------------------------
    // 6.3 & 6.4 — renderLinks(): rebuild the link grid from the in-memory array
    // -------------------------------------------------------------------------
    function renderLinks() {
      linkGrid.innerHTML = '';

      links.forEach(function (link) {
        // Wrapper card
        var card = document.createElement('div');
        card.className = 'link-card';

        // 6.4 — Open button: clicking opens the URL in a new tab
        var openBtn = document.createElement('button');
        openBtn.type = 'button';
        openBtn.className = 'link-open';
        openBtn.textContent = link.label;
        openBtn.setAttribute('aria-label', 'Open ' + link.label);
        openBtn.addEventListener('click', function () {
          window.open(link.url, '_blank', 'noopener,noreferrer');
        });

        // 6.5 — Delete button
        var deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'link-delete';
        deleteBtn.textContent = '✕';
        deleteBtn.setAttribute('aria-label', 'Delete ' + link.label);
        deleteBtn.addEventListener('click', function () {
          deleteLink(link.id);
        });

        card.appendChild(openBtn);
        card.appendChild(deleteBtn);
        linkGrid.appendChild(card);
      });
    }

    // -------------------------------------------------------------------------
    // 6.2 — addLink(label, url): validate, create, persist, re-render
    // -------------------------------------------------------------------------
    function addLink(label, url) {
      var trimmedLabel = label.trim();
      var trimmedUrl   = url.trim();

      // Validate label first
      if (!trimmedLabel) {
        showError('Label is required');
        return;
      }

      // Validate URL using the URL constructor
      try {
        new URL(trimmedUrl);
      } catch (e) {
        showError('Please enter a valid URL (include https://)');
        return;
      }

      clearError();

      var link = {
        id:    newId(),
        label: trimmedLabel,
        url:   trimmedUrl
      };

      links.push(link);
      persist();
      renderLinks();
    }

    // -------------------------------------------------------------------------
    // 6.5 — deleteLink(id): splice from array, persist, re-render
    // -------------------------------------------------------------------------
    function deleteLink(id) {
      for (var i = 0; i < links.length; i++) {
        if (links[i].id === id) {
          links.splice(i, 1);
          break;
        }
      }
      persist();
      renderLinks();
    }

    // -------------------------------------------------------------------------
    // Wire form submit
    // -------------------------------------------------------------------------
    linkForm.addEventListener('submit', function (e) {
      e.preventDefault();
      addLink(linkLabelInput.value, linkUrlInput.value);
      // Clear inputs only on success (no error showing)
      if (linkError.hidden) {
        linkLabelInput.value = '';
        linkUrlInput.value   = '';
      }
    });

    // Clear error as soon as the user starts typing again
    linkLabelInput.addEventListener('input', function () {
      if (!linkError.hidden) clearError();
    });
    linkUrlInput.addEventListener('input', function () {
      if (!linkError.hidden) clearError();
    });

    // -------------------------------------------------------------------------
    // 6.1 — Initial render (restore and display persisted links)
    // -------------------------------------------------------------------------
    renderLinks();
  }

  // =========================================================================
  // Bootstrap — initialise all modules
  // =========================================================================

  initGreeting();
  initTimer();
  initTodo();
  initQuickLinks();

});
