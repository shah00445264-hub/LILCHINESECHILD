import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";

type TestUser = { email: string; password: string };

function required(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Укажите ${name} в локальном окружении или GitHub Actions Secrets.`);
  return value;
}

function moscowSlot(daysAhead: number, time: string) {
  const nowInMoscow = new Date(Date.now() + 3 * 60 * 60 * 1000);
  nowInMoscow.setUTCDate(nowInMoscow.getUTCDate() + daysAhead);
  const date = nowInMoscow.toISOString().slice(0, 10);
  return { date, time, startsAt: new Date(`${date}T${time}:00+03:00`).toISOString() };
}

async function signIn(db: SupabaseClient, account: TestUser) {
  const { error } = await db.auth.signInWithPassword(account);
  if (error) throw new Error("Не удалось войти в учебный аккаунт.");
}

async function getOrCreatePet(db: SupabaseClient, name: string) {
  const { data: existing, error: readError } = await db
    .from("pets")
    .select("id")
    .eq("name", name)
    .limit(1)
    .maybeSingle();
  if (readError) throw new Error("Не удалось загрузить тестового питомца.");
  if (existing) return existing.id as string;

  const { data: pet, error } = await db
    .from("pets")
    .insert({ name, species: "Кошка", breed: "Тест", age: 2 })
    .select("id")
    .single();
  if (error) throw new Error("Не удалось создать тестового питомца.");
  return pet.id as string;
}

test("владелец создаёт и переносит запись, ветеринар подтверждает, владелец отменяет", async ({ page }) => {
  const url = required("NEXT_PUBLIC_SUPABASE_URL");
  const publishableKey = required("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  const ownerA = {
    email: required("E2E_OWNER_EMAIL"),
    password: required("E2E_OWNER_PASSWORD"),
  };
  const ownerB = {
    email: required("E2E_FIXTURE_OWNER_EMAIL"),
    password: required("E2E_FIXTURE_OWNER_PASSWORD"),
  };
  const veterinarian = {
    email: required("E2E_VET_EMAIL"),
    password: required("E2E_VET_PASSWORD"),
  };
  const fixtureDb = createClient(url, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const ownerDb = createClient(url, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const ownerPetName = "КТ4 Playwright";
  const fixturePetName = "КТ4 Playwright fixture";
  let fixtureAppointmentId: string | undefined;

  try {
    await signIn(ownerDb, ownerA);
    const ownerPetId = await getOrCreatePet(ownerDb, ownerPetName);
    await signIn(fixtureDb, ownerB);
    const fixturePetId = await getOrCreatePet(fixtureDb, fixturePetName);
    const { data: doctor, error: doctorError } = await fixtureDb
      .from("doctors")
      .select("id")
      .order("name")
      .limit(1)
      .single();
    const { data: symptom, error: symptomError } = await fixtureDb
      .from("symptoms")
      .select("id")
      .eq("name", "Рвота")
      .single();
    if (doctorError || symptomError) throw new Error("В базе должны быть учебный врач и симптомы.");

    let occupiedSlot: ReturnType<typeof moscowSlot> | undefined;
    for (let daysAhead = 35; daysAhead < 50; daysAhead += 1) {
      const slot = moscowSlot(daysAhead, "10:00");
      const { data: appointmentId, error } = await fixtureDb.rpc("book_appointment", {
        p_pet: fixturePetId,
        p_doctor: doctor.id,
        p_starts_at: slot.startsAt,
        p_symptoms: [symptom.id],
        p_comment: "КТ4 Playwright fixture",
      });
      if (!error) {
        occupiedSlot = slot;
        fixtureAppointmentId = appointmentId;
        break;
      }
      if (error.code !== "23505") throw new Error("Не удалось подготовить запись для проверки занятого времени.");
    }
    if (!occupiedSlot || !fixtureAppointmentId) throw new Error("Не удалось найти свободное время для теста.");

    await page.goto("/");
    await page.getByLabel("Электронная почта").fill(ownerA.email);
    await page.getByLabel("Пароль").fill(ownerA.password);
    await page.getByRole("button", { name: "Войти" }).click();
    await expect(page.getByRole("heading", { name: "Мои записи" })).toBeVisible();
    await page.getByRole("button", { name: "Записаться к врачу" }).click();
    await expect(page.getByRole("heading", { name: "Запись на приём" })).toBeVisible();

    await page.getByLabel("Питомец").selectOption(ownerPetId);
    await page.getByLabel("Дата").fill(occupiedSlot.date);
    await page.getByLabel("Время (МСК)").selectOption(occupiedSlot.time);
    await page.getByLabel("Ветеринар").selectOption(doctor.id);
    await page.getByRole("button", { name: "Записаться" }).click();
    await expect(page.getByText("Выберите хотя бы один симптом.", { exact: true })).toBeVisible();

    await page.getByText("Рвота", { exact: true }).click();
    await page.getByLabel("Комментарий для врача").fill("Автотест КТ4");
    await page.getByRole("button", { name: "Записаться" }).click();
    await expect(page.locator("p.notice[role=alert]")).toContainText("Выберите другое время.");

    const freeSlot = moscowSlot(60, "14:30");
    await page.getByLabel("Дата").fill(freeSlot.date);
    await page.getByLabel("Время (МСК)").selectOption(freeSlot.time);
    await page.getByRole("button", { name: "Записаться" }).click();
    const appointment = page.locator("article").filter({ hasText: ownerPetName }).filter({ hasText: "Автотест КТ4" });
    await expect(appointment).toContainText("Ждёт подтверждения");

    await page.getByRole("button", { name: "Выйти" }).click();
    await page.getByLabel("Электронная почта").fill(veterinarian.email);
    await page.getByLabel("Пароль").fill(veterinarian.password);
    await page.getByRole("button", { name: "Войти" }).click();
    const vetAppointment = page.locator("article").filter({ hasText: ownerPetName }).filter({ hasText: "Автотест КТ4" });
    await expect(vetAppointment).toContainText("Рвота");
    await vetAppointment.getByRole("button", { name: "Подтвердить приём" }).click();

    await page.getByRole("button", { name: "Выйти" }).click();
    await page.getByLabel("Электронная почта").fill(ownerA.email);
    await page.getByLabel("Пароль").fill(ownerA.password);
    await page.getByRole("button", { name: "Войти" }).click();
    const confirmedAppointment = page.locator("article").filter({ hasText: ownerPetName }).filter({ hasText: "Автотест КТ4" });
    await expect(confirmedAppointment).toContainText("Подтверждено");
    await confirmedAppointment.getByRole("button", { name: "Перенести" }).click();
    await page.getByLabel("Дата").fill(freeSlot.date);
    await page.getByLabel("Время (МСК)").selectOption("15:00");
    await page.getByRole("button", { name: "Сохранить перенос" }).click();
    const movedAppointment = page.locator("article").filter({ hasText: ownerPetName }).filter({ hasText: "Автотест КТ4" });
    await expect(movedAppointment).toContainText("Ждёт подтверждения");
    page.once("dialog", dialog => dialog.accept());
    await movedAppointment.getByRole("button", { name: "Отменить" }).click();
    await expect(page.locator("article").filter({ hasText: ownerPetName }).filter({ hasText: "Автотест КТ4" })).toHaveCount(0);
  } finally {
    if (fixtureAppointmentId) {
      await fixtureDb.from("appointments").delete().eq("id", fixtureAppointmentId);
    }
    const { data: ownerPets } = await ownerDb.from("pets").select("id").eq("name", ownerPetName);
    const ownerPetIds = ownerPets?.map(pet => pet.id) ?? [];
    if (ownerPetIds.length) {
      await ownerDb.from("appointments")
        .delete()
        .in("pet_id", ownerPetIds)
        .eq("comment", "Автотест КТ4");
    }
    await fixtureDb.auth.signOut({ scope: "local" });
    await ownerDb.auth.signOut({ scope: "local" });
  }
});
