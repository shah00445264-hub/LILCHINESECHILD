import { expect, test } from "@playwright/test";

test("анкета не сообщает об успехе, пока не выбран симптом", async ({ page }) => {
  await page.goto("/symptoms?state=ready");
  await page.getByRole("button", { name: "Далее" }).click();

  await expect(page.getByRole("heading", { name: "Симптомы сохранены" })).not.toBeVisible();
  await expect(page.getByRole("alert").filter({ hasText: "Выберите хотя бы один симптом." })).toBeVisible();
});
