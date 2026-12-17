import { test, expect } from "@playwright/test";
test("главная страница и health-check Supabase Auth доступны", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Вход в Vet" }),
  ).toBeVisible();
  await page.goto("/api/health");
  await expect(page.locator("body")).toContainText('"layer":"server+supabase_auth"');
});
