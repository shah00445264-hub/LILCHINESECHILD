import { useState, type FormEvent } from "react";
import { inMoscow, type Appointment, type Cabinet, type Pet } from "@/lib/vet";

export type Booking = {
  p_pet: string;
  p_doctor: string;
  p_symptoms: number[];
  p_starts_at: string;
  p_comment: string;
};

type FormProps = {
  pending: boolean;
  failure: string;
  cancel: () => void;
};

function Actions({ pending, cancel, failure, label }: FormProps & { label: string }) {
  return <>
    {failure && <p className="notice" role="alert">{failure}</p>}
    <button className="primary" type="submit" disabled={pending}>{pending ? "Сохраняем…" : label}</button>
    <button className="secondary" type="button" disabled={pending} onClick={cancel}>Назад</button>
  </>;
}

export function PetForm({ save, ...props }: FormProps & { save: (pet: Omit<Pet, "id">) => void }) {
  const [warning, setWarning] = useState("");
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name")).trim();
    if (!name) return setWarning("Укажите кличку питомца.");
    setWarning("");
    save({ name, breed: String(data.get("breed")).trim(), species: String(data.get("species")), age: Number(data.get("age")) });
  }
  return <form className="panel" onSubmit={submit}>
    <h1>Добавить питомца</h1>
    <label>Кличка<input required name="name" maxLength={40} /></label>
    <label>Вид<select name="species"><option>Кошка</option><option>Собака</option></select></label>
    <label>Порода, если известна<input name="breed" maxLength={60} /></label>
    <label>Полных лет<input name="age" type="number" min="0" max="40" required /></label>
    <Actions {...props} failure={warning || props.failure} label="Добавить питомца" />
  </form>;
}

type BookingProps = FormProps & {
  data: Cabinet;
  current?: Appointment;
  petId: string;
  save: (booking: Booking) => void;
};

const times = Array.from({ length: 48 }, (_, n) =>
  String(Math.floor(n / 2)).padStart(2, "0") + (n % 2 ? ":30" : ":00"));

export function BookingForm({ data, current, save, petId, ...props }: BookingProps) {
  const [warning, setWarning] = useState("");
  const [selected, setSelected] = useState<number[]>([]);
  const previous = current && inMoscow(current.starts_at);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const starts = new Date(form.get("date") + "T" + form.get("time") + ":00+03:00");
    if (!current && !selected.length) return setWarning("Выберите хотя бы один симптом.");
    if (!Number.isFinite(starts.getTime()) || starts.getTime() <= Date.now()) {
      return setWarning("Выберите дату и время в будущем.");
    }
    if (current && Date.parse(current.starts_at) === starts.getTime()) {
      return setWarning("Для переноса выберите другое время.");
    }
    setWarning("");
    save({
      p_pet: current?.pets.id ?? String(form.get("pet")),
      p_doctor: current?.doctors.id ?? String(form.get("doctor")),
      p_comment: String(form.get("comment") ?? "").trim(),
      p_symptoms: selected, p_starts_at: starts.toISOString(),
    });
  }

  return <form className="panel" onSubmit={submit}>
    <h1>{current ? "Перенести приём" : "Запись на приём"}</h1>
    {current ? <p>{current.pets.name} · {current.doctors.name}. После переноса врач подтвердит запись заново.</p> : <>
      <label>Питомец<select required name="pet" defaultValue={petId || data.pets[0]?.id}>
        {data.pets.map(pet => <option value={pet.id} key={pet.id}>{pet.name} · {pet.species}</option>)}
      </select></label>
      <h2>Что беспокоит питомца?</h2>
      {[true, false].map(urgent => <fieldset key={String(urgent)}>
        <legend className={urgent ? "text-danger" : ""}>{urgent ? "Опасные признаки" : "Другие симптомы"}</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {data.symptoms.filter(s => s.urgent === urgent).map(s =>
            <label key={s.id} className={`choice ${urgent ? "urgent" : ""}`}>
              <input className="sr-only" type="checkbox" checked={selected.includes(s.id)}
                onChange={e => setSelected(e.target.checked ? [...selected, s.id] : selected.filter(id => id !== s.id))} />
              {s.name}
            </label>)}
        </div>
      </fieldset>)}
      {data.symptoms.some(s => s.urgent && selected.includes(s.id)) &&
        <p className="notice" role="alert">При опасных признаках срочно свяжитесь с ветеринаром. Не ждите подтверждения записи.</p>}
      <label>Комментарий для врача<textarea rows={3} name="comment" maxLength={500} placeholder="Что ещё важно знать?" /></label>
      <label>Ветеринар<select name="doctor" required defaultValue="">
        <option value="" disabled>Выберите специалиста</option>
        {data.doctors.map(d => <option value={d.id} key={d.id}>{d.name} · {d.specialty} · {d.clinics.name}</option>)}
      </select></label>
      {!data.doctors.length && <p role="status">Врачей для записи пока нет. Попробуйте позже.</p>}
    </>}
    <div className="grid grid-cols-[3fr_2fr] gap-2">
      <label>Дата<input type="date" name="date" required defaultValue={previous?.slice(0, 10)} /></label>
      <label>Время (МСК)<select name="time" required defaultValue={previous?.slice(11, 16) ?? ""}>
        <option value="" disabled>Время</option>
        {times.map(time => <option key={time}>{time}</option>)}
      </select></label>
    </div>
    <Actions {...props} failure={warning || props.failure} label={current ? "Сохранить перенос" : "Записаться"} />
  </form>;
}
