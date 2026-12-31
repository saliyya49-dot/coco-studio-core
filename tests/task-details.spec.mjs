import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

async function setup(page) {
  await page.goto("/");
  await page.locator("#languageSelect").selectOption("en");
  await page.locator("#newProjectBtn").click();
  await page.locator("#projectName").fill("Launch");
  await page.locator("#projectSubmitButton").click();
}

test("create and edit a task with priority and date, then reload", async ({ page }) => {
  await setup(page);
  await page.locator("#newTaskBtn").click();
  await page.locator("#taskTitle").fill("Publish website");
  await page.locator("#taskPriority").selectOption("high");
  await page.locator("#taskDueDate").fill("2030-06-25");
  await page.locator("#taskSubmitButton").click();
  await expect(page.locator(".priority-high")).toHaveText("High");
  await expect(page.locator(".due-chip")).toContainText("Jun");
  await page.getByRole("button", { name: "Edit task Publish website" }).click();
  await expect(page.locator("#taskPriority")).toHaveValue("high");
  await expect(page.locator("#taskDueDate")).toHaveValue("2030-06-25");
  await page.locator("#taskTitle").fill("Publish new website");
  await page.locator("#taskPriority").selectOption("low");
  await page.locator("#taskDueDate").fill("2031-11-11");
  await page.locator("#taskSubmitButton").click();
  await expect(page.locator(".task-row")).toHaveCount(1);
  await expect(page.locator(".priority-low")).toHaveText("Low");
  await page.reload();
  await expect(page.getByText("Publish new website", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Edit task Publish new website" }).click();
  await expect(page.locator("#taskDueDate")).toHaveValue("2031-11-11");
  await expect(page.locator("#taskPriority")).toHaveValue("low");
});

test("overdue date is highlighted only while the task is open", async ({ page }) => {
  await setup(page);
  await page.locator("#newTaskBtn").click();
  await page.locator("#taskTitle").fill("Late review");
  await page.locator("#taskDueDate").fill("2020-01-10");
  await page.locator("#taskSubmitButton").click();
  await expect(page.locator(".due-chip")).toHaveClass(/is-overdue/);
  await page.locator(".task-check").check();
  await expect(page.locator(".due-chip")).not.toHaveClass(/is-overdue/);
  await expect(page.locator("#statDone")).toHaveText("1");
});

test("old backup tasks survive and get safe optional defaults", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("coco-studio-core:v1", JSON.stringify({
      projects: [{ id:"p1",name:"Old project", description:"",color:"#bc9ef9" }],
      tasks:[{ id:"t1", projectId:"p1", title:"Old task",done:false }],
      activeProjectId:"p1"
    }));
  });
  await page.goto("/");
  await expect(page.getByText("Old task", { exact:true })).toBeVisible();
  await expect(page.locator(".task-meta")).toHaveCount(0);
  await page.locator(".task-edit").click();
  await expect(page.locator("#taskPriority")).toHaveValue("none");
  await expect(page.locator("#taskDueDate")).toHaveValue("");
  await page.locator("#taskPriority").selectOption("medium");
  await page.locator("#taskSubmitButton").click();
  await expect(page.locator(".priority-medium")).toHaveText("Medium");
});

test("backup and restore retain optional task metadata", async ({ page }) => {
  await setup(page);
  await page.locator("#newTaskBtn").click();
  await page.locator("#taskTitle").fill("Plan milestone");
  await page.locator("#taskPriority").selectOption("high");
  await page.locator("#taskDueDate").fill("2030-01-31");
  await page.locator("#taskSubmitButton").click();
  const downloading = page.waitForEvent("download");
  await page.locator("#exportBtn").click();
  const download = await downloading;
  const backup = await readFile(await download.path(), "utf8");
  const parsed = JSON.parse(backup);
  expect(parsed.tasks[0].priority).toBe("high");
  expect(parsed.tasks[0].dueDate).toBe("2030-01-31");
  page.once("dialog", dialog => dialog.accept());
  await page.locator("#importInput").setInputFiles({
    name: "coco-studio-backup.json",
    mimeType: "application/json",
    buffer: Buffer.from(backup)
  });
  await page.locator(".task-edit").click();
  await expect(page.locator("#taskPriority")).toHaveValue("high");
  await expect(page.locator("#taskDueDate")).toHaveValue("2030-01-31");
});

test("Russian labels include translated task editor and priorities", async ({ page }) => {
  await setup(page);
  await page.locator("#languageSelect").selectOption("ru");
  await page.locator("#newTaskBtn").click();
  await expect(page.locator("#taskDueDate")).toHaveAttribute("aria-label","Срок выполнения");
  await page.locator("#taskTitle").fill("Подготовить презентацию");
  await page.locator("#taskPriority").selectOption("high");
  await page.locator("#taskSubmitButton").click();
  await expect(page.locator(".priority-high")).toHaveText("Высокий");
  await page.locator(".task-edit").click();
  await expect(page.locator("#taskDialogTitle")).toHaveText("Редактировать задачу");
  await expect(page.locator("#taskSubmitButton")).toHaveText("Сохранить");
});

test("task details remain usable at 375px with no horizontal scrolling", async ({ page }) => {
  await page.setViewportSize({ width:375, height:812 });
  await setup(page);
  await page.locator("#newTaskBtn").click();
  await page.locator("#taskTitle").fill("Mobile deadline");
  await page.locator("#taskPriority").selectOption("high");
  await page.locator("#taskDueDate").fill("2030-07-01");
  await page.locator("#taskSubmitButton").click();
  await expect(page.locator(".task-row")).toHaveCount(1);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  expect(overflow).toBe(false);
});
