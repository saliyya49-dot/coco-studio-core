import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

async function createProject(page, name = "Example project") {
  await page.locator("#newProjectBtn").click();
  await page.locator("#projectName").fill(name);
  await page.locator("#projectForm button[type=submit]").click();
  await expect(page.locator("#statProjects")).toHaveText("1");
}
async function createTask(page, title = "Write a draft") {
  await page.locator("#newTaskBtn").click();
  await page.locator("#taskTitle").fill(title);
  await page.locator("#taskForm button[type=submit]").click();
}

test("create projects and tasks, complete a task, and persist after reload", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#statProjects")).toHaveText("0");
  await createProject(page);
  await createTask(page);
  await expect(page.locator("#statOpen")).toHaveText("1");
  await page.locator(".task-check").check();
  await expect(page.locator("#statDone")).toHaveText("1");
  await page.reload();
  await expect(page.locator(".project-card strong")).toHaveText("Example project");
  await expect(page.getByText("Write a draft", { exact: true })).toBeVisible();
  await expect(page.locator(".task-check")).toBeChecked();
  await expect(page.locator("#statDone")).toHaveText("1");
});

test("task filters show completed and open tasks", async ({ page }) => {
  await page.goto("/");
  await createProject(page);
  await createTask(page, "Task one");
  await page.locator(".task-check").check();
  await page.locator("#taskFilter").selectOption("open");
  await expect(page.getByText("Task one", { exact: true })).toHaveCount(0);
  await page.locator("#taskFilter").selectOption("done");
  await expect(page.getByText("Task one", { exact: true })).toBeVisible();
});

test("export and import round-trip local data", async ({ page }) => {
  await page.goto("/");
  await createProject(page, "Backup test");
  await createTask(page, "Preserved task");
  const downloadEvent = page.waitForEvent("download");
  await page.locator("#exportBtn").click();
  const download = await downloadEvent;
  expect(download.suggestedFilename()).toBe("coco-studio-backup.json");
  const backup = await readFile(await download.path(), "utf-8");
  const data = JSON.parse(backup);
  expect(data.projects[0].name).toBe("Backup test");
  expect(data.tasks[0].title).toBe("Preserved task");

  page.once("dialog", (dialog) => dialog.accept());
  await page.locator(".project-delete").click();
  await expect(page.locator("#statProjects")).toHaveText("0");

  page.once("dialog", (dialog) => dialog.accept());
  await page.locator("#importInput").setInputFiles({
    name: "coco-studio-backup.json",
    mimeType: "application/json",
    buffer: Buffer.from(backup),
  });
  await expect(page.locator("#statProjects")).toHaveText("1");
  await expect(page.getByText("Preserved task", { exact: true })).toBeVisible();
});

test("invalid import does not replace existing projects", async ({ page }) => {
  await page.goto("/");
  await createProject(page, "Keep me");
  await page.locator("#importInput").setInputFiles({
    name: "invalid.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"projects":[], "tasks": "not an array"}'),
  });
  await expect(page.locator("#toast")).toContainText("not a valid");
  await expect(page.getByText("Keep me", { exact: true })).toBeVisible();
});

test("works on a narrow mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await createProject(page, "Mobile");
  await createTask(page, "Tap friendly");
  await expect(page.locator("#statOpen")).toHaveText("1");
  const pageHasHorizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(pageHasHorizontalOverflow).toBe(false);
});

test("rename a project without losing its tasks or changes after reload", async ({ page }) => {
  await page.goto("/");
  await createProject(page, "Original name");
  await createTask(page, "Keep this task");
  await page.getByRole("button", { name: "Edit Original name" }).click();
  await expect(page.locator("#projectName")).toHaveValue("Original name");
  await page.locator("#projectName").fill("Renamed project");
  await page.locator("#projectDescription").fill("Updated description");
  await page.locator("#projectColor").fill("#ccaaee");
  await page.locator("#projectSubmitButton").click();
  await expect(page.locator(".project-card strong")).toHaveText("Renamed project");
  await expect(page.locator(".project-card .description")).toHaveText("Updated description");
  await expect(page.getByText("Keep this task", { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.locator(".project-card strong")).toHaveText("Renamed project");
  await expect(page.locator(".task-project")).toHaveText("Renamed project");
  await expect(page.locator(".project-card .swatch")).toHaveCSS("background-color", "rgb(204, 170, 238)");
});

test("task search is case insensitive and combines with status filters", async ({ page }) => {
  await page.goto("/");
  await createProject(page, "Search demo");
  await createTask(page, "Write proposal");
  await createTask(page, "Book venue");
  await page.locator(".task-row").filter({ hasText: "Book venue" }).locator(".task-check").check();
  await page.locator("#taskSearch").fill("PROPOSAL");
  await expect(page.locator(".task-row")).toHaveCount(1);
  await expect(page.getByText("Write proposal", { exact: true })).toBeVisible();
  await page.locator("#taskFilter").selectOption("done");
  await expect(page.locator(".task-row")).toHaveCount(0);
  await expect(page.getByText("No matching tasks", { exact: true })).toBeVisible();
  await page.locator("#taskSearch").fill("book");
  await expect(page.getByText("Book venue", { exact: true })).toBeVisible();
  await page.locator("#taskSearch").fill("");
  await expect(page.locator(".task-row")).toHaveCount(1);
});

test("existing v1 workspace remains readable after update", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("coco-studio-core:v1", JSON.stringify({
      projects: [{ id: "p1", name: "Existing v1 project", description: "", color: "#bc9ef9" }],
      tasks: [{ id: "t1", projectId: "p1", title: "Existing v1 task", done: true }],
      activeProjectId: "p1"
    }));
  });
  await page.goto("/");
  await expect(page.locator("#statProjects")).toHaveText("1");
  await expect(page.locator("#statDone")).toHaveText("1");
  await expect(page.getByText("Existing v1 task", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Edit Existing v1 project" }).click();
  await page.locator("#projectName").fill("Updated v1 project");
  await page.locator("#projectSubmitButton").click();
  await expect(page.locator(".task-project")).toHaveText("Updated v1 project");
});
