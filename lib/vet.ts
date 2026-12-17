import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | undefined;

export function getClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key?.startsWith("sb_publishable_")) return null;
  try {
    client ??= createClient(url, key, { auth: { detectSessionInUrl: false } });
    return client;
  } catch {
    return null;
  }
}

export type Pet = {
  id: string;
  name: string;
  species: string;
  breed: string;
  age: number;
};
export type Doctor = {
  id: string;
  name: string;
  specialty: string;
  clinics: { name: string; address: string };
};
export type Symptom = { id: number; name: string; urgent: boolean };
export type Appointment = {
  id: string;
  starts_at: string;
  status: "pending" | "confirmed";
  comment: string;
  pets: Pet;
  doctors: Doctor;
  appointment_symptoms: { symptoms: Symptom }[];
};

const petFields = "id,name,species,breed,age";
const doctorFields = "id,name,specialty,clinics(name,address)";

export async function loadCabinet(db: SupabaseClient, userId: string) {
  const { data: profile } = await db.from("profiles").select("role").eq("id", userId)
    .single<{ role: "owner" | "vet" }>().throwOnError();
  if (!profile || !["owner", "vet"].includes(profile.role)) throw new Error("profile");
  const owner = profile.role === "owner";
  const [bookings, pets, doctors, symptoms] = await Promise.all([
    db.from("appointments").select(
      `id,starts_at,status,comment,pets(${petFields}),doctors(${doctorFields}),appointment_symptoms(symptoms(id,name,urgent))`
    ).eq(owner ? "owner_id" : "doctor_id", userId).order("starts_at").returns<Appointment[]>().throwOnError(),
    owner ? db.from("pets").select(petFields).eq("owner_id", userId).order("name").returns<Pet[]>().throwOnError() : null,
    owner ? db.from("doctors").select(doctorFields).order("name").returns<Doctor[]>().throwOnError() : null,
    owner ? db.from("symptoms").select("id,name,urgent").order("id").returns<Symptom[]>().throwOnError() : null,
  ]);
  if (!bookings.data) throw new Error("appointments");
  return {
    owner, appointments: bookings.data, pets: pets?.data ?? [],
    doctors: doctors?.data ?? [], symptoms: symptoms?.data ?? [],
  };
}

export type Cabinet = Awaited<ReturnType<typeof loadCabinet>>;

export function errorText(error: unknown) {
  const code = error && typeof error === "object" && "code" in error ? error.code : "";
  switch (code) {
    case "23505": return "У врача или питомца уже есть запись на это время. Выберите другое время.";
    case "23514": return "Проверьте данные и выберите будущее время с шагом в полчаса.";
    case "23503": return "Данные изменились. Обновите список и повторите выбор.";
    case "42501": return "Нет доступа к этому действию. Обновите список или войдите заново.";
    case "PGRST116": return "Запись уже изменилась или недоступна. Обновите список.";
    case "invalid_credentials": return "Почта или пароль не подошли. Проверьте их и попробуйте снова.";
    case "email_not_confirmed": return "Подтвердите почту по ссылке из письма и войдите снова.";
    case "over_request_rate_limit": return "Слишком много попыток. Попробуйте через несколько минут.";
    default: return "Сервис недоступен. Проверьте соединение и повторите попытку.";
  }
}

export const inMoscow = (iso: string) => new Date(Date.parse(iso) + 3 * 3600000).toISOString();
export const displayDate = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit",
  timeZone: "Europe/Moscow",
});
