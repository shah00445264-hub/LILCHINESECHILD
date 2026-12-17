import { test, expect } from "@playwright/test";
test("стартовый экран и запрос к серверу доступны без ключей", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Вход в Vet" }),
  ).toBeVisible();
  await page.goto("/api/health");
  await expect(page.locator("body")).toContainText('"ok":true');
});
