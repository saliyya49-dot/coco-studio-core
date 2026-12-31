import { test, expect } from "@playwright/test";

test("Russian interface is selectable and language persists across reloads", async ({ page }) => {
  await page.goto("/");
  await page.locator("#languageSelect").selectOption("ru");
  await expect(page.locator("html")).toHaveAttribute("lang", "ru");
  await expect(page.locator("#newProjectBtn")).toContainText("Новый проект");
  await expect(page.locator("#taskSearch")).toHaveAttribute("placeholder", "Поиск задач…");

  await page.locator("#newProjectBtn").click();
  await expect(page.locator("#projectDialogTitle")).toHaveText("Создать проект");
  await page.locator("#projectName").fill("Моя идея");
  await page.locator("#projectSubmitButton").click();
  await expect(page.locator(".project-card strong")).toHaveText("Моя идея");
  await expect(page.locator("#statProjects")).toHaveText("1");

  await page.reload();
  await expect(page.locator("#languageSelect")).toHaveValue("ru");
  await expect(page.locator("#newProjectBtn")).toContainText("Новый проект");
  await expect(page.locator(".project-card strong")).toHaveText("Моя идея");
  await page.locator("#languageSelect").selectOption("en");
  await expect(page.locator("#newProjectBtn")).toContainText("New project");
  await expect(page.locator(".project-card strong")).toHaveText("Моя идея");
});

test("switch language also updates dynamic dialog, empty states and filters", async ({ page }) => {
  await page.goto("/");
  await page.locator("#languageSelect").selectOption("ru");
  await expect(page.locator(".empty h3").first()).toHaveText("Твои идеи начинаются здесь");
  await expect(page.locator("#taskFilter option[value=all]")).toHaveText("Все задачи");
  await page.locator("#newProjectBtn").click();
  await page.locator("#projectName").fill("Проект");
  await page.locator("#projectSubmitButton").click();
  await page.locator(".project-edit").click();
  await expect(page.locator("#projectDialogTitle")).toHaveText("Редактировать проект");
  await expect(page.locator("#projectSubmitButton")).toHaveText("Сохранить");
  await page.locator('[data-close="projectDialog"]').click();
  await page.locator("#newTaskBtn").click();
  await expect(page.locator("#taskTitle")).toHaveAttribute("placeholder", "Написать первый черновик");
});

test("web app manifest exposes a scoped standalone app", async ({ page }) => {
  await page.goto("/");
  const manifest = await page.evaluate(async () => {
    const link = document.querySelector('link[rel="manifest"]');
    if (!link) return null;
    const response = await fetch(link.href);
    return response.json();
  });
  expect(manifest?.short_name).toBe("Coco Studio");
  expect(manifest?.display).toBe("standalone");
  expect(manifest?.scope).toBe("./");
  expect(manifest?.icons).toEqual(expect.arrayContaining([expect.objectContaining({ sizes: "192x192" }),expect.objectContaining({ sizes: "512x512" })]));
});

test("cached app opens offline and can create a project without internet", async ({ page, context }) => {
  await page.goto("/");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await page.locator("#newProjectBtn").click();
  await page.locator("#projectName").fill("Offline project");
  await page.locator("#projectSubmitButton").click();
  await context.setOffline(true);
  try {
    await page.reload();
    await expect(page.locator(".project-card strong")).toHaveText("Offline project");
    await page.locator("#newTaskBtn").click();
    await page.locator("#taskTitle").fill("Offline task");
    await page.locator("#taskForm button[type=submit]").click();
    await expect(page.locator("#statOpen")).toHaveText("1");
  } finally {
    await context.setOffline(false);
  }
  await page.reload();
  await expect(page.getByText("Offline task", { exact: true })).toBeVisible();
});
