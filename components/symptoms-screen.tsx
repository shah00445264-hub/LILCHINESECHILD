"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Icon, StatusBar } from "@/components/vet-shell";

const urgentSymptoms = ["Судороги", "Трудно дышит", "Без сознания", "Сильное кровотечение", "Съел опасное"];
const otherSymptoms = ["Рвота", "Вялость", "Не ест", "Хромает", "Зуд, кожа", "Глаза", "Кашель"];

function Choice({ label, tone }: { label: string; tone: "urgent" | "normal" }) {
  return (
    <label className={`relative cursor-pointer rounded-pill border px-3 py-1.5 text-caption leading-caption ${tone === "urgent" ? "border-danger/15 bg-danger-soft text-danger" : "border-line bg-surface text-secondary"} has-[:checked]:border-primary has-[:checked]:bg-primary-soft has-[:checked]:text-primary`}>
      <input className="peer sr-only" type="checkbox" value={label} />
      {label}
    </label>
  );
}

function FormState({ state }: { state: "error" | "success" }) {
  return (
    <div className="mx-auto min-h-screen w-full max-w-[402px] bg-canvas px-4 pb-8 pt-3">
      <StatusBar />
      <section className="mt-8 rounded-card border border-line bg-surface p-4 shadow-card" role={state === "error" ? "alert" : "status"}>
        {state === "error" ? <>
          <p className="text-caption font-semibold uppercase tracking-wide text-danger">Не отправлено</p>
          <h1 className="mt-2 text-section font-bold leading-section">Не удалось сохранить симптомы</h1>
          <p className="mt-2 text-body leading-body text-secondary">Проверьте соединение и попробуйте ещё раз.</p>
          <Link className="mt-4 inline-flex min-h-11 items-center justify-center rounded-control bg-primary px-4 text-button font-semibold text-on-primary" href="/symptoms?state=ready">Вернуться к анкете</Link>
        </> : <>
          <span className="flex size-10 items-center justify-center rounded-pill bg-success-soft text-title font-bold text-success" aria-hidden="true">✓</span>
          <h1 className="mt-3 text-section font-bold leading-section">Симптомы сохранены</h1>
          <p className="mt-2 text-body leading-body text-secondary">Анкета поможет подготовиться к разговору с ветеринаром. Она не ставит диагноз и не заменяет консультацию.</p>
          <Link className="mt-4 inline-flex min-h-11 items-center justify-center rounded-control bg-primary px-4 text-button font-semibold text-on-primary" href="/?state=success">На главную</Link>
        </>}
      </section>
      <div className="mx-auto mt-8 h-1 w-32 rounded-pill bg-ink" aria-hidden="true" />
    </div>
  );
}

function SymptomForm() {
  const [warning, setWarning] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    if (!event.currentTarget.querySelector('input[type="checkbox"]:checked')) {
      event.preventDefault();
      setWarning("Выберите хотя бы один симптом.");
      return;
    }
    setWarning("");
  }

  return (
    <form action="/symptoms" className="mt-5" id="symptoms-form" method="get" onSubmit={submit}>
      <input name="state" type="hidden" value="success" />
      <h2 className="text-section font-bold leading-section">Что случилось с Барсиком?</h2>
      <p className="mt-1 text-label leading-label text-secondary">Выберите главное, можно несколько</p>

      <section className="mt-3 rounded-card bg-surface p-3" aria-labelledby="urgent-title">
        <h3 className="flex items-center gap-2 text-label font-medium leading-label text-danger" id="urgent-title">
          <span className="inline-flex size-4 items-center justify-center rounded-pill border border-danger text-micro font-bold" aria-hidden="true">!</span>
          Опасные признаки
        </h3>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {urgentSymptoms.map((symptom) => <Choice key={symptom} label={symptom} tone="urgent" />)}
        </div>
      </section>

      <section className="mt-3" aria-labelledby="other-title">
        <h3 className="text-label font-semibold leading-label" id="other-title">Другое</h3>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {otherSymptoms.map((symptom) => <Choice key={symptom} label={symptom} tone="normal" />)}
        </div>
      </section>

      <label className="mt-4 block text-label font-semibold leading-label" htmlFor="details">Комментарий</label>
      <textarea className="mt-2 min-h-28 w-full rounded-card border border-line bg-surface p-3 text-caption leading-caption" id="details" placeholder="Опишите проблему или детали" />

      {warning && <p className="mt-3 text-caption text-danger" role="alert">{warning}</p>}

      <div className="fixed inset-x-0 bottom-0 z-20 mx-auto w-full max-w-[402px] bg-canvas px-4 pb-2 pt-3">
        <button className="flex min-h-12 w-full items-center justify-center rounded-control bg-primary px-4 text-button font-semibold text-on-primary hover:bg-primary-hover" form="symptoms-form" type="submit">Далее</button>
        <div className="mx-auto mt-2.5 h-1 w-32 rounded-pill bg-ink" aria-hidden="true" />
      </div>
    </form>
  );
}

export function SymptomsScreen({ state }: { state: string }) {
  const validState = state === "error" || state === "success" ? state : "ready";
  if (validState !== "ready") return <FormState state={validState} />;

  return (
    <div className="mx-auto min-h-screen w-full max-w-[402px] bg-canvas px-4 pb-24 pt-3">
      <StatusBar />
      <header className="mt-5 flex items-center gap-3">
        <Link aria-label="Назад на главную" className="flex size-8 items-center justify-center rounded-pill bg-surface text-ink" href="/?state=success">
          <Icon className="size-4 rotate-180" name="arrow" />
        </Link>
        <h1 className="text-title font-bold leading-section">Выбор симптомов</h1>
      </header>
      <SymptomForm />
    </div>
  );
}
