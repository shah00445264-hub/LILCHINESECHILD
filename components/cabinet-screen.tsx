"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { displayDate, errorText, getClient, loadCabinet, type Appointment, type Cabinet } from "@/lib/vet";
import { BookingForm, PetForm, type Booking } from "@/components/booking-form";
import { Icon } from "@/components/vet-shell";
import "./cabinet.css";

function Login({ db }: { db: SupabaseClient | null }) {
  const [failure, setFailure] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!db || pending) return;
    const form = new FormData(event.currentTarget);
    setPending(true);
    setFailure("");
    try {
      const { error } = await db.auth.signInWithPassword({
        email: String(form.get("email")).trim(), password: String(form.get("password")),
      });
      if (error) throw error;
    } catch (error) {
      setFailure(errorText(error));
    } finally {
      setPending(false);
    }
  }

  return <form className="panel mt-8" onSubmit={submit}>
    <h1>Вход в Vet</h1>
    <p className="text-secondary">Войдите, чтобы управлять записями на приём.</p>
    <label>Электронная почта<input type="email" name="email" autoComplete="email" required /></label>
    <label>Пароль<input type="password" name="password" autoComplete="current-password" required /></label>
    {!db && <p className="notice" role="alert">Вход пока недоступен. Подключение к сервису ещё не настроено.</p>}
    {failure && <p className="notice" role="alert">{failure}</p>}
    <button className="primary" type="submit" disabled={pending || !db}>{pending ? "Входим…" : "Войти"}</button>
  </form>;
}

type Screen = "list" | "pet" | "new" | "move";
type WorkspaceProps = { db: SupabaseClient; userId: string; startBooking: boolean };

function Workspace({ db, userId, startBooking }: WorkspaceProps) {
  const [data, setData] = useState<Cabinet>();
  const [screen, setScreen] = useState<Screen>("list");
  const [selected, setSelected] = useState<Appointment>();
  const [petId, setPetId] = useState("");
  const [failure, setFailure] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let active = true;
    loadCabinet(db, userId).then(result => {
      if (!active) return;
      setData(result);
      if (revision === 0 && startBooking && result.owner) {
        setScreen(result.pets.length ? "new" : "pet");
      }
    }).catch(error => {
      if (active) setFailure(errorText(error));
    });
    return () => { active = false; };
  }, [db, userId, revision, startBooking]);

  function open(next: Screen, appointment?: Appointment) {
    setScreen(next);
    setSelected(appointment);
    setFailure("");
    setNotice("");
    window.scrollTo(0, 0);
  }

  function reload() {
    setFailure("");
    setData(undefined);
    setRevision(value => value + 1);
  }

  async function change(action: () => Promise<void>, message: string, next: Screen = "list") {
    if (pending) return;
    setPending(true);
    setFailure("");
    setNotice("");
    try {
      await action();
      open(next);
      setNotice(message);
      reload();
    } catch (error) {
      setFailure(errorText(error));
    } finally {
      setPending(false);
    }
  }

  async function logout() {
    setPending(true);
    try {
      const { error } = await db.auth.signOut({ scope: "local" });
      if (error) throw error;
    } catch {
      setFailure("Не удалось выйти. Проверьте соединение и повторите попытку.");
    } finally {
      setPending(false);
    }
  }

  function book(payload: Booking) {
    return change(async () => {
      if (selected) {
        await db.from("appointments").update({ starts_at: payload.p_starts_at })
          .eq("id", selected.id).eq("starts_at", selected.starts_at).select("id").single().throwOnError();
      } else {
        await db.rpc("book_appointment", payload).throwOnError();
      }
    }, selected ? "Приём перенесён. Ждём подтверждения врача." : "Запись создана. Ждём подтверждения врача.");
  }

  function cancel(item: Appointment) {
    if (!window.confirm("Отменить приём " + displayDate.format(new Date(item.starts_at)) + " (МСК)?")) return;
    return change(async () => {
      await db.from("appointments").delete().eq("id", item.id).eq("starts_at", item.starts_at)
        .select("id").single().throwOnError();
    }, "Запись отменена.");
  }

  function confirmVisit(item: Appointment) {
    return change(async () => {
      await db.from("appointments").update({ status: "confirmed" })
        .eq("id", item.id).eq("starts_at", item.starts_at).eq("status", "pending")
        .select("id").single().throwOnError();
    }, "Приём подтверждён.");
  }

  const shared = { failure, pending, cancel: () => open("list") };
  return <>
    <div className="my-4 flex items-center justify-between">
      <span className="text-secondary">{data && (data.owner ? "Владелец питомца" : "Ветеринар")}</span>
      <button className="link" disabled={pending} onClick={logout}>Выйти</button>
    </div>
    {notice && <p role="status" className="mb-3 rounded-control bg-success-soft p-3 text-success">{notice}</p>}
    {failure && (!data || screen === "list") && <p className="notice mb-3" role="alert">{failure}</p>}
    {!data ? (failure ? <button className="secondary" onClick={reload}>Повторить загрузку</button>
      : <p role="status">Загружаем записи…</p>) : screen === "pet" ?
      <PetForm {...shared} save={pet => change(async () => {
        const { data: added } = await db.from("pets").insert(pet).select("id").single().throwOnError();
        setPetId(added.id);
      }, "Питомец добавлен.", "new")} />
      : screen !== "list" ?
      <BookingForm {...shared} data={data} current={selected} petId={petId} save={book} />
      : <>
        <div className="mb-4 flex items-center justify-between">
          <h1>{data.owner ? "Мои записи" : "Мои приёмы"}</h1>
          <button className="link" disabled={pending} onClick={reload}>Обновить</button>
        </div>
        {data.owner && <div className="mb-4 space-y-2">
          {data.pets.length > 0 && <button className="primary" disabled={pending} onClick={() => open("new")}>Записаться к врачу</button>}
          <button className={data.pets.length ? "secondary" : "primary"} disabled={pending} onClick={() => open("pet")}>Добавить питомца</button>
        </div>}
        {data.appointments.length === 0 && <section className="panel text-center">
          <Icon name="calendar" className="mx-auto size-8 text-primary" />
          <h2>{data.owner ? "Пока нет записей" : "Пока нет приёмов"}</h2>
          <p className="text-secondary">{!data.owner ? "Здесь появятся записи к вам." : data.pets.length ?
            "Выберите питомца, врача и время приёма." : "Добавьте питомца, чтобы записаться к ветеринару."}</p>
        </section>}
        <div className="space-y-3">
          {data.appointments.map(item => {
            const upcoming = Date.parse(item.starts_at) > Date.now();
            const confirmed = item.status === "confirmed";
            return <article className="panel" key={item.id}>
              <span className={`w-fit rounded-pill px-3 py-1 text-caption ${confirmed ? "bg-success-soft text-success" : "bg-warning-soft text-warning"}`}>
                {confirmed ? "Подтверждено" : "Ждёт подтверждения"}
              </span>
              <h2>{displayDate.format(new Date(item.starts_at))} МСК</h2>
              <p><strong>{item.pets.name}</strong> · {item.pets.species} · {item.pets.age} г. {item.pets.breed}</p>
              {data.owner && <p>{item.doctors.name} · {item.doctors.specialty}<br />
                {item.doctors.clinics.name}, {item.doctors.clinics.address}</p>}
              <p>Симптомы — {item.appointment_symptoms.map(s => s.symptoms.name).join(", ")}</p>
              {item.comment && <p className="whitespace-pre-wrap text-secondary">{item.comment}</p>}
              {upcoming && data.owner && <div className="flex gap-2">
                <button className="secondary" disabled={pending} onClick={() => open("move", item)}>Перенести</button>
                <button className="secondary text-danger" disabled={pending} onClick={() => cancel(item)}>Отменить</button>
              </div>}
              {upcoming && !data.owner && !confirmed &&
                <button className="primary" disabled={pending} onClick={() => confirmVisit(item)}>Подтвердить приём</button>}
            </article>;
          })}
        </div>
      </>}
  </>;
}

export function CabinetScreen({ startBooking = false }: { startBooking?: boolean }) {
  const [auth, setAuth] = useState<{ db: SupabaseClient | null; userId?: string }>();
  useEffect(() => {
    const db = getClient();
    if (!db) {
      setAuth({ db: null });
      return;
    }
    const { data } = db.auth.onAuthStateChange((_event, session) => {
      setAuth({ db, userId: session?.user.id });
    });
    return () => data.subscription.unsubscribe();
  }, []);
  return <main className="cabinet mx-auto min-h-screen max-w-[402px] bg-canvas px-4 py-6">
    <div className="flex items-center gap-2 text-title font-bold text-primary">
      <span className="rounded-control bg-primary-soft p-2"><Icon name="paw" className="size-6" /></span>Vet
    </div>
    {!auth ? <p role="status" className="mt-6">Открываем Vet…</p> :
      auth.db && auth.userId ? <Workspace key={auth.userId} db={auth.db} userId={auth.userId} startBooking={startBooking} />
        : <Login db={auth.db} />}
  </main>;
}
