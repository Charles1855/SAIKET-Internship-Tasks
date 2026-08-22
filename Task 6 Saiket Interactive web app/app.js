const TASK_KEY = "pulseboard_tasks_v1";
const ACTIVITY_KEY = "pulseboard_activity_v1";
const THEME_KEY = "pulseboard_theme_v1";

// State initialization
let tasks = JSON.parse(localStorage.getItem(TASK_KEY)) || [
  { id: 1, title: "Review JavaScript DOM manipulation & event handlers", priority: "High", done: true },
  { id: 2, title: "Build glassmorphic responsive dashboard layout", priority: "Normal", done: false },
  { id: 3, title: "Test custom color theme switching & persistence", priority: "Low", done: false }
];

let activities = JSON.parse(localStorage.getItem(ACTIVITY_KEY)) || [
  { text: "Workstation initialized with active theme", time: new Date().toLocaleTimeString() },
  { text: "Default task suite loaded into memory", time: new Date().toLocaleTimeString() }
];

const $ = id => document.getElementById(id);

// Storage Persistence
const persist = () => {
  localStorage.setItem(TASK_KEY, JSON.stringify(tasks));
  localStorage.setItem(ACTIVITY_KEY, JSON.stringify(activities.slice(0, 10)));
};

// Toast Notifications
function notify(text) {
  const n = $("notification");
  const textEl = $("notificationText");
  if (textEl) textEl.textContent = text;
  else n.textContent = text;
  
  n.classList.add("show");
  setTimeout(() => n.classList.remove("show"), 2500);
}

// Activity Logging
function addActivity(text) {
  activities.unshift({ text, time: new Date().toLocaleTimeString() });
  activities = activities.slice(0, 10);
  persist();
  renderActivity();
}

function renderActivity() {
  const container = $("activityList");
  if (!container) return;

  container.innerHTML = activities.length ? activities.map(a => `
    <div class="activity-item">
      <strong>${escapeHtml(a.text)}</strong>
      <span>${escapeHtml(a.time)}</span>
    </div>
  `).join("") : `<div class="empty">No activity recorded yet.</div>`;
}

// Task Rendering & Search/Filter
function renderTasks() {
  const filter = $("taskFilter").value;
  const searchQuery = ($("taskSearch") ? $("taskSearch").value : "").toLowerCase().trim();

  const shown = tasks.filter(t => {
    const matchesFilter = filter === "all" || (filter === "completed" && t.done) || (filter === "active" && !t.done);
    const matchesSearch = !searchQuery || t.title.toLowerCase().includes(searchQuery) || t.priority.toLowerCase().includes(searchQuery);
    return matchesFilter && matchesSearch;
  });

  const listContainer = $("taskList");
  if (!listContainer) return;

  listContainer.innerHTML = shown.length ? shown.map(t => {
    const priorityClass = t.priority === "High" ? "priority-high" : t.priority === "Low" ? "priority-low" : "priority-normal";
    return `
      <div class="task ${t.done ? "done" : ""}">
        <input class="check" type="checkbox" ${t.done ? "checked" : ""} onchange="toggleTask(${t.id})" aria-label="Mark completed">
        <div class="task-main">
          <div class="task-title">${escapeHtml(t.title)}</div>
        </div>
        <span class="priority ${priorityClass}">${escapeHtml(t.priority)}</span>
        <button class="delete" onclick="deleteTask(${t.id})" title="Delete task" aria-label="Delete task">✕</button>
      </div>
    `;
  }).join("") : `<div class="empty">${searchQuery ? "No matching tasks found." : "No tasks in this view."}</div>`;

  // Calculate Metrics & Progress
  const total = tasks.length;
  const done = tasks.filter(t => t.done).length;
  const active = total - done;
  const percent = total ? Math.round((done / total) * 100) : 0;

  if ($("totalTasks")) $("totalTasks").textContent = total;
  if ($("completedTasks")) $("completedTasks").textContent = done;
  if ($("activeTasks")) $("activeTasks").textContent = active;
  if ($("progressValue")) $("progressValue").textContent = percent + "%";
  
  const barFill = $("progressBarFill");
  if (barFill) barFill.style.width = percent + "%";
}

function escapeHtml(v) {
  return String(v).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
  }[c]));
}

// Global Handlers
window.toggleTask = id => {
  const t = tasks.find(x => x.id === id);
  if (!t) return;
  t.done = !t.done;
  persist();
  renderTasks();
  addActivity(`${t.done ? "Completed" : "Reopened"}: "${t.title}"`);
  notify(t.done ? "Task marked completed" : "Task reopened");
};

window.deleteTask = id => {
  const t = tasks.find(x => x.id === id);
  if (!t) return;
  tasks = tasks.filter(x => x.id !== id);
  persist();
  renderTasks();
  addActivity(`Deleted: "${t.title}"`);
  notify("Task deleted");
};

// Form Event Listeners
$("taskForm").addEventListener("submit", e => {
  e.preventDefault();
  const input = $("taskInput");
  const title = input.value.trim();
  if (!title) return;

  const priorityEl = $("priority");
  const priority = priorityEl ? priorityEl.value : "Normal";

  const task = { id: Date.now(), title, priority, done: false };
  tasks.unshift(task);
  persist();
  renderTasks();
  addActivity(`Added task: "${title}" (${priority})`);
  notify("New task added to list");
  input.value = "";
});

if ($("taskFilter")) $("taskFilter").addEventListener("change", renderTasks);
if ($("taskSearch")) $("taskSearch").addEventListener("input", renderTasks);

if ($("clearActivityBtn")) {
  $("clearActivityBtn").addEventListener("click", () => {
    activities = [];
    persist();
    renderActivity();
    notify("Activity log cleared");
  });
}

// Theme Engine
const themeSelect = $("themeSelect");
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem(THEME_KEY, theme);
  if (themeSelect) themeSelect.value = theme;
}

if (themeSelect) {
  themeSelect.addEventListener("change", e => {
    applyTheme(e.target.value);
    addActivity(`Theme changed to ${e.target.options[e.target.selectedIndex].text}`);
    notify(`Theme updated to ${e.target.value}`);
  });
}

// Initial Theme Load
const savedTheme = localStorage.getItem(THEME_KEY) || "light";
applyTheme(savedTheme);

// Star Rating Handling
const starContainer = $("starRating");
if (starContainer) {
  const stars = starContainer.querySelectorAll(".star");
  const ratingInput = $("ratingValue");

  function setStars(val) {
    stars.forEach(s => {
      const sVal = parseInt(s.getAttribute("data-value"));
      if (sVal <= val) {
        s.classList.add("active");
      } else {
        s.classList.remove("active");
      }
    });
    if (ratingInput) ratingInput.value = val;
  }

  stars.forEach(s => {
    s.addEventListener("click", () => {
      const val = parseInt(s.getAttribute("data-value"));
      setStars(val);
    });

    s.addEventListener("mouseenter", () => {
      const val = parseInt(s.getAttribute("data-value"));
      stars.forEach(st => {
        const stVal = parseInt(st.getAttribute("data-value"));
        if (stVal <= val) st.classList.add("active");
        else st.classList.remove("active");
      });
    });
  });

  starContainer.addEventListener("mouseleave", () => {
    const currentVal = parseInt(ratingInput ? ratingInput.value : 5);
    setStars(currentVal);
  });

  setStars(5);
}

// Feedback Submission
$("feedbackForm").addEventListener("submit", e => {
  e.preventDefault();
  const name = $("name").value.trim();
  const rating = $("ratingValue") ? $("ratingValue").value : "5";
  const statusEl = $("formStatus");

  if (statusEl) {
    statusEl.style.display = "inline-block";
    statusEl.textContent = `★ ${rating}/5 Rating received! Thank you, ${name}.`;
    setTimeout(() => { statusEl.style.display = "none"; }, 5000);
  }

  addActivity(`Feedback (${rating}/5 ★) submitted by ${name}`);
  notify("Feedback submitted successfully!");
  e.target.reset();
  if (starContainer) {
    const stars = starContainer.querySelectorAll(".star");
    stars.forEach(s => s.classList.add("active"));
  }
});

// Refresh Button
$("refreshBtn").addEventListener("click", () => {
  renderTasks();
  renderActivity();
  notify("Dashboard refreshed");
  addActivity("Dashboard refreshed manually");
});

// Live Clock
function updateClock() {
  const now = new Date();
  const timeStr = now.toLocaleTimeString();
  if ($("liveTime")) $("liveTime").textContent = timeStr;
  if ($("clockCard")) $("clockCard").textContent = timeStr;
}

setInterval(updateClock, 1000);
updateClock();

// Initial Render
renderTasks();
renderActivity();

