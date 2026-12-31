"use strict";

const STORAGE_KEY = "coco-studio-core:v1";
const $ = (selector) => document.querySelector(selector);
const uid = () => (globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2));
const freshState = () => ({ projects: [], tasks: [], activeProjectId: null });
let state = loadState();
let filter = "all";
let searchTerm = "";
let editingProjectId = null;
let toastTimeout;

function loadState() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (!value) return freshState();
    return validateState(value);
  } catch {
    return freshState();
  }
}
function validateState(value) {
  if (!value || !Array.isArray(value.projects) || !Array.isArray(value.tasks)) throw new Error("Invalid workspace file");
  if (value.projects.length > 500 || value.tasks.length > 10000) throw new Error("Workspace is too large");
  const projects = value.projects.map((p) => ({
    id: String(p.id ?? "").slice(0, 120),
    name: String(p.name ?? "").slice(0, 80),
    description: String(p.description ?? "").slice(0, 200),
    color: /^#[0-9a-fA-F]{6}$/.test(p.color) ? p.color : "#c1a5ff",
  })).filter((p) => p.id && p.name);
  const ids = new Set(projects.map((p) => p.id));
  const tasks = value.tasks.map((t) => ({
    id: String(t.id ?? "").slice(0, 120),
    projectId: String(t.projectId ?? "").slice(0, 120),
    title: String(t.title ?? "").slice(0, 140),
    done: t.done === true,
  })).filter((t) => t.id && t.title && ids.has(t.projectId));
  const activeProjectId = ids.has(value.activeProjectId) ? value.activeProjectId : null;
  return { projects, tasks, activeProjectId };
}
function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  catch { notify("Could not save. Check browser storage permissions."); }
}
function notify(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove("visible"), 3400);
}
function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content != null) node.textContent = String(content);
  return node;
}
function emptyState(title, description, label, action) {
  const wrap = element("div", "empty");
  wrap.append(element("div", "empty-icon", "✦"), element("h3", null, title), element("p", null, description));
  if (label && action) {
    const button = element("button", "button button-primary", label);
    button.type = "button";
    button.addEventListener("click", action);
    wrap.append(button);
  }
  return wrap;
}
function renderStats() {
  $("#statProjects").textContent = state.projects.length;
  $("#statOpen").textContent = state.tasks.filter((t) => !t.done).length;
  $("#statDone").textContent = state.tasks.filter((t) => t.done).length;
  $("#projectCount").textContent = state.projects.length;
}
function renderProjects() {
  const target = $("#projects");
  target.replaceChildren();
  if (state.projects.length === 0) {
    target.append(emptyState("A blank canvas, just for you", "Create your first project and give that next big idea a home.", "Create your first project", openProjectDialog));
    return;
  }
  for (const project of state.projects) {
    const tasks = state.tasks.filter((t) => t.projectId === project.id);
    const finished = tasks.filter((t) => t.done).length;
    const card = element("button", "project-card" + (state.activeProjectId === project.id ? " selected" : ""));
    card.type = "button";
    card.setAttribute("aria-pressed", String(state.activeProjectId === project.id));
    card.setAttribute("aria-label", "View tasks for " + project.name);
    const swatch = element("span", "swatch", project.name[0].toUpperCase());
    swatch.style.background = project.color;
    const title = element("strong", "", project.name);
    const description = element("span", "description", project.description || "Your next great idea starts here.");
    const footer = element("span", "project-footer");
    footer.append(element("span", "", tasks.length + " task" + (tasks.length === 1 ? "" : "s")));
    const progress = element("span", "progress");
    const bar = element("span");
    bar.style.width = (tasks.length ? (finished / tasks.length) * 100 : 0) + "%";
    progress.append(bar);
    footer.append(progress);
    card.append(swatch, title, description, footer);
    card.addEventListener("click", () => {
      state.activeProjectId = state.activeProjectId === project.id ? null : project.id;
      saveState(); render();
    });
    const editButton = element("button", "project-edit", "✎");
    editButton.type = "button";
    editButton.setAttribute("aria-label", "Edit " + project.name);
    editButton.title = "Edit project";
    editButton.addEventListener("click", () => openProjectDialog(project.id));
    const deleteButton = element("button", "project-delete", "×");
    deleteButton.type = "button";
    deleteButton.setAttribute("aria-label", "Delete " + project.name);
    deleteButton.addEventListener("click", () => {
      if (!confirm('Delete "' + project.name + '" and all its tasks? This cannot be undone.')) return;
      state.projects = state.projects.filter((p) => p.id !== project.id);
      state.tasks = state.tasks.filter((t) => t.projectId !== project.id);
      if (state.activeProjectId === project.id) state.activeProjectId = null;
      saveState(); render(); notify("Project deleted");
    });
    const wrapper = element("div", "project-card-wrap");
    wrapper.style.position = "relative";
    wrapper.append(card, editButton, deleteButton);
    target.append(wrapper);
  }
}
function renderTasks() {
  const project = state.projects.find((p) => p.id === state.activeProjectId);
  $("#tasksHeading").textContent = project ? project.name + " · Tasks" : "Tasks";
  $("#newTaskBtn").disabled = state.projects.length === 0;
  $("#newTaskBtn").title = state.projects.length ? "Add a task" : "Create a project first";
  const target = $("#tasks");
  target.replaceChildren();
  let tasks = state.tasks.filter((t) => !project || t.projectId === project.id);
  if (filter === "open") tasks = tasks.filter((t) => !t.done);
  if (filter === "done") tasks = tasks.filter((t) => t.done);
  if (searchTerm) tasks = tasks.filter((t) => t.title.toLocaleLowerCase().includes(searchTerm));
  if (tasks.length === 0) {
    if (searchTerm) {
      target.append(emptyState("No matching tasks", "Try a different search, or clear the search box."));
    } else {
      target.append(emptyState("All clear", state.projects.length ? "No tasks in this view. Add a new step when you're ready." : "Create a project to start collecting tasks.", state.projects.length ? "Add a task" : "Create project", state.projects.length ? openTaskDialog : () => openProjectDialog()));
    }
    return;
  }
  for (const task of tasks) {
    const row = element("div", "task-row");
    const input = element("input", "task-check");
    input.type = "checkbox";
    input.checked = task.done;
    input.setAttribute("aria-label", "Mark " + task.title + " as " + (task.done ? "open" : "completed"));
    input.addEventListener("change", () => {
      task.done = input.checked;
      saveState(); render();
    });
    const text = element("div");
    text.style.flex = "1";
    text.append(element("div", "task-title" + (task.done ? " done" : ""), task.title));
    text.append(element("div", "task-project", state.projects.find((p) => p.id === task.projectId)?.name || "Project"));
    const del = element("button", "task-delete", "×");
    del.type = "button";
    del.setAttribute("aria-label", "Delete task " + task.title);
    del.addEventListener("click", () => {
      state.tasks = state.tasks.filter((t) => t.id !== task.id);
      saveState(); render(); notify("Task deleted");
    });
    row.append(input, text, del);
    target.append(row);
  }
}
function render() { renderStats(); renderProjects(); renderTasks(); }
function openProjectDialog(projectId = null) {
  const project = state.projects.find((p) => p.id === projectId);
  editingProjectId = project?.id ?? null;
  $("#projectForm").reset();
  $("#projectDialogTitle").textContent = project ? "Edit project" : "Create a project";
  $("#projectDialogIntro").textContent = project ? "Update the details without losing your tasks." : "Start with a name. You can add tasks next.";
  $("#projectSubmitButton").textContent = project ? "Save changes" : "Create project";
  if (project) {
    $("#projectName").value = project.name;
    $("#projectDescription").value = project.description;
    $("#projectColor").value = project.color;
  }
  $("#projectDialog").showModal();
  $("#projectName").focus();
}
function openTaskDialog() {
  if (!state.projects.length) { openProjectDialog(); return; }
  $("#taskForm").reset();
  const selector = $("#taskProject");
  selector.replaceChildren();
  for (const p of state.projects) {
    const option = document.createElement("option");
    option.value = p.id; option.textContent = p.name;
    selector.append(option);
  }
  if (state.activeProjectId) selector.value = state.activeProjectId;
  $("#taskDialog").showModal();
  $("#taskTitle").focus();
}
$("#newProjectBtn").addEventListener("click", () => openProjectDialog());
$("#newProjectInline").addEventListener("click", () => openProjectDialog());
$("#newTaskBtn").addEventListener("click", openTaskDialog);
document.querySelectorAll("[data-close]").forEach((button) => button.addEventListener("click", () => $("#" + button.dataset.close).close()));
$("#projectForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const name = String(form.get("name") || "").trim().slice(0, 80);
  if (!name) return;
  const description = String(form.get("description") || "").trim().slice(0, 200);
  const color = String(form.get("color") || "#c1a5ff");
  const existing = state.projects.find((p) => p.id === editingProjectId);
  if (existing) {
    existing.name = name;
    existing.description = description;
    existing.color = color;
  } else {
    const project = { id: uid(), name, description, color };
    state.projects.push(project);
    state.activeProjectId = project.id;
  }
  editingProjectId = null;
  saveState(); $("#projectDialog").close(); render(); notify(existing ? "Project updated" : "Project created");
});
$("#taskForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const title = String(form.get("title") || "").trim().slice(0, 140);
  const projectId = String(form.get("projectId") || "");
  if (!title || !state.projects.some((p) => p.id === projectId)) return;
  state.tasks.push({ id: uid(), projectId, title, done: false });
  saveState(); $("#taskDialog").close(); render(); notify("Task added");
});
$("#taskFilter").addEventListener("change", (event) => { filter = event.target.value; renderTasks(); });
$("#taskSearch").addEventListener("input", (event) => {
  searchTerm = event.target.value.trim().toLocaleLowerCase();
  renderTasks();
});
$("#exportBtn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify({ ...state, format: "coco-studio-core", version: 1 }, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url; link.download = "coco-studio-backup.json"; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  notify("Workspace exported");
});
$("#importInput").addEventListener("change", async (event) => {
  const file = event.target.files?.[0];
  event.target.value = "";
  if (!file) return;
  if (file.size > 1024 * 1024) { notify("File is too large (1 MB maximum)"); return; }
  try {
    const imported = validateState(JSON.parse(await file.text()));
    if (!confirm("Replace this browser's current workspace with the imported data?")) return;
    state = imported; filter = "all"; searchTerm = ""; $("#taskFilter").value = "all"; $("#taskSearch").value = "";
    saveState(); render(); notify("Workspace imported");
  } catch { notify("That file is not a valid Coco Studio backup"); }
});
render();
