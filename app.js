"use strict";

const STORAGE_KEY = "coco-studio-core:v1";
const $ = (selector) => document.querySelector(selector);
const t = (key, params) => window.CocoI18n.t(key, params);
const uid = () => (globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2));
const freshState = () => ({ projects: [], tasks: [], activeProjectId: null });
let state = loadState();
let filter = "all";
let searchTerm = "";
let editingProjectId = null;
let editingTaskId = null;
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
    priority: ["none", "low", "medium", "high"].includes(t.priority) ? t.priority : "none",
    dueDate: safeDueDate(t.dueDate),
  })).filter((t) => t.id && t.title && ids.has(t.projectId));
  const activeProjectId = ids.has(value.activeProjectId) ? value.activeProjectId : null;
  return { projects, tasks, activeProjectId };
}
function safeDueDate(value) {
  const str = typeof value === "string" ? value : "";
  if (!/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(str)) return "";
  const date = new Date(str + "T12:00:00");
  return !Number.isNaN(date.getTime()) &&
    date.getFullYear() === Number(str.slice(0, 4)) &&
    date.getMonth() + 1 === Number(str.slice(5, 7)) &&
    date.getDate() === Number(str.slice(8, 10)) ? str : "";
}
function todayLocal() {
  const now = new Date();
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
}
function formatDueDate(value) {
  const date = new Date(value + "T12:00:00");
  return new Intl.DateTimeFormat(window.CocoI18n.getLanguage() === "ru" ? "ru-RU" : "en-US",
    { day: "numeric", month: "short", year: "numeric" }).format(date);
}
function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  catch { notify(t("storageError")); }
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
    target.append(emptyState(t("noProjectsTitle"), t("noProjectsDesc"), t("createFirstProject"), () => openProjectDialog()));
    return;
  }
  for (const project of state.projects) {
    const tasks = state.tasks.filter((t) => t.projectId === project.id);
    const finished = tasks.filter((t) => t.done).length;
    const card = element("button", "project-card" + (state.activeProjectId === project.id ? " selected" : ""));
    card.type = "button";
    card.setAttribute("aria-pressed", String(state.activeProjectId === project.id));
    card.setAttribute("aria-label", t("viewProject", { name: project.name }));
    const swatch = element("span", "swatch", project.name[0].toUpperCase());
    swatch.style.background = project.color;
    const title = element("strong", "", project.name);
    const description = element("span", "description", project.description || t("noDescription"));
    const footer = element("span", "project-footer");
    footer.append(element("span", "", window.CocoI18n.taskCount(tasks.length)));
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
    editButton.setAttribute("aria-label", t("editProjectAria", { name: project.name }));
    editButton.title = t("editProject");
    editButton.addEventListener("click", () => openProjectDialog(project.id));
    const deleteButton = element("button", "project-delete", "×");
    deleteButton.type = "button";
    deleteButton.setAttribute("aria-label", t("deleteProjectAria", { name: project.name }));
    deleteButton.addEventListener("click", () => {
      if (!confirm(t("deleteProjectConfirm", { name: project.name }))) return;
      state.projects = state.projects.filter((p) => p.id !== project.id);
      state.tasks = state.tasks.filter((t) => t.projectId !== project.id);
      if (state.activeProjectId === project.id) state.activeProjectId = null;
      saveState(); render(); notify(t("projectDeleted"));
    });
    const wrapper = element("div", "project-card-wrap");
    wrapper.style.position = "relative";
    wrapper.append(card, editButton, deleteButton);
    target.append(wrapper);
  }
}
function renderTasks() {
  const project = state.projects.find((p) => p.id === state.activeProjectId);
  $("#tasksHeading").textContent = project ? project.name + " · " + t("tasksTitle") : t("tasksTitle");
  $("#newTaskBtn").disabled = state.projects.length === 0;
  $("#newTaskBtn").title = state.projects.length ? t("addTask") : t("createFirstTip");
  const target = $("#tasks");
  target.replaceChildren();
  let tasks = state.tasks.filter((t) => !project || t.projectId === project.id);
  if (filter === "open") tasks = tasks.filter((t) => !t.done);
  if (filter === "done") tasks = tasks.filter((t) => t.done);
  if (searchTerm) tasks = tasks.filter((t) => t.title.toLocaleLowerCase().includes(searchTerm));
  if (tasks.length === 0) {
    if (searchTerm) {
      target.append(emptyState(t("taskSearchEmptyTitle"), t("taskSearchEmptyDesc")));
    } else {
      target.append(emptyState(t("taskEmptyTitle"), state.projects.length ? t("taskEmptyDesc") : t("taskEmptyNoProjects"), state.projects.length ? t("addTask") : t("taskEmptyCreateProject"), state.projects.length ? openTaskDialog : () => openProjectDialog()));
    }
    return;
  }
  for (const task of tasks) {
    const row = element("div", "task-row");
    const input = element("input", "task-check");
    input.type = "checkbox";
    input.checked = task.done;
    input.setAttribute("aria-label", t("taskMark", { name: task.title, status: t(task.done ? "statusOpen" : "statusCompleted") }));
    input.addEventListener("change", () => {
      task.done = input.checked;
      saveState(); render();
    });
    const text = element("div");
    text.style.flex = "1";
    text.append(element("div", "task-title" + (task.done ? " done" : ""), task.title));
    text.append(element("div", "task-project", state.projects.find((p) => p.id === task.projectId)?.name || t("project")));
    if (task.priority !== "none" || task.dueDate) {
      const meta = element("div", "task-meta");
      if (task.priority !== "none") {
        meta.append(element("span", "priority-chip priority-" + task.priority,
          t("priority" + task.priority[0].toUpperCase() + task.priority.slice(1))));
      }
      if (task.dueDate) {
        const late = !task.done && task.dueDate < todayLocal();
        meta.append(element("span", "due-chip" + (late ? " is-overdue" : ""),
          t(late ? "overdueLabel" : "dueLabel") + ": " + formatDueDate(task.dueDate)));
      }
      text.append(meta);
    }
    const edit = element("button", "task-edit", "✎");
    edit.type = "button";
    edit.setAttribute("aria-label", t("editTaskAria", { name: task.title }));
    edit.title = t("editTask");
    edit.addEventListener("click", () => openTaskDialog(task.id));
    const del = element("button", "task-delete", "×");
    del.type = "button";
    del.setAttribute("aria-label", t("deleteTaskAria", { name: task.title }));
    del.addEventListener("click", () => {
      state.tasks = state.tasks.filter((t) => t.id !== task.id);
      saveState(); render(); notify(t("taskDeleted"));
    });
    row.append(input, text, edit, del);
    target.append(row);
  }
}
function render() { renderStats(); renderProjects(); renderTasks(); }
function openProjectDialog(projectId = null) {
  const project = state.projects.find((p) => p.id === projectId);
  editingProjectId = project?.id ?? null;
  $("#projectForm").reset();
  refreshProjectDialogText();
  if (project) {
    $("#projectName").value = project.name;
    $("#projectDescription").value = project.description;
    $("#projectColor").value = project.color;
  }
  $("#projectDialog").showModal();
  $("#projectName").focus();
}
function refreshProjectDialogText() {
  const editing = !!state.projects.find((p) => p.id === editingProjectId);
  $("#projectDialogTitle").textContent = t(editing ? "editProject" : "createProject");
  $("#projectDialogIntro").textContent = t(editing ? "editProjectIntro" : "createProjectIntro");
  $("#projectSubmitButton").textContent = t(editing ? "saveChanges" : "createProjectSubmit");
}
function refreshTaskDialogText() {
  const editing = !!state.tasks.find((task) => task.id === editingTaskId);
  $("#taskDialogTitle").textContent = t(editing ? "editTaskTitle" : "addTask");
  $("#taskSubmitButton").textContent = t(editing ? "saveTask" : "addTask");
}
function openTaskDialog(taskId = null) {
  if (!state.projects.length) { openProjectDialog(); return; }
  const existing = state.tasks.find((task) => task.id === taskId);
  editingTaskId = existing?.id ?? null;
  $("#taskForm").reset();
  refreshTaskDialogText();
  const selector = $("#taskProject");
  selector.replaceChildren();
  for (const p of state.projects) {
    const option = document.createElement("option");
    option.value = p.id; option.textContent = p.name;
    selector.append(option);
  }
  selector.value = existing?.projectId ?? state.activeProjectId ?? state.projects[0].id;
  if (existing) {
    $("#taskTitle").value = existing.title;
    $("#taskPriority").value = existing.priority || "none";
    $("#taskDueDate").value = existing.dueDate || "";
  } else {
    $("#taskPriority").value = "none";
  }
  $("#taskDialog").showModal();
  $("#taskTitle").focus();
}
$("#newProjectBtn").addEventListener("click", () => openProjectDialog());
$("#newProjectInline").addEventListener("click", () => openProjectDialog());
$("#newTaskBtn").addEventListener("click", () => openTaskDialog());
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
  saveState(); $("#projectDialog").close(); render(); notify(t(existing ? "projectUpdated" : "projectCreated"));
});
$("#taskForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const title = String(form.get("title") || "").trim().slice(0, 140);
  const projectId = String(form.get("projectId") || "");
  if (!title || !state.projects.some((p) => p.id === projectId)) return;
  const priority = ["none", "low", "medium", "high"].includes(form.get("priority")) ? form.get("priority") : "none";
  const dueDate = safeDueDate(form.get("dueDate"));
  const existing = state.tasks.find((task) => task.id === editingTaskId);
  if (existing) {
    existing.projectId = projectId;
    existing.title = title;
    existing.priority = priority;
    existing.dueDate = dueDate;
  } else {
    state.tasks.push({ id: uid(), projectId, title, done: false, priority, dueDate });
  }
  editingTaskId = null;
  saveState(); $("#taskDialog").close(); render(); notify(t(existing ? "taskUpdated" : "taskAdded"));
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
  notify(t("workspaceExported"));
});
$("#importInput").addEventListener("change", async (event) => {
  const file = event.target.files?.[0];
  event.target.value = "";
  if (!file) return;
  if (file.size > 1024 * 1024) { notify(t("importTooLarge")); return; }
  try {
    const imported = validateState(JSON.parse(await file.text()));
    if (!confirm(t("importConfirm"))) return;
    state = imported; filter = "all"; searchTerm = ""; $("#taskFilter").value = "all"; $("#taskSearch").value = "";
    saveState(); render(); notify(t("workspaceImported"));
  } catch { notify(t("importInvalid")); }
});
// Apply the selected interface language without changing saved project/task values.
window.CocoI18n.apply();
$("#languageSelect").addEventListener("change", (event) => window.CocoI18n.setLanguage(event.target.value));
window.addEventListener("coco:languagechange", () => {
  refreshProjectDialogText();
  refreshTaskDialogText();
  render();
});

// The install button only appears where the browser offers an installation prompt.
// Browser-menu installation remains available on other supported devices.
let installPrompt = null;
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPrompt = event;
  $("#installBtn").hidden = false;
});
$("#installBtn").addEventListener("click", async () => {
  if (!installPrompt) return;
  const prompt = installPrompt;
  installPrompt = null;
  $("#installBtn").hidden = true;
  await prompt.prompt();
});
window.addEventListener("appinstalled", () => { installPrompt = null; $("#installBtn").hidden = true; });
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((error) => console.warn("Offline support unavailable:", error));
  });
}
render();
