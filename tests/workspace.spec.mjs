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
