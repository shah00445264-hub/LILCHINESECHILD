"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";

const symptoms = [
  "Отказывается от еды или воды",
  "Вялость или необычное поведение",
  "Рвота или диарея",
  "Кашель или затруднённое дыхание",
  "Зуд или изменения кожи",
  "Хромота или боль при движении",
];

export default function Home() {
  const [pet, setPet] = useState<"Собака" | "Кошка">("Собака");
  const [selected, setSelected] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);

  function toggleSymptom(symptom: string) {
    setSubmitted(false);
    setSelected((current) =>
      current.includes(symptom)
        ? current.filter((item) => item !== symptom)
        : [...current, symptom],
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <main className="mx-auto min-h-screen max-w-3xl px-5 py-10 sm:py-16">
      <header>
        <p className="text-caption font-semibold uppercase tracking-wide text-primary">
          Vet · забота о питомце
        </p>
        <h1 className="mt-4 text-display font-semibold">Что беспокоит питомца?</h1>
        <p className="mt-4 max-w-2xl text-body leading-7 text-secondary">
          Отметьте замеченные симптомы. Это поможет подготовиться к разговору с
          ветеринарным врачом.
        </p>
      </header>

      <form
        className="mt-9 rounded-card border border-line bg-surface p-5 shadow-card sm:p-8"
        onSubmit={handleSubmit}
      >
        <fieldset>
          <legend className="text-title font-semibold">Кто заболел?</legend>
          <div className="mt-4 flex gap-3">
            {(["Собака", "Кошка"] as const).map((option) => (
              <button
                aria-pressed={pet === option}
                className={`min-h-11 rounded-control border px-5 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  pet === option
                    ? "border-primary bg-primary text-on-primary"
                    : "border-line bg-surface text-ink hover:bg-muted"
                }`}
                key={option}
                onClick={() => setPet(option)}
                type="button"
              >
                {option}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="mt-8">
          <legend className="text-title font-semibold">Что вы заметили?</legend>
          <p className="mt-2 text-caption text-secondary">
            Можно выбрать несколько вариантов
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {symptoms.map((symptom) => {
              const checked = selected.includes(symptom);
              return (
                <label
                  className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-control border p-4 text-body transition-colors ${
                    checked
                      ? "border-primary bg-muted"
                      : "border-line bg-surface hover:bg-muted"
                  }`}
                  key={symptom}
                >
                  <input
                    checked={checked}
                    className="size-5 accent-primary"
                    onChange={() => toggleSymptom(symptom)}
                    type="checkbox"
                  />
                  <span>{symptom}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-8">
          <Button className="w-full sm:w-auto" disabled={selected.length === 0}>
            Продолжить
          </Button>
          {submitted && (
            <p className="mt-4 rounded-control bg-muted p-4 text-body" role="status">
              Вы отметили симптомов: {selected.length}. Покажите этот список
              ветеринарному врачу. Сервис не ставит диагноз и не назначает лечение.
            </p>
          )}
        </div>
      </form>

      <p className="mt-5 text-caption leading-6 text-secondary">
        Если питомцу резко стало хуже, обратитесь в ближайшую ветеринарную клинику.
        Оценка симптомов не заменяет консультацию врача.
      </p>
    </main>
  );
}
