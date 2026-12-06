// FocusList: add, edit, complete, filter and delete tasks. Saved in localStorage.

const STORAGE_KEY = "focuslist.tasks";
let tasks = load();
let filter = "all";
let editingId = null;

const form = document.getElementById("task-form");
const titleInput = document.getElementById("task-title");
const priorityInput = document.getElementById("task-priority");
const dueInput = document.getElementById("task-due");
const formError = document.getElementById("form-error");
const list = document.getElementById("task-list");
const emptyMsg = document.getElementById("empty");
const count = document.getElementById("count");
const filterButtons = document.querySelectorAll(".filters button");

// ---------- Storage ----------
function load() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
  catch (e) { return []; }
}
function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); } catch (e) {}
}

// ---------- Actions ----------
function addTask(title, priority, due) {
  tasks.unshift({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), title, priority, due, done: false });
  save(); render();
}
function toggleTask(id) {
  const t = tasks.find((t) => t.id === id);
  t.done = !t.done;
  save(); render();
}
function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  save(); render();
}
function renameTask(id, title) {
  const t = tasks.find((t) => t.id === id);
  if (title.trim()) t.title = title.trim();
  editingId = null;
  save(); render();
}

// ---------- Rendering (uses textContent, so typed text can never inject HTML) ----------
function todayString() {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

function makeButton(label, onClick, ariaLabel) {
  const b = document.createElement("button");
  b.type = "button"; b.textContent = label; b.setAttribute("aria-label", ariaLabel);
  b.addEventListener("click", onClick);
  return b;
}

function renderTask(task) {
  const li = document.createElement("li");
  li.className = "task" + (task.done ? " done" : "");

  const box = document.createElement("input");
  box.type = "checkbox"; box.checked = task.done;
  box.setAttribute("aria-label", "Mark \"" + task.title + "\" as done");
  box.addEventListener("change", () => toggleTask(task.id));

  const body = document.createElement("div");
  if (editingId === task.id) {
    const input = document.createElement("input");
    input.className = "edit-input"; input.value = task.title; input.maxLength = 120;
    input.setAttribute("aria-label", "Edit task title");
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") renameTask(task.id, input.value);
      if (e.key === "Escape") { editingId = null; render(); }
    });
    input.addEventListener("blur", () => { if (editingId === task.id) renameTask(task.id, input.value); });
    body.append(input);
    setTimeout(() => input.focus(), 0);
  } else {
    const title = document.createElement("div");
    title.className = "title"; title.textContent = task.title;
    const meta = document.createElement("div");
    meta.className = "meta";
    const badge = document.createElement("span");
    badge.className = "badge " + task.priority; badge.textContent = task.priority[0].toUpperCase() + task.priority.slice(1) + " priority";
    meta.append(badge);
    if (task.due) {
      const due = document.createElement("span");
      const overdue = !task.done && task.due < todayString();
      due.textContent = (overdue ? "Overdue: " : "Due ") + task.due;
      if (overdue) due.className = "overdue";
      meta.append(due);
    }
    body.append(title, meta);
  }

  const actions = document.createElement("div");
  actions.className = "actions";
  actions.append(
    makeButton("Edit", () => { editingId = task.id; render(); }, "Edit \"" + task.title + "\""),
    makeButton("Delete", () => deleteTask(task.id), "Delete \"" + task.title + "\"")
  );

  li.append(box, body, actions);
  return li;
}

function render() {
  const visible = tasks.filter((t) => filter === "all" || (filter === "done" ? t.done : !t.done));
  list.replaceChildren(...visible.map(renderTask));

  const remaining = tasks.filter((t) => !t.done).length;
  count.textContent = remaining + (remaining === 1 ? " task left" : " tasks left");

  const messages = {
    all: "No tasks yet. Add your first task above.",
    active: "Nothing left to do. Nice work!",
    done: "No completed tasks yet.",
  };
  emptyMsg.hidden = visible.length > 0;
  emptyMsg.textContent = messages[filter];

  document.getElementById("clear-done").hidden = !tasks.some((t) => t.done);
}

// ---------- Events ----------
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = titleInput.value.trim();
  if (!title) {
    formError.textContent = "Enter a task name before adding it.";
    titleInput.focus();
    return;
  }
  formError.textContent = "";
  addTask(title, priorityInput.value, dueInput.value);
  form.reset();
  priorityInput.value = "medium";
  titleInput.focus();
});

filterButtons.forEach((btn) =>
  btn.addEventListener("click", () => {
    filter = btn.dataset.filter;
    filterButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    render();
  })
);

document.getElementById("clear-done").addEventListener("click", () => {
  tasks = tasks.filter((t) => !t.done);
  save(); render();
});

render();
